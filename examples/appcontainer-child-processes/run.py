"""Run each probe in a fresh process and retain raw evidence outside Git."""

import argparse
from collections import Counter
from datetime import datetime, timezone
import hashlib
import json
import os
from pathlib import Path
import platform
import shutil
import subprocess
import sys
import threading
import time
import uuid

from python_probe import CASES as PYTHON_CASES
from windows_identity import inspect_process, snapshot_descendants

HERE = Path(__file__).resolve().parent
NODE_CASES = ["spawn-pipe", "spawn-inherit", "spawn-ignore", "exec", "exec-file",
              "fork-ipc", "duplex", "stream", "bulk", "cross-python",
              "missing-program", "nonzero-exit"]


def executable(value):
    resolved = shutil.which(value)
    if not resolved:
        raise ValueError(f"Executable not found: {value}")
    return str(Path(resolved).resolve())


def load_launcher(args):
    if args.backend == "ordinary":
        if args.launcher:
            raise ValueError("ordinary must not use a launcher")
        return None
    if not args.launcher:
        raise ValueError("A non-ordinary backend requires --launcher; no fallback is allowed")
    config = json.loads(Path(args.launcher).read_text(encoding="utf-8-sig"))
    for key in ("backend", "declared_version", "isolation_tier", "argv"):
        if key not in config:
            raise ValueError(f"Launcher is missing {key}")
    if config["backend"] != args.backend or config["isolation_tier"] != "appcontainer":
        raise ValueError("Launcher backend must match and isolation_tier must be appcontainer")
    argv = config["argv"]
    if not isinstance(argv, list) or not argv or not all(isinstance(item, str) for item in argv):
        raise ValueError("Launcher argv must be a nonempty array of strings")
    if argv.count("{command}") != 1 or argv[-1] != "{command}":
        raise ValueError("Launcher argv must end with one standalone {command} splice")
    if not config["declared_version"] or "REPLACE" in json.dumps(config):
        raise ValueError("Replace example launcher fields with measured installation information")
    return config


def wrap(command, config):
    return command if config is None else [*config["argv"][:-1], *command]


def run_one(runtime, name, command, config, env, folder, timeout, validator=None):
    case_id = f"{runtime}.{name}"
    argv = wrap(command, config)
    record = {"id": case_id, "argv": argv, "cwd": str(HERE),
              "functional_status": "inconclusive", "identity_status": "inconclusive",
              "resource_boundary_status": "not-tested", "events": [], "observations": []}
    started = time.monotonic()
    try:
        proc = subprocess.Popen(argv, cwd=HERE, env=env, stdin=subprocess.DEVNULL,
                                stdout=subprocess.PIPE, stderr=subprocess.PIPE)
    except OSError as error:
        return {**record, "functional_status": "launch-error", "error_type": type(error).__name__,
                "message": str(error), "winerror": getattr(error, "winerror", None)}

    lock = threading.Lock()
    observed = {} if config else {proc.pid: {**inspect_process(proc.pid), "role": "root",
                                           "observation_source": "host-token-query"}}
    reader_errors = []
    backend_timed_out = False
    observer_stop = threading.Event()
    observer_errors = []

    def observe_target():
        target_name = Path(command[0]).name.casefold()
        while not observer_stop.is_set():
            try:
                for item in snapshot_descendants(proc.pid):
                    if item["image_name"].casefold() != target_name:
                        continue
                    with lock:
                        if item["pid"] in observed and observed[item["pid"]]["appcontainer"] is not None:
                            continue
                        observed[item["pid"]] = {**inspect_process(item["pid"]), **item,
                                                 "role": "sandbox-target",
                                                 "observation_source": "host-process-tree-token-query"}
            except OSError as error:
                if len(observer_errors) < 3:
                    observer_errors.append(str(error))
            observer_stop.wait(0.05)

    observer = threading.Thread(target=observe_target, daemon=True) if config and os.name == "nt" else None
    if observer:
        observer.start()

    def consume(stream, suffix):
        nonlocal backend_timed_out
        try:
            with (folder / f"{case_id}.{suffix}.bin").open("wb") as raw:
                for line in iter(stream.readline, b""):
                    raw.write(line)
                    raw.flush()
                    try:
                        event = json.loads(line.decode("utf-8"))
                    except (ValueError, UnicodeDecodeError):
                        continue
                    if not isinstance(event, dict):
                        continue
                    if event.get("mxc_sdk_version") and event.get("result", {}).get("timedOut") is True:
                        backend_timed_out = True
                    if event.get("probe") != "ac-child-process":
                        continue
                    if event.get("event") == "backend_timeout":
                        backend_timed_out = True
                    with lock:
                        record["events"].append(event)
                        if event.get("event") != "process":
                            continue
                        pid = event.get("pid")
                        if not isinstance(pid, int) or pid <= 0:
                            continue
                        # Observe while alive; self observations are retained separately.
                        if pid not in observed:
                            observed[pid] = {**inspect_process(pid), "role": event.get("role"),
                                             "observation_source": "host-token-query"}
                        if event.get("self_observation"):
                            observed[pid]["self_observation"] = event["self_observation"]
        except Exception as error:
            reader_errors.append(f"{suffix}: {type(error).__name__}: {error}")
        finally:
            stream.close()

    readers = [threading.Thread(target=consume, args=(proc.stdout, "stdout"), daemon=True),
               threading.Thread(target=consume, args=(proc.stderr, "stderr"), daemon=True)]
    for reader in readers:
        reader.start()
    timed_out = False
    try:
        proc.wait(timeout=timeout)
    except subprocess.TimeoutExpired:
        timed_out = True
        # Only target the process created above and its descendants. No name-based kills.
        if os.name == "nt":
            cleanup = subprocess.run(["taskkill.exe", "/PID", str(proc.pid), "/T", "/F"],
                                     capture_output=True, timeout=10)
            record["watchdog_cleanup"] = {
                "returncode": cleanup.returncode,
                "stdout": cleanup.stdout.decode("utf-8", errors="replace"),
                "stderr": cleanup.stderr.decode("utf-8", errors="replace"),
            }
        if proc.poll() is None:
            proc.kill()
        proc.wait(timeout=5)
    observer_stop.set()
    if observer:
        observer.join(timeout=2)
    if observer_errors:
        record["identity_observer_errors"] = observer_errors
    for reader in readers:
        reader.join(timeout=10)
    if any(reader.is_alive() for reader in readers):
        record["reader_error"] = "Inherited output pipe remained open after root exit"
    if reader_errors:
        record["reader_errors"] = reader_errors
    record.update(returncode=proc.returncode, timed_out=timed_out,
                  elapsed_seconds=round(time.monotonic() - started, 3),
                  observations=list(observed.values()))
    if validator and not timed_out and not backend_timed_out and not reader_errors and not record.get("reader_error"):
        try:
            details = validator((folder / f"{case_id}.stdout.bin").read_bytes(),
                                (folder / f"{case_id}.stderr.bin").read_bytes())
            status = details.pop("validation_status", "pass")
            if status not in ("pass", "fail"):
                raise ValueError("CLI validator returned an invalid status")
            record["events"].append({"event": "result", "case": name, "status": status,
                                     "validated_cli": True, "details": details})
        except (ValueError, KeyError, AssertionError) as error:
            record["validation_error"] = str(error)
    results = [event for event in record["events"] if event.get("event") == "result"
               and event.get("case") == name]
    timeout_codes = config.get("timeout_exit_codes", []) if config else []
    if timed_out or backend_timed_out or proc.returncode in timeout_codes:
        record["functional_status"] = "timeout"
        record["backend_timed_out"] = backend_timed_out or proc.returncode in timeout_codes
    elif len(results) == 1 and not reader_errors and not record.get("reader_error"):
        status = results[0].get("status")
        if (status in ("pass", "skip") and proc.returncode == 0) or (
                status == "fail" and (proc.returncode != 0 or results[0].get("validated_cli"))):
            record["functional_status"] = status
    else:
        record["reason"] = "Expected exactly one matching result and complete output capture"
        if not results and proc.returncode != 0:
            record["functional_status"] = "root-failed"

    # Identity is independent of functional success. An unreadable PID is unknown.
    expected = config is not None
    values = []
    conflicting = False
    for item in observed.values():
        host_value = item["appcontainer"]
        self_value = item.get("self_observation", {}).get("appcontainer")
        if host_value is not None and self_value is not None and host_value != self_value:
            conflicting = True
        value = host_value if host_value is not None else self_value
        item["effective_appcontainer"] = value
        item["effective_source"] = "host-token-query" if host_value is not None else (
            "python-self-token-query" if self_value is not None else "unavailable")
        values.append(value)
    if conflicting:
        record["identity_status"] = "conflicting-observations"
    elif values and all(value is expected for value in values):
        record["identity_status"] = "matched"
    elif any(value is not None and value is not expected for value in values):
        record["identity_status"] = "mismatch"
    return record


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--backend", choices=["ordinary", "native-ac", "mxc", "finshield"], default="ordinary")
    parser.add_argument("--launcher", help="JSON argv template for an independently prepared backend")
    parser.add_argument("--python", default=sys.executable)
    parser.add_argument("--node", default=shutil.which("node"))
    parser.add_argument("--pwsh", default=shutil.which("pwsh"))
    parser.add_argument("--bash", help="Explicit native Bash; never silently substitute WSL")
    parser.add_argument("--case", action="append", dest="cases", help="Repeat runtime.case IDs to select a subset")
    parser.add_argument("--timeout", type=float, default=25)
    parser.add_argument("--output", type=Path, help="New evidence directory; an existing directory is rejected")
    parser.add_argument("--list", action="store_true")
    args = parser.parse_args()
    known = [("python", case) for case in PYTHON_CASES] + [("node", case) for case in NODE_CASES]
    if args.list:
        print("\n".join(f"{runtime}.{name}" for runtime, name in known))
        return 0
    if args.timeout <= 0:
        parser.error("--timeout must be positive")
    if args.cases:
        unknown = set(args.cases) - {f"{runtime}.{name}" for runtime, name in known}
        if unknown:
            parser.error(f"Unknown cases: {sorted(unknown)}")
        known = [(runtime, name) for runtime, name in known if f"{runtime}.{name}" in args.cases]
    try:
        config = load_launcher(args)
        python = executable(args.python)
        node = executable(args.node) if args.node else None
        env = os.environ.copy()
        env.update(PYTHONIOENCODING="utf-8", PYTHONUTF8="1", PYTHONDONTWRITEBYTECODE="1",
                   AC_PROBE_PYTHON=python)
        # Resolve every optional runtime explicitly for reproducibility.
        for variable, value in (("AC_PROBE_NODE", node), ("AC_PROBE_PWSH", args.pwsh), ("AC_PROBE_BASH", args.bash)):
            env.pop(variable, None)
            if value:
                env[variable] = executable(value)
    except (ValueError, OSError) as error:
        parser.error(str(error))

    stamp = datetime.now(timezone.utc).strftime("%Y%m%dT%H%M%SZ")
    output = args.output or HERE / "results" / f"{stamp}-{args.backend}-{uuid.uuid4().hex[:8]}"
    output = output.resolve()
    output.mkdir(parents=True, exist_ok=False)
    sources = sorted([*HERE.glob("*.py"), *HERE.glob("*.mjs"), *HERE.glob("*.ps1"), HERE / "agent-cases.json"])
    report = {"schema_version": 1, "backend": args.backend, "started_utc": stamp,
              "host": {"platform": platform.platform(), "architecture": platform.machine(),
                       "runner_python": sys.version, "runner_identity": inspect_process()},
              "runtimes": {"python": python, "node": node, "pwsh": env.get("AC_PROBE_PWSH"), "bash": env.get("AC_PROBE_BASH")},
              "launcher": config, "source_sha256": {p.name: hashlib.sha256(p.read_bytes()).hexdigest() for p in sources},
              "agent_cases": json.loads((HERE / "agent-cases.json").read_text(encoding="utf-8")),
              "presentation_task_status": "not-tested", "cases": []}
    for runtime, name in known:
        if runtime == "node" and node is None:
            record = {"id": f"node.{name}", "functional_status": "skip", "reason": "Node not installed",
                      "identity_status": "inconclusive", "resource_boundary_status": "not-tested"}
        else:
            command = [python, str(HERE / "python_probe.py"), "--case", name] if runtime == "python" else [node, str(HERE / "node_probe.mjs"), "--case", name]
            record = run_one(runtime, name, command, config, env, output, args.timeout)
        report["cases"].append(record)
        # Checkpoint after every case so interrupted runs retain prior evidence.
        (output / "report.json").write_text(json.dumps(report, indent=2, ensure_ascii=True) + "\n", encoding="utf-8")
        print(f"{record['id']}: {record['functional_status']} (identity: {record['identity_status']})", flush=True)
    counts = dict(Counter(case["functional_status"] for case in report["cases"]))
    print(json.dumps({"counts": counts, "report": str(output / "report.json")}, ensure_ascii=True))
    return int(any(case["functional_status"] not in ("pass", "skip") or case["identity_status"] != "matched"
                   for case in report["cases"]))


if __name__ == "__main__":
    sys.exit(main())
