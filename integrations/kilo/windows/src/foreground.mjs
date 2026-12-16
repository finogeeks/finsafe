import {existsSync, mkdtempSync, unlinkSync, rmdirSync} from 'node:fs';
import {join, dirname, isAbsolute} from 'node:path';
import {tmpdir} from 'node:os';
import {execFileSync} from 'node:child_process';
import {randomUUID} from 'node:crypto';
import {readLocalState,writeLocalState,loadKoffi} from '@finogeeks2026/finsafe-sdk';

function identity(value) {
  if (!value || !Number.isSafeInteger(value.pid) || value.pid <= 0 || typeof value.created !== 'string' || !/^\d+$/.test(value.created))
    throw Error('Invalid foreground process identity');
  return {pid: value.pid, created: value.created};
}
const same = (a, b) => a.pid === b.pid && a.created === b.created;
export function foregroundConnection(original, native, env = process.env, records = {read:readLocalState,write:writeLocalState}) {
  const directory = env.FINSHIELD_KILO_TERMINAL;
  if (!directory || original.appContainer) return;
  if (!isAbsolute(directory) || directory.includes('\0')) throw Error('Invalid foreground directory');
  const owner = records.read(directory, 'owner');
  identity(owner.launcher);identity(owner.original);
  if (owner.protocol !== 1 || !same(owner.original, original) || owner.console !== native.consoleWindow()) throw Error('Foreground owner differs from this Kilo');
  if (typeof owner.executable !== 'string' || !isAbsolute(owner.executable) || owner.executable.includes('\0')
      || !native.sameFile(owner.executable, process.execPath)) throw Error('Foreground executable differs from this Kilo');
  const launcher = native.openOriginal(owner.launcher);launcher.close();
  return {executable: owner.executable, register(hello) {
    identity(hello.coordinator);identity(hello.original);
    if (!same(hello.original, original)) throw Error('Foreground coordinator belongs to another Kilo');
    records.write(directory, 'coordinator', {protocol: 1, original: identity(original), coordinator: identity(hello.coordinator)});
  }};
}
export function locateKilo(env = process.env) {
  if (env.FINSHIELD_KILO_EXE) {
    if (!isAbsolute(env.FINSHIELD_KILO_EXE) || env.FINSHIELD_KILO_EXE.includes('\0')) throw Error('FINSHIELD_KILO_EXE must be an absolute executable path');
    return env.FINSHIELD_KILO_EXE;
  }
  const paths = execFileSync('where.exe', ['kilo'], {encoding: 'utf8', windowsHide: true}).trim().split(/\r?\n/);
  for (const path of paths) {
    if (/kilo\.exe$/i.test(path)) return path;
    const candidate = join(dirname(path), 'node_modules/@kilocode/cli/node_modules/@kilocode/cli-windows-x64/bin/kilo.exe');
    if (existsSync(candidate)) return candidate;
  }
  throw Error('Cannot locate installed Windows Kilo. Install @kilocode/cli or set FINSHIELD_KILO_EXE.');
}
export async function runForeground({kilo, args, cwd, env = process.env}, native) {
  const koffi = loadKoffi();
  const directory = mkdtempSync(join(tmpdir(), 'finshield-kilo-terminal-'));
  const kernel = koffi.load('kernel32.dll');
  const type = koffi.proto(`int __stdcall ForegroundCtrl_${randomUUID().replaceAll('-', '')}(uint32)`);
  const handler = koffi.register(value => value === 0 || value === 1 ? 1 : 0, koffi.pointer(type));
  const control = kernel.func('int __stdcall SetConsoleCtrlHandler(void*,int)');
  let original, coordinator;
  if (!control(handler, 1)) {koffi.unregister(handler);rmdirSync(directory);throw Error('Cannot retain foreground console control');}
  try {
    const childEnv = {...env, FINSHIELD_KILO_TERMINAL: directory};
    for (const key of Object.keys(childEnv)) if (key.toUpperCase() === 'BUN_BE_BUN') delete childEnv[key];
    original = native.launch({executable: kilo, args, cwd, env: childEnv}, {inheritConsole: true});
    writeLocalState(directory, 'owner', {protocol: 1, executable: kilo, launcher: identity(native.currentIdentity()), original: identity(original), console: native.consoleWindow()});
    let departed = false;
    const completion = original.wait().then(code => {departed = true;return code;});
    const retainCoordinator = () => {
      const frame = readLocalState(directory, 'coordinator');if (!frame) return;
      identity(frame.original);identity(frame.coordinator);
      if (frame.protocol !== 1 || !same(frame.original, original)) throw Error('Foreground handoff identity differs');
      coordinator = native.openOriginal(frame.coordinator);
    };
    try {
      while (!departed && !coordinator) {retainCoordinator();if (!coordinator) await new Promise(resolve => setTimeout(resolve, 50));}
    } catch (error) {await completion;throw error;}
    const code = await completion;
    if (!coordinator) retainCoordinator();
    return coordinator ? await coordinator.wait() : code;
  } finally {
    original?.close();coordinator?.close();control(handler, 0);koffi.unregister(handler);
    // This exact directory was created above. Never recurse into user paths.
    for (const name of ['state.sqlite', 'state.sqlite-wal', 'state.sqlite-shm', 'owner.json', 'coordinator.json', 'coordinator.json.new']) {
      const path = join(directory, name);if (existsSync(path)) unlinkSync(path);
    }
    rmdirSync(directory);
  }
}
