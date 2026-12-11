---
pageType: capability
---

# Records and diagnostics

[中文](../../zh-CN/protection/records.md)

A record contains only events that sources which are already on have reported, and it is not a complete history of every Agent operation. An empty list only means that this query returned no events

When you investigate, first keep the program's original result and read the original error, the version and the matching operation together. A refusal by the model, a denial of access by the operating system, a denial that policy classification produced, and a failed log read are four different cases

Versions, dates and hashes are in [Verification evidence](../reference/verification.md)

## Choose the evidence path for your entry

| Platform and entry | Where to start | What you can see and what you cannot see |
| --- | --- | --- |
| Windows personal CLI | Save the `run --json` output and stderr, keep the diagnostic-log path that this install prints, and then check the actual file or process result. The steps are in [Collect a Windows record](records-collect-windows.md) | Installed 0.11.84 returned a `windows_appcontainer` execution envelope. Its help says that the default file-denial log is best-effort collection and does not cover every API, every child process and every operation. See [Windows system and desktop protection](windows-security.md) |
| Windows desktop, DSH, OpenCode | Open the usual status page of this integration and keep its feedback or diagnostic details. The DSH [feedback link](https://github.com/finogeeks/finsafe/blob/main/integrations/dsh/windows/README.md#documentation-and-support) fills in the plugin, the version and the status | The status page shows whether protection is on now, not a record of operations. This page gives no UI path for a **Protection history** (防护历史) menu, a filter by time or application, or an event-detail flow, because no version record confirms them |
| Windows with Inspector configured | Use the request and record screens that this install supports, and check one synthetic request again on a receiver you own | Meet the [Inspector and retention conditions](../architecture/inspector.md) first. The default of a host-network plugin does not collect conversation content |
| macOS personal CLI | Save the stdout and stderr from the wrapper `run --json`, then run `explain` on the captured envelope. The steps are in [Collect a macOS or Linux record](records-collect-unix.md) | The 0.11.48 Seatbelt record contains the backend, the policy digest, the timeout and the inner errors. Audit and `explain` missed one real file denial. Existing records do not confirm a history screen that matches Windows. See the [macOS record](../reference/macos-verification-2026-12-03.md#records-resources-and-lifecycle) |
| Linux personal CLI | Save the stdout and stderr from the wrapper `run --json`, and the related `probe --json` and `doctor` results | Public 0.11.48 linux-x64 was measured on Docker linuxkit. The record contains the bubblewrap backend and digest, and `explain` classified no denial. This is not a native-Linux result, and it is not full Agent acceptance. See the [Linux record](../reference/linux-verification-2026-12-03.md#file-network-and-process-checks) |
| macOS or Linux desktop or plugin | Use only the evidence screen named in the integration guide that was delivered | A personal-CLI capture does not replace a desktop log page or a conversation history, and it does not cover a browser or an MCP service that runs on its own |
| Managed or SaaS, on each platform | Ask the deployment administrator to confirm the execution records, audit and export screens, and retention screens that are already delivered, and the permissions those screens need | A personal-edition path and a local CLI file belong only to this one install. For tenant audit permissions and the service export interface, confirm the [enterprise delivery scope](../enterprise/README.md) |

Do not copy the log directory of another install. The plugin, the standalone CLI and a shared Inspector may use different configuration and different identities. The log path that this process prints is more useful than a similarly named directory that belongs to another instance

## Interpret the record and its omissions

How the JSON is nested changes with the entry and the version. The envelope is the whole result that one launch returns, and the digest is a summary of the policy content. Keep the complete envelope, and do not assume that every entry uses the same field paths

| Field or observation | What it answers | What it cannot answer |
| --- | --- | --- |
| Time, integration label and target | Whether this record matches this synthetic operation | The same label, or a close time, is not enough to decide which process it belongs to |
| Backend, policy digest, fallback or degraded state | Which execution boundary this launch reported | A file that is still present, or a saved YAML hash that matches, describes the file on disk. It cannot answer which policy an already running old process uses |
| Wrapper and inner-program exit status, stdout and stderr | Whether the program started, what it returned, and what the original error was | After the program catches an error, the exit code may still be 0. The wrapper exit status may not be the result of the inner program |
| `timed_out`, `termination_reason` | Whether a timeout or another termination reason was reported | Check the child processes in the test on their own. The result of one parent process is not the state of every process |
| Classified denial | Which source classified which attempt as a denial | A denied operation may not reach this source |
| Allowed operation | Whether that operation really succeeded | The record may have no event for each operation. Check the file or a receiver you own |
| Unknown process or application | Whether a known label is missing, or the event does not match a process | When the attribution is unknown, write unknown. Do not assign the event to the Agent only because the Agent is open |
| Empty list, or a failed source read | Whether the source is on and reachable, and whether the query is this install and this time range | No matching event, and a source that will not open or a failed read, are two cases. In both cases a risky operation may have occurred |

If the Agent fails authentication before the file tool runs, the tool was not denied. A TLS error before forwarding is a connection failure, not a checked PII block. Match the attempted operation, the original error and the result you checked separately before you decide

## Where the other subjects are

<a id="capture-one-synthetic-operation"></a>
<a id="windows-personal-cli"></a>
<a id="macos-and-linux-personal-cli"></a>
<a id="retention-removal-and-sharing"></a>

| What you want to do | Page |
| --- | --- |
| Collect one record on the Windows personal CLI | [Collect a Windows record](records-collect-windows.md) |
| Collect one record on the macOS or Linux personal CLI | [Collect a macOS or Linux record](records-collect-unix.md) |
| Learn about retention and removal, and prepare support material to share | [Retention and sharing of records](records-retention.md) |
