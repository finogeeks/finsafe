---
pageType: capability
---

<a id="choose-finshield-integration-and-controls-on-windows"></a>
<a id="finshield-on-windows"></a>
<span id="finshield-windows-product-introduction"></span>

<a id="windows-integration-and-controls"></a>

# Windows AI agent sandbox: FinShield execution and controls

[中文](../../zh-CN/overview/windows.md)

FinShield provides a Windows AI agent sandbox for supported local execution processes using AppContainer. Choose the Agent’s actual execution Host or CLI entry, then check its effective file, desktop and network permissions. Applications and services launched separately retain their own controls.

The plugin defaults below apply to the bundled DSH and OpenCode Windows x64 configurations in 0.11.85.

<a id="choose-an-application-entry-point"></a>
<a id="choose-a-windows-entry"></a>

## Which process runs the task?

| Entry point | Where commands run |
| --- | --- |
| DSH and OpenCode Desktop | The Windows x64 plugins protect the execution Host. An ordinary Main process runs the desktop window. |
| WorkBuddy and Hermes Desktop | Start from the FinShield desktop entry. Hermes connects to its protected Host through native configuration. Its interface stays outside the sandbox. |
| Codex CLI and Claude Code CLI | The Codex TUI connects to a protected app-server. Claude CLI starts through `self-confine`. |
| Kilo CLI | The plugin connects the local interactive TUI, prepares native components and switches to a protected terminal. See the [Kilo guide](../agents/kilo.md). |
| Your own command or application | Launch the command through the CLI with a prepared configuration. To integrate an application through the SDK, match the versions and adapt the application. |
| Managed service or SaaS | Confirm who manages policy, which interface they use and what gets recorded. Personal settings cannot tell you how tenants are isolated or which managed defaults apply. See [enterprise solutions](../enterprise/README.md). |

Protecting the Host leaves ordinary terminals, updaters and existing external services outside its sandbox. Find your version and entry in the [compatibility matrix](../agents/compatibility.md), then follow the [Windows installation guide](../getting-started/install.md#windows).

<a id="what-the-plugin-defaults-do"></a>

## File, desktop and resource controls {#security}

| Operation | What determines the result |
| --- | --- |
| Read, write or delete a file | Effective path rules allow reads, allow writes or deny access. DSH and OpenCode allow broad read/write access and deny selected sensitive paths. Some locations outside the workspace remain writable. Back up important files. |
| Read the clipboard, write to it or operate a window | Job UI restricts groups of desktop operations. Allowing clipboard reads leaves the write restriction and file permissions unchanged. |
| Access a process, registry key or system object | Windows checks the AppContainer identity, the target object's access control list (ACL) and the requested rights. Job UI governs specific interactions. |
| Limit runtime, memory, process count or CPU | Both plugins default the first three to `max`. For finite quotas, check the workload with your version and execution mode. In particular, a CPU field by itself tells you nothing about actual throttling. |

For example, the current Job UI mask does not block same-desktop screen reads through `GetDC(NULL)`. For other operations, see [Windows system and desktop protection](../protection/windows-security.md). For each entry's settings, see [plugin defaults](../protection/defaults.md), [configuration](../protection/configuration.md) and [resource limits](../protection/resource-limits.md).

## Can text from a file reach a model? {#data-value}

Both plugins default to `network.mode: host` with no destination allowlist, HTTPS content inspection or PII redaction. A read-only rule lets the Agent read the file. If the network permits, the text can still reach a model.

A supported inspection entry needs a request routed through its configured proxy, a parseable body and, for HTTPS, TLS inspection and certificate trust. On a finding, `warning` permits transmission, `block` stops it and `approval_required` waits for a decision on that request. An external detector can return replacement text when rewriting is allowed. A separate setting controls original-text retention. See [network access and PII](../protection/network-pii.md).

<a id="check-the-result"></a>

## Check files and connections after installation {#enterprise-benefits}

After installation and authorization, confirm that the Host or CLI process executing the command is protected. With disposable files, try a write in an allowed directory, a read and write in a read-only directory, and access to a denied directory. If the task needs clipboard or network restrictions, test the relevant operations and destinations separately. See [protection verification](../protection/verify.md) and the [application integration guide](../development/integration-guide.md).

<a id="records-and-stopping"></a>

## Finding records and stopping a task

To find out whether text was recorded, check the entry point, enabled sources and retention settings. [Inspector](../architecture/inspector.md) handles only requests routed to it. For an enterprise deployment, confirm the agreed management and retention scope.

Follow the integration's stop, disable or uninstall procedure. After stopping a task, restore changed files from a backup if necessary and revoke third-party credentials separately. See [installation and cleanup](../getting-started/install.md).

> **Limits**
>
> Windows file-denial logs cover integrated events that can be attributed to a process. If a Job UI or registry denial has no log entry, keep the operation's return value. See the [platform records](../reference/platform-records.md) and [evidence index](../agents/compatibility.md#evidence-and-updates) for the configurations and versions tested.

## Further reading

The [Windows diagrams](windows.html) show the processes and system components. The [network diagram](windows.html#data) shows where requests enter inspection.
