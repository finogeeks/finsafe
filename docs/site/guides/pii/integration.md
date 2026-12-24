---
pageType: task
---

<a id="verify-a-pii-plugin-and-forwarded-content"></a><a id="from-local-code-to-finshield"></a>

# Agent PII integration: verify received request text

<a id="pii-integration"></a>

[中文](integration-zh.md)

Check Agent PII integration with FinShield on Windows x64 by comparing direct requests with requests through the protected session’s explicit HTTP proxy. Send synthetic clean text, user messages and tool results to a local receiver and compare bodies by test ID. No model account is required. CLI steps follow the [v0.11.84 release](https://github.com/finogeeks/finsafe/releases/tag/v0.11.84); check the published interface for other versions.

<a id="after-the-debug-walkthrough"></a>

**1 Check developer-host output**

Prepare Rust and MSVC in the standalone `pii-plugins/` directory using [Debugging](debugging.md). The [bundled fixture](../fixtures/resident-id.json) includes two synthetic IDs and their expected preview. Run:

```powershell
cargo test -p finsafe-pii-redactor --lib --locked
cargo run -p finshield-pii-dev -- run --project .\examples\redactor --text "My ID is 11010119900101123X." --timeout-ms 12000
```

Keep stdout and errors. Look for `example.cn_resident_id`, an edit and `My ID is 110XXX123X.`. This timeout applies only to the developer call. The regex checks format without validating dates or checksums. EXE and workbench lifecycle checks require Python 3.11 or later. Run:

```powershell
python -m pip install PyYAML
python scripts/verify.py --dry-run
python scripts/verify.py
```

The workbench's `/inspect` takes one `text` string and shows plugin IPC results. A model-request receiver and the product proxy have separate roles.

<a id="prepare-a-receiver-and-direct-control"></a>

**2 Run the direct control**

Save the [two Python files](../../docs/en/development/pii-test-fixtures.md) in a new test directory. Start the receiver in an ordinary terminal:

```powershell
python .\pii_receiver.py --port 8766 --output .\direct-received
```

Keep it running. Open a second ordinary terminal in that directory. If the port is occupied, choose an unused one and use the printed URL throughout:

```powershell
python .\pii_send.py --target http://127.0.0.1:8766/v1/chat/completions --case plain --direct --output .\direct-sent
python .\pii_send.py --target http://127.0.0.1:8766/v1/chat/completions --case user --direct --output .\direct-sent
python .\pii_send.py --target http://127.0.0.1:8766/v1/chat/completions --case tool --direct --output .\direct-sent
```

Expect three HTTP 200 responses and three receiver `.json` and `.body` pairs. Match `X-PII-Test-Id` to the client result and compare SHA-256. Direct bodies should match byte for byte, including synthetic IDs.

<a id="activate-the-selected-product-configuration"></a>

**3 Activate the product configuration**

End test sessions sharing the security domain. Refresh affects their subsequent requests. Copying YAML files elsewhere does not create another domain. Use a restorable machine snapshot if you need to undo authorization or certificate trust changes.

Follow the [Redactor example](../examples/redactor/README.md) to build the release EXE and keep it with the template and script. Record the [kit release](../release.json), product version, executable and configuration paths. The script replaces all of `policy.network` and overwrites both `.bak` files on every run. Keep narrower endpoints and separate recovery copies. Select the installation with `--finsafe` and `--config-dir`. Confirm prepared Candidate and Effective exist, the right Candidate changed, materialization succeeded and Effective selects the intended first plugin. Confirm refresh or a supported new launch loaded it, and complete any required authorization. Errors stop the script. Refresh neither starts a missing Inspector nor grants permissions. In-flight requests keep their settings.

<a id="experiment-through-a-confirmed-inspection-route"></a>

**4 Start a protected session and read its proxy**

Confirm `policy.network.mode: proxy`, first external detector, `allow_rewrite: true` and `on_finding: warning`. The receiver's loopback address and port, Python, dependencies, scripts and evidence directory must already be permitted. Endpoint denies take precedence. Complete [Windows preparation](../../docs/en/protection/configuration-windows.md). In ordinary non-administrator PowerShell in the test directory, set the actual paths:

```powershell
$finshieldExe = Join-Path $env:ProgramFiles 'FinSAFE\finsafe.exe'
$effectiveYaml = Join-Path $env:ProgramData 'FinSAFE\config\effective.yaml'
$shellExe = Join-Path $env:WINDIR 'System32\WindowsPowerShell\v1.0\powershell.exe'

& $finshieldExe --version
& $finshieldExe help
& $finshieldExe prepare check --yaml-path $effectiveYaml --json
```

Proceed only when `prepare check` reports `result: same`. A different result, missing preparation or error requires the preparation workflow. Exit code zero alone cannot confirm the match. Stop the direct receiver with Ctrl+C and restart in another ordinary terminal with separate evidence:

```powershell
python .\pii_receiver.py --port 8766 --output .\inspection-received
```

Launch the protected shell from the ordinary PowerShell where you selected the configuration. This clears inherited proxy variables for launch and restores the ordinary shell's values on exit. System and user proxy settings stay intact.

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

Validate the injected endpoint in the **new protected PowerShell**. If `HTTP_PROXY` is missing or invalid, stop and check the Effective mode, preparation result, launch error and product version. Never substitute a guessed or workbench port.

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

Run all three requests from this same protected shell and test directory, using the actual receiver port:

```powershell
python .\pii_send.py --target http://127.0.0.1:8766/v1/chat/completions --case plain --proxy $piiProxy --output .\inspection-sent
python .\pii_send.py --target http://127.0.0.1:8766/v1/chat/completions --case user --proxy $piiProxy --output .\inspection-sent
python .\pii_send.py --target http://127.0.0.1:8766/v1/chat/completions --case tool --proxy $piiProxy --output .\inspection-sent
```

The sender explicitly connects to the proxy, records the socket peer and sends an absolute HTTP target. Automatic proxy discovery and localhost bypass rules do not choose the connection. This plain HTTP route needs no specific model hostname. If the clean control fails, retain the error and check endpoint policy and fixtures.

**5 Inspect the received body**

Follow the [field and verdict tables](../../docs/en/development/pii-test-fixtures.md#results) for the current user message, tool result and preceding assistant arguments. Check earlier history, roles and tool-call IDs. Keep original bodies and headers. HTTP 200 only confirms a response. Activate each policy change and use fresh IDs and evidence files.

Only the first plugin runs, even if it finds nothing or fails. Plugins return findings and full-segment edits. They cannot approve requests or change destinations, headers, history or roles. See [protocol v1](protocol.md). Run `exit` in the protected shell and stop the receiver with Ctrl+C. Remove the sample, materialize and refresh. After restoring settings, check preparation and start a new session for its proxy. Preserve shared authorization and certificates. Save results before restoring a snapshot.

## Where the receiver files and verdicts are

<a id="read-the-delivered-payload-and-classify-the-result"></a><a id="one-selected-plugin"></a>

| Look up | Reference |
| --- | --- |
| Python fixtures | [Receiver](../../docs/en/development/pii-test-fixtures.md#receiver) and [sender](../../docs/en/development/pii-test-fixtures.md#sender). |
| Received fields, missing requests, plugin selection and processing failures | [Check fields and classify the result](../../docs/en/development/pii-test-fixtures.md#results). |

> **Limits**
>
> - This checks explicit plain HTTP. Transparent interception, DSH or OpenCode's default host network and prevention of all direct connections need separate evidence. For HTTPS, retain valid trust on both connections and save received bytes. For a target Agent, record version, process, native model and request settings, and actual delivery.
> - Detection failures or timeouts may forward originals. Gzip re-encoding failures return HTTP errors. The [PII delivery and approval record](../../docs/en/reference/pii-delivery-2026-12-07.md) distinguishes demo events from independent receipt. This full procedure still lacks an end-to-end trial.
