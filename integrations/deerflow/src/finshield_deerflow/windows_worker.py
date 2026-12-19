"""Runs only inside FinShield; reuse DeerFlow's file and native-shell owners."""

import ctypes
import json
import sys
from ctypes import wintypes

from finshield_deerflow.worker import dispatch


def appcontainer_token():
    kernel = ctypes.WinDLL("kernel32", use_last_error=True)
    advapi = ctypes.WinDLL("advapi32", use_last_error=True)
    kernel.GetCurrentProcess.restype = wintypes.HANDLE
    advapi.OpenProcessToken.argtypes = [wintypes.HANDLE, wintypes.DWORD, ctypes.POINTER(wintypes.HANDLE)]
    advapi.GetTokenInformation.argtypes = [wintypes.HANDLE, ctypes.c_int, wintypes.LPVOID, wintypes.DWORD, ctypes.POINTER(wintypes.DWORD)]
    kernel.CloseHandle.argtypes = [wintypes.HANDLE]
    token = wintypes.HANDLE()
    if not advapi.OpenProcessToken(kernel.GetCurrentProcess(), 8, ctypes.byref(token)):
        raise ctypes.WinError(ctypes.get_last_error())
    try:
        value, length = wintypes.DWORD(), wintypes.DWORD()
        if not advapi.GetTokenInformation(token, 29, ctypes.byref(value), ctypes.sizeof(value), ctypes.byref(length)):
            raise ctypes.WinError(ctypes.get_last_error())
        return bool(value.value)
    finally:
        kernel.CloseHandle(token)


def main():
    protected = appcontainer_token()
    if not protected:
        raise RuntimeError("FinShield worker requires an AppContainer token")
    try:
        result, exit_code = dispatch(json.loads(sys.stdin.buffer.read()))
        response = dict(appcontainer=True, result=result, exit_code=exit_code)
    except Exception as error:
        response = dict(appcontainer=True, error_type=type(error).__name__, error=str(error), errno=getattr(error, "errno", None))
    print(json.dumps(response, ensure_ascii=True))


if __name__ == "__main__":
    main()
