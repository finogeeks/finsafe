"""Runs only under the installed FinShield Seatbelt backend."""

import ctypes
import hashlib
import json
import os
import sys
from pathlib import Path

from finshield_deerflow.worker import dispatch


def seatbelt_active():
    if sys.platform != "darwin":
        return False
    library = ctypes.CDLL("/usr/lib/libsandbox.dylib", use_errno=True)
    library.sandbox_check.argtypes = [ctypes.c_int, ctypes.c_char_p, ctypes.c_int]
    library.sandbox_check.restype = ctypes.c_int
    # Same process-state query used by Chromium's Seatbelt::IsSandboxed.
    return library.sandbox_check(os.getpid(), None, 0) == 1


def main():
    if not seatbelt_active():
        raise RuntimeError("FinShield worker requires active Seatbelt confinement")
    path = Path(sys.argv[1])
    payload = path.read_bytes()
    if hashlib.sha256(payload).hexdigest() != sys.argv[2]:
        raise RuntimeError("FinShield request digest mismatch")
    path.unlink()
    try:
        result, exit_code = dispatch(json.loads(payload))
        response = dict(seatbelt=True, result=result, exit_code=exit_code)
    except Exception as error:
        response = dict(seatbelt=True, error_type=type(error).__name__, error=str(error), errno=getattr(error, "errno", None))
    print(json.dumps(response, ensure_ascii=True))


if __name__ == "__main__":
    main()
