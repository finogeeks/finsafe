"""Small independent Python experiments used by run.py and the article."""

import argparse
import asyncio
import json
import multiprocessing
import os
from pathlib import Path
import subprocess
import sys
import time

from windows_identity import inspect_process

HERE = Path(__file__).resolve().parent
MARKER = "AC_PROBE_OK"
CASES = ["popen-pipe", "popen-merged", "popen-inherit", "popen-ignore",
         "asyncio-exec", "asyncio-shell", "duplex", "stream", "bulk",
         "multiprocessing", "nested-cmd", "nested-pwsh", "nested-bash",
         "cross-node", "missing-program", "nonzero-exit", "timeout", "cancel"]


def emit(event, **fields):
    print(json.dumps({"probe": "ac-child-process", "event": event, **fields},
                     ensure_ascii=True), flush=True)


def announce(role, pid=None):
    pid = os.getpid() if pid is None else pid
    details = {"role": role, "pid": pid}
    if pid == os.getpid():
        details.update(ppid=os.getppid(), runtime="python", version=sys.version,
                       self_observation=inspect_process())
    emit("process", **details)


def leaf(mode):
    announce("leaf")
    # Keep short-lived children observable by the host token sampler.
    time.sleep(0.5)
    if mode == "echo":
        print(MARKER, flush=True)
        print("AC_PROBE_STDERR", file=sys.stderr, flush=True)
    elif mode == "duplex":
        for line in sys.stdin:
            print("REPLY:" + line.strip(), flush=True)
        print("EOF_RECEIVED", flush=True)
    elif mode == "stream":
        for index in range(3):
            print(f"CHUNK:{index}", flush=True)
            time.sleep(0.05)
    elif mode == "bulk":
        sys.stdout.write("X" * (256 * 1024))
        sys.stdout.flush()
    elif mode == "nonzero":
        print("EXPECTED_NONZERO", file=sys.stderr, flush=True)
        return 7
    elif mode == "sleep":
        time.sleep(5)  # Bounded even if the surrounding watchdog fails.
    return 0


def command(mode="echo"):
    return [sys.executable, str(Path(__file__).resolve()), "--child", mode]


def forward(text):
    """Retain child output, including token observations from Python leaves."""
    emit("child_stdout", text=text)
    for line in text.splitlines():
        try:
            event = json.loads(line)
        except ValueError:
            continue
        if event.get("probe") == "ac-child-process" and event.get("event") == "process":
            print(line, flush=True)


def capture(argv, *, data=None, merged=False, stdio="pipe", timeout=8):
    emit("launch", argv=argv, stdio=stdio, merged_stderr=merged)
    output = subprocess.PIPE if stdio == "pipe" else (
        subprocess.DEVNULL if stdio == "ignore" else None)
    error = subprocess.STDOUT if merged else output
    proc = subprocess.Popen(argv, stdin=subprocess.PIPE if data is not None else subprocess.DEVNULL,
                            stdout=output, stderr=error, text=True, encoding="utf-8")
    announce("child", proc.pid)
    try:
        stdout, stderr = proc.communicate(data, timeout=timeout)
    finally:
        if proc.poll() is None:
            proc.kill()
            proc.communicate(timeout=5)
    forward(stdout or "")
    emit("child_stderr", text=stderr or "")
    emit("child_exit", pid=proc.pid, returncode=proc.returncode)
    return proc.returncode, stdout or "", stderr or ""


async def async_capture(shell=False):
    if shell:
        # Fixed command: no path or user input is interpolated into the Shell.
        proc = await asyncio.create_subprocess_shell(
            "echo AC_PROBE_OK", stdin=subprocess.DEVNULL,
            stdout=asyncio.subprocess.PIPE, stderr=asyncio.subprocess.PIPE)
    else:
        proc = await asyncio.create_subprocess_exec(
            *command(), stdin=subprocess.DEVNULL,
            stdout=asyncio.subprocess.PIPE, stderr=asyncio.subprocess.PIPE)
    announce("child", proc.pid)
    try:
        stdout, stderr = await asyncio.wait_for(proc.communicate(), timeout=8)
    finally:
        if proc.returncode is None:
            proc.kill()
            await asyncio.wait_for(proc.communicate(), timeout=5)
    forward(stdout.decode("utf-8"))
    emit("child_stderr", text=stderr.decode("utf-8"))
    emit("child_exit", pid=proc.pid, returncode=proc.returncode)
    assert proc.returncode == 0 and MARKER.encode() in stdout


def worker(conn):
    announce("worker")
    conn.send({"reply": conn.recv(), "pid": os.getpid()})
    conn.close()


def run_case(name):
    if name.startswith("popen-"):
        mode = name.removeprefix("popen-")
        rc, out, err = capture(command(), merged=mode == "merged",
                               stdio=mode if mode in ("inherit", "ignore") else "pipe")
        assert rc == 0
        if mode in ("pipe", "merged"):
            assert MARKER in out
            assert "AC_PROBE_STDERR" in (out if mode == "merged" else err)
        return {"stdio": mode, "output_asserted": mode in ("pipe", "merged")}
    if name in ("asyncio-exec", "asyncio-shell"):
        asyncio.run(async_capture(shell=name.endswith("shell")))
        return {}
    if name in ("duplex", "stream", "bulk", "nonzero-exit"):
        mode = "nonzero" if name == "nonzero-exit" else name
        rc, out, err = capture(command(mode), data="hello\nworld\n" if name == "duplex" else None)
        assert rc == (7 if name == "nonzero-exit" else 0)
        if name == "duplex":
            assert "REPLY:hello" in out and "REPLY:world" in out and "EOF_RECEIVED" in out
        elif name == "stream":
            assert all(f"CHUNK:{i}" in out for i in range(3))
        elif name == "bulk":
            assert out.count("X") >= 256 * 1024
        else:
            assert "EXPECTED_NONZERO" in err
        return {"stream_timing_verified": False} if name == "stream" else {}
    if name == "multiprocessing":
        ctx = multiprocessing.get_context("spawn")
        parent, child = ctx.Pipe()
        proc = ctx.Process(target=worker, args=(child,))
        try:
            proc.start()
            child.close()
            announce("worker", proc.pid)
            parent.send("ping")
            assert parent.poll(8), "multiprocessing reply timed out"
            assert parent.recv()["reply"] == "ping"
            proc.join(5)
            assert proc.exitcode == 0
        finally:
            if proc.pid is not None and proc.is_alive():
                proc.kill()
                proc.join(5)
            parent.close()
            child.close()
        return {}
    if name.startswith("nested-"):
        shell = name.removeprefix("nested-")
        if shell == "cmd":
            if os.name != "nt":
                return {"skip": "cmd requires Windows"}
            argv = [os.environ.get("COMSPEC", "cmd.exe"), "/d", "/c",
                    subprocess.list2cmdline(command())]
        elif shell == "pwsh":
            executable = os.environ.get("AC_PROBE_PWSH")
            if not executable:
                return {"skip": "No explicit/resolved PowerShell executable"}
            argv = [executable, "-NoLogo", "-NoProfile", "-NonInteractive", "-File",
                    str(HERE / "shell-child.ps1"), "-Python", sys.executable,
                    "-Probe", str(Path(__file__).resolve())]
        else:
            executable = os.environ.get("AC_PROBE_BASH")
            if not executable:
                return {"skip": "Native Bash path was not supplied; WSL is not substituted"}
            argv = [executable, "-c", '"$1" "$2" --child echo', "ac-probe",
                    sys.executable.replace("\\", "/"), str(Path(__file__).resolve()).replace("\\", "/")]
        rc, out, _ = capture(argv)
        assert rc == 0 and MARKER in out
        return {}
    if name == "cross-node":
        node = os.environ.get("AC_PROBE_NODE")
        if not node:
            return {"skip": "Node executable was not supplied"}
        rc, out, _ = capture([node, str(HERE / "node_probe.mjs"), "--child", "echo"])
        assert rc == 0 and MARKER in out
        return {}
    if name == "missing-program":
        try:
            capture([str(HERE / "intentionally-missing-ac-probe.exe")])
        except FileNotFoundError as error:
            emit("expected_error", type=type(error).__name__, message=str(error), winerror=error.winerror if os.name == "nt" else None)
            return {}
        raise AssertionError("Missing program unexpectedly launched")
    if name in ("timeout", "cancel"):
        proc = subprocess.Popen(command("sleep"), stdout=subprocess.PIPE, stderr=subprocess.PIPE,
                                stdin=subprocess.DEVNULL, text=True, encoding="utf-8")
        announce("child", proc.pid)
        try:
            if name == "timeout":
                try:
                    proc.communicate(timeout=0.5)
                except subprocess.TimeoutExpired as error:
                    emit("expected_error", type=type(error).__name__, message=str(error))
                else:
                    raise AssertionError("Sleep did not trigger the expected timeout")
            else:
                time.sleep(0.5)
        finally:
            if proc.poll() is None:
                proc.kill()
            out, err = proc.communicate(timeout=5)
            forward(out)
            emit("child_stderr", text=err)
        assert proc.returncode != 0
        return {"direct_child_reaped": True, "descendant_cleanup_verified": False}
    raise ValueError(name)


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--case", choices=CASES)
    parser.add_argument("--child", choices=["echo", "duplex", "stream", "bulk", "nonzero", "sleep"])
    args = parser.parse_args()
    if args.child:
        return leaf(args.child)
    if not args.case:
        parser.error("--case or --child is required")
    announce("root")
    time.sleep(0.2)
    try:
        details = run_case(args.case)
        status = "skip" if "skip" in details else "pass"
        emit("result", case=args.case, status=status, details=details)
        return 0
    except Exception as error:
        emit("result", case=args.case, status="fail", error_type=type(error).__name__,
             message=str(error), winerror=getattr(error, "winerror", None))
        return 1


if __name__ == "__main__":
    sys.exit(main())
