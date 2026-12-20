"""Owned native fixture: existing FinShield + actual DeerFlow provider/tools.

No installation, Prepare, UAC, credential access, or user policy changes.
"""

import errno
import hashlib
import json
import os
import re
import shlex
import sys
import threading
import time
import unittest
import uuid
from http.server import BaseHTTPRequestHandler, HTTPServer
from pathlib import Path
from types import SimpleNamespace

from deerflow.sandbox.sandbox_provider import shutdown_sandbox_provider


class ClientProbe(unittest.TestCase):
    def test_client_loads_provider_and_runs_native_task(self):
        settings = {key.lower(): os.environ["FINSHIELD_DEERFLOW_" + key] for key in ("EXECUTABLE", "EFFECTIVE", "PYTHON", "SHELL", "WORKSPACE_ROOT")}
        root = Path(settings.pop("workspace_root")) / ("client-" + uuid.uuid4().hex)
        root.mkdir(parents=True)
        os.environ["DEER_FLOW_HOME"] = str(root / "deerflow-home")
        thread_id = root.name

        # Set the owned runtime home before importing DeerFlow's composition
        # root, which can cache paths and checkpoint storage during import.
        import yaml

        from deerflow.client import DeerFlowClient
        from finshield_deerflow import FinShieldSandboxProvider
        from deerflow.sandbox.sandbox_provider import get_sandbox_provider

        policy = Path(settings["effective"])
        before = hashlib.sha256(policy.read_bytes()).hexdigest()
        marker = "DEERFLOW_CLIENT_FINSHIELD_OK"
        requests = []
        script = (
            "from pathlib import Path\n"
            + ("from finshield_deerflow.macos_worker import seatbelt_active as confined\n" if sys.platform == "darwin" else "from finshield_deerflow.linux_worker import linux_confinement_active as confined\n")
            + "assert confined(), 'requires native confinement'\n"
            f"Path('../outputs/client-proof.txt').write_text('{marker}', encoding='utf-8')\n"
            "print('CHILD_NATIVE_CONFINED_TRUE')\n"
        )
        denied = Path(settings["python"]).parent / ("owned-denied-" + uuid.uuid4().hex)
        self.assertFalse(denied.exists())
        denial_code = f"""from pathlib import Path
try:
    Path({str(denied)!r}).write_text('must fail')
except OSError as exc:
    print('DENIED_ERRNO', exc.errno)
    raise
"""
        calls = [
            ("write_file", {"path": "/mnt/user-data/workspace/client_probe.py", "content": script}),
            ("bash", {"command": shlex.join([str(Path(settings["python"])), "/mnt/user-data/workspace/client_probe.py"])}),
            ("read_file", {"path": "/mnt/user-data/outputs/client-proof.txt"}),
            ("bash", {"command": "echo FINSHIELD_TIMEOUT_PID=$$; sleep 30 & wait"}),
            ("bash", {"command": shlex.join([settings["python"], "-c", denial_code])}),
        ]

        class ModelEndpoint(BaseHTTPRequestHandler):
            def log_message(self, *_):
                pass

            def do_POST(self):
                request = json.loads(self.rfile.read(int(self.headers["Content-Length"])))
                requests.append(request)
                completed = [message for message in request["messages"] if message["role"] == "tool"]
                index = len(completed)
                message = {"role": "assistant", "content": None}
                if index < len(calls):
                    name, arguments = calls[index]
                    message["tool_calls"] = [{"id": f"probe-{index}", "type": "function", "function": {"name": name, "arguments": json.dumps(arguments)}}]
                    reason = "tool_calls"
                else:
                    message["content"] = completed[2]["content"]
                    reason = "stop"
                body = json.dumps(
                    {
                        "id": "owned-client-probe",
                        "object": "chat.completion",
                        "created": 0,
                        "model": "finshield-native-probe",
                        "choices": [{"index": 0, "message": message, "finish_reason": reason}],
                        "usage": {"prompt_tokens": 1, "completion_tokens": 1, "total_tokens": 2},
                    }
                ).encode()
                self.send_response(200)
                self.send_header("Content-Type", "application/json")
                self.send_header("Content-Length", str(len(body)))
                self.end_headers()
                self.wfile.write(body)

        server = HTTPServer(("127.0.0.1", 0), ModelEndpoint)
        thread = threading.Thread(target=server.serve_forever, daemon=True)
        thread.start()
        config = {
            "sandbox": {"use": "finshield_deerflow:FinShieldSandboxProvider", "bash_command_timeout": 1, **settings},
            "database": {"backend": "sqlite", "sqlite_dir": str(root / "database")},
            "models": [
                {
                    "name": "finshield-native-probe",
                    "use": "langchain_openai:ChatOpenAI",
                    "model": "finshield-native-probe",
                    "api_key": "owned-local-fixture",
                    "base_url": f"http://127.0.0.1:{server.server_port}/v1",
                    "disable_streaming": True,
                    "max_retries": 0,
                    "timeout": 30,
                    "tiktoken_model_name": "gpt-4o",
                }
            ],
            "tools": [{"name": name, "group": "sandbox", "use": f"deerflow.sandbox.tools:{attribute}"} for name, attribute in (("bash", "bash_tool"), ("write_file", "write_file_tool"), ("read_file", "read_file_tool"))],
            "tool_groups": [{"name": "sandbox"}],
            "skills": {"path": str(root / "skills")},
            "memory": {"enabled": False},
            "title": {"enabled": False},
            "summarization": {"enabled": False},
        }
        config_path = root / "config.yaml"
        config_path.write_text(yaml.safe_dump(config), encoding="utf-8")
        try:
            # Normal public entry: no provider injection, no pre-acquired sandbox,
            # no graph replacement and no directly invoked tool functions.
            client = DeerFlowClient(config_path=str(config_path), thinking_enabled=False)
            events = list(client.stream("Run the fixed native command, file, timeout and denial checks.", thread_id=thread_id, user_id="owned-user"))
            transcript = [{"type": event.type, "data": event.data} for event in events]
            (root / "events.json").write_text(json.dumps(transcript, ensure_ascii=False, default=str), encoding="utf-8")
            print("DeerFlow client transcript:", root / "events.json")
            tool_results = [event.data for event in events if event.type == "messages-tuple" and event.data.get("type") == "tool"]
            self.assertEqual([result["name"] for result in tool_results], [name for name, _ in calls])
            self.assertEqual(tool_results[0]["content"], "OK")
            self.assertIn("CHILD_NATIVE_CONFINED_TRUE", tool_results[1]["content"])
            exit_codes = {
                message["tool_call_id"]: message["additional_kwargs"]["deerflow_tool_meta"]["exit_code"]
                for event in events if event.type == "values"
                for message in event.data.get("messages", [])
                if message.get("type") == "tool" and message.get("name") == "bash"
            }
            self.assertEqual(exit_codes, {"probe-1": 0, "probe-3": 124, "probe-4": 1})
            self.assertIn(marker, tool_results[2]["content"])
            self.assertTrue(any(marker in str(event.data.get("content", "")) for event in events if event.type == "messages-tuple" and event.data.get("type") == "ai"))
            self.assertIn("timed out", tool_results[3]["content"])
            self.assertIn("124", tool_results[3]["content"])
            pid = int(re.search(r"FINSHIELD_TIMEOUT_PID=(\d+)", tool_results[3]["content"])[1])
            if sys.platform == "darwin":
                with self.assertRaises(ProcessLookupError):
                    os.kill(pid, 0)
            # A read-only bubblewrap mount can reject the write before Landlock.
            denial = tool_results[4]["content"]
            denial_errno = re.search(r"DENIED_ERRNO (\d+)", denial)
            self.assertIsNotNone(denial_errno, denial)
            expected = {errno.EPERM, errno.EACCES}
            if sys.platform == "linux":
                expected.add(errno.EROFS)
            self.assertIn(int(denial_errno[1]), expected)
            self.assertIn("Exit Code: 1", denial)
            self.assertFalse(denied.exists())
            self.assertEqual(len(requests), len(calls) + 1)
            provider = get_sandbox_provider()
            self.assertIsInstance(provider, FinShieldSandboxProvider)
            sandbox = provider.get(provider.acquire(thread_id, user_id="owned-user"))
            self.assertEqual((sandbox.root / "outputs/client-proof.txt").read_text(encoding="utf-8"), marker)
            self.assertEqual(sandbox.last_attestation["backend"], "macos_seatbelt_sandbox_exec" if sys.platform == "darwin" else "linux_bubblewrap")
            if sys.platform == "darwin":
                self.assertEqual(sandbox.last_attestation["seatbelt_mode"], "enforce")
            else:
                self.assertIs(sandbox.last_attestation["degraded_execution"], False)
                self.assertIs(sandbox.last_attestation["cgroup_cleanup_succeeded"], True)

            # Exercise the official client's file APIs against the same native
            # workspace. Bind its public storage context, as an embedding host does.
            from deerflow.config.paths import get_paths
            from deerflow.runtime.user_context import reset_current_user, set_current_user

            token = set_current_user(SimpleNamespace(id="owned-user"))
            try:
                self.assertEqual(sandbox.root, get_paths().sandbox_user_data_dir(thread_id, user_id="owned-user"))
                source = root / "external-样本.csv"
                source.write_bytes("name,value\n原生,42\n".encode("utf-8"))
                uploaded = client.upload_files(thread_id, [source])
                self.assertTrue(uploaded["success"], uploaded)
                upload_path = "/mnt/user-data/uploads/" + source.name
                self.assertEqual(sandbox.download_file(upload_path), source.read_bytes())
                self.assertTrue(client.delete_upload(thread_id, source.name)["success"])
                with self.assertRaises(FileNotFoundError):
                    sandbox.download_file(upload_path)
                artifact, _ = client.get_artifact(thread_id, "mnt/user-data/outputs/client-proof.txt")
                self.assertEqual(artifact, marker.encode())
                script_bytes, _ = client.get_artifact(thread_id, "mnt/user-data/workspace/client_probe.py")
                self.assertEqual(script_bytes, (sandbox.root / "workspace/client_probe.py").read_bytes())
                binary = bytes(range(256)) * 4096
                sandbox.update_file("/mnt/user-data/outputs/roundtrip.bin", binary)
                self.assertEqual(sandbox.download_file("/mnt/user-data/outputs/roundtrip.bin", max_bytes=len(binary)), binary)
                with self.assertRaises(OSError):
                    sandbox.download_file("/mnt/user-data/outputs/roundtrip.bin", max_bytes=len(binary) - 1)
                artifact, _ = client.get_artifact(thread_id, "mnt/user-data/outputs/roundtrip.bin")
                self.assertEqual(artifact, binary)
                print("Native shared storage, upload/delete, artifact and bounded binary downloads: OK")
            finally:
                reset_current_user(token)
        finally:
            shutdown_sandbox_provider()
            server.shutdown()
            server.server_close()
            thread.join()
            self.assertEqual(hashlib.sha256(policy.read_bytes()).hexdigest(), before)

    @unittest.skipUnless(sys.platform == "darwin", "Requires macOS Seatbelt")
    def test_macos_large_capture_and_earlier_native_timeout(self):
        from finshield_deerflow.provider import FinShieldSandbox

        settings = {key.lower(): os.environ["FINSHIELD_DEERFLOW_" + key] for key in ("EXECUTABLE", "EFFECTIVE", "PYTHON", "SHELL", "WORKSPACE_ROOT")}
        early_policy = Path(os.environ["FINSHIELD_DEERFLOW_EARLY_EFFECTIVE"])
        root = Path(settings.pop("workspace_root")) / ("native-extra-" + uuid.uuid4().hex)
        root.mkdir()
        policies = [Path(settings["effective"]), early_policy]
        hashes = [hashlib.sha256(path.read_bytes()).hexdigest() for path in policies]
        sandbox = FinShieldSandbox("native-extra", root, **settings)
        try:
            sandbox._invoke("bootstrap")
            size = 2_000_000
            result = sandbox.execute_command(shlex.join([settings["python"], "-c", f"import sys; sys.stdout.write('L' * {size})"]), timeout=20)
            self.assertEqual(result.exit_code, 0, result[-1000:])
            self.assertEqual(result, "L" * size)
            self.assertEqual(sandbox.last_attestation["seatbelt_mode"], "enforce")
            print("Native large capture:", size, "bytes, exact result")

            settings["effective"] = str(early_policy)
            early = FinShieldSandbox("native-early", root, **settings)
            pid_file = root / "outputs/early-pids.json"
            code = (
                "import json,os,subprocess,sys,time; from pathlib import Path; "
                "child=subprocess.Popen([sys.executable,'-c','import time; time.sleep(60)'],start_new_session=True); "
                f"Path({str(pid_file)!r}).write_text(json.dumps([os.getpid(),child.pid])); time.sleep(60)"
            )
            started = time.monotonic()
            with self.assertRaisesRegex(RuntimeError, "timeout_killed") as failure:
                early.execute_command(shlex.join([settings["python"], "-c", code]), timeout=20)
            elapsed = time.monotonic() - started
            self.assertLess(elapsed, 20, "Native policy must expire before the internal command deadline")
            self.assertTrue(pid_file.exists(), str(failure.exception))
            for pid in json.loads(pid_file.read_text()):
                with self.assertRaises(ProcessLookupError, msg=f"Native timeout left process {pid}"):
                    os.kill(pid, 0)
            self.assertEqual(early.last_attestation["seatbelt_mode"], "enforce")
            print("Earlier native timeout:", round(elapsed, 3), "seconds; root and separate-session child reaped;", str(failure.exception))
        finally:
            self.assertEqual([hashlib.sha256(path.read_bytes()).hexdigest() for path in policies], hashes)


if __name__ == "__main__":
    unittest.main(verbosity=2)
