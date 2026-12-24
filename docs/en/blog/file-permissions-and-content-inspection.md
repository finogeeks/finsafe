---
pageType: article
---

<a id="file-permissions-and-content-inspection"></a>

<a id="ai-agent-file-permissions-and-pii-redaction-can-read-only-data-leak"></a>

# Can an AI Agent leak a read-only file?

[中文](../../zh-CN/blog/file-permissions-and-content-inspection.md)

<a id="how-do-file-permissions-and-sensitive-content-inspection-work-together"></a>

Read-only permission lets an Agent read a file while denying covered changes to the original. The content may still appear in model requests or other output. File rules and PII inspection act at different points, and inspection requires a supported request path and effective policy.

| Control | What it changes | What still needs a check |
| --- | --- | --- |
| Read-only source | Permits reading and rejects covered changes to the original | Copies, output files and outgoing text |
| Denied source read | Rejects the covered process's read of that path | Other copies, pasted input and independent services |
| PII inspection | Applies policy to selected text on a supported request path | Parser coverage, effective policy, local originals and receiver evidence |

<p class="blog-meta">Public-source analysis and existing records · 2026-12-07 · No new product trials</p>

Choose the actual entry before configuring these controls: [DSH](/en/agents/dsh.html) and [OpenCode](/en/agents/opencode.html) compare their plugins and Personal Edition; [Codex CLI](../agents/codex.md) and [WorkBuddy](../agents/workbuddy.md) describe their Personal Edition routes. Follow [file verification](../protection/verify.md) with temporary inputs and outputs, and verify the [receiving side](../protection/pii.md) separately for content checks.

<a id="the-same-value-can-enter-through-different-routes"></a>

## How does a value get from a file into a request?

**Hypothetical example**. An Agent summarizes a synthetic `customer.txt` containing `Record: 11010119900101123X`. Read-only access lets the tool read that line and prevents it from overwriting the source. A deny-read rule may stop the file operation at the first step. If the user pastes the same line into the conversation, that input involves no file read

The diagram shows possible paths. The content inspection branch requires an entry that supports it and settings that have taken effect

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

| Where the data is | What to check |
| --- | --- |
| User input or local file | Typed or pasted text goes directly to the application. For a file read, identify the executing process and check its effective operating-system and file rules |
| Tool result | Find out whether the tool runs in the protected Host or its descendants, or as an independent MCP, browser or remote service. An external service has its own permissions. Check the actual operation when a tool reports a read or a block |
| Model request | Identify the destination. Check which fields the parser selected, what the detector returned, what the policy did and what arrived |
| Local copies | Check the workspace, Agent session and enabled record sources for original or derived values and who can read them |

See the [execution and data maps](../architecture/README.md) for the relationships between components

<a id="public-defaults-do-not-mean-only-the-workspace-is-readable"></a>

## Which files can the process read?

The public Windows Candidate configurations for [DSH](https://github.com/finogeeks/finsafe/blob/c3013b2/integrations/dsh/windows/policy/candidate.yaml) and [OpenCode](https://github.com/finogeeks/finsafe/blob/c3013b2/integrations/opencode/windows/policy/candidate.yaml) set `filesystem_coverage.root: read_write` and list specific denied, read-only and compatibility paths. Adding a workspace grant leaves the existing read/write scope in place. Both default to `network.mode: host` with PII inspection off

For example, a rule can deny access to the listed `.ssh` directory. A copy at another permitted path is subject to that path’s rules. File rules cannot remove values already supplied through environment variables, user messages or authenticated service sessions. Windows Candidate and Effective configurations and macOS or Linux wrapper policies have different formats and activation requirements. See [plugin defaults](../protection/defaults.md) and the [file-permission guide](../protection/file-access.md)

| Platform and entry | File operations in the December 3 records |
| --- | --- |
| [Windows](../reference/windows-verification-2026-12-03.md#file-checks-through-run-and-self-confine), personal CLI 0.11.84, `run` and `self-confine` | Both entries wrote `FINSHIELD107-ALLOWED` in the test workspace and read it back. The host found the same marker. Both could read the read-only file, but overwrite and delete failed. Reading the prepared denied file also failed. These results cover the prepared paths on this host. Protected Codex 0.152.0 failed authentication before tool execution |
| [macOS](../reference/macos-verification-2026-12-03.md#complete-agent-file-and-host-network-checks-through-run) 26.6.1 arm64, executable 0.11.48 from the v0.11.85 archive | Under `run` with explicit host networking and Seatbelt, Codex 0.152.0 read a reference file. Overwriting, deleting and reading an undeclared sensitive path failed. Host networking provided no content inspection |
| [Linux](../reference/linux-verification-2026-12-03.md#file-network-and-process-checks), same release and executable 0.11.48 | Under bubblewrap, overwriting and deleting a read-only file failed. An undeclared directory and a custom synthetic credential remained readable. This was privileged Docker linuxkit on emulated amd64, without Landlock or an authenticated Agent |

The Linux record also describes a separate native aarch64 Docker trial. The unix-workspace debug executable 0.9.105 with Landlock ABI 8 denied a read of a custom credential fixture outside the workspace. This was a different binary and environment, again without an authenticated Agent task. Use the record that matches your platform, version, entry and effective policy

<a id="inspection-starts-from-the-request-not-the-file"></a>

## What parts of a request can inspection see?

The [PII protocol](../development/pii-protocol.html) selects supported current user text, or trailing tool results and the immediately preceding assistant text and arguments. It does not scan the disk, all conversation history or every file. It does not decode or apply OCR to images and binary attachments

The [external regex sample](https://github.com/finogeeks/finsafe/blob/c3013b2/pii-plugins/examples/redactor/src/lib.rs) iterates the supplied segments whether their role is user or tool. Its code predicts that the callback would replace the synthetic number with `110XXX123X`. The external sample checks format without validating dates or checksums. The built-in detector has a separate implementation. Chat Completions supports rewriting tool-result fields. Complex Anthropic tool results and thinking fields lack the corresponding mappings. An effective rewrite requires a valid edit, rewrite permission and a policy that permits sending. Then check what the receiver obtained. [Inspector](../architecture/inspector.md)

The [Windows 0.11.87 demo](../reference/pii-delivery-2026-12-07.md#data-flow) sent program-supplied user messages to a local mock model. Warn reported original receipt. In D08 the native prompt displayed `智安演示`. After Allow once, the demo’s own `received` event reported receipt of the original in that held request. D03 and D09 returned `block` and `rejected` respectively, with no `received` event. Neither trial had an independent receiver record or an ordinary control at its exact receiver afterward. For both, delivery remains `indeterminate` and policy conformance `unresolved`

<a id="choose-controls-for-the-datas-whole-route"></a>

> **Limits**
>
> - The demo did not read a file, generate a tool result or inspect a real Agent’s HTTPS model traffic. For the hypothetical summary, grant read-only access to the input and use a separate writable report directory. Then select the destination policy and [receiving account permissions](website-restrictions-and-disclosure.md) for the sending path. [Choose file permissions by task](../protection/file-access.md#task-permissions)
> - After an outgoing rewrite, originals may remain in the source file, Agent state, output files or enabled Inspector retention. Check [local retention](../protection/records-retention.md) and [PII delivery](pii-detection-and-delivery.md) separately. The [evidence index](../reference/verification.md) lists platform observations
