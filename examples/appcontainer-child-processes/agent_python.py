"""Invoke released AgentScope/Hermes tool implementations with synthetic input.

No models, channels, provider accounts or real MCP servers are used. These are
actual tool/backend entry tests, distinct from full GUI or model-task acceptance.
"""

import argparse
import asyncio
import hashlib
import importlib.metadata
import inspect
import json
import os
from pathlib import Path
import shlex
import sys

from python_probe import announce, emit, forward, MARKER

HERE = Path(__file__).resolve().parent


def source_record(implementation, product, version):
    source = Path(inspect.getfile(implementation))
    emit("implementation", product=product, version=version,
         source=str(source), sha256=hashlib.sha256(source.read_bytes()).hexdigest())


async def agentscope_command(workspace):
    from agentscope.tool._builtin._backend import LocalBackend
    source_record(LocalBackend, "agentscope", importlib.metadata.version("agentscope"))
    backend = LocalBackend(workdir=str(workspace))
    emit("entry", name="LocalBackend.exec_shell")
    result = await backend.exec_shell(
        [sys.executable, str(HERE / "python_probe.py"), "--child", "echo"],
        cwd=str(workspace), timeout=8)
    stdout, stderr = result.stdout.decode("utf-8"), result.stderr.decode("utf-8")
    forward(stdout)
    emit("child_stderr", text=stderr)
    emit("agent_output", exit_code=result.exit_code)
    assert result.exit_code == 0 and MARKER in stdout
    return {"entry": "LocalBackend.exec_shell", "exit_code": result.exit_code}


async def agentscope_mcp(workspace):
    from agentscope.mcp import MCPClient, StdioMCPConfig
    source_record(MCPClient, "agentscope", importlib.metadata.version("agentscope"))
    client = MCPClient(name="ac_fixture", is_stateful=True,
                       mcp_config=StdioMCPConfig(command=sys.executable,
                                                 args=[str(HERE / "mcp_fixture.py")],
                                                 cwd=str(workspace)), execution_timeout=8)
    emit("entry", name="MCPClient.connect/list_tools/close")
    try:
        await asyncio.wait_for(client.connect(), 12)
        tools = await asyncio.wait_for(client.list_tools(), 8)
        names = [tool.name for tool in tools]
        emit("agent_output", tools=names)
        assert any("echo" in name for name in names)
        return {"initialized": True, "tools_discovered": names,
                "tool_call_verified": False}
    finally:
        if client.is_connected:
            await asyncio.wait_for(client.close(ignore_errors=False), 8)


def hermes_case(name, workspace):
    from tools.environments.local import LocalEnvironment
    source_record(LocalEnvironment, "hermes-agent", "release v0.23.5")
    emit("stage", name="LocalEnvironment constructor")
    environment = LocalEnvironment(cwd=str(workspace), timeout=15, env={}, persistent=False)
    proc = None
    try:
        if name == "hermes-terminal":
            command = " ".join(shlex.quote(value.replace("\\", "/")) for value in
                               (sys.executable, str(HERE / "python_probe.py"), "--child", "echo"))
            emit("entry", name="LocalEnvironment._run_bash", command=command)
            proc = environment._run_bash(command, timeout=8)
            announce("child", proc.pid)
            stdout, _ = proc.communicate(timeout=10)
            forward(stdout)
            assert proc.returncode == 0 and MARKER in stdout
            return {"entry": "LocalEnvironment._run_bash", "exit_code": proc.returncode}
        emit("entry", name="LocalEnvironment._spawn_long_lived")
        proc = environment._spawn_long_lived(
            [sys.executable, str(HERE / "python_probe.py"), "--child", "duplex"], None)
        announce("child", proc.pid)
        stdout, _ = proc.communicate(b"hello\nworld\n", timeout=10)
        text = stdout.decode("utf-8")
        forward(text)
        assert proc.returncode == 0
        assert all(value in text for value in ("REPLY:hello", "REPLY:world", "EOF_RECEIVED"))
        return {"entry": "LocalEnvironment._spawn_long_lived", "exit_code": proc.returncode,
                "bidirectional_stdio": True, "eof": True}
    finally:
        if proc is not None and proc.poll() is None:
            proc.kill()
            proc.communicate(timeout=5)
        environment.cleanup()


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--case", required=True, choices=["agentscope-command", "agentscope-mcp",
                                                         "hermes-terminal", "hermes-long-lived"])
    parser.add_argument("--workspace", required=True, type=Path)
    args = parser.parse_args()
    announce("root")
    emit("stage", name="before Agent imports/event-loop creation")
    try:
        if args.case.startswith("agentscope-"):
            coroutine = agentscope_command(args.workspace) if args.case.endswith("command") else agentscope_mcp(args.workspace)
            details = asyncio.run(coroutine)
        else:
            details = hermes_case(args.case, args.workspace)
        emit("result", case=args.case, status="pass", details=details)
        return 0
    except Exception as error:
        emit("result", case=args.case, status="fail", error_type=type(error).__name__,
             message=str(error), winerror=getattr(error, "winerror", None))
        return 1


if __name__ == "__main__":
    sys.exit(main())
