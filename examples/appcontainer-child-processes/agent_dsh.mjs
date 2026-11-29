// Compose the published Cordis services; no substitute subprocess implementation.
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { createHash } from 'node:crypto';

const argv = process.argv.slice(2);
const option = name => argv[argv.indexOf(name) + 1];
const name = option('--case');
const modules = path.resolve(option('--modules'));
const workspace = path.resolve(option('--workspace'));
const python = option('--python');
const leaf = option('--probe');
const emit = (event, fields = {}) => console.log(JSON.stringify({ probe: 'ac-child-process', event, ...fields }));
emit('process', { role: 'root', pid: process.pid, ppid: process.ppid, runtime: 'node', versions: process.versions });

async function load(packageName) {
  const root = path.join(modules, '@deepseek-ai', packageName);
  const file = path.join(root, 'lib/index.js');
  const version = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8')).version;
  emit('implementation', { product: packageName, version, source: file,
    sha256: createHash('sha256').update(fs.readFileSync(file)).digest('hex') });
  return import(pathToFileURL(file).href);
}

let context;
try {
  const { Context } = await load('cordis');
  const { LocalSubprocessRuntime } = await load('dsh-subprocess-local');
  const executor = name === 'dsh-powershell'
    ? (await load('dsh-pwsh-local')).PwshLocalExecutor
    : (await load('dsh-bash-local')).LocalBashExecutor;
  context = new Context();
  await context.plugin(LocalSubprocessRuntime);
  await context.plugin(executor, {
    cwd: workspace, timeoutMs: 15000, maxTimeoutMs: 30000,
    maxOutputBytes: 256 * 1024, maxSpillBytes: 1024 * 1024, graceMs: 1000,
    ...(name === 'dsh-powershell' ? { pwshPath: option('--pwsh') } : {}),
  });
  const command = name === 'dsh-powershell'
    ? `& '${python.replaceAll("'", "''")}' '${leaf.replaceAll("'", "''")}' --child echo`
    : `'${python.replaceAll('\\', '/').replaceAll("'", "'\\''")}' '${leaf.replaceAll('\\', '/').replaceAll("'", "'\\''")}' --child echo`;
  const spec = context.shell.resolve({ command, workdir: workspace, timeoutMs: 15000 });
  emit('entry', { name: `${executor.name}.execute`, command });
  const handle = await context.shell.execute(spec);
  if (handle.pid) emit('process', { role: 'child', pid: handle.pid });
  const result = await handle.result();
  emit('agent_output', { result });
  for (const line of result.stdout.text.split(/\r?\n/)) {
    try {
      const event = JSON.parse(line);
      if (event.probe === 'ac-child-process' && event.event === 'process') console.log(line);
    } catch { /* Keep ordinary payload in agent_output. */ }
  }
  if (result.exitCode !== 0 || result.timedOut || !result.stdout.text.includes('AC_PROBE_OK')) {
    throw new Error(`Tool execution did not return the expected successful output: exit=${result.exitCode}, timedOut=${result.timedOut}`);
  }
  emit('result', { case: name, status: 'pass', details: { exit_code: result.exitCode, actual_service_composition: true } });
} catch (error) {
  emit('result', { case: name, status: 'fail', error_type: error.name, message: error.message });
  process.exitCode = 1;
} finally {
  await context?.fiber.dispose();
}
