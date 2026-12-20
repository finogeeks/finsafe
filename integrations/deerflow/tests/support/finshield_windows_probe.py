"""Owned native fixture: existing FinShield + actual DeerFlow provider/tools.

No installation, Prepare, UAC, credential access, or user policy changes.
"""

import hashlib
import json
import os
import threading
import unittest
import uuid
from http.server import BaseHTTPRequestHandler, HTTPServer
from pathlib import Path
from types import SimpleNamespace

from deerflow.config.app_config import AppConfig, set_app_config
from deerflow.reflection import resolve_class
from deerflow.sandbox.sandbox_provider import SandboxProvider, set_sandbox_provider, shutdown_sandbox_provider


def shell_command(settings, args):
    if Path(settings["shell"]).stem.lower() in {"powershell", "pwsh"}:
        return "& " + " ".join("'" + value.replace("'", "''") + "'" for value in args)
    return " ".join('"' + value + '"' for value in args)


class NativeProbe(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        required = ["EXECUTABLE", "EFFECTIVE", "PYTHON", "SHELL", "WORKSPACE_ROOT"]
        settings = {key.lower(): os.environ["FINSHIELD_DEERFLOW_" + key] for key in required}
        cls.settings = settings
        cls.policy = Path(settings["effective"])
        cls.policy_before = hashlib.sha256(cls.policy.read_bytes()).hexdigest()
        cls.root = Path(settings.pop("workspace_root")) / ("native-" + uuid.uuid4().hex)
        os.environ["DEER_FLOW_HOME"] = str(cls.root / "gateway")
        set_app_config(AppConfig.model_validate({"sandbox": {"use": "finshield_deerflow:FinShieldSandboxProvider", **settings}}))
        provider_type = resolve_class("finshield_deerflow:FinShieldSandboxProvider", SandboxProvider)
        cls.provider = provider_type()
        set_sandbox_provider(cls.provider)
        cls.id = cls.provider.acquire("native-probe", user_id="owned-user")
        cls.sandbox = cls.provider.get(cls.id)

    @classmethod
    def tearDownClass(cls):
        shutdown_sandbox_provider()
        if hashlib.sha256(cls.policy.read_bytes()).hexdigest() != cls.policy_before:
            raise AssertionError("Installed Effective YAML changed")

    def test_01_native_command_and_token(self):
        code = "from finshield_deerflow.windows_worker import appcontainer_token; import json,os; print(json.dumps(dict(os=os.name,appcontainer=appcontainer_token())))"
        self.sandbox.write_file("/mnt/user-data/workspace/token_probe.py", code)
        command = shell_command(self.settings, [str(Path(self.settings["python"])), "/mnt/user-data/workspace/token_probe.py"])
        result = self.sandbox.execute_command(command)
        self.assertEqual(result.exit_code, 0, result)
        self.assertIn('"appcontainer": true', result)
        self.assertIn('"os": "nt"', result)
        self.assertEqual(self.sandbox.last_attestation["backend"], "windows_appcontainer")
        if Path(self.settings["shell"]).stem.lower() in {"powershell", "pwsh"}:
            result = self.sandbox.execute_command("Set-Content -LiteralPath /mnt/user-data/outputs/command-path.txt -Value NATIVE_PATH_WITH_SPACES -Encoding utf8")
            self.assertEqual(result.exit_code, 0, result)
            self.assertIn("NATIVE_PATH_WITH_SPACES", self.sandbox.read_file("/mnt/user-data/outputs/command-path.txt"))

    def test_02_text_binary_and_download_bound(self):
        self.sandbox.write_file("/mnt/user-data/outputs/report.txt", "集成成功\n")
        self.assertEqual(self.sandbox.read_file("/mnt/user-data/outputs/report.txt"), "集成成功\n")
        self.sandbox.update_file("/mnt/user-data/outputs/data.bin", bytes([0, 255, 10]))
        self.assertEqual(self.sandbox.download_file("/mnt/user-data/outputs/data.bin", max_bytes=3), bytes([0, 255, 10]))
        with self.assertRaises(OSError):
            self.sandbox.download_file("/mnt/user-data/outputs/data.bin", max_bytes=2)

    def test_03_search_and_virtual_path_boundary(self):
        self.sandbox.write_file("/mnt/user-data/workspace/search.txt", "native marker\n")
        files, _ = self.sandbox.glob("/mnt/user-data/workspace", "*.txt")
        self.assertIn("/mnt/user-data/workspace/search.txt", files)
        matches, _ = self.sandbox.grep("/mnt/user-data/workspace", "native marker", literal=True)
        self.assertTrue(any(match.path.endswith("search.txt") for match in matches))
        with self.assertRaises(PermissionError):
            self.sandbox.read_file("/mnt/user-data/../outside.txt")

    def test_04_thread_continuity_and_partition(self):
        self.sandbox.write_file("/mnt/user-data/workspace/continuity.txt", "retained")
        self.provider.release(self.id)
        self.assertEqual(self.id, self.provider.acquire("native-probe", user_id="owned-user"))
        self.assertEqual(self.sandbox.read_file("/mnt/user-data/workspace/continuity.txt"), "retained")
        other = self.provider.get(self.provider.acquire("other-thread", user_id="owned-user"))
        with self.assertRaises(FileNotFoundError):
            other.read_file("/mnt/user-data/workspace/continuity.txt")

    def test_05_existing_readonly_policy_blocks_payload_write(self):
        # The selected policy already protects the FinShield development tree.
        # Attempt only a unique owned file; never touch an existing product file.
        target = Path(self.settings["python"]).parents[2] / ("owned-denied-" + uuid.uuid4().hex)
        self.assertFalse(target.exists())
        self.sandbox.write_file("/mnt/user-data/workspace/denial_probe.py", "from pathlib import Path\nPath(" + repr(str(target)) + ").write_text('must be denied')\n")
        command = shell_command(self.settings, [str(Path(self.settings["python"])), "/mnt/user-data/workspace/denial_probe.py"])
        result = self.sandbox.execute_command(command)
        self.assertNotEqual(result.exit_code, 0)
        self.assertIn("PermissionError", result)
        self.assertFalse(target.exists())

    def test_06_deerflow_builtin_command_tool(self):
        from langchain.tools import ToolRuntime

        from deerflow.sandbox.tools import bash_tool

        runtime = ToolRuntime(
            state={"sandbox": {"sandbox_id": self.id}},
            context={"user_id": "owned-user", "thread_id": "native-probe"},
            config={"configurable": {"thread_id": "native-probe"}},
            stream_writer=lambda _: None,
            tool_call_id="owned-native-tool",
            store=None,
        )
        result = bash_tool.func(runtime=runtime, command="echo DEERFLOW_FINSHIELD_NATIVE_OK")
        self.assertEqual(result.status, "success", result)
        self.assertIn("DEERFLOW_FINSHIELD_NATIVE_OK", result.content)

    def test_07_deerflow_builtin_file_tools(self):
        from langchain.tools import ToolRuntime

        from deerflow.sandbox.tools import read_file_tool, write_file_tool

        runtime = ToolRuntime(
            state={"sandbox": {"sandbox_id": self.id}},
            context={"user_id": "owned-user", "thread_id": "native-probe"},
            config={"configurable": {"thread_id": "native-probe"}},
            stream_writer=lambda _: None,
            tool_call_id="owned-file-tool",
            store=None,
        )
        path = "/mnt/user-data/outputs/tool-" + uuid.uuid4().hex + ".txt"
        written = write_file_tool.func(runtime=runtime, path=path, content="DEERFLOW_FILE_ROUNDTRIP")
        self.assertNotIn("Error:", str(written))
        read = read_file_tool.func(runtime=runtime, path=path)
        self.assertIn("DEERFLOW_FILE_ROUNDTRIP", str(read))

    def test_08_agent_dispatches_real_deerflow_tool(self):
        from langchain.agents import AgentState, create_agent
        from langchain_core.language_models.chat_models import BaseChatModel
        from langchain_core.messages import AIMessage, ToolMessage
        from langchain_core.outputs import ChatGeneration, ChatResult

        from deerflow.sandbox.tools import bash_tool

        class ProbeState(AgentState):
            sandbox: dict

        class DeterministicToolModel(BaseChatModel):
            @property
            def _llm_type(self):
                return "owned-deterministic-native-probe"

            def bind_tools(self, tools, **kwargs):
                return self

            def _generate(self, messages, stop=None, run_manager=None, **kwargs):
                if any(isinstance(message, ToolMessage) for message in messages):
                    response = AIMessage(content="native tool completed")
                else:
                    response = AIMessage(content="", tool_calls=[{"id": "native-agent-call", "name": "bash", "args": {"command": "echo AGENT_FINSHIELD_NATIVE_OK"}}])
                return ChatResult(generations=[ChatGeneration(message=response)])

        graph = create_agent(DeterministicToolModel(), [bash_tool], state_schema=ProbeState)
        result = graph.invoke(
            {"messages": [{"role": "user", "content": "Run the owned native probe"}], "sandbox": {"sandbox_id": self.id}},
            config={"configurable": {"thread_id": "native-probe"}},
            context={"user_id": "owned-user", "thread_id": "native-probe"},
        )
        tool_messages = [message for message in result["messages"] if isinstance(message, ToolMessage)]
        self.assertEqual(len(tool_messages), 1)
        self.assertEqual(tool_messages[0].status, "success", tool_messages[0])
        self.assertIn("AGENT_FINSHIELD_NATIVE_OK", tool_messages[0].content)


    def test_09_native_command_timeout(self):
        command = shell_command(self.settings, [str(Path(self.settings["python"])), "-c", "import time; time.sleep(30)"])
        result = self.sandbox.execute_command(command, timeout=0.5)
        self.assertEqual(result.exit_code, 124, result)
        self.assertIn("timed out", str(result).lower())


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
        from deerflow.sandbox.sandbox_provider import get_sandbox_provider, shutdown_sandbox_provider

        policy = Path(settings["effective"])
        before = hashlib.sha256(policy.read_bytes()).hexdigest()
        marker = "DEERFLOW_CLIENT_FINSHIELD_OK"
        requests = []
        script = (
            "from pathlib import Path\n"
            "from finshield_deerflow.windows_worker import appcontainer_token\n"
            "assert appcontainer_token(), 'requires AppContainer'\n"
            f"Path('../outputs/client-proof.txt').write_text('{marker}', encoding='utf-8')\n"
            "print('CHILD_APP_CONTAINER_TRUE')\n"
        )
        calls = [
            ("write_file", {"path": "/mnt/user-data/workspace/client_probe.py", "content": script}),
            ("bash", {"command": shell_command(settings, [str(Path(settings["python"])), "/mnt/user-data/workspace/client_probe.py"])}),
            ("read_file", {"path": "/mnt/user-data/outputs/client-proof.txt"}),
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
                    message["content"] = completed[-1]["content"]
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
            "sandbox": {"use": "finshield_deerflow:FinShieldSandboxProvider", **settings},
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
            events = list(client.stream("Create a native Python script, execute it in the sandbox, and read its output file.", thread_id=thread_id, user_id="owned-user"))
            transcript = [{"type": event.type, "data": event.data} for event in events]
            (root / "events.json").write_text(json.dumps(transcript, ensure_ascii=False, default=str), encoding="utf-8")
            print("DeerFlow client transcript:", root / "events.json")
            tool_results = [event.data for event in events if event.type == "messages-tuple" and event.data.get("type") == "tool"]
            self.assertEqual([result["name"] for result in tool_results], [name for name, _ in calls])
            self.assertEqual(tool_results[0]["content"], "OK")
            self.assertIn("CHILD_APP_CONTAINER_TRUE", tool_results[1]["content"])
            exit_codes = {
                message["tool_call_id"]: message["additional_kwargs"]["deerflow_tool_meta"]["exit_code"]
                for event in events if event.type == "values"
                for message in event.data.get("messages", [])
                if message.get("type") == "tool" and message.get("name") == "bash"
            }
            self.assertEqual(exit_codes, {"probe-1": 0})
            self.assertIn(marker, tool_results[2]["content"])
            self.assertTrue(any(marker in str(event.data.get("content", "")) for event in events if event.type == "messages-tuple" and event.data.get("type") == "ai"))
            self.assertEqual(len(requests), 4)
            provider = get_sandbox_provider()
            self.assertIsInstance(provider, FinShieldSandboxProvider)
            sandbox = provider.get(provider.acquire(thread_id, user_id="owned-user"))
            self.assertEqual((sandbox.root / "outputs/client-proof.txt").read_text(encoding="utf-8"), marker)
            self.assertEqual(sandbox.last_attestation["backend"], "windows_appcontainer")
            self.assertIs(sandbox.last_attestation["degraded_execution"], False)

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


if __name__ == "__main__":
    unittest.main(verbosity=2)
