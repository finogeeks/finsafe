---
pageType: task
---

<a id="resident-id-masking-plugin-for-finsafe"></a>

# Agent redaction plugin: resident-ID masking example

<a id="redactor-example"></a>

[中文](README-zh.md)

The Windows FinShield Personal Edition installer includes the host for this Agent redaction plugin example. Obtain the sample EXE, SDK and workbench separately and use a FinSAFE build that supports external PII plugins. Set the sample as the first detector. In a synthetic test, the current text should reach the receiver with `11010119900101123X` masked as `110XXX123X`. The example checks an 18-character format without validating the date or checksum.

<a id="build-and-distribute"></a>

**1 Build the sample EXE**

From the standalone `pii-plugins/` directory, run:

```powershell
cargo build --release -p finsafe-pii-redactor --locked
```

Keep the resulting `finsafe-pii-redactor.exe`, `network-policy.example.yaml` and `apply_network_policy.py` in a stable host folder. Include `README.md` and `README-zh.md`. FinSAFE starts the EXE and supplies IPC. A separate plugin daemon is unnecessary.

<a id="replace-the-complete-network-configuration"></a>

**2 Review the full network configuration**

Find the executable and configuration directory actually used by this installation. Confirm both prepared files, `candidate.yaml` and `effective.yaml`, exist and save separate recovery copies. The default path `C:\ProgramData\FinSAFE\config` does not discover the active configuration. Keep this template away from unrelated Agent plugin installations.

In the template, preserve any narrower endpoints and custom content settings. The script replaces the **entire `policy.network` mapping** in Candidate. Other policy fields and file contents are retained. Indent `network:` two spaces further than the existing `policy:`:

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

`endpoints: ["*.*"]` allows a broad destination scope. The template enables proxy mode, TLS termination, original-text retention and a 16 MiB body limit. HTTPS also requires certificate trust, a supported format and a request that actually traverses Inspector. Plain HTTP requires no TLS. Outgoing masking leaves locally retained originals in place.

Only the first `plugins` entry runs. A clean result or failure never starts a worker or EXE for later entries. To select built-in detection instead, replace the first item with:

```yaml
plugins:
  - id: builtin-pii
    detector: pii
    on_finding: warning
    categories: [global.email, cn.resident_id]
```

Each entry has an `id`, `detector` and `on_finding`. Built-in detection uses `categories`. External detection uses `executable`, `timeout_ms` and `allow_rewrite`. The timeout covers plugin startup and calls. Applying valid edits to their original fields requires rewrite permission. On a finding, `warning` permits forwarding, `approval_required` waits for product approval, and `block` or rejected approval stops the request.

<a id="apply-the-plugin-configuration"></a>

**3 Apply the template**

In the plugin folder, replace both example paths with the selected executable and configuration directory:

```powershell
python -m pip install PyYAML
python .\apply_network_policy.py --finsafe "C:\YourFinSAFE\finsafe.exe" --config-dir "C:\YourFinSAFEConfig"
```

The script reads the template with PyYAML. It resolves the first external plugin's relative executable path against the script directory and preserves absolute paths. Every run overwrites the Candidate and Effective `.yaml.bak` copies, writes Candidate, generates Effective with `config materialize --on-conflict replace`, then calls `app tls-inspector --refresh`.

<a id="what-the-script-applies"></a>

**4 Confirm Inspector loaded the settings**

A materialization or refresh error stops the script without automatic retry or rollback. If materialization fails after the Candidate save, Candidate has already changed. Keep the original error and backups. Check the targets and first plugin in Effective before retrying. To restore the saved configuration, use the same installation's materialize and refresh workflow.

Refresh applies content settings to a running Inspector. If none is running, refresh reports this and a subsequent supported protected launch loads the configuration. In-flight requests retain their previous settings. The script does not start Inspector, install certificates or authorize changes. PII-only changes preserve the Windows authorization digest when network permissions are unchanged. Enabling TLS inspection or widening endpoints may require authorization through the installed product.

<a id="verify-in-a-protected-application"></a>

**5 Check actual delivery**

Follow [PII integration](../../docs/integration.md). First run `cargo test -p finsafe-pii-redactor --lib --locked` and the developer host. Look for `example.cn_resident_id`, edits and the preview. Run the direct control and save sent JSON, received bytes, headers, test ID and SHA-256. Then start protected PowerShell with the prepared proxy configuration, validate its injected `HTTP_PROXY`, and send the clean, current-user and tool-result cases to the permitted local receiver.

In warning mode with rewriting enabled, compare the received current ID, preceding assistant arguments and preserved history. Once the route passes, repeat applicable cases in the target Agent and record its version and request path. For a block, retain the finding and client status or error. Confirm the clean control arrives and the finding's test ID is absent at the receiver. Stop the receiver with Ctrl+C. Remove the sample entry, materialize and refresh. The next first entry becomes active. Retain shared certificates, authorization and retention state.

> **Limits**
>
> - Failed detection, a timeout or an unsupported format can leave the original eligible for forwarding. Built-in and external detectors decode, process, apply edits and encode. A gzip request is recompressed even without edits. An encoding failure returns an HTTP error without falling back to the original.
> - The explicit HTTP procedure follows the [Windows v0.11.84 release](https://github.com/finogeeks/finsafe/releases/tag/v0.11.84). Investigate a missing session proxy or failed clean control. The [PII delivery and approval record](../../../docs/en/reference/pii-delivery-2026-12-07.md) does not establish end-to-end masking, blocking, HTTPS or real-Agent acceptance for this installation.
