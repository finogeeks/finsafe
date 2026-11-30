// A native Node parent invoking the same fixed Git Bash executable.
import { spawn } from 'node:child_process';
const child = spawn(process.env.MSYS_LAB_BASH,
  ['--noprofile', '--norc', '-c', "printf 'INTEROP_OK\\n'"],
  { stdio: ['ignore', 'pipe', 'pipe'] });
child.stdout.pipe(process.stdout);
child.stderr.pipe(process.stderr);
const timer = setTimeout(() => child.kill(), 12000);
child.once('error', error => { clearTimeout(timer); console.error(error); process.exitCode = 1; });
child.once('close', code => { clearTimeout(timer); process.exitCode = code ?? 1; });
