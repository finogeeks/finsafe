"""Observe this process token. No installation or authorization side effects."""
import ctypes
import json
import os
from ctypes import wintypes


def read_appcontainer_token():
    kernel = ctypes.WinDLL('kernel32', use_last_error=True)
    security = ctypes.WinDLL('advapi32', use_last_error=True)
    kernel.GetCurrentProcess.restype = wintypes.HANDLE
    kernel.CloseHandle.argtypes = [wintypes.HANDLE]
    security.OpenProcessToken.argtypes = [wintypes.HANDLE, wintypes.DWORD,
                                         ctypes.POINTER(wintypes.HANDLE)]
    security.GetTokenInformation.argtypes = [wintypes.HANDLE, ctypes.c_int,
                                            ctypes.c_void_p, wintypes.DWORD,
                                            ctypes.POINTER(wintypes.DWORD)]
    token = wintypes.HANDLE()
    if not security.OpenProcessToken(kernel.GetCurrentProcess(), 0x0008, ctypes.byref(token)):
        raise ctypes.WinError(ctypes.get_last_error())
    try:
        value, needed = wintypes.DWORD(), wintypes.DWORD()
        if not security.GetTokenInformation(token, 29, ctypes.byref(value),
                                            ctypes.sizeof(value), ctypes.byref(needed)):
            raise ctypes.WinError(ctypes.get_last_error())
        return bool(value.value)
    finally:
        kernel.CloseHandle(token)


def backend_status():
    protected = read_appcontainer_token()
    return {'pid': os.getpid(), 'app_container': protected,
            'protection': 'appcontainer' if protected else 'unprotected',
            'scope': 'backend-process'}


if __name__ == '__main__':
    print(json.dumps(backend_status()))
