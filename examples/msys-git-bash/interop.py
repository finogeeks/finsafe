"""A native Python parent invoking the fixed Git Bash executable."""
import os
import subprocess
import sys

p = subprocess.run([os.environ['MSYS_LAB_BASH'], '--noprofile', '--norc', '-c',
                    "printf 'INTEROP_OK\\n'"], capture_output=True, timeout=12)
sys.stdout.buffer.write(p.stdout)
sys.stderr.buffer.write(p.stderr)
raise SystemExit(p.returncode)
