"""Runs only under the installed FinShield Linux bubblewrap backend."""

import hashlib
import json
import os
import sys
from pathlib import Path

from finshield_deerflow.worker import dispatch


def linux_confinement_active(parent_mount_namespace=None):
    if sys.platform != "linux":
        return False
    status = dict(line.split(":", 1) for line in Path("/proc/self/status").read_text().splitlines() if ":" in line)
    protected = int(status["NoNewPrivs"].strip()) == 1 and int(status["CapEff"].strip(), 16) == 0 and int(status["Seccomp"].strip()) == 2
    if parent_mount_namespace is not None:
        protected = protected and os.readlink("/proc/self/ns/mnt") != parent_mount_namespace
    return protected


def main():
    path = Path(sys.argv[1])
    payload = path.read_bytes()
    if hashlib.sha256(payload).hexdigest() != sys.argv[2]:
        raise RuntimeError("FinShield request digest mismatch")
    path.unlink()
    try:
        request = json.loads(payload)
        parent_namespace = request.pop("parent_mount_namespace")
        if not linux_confinement_active(parent_namespace):
            raise RuntimeError("FinShield worker requires a new mount namespace, no capabilities, no_new_privs and seccomp")
        result, exit_code = dispatch(request)
        response = dict(linux=True, result=result, exit_code=exit_code)
    except Exception as error:
        response = dict(linux=True, error_type=type(error).__name__, error=str(error), errno=getattr(error, "errno", None))
    print(json.dumps(response, ensure_ascii=True))


if __name__ == "__main__":
    main()
