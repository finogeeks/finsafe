"""Freeze first; run once; save evidence and stop at the first unsuccessful case."""
import argparse
import ctypes
from ctypes import wintypes as W
from datetime import datetime, timezone
import hashlib
import importlib.util
import json
import os
from pathlib import Path
import shlex
import subprocess
import sys
import threading
import time

HERE = Path(__file__).resolve().parent


def digest(path):
    with Path(path).open('rb') as stream:
        return hashlib.file_digest(stream, 'sha256').hexdigest()


def save(path, data):
    path.write_text(json.dumps(data, indent=2, ensure_ascii=True) + '\n', encoding='utf-8')


def inputs(config, config_path):
    paths = [config_path, *config['freeze_inputs']]
    paths += [str(p) for p in HERE.iterdir() if p.is_file() and p.suffix in ('.py', '.mjs', '.sh', '.json')]
    return {str(Path(p).resolve()): digest(p) for p in sorted(set(paths))}


def image_path(pid):
    kernel = ctypes.WinDLL('kernel32', use_last_error=True)
    kernel.OpenProcess.argtypes = [W.DWORD, W.BOOL, W.DWORD]
    kernel.OpenProcess.restype = W.HANDLE
    kernel.QueryFullProcessImageNameW.argtypes = [W.HANDLE, W.DWORD, W.LPWSTR, ctypes.POINTER(W.DWORD)]
    kernel.CloseHandle.argtypes = [W.HANDLE]
    handle = kernel.OpenProcess(0x1000, False, pid)
    if not handle:
        return None
    try:
        length = W.DWORD(32768)
        buffer = ctypes.create_unicode_buffer(length.value)
        return buffer.value if kernel.QueryFullProcessImageNameW(handle, 0, buffer, ctypes.byref(length)) else None
    finally:
        kernel.CloseHandle(handle)


def contains_bash_call(value):
    if isinstance(value, dict):
        if value.get('type') == 'tool_use' and value.get('name', '').lower() == 'bash':
            return True
        return any(contains_bash_call(v) for v in value.values())
    return isinstance(value, list) and any(contains_bash_call(v) for v in value)


def command_for(case, config, workspace):
    paths = config['paths']
    kind = case['kind']
    if kind == 'bash-version':
        return [paths['bash'], '--version']
    if kind in ('bash', 'bash-cwd'):
        return [paths['bash'], '--noprofile', '--norc', '-c', case['command']]
    if kind == 'python-bash':
        return [paths['python'], str(HERE / 'interop.py')]
    if kind == 'node-bash':
        return [paths['node'], str(HERE / 'interop.mjs')]
    if kind == 'hermes':
        return [paths['hermes_python'], str(HERE / 'hermes_entry.py'),
                '--source', paths['hermes_source'], '--workspace', str(workspace),
                '--fixture', str(HERE / 'agent-shell.sh')]
    if kind == 'codebuddy':
        fixture = shlex.quote((HERE / 'agent-shell.sh').as_posix())
        exact = 'bash --noprofile --norc ' + fixture
        prompt = ('This is a bounded local compatibility test. Use the Bash tool exactly once to execute '
                  + exact + '. Do not modify the command or any script. Do not read other files, '
                  'use other tools, install software, retry or fix an error. If it fails, report the error. '
                  'If it succeeds, report its output. All files belong to this synthetic test workspace.')
        return [*config['codebuddy_argv'], '-p', prompt, '--output-format', 'stream-json',
                '--tools', 'Bash', '--allowedTools', 'Bash', '-y', '--max-turns', '3',
                '--no-session-persistence', '--strict-mcp-config', '--mcp-config', '{"mcpServers":{}}']
    raise ValueError('Unknown case kind: ' + kind)


def execute(case, backend, config, identity, lab):
    workspace = lab / 'workspace' / backend / case['id']
    workspace.mkdir(parents=True, exist_ok=False)
    folder = lab / 'captures' / backend / case['id']
    folder.mkdir(parents=True, exist_ok=False)
    command = command_for(case, config, workspace)
    launcher = config['backends'][backend]
    argv = [*launcher, *command]
    env = os.environ.copy()
    for key in ('BASH_ENV', 'ENV', 'SHELLOPTS', 'BASHOPTS'):
        env.pop(key, None)
    env.update(MSYS_LAB_BASH=config['paths']['bash'].replace('\\', '/'),
               MSYS_LAB_PYTHON=config['paths']['python'].replace('\\', '/'),
               MSYS_LAB_NODE=config['paths']['node'].replace('\\', '/'),
               MSYS_LAB_GIT=config['paths']['git'].replace('\\', '/'),
               HERMES_GIT_BASH_PATH=config['paths']['bash'],
               SHELL=config['paths']['bash'], DISABLE_AUTOUPDATER='1',
               PYTHONIOENCODING='utf-8', PYTHONUTF8='1', PYTHONDONTWRITEBYTECODE='1',
               TEMP=str(lab / 'temp'), TMP=str(lab / 'temp'),
               GIT_CONFIG_NOSYSTEM='1', GIT_CONFIG_GLOBAL=str(lab / 'empty.gitconfig'))
    git_root = Path(config['paths']['bash']).parent.parent
    env['PATH'] = os.pathsep.join([str(git_root / 'bin'), str(git_root / 'usr/bin'),
                                  str(Path(config['paths']['node']).parent), env.get('PATH', '')])
    if case['kind'] == 'hermes':
        home = lab / 'homes' / backend / 'hermes'
        home.mkdir(parents=True, exist_ok=False)
        env.update(HERMES_HOME=str(home), HOME=str(home), USERPROFILE=str(home))
    record = {'id': case['id'], 'backend': backend, 'argv': argv, 'cwd': str(workspace),
              'status': 'not-completed', 'observations': [], 'scope': case['kind']}
    started = time.monotonic()
    try:
        proc = subprocess.Popen(argv, cwd=workspace, env=env, stdin=subprocess.DEVNULL,
                                stdout=subprocess.PIPE, stderr=subprocess.PIPE)
    except OSError as error:
        record.update(status='launch-error', error=str(error), winerror=getattr(error, 'winerror', None))
        save(folder / 'result.json', record)
        return record
    stop = threading.Event()
    observed = {}

    def observe():
        while not stop.is_set():
            try:
                candidates = [{'pid': proc.pid, 'image_name': Path(command[0]).name}] if not launcher else []
                candidates += identity.snapshot_descendants(proc.pid)
                for item in candidates:
                    if item['image_name'].lower() != 'bash.exe':
                        continue
                    pid = item['pid']
                    if pid not in observed or observed[pid].get('appcontainer') is None:
                        observed[pid] = {**item, **identity.inspect_process(pid), 'image_path': image_path(pid)}
            except Exception as error:
                record.setdefault('observation_errors', []).append(str(error))
            stop.wait(0.02)

    thread = threading.Thread(target=observe, daemon=True)
    thread.start()
    timed_out = False
    with (folder / 'stdout.bin').open('wb') as out, (folder / 'stderr.bin').open('wb') as err:
        def drain(source, destination):
            while chunk := source.read(8192):
                destination.write(chunk)
                destination.flush()
        readers = [threading.Thread(target=drain, args=(proc.stdout, out), daemon=True),
                   threading.Thread(target=drain, args=(proc.stderr, err), daemon=True)]
        for reader in readers:
            reader.start()
        try:
            proc.wait(timeout=case.get('timeout', 20))
        except subprocess.TimeoutExpired:
            timed_out = True
            cleanup = subprocess.run(['taskkill.exe', '/PID', str(proc.pid), '/T', '/F'],
                                     capture_output=True, timeout=10)
            record['watchdog_cleanup_returncode'] = cleanup.returncode
            proc.wait(timeout=10)
        finally:
            stop.set()
            thread.join(timeout=2)
        for reader in readers:
            reader.join(timeout=3)
        record['output_streams_closed'] = all(not r.is_alive() for r in readers)
    stdout = (folder / 'stdout.bin').read_bytes().decode('utf-8', 'replace')
    stderr = (folder / 'stderr.bin').read_bytes().decode('utf-8', 'replace')
    code = proc.returncode
    if backend == 'mxc':
        for line in stderr.splitlines():
            try:
                envelope = json.loads(line)
                if 'mxc_sdk_version' in envelope and isinstance(envelope.get('result'), dict):
                    code = envelope['result'].get('exitCode', code)
                    timed_out |= bool(envelope['result'].get('timedOut'))
            except ValueError:
                pass
    problems = []
    if timed_out:
        problems.append('timeout')
    if code != case.get('exit', 0):
        problems.append(f'unexpected exit: {code}')
    if not record['output_streams_closed']:
        problems.append('output streams did not close')
    for key, text in [('stdout', stdout), ('stderr', stderr)]:
        for marker in case.get(key, []):
            if marker not in text:
                problems.append(f'missing {key} marker: {marker}')
    for marker in case.get('absent_stdout', []):
        if marker in stdout:
            problems.append('unexpected output: ' + marker)
    files = case.get('files', {}).copy()
    if case['kind'] in ('codebuddy', 'hermes'):
        files['agent-result.txt'] = 'AGENT-PIPELINE-OK\nPYTHON_FROM_AGENT_OK\nMSYS_AGENT_OK'
        if case['kind'] == 'codebuddy':
            messages = []
            for line in stdout.splitlines():
                try:
                    messages.append(json.loads(line))
                except ValueError:
                    pass
            if not contains_bash_call(messages):
                problems.append('no structured Bash tool call observed')
    for relative, marker in files.items():
        target = workspace / relative
        if not target.is_file() or marker not in target.read_text(encoding='utf-8').replace('\r\n', '\n'):
            problems.append('missing expected file content: ' + relative)
    if case['kind'] == 'bash-cwd':
        if os.path.normcase(stdout.strip().replace('/', '\\')) != os.path.normcase(str(workspace)):
            problems.append('working directory changed')
    if case['kind'] in ('codebuddy', 'hermes'):
        cwd_file = workspace / 'agent-cwd.txt'
        if not cwd_file.exists() or os.path.normcase(cwd_file.read_text(encoding='utf-8').strip().replace('/', '\\')) != os.path.normcase(str(workspace)):
            problems.append('agent working directory not preserved')
    record['observations'] = list(observed.values())
    expected = backend != 'ordinary'
    exact_targets = [item for item in observed.values() if item.get('image_path') and
                     os.path.normcase(item['image_path']) == os.path.normcase(config['paths']['bash'])]
    if not exact_targets:
        problems.append('fixed Git Bash executable not observed')
    elif any(item.get('appcontainer') is not expected for item in exact_targets):
        problems.append('AC identity mismatch or unknown')
    record.update(status='pass' if not problems else 'fail', problems=problems,
                  outer_returncode=proc.returncode, target_returncode=code, timed_out=timed_out,
                  elapsed_seconds=round(time.monotonic() - started, 3))
    save(folder / 'result.json', record)
    return record


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('action', choices=['freeze', 'run'])
    parser.add_argument('--config', required=True, type=Path)
    args = parser.parse_args()
    config_path = args.config.resolve()
    config = json.loads(config_path.read_text(encoding='utf-8-sig'))
    lab = Path(config['lab']).resolve()
    freeze_path = lab / 'freeze.json'
    hashes = inputs(config, str(config_path))
    if args.action == 'freeze':
        if freeze_path.exists():
            raise RuntimeError('Freeze already exists; do not overwrite it')
        save(freeze_path, {'created_utc': datetime.now(timezone.utc).isoformat(), 'sha256': hashes})
        print(f'Frozen {len(hashes)} input files. No experiments executed.')
        return 0
    frozen = json.loads(freeze_path.read_text(encoding='utf-8'))['sha256']
    if hashes != frozen:
        raise RuntimeError('Frozen input mismatch; stop without running any case')
    if (lab / 'STOP.json').exists() or (lab / 'report.json').exists():
        raise RuntimeError('This campaign already ran or stopped; no automatic retry')
    spec = importlib.util.spec_from_file_location('msys_identity', config['identity_module'])
    identity = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(identity)
    cases = json.loads((HERE / 'cases.json').read_text(encoding='utf-8'))
    report = {'started_utc': datetime.now(timezone.utc).isoformat(), 'versions': config['versions'],
              'backends': config['backends'], 'freeze_file': str(freeze_path),
              'policy': 'stop at first unsuccessful case; no automatic repair or retry', 'cases': []}
    for backend in config['backend_order']:
        priority = config.get('case_priority', {}).get(backend, [])
        ordered = sorted(cases, key=lambda c: priority.index(c['id']) if c['id'] in priority else len(priority))
        for case in ordered:
            if inputs(config, str(config_path)) != frozen:
                save(lab / 'STOP.json', {'reason': 'frozen inputs changed', 'backend': backend, 'case': case['id']})
                return 2
            result = execute(case, backend, config, identity, lab)
            report['cases'].append(result)
            report['scripts_unchanged'] = inputs(config, str(config_path)) == frozen
            save(lab / 'report.json', report)
            print(f"{backend} {case['id']}: {result['status']}", flush=True)
            if result['status'] != 'pass' or not report['scripts_unchanged']:
                save(lab / 'STOP.json', {'backend': backend, 'case': case['id'],
                                       'problems': result.get('problems', [result.get('error')]),
                                       'scripts_unchanged': report['scripts_unchanged']})
                return 1
    return 0


if __name__ == '__main__':
    try:
        raise SystemExit(main())
    except Exception as error:
        print(f'STOP: {type(error).__name__}: {error}', file=sys.stderr)
        raise SystemExit(2)
