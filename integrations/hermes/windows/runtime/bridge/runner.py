"""The public Host entry starts one fixed bridge, never a caller's program."""
import json
import os
from pathlib import Path
import re
import subprocess
from starlette.concurrency import run_in_threadpool

MAX_FRAME = 16_384
ENTRY = Path(__file__).with_name('host.mjs')
WINDOWS_RUNTIME_ENV = ('SystemRoot', 'SystemDrive', 'PATH', 'TEMP', 'TMP', 'USERPROFILE',
                       'LOCALAPPDATA', 'APPDATA', 'ProgramData', 'ProgramFiles')


def validate(request):
    command = request.get('command')
    fields = {'command', 'release'} if command in ('install', 'start_protection') else {'command'}
    if not isinstance(command, str) or command not in {'startup', 'status', 'ensure', 'install', 'exit', 'later', 'start_protection'} or set(request) - fields:
        raise ValueError('Unknown Hermes management request')
    release = request.get('release', '')
    if ('release' in request or command == 'install') and (not isinstance(release, str) or not re.fullmatch(r'\d+\.\d+\.\d+', release)):
        raise ValueError('Select a stable FinShield release')


def exchange(request, settings, home, protected_host):
    from pm import installed_package
    runtime = installed_package('node')
    if (runtime is None or runtime.binary is None) and not protected_host and request['command'] in {'startup', 'ensure', 'install'}:
        from pm import ensure
        ensure('node', explicit=True)
        runtime = installed_package('node')
    if runtime is None or runtime.binary is None:
        raise RuntimeError('Hermes-managed Node runtime is unavailable')
    payload = {'request': request, 'settings': settings, 'home': str(home),
               'apiPid': os.getpid(), 'protectedHost': protected_host}
    encoded = json.dumps(payload, ensure_ascii=False).encode('utf-8')
    if len(encoded) > MAX_FRAME:
        raise ValueError('Hermes bridge request exceeds 16 KiB')
    with subprocess.Popen([str(runtime.binary), str(ENTRY)], stdin=subprocess.PIPE,
                          stdout=subprocess.PIPE, stderr=subprocess.STDOUT,
                          env={name: os.environ[name] for name in WINDOWS_RUNTIME_ENV if name in os.environ},
                          creationflags=subprocess.CREATE_NO_WINDOW) as child:
        try:
            child.stdin.write(encoded + b'\n')
            child.stdin.close()
            output = child.stdout.readline(MAX_FRAME + 2)
            if len(output.rstrip(b'\r\n')) > MAX_FRAME:
                raise RuntimeError('Hermes bridge response exceeds 16 KiB')
            if not output:
                raise RuntimeError(f'Hermes bridge exited ({child.wait()}) before replying')
            result = json.loads(output)
            code = child.wait()
            if not result.get('ok'):
                raise RuntimeError(result.get('error', 'Hermes bridge failed'))
            if code:
                raise RuntimeError(f'Hermes bridge exited ({code})')
            return result['value']
        finally:
            if child.poll() is None:
                child.terminate()
                child.wait()


async def invoke(request, settings, home, protected_host):
    validate(request)
    return await run_in_threadpool(exchange, request, settings, home, protected_host)
