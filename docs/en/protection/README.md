# What does FinShield protect?

[中文](../../zh-CN/protection/README.md) · [Documentation](../README.md)

FinShield provides file-access, system, network/content-inspection and resource controls for protected execution. Availability depends on the operating system, product version, execution mode and host prerequisites. This guide explains those capabilities; [Agent compatibility](../agents/compatibility.md) explains which applications can connect to them and which processes or requests an integration covers.

## Connect the task to its effective controls

Start with the [task-based selection guide](../overview/README.md#choose-controls), then trace the [execution boundary and data flow](../architecture/README.md#execution-boundaries). For each required control, use the capability guide below to identify its setting and prerequisites, check the selected entry's [defaults](defaults.md), and follow [configuration activation](configuration.md). A configurable field, a bundled default and an observed result answer different questions.

Use the dated platform table on this page to locate evidence, including unverified combinations. Windows plugin host networking does not establish inspection; macOS local detector results do not establish model-request coverage; Linux Docker results do not establish native-server or complete-Agent acceptance. The [evidence index](../reference/verification.md) owns those limits. No new product trial is claimed by this connected guide.

## Product capabilities

| What you want to control | Capability guide | Conditions to check |
| --- | --- | --- |
| File reads and changes | [File access](file-access.md) | Effective path rules, preparation and platform enforcement |
| System and desktop operations | [Windows system and desktop protection](windows-security.md) | Windows version, execution mode and effective Job/UI permissions |
| Destinations and sensitive outgoing content | [Network access, exfiltration and PII](network-pii.md) | Network mode, supported protocol, TLS trust and actual inspection path |
| Runtime, memory, process count and CPU | [Resource fields](resource-limits.md) | Platform, product version, execution mode and host prerequisites; these are FinSAFE controls |

Test a product capability with a small program or synthetic workload in the selected protected execution mode. Agent login or a model-driven task is not required for that test. Separately, an integration test checks that the Agent's work actually reaches the protected processes or inspection path.

## Integration defaults

An integration selects configuration and a launch route. Its defaults describe that integration, rather than every capability of FinSAFE. The public DSH and OpenCode Windows plugins use `network.mode: host` by default; a protected status does not establish website restrictions, HTTPS inspection or PII redaction. Their bundled file rules are described below and in [Plugin defaults](defaults.md).

| Integration | How this guide describes protection |
| --- | --- |
| DSH / OpenCode Desktop Windows integration plugins | Default file boundaries and system / desktop protection from the public bundled configurations; networking defaults to `host` |
| Windows FinShield configurations with content inspection and PII developer integration | Check the effective proxy, TLS, permitted destinations and detector settings; a developer example is not an integration-plugin default |
| WorkBuddy, Hermes, Codex, Claude and other entries | Check their own [compatibility scope](../agents/compatibility.md); do not apply DSH / OpenCode defaults to them |
| macOS personal CLI | Use the selected Seatbelt policy and [macOS installation entry](../getting-started/install.md#macos). Personal CLI `run` / `self-confine` / `visual-sandbox` were measured on 2026-12-03. Codex complete-Agent through host-network `run` is in the [macOS record](../reference/macos-verification-2026-12-03.md) |
| Linux personal CLI | Check the selected policy and [Linux host prerequisites](../getting-started/install.md#linux). Personal CLI `run` was measured on 2026-12-03 in Docker; keep helper/shim from the same archive. Public linux-x64 Agent LLM was not completed. Limits: [Linux record](../reference/linux-verification-2026-12-03.md) |
| Managed / SaaS deployment, on any platform | Confirm the delivered entry, policy ownership and recording scope through [enterprise solutions](../enterprise/README.md); personal defaults do not establish tenant isolation or service behavior |

## Recorded configurations and results by platform {#compare-protection-by-platform}

The following snapshots preserve integration defaults and observed product tests. They are evidence for the named configurations, not a product-support matrix or a requirement to test every capability through an Agent. See the capability guides above for settings and platform conditions; Agent-specific observations establish only the named integration coverage.

Windows defaults below refer only to **DSH and OpenCode 0.11.85 bundled configurations**, reviewed on 2026-12-03. macOS personal-CLI cells were measured the same day against the public v0.11.85 archive (executable **finsafe 0.11.48**). Linux personal-CLI `run` cells were measured the same day in privileged Docker Desktop against the matching linux-x64 archive (also **finsafe 0.11.48**). There is still no shared default policy for every Agent. **Unverified** means a check is missing, not that a feature is known to be unsupported. Each row links to its detailed guide.

| What you want to control | Windows | macOS | Linux |
| --- | --- | --- | --- |
| [File access](defaults.md) | Writable baseline; listed paths denied/read-only. Changes need a supported [configuration entry](configuration.md). | Explicit wrapper YAML: deny-default Seatbelt. Declared workspace writable; declared read-only readable; undeclared custom credential path and workspace `.env` denied. No shared Agent default. [Conditions](../overview/linux-macos.md). | Explicit wrapper YAML + bubblewrap binds. Workspace writable; declared read-only is a read-only filesystem; undeclared writes denied. Workspace `.env` deny-read worked. On public linux-x64 **without Landlock**, an undeclared custom credential **read succeeded**. On a separate aarch64 unix CLI **with Landlock ABI 8**, the same kind of path **outside** the workdir was denied. [Host conditions](../overview/linux-macos.md). |
| [Network egress and PII](network-pii.md) | Host network by default. Proxy/TLS/PII require separate supported configuration and request-path checks. | Explicit `network: host` allowed an owned loopback receiver. Host-network Codex forwarded original synthetic PII. Advertised `finsafe codex` TLS failed (`UnknownIssuer`). Optional port deny (80/443) and `network: none` blocked the matching probes. Local `privacy verify` is a separate CLI. | Explicit `network: host` allowed an owned loopback receiver. `network: none` blocked loopback (curl 7) and DNS (curl 6). Agent request coverage and PII inspection were not tested. |
| [Credential files](defaults.md) | Listed directories denied by default; custom locations need rules. | Undeclared custom location denied by deny-default. Built-in deny-read covers workspace `.env`. Credential injection and remote API authorization unverified. | Workspace `.env` mask denied reads. Existing `~/.ssh/id_rsa` deny-read worked when the file existed. An undeclared custom path stayed readable on public linux-x64 without Landlock, and was denied outside the workdir when Landlock ABI 8 was active on a separate unix CLI. Credential injection unverified. |
| [Processes and tools](../agents/compatibility.md) | Protected Host and controlled tools; Desktop Main and independent services excluded. | `run` confines the launched program; `self-confine` execs the broker. Codex 0.152.0 completed file tools through host-network `run`. `finsafe hermes` launched Hermes 0.21.0 under Seatbelt. Host UI, browsers and MCP services stay outside. | Public linux-x64: `run` used `linux-desktop-isolated` / bubblewrap; `self-confine` fail-closed. Separate aarch64 unix CLI 0.9.105: `self-confine` echo/ssh/outside-write passed; Codex 0.173.0 and Claude 2.1.335 `--version` under `run`. Not complete-Agent LLM. |
| [Desktop and devices](windows-security.md) | AppContainer and effective Job/UI settings; same-desktop capture limits remain. | Windows Job/UI unsupported. `finsafe --visual` is a local loopback web UI, not desktop-capture control. Camera/microphone not tested. | Windows Job/UI unsupported. Camera/microphone not tested. |
| [Records](../architecture/inspector.md) | Inspector path and retention settings required; protected status alone establishes no content recording. | `run --json` records Seatbelt backend, digest, timeout and inner errors. `--audit` / `explain` did not classify an observed filesystem EPERM. Complete conversation recording and Windows Inspector UI unverified. | `run --json` records bubblewrap backend and digest. `explain` found no classified denials. Complete conversation recording and Windows Inspector UI unverified. |
| [Resource limits](resource-limits.md) | Timeout, memory and process fields default to `max`; CPU enforcement needs verification. | `timeout_ms` killed a short `run`. Memory and process-count probes exceeded the configured values. The demo health interface reported CPU as unenforced; CPU quota was not measured. Linux cgroup quotas do not apply. | `timeout_ms` killed a short `run`. `memory_max: 32M` exited 137; `pids_max: 2` could not fork; `cpu_max` ~10% throttled a 2 s busy loop. Overlay helper failed on nested overlay2 and passed with tmpfs scratch. |
| [Stopping and cleanup](../getting-started/install.md) | Follow integration procedures; no file undo or third-party credential revocation. | `timeout_ms` stops that `run`. SIGTERM to the wrapper left the child running (reparented to PID 1). End tasks before package removal. | `timeout_ms` stops that `run`. SIGTERM with `network: host` left the child running; with `network: none` the child exited. End tasks before package removal. |

### What the evidence establishes

Check Windows defaults against the versioned [DSH configuration](https://github.com/finogeeks/finsafe/blob/febda2c1fec68bee6405d1363c83a6df6578c4c5/integrations/dsh/windows/policy/candidate.yaml) and [OpenCode configuration](https://github.com/finogeeks/finsafe/blob/febda2c1fec68bee6405d1363c83a6df6578c4c5/integrations/opencode/windows/policy/candidate.yaml). These are configuration sources, not a new installed-Agent test.

macOS personal-CLI cells use the 2026-12-03 measurement against [`v0.11.85`](https://github.com/finogeeks/finsafe/releases/tag/v0.11.85) `finshield-0.11.85-macos-arm64.tar.zst` (SHA-256 `38fbe07955cea277e640db66c8f32b6e88212e2d37135fddf00b5f25ae21569a`). That archive reuses the v0.11.48 Apple Silicon CLI (`finsafe 0.11.48`). Host: macOS 26.6.1 (25G76), arm64, `/usr/bin/sandbox-exec` present. Entries: explicit `finsafe --policy` `run` and `self-confine`, `visual-sandbox`, and `finsafe hermes`. A `visual-sandbox` file-vault / web-allowlist / timeout comparison is a component demo, not complete-Agent acceptance. Hermes oneshot LLM work was not completed (missing Nous login). The [macOS Codex record](../reference/macos-verification-2026-12-03.md) adds an authenticated complete-Agent task on the same archive.

Linux personal-CLI `run` cells use the same day's measurement against `finshield-0.11.85-linux-x64.tar.zst` (SHA-256 `496aa373a251e2114cccc268293e5b0c1990e9143967379f2311a41344d9f90e`; executable **finsafe 0.11.48**, plus `finsafe-helper`, `finsafe-supervisor`, `finsafe-landlock-shim`). Environment: privileged Docker Desktop 29.7.2, Ubuntu 24.04.5, kernel 7.0.12-linuxkit, linux/amd64 userspace on an Apple Silicon host. `probe` on that public x64 guest: bubblewrap 0.9.0 ready; cgroup functional; Landlock no; seccomp_functional no. Overlay helper later passed with tmpfs scratch. A separate aarch64 unix CLI **0.9.105** on the same kernel reported Landlock ABI 8; that is not the public x64 archive. The [Linux record](../reference/linux-verification-2026-12-03.md) keeps both. Details: [platform overview](../overview/linux-macos.md) and [compatibility matrix](../agents/compatibility.md).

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
- [File access](file-access.md): platform recipes, writable work, read-only references, sensitive paths and independently checked results.
- [Configuration explained](configuration.md): path permissions, network, PII and resource fields, with the currently documented configuration entry points.
- [Windows system and desktop protection](windows-security.md): Job/UI groups, low-level APIs, process and registry access, compatibility tradeoffs and verification limits.
- [Network access, exfiltration and PII](network-pii.md): permitted destinations, inspection, warnings, blocking, approval and redaction.
- [Records and diagnostics](records.md): available record interfaces, denial evidence, retention limits and a sanitized support bundle.
- [Sessions, stopping and cleanup](lifecycle.md): execution exit, retained files, parallel boundaries, authorization and removal.

A product capability, the interface used to configure it, and an effective setting are separate facts. A plugin without a UI control can still use a product capability through another supported configuration interface; check the documented version and execution mode.

## Verify your protection

Scope: user verification of current protection. Input: the product/platform versions, execution mode, test program and effective configuration. For integration tests, also record the Agent and launch route. Output: actual allowed and denied results, preserving original errors. This flow does not change product authorization.

```mermaid
flowchart TD
    A[Identify capability and execution mode] --> B[Check actual protection and effective configuration]
    B --> C[Test allowed and denied operations with owned fixtures]
    C --> D[Check actual file results and forwarded content]
    D --> E[Record versions, configuration and results]
```

Save tasks first. Use owned test directories for writable, read-only and denied targets. Use synthetic text and an owned receiver for network and PII checks; do not test with real credentials or customer data. Editor text, a model's verbal refusal, or success in a standalone developer tool cannot replace actual file results or forwarded payloads. Follow the [protection self-check](verify.md) for fixture preparation, separate platform entries, actual-result checks and cleanup. The [evidence index](../reference/verification.md) lists dated results, limits and remaining native-Linux / other-Agent gaps.
