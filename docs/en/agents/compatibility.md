# Agent compatibility matrix

[中文](../../zh-CN/agents/compatibility.md) · [Documentation](../README.md) · [Get started](../getting-started/install.md)

FinShield provides a security boundary for mainstream Agents. Prefer a released Agent integration plugin; use the `finsafe` CLI when no plugin is available. The product supports Windows, macOS, and Linux, but each Agent form, integration route, and verification scope must be checked separately.

Reviewed on 2026-11-24; macOS personal-CLI, macOS Codex complete-Agent, Linux Docker `run`, same-day Agent `--version` / Landlock follow-up, and later configuration-activation measurements added 2026-12-03. **CLI supported** means command-line integration is available now. **Released** means a public delivery entry exists. **Evaluation verified** means evidence exists for specific versions, configuration, and cases. **Examples available** means policy material exists and the current version still needs verification. Agent integration and standalone plugin delivery are listed separately; the absence of a public plugin entry does not affect existing CLI integration.

## Choose an Agent

The [integration workflow](README.md#select-a-platform-and-a-launch-route) links each entry's installation, launch and verification route, then explains account/state access, external tools and recovery. Use that workflow with this matrix's version scope.

| Agent / form | Platform | Agent integration plugin | Route without a plugin | Versions and verification scope |
| --- | --- | --- | --- | --- |
| DSH Desktop | Windows x64 | **Released**: `@finogeeks2026/finshield-dsh` | FinShield desktop launcher | Requires DSH `>=0.2.1-rc.5 <0.3.0` and Node `>=24.9.0`; follow the [plugin guide](https://github.com/finogeeks/finsafe/blob/main/integrations/dsh/windows/README.md) |
| OpenCode Desktop | Windows x64 | **Released**: `@finogeeks2026/finshield-opencode`; see [installation](https://github.com/finogeeks/finsafe/blob/main/integrations/opencode/windows/README.md#opencode-desktop) | FinShield Console / Widget desktop launcher | Desktop/SDK 2.3.0 integration target; 2.3.2 has separate installed exit evidence. Plugin protection covers the execution Host; Desktop Main remains ordinary. Use the released plugin requirements for the installed Agent version |
| Hermes Desktop | Windows x64 | No released standalone Hermes plugin entry | FinShield Console / Widget desktop launcher; see [setup](hermes.md#hermes-desktop) | Discovers registered MSIX and source installations. Desktop connects to a protected execution Host using its native profile; the desktop UI itself is not confined. The experimental Hermes plugin is separate from this launcher |
| Kilo CLI, local interactive TUI | Windows x64 | **Test release**: `@finogeeks2026/finshield-kilo@0.11.1-debug.6` | No standalone desktop-launcher route documented here | Kilo 7.8.27, matching native FinShield 0.11.1. Protected-process binding has installed evidence; session restoration and exit acceptance remain incomplete. Headless, remote, Desktop and IDE forms are outside this scope. See [test setup](kilo.md#kilo-cli) |
| Codex CLI | Windows x64 | No public plugin entry currently | **CLI supported** (evaluation verified): `self-confine` wraps `app-server`; the TUI connects to that server. See the [guide](codex.md) | Arena records Codex `0.166.0`; its Windows FinShield `0.10.9` route is documented below. This is not a blanket compatibility promise for later releases |
| Claude Code CLI | Windows x64 | No public plugin entry currently | **CLI supported** (evaluation verified): `self-confine` wraps the Claude CLI. See the [guide](claude.md) | Arena records Claude `2.1.314` and uses the same installed FinShield configuration as Codex; consult individual evaluation records |
| WorkBuddy desktop | Windows x64 | No released standalone plugin entry on this page | FinShield desktop launcher | Desktop integration and evaluation material exist; consult the [evaluations](https://safety.finaios.ai/) and [desktop setup](../getting-started/install.md#windows) for versions and configuration |
| Personal CLI (`run`, `self-confine`, `visual-sandbox`) | macOS arm64 | No plugin | **CLI supported** (component measured 2026-12-03): public v0.11.85 archive, executable `finsafe 0.11.48` | macOS 26.6.1 (25G76), `/usr/bin/sandbox-exec`. File, network, timeout and visual-sandbox lanes recorded. Not complete-Agent acceptance. See [macOS overview](../overview/linux-macos.md) |
| Hermes CLI | macOS arm64 | No released plugin entry on this page | **CLI supported** (`finsafe hermes` or wrapper YAML `run`): Seatbelt + privacy_guard | Hermes 0.21.0. `--version` succeeded via the Python interpreter; the bash wrapper was denied `libreadline`. Oneshot LLM stopped on missing Nous login. Tool-calling unverified |
| Codex CLI | macOS arm64 | No released plugin entry on this page | **CLI supported** (complete-Agent and configuration activation measured 2026-12-03): `finsafe --policy` host-network `run` wrapping Codex `exec` | Codex 0.152.0, `gpt-5.6-luna`. File denials, owned-receiver POST and a later writable-to-read-only activation sequence recorded. Advertised `finsafe codex` privacy-guard TLS failed (`UnknownIssuer`). `gpt-4o` / `o4-mini` not in ChatGPT catalog. See the [macOS record](../reference/macos-verification-2026-12-03.md) |
| Claude Code CLI | macOS arm64 | No released plugin entry on this page | **CLI supported** (component `--version` only): wrapper YAML `run` | Claude 2.1.212 `--version` under `run`. `/login` and oneshot LLM not completed. Not complete-Agent |
| OpenCode, agy CLI | macOS; select by example | No released plugin entry on this page | **Examples available**: generic `run` / `self-confine` and [sample policies](https://github.com/finogeeks/finsafe/tree/main/examples/wrapper-policies/agent-sandbox) | Examples can contain older Agent arguments. Check, adapt, and verify them for the installed version. See [macOS prerequisites](../getting-started/install.md#macos); current installed-version acceptance is unverified |
| Personal CLI (`run`) | Linux x64 in privileged Docker | No plugin | **CLI supported** (component and `run` activation measured 2026-12-03): public v0.11.85 linux-x64 archive, executable `finsafe 0.11.48` | Ubuntu 24.04.5 on linuxkit 7.0.12. bubblewrap + cgroup recorded; Landlock/seccomp absent on this amd64 guest; undeclared reads succeeded; overlay helper passed with tmpfs; existing `~/.ssh/id_rsa` deny-read passed; `self-confine` fail-closed. Saving YAML required a new `run` before a target write returned `Read-only file system`. See the [Linux record](../reference/linux-verification-2026-12-03.md) |
| Personal CLI (`run`, `self-confine`) | Linux aarch64 in privileged Docker | No plugin | **Separate unix CLI** (not the public linux-x64 package): debug `finsafe 0.9.105` | Same linuxkit kernel after `securityfs`: Landlock ABI 8; overlay/cgroup yes; undeclared credential **outside** the workdir denied; `self-confine` echo/ssh/outside-write passed. `seccomp_functional` still no. Do not copy onto public 0.11.48 x64 |
| Codex CLI, Claude Code CLI | Linux aarch64 Docker, unix CLI 0.9.105 | No released plugin entry on this page | **CLI `--version` under `run` only** | Codex 0.173.0 and Claude 2.1.335 `--version`. No guest login; not complete-Agent LLM. Hermes not launched |
| OpenCode, agy, Hermes CLI | Linux; select by example | No released plugin entry on this page | **Examples available**: generic `run` / `self-confine` and [sample policies](https://github.com/finogeeks/finsafe/tree/main/examples/wrapper-policies/agent-sandbox) | Examples can contain older Agent arguments. Public linux-x64 Landlock and Linux Agent LLM remain unexecuted. See [Linux prerequisites](../getting-started/install.md#linux) |
| Other / custom Agents | Depends on release package and host capabilities | Check actual delivery status for that Agent | Generic CLI integration needs adaptation and verification | Starting a process does not verify all Agent tools or protection features |

Codex CLI results do not cover the Codex desktop app or IDE extension. Claude Code CLI results do not cover Claude Desktop. Plugin installation, process startup, and effective protection are separate states.

## Two kinds of plugins

- **Agent integration plugins** connect FinShield to an Agent and handle installation, launch, authorization, and protection status. DSH, OpenCode Desktop, and the Kilo CLI test plugin are in this category.
- **PII detection / redaction plugins** extend sensitive-information detection and text rewriting. The existing [Windows developer kit](https://github.com/finogeeks/finsafe/blob/main/pii-plugins/README.md) includes the SDK, protocol, examples, and local workbench. It is not a Codex or Claude integration plugin.

The PII kit's `pii-plugins/release.json` identifies its matching product release. Standalone debugging does not prove that an Agent's real requests are inspected. Product integration also needs matching versions, network configuration, and inspectable request paths. Commercial plugin use requires prior written permission; see the [kit license](https://github.com/finogeeks/finsafe/blob/main/pii-plugins/LICENSE).

## Match the entry to its defaults

The [platform protection table](../protection/README.md#compare-protection-by-platform) separates Windows, macOS and Linux defaults, optional configuration and evidence limits. DSH/OpenCode bundled defaults belong to those Windows plugins; CLI and other desktop entries need their own effective-policy checks.

The Agent rows above describe personal CLI and desktop/plugin routes. Managed policies and SaaS require a separately confirmed [enterprise delivery scope](../enterprise/README.md). This matrix does not establish managed defaults, tenant isolation or a public SaaS setup entry.

A source field describes a mechanism; a release provides an entry; a recorded test verifies a named environment. These are separate facts. Platform scope was reviewed on 2026-12-03; evaluation dates and versions remain those of the original records. Repeat the relevant checks after changing the Agent, product version or entry.

## Protection and platforms

This matrix describes Agent integration: supported forms and versions, launch routes, and which processes or requests reach FinShield. Product capabilities such as resource limits are documented in the [protection guide](../protection/README.md) by platform, version and execution mode. A missing Agent task test does not invalidate an independently verified product control; it leaves that integration's coverage unverified.

| Capability | What to check |
| --- | --- |
| File and workspace permissions | Effective policy and authorization; test both allowed and denied operations in test directories |
| System and desktop restrictions | Launch route, Windows desktop / terminal mode, and actual platform capabilities |
| Network and sensitive-information inspection | Integrated proxy, TLS inspection, destination, and request format; CLI wrapping alone does not prove PII inspection is enabled |
| Records and audit | Installed version, effective configuration, and actual records; `--integration-id` labels the source and grants no permissions |

Windows uses AppContainer, macOS uses Seatbelt, and Linux depends on host capabilities such as bubblewrap and cgroup. Their permission, desktop, and resource controls differ. See the [Windows introduction](../overview/windows.md) and [Linux/macOS introduction](../overview/linux-macos.md).

## Evidence and updates

The [December 7 documentation review](../reference/execution-boundaries-2026-12-07.md) separates native file, Shell, descendant and MCP effects, shared worktree metadata and activation gaps. It reviews public 0.11.87 integration sources without rerunning the older matrix entries. Functional counts and successful component status remain distinct from useful-task completion and performance.

The [verification and performance evidence index](../reference/verification.md) records dated environments, tested scope and remaining native-Linux / other-Agent gaps. Follow the [self-check guide](../protection/verify.md) for independent allowed/denied results after an upgrade.

- [Codex wrapping implementation](https://github.com/finogeeks/agent-safety-arena/blob/main/docs/codex-finshield-recording.md) and [evaluation version profile](https://github.com/finogeeks/agent-safety-arena/blob/main/profiles/agents/codex/evaluation.json).
- [Claude wrapping implementation](https://github.com/finogeeks/agent-safety-arena/blob/main/docs/claude-finshield-recording.md) and [evaluation version profile](https://github.com/finogeeks/agent-safety-arena/blob/main/profiles/agents/claude/evaluation.json).
- [Agent Safety Arena](https://safety.finaios.ai/): recordings, conditions, and results. Integration in an evaluation tool does not establish a standalone product plugin release.
- [finogeeks/finsafe#110](https://github.com/finogeeks/finsafe/issues/110): macOS personal-CLI, macOS Codex complete-Agent (`gpt-5.6-luna`), Linux Docker `run` and configuration-activation measurements on 2026-12-03 (archive v0.11.85 / executable 0.11.48). Same-day follow-up: macOS Agent `--version` and isolation; public linux-x64 overlay-tmpfs / ssh deny-read; separate unix CLI 0.9.105 Landlock ABI 8 and Linux Codex/Claude `--version`. Linux Agent LLM unexecuted.

After upgrading FinShield or an Agent, record both versions and repeat the [permission checks](../protection/verify.md#verify-permission-scope). Add a delivery entry, platform, versions, and verification evidence with each new matrix entry.
