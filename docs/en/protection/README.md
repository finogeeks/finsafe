# What does FinShield protect?

[中文](../../zh-CN/protection/README.md) · [Documentation](../README.md)

FinShield limits which files a protected process can read or change, and which system, desktop and network operations it can perform. Configurations that support content inspection can also detect or process sensitive text sent to a model. It does not automatically protect every program on the computer or provide file backups or undo.

Use the table below to find the control you need. For an existing Agent, then check the [compatibility matrix](../agents/compatibility.md) for its platform, version and integration route.

## Product capabilities

| What you want to control | Capability guide | Conditions to check |
| --- | --- | --- |
| File reads and changes | [Configuration](configuration.md#file-permission-fields) | Effective path rules, preparation and platform enforcement |
| System and desktop operations | [Windows system and desktop protection](windows-security.md) | Windows version, execution mode and effective Job/UI permissions |
| Destinations and sensitive outgoing content | [Network access, exfiltration and PII](network-pii.md) | Network mode, supported protocol, TLS trust and actual inspection path |
| Runtime, memory, process count and CPU | [Resource fields and platform tests](configuration.md#resource-fields) | Platform, product version, execution mode and host prerequisites |

## Integration defaults

The DSH and OpenCode Windows plugins bundle file rules and default to `network.mode: host`, retaining host networking. A protected plugin status therefore does not mean that FinShield website restrictions, HTTPS inspection or PII redaction are enabled by default. These defaults describe the two integrations, not the full set of FinShield capabilities.

For other applications, follow the [Agent integration guide](../agents/README.md) to establish execution-process and request coverage. For platform conditions, see [Windows](../overview/windows.md) and [Linux/macOS](../overview/linux-macos.md). Windows plugin configuration and desktop results do not transfer directly to macOS or Linux.

## What Windows plugin defaults provide

The table applies to DSH / OpenCode Windows plugins prepared and launched through their protected entry as documented. See [Plugin defaults](defaults.md) for the bundled versions and complete directory list.

| Concern | Protection | Boundary to understand |
| --- | --- | --- |
| Reading SSH, cloud-service or browser data | The bundled configurations explicitly deny listed sensitive directories, including `.ssh`, `.aws` and Chrome / Edge user profiles | Coverage is by path; custom locations and unlisted files do not automatically receive the same protection |
| Overwriting or deleting important files | `deny` rejects access; `read_only` permits reads and restricts writes | Writable directories can still be changed or deleted; protection does not supply backups or undo |
| Recording or desktop interference | AppContainer and effective Job/UI limits constrain device and desktop operations | Does not block every capture method; see [Windows system and desktop protection](windows-security.md) for same-desktop screen-read limits |
| Terminating other processes or changing system settings | Windows permission boundaries constrain the protected process | A successful evaluation scenario is not a guarantee for every system operation |
| Visiting websites or sending text to a model | Default integration plugins retain host networking | Their default configuration enables neither a FinShield website blacklist nor PII inspection |

The [mechanisms and evaluation archive](../reference/whitepaper.md) records conditions and results for tested scenarios. Scenario pass counts do not establish PII detection accuracy.

## Three common questions

**After installation, is only the workspace writable?**

The public plugin configurations set `filesystem_coverage.root` to `read_write`, then declare deny and read-only rules. They do not deny all files outside the workspace by default. Neither configuration has a universal filename-deny rule for `.env`. Check the actual paths and effective rules for important data; see [Default scope](defaults.md).

**Which websites are blocked?**

Neither plugin default supplies a FinShield destination allowlist or website-category filter. Host firewalls, enterprise networks and destination services can still reject requests. Destination restrictions require an integration that supports them and a configured permitted-target set; a “protected” status alone does not establish coverage. See [Website access rules](network-pii.md#which-websites-are-blocked).

**If an ID number is detected, is sending always stopped?**

Content inspection must first cover the actual request. After a finding, `warning` permits sending, `block` stops sending, and `approval_required` waits for approval. Redaction also needs valid replacement text and permission to rewrite. See [Finding actions](network-pii.md#what-happens-after-a-pii-finding).

## How configuration changes behavior

- [Plugin defaults](defaults.md): directories, writable scope and protected processes.
- [Configuration explained](configuration.md): path permissions, network, PII and resource fields, with the currently documented configuration entry points.
- [Windows system and desktop protection](windows-security.md): Job/UI groups, low-level APIs, process and registry access, compatibility tradeoffs and verification limits.
- [Network access, exfiltration and PII](network-pii.md): permitted destinations, inspection, warnings, blocking, approval and redaction.

## Verify your protection

Start with a file test: create and read a file in an authorized test directory, then check that changing a read-only fixture you own is denied. Inspect the actual file contents and tool result, rather than the model's claim of success or refusal. The [protection self-check](verify.md) explains prerequisites, allowed and denied operations, and result interpretation. If your entry has no way to set up a read-only test directory, record that check as incomplete.

You can test product controls with a protected program without a model account. To confirm that an Agent uses those controls, repeat the operations through its tools. For network and PII checks, inspect the synthetic text actually received by a destination you control. See the [evidence index](../reference/verification.md) for recorded version-specific results.
