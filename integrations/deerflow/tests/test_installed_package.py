"""Build distributions and exercise installed files outside the source tree."""

from pathlib import Path
import shutil
import subprocess
import sys
import tarfile
import zipfile

import pytest


PROJECT = Path(__file__).resolve().parents[1]


def run(*args, cwd):
    completed = subprocess.run(
        [sys.executable, *args], cwd=cwd, capture_output=True, text=True,
        encoding="utf-8", timeout=180,
    )
    assert completed.returncode == 0, completed.stdout + completed.stderr
    return completed.stdout


@pytest.fixture(scope="module")
def distribution(tmp_path_factory):
    root = tmp_path_factory.mktemp("installed-adapter")
    source = root / "source"
    shutil.copytree(PROJECT, source, ignore=shutil.ignore_patterns(
        "__pycache__", ".pytest_cache", "*.egg-info", "build", "dist",
    ))
    run("-m", "build", "--no-isolation", str(source), "--outdir", str(root / "dist"), cwd=root)
    wheel, = (root / "dist").glob("*.whl")
    run("-m", "pip", "install", "--no-deps", "--target", str(root / "installed"), str(wheel), cwd=root)
    return root, wheel


def probe(distribution, code, *args):
    root, _ = distribution
    # -I ignores the checkout, PYTHONPATH and the user's site-packages. The
    # only added path is pip's installed wheel, never src/ or the fork.
    return run("-I", "-c", "import sys; sys.path.insert(0, sys.argv.pop(1)); " + code,
               str(root / "installed"), *map(str, args), cwd=root)


def test_wheel_contains_all_workers_and_no_deerflow_namespace(distribution):
    _, wheel = distribution
    assert wheel.name.endswith("-py3-none-any.whl")
    with zipfile.ZipFile(wheel) as archive:
        names = archive.namelist()
        for module in ("__init__", "provider", "files", "worker", "windows_worker", "macos_worker", "linux_worker"):
            assert f"finshield_deerflow/{module}.py" in names
        assert not any(name.startswith("deerflow/") for name in names)
        assert any(name.endswith("/licenses/LICENSE") for name in names)
        assert any(name.endswith("/licenses/NOTICE") for name in names)


def test_original_deerflow_loads_installed_provider(distribution):
    output = probe(distribution, """
from deerflow.reflection import resolve_class
from deerflow.sandbox.sandbox_provider import SandboxProvider
from finshield_deerflow.provider import FinShieldSandboxProvider
assert resolve_class('finshield_deerflow.provider:FinShieldSandboxProvider', SandboxProvider) is FinShieldSandboxProvider
from importlib.metadata import distribution
host = distribution('deerflow-harness')
direct = host.read_text('direct_url.json')
assert direct is None or not __import__('json').loads(direct).get('dir_info', {}).get('editable', False)
print(FinShieldSandboxProvider.__module__)
""")
    assert output.strip() == "finshield_deerflow.provider"


@pytest.mark.parametrize("platform", ["win32", "darwin", "linux"])
def test_installed_worker_operates_with_sockets_denied_without_host_provider(distribution, platform):
    probe(distribution, """
def audit(event, args):
    if event == 'socket.__new__':
        raise PermissionError(13, 'Socket creation denied by the owned file-worker fixture')
sys.addaudithook(audit)
from importlib import import_module
module = import_module('finshield_deerflow.' + sys.argv[1] + '_worker')
assert callable(module.dispatch)
assert 'finshield_deerflow.provider' not in sys.modules
from finshield_deerflow.worker import dispatch
from pathlib import Path
Path(sys.argv[2]).mkdir()
request = dict(root=sys.argv[2], shell='unused')
dispatch(dict(request, action='bootstrap'))
dispatch(dict(request, action='write_file', path='/mnt/user-data/workspace/test.py', content='print(1)'))
assert 'finshield_deerflow.provider' not in sys.modules
assert dispatch(dict(request, action='read_file', path='/mnt/user-data/workspace/test.py'))[0] == 'print(1)'
""", {"win32": "windows", "darwin": "macos", "linux": "linux"}[platform],
          distribution[0] / ("workspace-" + platform))


def test_sdist_rebuilds_without_private_checkout(distribution):
    root, _ = distribution
    sdist, = (root / "dist").glob("*.tar.gz")
    with tarfile.open(sdist) as archive:
        archive.extractall(root / "unpacked", filter="data")
    source, = (root / "unpacked").iterdir()
    run("-m", "build", "--wheel", "--no-isolation", str(source), "--outdir", str(root / "rebuilt"), cwd=root)
    assert len(list((root / "rebuilt").glob("*.whl"))) == 1
