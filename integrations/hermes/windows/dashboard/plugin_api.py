"""Host-local observations. Desktop owns all ordinary management work."""
import importlib.util
from pathlib import Path
from fastapi import APIRouter, HTTPException
from starlette.concurrency import run_in_threadpool

_spec = importlib.util.spec_from_file_location('finshield_host_token', Path(__file__).resolve().parents[1] / 'token_status.py')
_token = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(_token)
router = APIRouter()

def plugin_update_available():
    try:
        from hermes_constants import get_hermes_home
        from hermes_cli.plugins_cadence import cached_git_updates, snapshot_installs
        return 'finshield-hermes' in cached_git_updates(snapshot_installs(get_hermes_home() / 'plugins'))
    except (ImportError, OSError, ValueError):
        return None

@router.get('/status')
async def status():
    try:
        result = _token.backend_status()
    except OSError as error:
        raise HTTPException(status_code=500, detail=f'Cannot read backend token: {error}') from error
    result['pluginUpdateAvailable'] = await run_in_threadpool(plugin_update_available)
    return result

@router.post('/command')
async def command(request: dict):
    raise HTTPException(status_code=409, detail='Hermes management is available from the Desktop plugin only')
