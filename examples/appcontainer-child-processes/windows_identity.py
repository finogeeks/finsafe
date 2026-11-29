"""Read process-token and Job observations; never infer confinement from a label."""

import ctypes
from ctypes import wintypes
import os


def inspect_process(pid=None):
    pid = os.getpid() if pid is None else pid
    result = {"pid": pid, "appcontainer": None, "in_any_job": None}
    if os.name != "nt":
        return {**result, "error": "Windows token APIs are unavailable on this OS"}

    kernel = ctypes.WinDLL("kernel32", use_last_error=True)
    advapi = ctypes.WinDLL("advapi32", use_last_error=True)
    kernel.OpenProcess.argtypes = [wintypes.DWORD, wintypes.BOOL, wintypes.DWORD]
    kernel.OpenProcess.restype = wintypes.HANDLE
    kernel.CloseHandle.argtypes = [wintypes.HANDLE]
    kernel.CloseHandle.restype = wintypes.BOOL
    kernel.IsProcessInJob.argtypes = [wintypes.HANDLE, wintypes.HANDLE,
                                     ctypes.POINTER(wintypes.BOOL)]
    kernel.IsProcessInJob.restype = wintypes.BOOL
    advapi.OpenProcessToken.argtypes = [wintypes.HANDLE, wintypes.DWORD,
                                       ctypes.POINTER(wintypes.HANDLE)]
    advapi.OpenProcessToken.restype = wintypes.BOOL
    advapi.GetTokenInformation.argtypes = [wintypes.HANDLE, ctypes.c_int,
                                          wintypes.LPVOID, wintypes.DWORD,
                                          ctypes.POINTER(wintypes.DWORD)]
    advapi.GetTokenInformation.restype = wintypes.BOOL
    process = kernel.OpenProcess(0x1000, False, pid)  # QUERY_LIMITED_INFORMATION
    if not process:
        return {**result, "error": str(ctypes.WinError(ctypes.get_last_error()))}
    token = wintypes.HANDLE()
    errors = []
    try:
        member = wintypes.BOOL()
        if kernel.IsProcessInJob(process, None, ctypes.byref(member)):
            result["in_any_job"] = bool(member.value)
        else:
            errors.append(str(ctypes.WinError(ctypes.get_last_error())))
        if advapi.OpenProcessToken(process, 0x0008, ctypes.byref(token)):  # QUERY
            value, size = wintypes.DWORD(), wintypes.DWORD()
            if advapi.GetTokenInformation(token, 29, ctypes.byref(value),
                                         ctypes.sizeof(value), ctypes.byref(size)):
                result["appcontainer"] = bool(value.value)  # TokenIsAppContainer
                if value.value:
                    information = ctypes.create_string_buffer(512)
                    if advapi.GetTokenInformation(token, 31, information, len(information), ctypes.byref(size)):
                        sid = ctypes.c_void_p.from_buffer(information).value
                        text = wintypes.LPWSTR()
                        advapi.ConvertSidToStringSidW.argtypes = [ctypes.c_void_p, ctypes.POINTER(wintypes.LPWSTR)]
                        if advapi.ConvertSidToStringSidW(sid, ctypes.byref(text)):
                            result["appcontainer_sid"] = text.value
                            kernel.LocalFree.argtypes = [ctypes.c_void_p]
                            kernel.LocalFree(ctypes.cast(text, ctypes.c_void_p))
            else:
                errors.append(str(ctypes.WinError(ctypes.get_last_error())))
        else:
            errors.append(str(ctypes.WinError(ctypes.get_last_error())))
    finally:
        if token:
            kernel.CloseHandle(token)
        kernel.CloseHandle(process)
    if errors:
        result["error"] = "; ".join(errors)
    return result


def snapshot_descendants(root_pid):
    """Return one native process-tree snapshot; no WMI or process-name matching."""
    if os.name != "nt":
        return []
    class ProcessEntry(ctypes.Structure):
        _fields_ = [("size", wintypes.DWORD), ("usage", wintypes.DWORD),
                    ("pid", wintypes.DWORD), ("heap", ctypes.c_size_t),
                    ("module", wintypes.DWORD), ("threads", wintypes.DWORD),
                    ("parent", wintypes.DWORD), ("priority", wintypes.LONG),
                    ("flags", wintypes.DWORD), ("name", wintypes.WCHAR * 260)]
    kernel = ctypes.WinDLL("kernel32", use_last_error=True)
    kernel.CreateToolhelp32Snapshot.argtypes = [wintypes.DWORD, wintypes.DWORD]
    kernel.CreateToolhelp32Snapshot.restype = wintypes.HANDLE
    kernel.Process32FirstW.argtypes = [wintypes.HANDLE, ctypes.POINTER(ProcessEntry)]
    kernel.Process32NextW.argtypes = [wintypes.HANDLE, ctypes.POINTER(ProcessEntry)]
    kernel.CloseHandle.argtypes = [wintypes.HANDLE]
    snapshot = kernel.CreateToolhelp32Snapshot(2, 0)
    if snapshot == ctypes.c_void_p(-1).value:
        raise ctypes.WinError(ctypes.get_last_error())
    children = {}
    try:
        entry = ProcessEntry()
        entry.size = ctypes.sizeof(entry)
        more = kernel.Process32FirstW(snapshot, ctypes.byref(entry))
        while more:
            children.setdefault(entry.parent, []).append({"pid": entry.pid,
                                                          "parent_pid": entry.parent,
                                                          "image_name": entry.name})
            more = kernel.Process32NextW(snapshot, ctypes.byref(entry))
    finally:
        kernel.CloseHandle(snapshot)
    result, pending, visited = [], [root_pid], {root_pid}
    while pending:
        for item in children.get(pending.pop(), []):
            if item["pid"] not in visited:
                visited.add(item["pid"])
                result.append(item)
                pending.append(item["pid"])
    return result
