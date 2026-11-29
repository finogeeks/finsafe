"""Synthetic stdio MCP peer; stdout is exclusively JSON-RPC protocol data."""

import json
import os
import sys

from windows_identity import inspect_process


def main():
    identity = {"pid": os.getpid(), "ppid": os.getppid(),
                "runtime": sys.version, "self_observation": inspect_process()}
    print(json.dumps({"probe": "ac-child-process", "event": "process",
                      "role": "mcp-server", **identity}), file=sys.stderr, flush=True)
    for line in sys.stdin:
        request = json.loads(line)
        if "id" not in request:
            continue
        method = request["method"]
        if method == "initialize":
            result = {"protocolVersion": request["params"]["protocolVersion"],
                      "capabilities": {"tools": {}},
                      "serverInfo": {"name": "ac-experiment-fixture", "version": "1.0.0"}}
        elif method == "ping":
            result = {}
        elif method == "tools/list":
            result = {"tools": [{"name": "echo", "description": "Echo synthetic experiment input",
                                 "inputSchema": {"type": "object", "properties": {
                                     "text": {"type": "string"}}, "required": ["text"]}}]}
        elif method == "tools/call":
            result = {"content": [{"type": "text", "text": json.dumps({
                "reply": request["params"].get("arguments", {}).get("text"),
                "identity": identity})}], "isError": False}
        else:
            print(json.dumps({"jsonrpc": "2.0", "id": request["id"], "error": {
                "code": -32601, "message": "Method not found"}}), flush=True)
            continue
        print(json.dumps({"jsonrpc": "2.0", "id": request["id"], "result": result}), flush=True)


if __name__ == "__main__":
    main()
