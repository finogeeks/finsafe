# Troubleshoot first use

[中文](../../zh-CN/getting-started/troubleshoot.md)

<a id="troubleshoot"></a>

Start at the first failing stage. The checks below connect existing entry-specific procedures; they are not newly tested repairs. Keep the last working configuration, original error, versions and actual process/request result. Change one relevant setting through its supported entry, then repeat the allowed control and affected restriction.

| Symptom | Check and next action | What to verify before continuing |
| --- | --- | --- |
| Command missing, wrong version or startup fails | Confirm the selected executable, architecture and complete package. Check Windows preparation; on macOS/Linux run the documented `probe` / `doctor` and preserve their output. Use [platform setup](install.md#windows) and the corresponding macOS/Linux section | The intended test program actually starts. A helper, YAML or cgroup failure before execution is not a denied operation |
| Authorization repeats, or saved settings seem inactive | Distinguish [FinShield authorization, Agent tool confirmation and content approval](../protection/configuration.md#which-approval-am-i-giving). Check the selected configuration/identity and [activation or failed-apply recovery](../protection/configuration.md#if-application-fails) | A new protected Host/server uses the intended effective settings; a new chat or reopened TUI may reuse an old process |
| Agent login or model call fails | Check the ordinary Agent's documented login/model route, then compare its protected route. Check only the required account-state paths; see [integration recovery](../agents/README.md#check-a-task-and-recover-from-a-failure) | Ordinary and protected failures are recorded separately. Login failure before a tool attempt leaves Agent coverage unverified; do not copy credentials into fixtures or grant the whole home directory |
| Certificate or proxy error, including `UnknownIssuer` | Identify the actual inspection path and the selected entry's [TLS prerequisites](../protection/network-pii.md#request-checks). Check its certificate setup and client trust; preserve errors if no supported repair is documented | A normal synthetic request succeeds through the intended path with certificate verification enabled. The recorded macOS shortcut failure is not a PII block |
| Shell, Git, dependency or MCP tool fails | Identify the actual tool executable, runtime, libraries, work/cache paths and [external-service boundary](../agents/README.md#locate-the-tools-that-actually-execute). Adjust only required paths through supported settings; keep denied sensitive fixtures | The tool performs an allowed operation and the relevant denied control still holds. Discovery, `--version` or a connection to an external daemon is insufficient |
| Website unavailable, or original PII still arrives | Check [destination → TLS → detection → action → redaction](../protection/network-pii.md#request-checks); inspect actual receiver logs and an ordinary control before and after the trial | Distinguish host mode, policy rejection, DNS/outage, detector error and permitted original forwarding. Preserve an unexpected receipt as a failed result |
| Update appears inactive or breaks startup | Check plugin and native-runtime versions separately. Use that entry's documented update and full exit/reopen flow; see [update/removal](../protection/lifecycle.md#update-and-uninstall). Do not mix helpers/configuration from another release | The selected new process reports its actual version; repeat first-use and task-specific checks. This guide supplies no universal downgrade procedure |
| Exit leaves a process, file or authorization behind | Follow [stopping and cleanup](../protection/lifecycle.md), identify the actual task children and check them independently; distinguish stopping, disabling, revoking and uninstalling | Do not delete in-use programs or assume parent exit stops every child. macOS/Linux host-network records retain surviving children; files and third-party credentials require separate handling |
| Error occurs but no denial record appears | Save original output and independently check the file/receiver. Use [records and omissions](../protection/records.md#interpret-the-record-and-its-omissions) for the selected entry | Empty records or `No classified sandbox denials found in the attestation` do not reverse an observed OS denial |

If an allowed control still fails or a forbidden effect succeeds, stop that workflow and use [Get help](#get-help). Include the stage reached and what remains unverified; do not broaden global permissions to make a test pass.

## Get help {#get-help}

Use [Records and diagnostics](../protection/records.md) to find the evidence interface delivered for your platform and collect a small sanitized excerpt. Missing or empty records do not prove that no operation occurred.

When opening a [GitHub Issue](https://github.com/finogeeks/finsafe/issues/new/choose), include the product version, OS and CPU architecture, test-program version (Agent name/version for integration issues), execution entry, reproduction steps, expected and actual results, and redacted errors or logs.

Do not submit customer information, keys, session tokens, or complete sensitive conversations. Report sensitive security issues privately through your existing Finogeeks support channel.
