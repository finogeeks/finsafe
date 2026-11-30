"""Invoke the pinned released Hermes Shell implementation, without a model."""
import argparse
import hashlib
import inspect
import json
from pathlib import Path
import shlex
import sys

p = argparse.ArgumentParser()
p.add_argument('--source', required=True)
p.add_argument('--workspace', required=True)
p.add_argument('--fixture', required=True)
args = p.parse_args()
sys.path.insert(0, args.source)
from tools.environments.local import LocalEnvironment

source = Path(inspect.getfile(LocalEnvironment))
print(json.dumps({'implementation': 'Hermes LocalEnvironment._run_bash',
                  'sha256': hashlib.sha256(source.read_bytes()).hexdigest()}), flush=True)
environment = LocalEnvironment(cwd=args.workspace, timeout=15, env={}, persistent=False)
child = None
try:
    command = 'bash --noprofile --norc ' + shlex.quote(Path(args.fixture).as_posix())
    child = environment._run_bash(command, timeout=15)
    stdout, stderr = child.communicate(timeout=20)
    if stdout:
        sys.stdout.write(stdout.decode('utf-8', 'replace') if isinstance(stdout, bytes) else stdout)
    if stderr:
        sys.stderr.write(stderr.decode('utf-8', 'replace') if isinstance(stderr, bytes) else stderr)
    raise SystemExit(child.returncode)
finally:
    if child is not None and child.poll() is None:
        child.kill()
        child.communicate(timeout=5)
    environment.cleanup()
