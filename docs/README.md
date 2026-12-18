# FinShield Documentation

**Zero trust. Zero rewrites. Low latency.**

Drop-in, OS-enforced sandboxing for your existing AI agents.

[中文](zh-CN/README.md) · [Product home](https://github.com/finogeeks/finsafe) · [Latest download](https://github.com/finogeeks/finsafe/releases/latest)

FinShield gives mainstream Agents a security boundary for files, system functions, and the desktop. Prefer a released Agent integration plugin, or connect through the `finsafe` CLI. In supporting product configurations, PII plugins extend sensitive-information detection and redaction.

## Get started

New to FinShield? Read [common questions](en/reference/faq.md): 32 questions about AI safety, Agent safety, sandbox boundaries and why FinShield exists.

1. [Check compatibility](en/agents/compatibility.md): Agent form, platform, plugin status, and verification scope.
2. [Choose an integration and install](en/getting-started/install.md). See the table below for DSH, OpenCode, Kilo and Hermes plugins. For Codex and Claude CLI, follow the individual guides.
3. [Verify protection](en/protection/verify.md#verify-permission-scope) with both allowed and denied operations.

## Agent integration guides

| Agent | Recommended entry | Available integration |
| --- | --- | --- |
| Codex CLI (Windows) | [CLI integration](en/agents/codex.md) | **CLI integration supported** |
| Claude Code CLI (Windows) | [CLI integration](en/agents/claude.md) | **CLI integration supported** |
| OpenCode Desktop (Windows) | [Plugin installation and use](https://github.com/finogeeks/finsafe/blob/main/integrations/opencode/windows/README.md) | **Released**: `@finogeeks2026/finshield-opencode`; also available through the FinShield desktop launcher |
| Hermes Desktop (Windows) | [Git plugin](https://github.com/finogeeks/finsafe/blob/main/integrations/hermes/windows/README.md) · [Desktop installation and launch](en/agents/hermes.md#hermes-desktop) | Git plugin or FinShield desktop launcher |
| Kilo CLI (Windows) | [Plugin integration](en/agents/kilo.md#kilo-cli) | `@finogeeks2026/finshield-kilo` (released, local interactive TUI) |
| DSH Desktop (Windows and Apple silicon Macs) | [Plugin installation and use](https://github.com/finogeeks/finsafe/blob/main/integrations/dsh/README.md) | Released: `@finogeeks2026/finshield-dsh` |
| WorkBuddy desktop (Windows) | [Desktop installation and launch](en/agents/workbuddy.md) | Desktop launcher |
| Other Agents / Linux / macOS | [Compatibility and generic CLI examples](en/agents/compatibility.md) | Check the specific Agent |

## Understand FinShield and configure protection

- [What FinShield protects](en/protection/README.md): defaults, allowed operations, configuration effects, website access and PII scope.
- [FinShield product introduction](en/overview/README.md): cross-platform positioning, security, integration and Windows evaluation results.
- [Overall illustrated introduction](en/overview/finshield.html): security controls, records, enterprise management, and scoped evaluations.
- [Windows introduction](en/overview/windows.md) and [illustrated overview](en/overview/windows.html): permissions, system and desktop restrictions, and sensitive-information inspection.
- [Linux/macOS introduction](en/overview/linux-macos.md) and [illustrated overview](en/overview/linux-macos.html): platform capabilities, integration routes, and limits.
- [Protection capabilities and platform conditions](en/agents/compatibility.md#protection-and-platforms): check effective configuration and actual request coverage.

## PII plugin development

The [Windows PII developer kit](https://github.com/finogeeks/finsafe/blob/main/pii-plugins/README.md) provides the SDK, protocol, detection / redaction examples, and local workbench. The [debugging guide](https://github.com/finogeeks/finsafe/blob/main/pii-plugins/docs/debugging.md) explains the development workflow.

PII plugins extend sensitive-information processing and serve a different purpose from Agent integration plugins. Product integration needs matching versions and inspectable request paths. Commercial use requires prior written permission; see the [kit license](https://github.com/finogeeks/finsafe/blob/main/pii-plugins/LICENSE).

## Enterprise deployment and further reading

The [FinShield whitepaper](en/reference/whitepaper.md) covers product capabilities, integration, implementation and current Safety Arena Windows results, including the 38-scenario matrix and scoring methods. Product introductions and the whitepaper provide further reading; start installation with the relevant Agent guide.

## Reference and support

- [Install, update, and uninstall](en/getting-started/install.md). Use the installed version's `finsafe help` for CLI interfaces.
- [Codex troubleshooting](en/agents/codex.md#troubleshooting) · [Claude troubleshooting](en/agents/claude.md#troubleshooting) · [Get help](en/getting-started/troubleshoot.md#get-help).
- [Agent Safety Arena](https://safety.finaios.ai/): recordings, conditions, and results; [evaluation implementation and reproduction material](https://github.com/finogeeks/agent-safety-arena).
- [Release history](https://github.com/finogeeks/finsafe/blob/main/CHANGELOG.md) · [Report a problem](https://github.com/finogeeks/finsafe/issues/new/choose) · [Report with an Agent](https://github.com/finogeeks/finsafe/blob/main/CONTRIBUTING.md).

## Browse by topic

- [Product overview](en/overview/README.md).
- [Install and verify](en/getting-started/install.md).
- [Agent integration](en/agents/README.md).
- [Configure and verify protection](en/protection/README.md).
- [PII plugins and extensions](en/development/README.md).
- [Enterprise deployment](en/enterprise/README.md).
- [Reference and support](en/reference/README.md).

## Architecture and diagrams

[Browse architecture diagrams and technical designs](en/architecture/README.md)。
