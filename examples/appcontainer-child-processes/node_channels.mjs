// Run with --input-type=module -e SOURCE MODE to bypass main-file root metadata
// lookup and isolate the child_process channel behavior. This is a diagnostic,
// not a substitute for the file-entry and actual-Agent cases.
import { spawn } from 'node:child_process';
import { setTimeout as delay } from 'node:timers/promises';

const mode = process.argv[1];
const emit = (event, fields = {}) => console.log(JSON.stringify({ probe: 'ac-child-process', event, ...fields }));
emit('process', { role: 'root', pid: process.pid, ppid: process.ppid, runtime: 'node', versions: process.versions });
await delay(500);
const leaf = mode === 'ipc'
  ? "process.on('message',m=>process.send({reply:m},()=>process.disconnect()));setTimeout(()=>process.exit(2),5000).unref()"
  : "process.stdout.write('AC_PROBE_OK\\n')";
const stdio = mode === 'pipe' ? ['inherit', 'pipe', 'pipe']
  : mode === 'ipc' ? ['inherit', 'inherit', 'inherit', 'ipc'] : 'inherit';
let child;
try {
  const output = await new Promise((resolve, reject) => {
    let stdout = '', message;
    emit('stage', { name: 'before_spawn', mode });
    child = spawn(process.execPath, ['-e', leaf], { stdio });
    emit('stage', { name: 'spawn_returned', mode });
    const timer = setTimeout(() => { child.kill(); reject(new Error('Child watchdog expired')); }, 7000);
    child.once('spawn', () => {
      emit('process', { role: 'child', pid: child.pid });
      if (mode === 'ipc') child.send('ping');
    });
    child.once('error', error => { clearTimeout(timer); reject(error); });
    child.stdout?.on('data', chunk => { stdout += chunk.toString(); });
    child.stderr?.on('data', chunk => process.stderr.write(chunk));
    child.once('message', value => { message = value; });
    child.once('close', (code, signal) => {
      clearTimeout(timer);
      if (code !== 0) reject(new Error(`Child exit ${code}/${signal}`));
      else resolve({ stdout, message, code });
    });
  });
  if (mode === 'pipe' && !output.stdout.includes('AC_PROBE_OK')) throw new Error('Missing output');
  if (mode === 'ipc' && output.message?.reply !== 'ping') throw new Error('Missing IPC reply');
  emit('result', { case: `node-eval-${mode}`, status: 'pass', details: output });
} catch (error) {
  emit('result', { case: `node-eval-${mode}`, status: 'fail', code: error.code, message: error.message });
  process.exitCode = 1;
}
