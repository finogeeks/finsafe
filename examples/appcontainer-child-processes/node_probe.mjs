// Deliberately small child_process examples for the accompanying article.
import { spawn, exec, execFile, fork } from 'node:child_process';
import { once } from 'node:events';
import { setTimeout as delay } from 'node:timers/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const file = fileURLToPath(import.meta.url);
const marker = 'AC_PROBE_OK';
const emit = (event, fields = {}) => console.log(JSON.stringify({ probe: 'ac-child-process', event, ...fields }));
const announce = (role, pid = process.pid) => emit('process', {
  role, pid, ...(pid === process.pid ? { ppid: process.ppid, runtime: 'node', versions: process.versions } : {}),
});

async function child(mode) {
  announce('leaf');
  await delay(500);
  if (mode === 'echo') {
    console.log(marker);
    console.error('AC_PROBE_STDERR');
  } else if (mode === 'duplex') {
    process.stdin.setEncoding('utf8');
    let input = '';
    for await (const chunk of process.stdin) input += chunk;
    for (const line of input.trim().split('\n')) console.log(`REPLY:${line}`);
    console.log('EOF_RECEIVED');
  } else if (mode === 'stream') {
    for (let i = 0; i < 3; i++) { console.log(`CHUNK:${i}`); await delay(50); }
  } else if (mode === 'bulk') {
    if (!process.stdout.write('X'.repeat(256 * 1024))) await once(process.stdout, 'drain');
  } else if (mode === 'nonzero') {
    console.error('EXPECTED_NONZERO');
    process.exitCode = 7;
  } else if (mode === 'sleep') {
    await delay(5000);
  } else if (mode === 'ipc') {
    const timer = setTimeout(() => { process.exitCode = 2; process.disconnect(); }, 5000);
    process.once('message', message => {
      process.send({ reply: message, pid: process.pid }, error => {
        clearTimeout(timer);
        if (error) process.exitCode = 3;
        process.disconnect();
      });
    });
  } else throw new Error(`Unknown child mode: ${mode}`);
}

function collect(proc, { input, expectedCode = 0, ipc = false } = {}) {
  emit('launch', { argv: proc.spawnargs });
  return new Promise((resolve, reject) => {
    let stdout = '', stderr = '', message;
    let timedOut = false, launchError;
    const timer = setTimeout(() => { timedOut = true; proc.kill(); }, 8000);
    proc.once('spawn', () => announce('child', proc.pid));
    proc.once('error', error => { launchError = error; });
    proc.stdout?.on('data', chunk => { stdout += chunk.toString('utf8'); });
    proc.stderr?.on('data', chunk => { stderr += chunk.toString('utf8'); });
    if (ipc) proc.once('message', value => { message = value; });
    // A failed launch can close stdin before end(); keep the original launch error.
    let stdinError;
    proc.stdin?.on('error', error => { stdinError = error; });
    proc.once('close', (code, signal) => {
      clearTimeout(timer);
      emit('child_stdout', { text: stdout });
      emit('child_stderr', { text: stderr });
      // Retain Python self-token observations in cross-runtime output.
      for (const line of stdout.split(/\r?\n/)) {
        try {
          const event = JSON.parse(line);
          if (event.probe === 'ac-child-process' && event.event === 'process') console.log(line);
        } catch { /* Ordinary child payloads are not protocol events. */ }
      }
      emit('child_exit', { pid: proc.pid, returncode: code, signal });
      if (launchError) return reject(launchError);
      if (stdinError) return reject(stdinError);
      if (timedOut) return reject(new Error('Child watchdog expired'));
      if (code !== expectedCode) return reject(new Error(`Expected exit ${expectedCode}, got ${code}/${signal}`));
      resolve({ stdout, stderr, message });
    });
    if (input !== undefined) proc.stdin.end(input);
    if (ipc) proc.once('spawn', () => proc.send('ping'));
  });
}

function check(condition, message) { if (!condition) throw new Error(message); }
const leafArgs = (mode = 'echo') => [file, '--child', mode];

async function runCase(name) {
  if (name.startsWith('spawn-')) {
    const mode = name.slice('spawn-'.length);
    const stdio = mode === 'pipe' ? ['ignore', 'pipe', 'pipe'] : mode;
    const result = await collect(spawn(process.execPath, leafArgs(), { stdio }));
    if (mode === 'pipe') check(result.stdout.includes(marker) && result.stderr.includes('AC_PROBE_STDERR'), 'Missing output');
    return { stdio: mode, output_asserted: mode === 'pipe' };
  }
  if (name === 'exec') {
    // Fixed Shell command; no path or user text is interpolated.
    const result = await collect(exec('echo AC_PROBE_OK'));
    check(result.stdout.includes(marker), 'Missing Shell output');
    return {};
  }
  if (name === 'exec-file') {
    const result = await collect(execFile(process.execPath, leafArgs()));
    check(result.stdout.includes(marker), 'Missing execFile output');
    return {};
  }
  if (name === 'fork-ipc') {
    const result = await collect(fork(file, ['--child', 'ipc'], { silent: true }), { ipc: true });
    check(result.message?.reply === 'ping', 'Missing IPC reply');
    return {};
  }
  if (['duplex', 'stream', 'bulk', 'nonzero-exit'].includes(name)) {
    const mode = name === 'nonzero-exit' ? 'nonzero' : name;
    const result = await collect(spawn(process.execPath, leafArgs(mode), { stdio: ['pipe', 'pipe', 'pipe'] }), {
      input: name === 'duplex' ? 'hello\nworld\n' : '',
      expectedCode: name === 'nonzero-exit' ? 7 : 0,
    });
    if (name === 'duplex') check(['REPLY:hello', 'REPLY:world', 'EOF_RECEIVED'].every(s => result.stdout.includes(s)), 'Bad duplex/EOF result');
    if (name === 'stream') check([0, 1, 2].every(i => result.stdout.includes(`CHUNK:${i}`)), 'Missing chunks');
    if (name === 'bulk') check(result.stdout.includes('X'.repeat(256 * 1024)), 'Truncated bulk output');
    if (name === 'nonzero-exit') check(result.stderr.includes('EXPECTED_NONZERO'), 'Missing error output');
    return name === 'stream' ? { stream_timing_verified: false } : {};
  }
  if (name === 'cross-python') {
    const python = process.env.AC_PROBE_PYTHON;
    if (!python) return { skip: 'Python executable was not supplied' };
    const result = await collect(spawn(python, [path.join(path.dirname(file), 'python_probe.py'), '--child', 'echo']));
    check(result.stdout.includes(marker), 'Missing Python output');
    return {};
  }
  if (name === 'missing-program') {
    try {
      await collect(spawn(path.join(path.dirname(file), 'intentionally-missing-ac-probe.exe')));
    } catch (error) {
      if (error.code !== 'ENOENT') throw error;
      emit('expected_error', { code: error.code, message: error.message });
      return {};
    }
    throw new Error('Missing program unexpectedly launched');
  }
  throw new Error(`Unknown case: ${name}`);
}

if (process.argv[2] === '--child') {
  await child(process.argv[3]);
} else if (process.argv[2] === '--case') {
  const name = process.argv[3];
  announce('root');
  await delay(200);
  try {
    const details = await runCase(name);
    emit('result', { case: name, status: details.skip ? 'skip' : 'pass', details });
  } catch (error) {
    emit('result', { case: name, status: 'fail', error_type: error.name, code: error.code, message: error.message });
    process.exitCode = 1;
  }
} else {
  throw new Error('Use --case NAME or --child MODE');
}
