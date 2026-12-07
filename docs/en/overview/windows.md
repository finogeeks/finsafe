# Choose FinShield integration and controls on Windows

<a id="finshield-on-windows"></a>

<span id="finshield-windows-product-introduction"></span>

[中文](../../zh-CN/overview/windows.md) · [Product overview](README.md)

FinShield on Windows uses AppContainer and related system access rules to constrain execution processes. First distinguish the desktop UI from the process that runs commands and tools, then check the file, desktop and network settings applied by your integration.

<a id="choose-a-windows-entry"></a>

## Choose an application entry point

| Application form | Entry point and scope |
| --- | --- |
| DSH and OpenCode Desktop | Released Windows x64 plugins; the execution Host is protected and the desktop Main remains an ordinary process |
| WorkBuddy and Hermes Desktop | FinShield desktop routes; Hermes connects to a protected Host through native configuration, while its UI remains outside isolation |
| Codex CLI and Claude Code CLI | Their respective CLI guides; Codex TUI connects to a protected app-server, while Claude CLI starts through self-confine |
| Kilo CLI | Test plugin for the local interactive TUI; session recovery and exit acceptance remain incomplete |
| Your own command or application | CLI with a prepared configuration, or SDK integration requiring matching versions and application adaptation |
| Managed / SaaS deployment | Confirm the delivered interface, policy ownership and recording scope through [enterprise solutions](../enterprise/README.md); personal settings do not establish tenant isolation or managed defaults. |

See the [compatibility matrix](../agents/compatibility.md) for versions and delivery status, then start with [Windows installation](../getting-started/install.md#windows). An ordinary terminal, updater or existing external service does not automatically enter the same protection scope as the execution Host.

The DSH/OpenCode defaults described here refer to the 0.11.85 bundled configurations reviewed on 2026-12-03. Other entries need their own effective configuration. See the [dated platform comparison](../protection/README.md#compare-protection-by-platform), [resource limits](../protection/resource-limits.md) and [evidence links](../agents/compatibility.md#evidence-and-updates).

<a id="what-the-plugin-defaults-do"></a>

## File, desktop and resource controls {#security}

| Target | What the control does | Key condition |
| --- | --- | --- |
| Files and directories | Allows reads, reads/writes or denies access according to effective path rules | DSH/OpenCode plugins use a broad read/write baseline with selected sensitive paths denied; they do not deny every path outside a workspace |
| Windows and clipboard | Job/UI restrictions constrain the corresponding desktop interactions | Clipboard reads and writes are separate restrictions; allowing one group does not change other file or system permissions |
| Processes, registry and system objects | AppContainer identity, object ACLs and applicable system rules restrict access | Results depend on the target object and requested access; Job/UI does not intercept every low-level API |
| Runtime, memory, process count and CPU | Configuration fields specify resource requirements | The first three published plugin values are `max`; a CPU field does not prove enforcement. Verify finite quotas for the version and execution mode |

Writable files can still be overwritten or deleted; FinShield does not replace backups. AppContainer or Job/UI status alone also cannot establish screen-capture protection: the current Job/UI mask does not prevent same-desktop screen reads through `GetDC(NULL)`. See [Windows system and desktop protection](../protection/windows-security.md) for operations and exceptions, and [protection defaults](../protection/defaults.md) and [configuration](../protection/configuration.md) for default rules and resource evidence.

## Configure network inspection and records separately {#data-value}

DSH/OpenCode plugins default to `network.mode: host`, without a destination allowlist, HTTPS inspection or PII redaction. Read-only files can still be read; if network access permits it, their text can still be sent to a model.

With a supported inspection configuration, requests must pass through the configured proxy and content-inspection path, and their content must be parseable. HTTPS requests also require TLS inspection and certificate trust. On a PII finding, `warning` permits transmission, `block` stops it, and `approval_required` waits for approval. An external detector can return redacted text when rewriting is allowed; a separate setting controls original-text retention. See [network access and PII](../protection/network-pii.md) for setup and failure handling.

Content records and system-denial logs cover different events. Windows file-denial logs cover integrated events and attributable processes; this does not promise a log for every Job/UI, registry or other denied operation. Keep operation results alongside available records during verification. No log does not establish that no attempt occurred.

<a id="check-the-result"></a>

## Verify installation with actual operations {#enterprise-benefits}

After installation and authorization, confirm that the execution Host or CLI process is protected. Use your own fixtures to test allowed, read-only and denied directories. Test clipboard or network restrictions separately when needed. Follow [protection verification](../protection/verify.md), or the [application integration guide](../development/integration-guide.md) for your own command.

## Records and stopping

A protected status identifies an execution boundary; it does not establish that conversations or every tool action are recorded. [Inspector](../architecture/inspector.md) describes supported request recording and its conditions. Verify the entry, enabled sources and retention settings before relying on a record. Enterprise retention and management belong to the agreed delivery scope.

Use the integration's supported stop, disable and uninstall operations. Stopping execution does not restore changed files or revoke third-party credentials. See [installation and cleanup](../getting-started/install.md).


## Further reading

- [Windows illustrated overview](windows.html): platform components and relationships.
- [Network inspection diagrams](windows.html#data): inspection paths; use the guides above for effective defaults and setup steps.
- [Enterprise guide](../enterprise/README.md): establish organization, pilot and delivery requirements.
