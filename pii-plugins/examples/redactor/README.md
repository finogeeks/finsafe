# Resident-ID masking plugin for FinSAFE

[中文接入步骤](README-zh.md)

This example masks `11010119900101123X` as `110XXX123X`: first 3, last 4,
and XXX in between. It uses a simple 18-character format regex, without date
or checksum validation. Use synthetic data.

The personal FinSAFE installer includes the plugin host, without this sample
EXE, SDK or development workbench. Use a build with external PII processor
support. The vendor plugin package is installed separately.

## Build and distribute

From the standalone `pii-plugins/` source directory:

```powershell
cargo build --release -p finsafe-pii-redactor --locked
```

The package has three core files: `finsafe-pii-redactor.exe`,
`network-policy.example.yaml` and `apply_network_policy.py`. Include this
README and `README-zh.md` as instructions. Keep the package together in a
stable host folder. FinSAFE starts the EXE and supplies IPC.

## Apply the plugin configuration

Use a FinSAFE build with external PII support and an existing, prepared configuration. Confirm the actual EXE and configuration directory for that installation; both `candidate.yaml` and `effective.yaml` must exist. The script replaces the complete network mapping, so preserve narrower destination rules and custom content settings in the template first. Keep a separate recovery copy: every run overwrites the two `.bak` files.

From the plugin folder, replace both paths below with your selected installation:

```powershell
python -m pip install PyYAML
python .\apply_network_policy.py --finsafe "C:\YourFinSAFE\finsafe.exe" --config-dir "C:\YourFinSAFEConfig"
```

The public script accepts these two options and resolves the first external plugin's relative EXE path against its own folder. It does not discover the active configuration, authorize changes, install certificates or start a missing Inspector. Do not apply this network template to an unrelated Agent plugin instance.

## Replace the complete network configuration

The script's fallback directory is `C:\ProgramData\FinSAFE\config`; that is not active-directory discovery. Use the selected installation's actual directory and preserve both original files before editing.

The script replaces `policy.network` in `candidate.yaml` with the complete
mapping from `network-policy.example.yaml`, shown below. `network:` belongs
under the existing `policy:` key, with two extra spaces of indentation. Other
policy fields and the rest of the document are retained.

```yaml
network:
  mode: proxy
  tls_terminate: true
  endpoints: ["*.*"]
  llm_content:
    retention: true
    max_body_bytes: 16777216
    plugins:
      - id: resident-id-mask
        detector: external
        on_finding: warning
        executable: finsafe-pii-redactor.exe
        timeout_ms: 2000
        allow_rewrite: true
```

`mode: proxy` selects a product proxy configuration; verify that the actual request uses its inspection path. HTTPS inspection additionally needs `tls_terminate: true`, certificate trust and a supported format. HTTP needs no TLS. `endpoints: ["*.*"]` is the template's broad destination scope, not a strict allowlist; preserve a narrower existing policy. The template also enables original-text retention and a 16 MiB body limit. Outgoing redaction does not remove locally retained originals.

Only the first item in `plugins` is selected. If a second item is present,
it is ignored, even if the first detector finds nothing or fails. No worker or
EXE is started for later entries. To use built-in detection instead, replace
the first item with:

```yaml
plugins:
  - id: builtin-pii
    detector: pii
    on_finding: warning
    categories: [global.email, cn.resident_id]
```

The selected item has one `id`, a `detector` selector and `on_finding`.
`pii` uses `categories`; `external` uses `executable`, `timeout_ms` and
`allow_rewrite`. The script resolves only the selected relative EXE path
against this package folder and preserves absolute paths.

Both built-in and external detectors use the same transport: decode, process,
apply any valid edits to their original text fields, and encode before sending.
An original gzip request is recompressed as gzip, including when there are no
edits. Encoding errors return an HTTP error rather than discarding the edit.
On a finding, `warning` permits forwarding; `approval_required` waits for the
existing approval UI; `block` or rejected approval stops the request.

## What the script applies

The Python script reads the template with PyYAML and replaces only
`candidate.policy.network`. It copies candidate/effective to `.yaml.bak`
(overwriting the previous backup), writes candidate, calls the existing
`config materialize --on-conflict replace` to generate effective, then calls
`app tls-inspector --refresh`.

Errors are raised directly and stop execution. There is no automatic retry,
rollback, permission change or new FinSAFE configuration API. If materialization
fails after Candidate was saved, Candidate has already changed. Check Effective and the original error; do not infer activation from either file's presence. Preserve the backups before retrying. To return to the previous settings, restore the saved configuration through the original installation's materialize/refresh workflow.

Keep any narrower endpoint list or custom content settings. PII-only changes preserve the Windows permission authorization digest when network permissions are unchanged. Enabling TLS
inspection or widening endpoint scope can require authorization through
FinSAFE's normal workflow; this script does not handle authorization.

Editing `candidate.yaml` alone does not update the running inspector.
Materialization writes `effective.yaml`; refresh applies its content settings
to an existing inspector. If the inspector is not running, refresh reports
that state without starting it. The next protected application launch loads
the new configuration. Requests already processing retain their configuration.

## Verify in a protected application

Use the [public verification walkthrough](../../docs/integration.md), which separates these checks:

1. From the kit root, run `cargo test -p finsafe-pii-redactor --lib --locked`, then the documented developer-host command. Check category `example.cn_resident_id`, edits and the masked preview. The workbench does not test product forwarding.
2. Copy the standard-library receiver/client examples and run their direct control. Preserve sent JSON, the receiver's original body, headers, test ID and SHA-256. This verifies the fixture, with synthetic originals unchanged.
3. Activate a prepared Windows Effective with `policy.network.mode: proxy`, the selected external detector and permission for the local receiver endpoint. Follow the walkthrough to launch PowerShell with public `self-confine`, read and validate that session's injected `HTTP_PROXY`, then send all three cases from the same protected session. Do not guess a fixed port or substitute host/transparent mode.
4. On that confirmed route, test clean text, a current user message, and a tool result with preceding assistant arguments. With `on_finding: warning` and `allow_rewrite: true`, current `11010119900101123X` should arrive as `110XXX123X`; earlier history remains unchanged by this current-input check. Compare receiver fields, not the editor or preview.
5. Repeat applicable checks in the selected Agent only after the route passes. Record its version and actual request path. Component success is not complete Agent acceptance.

The explicit HTTP procedure was checked against the fixed publication source of [v0.11.84](https://github.com/finogeeks/finsafe/releases/tag/v0.11.84), not executed as a complete redaction/blocking trial here. Check the actual version, preparation result, session proxy and receiver payload. Missing proxy injection or failed clean controls mean this stage has not passed. HTTPS and Agent acceptance remain separate.

For blocking, preserve a corresponding finding, the client's status/error and the absence of that test ID at a working receiver; a clean positive control must still arrive. A missing request alone can also mean a connection or fixture failure. Detector errors/timeouts and unsupported formats are failed or non-applicable checks, not clean results; original text may be forwarded. `on_finding: block` does not promise blocking on every failure. The plugin returns findings and edits; the product handles approval.

To disable this processor, remove its entry from `plugins`, then materialize
and refresh again. The new first entry becomes selected if any entries remain.

For developers, the full standalone kit includes the [protocol](../../docs/protocol.md), SDK, local workbench and fixtures. Stop any document receiver with Ctrl+C. Removing a test plugin does not authorize deleting shared certificate, authorization or retention state.
