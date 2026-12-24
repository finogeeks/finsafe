---
pageType: article
---

<a id="what-do-you-approve-when-you-approve-a-script"></a>

<a id="what-a-script-approval-covers"></a>

# AI Agent script approvals: what Allow once authorizes

[中文](../../zh-CN/blog/script-approval.md)

An AI Agent tool approval permits the action shown under that Agent's rules. Windows or FinShield preparation grants resource permissions for a selected installation, while Inspector's Allow once decides whether to send one pending request on a supported inspection path. Before approving a script, check its contents, executor, files and service account: changing any of them can change the operation's effects.

<p class="blog-meta">Public-source analysis and existing records · 2026-12-07 · No new product trials</p>

For [Codex CLI](../agents/codex.md) or [Claude Code CLI](../agents/claude.md), follow the Personal Edition guide for that Windows entry and retain the Agent approvals it specifies. For [DSH](/en/agents/dsh.html) or [OpenCode](/en/agents/opencode.html), first choose the plugin or Personal Edition. Then use [verification](../protection/verify.md) to compare the actual executor, permitted file operations and any receiving-side effect.

<a id="four-decisions-can-surround-one-script"></a>

## Who makes each decision?

| Who or what asks | What the decision covers |
| --- | --- |
| Business owner | Specifies who may work with which data, which service actions they may take and when authorization ends. Check OS permissions and the actual service token scope separately. |
| Windows or FinShield preparation | Prepares resource permissions for the selected installation and security domain. Windows may ask for administrator consent. Future scripts, uploads and transactions still follow their own approval rules. |
| Agent tool confirmation | Approves the tool action in the prompt under the rules of that Agent and version. Check which Host runs the tool and which dependencies the script calls. |
| Request content approval | Decides whether to send one held request on an inspection path that supports `approval_required`. File permissions, subsequent requests and the receiving service account each have their own rules. |

The public `0.11.87` DSH and OpenCode plugins on Windows require preparation and a protected Host launch. Their bundled `network.mode: host` does not activate content approval. Inspector requires separate configuration. The macOS and Linux personal CLIs select their policies at launch. For managed or SaaS deployments, check the approval interface in that delivery. [Change and apply settings](../protection/configuration.md) · [What each confirmation approves](../protection/configuration-fields.md#what-each-confirmation-approves) · [Plugin default protection](../protection/defaults.md)

<a id="connect-the-visible-request-to-the-operation"></a>

## Match the prompt to the reporting script

**Hypothetical example.** An Agent asks to run `make-report`. The business owner approved reading synthetic data from `input-synthetic.csv`, writing the report to `out/report.txt` and exiting. If the script also overwrites an existing report, uploads the input to `reports.example.invalid` or asks an external MCP service to publish the report, review those actions separately.

Three questions help a reviewer define the operation. The fields that FinShield actually displays and binds depend on the entry.

- **What will run?** Check the script revision or contents, interpreter, working directory and relevant environment variables. A script may read mutable files, resolve commands from `PATH`, download code or start children.
- **What can change?** Identify inputs, outputs and files the script may overwrite. For uploads, also check the request method, destination and body.
- **Who executes it?** Identify the actual Host and service account. Review a change of scope yourself. Automatic invalidation of the old approval remains an open question.

```mermaid
flowchart TD
    B[Business owner permits defined work] --> R[Visible tool request]
    R --> A[Agent confirmation under its own rules]
    A --> H[Actual execution Host and selected policy]
    H --> L[Local reads writes and child processes]
    H --> E[External MCP or service with its own identity]
    H -. covered request only .-> I[Inspector content decision]
    I --> S[Receiving service authorization and effects]
    E --> S
```

The diagram shows roles that can participate. The entry determines the sequence of prompts. A new chat may reuse an existing Host. If that Host starts a child, check the child’s policy separately. An external service uses its own permissions. Withdrawing a local approval cannot directly undo a file write or recall a job already accepted by a remote service. [Execution boundaries](../architecture/README.md#execution-boundaries) · [Stop, update and uninstall](../protection/lifecycle.md) · [End a task and check its child processes](../protection/lifecycle-stop.md)

<a id="what-allow-once-actually-showed"></a>

## Which request did Allow once release?

D08 ran on Windows 11 Pro x64 with installed FinShield `0.11.87`, `finsafe demo inspector`, built-in PII detection and a loopback mock model. The demo used no Agent or external model and left the installed policy unchanged. The record includes no byte comparison of the executable with a copy extracted from the release installer. [December 7 approval record](../reference/pii-delivery-2026-12-07.md#trials)

The D08 prompt showed the application `智安演示`, destination `127.0.0.1:55405`, an identity-document category, one-send scope and a countdown. While the request was pending, the demo reported no receipt. After the user selected **Allow once**, the demo reported receiving the original, unredacted synthetic text and returned `allowed`.

| Question | What the record shows |
| --- | --- |
| Did approval bind all parameters? | The capture did not show the full message, body or model. The ledger lists the parameters. The trial did not substitute parameters, check cryptographic binding or replay a request. A fresh D09 prompt was consistent with a one-request decision. |
| What reached the receiver after a block or cancellation? | D03 returned `block` and D09 returned `rejected`. Both lacked an independent receiver record and a normal control request afterward. Delivery is `indeterminate` and conformance is `unresolved`. |
| What happens on timeout, window closure or revocation? | The capture showed the countdown. The trials did not cover a full timeout, closing the window, an explicit Deny action, revoking a pending decision or revoking after sending. |

The PII detector returns findings or edits. It cannot make approval decisions or change destinations or headers. To determine what a request delivered, check the receiving side. [PII plugin contract](https://github.com/finogeeks/finsafe/blob/75667ff/pii-plugins/docs/integration.md) · [PII detection and delivery](pii-detection-and-delivery.md)

<a id="keep-authorization-and-its-evidence-together"></a>

## Connect the decision to one execution

Keep the visible request, approved operation, identity, duration, policy and actual result together. Identify any missing parameters, executor or final effect. Name an owner for the external service permissions and their revocation. [Authorization record](../enterprise/governance.md#authorization-record) · [Check that protection works](../protection/verify.md)

Microsoft’s enterprise deployment guidance recommends inventorying identities, credentials, tools and destinations, then checking what happens after deployment. It describes an external deployment method. FinShield’s activation records also lack a trial of immediate process or connection revocation. To identify which account the script can use and which destinations remain available at the next stage, see the two related articles. [Microsoft deployment guidance](https://blogs.windows.com/windowsdeveloper/2026/11/17/enterprise-deployment-of-governed-agents-on-windows/) · [Activation evidence](../reference/execution-boundaries-2026-12-07.md#activation-evidence) · [Where Agent credentials live](agent-credential-custody.md) · [Network permissions by task stage](task-stage-network-permissions.md)
