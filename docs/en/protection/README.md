---
pageType: capability
---

<a id="what-finshield-protects"></a>

# AI agent sandbox controls: what FinShield protects

[中文](../../zh-CN/protection/README.md)

FinShield applies AI agent sandbox controls to supported local execution processes. File, desktop, network and resource controls depend on the platform, launch entry and effective policy; the tables below distinguish available controls from plugin defaults.

Applications outside that entry need their own controls. FinShield does not back up files or undo changes.

## Four kinds of risk

| Your concern | What FinShield does | Check first | Details |
| --- | --- | --- | --- |
| Files are read, changed or deleted | Path rules limit reads, changes and deletes | Effective path rules, preparation state, the result on your platform | [File access](file-access.md) |
| System settings are changed, other processes are stopped, the desktop is recorded or disturbed | Limits the system and desktop operations of the protected process | Windows only. Windows version, execution mode, effective Job/UI permissions | [Windows protection](windows-security.md) |
| Unwanted websites are reached, or sensitive text is sent out | Limits destinations and inspects sensitive text that goes out | Network mode, a supported protocol, TLS trust, the real inspection path | [Network and PII](network-pii.md) |
| A task runs too long, or uses all the memory, processes or CPU | Limits run time, memory, process count and CPU | Platform, product version, execution mode, host prerequisites | [Resource limits](resource-limits.md) |

These four are controls of the product. Whether an Agent task reaches the protected process or the inspection path depends on the integration. Check it separately

## What is protected by default

Each route has its own defaults

The public DSH and OpenCode Windows plugins use `network.mode: host`. "Protected" on the screen means only that the process is protected. Website limits, HTTPS inspection and PII redaction are off until you configure them

With these two plugins, started from a protected entry, you get these defaults. The full list is in [Plugin defaults](defaults.md)

| Concern | Default protection | Where the boundary is |
| --- | --- | --- |
| SSH, cloud-service or browser data is read | The bundled configuration denies the listed sensitive directories, such as `.ssh`, `.aws`, and the Chrome and Edge profiles | Only the listed paths. A file in another location is not protected in the same way |
| Important files are overwritten or deleted | `deny` rejects access. `read_only` permits reads and stops writes | Files in a writable directory can still be changed or deleted. No backup, no undo |
| The desktop is recorded or disturbed | AppContainer and the effective Job/UI limits control devices and desktop operations | Not every capture method is stopped. For same-desktop screen reads, see [Windows protection](windows-security.md) |
| Other processes are stopped, or system settings are changed | Windows permission boundaries constrain the protected process | One passed evaluation covers that one operation. Check other system operations separately |
| Websites are visited, or text is sent to a model | The default is the host network | No FinShield website blacklist, and no PII inspection from this configuration |

For the test conditions and results of these scenarios, see the [mechanisms and evaluation archive](https://github.com/finogeeks/finsafe/blob/f7f9c4194cf0188d8b9e9990551a04f124a62ee1/docs/en/reference/whitepaper.md). The number of passed scenarios is not a PII detection rate

Defaults of the other routes

| Route | Where to find the defaults |
| --- | --- |
| Windows configurations with content inspection, and the PII developer integration | Check the proxy, TLS, permitted destinations and detector in the effective configuration. A developer example is not a plugin default |
| WorkBuddy, Hermes, Codex, Claude and other entries | See the [compatibility scope](../agents/compatibility.md) of each one first. Do not copy the DSH or OpenCode defaults |
| macOS personal CLI | Use the Seatbelt policy that you select: [macOS installation](../getting-started/install.md#macos). Results for `run`, `self-confine`, `visual-sandbox` and a full Codex task on the host network: [macOS record](../reference/macos-verification-2026-12-03.md) |
| Linux personal CLI | Check your policy and the [Linux host prerequisites](../getting-started/install.md#linux). The helper and the shim must come from the same archive as `run`. On public linux-x64, the Agent task with a model was not completed: [Linux record](../reference/linux-verification-2026-12-03.md) |
| Managed and SaaS deployments, on any platform | Confirm the delivered entry, policy management and record scope in [enterprise solutions](../enterprise/README.md). Personal defaults do not describe tenant isolation or service behavior |

## Three common questions

**After I install the plugin, is only the workspace writable?**

No. The public plugins set `filesystem_coverage.root` to `read_write`, then list deny and read-only rules. Files outside the workspace are not denied by default. These two defaults also have no general rule that denies `.env` by file name. For important data, check the real paths and the effective rules in [Plugin defaults](defaults.md)

**Which websites are blocked?**

The defaults of these two plugins have no FinShield destination allowlist and no block by website category. A host firewall, an enterprise network or the website can still reject a request. To limit destinations, use a route that supports this function and set the permitted destinations. See [Website access rules](network-pii.md#which-websites-are-blocked)

**If an ID number is detected, is the send always stopped?**

Not always. Content inspection must be on, and this request must go through it. After a finding, `warning` still sends, `block` stops the send, and `approval_required` waits for approval. Redaction also needs valid replacement text and permission to rewrite. See [What happens after a finding](network-pii.md#what-happens-after-a-pii-finding)

## Check it yourself

```mermaid
flowchart TD
    A[Identify capability and execution mode] --> B[Check actual protection and effective configuration]
    B --> C[Test allowed and denied operations with owned fixtures]
    C --> D[Check actual file results and forwarded content]
    D --> E[Record versions, configuration and results]
```

- Start with one file test. In an authorized test directory, create and read a file. Then try to change a read-only sample that you own
- Look at the real file content and the tool result. What the model says ("done" or "denied") is not the result
- If the entry cannot set a read-only test directory, record this check as not complete
- A small protected program or a synthetic load can test a product control, with no model account and no Agent sign-in. To include an Agent, do the steps again through its tools
- For network and PII, look at the synthetic text that your own receiver got

Steps: [protection self-check](verify.md). Test records by version: [evidence index](../reference/verification.md)

## Where each setting is described

For the four kinds of risk, use the links in the first table. The other pages:

- [Plugin defaults](defaults.md): default directories, writable scope, protected processes
- [Configuration and activation](configuration.md): path, network, PII and resource fields, and which entries are public
- [Records and diagnostics](records.md): record entries, denial evidence, retention, sanitized support material
- [Sessions, stopping and cleanup](lifecycle.md): exit, files that stay, parallel boundaries, authorization and removal

A plugin screen without a switch for a control does not mean that the product lacks it. Look at the other supported configuration entries, the version and the execution mode

To select the protection for a task, use this sequence

1. Use the [task-based selection guide](../overview/selection-guide.md)
2. Follow the [execution boundary and data flow](../architecture/README.md#execution-boundaries) to confirm the scope
3. Check the [defaults](defaults.md) of this route, then follow the [configuration activation flow](configuration.md)

Whether a field can be set, what the bundled default is, and what a test showed are three different questions

## Records by platform

<a id="compare-protection-by-platform"></a>

[Records by platform](../reference/platform-records.md) lists, by date and version, the DSH and OpenCode 0.11.85 bundled defaults on Windows, and the personal CLI test results on macOS and Linux

> **Limits**
>
> - A check that passes with a small program proves the product control. It does not prove that an Agent task goes through it
> - End the tasks before you delete the package. File changes and third-party credentials are not undone. See [Sessions, stopping and cleanup](lifecycle.md)
> - Dated defaults and test results apply only to the listed version and entry
