"""Run channel and event-loop diagnostics with shorter explicit watchdogs."""

import argparse
import copy
import hashlib
import json
from pathlib import Path

from run import HERE, run_one
from run_agents import clean_environment


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--lab", required=True, type=Path)
    parser.add_argument("--output", required=True, type=Path)
    parser.add_argument("--backend", choices=["ordinary", "native-ac", "mxc", "finshield"], action="append")
    parser.add_argument("--launcher", type=Path, help="Prepared FinShield launcher JSON")
    parser.add_argument("--case", action="append", dest="cases", choices=[
        "node-eval-inherit", "node-eval-pipe", "node-eval-ipc",
        "bootstrap-event-loop", "bootstrap-socketpair", "bootstrap-asyncio-pipe"])
    args = parser.parse_args()
    lab, folder = args.lab.resolve(), args.output.resolve()
    folder.mkdir(parents=True, exist_ok=False)
    report = {"scope": "diagnostics, separate from actual-Agent acceptance", "cases": [],
              "source_sha256": {name: hashlib.sha256((lab / "probes" / name).read_bytes()).hexdigest()
                                for name in ("node_channels.mjs", "asyncio_bootstrap.py")}}
    report["launchers"] = {}
    for backend, config_file in (("ordinary", None), ("native-ac", "native-ac.json"),
                                 ("mxc", "mxc-1.0.1.json"), ("finshield", args.launcher)):
        if args.backend and backend not in args.backend:
            continue
        if backend == "finshield" and not config_file:
            if args.backend and backend in args.backend:
                parser.error("--backend finshield requires --launcher")
            continue
        config = None if config_file is None else json.loads((lab / config_file).read_text(encoding="utf-8-sig"))
        if config:
            config = copy.deepcopy(config)
            if backend in ("native-ac", "mxc"):
                index = config["argv"].index("--")
                config["argv"][index:index] = ["--timeout", "12"] if backend == "native-ac" else ["--timeout-ms", "12000"]
            if backend == "native-ac":
                config["timeout_exit_codes"] = [124]
        env = clean_environment(lab, lab / "homes/diagnostics" / backend)
        if config and config.get("preserve_host_localappdata"):
            import os
            env["LOCALAPPDATA"] = os.environ["LOCALAPPDATA"]
        report["launchers"][backend] = config
        commands = [(f"node-eval-{mode}", [str(lab / "runtime/node/node.exe"), "--input-type=module", "-e",
                     (lab / "probes/node_channels.mjs").read_text(encoding="utf-8"), mode])
                    for mode in ("inherit", "pipe", "ipc")]
        commands += [(f"bootstrap-{mode}", [str(lab / "runtime/python/python.exe"),
                      str(lab / "probes/asyncio_bootstrap.py"), "--mode", mode])
                     for mode in ("event-loop", "socketpair", "asyncio-pipe")]
        for name, command in commands:
            if args.cases and name not in args.cases:
                continue
            record = run_one(backend, name, command, config, env, folder, 25)
            report["cases"].append(record)
            (folder / "report.json").write_text(json.dumps(report, indent=2, ensure_ascii=True) + "\n", encoding="utf-8")
            print(f"{backend} {name}: {record['functional_status']}; identity={record['identity_status']}", flush=True)


if __name__ == "__main__":
    main()
