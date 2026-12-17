"""Public Host observations and fixed updater requests."""
import importlib.util
from pathlib import Path
from fastapi import APIRouter, HTTPException
from starlette.concurrency import run_in_threadpool

_spec = importlib.util.spec_from_file_location('finshield_host_token', Path(__file__).resolve().parents[1] / 'token_status.py')
_token = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(_token)
_root = Path(__file__).resolve().parents[1]
_runtime = _root / 'runtime' if (_root / 'runtime/package.json').is_file() else _root
_bridge_spec = importlib.util.spec_from_file_location('finshield_hermes_bridge', _runtime / 'bridge/runner.py')
_bridge = importlib.util.module_from_spec(_bridge_spec)
_bridge_spec.loader.exec_module(_bridge)
router = APIRouter()

@router.get('/host')
async def host():
    try:
        return {'ok': True, **_token.backend_status()}
    except OSError as error:
        raise HTTPException(status_code=500, detail=f'Cannot read backend token: {error}') from error

async def management(request):
    _bridge.validate(request)
    def inputs():
        from hermes_constants import get_hermes_home
        from hermes_cli.config import load_config_readonly
        settings = load_config_readonly().get('plugins', {}).get('entries', {}).get('finshield-hermes', {}).get('settings', {})
        return settings, get_hermes_home(), _token.backend_status()['app_container']
    settings, home, protected = await run_in_threadpool(inputs)
    return await _bridge.invoke(request, settings, home, protected)

@router.get('/status')
async def status():
    try:
        result = _token.backend_status()
    except OSError as error:
        raise HTTPException(status_code=500, detail=f'Cannot read backend token: {error}') from error
    try:
        result['management'] = await management({'command': 'status'})
    except (OSError, ValueError, RuntimeError) as error:
        result['management'] = {'phase': 'unavailable', 'error': str(error)}
    return result

@router.post('/command')
async def command(request: dict):
    try:
        return await management(request)
    except ValueError as error:
        raise HTTPException(status_code=400, detail=str(error)) from error
    except (OSError, RuntimeError) as error:
        raise HTTPException(status_code=500, detail=str(error)) from error
