# How do file permissions and sensitive-content inspection work together?

[中文](../../zh-CN/blog/file-permissions-and-content-inspection.md) · [Technical blog](README.md)

**File permissions limit what a protected program can read or change; content inspection can act on selected text in a covered outbound request. Use both when readable material may contain sensitive data.** Read-only access preserves the source against writes, but still permits reading its contents.

<p class="blog-meta">Public-source analysis and existing records · 2026-12-07 · No new product trials</p>

## The same value can enter through different routes

Suppose an Agent summarizes a synthetic `customer.txt` containing `Record: 11010119900101123X`. Making that file read-only would allow the summary task to read it while preventing changes to the source. If its contents then enter a tool result and a model request, the read-only permission says nothing about that transmission. A deny-read rule could prevent the initial file read, but would not sanitize the same text pasted by the user.

The following is a **conceptual flow**, not a measured sequence or an always-enabled product pipeline. The optional inspection branch requires a supported entry and effective settings.

```mermaid
flowchart LR
    F[Synthetic file] -->|Permitted read| T[Tool result]
    T --> C[Agent context]
    U[User direct input] --> C
    X[External tool result] --> C
    C --> Q[Model request]
    Q -->|Covered route| I[Selected-text inspection]
    Q -->|Other route| R[Remote service]
    I -->|Policy permits original or valid edit| R
    I -->|Policy stops request| B[Return denial]
```

| Data stage | Relevant boundary | Remaining question |
| --- | --- | --- |
| User direct input | The application receives the typed or pasted text | Does its outbound request enter inspection? File rules do not remove this input |
| Local file read | Effective OS/file policy for the actual executing process | Was reading denied, or did content enter the tool/context? |
| Tool result | The tool's own permissions, then the model-request selection contract | Was the tool local and protected, or an independent MCP/browser service? Which text is selected? |
| Outbound model request | Destination policy, supported parsing and selected detector/action | Was the original blocked, approved, warned or effectively rewritten, and what arrived? |
| Local copies | Agent workspace/session and enabled record sources | Which original or derived values remain, and who can read them? |

An external service's file access does not inherit the client's file rules. The [execution and data maps](../architecture/README.md) distinguish a protected Host and descendants from independent MCP servers, browsers and remote identities. A tool's statement that it read or blocked a file is not independent evidence of the operation.

## Public defaults do not mean “only the workspace is readable”

The public Windows [DSH Candidate](https://github.com/finogeeks/finsafe/blob/c3013b2/integrations/dsh/windows/policy/candidate.yaml) and [OpenCode Candidate](https://github.com/finogeeks/finsafe/blob/c3013b2/integrations/opencode/windows/policy/candidate.yaml) declare `filesystem_coverage.root: read_write`, alongside specific denied, read-only and compatibility paths. They also declare `network.mode: host`. A workspace grant does not narrow that broad baseline, and default protected status does not establish PII inspection.

Denying a listed `.ssh` directory does not establish denial of a synthetic credential copied to another permitted path. Nor can a file rule remove a value already supplied in an environment variable, user message or authenticated service session. The [defaults guide](../protection/defaults.md) owns this baseline; [file-access guidance](../protection/file-access.md) owns task permissions and platform-specific activation. Windows Candidate/Effective and macOS/Linux wrapper policies are different schemas, with different prerequisites.

The dated records show why the platform matters:

| Existing record / entry | Observed file behavior | Limit |
| --- | --- | --- |
| [Windows, December 3](../reference/windows-verification-2026-12-03.md#file-checks-through-run-and-self-confine), installed 0.11.84, personal CLI `run` and `self-confine` | Prepared writable fixture worked; read-only fixture was readable but overwrite/delete failed; prepared denied read failed | Existing authorized paths and host checks; not every path, a plugin-wide result or real-Agent task. Protected Codex 0.152.0 failed authentication before tool work |
| [macOS, December 3](../reference/macos-verification-2026-12-03.md#complete-agent-file-and-host-network-checks-through-run), macOS 26.6.1 arm64, v0.11.85 archive / executable 0.11.48 | Codex 0.152.0 under explicit host-network `run`/Seatbelt read the reference, failed overwrite/delete and undeclared sensitive reads | This named Agent/file route; host networking did not supply content inspection |
| [Linux, December 3](../reference/linux-verification-2026-12-03.md#file-network-and-process-checks), same release / executable 0.11.48, bubblewrap | Read-only overwrite/delete failed; undeclared-directory and custom synthetic-credential reads succeeded | Privileged Docker linuxkit, emulated amd64, Landlock unavailable; no authenticated Agent. Not native Linux deny-read acceptance |

The same Linux report separately records native aarch64 **Docker** trials with unix-workspace debug executable **0.9.105** and Landlock ABI 8, including denied reads of a custom credential fixture outside the workspace. That is a different binary/environment, still without an authenticated Agent task. It does not upgrade the public 0.11.48 x64 result.

## Inspection starts from the request, not the file

The [public protocol](../development/pii-protocol.html) selects supported current user text, or trailing tool results plus the immediately preceding assistant's supported text and arguments. It does not scan the disk or rescan all conversation history. A readable file that never enters a model request is outside this content plugin's view. Images and binary attachments are not decoded or OCRed by this text contract.

In our **source-derived synthetic example**, the [external regex sample](https://github.com/finogeeks/finsafe/blob/c3013b2/pii-plugins/examples/redactor/src/lib.rs) iterates supplied segments regardless of user/tool role. Its default replacement for the synthetic number is `110XXX123X`. That predicts callback output, not actual model receipt. It is a format-only external example without calendar/checksum validation, separate from the built-in detector. Chat Completions tool-result mappings support rewriting; complex Anthropic tool-result/thinking mappings do not yet support it. A valid edit, rewrite permission and a sending policy must all align. See [Inspector](../architecture/inspector.md).

The [December 7 Windows 0.11.87 demo report](../reference/pii-delivery-2026-12-07.md#data-flow) contains program-supplied user messages to a local mock model, not a file-read/tool-result trial. Warn and Allow once reported original receipt. D03/D09 returned `block`/`rejected` without `received` events, but delivery verdicts remain `indeterminate` and conformance `unresolved`: independent receipt evidence and after-trial ordinary controls are absent. These observations cannot establish a real Agent's file-to-model path or HTTPS coverage.

## Choose controls for the data's whole route

For the hypothetical summary task, read-only input and a separate writable report directory address local changes. A supported destination restriction addresses where connections may go. Content action and valid rewriting address selected outbound text. [Remote account permissions](website-restrictions-and-disclosure.md) address which resources the receiving service permits. Each decision needs the selected platform, version, entry and effective policy.

Originals can remain in the source file, Agent state, output files or enabled Inspector retention even when a request is rewritten. A warning or Allow once can send them; a block response alone does not prove their absence at a receiver. Use [task-permission guidance](../protection/file-access.md#task-permissions), [records guidance](../protection/records.md) and the [evidence index](../reference/verification.md) for the existing procedures and scoped results. The companion [PII article](pii-detection-and-delivery.md) explains which evidence supports a delivery claim.
