# What does FinShield protect?

[中文](../../zh-CN/protection/README.md) · [Documentation](../README.md)

Start with your operating system, Agent form and FinShield integration. Find its default protection below, then follow the guide for the setting you want to change. Installation is covered by each [Agent integration guide](../agents/README.md).

> **Check your integration first.** The public DSH and OpenCode Windows plugins default to `network.mode: host`. A “protected” plugin status does not establish website restrictions, HTTPS content inspection or PII redaction. See [Network access, exfiltration and PII](network-pii.md) for their separate configuration requirements.

## Start with your product entry

| Integration | How this guide describes protection |
| --- | --- |
| DSH / OpenCode Desktop Windows integration plugins | Default file boundaries and system / desktop protection from the public bundled configurations; networking defaults to `host` |
| Windows FinShield configurations with content inspection and PII developer integration | Check the effective proxy, TLS, permitted destinations and detector settings; a developer example is not an integration-plugin default |
| WorkBuddy, Hermes, Codex, Claude and other entries | Check their own [compatibility scope](../agents/compatibility.md); do not apply DSH / OpenCode defaults to them |
| macOS personal CLI | Use the selected Seatbelt policy and [macOS installation entry](../getting-started/install.md#macos); current Agent examples need installed-version verification |
| Linux personal CLI | Check the selected policy and [Linux host prerequisites](../getting-started/install.md#linux); Windows plugin defaults do not apply |
| Managed / SaaS deployment, on any platform | Confirm the delivered entry, policy ownership and recording scope through [enterprise solutions](../enterprise/README.md); personal defaults do not establish tenant isolation or service behavior |

## Compare protection by platform

Windows defaults below refer only to **DSH and OpenCode 0.11.85 bundled configurations**, reviewed on 2026-12-03. macOS and Linux cells describe the documented CLI mechanisms; this review establishes neither a shared default policy nor fresh installed-Agent acceptance on those platforms. **Unverified** means a check is missing, not that a feature is known to be unsupported. Each row links to its detailed guide.

| What you want to control | Windows | macOS | Linux |
| --- | --- | --- | --- |
| [File access](defaults.md) | Writable baseline; listed paths denied/read-only. Changes need a supported [configuration entry](configuration.md). | Selected Seatbelt path policy; common defaults unverified. [Conditions](../overview/linux-macos.md). | Selected filesystem/Landlock policy; common defaults unverified. [Host conditions](../overview/linux-macos.md). |
| [Network egress and PII](network-pii.md) | Host network by default. Proxy/TLS/PII require separate supported configuration and request-path checks. | Controlled egress is optional; per-Agent defaults and request coverage unverified here. | Controlled egress is optional; per-Agent defaults and request coverage unverified here. |
| [Credential files](defaults.md) | Listed directories denied by default; custom locations need rules. | Actual paths depend on selected policy; credential injection unverified for this entry. | Actual paths depend on selected policy; credential injection unverified for this entry. |
| [Processes and tools](../agents/compatibility.md) | Protected Host and controlled tools; Desktop Main and independent services excluded. | Program launched through Seatbelt; independent services need separate checks. | Launched program's namespaces and applicable syscall rules; independent services need separate checks. |
| [Desktop and devices](windows-security.md) | AppContainer and effective Job/UI settings; same-desktop capture limits remain. | Windows Job/UI unsupported; equivalent desktop/device coverage unverified. | Windows Job/UI unsupported; equivalent desktop/device coverage unverified. |
| [Records](../architecture/inspector.md) | Inspector path and retention settings required; protected status alone establishes no content recording. | Entry/source-dependent; complete conversation recording and equivalent Windows UI unverified. | Entry/source-dependent; complete conversation recording and equivalent Windows UI unverified. |
| [Resource limits](configuration.md#resource-fields) | Timeout, memory and process fields default to `max`; CPU enforcement needs verification. | Documented short-task limits; defaults unverified. Linux cgroup quotas do not apply. | Documented cgroup v2 quotas and task limits; host delegation required, defaults unverified. |
| [Stopping and cleanup](../getting-started/install.md) | Follow integration procedures; no file undo or third-party credential revocation. | End tasks before package removal; retained files and credentials need separate handling. | End tasks before package removal; retained files and credentials need separate handling. |

### What the evidence establishes

Check Windows defaults against the versioned [DSH configuration](https://github.com/finogeeks/finsafe/blob/febda2c1fec68bee6405d1363c83a6df6578c4c5/integrations/dsh/windows/policy/candidate.yaml) and [OpenCode configuration](https://github.com/finogeeks/finsafe/blob/febda2c1fec68bee6405d1363c83a6df6578c4c5/integrations/opencode/windows/policy/candidate.yaml). These are configuration sources, not a new installed-Agent test. The [platform overview](../overview/linux-macos.md) explains macOS and Linux mechanisms; the [compatibility matrix](../agents/compatibility.md) identifies entries and recorded versions.

A field or implementation explains how a feature works. A release and supported entry establish how users obtain it. A test establishes what happened with named versions, settings and operations. Check all three before treating a capability as verified in your environment. Existing [evaluation records](../agents/compatibility.md#evidence-and-updates) retain their original scope and test dates.

## What Windows plugin defaults provide

These DSH / OpenCode Windows examples require a protected launch and the matching effective configuration and authorization. They do not describe other integrations' defaults.

| Concern | Protection | Boundary to understand |
| --- | --- | --- |
| Reading SSH, cloud-service or browser data | The bundled configurations explicitly deny listed sensitive directories, including `.ssh`, `.aws` and Chrome / Edge user profiles | Coverage is by path; custom locations and unlisted files do not automatically receive the same protection |
| Overwriting or deleting important files | `deny` rejects access; `read_only` permits reads and restricts writes | Writable directories can still be changed or deleted; protection does not supply backups or undo |
| Recording or desktop interference | AppContainer and effective Job/UI limits constrain device and desktop operations | Does not block every capture method; see [Windows system and desktop protection](windows-security.md) for same-desktop screen-read limits |
| Terminating other processes or changing system settings | Windows permission boundaries constrain the protected process | A successful evaluation scenario is not a guarantee for every system operation |
| Visiting websites or sending text to a model | Default integration plugins retain host networking | Their default configuration enables neither a FinShield website blacklist nor PII inspection |

See [Plugin defaults](defaults.md) for directory coverage, compatibility exceptions and allowed operations. The [mechanisms and evaluation archive](../reference/whitepaper.md) records public evaluation versions and conditions; scenario counts do not establish PII detection accuracy.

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

A field in a file, an editable control, and an effective setting are different facts. Configuration entry points that are not available are not presented as current user features.

## Verify your protection

Scope: user verification of current protection. Input: the current Agent, version and test configuration. Output: actual allowed and denied results, preserving original errors. This flow does not change product authorization.

```mermaid
flowchart TD
    A[Identify Agent and integration] --> B[Check actual protection and effective configuration]
    B --> C[Test allowed and denied operations with owned fixtures]
    C --> D[Check actual file results and forwarded content]
    D --> E[Record versions, configuration and results]
```

Save tasks first. Use owned test directories for writable, read-only and denied targets. Use synthetic text and an owned receiver for network and PII checks; do not test with real credentials or customer data. Editor text, a model's verbal refusal, or success in a standalone developer tool cannot replace actual file results or forwarded payloads. Follow the [protection self-check](verify.md) for fixture preparation, separate platform entries, actual-result checks and cleanup. The [evidence index](../reference/verification.md) lists dated results, limits and pending runs.
