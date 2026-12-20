"""Bridge DeerFlow's provider contract to the existing native run owners.

Every tool operation, including file access, runs under native confinement. This module
does not install FinShield, prepare permissions, or change Effective YAML.
"""

import base64
import hashlib
import json
import math
import os
import re
import shlex
import stat
import subprocess
import sys
import tempfile
import threading
from functools import cache
from pathlib import Path

from deerflow.config import get_app_config
from deerflow.config.paths import get_paths
from deerflow.sandbox.acquire_serialization import AcquireSerializer, AcquireSerializerClosed
from deerflow.sandbox.env_policy import build_sandbox_env
from deerflow.sandbox.identity import derive_sandbox_scope_token
from deerflow.sandbox.local.local_sandbox import DEFAULT_COMMAND_TIMEOUT_SECONDS, LocalSandbox
from deerflow.sandbox.sandbox import CommandOutput, Sandbox, _validate_extra_env
from deerflow.sandbox.sandbox_provider import SandboxProvider
from deerflow.sandbox.search import GrepMatch

from .files import FinShieldFiles

_DEFAULT_REQUEST_TIMEOUT = 30
_WORKERS = {"linux": "linux_worker.py", "darwin": "macos_worker.py", "win32": "windows_worker.py"}
_IDENTITY_PREFIX = re.compile(
    r"^(?:export (?P<name>DEERFLOW_(?:CHANNEL_)?USER_ID)="
    r"(?P<value>(?:[^;'\"\s]+|'[^']*'|\"[^\"]*\")+)"
    r"|unset (?P<unset>DEERFLOW_(?:CHANNEL_)?USER_ID));\s*"
)


@cache
def _worker_source(platform: str) -> str:
    # Cold imports may run on the event loop. Read only the requested worker
    # on the synchronous invocation path, including the first bootstrap.
    return Path(__file__).with_name(_WORKERS[platform]).read_text(encoding="utf-8")


def _positive_seconds(name: str, value: float) -> float:
    if isinstance(value, bool) or not isinstance(value, (int, float)) or not math.isfinite(value) or value <= 0:
        raise ValueError(f"FinShield {name} must be positive finite seconds")
    return float(value)


def _run_cli(argv: list[str], *, input: bytes | None, cwd: Path, timeout: float) -> subprocess.CompletedProcess:
    # Keep the launcher and its descendants in an owned group. A launcher
    # timeout is a transport failure, never evidence of a payload exit 124.
    with subprocess.Popen(
        argv,
        stdin=subprocess.PIPE if input is not None else subprocess.DEVNULL,
        stdout=subprocess.PIPE,
        stderr=subprocess.PIPE,
        cwd=cwd,
        env=build_sandbox_env({"PYTHONUTF8": "1", "PYTHONIOENCODING": "utf-8"}),
        start_new_session=os.name == "posix",
    ) as process:
        # On Windows communicate() writes stdin synchronously before checking
        # its deadline. A CLI stalled before reading a large upload can fill
        # the pipe. A watchdog must be able to terminate it during that write.
        expired = threading.Event()

        def abort_windows_launch():
            expired.set()
            if process.poll() is None:
                LocalSandbox._terminate_windows_process_tree(process)

        watchdog = None
        if os.name == "nt":
            watchdog = threading.Timer(timeout, abort_windows_launch)
            watchdog.start()
        try:
            stdout, stderr = process.communicate(input=input, timeout=timeout)
        except subprocess.TimeoutExpired:
            expired.set()
            if watchdog is None:
                LocalSandbox._terminate_process_group(process, process.pid)
            else:
                watchdog.join()
        finally:
            if watchdog is not None:
                watchdog.cancel()
                watchdog.join()
        if expired.is_set():
            raise TimeoutError(f"FinShield CLI timed out after {timeout:g} seconds")
        return subprocess.CompletedProcess(argv, process.returncode, stdout, stderr)


class FinShieldSandbox(FinShieldFiles, Sandbox):
    artifact_root = "/mnt/user-data"
    persistent_shell_sessions = False
    marks_read_failures = True

    def __init__(self, id, root, *, executable, effective, python, shell, environment=None, request_timeout=_DEFAULT_REQUEST_TIMEOUT, bash_command_timeout=DEFAULT_COMMAND_TIMEOUT_SECONDS):
        super().__init__(id)
        self.root = Path(root)
        self.executable = str(Path(executable))
        self.effective = str(Path(effective))
        self.python = str(Path(python))
        self.shell = str(Path(shell))
        self._environment = dict(environment or {})
        self._request_timeout = _positive_seconds("request_timeout", request_timeout)
        self._command_timeout = _positive_seconds("bash_command_timeout", bash_command_timeout)
        self._script_state: Path | None = None
        self._revisions: dict[str, str] = {}
        self.last_attestation = None
        self._platform = sys.platform
        if self._platform not in _WORKERS:
            raise RuntimeError("FinShield provider supports native Windows, macOS and Linux only")

    def _invoke(self, action, **arguments):
        worker = _worker_source(self._platform)
        budget = self._request_timeout
        if action == "execute_command":
            budget += arguments["timeout"]
        request = {"action": action, "root": str(self.root), "shell": self.shell, **arguments}
        if self._platform == "linux":
            request["parent_mount_namespace"] = os.readlink("/proc/self/ns/mnt")
        payload = json.dumps(request, ensure_ascii=False).encode("utf-8")
        request_path = None
        try:
            if self._platform != "win32":
                # POSIX capture stdio closes stdin. Authenticate a short-lived
                # request file instead; content and secrets never enter argv.
                with tempfile.NamedTemporaryFile(dir=self.root, prefix=".finshield-", delete=False) as stream:
                    request_path = Path(stream.name)
                    stream.write(payload)
                argv = [self.executable, "--json", "--policy", self.effective, "run", "--stdio", "capture", "--", self.python, "-I", "-c", worker, str(request_path), hashlib.sha256(payload).hexdigest()]
            else:
                argv = [self.executable, "--json", "--work-dir", str(self.root), "run", "--yaml-path", self.effective, "--stdio", "capture", "--", self.python, "-I", "-c", worker]
            completed = _run_cli(argv, input=payload if self._platform == "win32" else None, cwd=self.root, timeout=budget)
        finally:
            if request_path is not None:
                request_path.unlink(missing_ok=True)
        try:
            envelope = json.loads(completed.stdout)
        except (ValueError, UnicodeError) as error:
            raise RuntimeError(completed.stderr.decode("utf-8", errors="replace") or "FinShield returned no execution envelope") from error
        inner = envelope.get("envelope", {}).get("inner", {})
        attestation = inner.get("attestation", {})
        if self._platform == "darwin":
            valid = (
                attestation.get("backend") == "macos_seatbelt_sandbox_exec"
                and attestation.get("seatbelt_mode") == "enforce"
                and attestation.get("sandbox_status") == "sandbox_exec_launched"
                and envelope.get("envelope", {}).get("fallback_used") is False
                and envelope.get("envelope", {}).get("resolved_host_profile") == "mac-seatbelt"
                and attestation.get("degraded_execution", False) is False
                and re.fullmatch(r"sha256:[0-9a-f]{64}", attestation.get("seatbelt_profile_digest", ""))
            )
            if not valid:
                raise RuntimeError("FinShield did not attest enforced macOS Seatbelt")
        elif self._platform == "linux":
            valid = (
                attestation.get("backend") == "linux_bubblewrap"
                and attestation.get("boundary_class") == "namespace_kernel"
                and attestation.get("seccomp_mode") == "enforce"
                and attestation.get("userns_mode") in {"on", "map"}
                and attestation.get("degraded_execution") is False
                and envelope.get("envelope", {}).get("fallback_used") is False
                and envelope.get("envelope", {}).get("resolved_host_profile") == "linux-desktop-isolated"
            )
            if not valid:
                raise RuntimeError("FinShield did not attest undegraded Linux bubblewrap")
        elif attestation.get("backend") != "windows_appcontainer" or attestation.get("degraded_execution") is not False:
            raise RuntimeError("FinShield did not attest an undegraded Windows AppContainer")
        self.last_attestation = attestation
        if inner.get("timed_out") is True:
            message = "FinShield worker timed out"
            if reason := inner.get("termination_reason"):
                message += f" ({reason})"
            if stderr := inner.get("stderr"):
                message += f": {stderr}"
            raise RuntimeError(message)
        if inner.get("exit_code") != 0:
            raise RuntimeError(inner.get("stderr") or "FinShield worker failed")
        result = json.loads(inner["stdout"])
        if self._platform == "darwin" and result.get("seatbelt") is not True:
            raise RuntimeError("Worker is not confined by Seatbelt")
        if self._platform == "linux" and result.get("linux") is not True:
            raise RuntimeError("Worker is not confined by Linux bubblewrap")
        if self._platform == "win32" and result.get("appcontainer") is not True:
            raise RuntimeError("Worker token is not an AppContainer")
        if "error" in result:
            error_type = {"FileNotFoundError": FileNotFoundError, "PermissionError": PermissionError, "ValueError": ValueError}.get(result.get("error_type"), OSError)
            raise error_type(result.get("errno") or 0, result["error"])
        return result

    def execute_command(self, command, env=None, timeout=None):
        _validate_extra_env(env)
        timeout = self._command_timeout if timeout is None else _positive_seconds("timeout", timeout)
        env = {**self._environment, **(env or {})}
        unset_env = []
        # DeerFlow's builtin bash tool prefixes these informational identities
        # with POSIX export/unset. Translate only that exact prefix, never the
        # model's general shell syntax. Native commands remain native commands.
        while match := _IDENTITY_PREFIX.match(command):
            if match["unset"]:
                env.pop(match["unset"], None)
                unset_env.append(match["unset"])
            else:
                env[match["name"]] = shlex.split(match["value"])[0]
            command = command[match.end() :]
        workspace_prefix = "cd /mnt/user-data/workspace; "
        if command.startswith(workspace_prefix):
            command = command[len(workspace_prefix) :]
        result = self._invoke("execute_command", command=command, env=env, timeout=timeout, unset_env=unset_env)
        return CommandOutput(result["result"], result["exit_code"])

    def download_file(self, path, *, max_bytes=None):
        result = self._invoke("download_file", path=path, max_bytes=max_bytes)
        # The worker enforces the limit during reading, before encoding.
        return base64.b64decode(result["result"])

    def list_dir(self, path, max_depth=2):
        return self._invoke("list_dir", path=path, max_depth=max_depth)["result"]

    def glob(self, path, pattern, *, include_dirs=False, max_results=200):
        result = self._invoke("glob", path=path, pattern=pattern, include_dirs=include_dirs, max_results=max_results)["result"]
        return result[0], result[1]

    def grep(self, path, pattern, *, glob=None, literal=False, case_sensitive=False, max_results=100):
        result = self._invoke("grep", path=path, pattern=pattern, glob=glob, literal=literal, case_sensitive=case_sensitive, max_results=max_results)["result"]
        return [GrepMatch(**match) for match in result[0]], result[1]


class FinShieldSandboxProvider(SandboxProvider):
    """Thread-scoped native workers using the operator's existing policy."""

    needs_upload_permission_adjustment = False
    uses_thread_data_mounts = True

    def __init__(self, *, executable=None, effective=None, python=None, shell=None, environment=None, request_timeout=None, bash_command_timeout=None):
        values = dict(executable=executable, effective=effective, python=python, shell=shell)
        if any(value is None for value in values.values()):
            settings = get_app_config().sandbox
            values = {key: value if value is not None else getattr(settings, key, None) for key, value in values.items()}
            if environment is None:
                environment = settings.environment
            if request_timeout is None:
                request_timeout = getattr(settings, "request_timeout", None)
            if bash_command_timeout is None:
                bash_command_timeout = getattr(settings, "bash_command_timeout", None)
        if any(value is None for value in values.values()):
            raise ValueError("FinShield needs executable, effective, python and shell")
        _validate_extra_env(environment)
        self._settings = {
            **values,
            "environment": dict(environment or {}),
            "request_timeout": _DEFAULT_REQUEST_TIMEOUT if request_timeout is None else _positive_seconds("request_timeout", request_timeout),
            "bash_command_timeout": DEFAULT_COMMAND_TIMEOUT_SECONDS if bash_command_timeout is None else _positive_seconds("bash_command_timeout", bash_command_timeout),
        }
        self._acquire_serializer: AcquireSerializer[str] = AcquireSerializer(thread_name_prefix="finshield-acquire")
        self._lock = threading.Lock()
        self._closed = False
        self._active: dict[str, tuple[FinShieldSandbox, str, str]] = {}

    @staticmethod
    def _scope(thread_id, user_id):
        if not thread_id or not user_id:
            raise ValueError("FinShield needs an explicit user_id and thread_id")
        return derive_sandbox_scope_token(user_id=user_id, thread_id=thread_id)

    def _require_open(self):
        if self._closed:
            raise RuntimeError("FinShield provider has been shut down")

    def acquire(self, thread_id=None, *, user_id=None):
        key = self._scope(thread_id, user_id)
        with self._acquire_serializer.hold(key):
            with self._lock:
                self._require_open()
                if key in self._active:
                    return key
            root = get_paths().sandbox_user_data_dir(thread_id, user_id=user_id)
            root.mkdir(parents=True, exist_ok=True)
            info = root.lstat()
            if not stat.S_ISDIR(info.st_mode) or getattr(info, "st_file_attributes", 0) & stat.FILE_ATTRIBUTE_REPARSE_POINT:
                raise PermissionError("Expected a real FinShield workspace directory")
            sandbox = FinShieldSandbox(key, root, **self._settings)
            sandbox._script_state = get_paths().thread_dir(thread_id, user_id=user_id) / "finshield-scripts"
            sandbox._invoke("bootstrap")
            with self._lock:
                self._require_open()
                self._active[key] = (sandbox, thread_id, user_id)
            return key

    async def acquire_async(self, thread_id=None, *, user_id=None):
        return await self._acquire_serializer.run_on_executor(self.acquire, thread_id, user_id=user_id)

    def get(self, sandbox_id):
        with self._lock:
            entry = self._active.get(sandbox_id)
            return entry[0] if entry else None

    def get_scoped(self, sandbox_id, *, thread_id, user_id):
        with self._lock:
            entry = self._active.get(sandbox_id)
            return entry[0] if entry and entry[1:] == (thread_id, user_id) else None

    def release(self, sandbox_id):
        try:
            with self._acquire_serializer.hold(sandbox_id):
                with self._lock:
                    # Files already belong to DeerFlow's thread directory.
                    self._active.pop(sandbox_id, None)
        except AcquireSerializerClosed:
            # A late lease release after shutdown has nothing left to retire.
            return

    def reset(self):
        self.shutdown()

    def shutdown(self):
        with self._lock:
            self._closed = True
            self._active.clear()
        self._acquire_serializer.close()
