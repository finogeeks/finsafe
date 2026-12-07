# Verify a PII plugin and forwarded content

<a id="from-local-code-to-finshield"></a>

To check whether your PII plugin changes outgoing text, send a synthetic request through FinShield to a local receiver and compare the received content. Start by checking the plugin in the developer host, then connect it to the product proxy. The examples below require no model account.

| Check | What you can establish | What remains separate |
| --- | --- | --- |
| Plugin library and developer host | Findings, edits, preview and plugin IPC | Model-request parsing, product policy and forwarding |
| Direct local receiver | The submitted JSON and receiver evidence agree | No FinShield inspection is involved |
| Confirmed product inspection route | Current-input selection, permitted edits and actual delivery for that route | Other request paths, HTTPS and the selected Agent |
| Application acceptance | The installed Agent sends its requests through the verified route | Other applications, versions or configurations |

## After the debug walkthrough

From the standalone `pii-plugins/` directory, use Windows x64, Rust/MSVC and the [debugging guide](debugging.md). The bundled [fixture](../fixtures/resident-id.json) contains two synthetic IDs and their expected masked preview.

```powershell
cargo test -p finsafe-pii-redactor --lib --locked
cargo run -p finshield-pii-dev -- run --project .\examples\redactor --text "My ID is 11010119900101123X." --timeout-ms 12000
```

The developer host's JSON should contain a finding with category `example.cn_resident_id`, an edit and preview `My ID is 110XXX123X.`. Its timeout is a development setting, not a change to the product's configured timeout. Keep stdout and errors. The library uses a format regex rather than checksum/date validation; see [the sample](../examples/redactor/README.md).

For the full public kit checks, including EXE and workbench lifecycle tests:

```powershell
python -m pip install PyYAML
python scripts/verify.py --dry-run
python scripts/verify.py
```

This script tests the developer kit. It does not start the product proxy or test an Agent. The workbench `/inspect` route accepts a single `text` string and shows plugin output; its loopback server is not a model-request receiver or a FinShield proxy.

## Prepare a receiver and direct control

Save the following two Python 3 files in a new test directory. They are document fixtures using only the standard library, not product components. They save synthetic request bodies and client results without changing proxy, certificate or authorization settings. The receiver binds only to `127.0.0.1`. Its 2 MiB limit and lack of chunked-input support are fixture limits, not product limits.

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

In an ordinary terminal, start the receiver:

```powershell
python .\pii_receiver.py --port 8766 --output .\direct-received
```

Keep it running. If that port is occupied, choose an unused port and use the printed URL in every client command. In a second ordinary terminal in the same test directory:

```powershell
python .\pii_send.py --target http://127.0.0.1:8766/v1/chat/completions --case plain --direct --output .\direct-sent
python .\pii_send.py --target http://127.0.0.1:8766/v1/chat/completions --case user --direct --output .\direct-sent
python .\pii_send.py --target http://127.0.0.1:8766/v1/chat/completions --case tool --direct --output .\direct-sent
```

Expect three HTTP 200 results and three receiver `.json`/`.body` pairs. Match `X-PII-Test-Id` to the client result and compare the sent and received SHA-256 values: direct requests should match byte for byte, including the original synthetic IDs. This is the receiver control, not a redaction test. The stub response acknowledges receipt; it does not implement a model or complete an Agent task. Stop the receiver with Ctrl+C when finished.

## Activate the selected product configuration

Before changing the policy, stop the test sessions that share its security domain: an Inspector refresh affects their subsequent requests too. Copying Candidate/Effective to another directory does not create a separate domain. If you need to restore the entire machine after experimenting with permissions or certificate trust, use a test machine with a restorable snapshot.

Build the release EXE with `cargo build --release -p finsafe-pii-redactor --locked`, then follow [the redactor deployment guide](../examples/redactor/README.md). Keep the EXE, YAML template and application script together. Record the kit's [release.json](../release.json), installed FinSAFE version, executable path and selected configuration directory; a kit release number is not proof of compatibility with every installed product.

The script requires existing `candidate.yaml` and `effective.yaml`. It replaces the complete `policy.network`, backs up both files to `.bak`, writes Candidate, materializes Effective and requests Inspector refresh. Each run overwrites those backup names. Preserve any narrower endpoint scope and a separate recovery copy before applying the template. Use `--finsafe` and `--config-dir` for the installation you intend to test.

Check each stage separately: the correct Candidate changed; materialization succeeded; Effective selects the intended first plugin; refresh succeeded or the supported protected launch loaded it; any required authorization completed. A failed materialize or refresh command stops the script and raises an error. A saved file is not an active Inspector. The script neither starts a missing Inspector nor performs authorization. Existing requests keep their old settings.

The template enables proxy mode and TLS inspection. DSH/OpenCode plugin host-network defaults do not establish this path. HTTPS requires the product's supported certificate-trust workflow; do not disable certificate validation. Plain HTTP needs no TLS, but still needs a supported content-inspection route and request format.

## Start a protected session and read its proxy {#experiment-through-a-confirmed-inspection-route}

The following commands use the Windows CLI in [FinSAFE v0.11.84](https://github.com/finogeeks/finsafe/releases/tag/v0.11.84). With an effective `mode: proxy` configuration, `self-confine` supplies the proxy address to the child process through `HTTP_PROXY`. Read that address inside the protected session and use it to send `/v1/chat/completions` requests to the local receiver. This content-inspection route supports ordinary HTTP; it does not require a particular model hostname.

1. Select the standalone installation and the Effective configuration activated above. Confirm `policy.network.mode: proxy`, the first external detector, `allow_rewrite: true` and `on_finding: warning`. This procedure uses explicit proxy mode, not transparent routing or the Agent plugins' host-network defaults. Ensure the endpoint policy permits your receiver's `127.0.0.1` address and port: deny rules take precedence over allows. Preserve narrower existing policies rather than expanding them just to run this example.
2. Complete [Windows configuration preparation](https://github.com/finogeeks/finsafe/blob/main/docs/en/protection/configuration.md#prepare-windows-configuration). The policy must permit Python, its dependencies, the test scripts and the evidence directory. Start from the test directory in an ordinary, non-administrator PowerShell. For custom paths, change the variables below before running:

```powershell
$finshieldExe = Join-Path $env:ProgramFiles 'FinSAFE\finsafe.exe'
$effectiveYaml = Join-Path $env:ProgramData 'FinSAFE\config\effective.yaml'
$shellExe = Join-Path $env:WINDIR 'System32\WindowsPowerShell\v1.0\powershell.exe'

& $finshieldExe --version
& $finshieldExe help
& $finshieldExe prepare check --yaml-path $effectiveYaml --json
```

Continue only when `prepare check` reports `result: same`. For a different/unprepared result or an error, return to the supported preparation workflow. A zero exit code alone is not confirmation. For versions other than 0.11.84, check their published CLI behavior and record the actual version rather than assuming identical injection.

3. Stop the direct-control receiver. In a separate **ordinary terminal**, restart it with a fresh evidence directory and keep it running:

```powershell
python .\pii_receiver.py --port 8766 --output .\inspection-received
```

4. In the ordinary PowerShell where you selected the configuration, launch the protected shell. This clears inherited proxy variables only for the launch and restores them in that ordinary shell after the protected shell exits. It does not modify system or user proxy settings.

```powershell
$previousHttpProxy = $env:HTTP_PROXY
$previousHttpsProxy = $env:HTTPS_PROXY
try {
    $env:HTTP_PROXY = $null
    $env:HTTPS_PROXY = $null
    & $finshieldExe self-confine --yaml-path $effectiveYaml --stdio inherit --integration-id pii-verification -- $shellExe -NoLogo -NoProfile
} finally {
    $env:HTTP_PROXY = $previousHttpProxy
    $env:HTTPS_PROXY = $previousHttpsProxy
}
```

5. In the **new protected PowerShell**, read and validate the injected endpoint. Do not copy a port from an older run or from the workbench. Keep this protected session open throughout the three requests.

```powershell
$proxyUri = $null
if (-not [Uri]::TryCreate([string]$env:HTTP_PROXY, [UriKind]::Absolute, [ref]$proxyUri)) {
    throw 'No valid HTTP_PROXY was supplied to this protected session.'
}
if ($proxyUri.Scheme -ne 'http' -or -not $proxyUri.IsLoopback -or
    $proxyUri.Port -lt 1 -or $proxyUri.UserInfo -or $proxyUri.Query -or
    $proxyUri.Fragment -or $proxyUri.AbsolutePath -ne '/') {
    throw 'Expected a loopback HTTP proxy URL without credentials, path, query or fragment.'
}
$piiProxy = $proxyUri.AbsoluteUri
$piiProxy
python -c "import sys; print(sys.executable)"
```

If `HTTP_PROXY` is missing or fails validation, stop this stage. Check the selected Effective mode, preparation result, launch error and product version. Transparent or host mode does not provide this explicit-mode evidence. Do not guess a port or treat the ordinary terminal's proxy as the session endpoint.

6. From the same protected PowerShell and test directory, run all three cases. Use the receiver's actual port if you changed it:

```powershell
python .\pii_send.py --target http://127.0.0.1:8766/v1/chat/completions --case plain --proxy $piiProxy --output .\inspection-sent
python .\pii_send.py --target http://127.0.0.1:8766/v1/chat/completions --case user --proxy $piiProxy --output .\inspection-sent
python .\pii_send.py --target http://127.0.0.1:8766/v1/chat/completions --case tool --proxy $piiProxy --output .\inspection-sent
```

The sender connects explicitly to the injected endpoint, records its socket peer and sends an absolute HTTP request target. It does not let environment proxy lookup or localhost bypass rules choose the connection. Compare these records with the receiver's actual payload as described below; an injected variable or HTTP 200 alone does not prove redaction.

This checks explicit plain-HTTP forwarding for this session. It does not test transparent interception, prevention of every direct connection, HTTPS/TLS or an Agent's own network client. If the clean case cannot reach the receiver, preserve the original error and check the endpoint policy and fixture before interpreting a missing PII request as a block. After collecting results, run `exit` in the protected shell and stop the receiver with Ctrl+C.

## Read the delivered payload and classify the result

Keep the receiver `.body` file unchanged. It contains the received HTTP entity bytes; the adjacent `.json` records headers and a digest. Match its test ID to `.sent.json` and `.result.json`. Decode JSON according to the received `Content-Encoding` when inspecting content; for gzip, decode a copy with `gzip.decompress`, retaining the original `.body`. An unsupported transfer encoding or fixture error is an incomplete experiment, not evidence of product blocking.

For the sample external detector, `allow_rewrite: true` and `on_finding: warning`, inspect these fields:

| Case | Expected delivered content on a working supported route |
| --- | --- |
| `plain` | `messages[0].content` remains `Synthetic clean text.` |
| `user` | Earlier `messages[0].content` retains `320102200002020011`; current `messages[2].content` becomes `My ID is 110XXX123X.` |
| `tool` | Earlier user history retains its ID; the immediately preceding assistant's `tool_calls[0].function.arguments` string contains `110XXX123X`; the trailing tool content becomes `File says: 110XXX123X` |

Preserved history is intentional current-input scope. Do not interpret an ID anywhere in the request as a failed rewrite of the current input. Confirm that roles, tool-call IDs and other JSON fields were preserved. The public [protocol](protocol.md) defines this selection and mapping; a devtool preview alone does not exercise it.

For each additional policy setting, activate it through the same product workflow and use a fresh test ID. Keep the originals so that a later run cannot overwrite the evidence.

| Observation | Interpretation and next check |
| --- | --- |
| Current text masked, receiver confirms it, product identifies the selected path | Redaction/delivery passed for this case and configuration |
| `allow_rewrite: false`, warning, original text arrives | Expected non-rewrite behavior, not redaction success |
| `block`, finding reported, clean control arrives, matching detected request does not | Evidence for finding-based blocking; record the client status/error and product finding |
| Approval required | Record the actual prompt and decision, then check receipt; the plugin does not decide approval |
| No receiver request, no corresponding finding or clean control | Unresolved connection, authorization, proxy, fixture or policy failure; absence alone does not prove blocking |
| Original current text arrives despite intended rewrite | Check active configuration, first plugin, applicable path/format, timeout and invalid/no edit; do not label it a clean inspection |
| Detector error or timeout | Failed checking; original text may still be forwarded. `on_finding: block` does not promise blocking on every processing failure |

Only after the route passes should you repeat the relevant cases in the selected Agent, preserving its version, execution process, native model/request configuration and actual receiver payload. A synthetic HTTP sender does not establish Agent routing, application compatibility or complete task acceptance. A separate HTTPS test must use valid trust on both connections and preserve received payload evidence.

## One selected plugin

Only the first item in `plugins` is selected, including when it is clean or fails. Later items are not fallback detectors. Both `detector: pii` and `external` use the product's decode/process/encode pipeline. A gzip request is decoded and recompressed before forwarding, including built-in checks without edits. Encoding errors return an HTTP error rather than forwarding an unmodified fallback.

The plugin receives already-selected text, returns findings and optional full-segment edits, and cannot choose a destination, change headers/history/roles or grant approval. FinShield starts the release EXE with `--socket`; do not configure the developer host as the plugin or start a separate plugin daemon. The external EXE is a trusted host extension outside AppContainer, with the user's normal permissions. Its production memory/process limits and startup/call timeout differ from developer-host settings.

Stop the receiver with Ctrl+C. To remove the sample, follow the deployment guide to remove its configuration entry, regenerate Effective and refresh Inspector. After restoring settings, check preparation and start a new protected session to obtain its proxy address. Keep shared authorization and certificate state intact. If you used a machine snapshot for full rollback, save the results you need before restoring it; copying back YAML files alone does not undo permission or trust changes.
