"""Contract checks for the native provider; no installed changes."""

import io
import json
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path
from types import SimpleNamespace
from unittest.mock import patch

import pytest

from finshield_deerflow import windows_worker as worker
from finshield_deerflow.provider import FinShieldSandbox, FinShieldSandboxProvider


@pytest.fixture(autouse=True)
def _isolated_finshield_home(tmp_path, monkeypatch):
    monkeypatch.setenv("DEER_FLOW_HOME", str(tmp_path / "gateway"))


class ProviderTests(unittest.TestCase):
    def setUp(self):
        platform = patch("finshield_deerflow.provider.sys.platform", "win32")
        platform.start()
        self.addCleanup(platform.stop)

    def settings(self, root):
        return dict(executable="finsafe.exe", effective="effective.yaml", python=sys.executable, shell="cmd.exe")

    def test_framework_can_load_provider(self):
        from deerflow.reflection import resolve_class
        from deerflow.sandbox.sandbox_provider import SandboxProvider

        self.assertIs(resolve_class("finshield_deerflow:FinShieldSandboxProvider", SandboxProvider), FinShieldSandboxProvider)

    def test_scope_identity_uses_shared_deerflow_contract(self):
        from deerflow.sandbox.identity import derive_sandbox_scope_token

        with tempfile.TemporaryDirectory() as root:
            provider = FinShieldSandboxProvider(**self.settings(root))
            with patch.object(FinShieldSandbox, "_invoke", return_value=None):
                self.assertEqual(
                    provider.acquire("thread", user_id="alice"),
                    derive_sandbox_scope_token(user_id="alice", thread_id="thread"),
                )

    def test_thread_reuse_preserves_user_ownership(self):
        with tempfile.TemporaryDirectory() as root:
            provider = FinShieldSandboxProvider(**self.settings(root))
            with patch.object(FinShieldSandbox, "_invoke", return_value={"result": []}):
                first = provider.acquire("thread", user_id="alice")
                provider.release(first)
                self.assertEqual(first, provider.acquire("thread", user_id="alice"))
                self.assertIsNone(provider.get_scoped(first, thread_id="thread", user_id="bob"))
                self.assertNotEqual(first, provider.acquire("thread", user_id="bob"))

    def test_configured_environment_is_overlaid_by_request_environment(self):
        with tempfile.TemporaryDirectory() as root:
            settings = SimpleNamespace(**self.settings(root), environment={"BASE": "configured", "CONFIG_TOKEN": "owned-fixture"})
            with patch("finshield_deerflow.provider.get_app_config", return_value=SimpleNamespace(sandbox=settings)):
                provider = FinShieldSandboxProvider()
            with patch.object(FinShieldSandbox, "_invoke", return_value={"result": "ok", "exit_code": 0}) as invoke:
                sandbox = provider.get(provider.acquire("thread", user_id="alice"))
                sandbox.execute_command("echo ok", env={"BASE": "request"})
                self.assertEqual(invoke.call_args.kwargs["env"], {"BASE": "request", "CONFIG_TOKEN": "owned-fixture"})

    def test_unconfined_result_is_rejected(self):
        sandbox = FinShieldSandbox("test", Path("workspace"), **self.settings("workspace"))
        unprotected = {"envelope": {"inner": {"exit_code": 0, "stdout": "{}", "attestation": {"backend": "host"}}}}
        with patch("finshield_deerflow.provider._run_cli", return_value=subprocess.CompletedProcess([], 0, json.dumps(unprotected).encode(), b"")):
            with self.assertRaisesRegex(RuntimeError, "AppContainer"):
                sandbox.read_file("/mnt/user-data/workspace/input.txt")

    def test_native_timeout_reports_reason_and_preserves_stderr(self):
        sandbox = FinShieldSandbox("test", Path("workspace"), **self.settings("workspace"))
        for stderr in ("", "worker diagnostic"):
            inner = {
                "attestation": {"backend": "windows_appcontainer", "degraded_execution": False},
                "timed_out": True,
                "termination_reason": "timeout_killed",
                "stderr": stderr,
            }
            completed = subprocess.CompletedProcess([], 0, json.dumps({"envelope": {"inner": inner}}).encode(), b"")
            with self.subTest(stderr=stderr), patch("finshield_deerflow.provider._run_cli", return_value=completed):
                with self.assertRaisesRegex(RuntimeError, "timeout_killed") as failure:
                    sandbox.execute_command("echo ok")
                if stderr:
                    self.assertIn(stderr, str(failure.exception))

    def test_request_secrets_use_stdin(self):
        sandbox = FinShieldSandbox("test", Path("workspace"), **self.settings("workspace"))
        result = {"envelope": {"inner": {"exit_code": 0, "stdout": json.dumps({"appcontainer": True, "result": "ok", "exit_code": 0}), "attestation": {"backend": "windows_appcontainer", "degraded_execution": False}}}}
        with patch("finshield_deerflow.provider._run_cli", return_value=subprocess.CompletedProcess([], 0, json.dumps(result).encode(), b"")) as run:
            self.assertEqual(sandbox.execute_command("echo ok", env={"DEMO_TOKEN": "owned-secret"}), "ok")
            argv = run.call_args.args[0]
            self.assertLess(argv.index("--stdio"), argv.index("--"))
            self.assertEqual(argv[argv.index("--stdio") + 1], "capture")
            self.assertNotIn("owned-secret", " ".join(run.call_args.args[0]))
            self.assertIn(b"owned-secret", run.call_args.kwargs["input"])

    def test_download_limit_is_forwarded(self):
        sandbox = FinShieldSandbox("test", Path("workspace"), **self.settings("workspace"))
        with patch.object(sandbox, "_invoke", return_value={"result": "YWJj"}) as invoke:
            self.assertEqual(sandbox.download_file("/mnt/user-data/outputs/a.bin", max_bytes=3), b"abc")
            self.assertEqual(invoke.call_args.kwargs["max_bytes"], 3)

    def test_framework_identity_prefix_becomes_environment(self):
        sandbox = FinShieldSandbox("test", Path("workspace"), **self.settings("workspace"))
        with patch.object(sandbox, "_invoke", return_value={"result": "ok", "exit_code": 0}) as invoke:
            sandbox.execute_command("export DEERFLOW_USER_ID='alice; one'; unset DEERFLOW_CHANNEL_USER_ID; cd /mnt/user-data/workspace; echo ok")
            self.assertEqual(invoke.call_args.kwargs["command"], "echo ok")
            self.assertEqual(invoke.call_args.kwargs["env"], {"DEERFLOW_USER_ID": "alice; one"})
            self.assertEqual(invoke.call_args.kwargs["unset_env"], ["DEERFLOW_CHANNEL_USER_ID"])

    def test_unsupported_host_is_explicitly_rejected(self):
        with patch("finshield_deerflow.provider.sys.platform", "freebsd"):
            with self.assertRaisesRegex(RuntimeError, "Windows, macOS and Linux"):
                FinShieldSandbox("test", "workspace", **self.settings("workspace"))

    def test_macos_transport_and_attestation(self):
        with tempfile.TemporaryDirectory() as root, patch("finshield_deerflow.provider.sys.platform", "darwin"):
            sandbox = FinShieldSandbox("test", root, **self.settings(root))
            attestation = dict(backend="macos_seatbelt_sandbox_exec", seatbelt_mode="enforce", sandbox_status="sandbox_exec_launched", degraded_execution=False, seatbelt_profile_digest="sha256:" + "a" * 64)

            def run(argv, **kwargs):
                import hashlib

                payload = Path(argv[-2]).read_bytes()
                self.assertEqual(hashlib.sha256(payload).hexdigest(), argv[-1])
                self.assertIn(b"owned-secret", payload)
                self.assertNotIn("owned-secret", " ".join(argv))
                self.assertIn("--policy", argv)
                self.assertNotIn("--yaml-path", argv)
                self.assertLess(argv.index("--stdio"), argv.index("--"))
                self.assertEqual(argv[argv.index("--stdio") + 1], "capture")
                response = dict(seatbelt=True, result="ok", exit_code=0)
                envelope = {"fallback_used": False, "resolved_host_profile": "mac-seatbelt", "inner": dict(attestation=attestation, exit_code=0, stdout=json.dumps(response))}
                return subprocess.CompletedProcess(argv, 0, json.dumps({"envelope": envelope}).encode(), b"")

            with patch("finshield_deerflow.provider._run_cli", side_effect=run):
                self.assertEqual(sandbox.execute_command("echo ok", env={"TOKEN": "owned-secret"}), "ok")
                for key, value in (("backend", "host"), ("seatbelt_mode", "diagnostic"), ("degraded_execution", True), ("sandbox_status", None), ("seatbelt_profile_digest", "")):
                    original = attestation[key]
                    attestation[key] = value
                    with self.assertRaisesRegex(RuntimeError, "Seatbelt"):
                        sandbox.execute_command("echo ok", env={"TOKEN": "owned-secret"})
                    attestation[key] = original
            self.assertEqual(list(Path(root).iterdir()), [])

    def test_linux_transport_and_attestation(self):
        with tempfile.TemporaryDirectory() as root, patch("finshield_deerflow.provider.sys.platform", "linux"), patch("finshield_deerflow.provider.os.readlink", return_value="mnt:[1]"):
            sandbox = FinShieldSandbox("test", root, **self.settings(root))
            attestation = dict(backend="linux_bubblewrap", boundary_class="namespace_kernel", degraded_execution=False, seccomp_mode="enforce", userns_mode="on")
            envelope = dict(fallback_used=False, resolved_host_profile="linux-desktop-isolated", inner=dict(attestation=attestation, exit_code=0, stdout=json.dumps(dict(linux=True, result="ok", exit_code=0))))

            def run(argv, **kwargs):
                payload = json.loads(Path(argv[-2]).read_bytes())
                self.assertEqual(payload["parent_mount_namespace"], "mnt:[1]")
                self.assertLess(argv.index("--stdio"), argv.index("--"))
                self.assertEqual(argv[argv.index("--stdio") + 1], "capture")
                return subprocess.CompletedProcess(argv, 0, json.dumps({"envelope": envelope}).encode(), b"")

            with patch("finshield_deerflow.provider._run_cli", side_effect=run):
                self.assertEqual(sandbox.execute_command("echo ok"), "ok")
                for key, value in (("backend", "host"), ("degraded_execution", True), ("boundary_class", "policy_only"), ("seccomp_mode", "off"), ("userns_mode", "disabled")):
                    original = attestation[key]
                    attestation[key] = value
                    with self.assertRaisesRegex(RuntimeError, "bubblewrap"):
                        sandbox.execute_command("echo ok")
                    attestation[key] = original
            self.assertEqual(list(Path(root).iterdir()), [])

    def test_macos_worker_rejects_unconfined_execution(self):
        from finshield_deerflow import macos_worker

        with patch.object(macos_worker, "seatbelt_active", return_value=False):
            with self.assertRaisesRegex(RuntimeError, "Seatbelt"):
                macos_worker.main()

    def test_macos_worker_rejects_modified_request(self):
        from finshield_deerflow import macos_worker

        with tempfile.TemporaryDirectory() as root:
            path = Path(root) / "request.json"
            path.write_text("{}", encoding="utf-8")
            with patch.object(macos_worker, "seatbelt_active", return_value=True), patch("sys.argv", ["worker", str(path), "0" * 64]):
                with self.assertRaisesRegex(RuntimeError, "digest mismatch"):
                    macos_worker.main()

    def test_worker_reads_utf8_independent_of_windows_codepage(self):
        payload = json.dumps({"content": "集成成功"}, ensure_ascii=False).encode("utf-8")
        stdin = io.TextIOWrapper(io.BytesIO(payload), encoding="cp1252")
        with patch.object(worker, "appcontainer_token", return_value=True), patch.object(worker, "dispatch", return_value=(None, None)) as dispatch, patch("sys.stdin", stdin), patch("sys.stdout", io.StringIO()):
            worker.main()
        self.assertEqual(dispatch.call_args.args[0]["content"], "集成成功")


@pytest.fixture
def finshield_provider(tmp_path, monkeypatch):
    """Run real file operations with only the outer native CLI replaced."""
    from finshield_deerflow import provider
    from finshield_deerflow.worker import dispatch

    def run(argv, *, input, **kwargs):
        if input is None:
            request_path = Path(argv[-2])
            input = request_path.read_bytes()
            request_path.unlink()
        request = json.loads(input)
        request.pop("parent_mount_namespace", None)
        try:
            result, code = dispatch(request)
            response = dict(result=result, exit_code=code)
        except Exception as error:
            response = dict(error_type=type(error).__name__, error=str(error), errno=getattr(error, "errno", None))
        envelope = {"fallback_used": False}
        if sys.platform == "darwin":
            response["seatbelt"] = True
            envelope["resolved_host_profile"] = "mac-seatbelt"
            attestation = dict(backend="macos_seatbelt_sandbox_exec", seatbelt_mode="enforce", sandbox_status="sandbox_exec_launched", seatbelt_profile_digest="sha256:" + "a" * 64)
        elif sys.platform == "linux":
            response["linux"] = True
            envelope["resolved_host_profile"] = "linux-desktop-isolated"
            attestation = dict(backend="linux_bubblewrap", boundary_class="namespace_kernel", seccomp_mode="enforce", userns_mode="on")
        else:
            response["appcontainer"] = True
            attestation = dict(backend="windows_appcontainer")
        attestation["degraded_execution"] = False
        envelope["inner"] = dict(attestation=attestation, exit_code=0, stdout=json.dumps(response))
        return subprocess.CompletedProcess(argv, 0, json.dumps({"envelope": envelope}).encode(), b"")

    monkeypatch.setattr(provider, "_run_cli", run)
    instance = FinShieldSandboxProvider(executable="finsafe", effective="policy.yaml", python=sys.executable, shell="unused")
    try:
        yield instance
    finally:
        instance.shutdown()


def test_finshield_upload_delete_survives_restart_and_only_affects_owner(finshield_provider, monkeypatch):
    from app.gateway.routers import uploads

    provider = finshield_provider
    monkeypatch.setattr(uploads, "get_sandbox_provider", lambda: provider)
    path = "/mnt/user-data/uploads/样本.csv"
    bob = provider.get(provider.acquire("thread", user_id="bob"))
    bob.update_file(path, b"bob")
    alice = provider.get(provider.acquire("thread", user_id="alice"))
    source = uploads.ensure_uploads_dir("thread", user_id="alice") / "样本.csv"
    source.write_bytes(b"alice")
    assert alice.download_file(path) == b"alice"
    provider.shutdown()
    restarted = FinShieldSandboxProvider(executable="finsafe", effective="policy.yaml", python=sys.executable, shell="unused")
    try:
        monkeypatch.setattr(uploads, "get_sandbox_provider", lambda: restarted)
        with patch.object(FinShieldSandbox, "_invoke", side_effect=AssertionError("deletion must not launch a worker")):
            assert uploads._delete_uploaded_file_for_thread("thread", source.name, "alice")["success"]
        sandbox = restarted.get(restarted.acquire("thread", user_id="alice"))
        with pytest.raises(FileNotFoundError):
            sandbox.download_file(path)
        assert bob.download_file(path) == b"bob"
        source.write_bytes(b"replacement")
        assert sandbox.download_file(path) == b"replacement"
    finally:
        restarted.shutdown()


def test_finshield_uses_gateway_storage_without_copying_outputs(finshield_provider):
    from deerflow.config.paths import get_paths

    provider = finshield_provider
    sandbox = provider.get(provider.acquire("shared-thread", user_id="alice"))
    paths = get_paths()
    assert provider.uses_thread_data_mounts
    assert sandbox.root == paths.sandbox_user_data_dir("shared-thread", user_id="alice")
    uploads = paths.sandbox_uploads_dir("shared-thread", user_id="alice")
    (uploads / "input.txt").write_bytes(b"gateway upload")
    assert sandbox.download_file("/mnt/user-data/uploads/input.txt") == b"gateway upload"
    sandbox.update_file("/mnt/user-data/outputs/report.txt", b"ready before release")
    output = paths.sandbox_outputs_dir("shared-thread", user_id="alice") / "report.txt"
    assert output.read_bytes() == b"ready before release"
    with patch.object(sandbox, "_invoke", side_effect=AssertionError("release must not launch a worker")):
        provider.release(sandbox.id)
    assert output.read_bytes() == b"ready before release"


def test_shared_storage_rejects_file_tools_following_links(finshield_provider, tmp_path):
    from support.symlinks import symlink_or_skip

    sandbox = finshield_provider.get(finshield_provider.acquire("thread", user_id="alice"))
    outside = tmp_path / "outside"
    outside.mkdir()
    marker = outside / "keep.txt"
    marker.write_bytes(b"preserve")
    symlink_or_skip(sandbox.root / "outputs" / "redirect", outside, target_is_directory=True)
    with pytest.raises(PermissionError):
        sandbox.write_file("/mnt/user-data/outputs/redirect/keep.txt", "changed")
    assert marker.read_bytes() == b"preserve"


def test_script_artifact_download_uses_deerflow_stored_bytes(finshield_provider):
    from app.gateway.path_utils import resolve_thread_virtual_path

    provider = finshield_provider
    sandbox = provider.get(provider.acquire("thread", user_id="alice"))
    path = "/mnt/user-data/outputs/report.py"
    content = "print('/mnt/user-data/outputs/report.csv')\n"
    sandbox.write_file(path, content)
    assert sandbox.read_file(path) == content
    stored = sandbox.download_file(path)
    assert stored != content.encode("utf-8")
    provider.release(sandbox.id)
    # Use the same owner-scoped path resolution as the artifact endpoint.
    artifact = resolve_thread_virtual_path("thread", path, user_id="alice")
    assert artifact.read_bytes() == stored


def test_script_round_trip_across_workers_and_reacquire(finshield_provider):
    provider = finshield_provider
    sandbox = provider.get(provider.acquire("thread", user_id="alice"))
    script = "/mnt/user-data/workspace/test.py"
    content = "print('/mnt/user-data/outputs/report.csv')\n"
    sandbox.write_file(script, content)
    sandbox.write_file(script, "print(1)\n", append=True)
    assert sandbox.read_file(script, start_line=1, end_line=1) == content.rstrip()
    assert sandbox.grep("/mnt/user-data/workspace", "report")[0][0].line == content.rstrip()
    provider.release(sandbox.id)
    sandbox = provider.get(provider.acquire("thread", user_id="alice"))
    assert sandbox.read_file(script) == content + "print(1)\n"
    uploaded = f"print('{sandbox.root.resolve().as_posix()}/outputs/report.csv')\n"
    for name in (script, "/mnt/user-data/uploads/test.py"):
        sandbox.update_file(name, uploaded.encode())
        assert sandbox.read_file(name) == uploaded


def test_script_revision_invalidated_after_external_replacement(finshield_provider):
    provider = finshield_provider
    sandbox = provider.get(provider.acquire("thread", user_id="alice"))
    script = "/mnt/user-data/workspace/main.py"
    sandbox.write_file(script, "print('/mnt/user-data/outputs/report.csv')")
    target = sandbox.root / "workspace" / "main.py"
    replacement = f"# Changed outside the file tool: {sandbox.root.resolve().as_posix()}/outputs/report.csv"
    target.write_bytes(replacement.encode())
    assert sandbox.read_file(script) == replacement
    target.unlink()
    with pytest.raises(FileNotFoundError) as exc:
        sandbox.read_file(script)
    assert str(sandbox.root) not in str(exc.value)


def test_acquire_serializes_bootstrap_and_release_evicts_client(finshield_provider):
    from concurrent.futures import ThreadPoolExecutor
    from threading import Event

    from deerflow.sandbox.identity import derive_sandbox_scope_token

    provider = finshield_provider
    started, finish = Event(), Event()
    key = derive_sandbox_scope_token(user_id="alice", thread_id="thread")
    original = FinShieldSandbox._invoke

    def invoke(self, action, **kwargs):
        if action == "bootstrap":
            started.set()
            assert finish.wait(5)
        return original(self, action, **kwargs)

    with ThreadPoolExecutor(2) as pool, patch.object(FinShieldSandbox, "_invoke", autospec=True, side_effect=invoke) as calls:
        first = pool.submit(provider.acquire, "thread", user_id="alice")
        try:
            assert started.wait(5)
            assert provider.get(key) is None
            with provider._acquire_serializer.try_hold(key) as available:
                assert not available
            second = pool.submit(provider.acquire, "thread", user_id="alice")
        finally:
            finish.set()
        assert first.result() == second.result() == key
        assert sum(call.args[1] == "bootstrap" for call in calls.call_args_list) == 1
    sandbox = provider.get(key)
    provider.release(key)
    provider.release(key)
    assert provider.get(key) is None
    assert sandbox.root.is_dir()


def test_shutdown_during_acquire_prevents_late_publication(finshield_provider):
    from concurrent.futures import ThreadPoolExecutor
    from threading import Event

    from deerflow.sandbox.identity import derive_sandbox_scope_token

    started, finish = Event(), Event()
    provider = finshield_provider

    def bootstrap(action):
        assert action == "bootstrap"
        started.set()
        assert finish.wait(5)

    with ThreadPoolExecutor(1) as pool, patch.object(FinShieldSandbox, "_invoke", side_effect=bootstrap):
        first = pool.submit(provider.acquire, "thread", user_id="alice")
        try:
            assert started.wait(5)
            provider.shutdown()
        finally:
            finish.set()
        with pytest.raises(RuntimeError, match="shut down"):
            first.result()
        key = derive_sandbox_scope_token(user_id="alice", thread_id="thread")
        assert provider.get(key) is None
        provider.release(key)
        with pytest.raises(RuntimeError):
            provider.acquire("thread", user_id="alice")


def test_cli_deadline_and_posix_request_cleanup(tmp_path, monkeypatch):
    from finshield_deerflow import provider

    settings = SimpleNamespace(executable="cli", effective="policy", python=sys.executable, shell="bash", environment={}, request_timeout=3, bash_command_timeout=17)
    monkeypatch.setattr(provider.sys, "platform", "darwin")
    monkeypatch.setattr(provider, "get_app_config", lambda: SimpleNamespace(sandbox=settings))
    instance = FinShieldSandboxProvider()
    with patch.object(provider, "_run_cli", side_effect=TimeoutError("CLI timed out")) as run:
        with pytest.raises(TimeoutError):
            instance.acquire("thread", user_id="alice")
        assert run.call_args.kwargs["timeout"] == 3
        with patch.object(FinShieldSandbox, "_invoke", return_value=None):
            sandbox = instance.get(instance.acquire("thread", user_id="alice"))
        for operation, seconds in ((lambda: sandbox.read_file("/mnt/user-data/workspace/foo"), 3), (lambda: sandbox.execute_command("echo"), 20), (lambda: sandbox.execute_command("echo", timeout=1), 4)):
            with pytest.raises(TimeoutError):
                operation()
            assert run.call_args.kwargs["timeout"] == seconds
        assert not list(tmp_path.rglob(".finshield-*"))


@pytest.mark.parametrize("payload", [None, b"x" * (1024 * 1024)], ids=["empty", "full-stdin-pipe"])
def test_cli_timeout_reaps_unresponsive_launcher(tmp_path, payload, monkeypatch):
    from finshield_deerflow.provider import _run_cli

    launched = []
    spawn = subprocess.Popen

    def record_launch(*args, **kwargs):
        process = spawn(*args, **kwargs)
        launched.append(process)
        return process

    monkeypatch.setattr(subprocess, "Popen", record_launch)
    with pytest.raises(TimeoutError, match="FinShield CLI"):
        _run_cli([sys.executable, "-I", "-c", "import time; time.sleep(60)"], cwd=tmp_path, input=payload, timeout=0.1)
    assert launched[0].returncode is not None


@pytest.mark.parametrize("seconds", [0, -1, float("nan"), float("inf"), True, "1"])
def test_cli_timeout_requires_positive_finite_seconds(tmp_path, seconds):
    with pytest.raises(ValueError):
        FinShieldSandboxProvider(executable="cli", effective="policy", python=sys.executable, shell="shell", request_timeout=seconds)


def test_hardlinked_output_does_not_block_other_artifacts(finshield_provider):
    import os

    from deerflow.config.paths import get_paths

    provider = finshield_provider
    sandbox = provider.get(provider.acquire("thread", user_id="alice"))
    sandbox.update_file("/mnt/user-data/outputs/first.txt", b"linked")
    os.link(sandbox.root / "outputs/first.txt", sandbox.root / "outputs/alias.txt")
    sandbox.update_file("/mnt/user-data/outputs/report.txt", b"complete")
    provider.release(sandbox.id)
    output = get_paths().sandbox_outputs_dir("thread", user_id="alice")
    assert (output / "report.txt").read_bytes() == b"complete"
    assert not get_paths().sandbox_outputs_dir("thread", user_id="bob").exists()


@pytest.mark.skipif(sys.platform != "win32", reason="Windows non-extended path regression")
def test_script_revision_uses_existing_short_atomic_write_prefix(tmp_path):
    sandbox = FinShieldSandbox("test", tmp_path, executable="cli", effective="policy", python=sys.executable, shell="cmd.exe")
    # The destination fits MAX_PATH; the atomic helper's default temporary
    # filename would exceed it. Keep the long fixture to test the real failure.
    state = tmp_path / ("s" * (175 - len(str(tmp_path))))
    sandbox._script_state = state
    path = "/mnt/user-data/workspace/script.py"
    with patch.object(sandbox, "_invoke", return_value={"result": "fixture-revision"}):
        sandbox.write_file(path, "print('/mnt/user-data/outputs/file')")
    assert sandbox._read_revision(path) == "fixture-revision"
    assert not list(state.glob("*.tmp"))


def test_cold_worker_script_write_succeeds_with_sockets_denied(tmp_path):
    # Match the isolated interpreter used by the native launcher. Import caches
    # from the pytest process would hide import-time networking.
    probe = """
import sys

def audit(event, args):
    if event == "socket.__new__":
        raise PermissionError(13, "Socket creation denied by the owned file-worker fixture")

sys.addaudithook(audit)
from finshield_deerflow.linux_worker import linux_confinement_active
assert "finshield_deerflow.provider" not in sys.modules
from finshield_deerflow.worker import dispatch
request = {"root": sys.argv[1], "shell": "unused"}
dispatch(dict(request, action="bootstrap"))
path = "/mnt/user-data/workspace/test.py"
dispatch(dict(request, action="write_file", path=path, content="print(1)"))
# DeerFlow owns transitive imports and handles denied capability probes.
# The fixture above denies socket creation throughout the actual file operation.
# DeerFlow owns transitive imports. Verify the file-worker boundary rather
# than requiring changes to the host framework's internal module graph.
assert "finshield_deerflow.provider" not in sys.modules
"""
    completed = subprocess.run([sys.executable, "-I", "-c", probe, str(tmp_path)], cwd=tmp_path, capture_output=True, text=True, timeout=30)
    assert completed.returncode == 0, completed.stderr
    assert (tmp_path / "workspace" / "test.py").read_bytes() == b"print(1)"


if __name__ == "__main__":
    unittest.main()
