# Find records and collect diagnostic evidence

[中文](../../zh-CN/protection/records.md) · [Protection guide](README.md) · [Verification evidence](../reference/verification.md)

Start with the program's original result, then find the records available for that execution entry. Records contain events reported by enabled sources; they are not a complete history of every Agent action. An empty list does not prove that no operation occurred.

Keep the original error and versions beside the operation. A model's refusal, an operating-system access error, a classified policy denial and a failed log read are different observations.

## Choose the evidence path for your entry

This inventory uses the December 3, 2026 [Windows](../reference/windows-verification-2026-12-03.md), [macOS](../reference/macos-verification-2026-12-03.md) and [Linux](../reference/linux-verification-2026-12-03.md) records. Windows CLI options were also checked against installed **0.11.84** help. The public **v0.11.85** macOS/Linux archives contain executable **0.11.48**. This documentation review adds no installed history-page or cross-platform product test.

| Platform and entry | Where to start | Scope and limits |
| --- | --- | --- |
| Windows personal CLI | Save the selected `run --json` output and stderr. Keep any diagnostic-log location printed by that installation. Compare with the actual file/process result | Installed 0.11.84 produced a `windows_appcontainer` execution envelope. Its help describes a default best-effort file-denial journal; that does not cover every API, child or operation |
| Windows desktop / DSH / OpenCode | Open that integration's normal status page and preserve its feedback or diagnostic details. DSH's [support link](https://github.com/finogeeks/finsafe/blob/main/integrations/dsh/windows/README.md#documentation-and-support) can prefill plugin/version/status fields | A protected status is not an operation record. This review does not establish a versioned **Protection history** menu, time/application filters or event-details workflow; no guessed UI route is supplied |
| Windows configured Inspector path | Inspect the supported request/record interface for the selected installation, and independently check a synthetic request at an owned receiver | Requires the [Inspector and retention conditions](../architecture/inspector.md). Host-network plugin defaults do not establish conversation capture |
| macOS personal CLI | Save wrapper `run --json` stdout and stderr; use `explain` on the captured envelope | The 0.11.48 Seatbelt record contains backend/digest, timeout and inner errors. Audit/explain missed an observed file-access denial. No Windows-equivalent history UI is established by these records |
| Linux personal CLI | Save wrapper `run --json` stdout and stderr, plus relevant `probe --json` / `doctor` results | Public 0.11.48 linux-x64 was measured on Docker linuxkit. It recorded bubblewrap backend/digest but `explain` found no classified denial. This is not native Linux or complete-Agent acceptance |
| macOS/Linux desktop or plugin | Use only the delivered integration's documented evidence interface | Generic CLI capture does not establish an equivalent desktop log page, conversation history or coverage of an external browser/MCP service |
| Managed / SaaS, any platform | Ask the deployment administrator for the delivered execution, audit/export and retention interfaces and required access | Personal-edition paths and local CLI files do not establish tenant-wide audit access or a service export contract. Confirm the [enterprise delivery scope](../enterprise/README.md) |

Do not copy another installation's log directory or assume that a plugin, standalone CLI and shared Inspector use the same configuration or identity. A log path printed by the selected process is more useful than an unrelated folder with a similar name.

## Capture one synthetic operation

Use owned disposable fixtures from [file-access checks](file-access.md). First confirm on the host that the fixture exists and contains the expected synthetic marker. Run an allowed control as well as the denied operation. Record the actual time and timezone, target path, selected policy and entry. Do not create a denial by reading real credentials or changing global permissions.

Choose a new capture directory outside the tested boundary. Its files can contain local paths and program output; review them before sharing. The following templates capture the existing `run --json` interface. They reconstruct operations from the dated records; they are not a new acceptance result for your replacement paths or version.

### Windows personal CLI

Select the EXE and already prepared Effective from the same installation. Use an existing synthetic fixture under a prepared deny rule. If no supported test path is available, retain the launch diagnostic and use the [file-access guide](file-access.md) to identify the missing prerequisite.

```powershell
$finshieldExe = 'C:\Program Files\FinSAFE\finsafe.exe'
$effectiveYaml = 'C:\YourFinShieldConfig\effective.yaml'
$fixture = 'C:\YourPreparedTest\private\fixture.txt'
$captureDir = Join-Path $env:TEMP ('finsafe-records-' + [guid]::NewGuid().ToString('N'))
New-Item -ItemType Directory -Path $captureDir | Out-Null
& $finshieldExe --version
& $finshieldExe run --yaml-path $effectiveYaml --stdio capture --json -- cmd.exe /d /c type $fixture 1> (Join-Path $captureDir 'run.json') 2> (Join-Path $captureDir 'run.stderr.txt')
$runExit = $LASTEXITCODE
$runExit
Get-Content -Raw -LiteralPath (Join-Path $captureDir 'run.json') | ConvertFrom-Json
Get-Content -LiteralPath (Join-Path $captureDir 'run.stderr.txt')
```

Read both files. A launch/authorization error before `type` ran is not a successful file denial. The [Windows record](../reference/windows-verification-2026-12-03.md) observed denied reads and unchanged synthetic fixtures on installed 0.11.84; it did not establish full operation-level auditing or latest Windows 0.11.85 acceptance.

This capture uses `run`. Do not assume `self-confine --json` produces the same envelope: a separate installed-0.11.84 check replayed broker text rather than the expected JSON. Preserve that output and stderr in their original form instead of treating a JSON parse failure as a policy denial.

The installed help calls the file-denial journal best effort and provides `--no-audit` to disable it. Do not disable collection to diagnose a missing event. [Windows security limits](windows-security.md) explain why Job/UI, registry and every low-level API denial are not guaranteed to appear. Diagnostic-log access and source availability still affect what can be collected.

### macOS and Linux personal CLI

Set `policy` and `fixture` to the selected release's already checked wrapper and synthetic target. Use a new directory for each capture. On macOS, an omitted sensitive fixture in the recorded Seatbelt policy was denied. On the public Linux x64 Docker host without Landlock, an omitted custom path remained readable; use a known enforced test such as the read-only target's write operation when checking that boundary. Do not relabel a successful read as a denial.

```sh
cd '/absolute/path/to/permitted-workspace' || exit 1
policy='/absolute/path/to/checked-wrapper.yaml'
fixture='/absolute/path/to/owned/fixture.txt'
captureDir="$HOME/finsafe-records-$(date +%Y%m%d%H%M%S)-$$"
mkdir -m 700 "$captureDir" || exit 1
finsafe --version
finsafe --policy "$policy" run --json -- /bin/cat "$fixture" > "$captureDir/run.json" 2> "$captureDir/run.stderr.txt"
runExit=$?
printf 'wrapper_exit=%s\n' "$runExit"
cat "$captureDir/run.stderr.txt"
finsafe explain "$captureDir/run.json" > "$captureDir/explain.txt" 2> "$captureDir/explain.stderr.txt"
cat "$captureDir/explain.txt" "$captureDir/explain.stderr.txt"
```

Run from the policy's permitted working directory. The capture files are written by the ordinary host shell through redirection, not by granting the protected program access to the capture directory. Keep the complete stdout and stderr. If stdout is not valid JSON, retain it as the original capture and diagnose the launch or output format; do not discard earlier lines just to make a parser accept the file.

For a Linux synthetic denial, select an existing owned read-only fixture verified through the [file-access procedure](file-access.md), then capture an attempted overwrite separately. Record its original contents/hash on the host first:

```sh
finsafe --policy "$policy" run --json -- /bin/sh -c 'printf "%s\n" record-check > "$1"' record-check "$fixture" > "$captureDir/write.json" 2> "$captureDir/write.stderr.txt"
finsafe explain "$captureDir/write.json"
cat "$captureDir/write.stderr.txt"
```

The cited public Linux 0.11.48 Docker record observed `Read-only file system` for a read-only overwrite and unchanged original bytes. Inspect the inner stdout/stderr in `write.json` too; the wrapper can retain the program's error there. Confirm from the ordinary host that your fixture still exists and has its original contents/hash. An undeclared custom-file read on that host is a separate successful-read result, not this denial test.

The macOS 0.11.48 record shows an actual `Operation not permitted` while audit reported `No Seatbelt deny events detected in the kernel log`. Both macOS and Linux records show:

```text
No classified sandbox denials found in the attestation
```

That text describes the classifier's result. It does not reverse the operating-system error or prove the operation was allowed. Similarly, `explain` failing to read a file is a diagnostic failure, not a finding about the protected operation. Keep the tool error and independent file result together.

Use `--audit` only according to the matching platform/version instructions. Its semantics differ: installed Windows help describes attempted file-denial collection, macOS uses diagnostic capture, and Linux help describes permissive seccomp auditing. It is not a portable “more logs, same enforcement” switch. Do not add it indiscriminately to an enforcement acceptance run.

## Interpret the record and its omissions

Exact JSON nesting differs by entry and release. Keep the complete envelope instead of assuming one universal field path.

| Field or observation | Useful question | Limit |
| --- | --- | --- |
| Time, integration label and target | Can this record be associated with the particular synthetic operation? | A matching label or nearby timestamp alone does not establish process attribution |
| Backend, policy digest, fallback/degraded status | Which execution boundary was reported for this launch? | File existence or a saved YAML hash does not identify an old process's active policy |
| Wrapper and inner exit status, stdout/stderr | Did the program start, what did it return, and what error was original? | A caught error can leave exit 0; a wrapper exit is not necessarily the inner program's result |
| `timed_out` / `termination_reason` | Was timeout or another termination reported? | Independently check test children; one parent result is not every process's state |
| Classified denial | Which source classified which attempted operation? | Not all denied operations reach that source |
| Allowed operation | Did the named operation actually succeed? | There may be no operation-level event; check the file or owned receiver |
| Unknown process/application attribution | Is a known label or matching process missing? | Preserve “unknown”; do not assign an event to the Agent merely because it was open |
| Empty list / source-read failure | Was the source enabled, accessible and queried for the right instance/time? | Distinguish no matching events from an unavailable/failed source. Neither proves no risky action |

An Agent authentication failure before file-tool execution is not evidence that its tools were denied. A TLS error before forwarding is not a verified PII block. Correlate the attempted operation, original error and independently checked effect before assigning a conclusion.

## Retention, removal and sharing

Execution metadata, security events and conversation content are separate records. Enabling one does not establish the others. The public Windows PII template's `llm_content.retention: true` can retain original content even when outgoing text is rewritten; see [Inspector retention](../architecture/inspector.md#retention-and-forwarding-are-separate). Do not infer that a redacted request erased its local original.

No universal retention duration, history-clear action or diagnostic exporter is established by the entries reviewed here. Use only the installed product or service's documented retention/removal operation. Plugin removal can retain native components, configuration and logs; deleting your capture directory does not clear those stores or remote receiver records. Do not manually remove authorization receipts or active service data as log cleanup.

For a manual support bundle, make a separate redacted copy containing:

- Product package and actual executable versions; OS/build/architecture; test-program/runtime and Agent/plugin versions where applicable.
- Selected entry and configuration, prerequisite/preparation state, relevant sanitized rules, and capture date/timezone.
- Exact synthetic steps, allowed control, expected/actual result, original errors and independent file/receiver checks.
- The relevant execution envelope, stderr and available matching event excerpt; include source-read errors and missing/unknown attribution.
- Evidence limits, cleanup performed, and links to any earlier correction or retest.

Remove keys, tokens, cookies, authorization headers, customer data, personal conversations and unnecessary machine/user identifiers. Keep consistent replacement labels when redacting paths so the reader can still correlate the target. Inspect stdout, stderr, URLs and record bodies, not just filenames. Keep the original locally if needed; send only the minimum sanitized excerpt through [Get help](../getting-started/troubleshoot.md#get-help). Sensitive security reports use the existing Finogeeks support channel.

After preserving the needed evidence and ending the test, delete only the capture files and disposable fixtures whose absolute paths you recorded. This cleanup removes your diagnostic copies; it does not revoke credentials or undo the Agent's work.
