"""Run nine released Agent components with isolated, synthetic local fixtures.

Dependencies must already be installed below --lab; this never installs products
or prepares sandbox permissions. A successful component test is not full Agent
task, model, desktop UI, or sandbox resource-boundary acceptance.
"""

import argparse
import hashlib
import json
import os
from pathlib import Path
import re
import sys

from run import run_one, load_launcher, HERE

CASES = ["agentscope-command", "agentscope-mcp", "hermes-terminal", "hermes-long-lived",
         "dsh-host", "dsh-powershell", "dsh-bash", "opencode-shell", "opencode-mcp"]


def clean_environment(lab, home):
    env = {key: value for key, value in os.environ.items()
           if not re.search(r"TOKEN|SECRET|PASSWORD|API_KEY|AUTHORIZATION|COOKIE", key, re.I)
           and not key.startswith(("HERMES_", "OPENCODE_", "XDG_"))}
    env.update(HOME=str(home), USERPROFILE=str(home), HERMES_HOME=str(home),
               HERMES_GIT_BASH_PATH=str(lab / "runtime/git/bin/bash.exe"),
               APPDATA=str(home / "roaming"), LOCALAPPDATA=str(home / "local"),
               TEMP=str(lab / "temp"), TMP=str(lab / "temp"),
               PYTHONIOENCODING="utf-8", PYTHONUTF8="1", PYTHONDONTWRITEBYTECODE="1",
               PATH=os.pathsep.join([str(lab / "runtime/git/bin"), str(lab / "runtime/node"),
                                     env.get("PATH", ""), str(lab / "runtime/git/usr/bin")]))
    for path in (home, home / "roaming", home / "local"):
        path.mkdir(parents=True, exist_ok=True)
    return env


def payload(stdout):
    lines = []
    for line in stdout.decode("utf-8", errors="replace").splitlines():
        try:
            item = json.loads(line)
            if isinstance(item, dict) and item.get("probe") == "ac-child-process":
                continue  # Host adapter observation; not part of CLI's JSON.
        except ValueError:
            pass
        lines.append(line)
    return "\n".join(lines)


def validate_shell(stdout, stderr):
    data = json.loads(payload(stdout))
    metadata = data["result"]["metadata"]
    assert data["tool"] == "bash", "Unexpected CLI tool"
    if metadata["exit"] != 0:
        return {"validation_status": "fail", "actual_cli_tool": "bash", "exit_code": metadata["exit"],
                "model_called": False}
    assert "AC_PROBE_OK" in data["result"]["output"], "Missing synthetic leaf output"
    return {"actual_cli_tool": "bash", "exit_code": 0, "model_called": False}


def validate_mcp(stdout, stderr):
    text = re.sub(r"\x1b\[[0-?]*[ -/]*[@-~]", "", payload(stdout))
    assert re.search(r"ac_fixture\s+connected", text), "Actual MCP client did not report fixture connected"
    assert "1 server(s)" in text and "failed" not in text.lower(), "Unexpected MCP server status"
    return {"actual_cli": "mcp list", "initialize_verified": True, "tool_call_verified": False}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--lab", required=True, type=Path)
    parser.add_argument("--backend", choices=["ordinary", "native-ac", "mxc", "finshield"], default="ordinary")
    parser.add_argument("--launcher")
    parser.add_argument("--case", action="append", choices=CASES, dest="cases")
    parser.add_argument("--output", required=True, type=Path)
    parser.add_argument("--timeout", type=float, default=65)
    args = parser.parse_args()
    if args.timeout <= 0:
        parser.error("--timeout must be positive")
    lab = args.lab.resolve()
    output = args.output.resolve()
    output.mkdir(parents=True, exist_ok=False)
    config = load_launcher(args)
    report = {"backend": args.backend, "scope": "released component entry tests; no model or desktop-window acceptance",
              "launcher": config, "source_sha256": {p.name: hashlib.sha256(p.read_bytes()).hexdigest()
                  for p in HERE.glob("*") if p.suffix in (".py", ".mjs", ".cjs")}, "cases": []}
    for name in args.cases or CASES:
        family = "agentscope" if name.startswith("agentscope") else name.split("-")[0]
        home = lab / "homes" / family / args.backend
        env = clean_environment(lab, home)
        if config and config.get("preserve_host_localappdata"):
            # The official launcher locates an existing preparation receipt here.
            # Keep that host location; HOME/APPDATA/XDG and tool configs remain
            # directed at the lab. Never rewrite or synthesize a receipt.
            env["LOCALAPPDATA"] = os.environ["LOCALAPPDATA"]
        validator = None
        if name.startswith(("agentscope-", "hermes-")):
            venv = "agents-python" if family == "agentscope" else "hermes-python"
            command = [str(lab / venv / "Scripts/python.exe"), str(lab / "probes/agent_python.py"),
                       "--case", name, "--workspace", str(lab / "workspace")]
        elif name == "dsh-host":
            desktop = lab / "tools/dsh-desktop-0.2.2-rc.5"
            env["ELECTRON_RUN_AS_NODE"] = "1"
            command = [str(desktop / "DeepSeek Harness.exe"), "--expose-internals", "--experimental-vm-modules",
                       str(lab / "probes/agent_dsh_host.cjs"), "--desktop", str(desktop),
                       "--scope-package", str(lab / "tools/scope-tools"),
                       "--project", str(home / f"host-project-{args.backend}")]
        elif name.startswith("dsh-"):
            command = [str(lab / "runtime/node/node.exe"), str(lab / "probes/agent_dsh.mjs"),
                       "--case", name, "--modules", str(lab / "tools/node_modules"),
                       "--workspace", str(lab / "workspace"), "--python", str(lab / "runtime/python/python.exe"),
                       "--probe", str(lab / "probes/python_probe.py"), "--pwsh", str(lab / "runtime/pwsh/pwsh.exe")]
        else:
            for kind in ("CONFIG", "DATA", "CACHE", "STATE"):
                env[f"XDG_{kind}_HOME"] = str(home / kind.lower())
            env.update(OPENCODE_CONFIG=str(lab / "homes/opencode/opencode.json"), OPENCODE_DISABLE_AUTOUPDATE="true",
                       OPENCODE_DISABLE_MODELS_FETCH="true", SHELL=str(lab / "runtime/git/bin/bash.exe"),
                       OPENCODE_GIT_BASH_PATH=str(lab / "runtime/git/bin/bash.exe"))
            command = [str(lab / "tools/opencode-1.19.6/opencode.exe")]
            if name == "opencode-shell":
                params = {"command": f"{(lab / 'runtime/python/python.exe').as_posix()} "
                          f"{(lab / 'probes/python_probe.py').as_posix()} --child echo",
                          "description": "Run synthetic child-process fixture", "timeout": 15000}
                command += ["debug", "agent", "build", "--pure", "--tool", "bash", "--params", json.dumps(params)]
                validator = validate_shell
            else:
                command += ["mcp", "list"]
                validator = validate_mcp
        record = run_one("agent", name, command, config, env, output, args.timeout, validator)
        if config and config.get("preserve_host_localappdata"):
            record["environment_exception"] = "host LOCALAPPDATA retained for existing official authorization; other homes/configs isolated"
        record["agent_entry_reached"] = any(event.get("event") == "entry" for event in record["events"])
        if name.startswith("opencode"):
            record["agent_entry_reached"] = "validated-cli" if any(
                event.get("validated_cli") for event in record["events"]) else "unknown"
        if name == "dsh-host":
            record["topology_scope"] = "parent harness and Host inherit selected backend; not desktop Main-outside-sandbox integration"
        report["cases"].append(record)
        (output / "report.json").write_text(json.dumps(report, indent=2, ensure_ascii=True) + "\n", encoding="utf-8")
        print(f"{args.backend} {name}: {record['functional_status']}; identity={record['identity_status']}; entry={record['agent_entry_reached']}", flush=True)
    return int(any(case["functional_status"] != "pass" or case["identity_status"] != "matched" for case in report["cases"]))


if __name__ == "__main__":
    sys.exit(main())
