---
pageType: reference
---

# Agent request testing: PII sender and receiver

<a id="pii-receiver-and-test-fixtures"></a>

[中文](../../zh-CN/development/pii-test-fixtures.md)

To test actual delivery of Agent requests with [PII integration](../../../pii-plugins/docs/integration.md), save both Python files below in a new test directory. They use only the Python 3 standard library and write synthetic requests and client results to chosen directories without changing proxy, certificate or authorization settings. The receiver listens on `127.0.0.1`; its stub response acknowledges receipt without providing a model or completing an Agent task.

## Receiver file {#receiver}

Save as `pii_receiver.py`:

```python
import argparse
import hashlib
import json
import uuid
from http.server import BaseHTTPRequestHandler, HTTPServer
from pathlib import Path

parser = argparse.ArgumentParser()
parser.add_argument('--port', type=int, default=8766)
parser.add_argument('--output', type=Path, required=True)
args = parser.parse_args()
args.output.mkdir(parents=True, exist_ok=True)
LIMIT = 2 * 1024 * 1024

class Receiver(BaseHTTPRequestHandler):
    def do_POST(self):
        self.connection.settimeout(10)
        if self.path != '/v1/chat/completions':
            self.send_error(404)
            return
        try:
            if self.headers.get('Transfer-Encoding'):
                raise ValueError('Fixture requires Content-Length; chunked input is not supported')
            length = int(self.headers['Content-Length'])
            if not 0 <= length <= LIMIT:
                raise ValueError('Fixture body limit is 2 MiB')
            body = self.rfile.read(length)
            if len(body) != length:
                raise ValueError('Incomplete body')
        except (TypeError, ValueError, OSError) as error:
            self.send_error(400, str(error))
            return
        stem = args.output / uuid.uuid4().hex
        stem.with_suffix('.body').write_bytes(body)
        record = {
            'request_line': self.requestline,
            'headers': list(self.headers.raw_items()),
            'body_file': stem.name + '.body',
            'body_sha256': hashlib.sha256(body).hexdigest(),
            'body_bytes': len(body),
        }
        stem.with_suffix('.json').write_text(json.dumps(record, indent=2), encoding='utf-8')
        reply = json.dumps({'id': 'local-fixture', 'object': 'chat.completion',
            'choices': [{'index': 0, 'message': {'role': 'assistant',
            'content': 'Synthetic request received.'}, 'finish_reason': 'stop'}]}).encode()
        self.send_response(200)
        self.send_header('Content-Type', 'application/json')
        self.send_header('Content-Length', str(len(reply)))
        self.end_headers()
        self.wfile.write(reply)
        print('saved', stem.name, record['body_sha256'], flush=True)

server = HTTPServer(('127.0.0.1', args.port), Receiver)
print(f'http://127.0.0.1:{server.server_port}/v1/chat/completions', flush=True)
try:
    server.serve_forever()
except KeyboardInterrupt:
    pass
finally:
    server.server_close()
```

## Sender file {#sender}

Save as `pii_send.py`:

```python
import argparse
import hashlib
import http.client
import json
import uuid
from pathlib import Path
from urllib.parse import urlsplit

parser = argparse.ArgumentParser()
parser.add_argument('--target', required=True)
parser.add_argument('--case', choices=['plain', 'user', 'tool'], required=True)
parser.add_argument('--output', type=Path, required=True)
route = parser.add_mutually_exclusive_group(required=True)
route.add_argument('--direct', action='store_true')
route.add_argument('--proxy')
args = parser.parse_args()
target = urlsplit(args.target)
peer = urlsplit(args.proxy) if args.proxy else target
for url in (target, peer):
    if url.scheme != 'http' or not url.hostname or url.username or url.password or url.fragment:
        parser.error('Use HTTP URLs without credentials or fragments')
if target.path != '/v1/chat/completions' or target.query:
    parser.error('Target path must be /v1/chat/completions')
if args.proxy and (peer.path not in ('', '/') or peer.query):
    parser.error('Proxy URL must contain only its scheme and authority')
current = '11010119900101123X'
history = '320102200002020011'
if args.case == 'plain':
    messages = [{'role': 'user', 'content': 'Synthetic clean text.'}]
elif args.case == 'user':
    messages = [{'role': 'user', 'content': 'History ID ' + history},
        {'role': 'assistant', 'content': 'Ready.'},
        {'role': 'user', 'content': 'My ID is ' + current + '.'}]
else:
    messages = [{'role': 'user', 'content': 'History ID ' + history},
        {'role': 'assistant', 'tool_calls': [{'id': 'read-1', 'type': 'function',
            'function': {'name': 'read_file', 'arguments': json.dumps({'note': current})}}]},
        {'role': 'tool', 'tool_call_id': 'read-1', 'content': 'File says: ' + current}]
payload = {'model': 'local-test', 'stream': False, 'messages': messages}
body = json.dumps(payload, ensure_ascii=False).encode('utf-8')
test_id = uuid.uuid4().hex
args.output.mkdir(parents=True, exist_ok=True)
stem = args.output / test_id
stem.with_suffix('.sent.json').write_bytes(body)
record = {'test_id': test_id, 'case': args.case, 'target': args.target,
    'proxy': args.proxy, 'sent_sha256': hashlib.sha256(body).hexdigest()}
connection = http.client.HTTPConnection(peer.hostname, peer.port or 80, timeout=10)
try:
    connection.connect()
    record['connected_peer'] = connection.sock.getpeername()
    request_target = args.target if args.proxy else target.path
    connection.request('POST', request_target, body, headers={
        'Host': target.netloc, 'Content-Type': 'application/json',
        'X-PII-Test-Id': test_id})
    response = connection.getresponse()
    record['status'] = response.status
    stem.with_suffix('.response').write_bytes(response.read(1024 * 1024))
except (OSError, http.client.HTTPException) as error:
    record['error'] = repr(error)
finally:
    connection.close()
    stem.with_suffix('.result.json').write_text(json.dumps(record, indent=2), encoding='utf-8')
    print(json.dumps(record, indent=2))
if record.get('status') != 200:
    raise SystemExit(1)
```

## Check fields and classify the result {#results}

Match `X-PII-Test-Id` in the client's `.sent.json` and `.result.json` to the receiver's `.json` and `.body`. The body contains the HTTP entity bytes actually received. The adjacent JSON contains headers and a digest. Keep the originals. Decode a copy according to the received `Content-Encoding`, using `gzip.decompress` for gzip. Compare hashes for the direct run. For the proxy run, check the fields below with the external sample detector, `allow_rewrite: true` and `on_finding: warning`.

| Case | Expected receiver fields |
| --- | --- |
| `plain` | `messages[0].content` remains `Synthetic clean text.`. |
| `user` | Earlier `messages[0].content` retains `320102200002020011`. Current `messages[2].content` reads `My ID is 110XXX123X.`. |
| `tool` | Earlier user history retains the ID. The preceding assistant's `tool_calls[0].function.arguments` string contains `110XXX123X`. The trailing tool message reads `File says: 110XXX123X`. |

The protocol selects current input. Check that roles, tool-call IDs and other JSON fields are intact. To record successful delivery of a rewrite for this case, match the changed current text at the receiver to the product's selected route.

| Observation | How to classify it |
| --- | --- |
| Warning, `allow_rewrite: false`, original arrives | Expected behavior with rewriting disabled. |
| `block`, clean control arrives, detector reports a finding, receiver has no matching test ID | Keep the product finding and client status or error as evidence of finding-based blocking. |
| Approval required | Save the actual prompt, decision and subsequent receipt. The product handles approval. |
| Missing receipt, corresponding finding or clean control | Check connection, authorization, proxy, fixture and policy. Delivery blocking remains unresolved. |
| Original arrives where the current text should have been rewritten | Check active configuration, first plugin, route, format, timeout and invalid or missing edits. |
| Detector error, timeout or unsupported format | Record a failed or inapplicable check. Original text may still be forwarded. `on_finding: block` applies to a finding. |
| Gzip encoding failure | Built-in and external detectors decode, process and re-encode. Even an unchanged gzip request is recompressed. Encoding failures return an HTTP error without discarding an edit and forwarding the original. |

Only the first `plugins` entry runs, even after a clean result or an error. The product starts the release EXE with `--socket`. The developer host cannot serve as the plugin and no separate daemon is needed. The EXE is a trusted host extension outside AppContainer with the user's normal permissions. Confirm production process and memory limits and startup and call timeouts on the product. Developer-host settings apply only to that host.

> **Limits**
>
> - The fixture accepts up to 2 MiB and does not accept chunked input. An unsupported transfer encoding or fixture error leaves the experiment incomplete.
> - The local samples record only this request path. Compare with existing observations in the [PII delivery and approval record](../reference/pii-delivery-2026-12-07.md).
