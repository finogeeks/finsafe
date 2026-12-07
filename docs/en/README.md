---
aside: false
---

# FinShield Documentation

[中文](../zh-CN/README.md) · [Product GitHub](https://github.com/finogeeks/finsafe) · [Latest download](https://github.com/finogeeks/finsafe/releases/latest)

FinShield (智安盾) uses operating-system sandboxes to control access by AI agent execution processes. Windows integrations add file, system and desktop controls to supported Agents; macOS and Linux use their own integration routes. The command-line tool is named `finsafe`.

<span id="browse-by-topic"></span>

## Start with your goal

| What you want to do | Start here |
| --- | --- |
| Decide whether FinShield suits your work | [Product introduction](overview/README.md) and [protection scope](protection/README.md) |
| Install and use an existing Agent | Choose an Agent below; the [compatibility matrix](agents/compatibility.md) lists supported platforms, forms and versions |
| Protect your own application | [Development and integration](development/README.md) and the [integration example](development/integration-guide.md) |
| Add sensitive-information detection or redaction rules | [PII developer kit](https://github.com/finogeeks/finsafe/blob/main/pii-plugins/README.md) and [debugging guide](https://github.com/finogeeks/finsafe/blob/main/pii-plugins/docs/debugging.md) |
| Evaluate enterprise deployment or discuss a pilot | [Enterprise solutions](enterprise/README.md), [pilot acceptance](enterprise/acceptance.md) and [governance](enterprise/governance.md) |

<span id="get-started"></span>

<span id="agent-integration-guides"></span>

<span id="use-the-agents-you-already-know"></span>

![Codex, Claude Code, Pi, Gemini, Kimi Code, GitHub Copilot, Kilo, Hermes, OpenCode, DeepSeek Harness, WorkBuddy, Qwen, Doubao and more Python / Node.js agent CLIs](../assets/agent-logos/finshield-agent-icons-light.png)

Python / Node.js agent CLIs and the labeled desktop routes. Choose your [integration guide](agents/README.md).

### Install, launch and check the result

Windows users can choose a guide by Agent. For other platforms, start with the [macOS](getting-started/install.md#macos) or [Linux](getting-started/install.md#linux) installation steps, then check [compatibility](agents/compatibility.md).

| Agent (Windows) | Installation and launch guide |
| --- | --- |
| OpenCode Desktop | [Released plugin](https://github.com/finogeeks/finsafe/blob/main/integrations/opencode/windows/README.md), package `@finogeeks2026/finshield-opencode`; the FinShield desktop launcher is also available |
| DSH Desktop | [Released plugin](https://github.com/finogeeks/finsafe/blob/main/integrations/dsh/windows/README.md), package `@finogeeks2026/finshield-dsh` |
| WorkBuddy | [FinShield desktop launch](agents/workbuddy.md) |
| Hermes Desktop | [FinShield desktop launch](getting-started/install.md#hermes-desktop) |
| Codex CLI | [CLI integration](agents/codex.md) |
| Claude Code CLI | [CLI integration](agents/claude.md) |
| Kilo CLI | [Test plugin](getting-started/install.md#kilo-cli), limited to the documented versions’ local interactive TUI |

After installation and protected launch, create and read a file in an empty test workspace, then follow the [protection self-check](protection/verify.md) for allowed and denied operations. [Plugin defaults](protection/defaults.md) lists covered directories. The DSH / OpenCode Windows plugins default to host networking; PII detection and redaction require a separate configuration that supports content inspection.

See the [Agent integration index](agents/README.md) for other routes and the [installation guide](getting-started/install.md#update-and-uninstall) for updates and removal.

## Try the protection

Choose a [short example for your platform](getting-started/demos.md): file-access comparisons on macOS and Linux, or protected-file deletion and sensitive-text checks on Windows.

From the extracted CLI directory on macOS / Linux, open the local comparison page and choose **File vault**:

```sh
./finsafe --visual
```

Compare **Project brief** with **Salary data**, using the synthetic fixtures and actual sandbox-off/on results. Follow your platform's installation and host-setup guide first.

On Windows, try the Inspector + PII walkthrough:

```powershell
finsafe demo inspector
```

Windows **v0.11.85+** builds with this command open a local Inspector + PII walkthrough. Send an ordinary message, then the synthetic resident-ID preset with **Block**. Compare **Warn**, **Ask** and **Block**, with actual inspection and local receiver results. No Agent, API key or YAML is needed; press **Ctrl+C** to stop. This local demo does not enable inspection in other applications.

## Technical blog

<div class="blog-section-lead"><p>Explore Agent sandbox compatibility, file and network permissions, plugin coverage and enterprise deployment.</p><a href="/en/blog/">Blog index</a></div>

Start with [block evidence](blog/sandbox-block-evidence.md), [plugin coverage](blog/plugin-operation-coverage.md) or [enterprise readiness](blog/enterprise-protection-readiness.md). The [collection index](reference/collection.md) links related guides and public sources.

<div class="blog-feature-wrap">
<a class="blog-feature" href="/en/blog/appcontainer-child-processes.html">
  <div class="blog-feature-copy"><p class="blog-meta">Recorded experiments · Execution isolation</p><h3>Agent tool chains in AppContainer: compatibility tests</h3><p>Compare native AC, MXC 1.0.1 and FinShield 0.11.72 on Python and Node.js child processes and six real Agent execution entries.</p><span class="blog-read">Read article</span></div>
  <div class="blog-path" aria-hidden="true"><span class="blog-path-label">PROCESS &amp; CHANNELS</span><span class="blog-path-node">Protected Agent</span><span>↓</span><span class="blog-path-node blog-path-boundary">Python / Node.js</span><span>↓</span><span class="blog-path-node">Tool children</span><span class="blog-path-caption">PIPE / IPC / stdio</span></div>
</a>
</div>

<span id="understand-the-security-mechanisms"></span>

<span id="understand-finshield-and-configure-protection"></span>

<span id="pii-plugin-development"></span>

<span id="architecture-and-diagrams"></span>

## Configuration and security mechanisms

| What you want to understand | Read |
| --- | --- |
| File, network, PII and resource settings | [Protection and configuration](protection/README.md), [CLI reference](reference/cli-configuration.md) |
| Windows device, desktop and system-operation restrictions | [Windows protection](protection/windows-security.md), [Job UI mechanisms](architecture/windows-job-ui.md) |
| How connections are restricted and requests enter content inspection | [WFP network isolation](architecture/windows-network.md), [Inspector](architecture/inspector.md) |
| Platform capabilities and diagrams | [Windows](overview/windows.md), [Linux/macOS](overview/linux-macos.md), [illustrated overview](overview/finshield.html), [security architecture index](architecture/README.md) |

PII plugins extend sensitive-information processing and serve a different purpose from Agent integration plugins. Commercial use requires prior written permission; see the [kit license](https://github.com/finogeeks/finsafe/blob/main/pii-plugins/LICENSE).

<span id="enterprise-ai-security-governance-whitepaper"></span>

<span id="enterprise-solutions-and-further-reading"></span>

## Whitepaper and evaluation material

- [Enterprise information security governance in the Agent era](resources/agent-security-governance.md): the November 2026 edition includes PDFs and HTML full text on enterprise risks, layered security architecture and implementation planning.
- [Agent Safety Arena](https://safety.finaios.ai/): comparison recordings, test conditions and results; see also [evaluation implementation and reproduction material](https://github.com/finogeeks/agent-safety-arena).
- [Verification evidence index](reference/verification.md): recorded results, conditions and pending tests. The [mechanisms and evaluation archive](reference/whitepaper.md) preserves that edition’s 38 Windows scenarios and scoring methods.
- [Common questions](reference/faq.md): product questions and background reading on security concepts.

<span id="reference-and-support"></span>

## Get help

For problems during use, start with [Codex troubleshooting](agents/codex.md#troubleshooting), [Claude troubleshooting](agents/claude.md#troubleshooting) or the relevant Agent guide. Then follow [Get help](getting-started/install.md#get-help) to prepare versions, steps and errors.

[Release history](https://github.com/finogeeks/finsafe/blob/main/CHANGELOG.md) · [Report a problem](https://github.com/finogeeks/finsafe/issues/new/choose) · [Report with an Agent](https://github.com/finogeeks/finsafe/blob/main/CONTRIBUTING.md) · [Reference](reference/README.md) · [Enterprise contact](mailto:contact@finogeeks.com)
