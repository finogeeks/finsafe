"""Minimal Win32 AC control launcher, with no runtime compatibility hooks.

Only a newly created experiment profile should be used. File grants are prepared
separately on owned lab fixtures; this launcher never edits a file ACL.
"""

import argparse
import ctypes as C
from ctypes import wintypes as W
import json
import os
from pathlib import Path
import subprocess
import sys


class StartupInfo(C.Structure):
    _fields_ = [("cb", W.DWORD), ("reserved", W.LPWSTR), ("desktop", W.LPWSTR),
                ("title", W.LPWSTR), ("x", W.DWORD), ("y", W.DWORD),
                ("width", W.DWORD), ("height", W.DWORD), ("chars_x", W.DWORD),
                ("chars_y", W.DWORD), ("fill", W.DWORD), ("flags", W.DWORD),
                ("show", W.WORD), ("reserved_size", W.WORD),
                ("reserved_bytes", C.c_void_p), ("stdin", W.HANDLE),
                ("stdout", W.HANDLE), ("stderr", W.HANDLE)]


class StartupInfoEx(C.Structure):
    _fields_ = [("startup", StartupInfo), ("attributes", C.c_void_p)]


class ProcessInfo(C.Structure):
    _fields_ = [("process", W.HANDLE), ("thread", W.HANDLE),
                ("pid", W.DWORD), ("tid", W.DWORD)]


class SecurityCapabilities(C.Structure):
    _fields_ = [("sid", C.c_void_p), ("capabilities", C.c_void_p),
                ("count", W.DWORD), ("reserved", W.DWORD)]


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--profile", required=True)
    parser.add_argument("--create", action="store_true")
    parser.add_argument("--delete", action="store_true")
    parser.add_argument("--console", choices=["none", "new"], default="none")
    parser.add_argument("--cwd", type=Path)
    parser.add_argument("--temp", type=Path)
    parser.add_argument("--timeout", type=int, default=45)
    parser.add_argument("command", nargs=argparse.REMAINDER)
    args = parser.parse_args()
    if os.name != "nt":
        parser.error("Windows is required")
    if not args.profile.startswith("finshield.article.lab."):
        parser.error("Use a new finshield.article.lab.* experiment profile")
    kernel = C.WinDLL("kernel32", use_last_error=True)
    userenv = C.WinDLL("userenv", use_last_error=True)
    advapi = C.WinDLL("advapi32", use_last_error=True)
    userenv.CreateAppContainerProfile.argtypes = [W.LPCWSTR, W.LPCWSTR, W.LPCWSTR,
                                                 C.c_void_p, W.DWORD, C.POINTER(C.c_void_p)]
    userenv.CreateAppContainerProfile.restype = C.c_long
    userenv.DeriveAppContainerSidFromAppContainerName.argtypes = [W.LPCWSTR, C.POINTER(C.c_void_p)]
    userenv.DeriveAppContainerSidFromAppContainerName.restype = C.c_long
    userenv.DeleteAppContainerProfile.argtypes = [W.LPCWSTR]
    userenv.DeleteAppContainerProfile.restype = C.c_long
    advapi.FreeSid.argtypes = [C.c_void_p]
    advapi.ConvertSidToStringSidW.argtypes = [C.c_void_p, C.POINTER(W.LPWSTR)]
    advapi.ConvertSidToStringSidW.restype = W.BOOL
    kernel.LocalFree.argtypes = [C.c_void_p]
    kernel.GetCurrentProcess.restype = W.HANDLE
    kernel.GetStdHandle.argtypes = [W.DWORD]
    kernel.GetStdHandle.restype = W.HANDLE
    kernel.CloseHandle.argtypes = [W.HANDLE]
    kernel.DuplicateHandle.argtypes = [W.HANDLE, W.HANDLE, W.HANDLE,
                                       C.POINTER(W.HANDLE), W.DWORD, W.BOOL, W.DWORD]
    kernel.DuplicateHandle.restype = W.BOOL
    kernel.InitializeProcThreadAttributeList.argtypes = [C.c_void_p, W.DWORD, W.DWORD,
                                                        C.POINTER(C.c_size_t)]
    kernel.InitializeProcThreadAttributeList.restype = W.BOOL
    kernel.UpdateProcThreadAttribute.argtypes = [C.c_void_p, W.DWORD, C.c_size_t,
                                                 C.c_void_p, C.c_size_t,
                                                 C.c_void_p, C.c_void_p]
    kernel.UpdateProcThreadAttribute.restype = W.BOOL
    kernel.DeleteProcThreadAttributeList.argtypes = [C.c_void_p]
    kernel.CreateProcessW.argtypes = [W.LPCWSTR, W.LPWSTR, C.c_void_p, C.c_void_p,
                                      W.BOOL, W.DWORD, C.c_void_p, W.LPCWSTR,
                                      C.POINTER(StartupInfoEx), C.POINTER(ProcessInfo)]
    kernel.CreateProcessW.restype = W.BOOL
    kernel.WaitForSingleObject.argtypes = [W.HANDLE, W.DWORD]
    kernel.WaitForSingleObject.restype = W.DWORD
    kernel.GetExitCodeProcess.argtypes = [W.HANDLE, C.POINTER(W.DWORD)]
    kernel.GetExitCodeProcess.restype = W.BOOL
    kernel.TerminateProcess.argtypes = [W.HANDLE, W.UINT]

    def checked(value):
        if not value:
            raise C.WinError(C.get_last_error())
        return value

    if args.delete:
        result = userenv.DeleteAppContainerProfile(args.profile)
        print(json.dumps({"profile": args.profile, "delete_hresult": result}))
        return int(result < 0)
    sid = C.c_void_p()
    if args.create:
        result = userenv.CreateAppContainerProfile(args.profile, "AC article lab",
                                                    "Disposable article experiment", None, 0,
                                                    C.byref(sid))
    else:
        result = userenv.DeriveAppContainerSidFromAppContainerName(args.profile, C.byref(sid))
    if result < 0:
        raise OSError(f"AppContainer profile HRESULT 0x{result & 0xffffffff:08x}")
    handles, attributes, info = [], None, ProcessInfo()
    try:
        sid_text = W.LPWSTR()
        checked(advapi.ConvertSidToStringSidW(sid, C.byref(sid_text)))
        try:
            if args.create:
                print(json.dumps({"profile": args.profile, "sid": sid_text.value}))
                return 0
        finally:
            kernel.LocalFree(C.cast(sid_text, C.c_void_p))
        command = args.command[1:] if args.command[:1] == ["--"] else args.command
        if not command:
            parser.error("Supply -- followed by an executable and arguments")
        current = kernel.GetCurrentProcess()
        for number in (-10, -11, -12):
            duplicate = W.HANDLE()
            checked(kernel.DuplicateHandle(current, kernel.GetStdHandle(number & 0xffffffff),
                                            current, C.byref(duplicate), 0, True, 2))
            handles.append(duplicate.value)
        size = C.c_size_t()
        kernel.InitializeProcThreadAttributeList(None, 2, 0, C.byref(size))
        attributes = C.create_string_buffer(size.value)
        checked(kernel.InitializeProcThreadAttributeList(attributes, 2, 0, C.byref(size)))
        capabilities = SecurityCapabilities(sid, None, 0, 0)
        checked(kernel.UpdateProcThreadAttribute(attributes, 0, 0x20009,
                                                 C.byref(capabilities), C.sizeof(capabilities), None, None))
        inherited = (W.HANDLE * len(handles))(*handles)
        checked(kernel.UpdateProcThreadAttribute(attributes, 0, 0x20002,
                                                 inherited, C.sizeof(inherited), None, None))
        startup = StartupInfoEx()
        startup.startup.cb = C.sizeof(startup)
        startup.startup.flags = 0x101  # USESTDHANDLES | USESHOWWINDOW
        startup.startup.show = 0
        startup.startup.stdin, startup.startup.stdout, startup.startup.stderr = handles
        startup.attributes = C.cast(attributes, C.c_void_p)
        environment = os.environ.copy()
        if args.temp:
            environment["TEMP"] = environment["TMP"] = str(args.temp.resolve())
        block = C.create_unicode_buffer("\0".join(f"{key}={value}" for key, value in
                                        sorted(environment.items(), key=lambda pair: pair[0].upper())) + "\0\0")
        flags = 0x80000 | 0x400 | (0x08000000 if args.console == "none" else 0x10)
        checked(kernel.CreateProcessW(command[0], C.create_unicode_buffer(subprocess.list2cmdline(command)),
                                       None, None, True, flags, block,
                                       str(args.cwd.resolve()) if args.cwd else os.getcwd(),
                                       C.byref(startup), C.byref(info)))
        print(json.dumps({"probe": "ac-child-process", "event": "process",
                          "role": "sandbox-root", "pid": info.pid}), flush=True)
        wait = kernel.WaitForSingleObject(info.process, args.timeout * 1000)
        if wait == 0x102:
            print(json.dumps({"probe": "ac-child-process", "event": "backend_timeout",
                              "pid": info.pid}), flush=True)
            # A venv redirector or Shell may own another process. Reap only
            # this launch's PID tree while its root still exists.
            cleanup = subprocess.run(["taskkill.exe", "/PID", str(info.pid), "/T", "/F"],
                                     capture_output=True, timeout=10)
            # taskkill may have begun termination before the handle is signaled;
            # TerminateProcess during that interval can return ACCESS_DENIED.
            wait_after_cleanup = kernel.WaitForSingleObject(info.process, 5000)
            terminate_error = None
            if wait_after_cleanup == 0x102:
                if not kernel.TerminateProcess(info.process, 124):
                    terminate_error = C.get_last_error()
                wait_after_cleanup = kernel.WaitForSingleObject(info.process, 5000)
            print(json.dumps({"probe": "ac-child-process", "event": "watchdog_cleanup",
                              "pid": info.pid, "cleanup_returncode": cleanup.returncode,
                              "process_signaled": wait_after_cleanup == 0,
                              "terminate_error": terminate_error}), flush=True)
            return 124
        if wait != 0:
            raise C.WinError(C.get_last_error())
        code = W.DWORD()
        checked(kernel.GetExitCodeProcess(info.process, C.byref(code)))
        return code.value
    finally:
        if info.thread:
            kernel.CloseHandle(info.thread)
        if info.process:
            kernel.CloseHandle(info.process)
        if attributes is not None:
            kernel.DeleteProcThreadAttributeList(attributes)
        for handle in handles:
            kernel.CloseHandle(handle)
        advapi.FreeSid(sid)


if __name__ == "__main__":
    try:
        sys.exit(main())
    except OSError as error:
        print(json.dumps({"native_ac_error": str(error), "winerror": getattr(error, "winerror", None)}), file=sys.stderr)
        sys.exit(3)
