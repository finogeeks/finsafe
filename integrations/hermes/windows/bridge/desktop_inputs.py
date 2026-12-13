"""Read the selected Hermes profile through official APIs. Never install or prepare."""
import json
import sys
from pathlib import Path

sys.path.insert(0, sys.argv[1])
from hermes_cli.config import load_config_readonly
from hermes_constants import get_hermes_home
from hermes_cli.plugins_cadence import cached_git_updates, snapshot_installs

settings = load_config_readonly().get('plugins', {}).get('entries', {}).get('finshield-hermes', {}).get('settings', {})
home = get_hermes_home()
if home.resolve() != Path(sys.argv[2]).resolve():
    raise RuntimeError('Hermes readonly configuration resolved a different profile home')
updates = cached_git_updates(snapshot_installs(home / 'plugins'))
print(json.dumps({'settings': settings, 'pluginUpdateAvailable': 'finshield-hermes' in updates}))
