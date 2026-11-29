"""Separate device, anonymous-pipe and named-pipe access without an event loop."""

import json
import os
import sys
import uuid

import _winapi

from windows_identity import inspect_process


def main():
    print(json.dumps({"identity": inspect_process(), "python": sys.version}), flush=True)
    results = []
    for kind in ("nul", "anonymous", "named-global", "named-local"):
        handles = []
        try:
            if kind == "nul":
                descriptor = os.open(os.devnull, os.O_RDWR)
                os.close(descriptor)
            elif kind == "anonymous":
                handles.extend(_winapi.CreatePipe(None, 0))
            else:
                prefix = "\\\\.\\pipe\\" + ("LOCAL\\" if kind == "named-local" else "")
                name = prefix + "ac-article-" + uuid.uuid4().hex
                handles.append(_winapi.CreateNamedPipe(name, 3 | 0x40000000,
                                                      0, 1, 65536, 65536, 0, 0))
            result = {"case": kind, "status": "success"}
        except OSError as error:
            result = {"case": kind, "status": "error", "message": str(error),
                      "winerror": getattr(error, "winerror", None)}
        finally:
            for handle in handles:
                _winapi.CloseHandle(handle)
        results.append(result)
        print(json.dumps(result), flush=True)
    return 0


if __name__ == "__main__":
    sys.exit(main())
