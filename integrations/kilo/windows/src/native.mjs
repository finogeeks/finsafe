import {loadKoffi} from '@finogeeks2026/finsafe-sdk';

export function windowsNative() {
  if (process.platform !== 'win32' || process.arch !== 'x64') throw Error('FinShield Kilo requires Windows x64');
  const koffi = loadKoffi();
  const kernel = koffi.load('kernel32.dll'), security = koffi.load('advapi32.dll');
  const fn = signature => kernel.func(signature);
  const api = {
    error: fn('uint32 __stdcall GetLastError()'),
    current: fn('uintptr_t __stdcall GetCurrentProcess()'),
    close: fn('int __stdcall CloseHandle(uintptr_t)'),
    open: fn('uintptr_t __stdcall OpenProcess(uint32, int, uint32)'),
    times: fn('int __stdcall GetProcessTimes(uintptr_t, void*, void*, void*, void*)'),
    wait: fn('uint32 __stdcall WaitForSingleObject(uintptr_t, uint32)'),
    exit: fn('int __stdcall GetExitCodeProcess(uintptr_t, void*)'),
    kill: fn('int __stdcall TerminateProcess(uintptr_t, uint32)'),
    inJob: fn('int __stdcall IsProcessInJob(uintptr_t, uintptr_t, void*)'),
    create: fn('int __stdcall CreateProcessW(str16, void*, void*, void*, int, uint32, void*, str16, void*, void*)'),
    compare: fn('int __stdcall CompareStringOrdinal(str16, int, str16, int, int)'),
    openToken: security.func('int __stdcall OpenProcessToken(uintptr_t, uint32, void*)'),
    tokenInfo: security.func('int __stdcall GetTokenInformation(uintptr_t, int, void*, uint32, void*)'),
  };
  const checked = (ok, operation) => {if (!ok) throw Error(`${operation}: Win32 ${api.error()}`);};
  function created(handle) {
    const time = Buffer.alloc(8);
    checked(api.times(handle, time, Buffer.alloc(8), Buffer.alloc(8), Buffer.alloc(8)), 'GetProcessTimes');
    return time.readBigUInt64LE().toString();
  }
  function currentIdentity() {
    const handle = api.current(), out = Buffer.alloc(8);
    checked(api.openToken(handle, 8, out), 'OpenProcessToken');
    const token = out.readBigUInt64LE();
    try {
      const value = Buffer.alloc(4), needed = Buffer.alloc(4), job = Buffer.alloc(4);
      checked(api.tokenInfo(token, 29, value, value.length, needed), 'TokenIsAppContainer');
      checked(api.inJob(handle, 0, job), 'IsProcessInJob');
      return {pid: process.pid, created: created(handle), appContainer: value.readUInt32LE() !== 0,
        inJob: job.readUInt32LE() !== 0};
    } finally {api.close(token);}
  }
  function owner(handle, pid) {
    let closed = false;
    return {pid, created: created(handle),
      close() {if (!closed) {closed = true; api.close(handle);}},
      async wait(timeout = 0xffffffff) {
        const result = await new Promise((resolve, reject) => api.wait.async(handle, timeout,
          (error, value) => error ? reject(error) : resolve(value)));
        if (result === 258) throw Error(`Process ${pid} exit timed out`);
        if (result !== 0) throw Error(`WaitForSingleObject: ${result}`);
        const value = Buffer.alloc(4);
        checked(api.exit(handle, value), 'GetExitCodeProcess');
        return value.readUInt32LE();
      },
      async stop() {
        const status = api.wait(handle, 0);
        if (status === 258) {
          // A retained process already terminating can reject TerminateProcess
          // with ACCESS_DENIED. Its signaled handle is the exit authority.
          if (!api.kill(handle, 0)) {
            if (api.error() !== 5) checked(false, 'TerminateProcess');
            return this.wait(10000);
          }
        }
        else if (status !== 0) throw Error(`WaitForSingleObject: ${status}`);
        return this.wait(10000);
      },
    };
  }
  function retain(pid) {
    const handle = api.open(0x100000 | 0x1000 | 1, 0, pid);
    checked(handle, 'OpenProcess');
    return owner(handle, pid);
  }
  function openOriginal(identity) {
    const processOwner = retain(identity.pid);
    if (processOwner.created !== identity.created) {
      processOwner.close(); throw Error('Original process creation time differs');
    }
    return processOwner;
  }
  function launch({executable, args, cwd, env}, {visible = false, inheritConsole = false, breakaway = false} = {}) {
    const quote = value => '"' + value.replace(/(\\*)"/g, '$1$1\\"').replace(/\\+$/g, '$&$&') + '"';
    const command = Buffer.from([executable, ...args].map(quote).join(' ') + '\0', 'utf16le');
    if (command.length / 2 > 32767) throw Error('Command exceeds Windows length limit');
    const entries = Object.entries(env).filter(([, value]) => value !== undefined);
    entries.sort(([a], [b]) => {
      const result = api.compare(a, -1, b, -1, 1);
      checked(result, 'CompareStringOrdinal'); return result - 2;
    });
    const environment = Buffer.from(entries.map(([key, value]) => `${key}=${value}`).join('\0') + '\0\0', 'utf16le');
    const startup = Buffer.alloc(104), info = Buffer.alloc(24);
    startup.writeUInt32LE(104);
    startup.writeUInt32LE(inheritConsole ? 0 : 1, 60);
    startup.writeUInt16LE(visible ? 1 : 0, 64);
    // A hidden NEW_CONSOLE can still open Windows Terminal. Background owners
    // must not request a console window; interactive replacement may request one.
    const flags = 0x400 | (inheritConsole ? 0 : visible ? 0x10 : 0x08000000) | (breakaway ? 0x01000000 : 0);
    checked(api.create(executable, command, null, null, 0, flags,
      environment, cwd, startup, info), 'CreateProcessW');
    const handle = info.readBigUInt64LE(), thread = info.readBigUInt64LE(8), pid = info.readUInt32LE(16);
    api.close(thread);
    return owner(handle, pid);
  }
  const messageBox = koffi.load('user32.dll').func('int __stdcall MessageBoxW(uintptr_t, str16, str16, uint32)');
  function consoleText() {
    const open = fn('uintptr_t __stdcall CreateFileW(str16,uint32,uint32,void*,uint32,uint32,uintptr_t)');
    const info = fn('int __stdcall GetConsoleScreenBufferInfo(uintptr_t,void*)');
    const read = fn('int __stdcall ReadConsoleOutputCharacterW(uintptr_t,void*,uint32,uint32,void*)');
    const handle = BigInt(open('CONOUT$', 0x80000000, 3, null, 3, 0, 0));
    checked(handle !== 0xffffffffffffffffn, 'Open console diagnostic');
    try {
      const state = Buffer.alloc(22);checked(info(handle, state), 'GetConsoleScreenBufferInfo');
      const width = state.readInt16LE(14) - state.readInt16LE(10) + 1, height = state.readInt16LE(16) - state.readInt16LE(12) + 1;
      const length = Math.min(width * height, 8192), data = Buffer.alloc(length * 2), count = Buffer.alloc(4);
      checked(read(handle, data, length, (state.readUInt16LE(12) << 16) | state.readUInt16LE(10), count), 'ReadConsoleOutputCharacterW');
      return data.subarray(0, count.readUInt32LE() * 2).toString('utf16le').trim();
    } finally {api.close(handle);}
  }
  const consoleWindow = fn('uintptr_t __stdcall GetConsoleWindow()');
  const openFile = fn('uintptr_t __stdcall CreateFileW(str16,uint32,uint32,void*,uint32,uint32,uintptr_t)');
  const fileInfo = fn('int __stdcall GetFileInformationByHandleEx(uintptr_t,int,void*,uint32)');
  function sameFile(a, b) {
    const fileID = path => {
      const handle = BigInt(openFile(path, 0x80, 7, null, 3, 0, 0));
      checked(handle !== 0xffffffffffffffffn, 'Open executable identity');
      try {const info = Buffer.alloc(24);checked(fileInfo(handle, 18, info, info.length), 'FileIdInfo');return info;}
      finally {api.close(handle);}
    };
    return fileID(a).equals(fileID(b));
  }
  return {currentIdentity, openOriginal, retain, launch, consoleWindow: () => String(consoleWindow()), sameFile,
    consoleText,
    showError(message) {messageBox(0, message, 'FinShield Kilo could not start', 0x10);},
  };
}
