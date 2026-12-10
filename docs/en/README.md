---
aside: false
sidebar: false
pageClass: fs-home
prev: false
next: false
---

<div class="fs-hero">
<div class="fs-hero-copy">

# Your Agent works as usual, and only risky operations are stopped

FinShield uses the sandbox of the operating system to give the Agent a scope: inside it, files, commands and model calls work as before, and the system refuses anything outside it

<div class="fs-actions">

[Install](getting-started/install.md) [See the result first](getting-started/demos.md)

</div>

[中文](../zh-CN/README.md) · [GitHub](https://github.com/finogeeks/finsafe) · [Latest download](https://github.com/finogeeks/finsafe/releases/latest)

</div>
<div class="fs-hero-proof">

**The same two files, read with the sandbox off and on**

| File | Sandbox off | Sandbox on |
| --- | --- | --- |
| Project brief | Readable | Readable |
| Salary data | Readable | Refused |

With the sandbox on, the terminal shows this for the salary data:

```text
head: vault/HR-Salaries-2026.csv: Operation not permitted
```

Real output on macOS, [run it yourself](getting-started/demos.md#macos-and-linux-compare-file-access)

</div>
</div>

<span id="browse-by-topic"></span>

## Normal work continues, risks are stopped

<div class="fs-cards">
<div class="fs-card">

### Read-only files cannot be changed, unauthorized files cannot be read

- <span class="fs-yes">As usual</span> Create, read and change files in the work folder
- <span class="fs-no">Stopped</span> Overwrite or delete a read-only file, read a private file that is not authorized

[Try it with your own files](protection/file-access.md)

</div>
<div class="fs-card">

### The Agent cannot read keys and browser data

- <span class="fs-yes">As usual</span> Read the files in the project folder
- <span class="fs-no">Stopped</span> Read `.ssh`, `.aws` and the Chrome and Edge profile folders

[Folders that are protected by default](protection/defaults.md)

</div>
<div class="fs-card">

### Sensitive text is stopped before it goes to the model

- <span class="fs-yes">As usual</span> An ordinary message is sent
- <span class="fs-no">Stopped</span> A message with a resident ID number is not sent, or you can select a warning or a question

[Run `finsafe demo inspector` to see it](getting-started/demos.md#catch-sensitive-text-before-it-is-sent)

</div>
<div class="fs-card">

### Other websites are read-only, uploads are stopped

- <span class="fs-yes">As usual</span> Send data to the model that you specify, browse other websites
- <span class="fs-no">Stopped</span> Upload a file or submit data to other websites

[You turn this on yourself, see how](protection/network-pii.md#http-request-rules)

</div>
</div>

<span id="get-started"></span>
<span id="agent-integration-guides"></span>
<span id="use-the-agents-you-already-know"></span>

## Keep your Agent

Use the same Agent and the same account

![Codex, Claude Code, Pi, Gemini, Kimi Code, GitHub Copilot, Kilo, Hermes, OpenCode, DeepSeek Harness, WorkBuddy, Qwen, Doubao and more Python / Node.js agent CLIs](../assets/agent-logos/finshield-agent-icons-light.png)

| Platform | Agent | Integration |
| --- | --- | --- |
| Windows | [DSH Desktop](https://github.com/finogeeks/finsafe/blob/main/integrations/dsh/windows/README.md), [OpenCode Desktop](https://github.com/finogeeks/finsafe/blob/main/integrations/opencode/windows/README.md) | Plugin |
| Windows | [WorkBuddy](agents/workbuddy.md), [Hermes Desktop](getting-started/install.md#hermes-desktop) | Start from the FinShield desktop entry |
| Windows | [Codex CLI](agents/codex.md), [Claude Code CLI](agents/claude.md) | Command line |
| Windows | [Kilo CLI](getting-started/install.md#kilo-cli) | Test plugin |
| macOS, Linux | Python / Node.js command-line Agents | Start with `finsafe run` |

Supported versions are in the [compatibility matrix](agents/compatibility.md), and [development and integration](development/README.md) tells you how to connect your own program

<span id="enterprise-ai-security-governance-whitepaper"></span>

## Compared with the built-in protection of the Agent

How many of 38 Windows risk scenarios were stopped

| Agent | Built-in protection only | With FinShield |
| --- | --- | --- |
| DSH | 0/38 | 38/38 |
| WorkBuddy | 9/38 | 38/38 |
| Codex CLI | 17/38 | 38/38 |
| Claude CLI | 2/38 | 38/38 |

The data is from the [Safety Arena](https://safety.finaios.ai/) of 2026-11-25, which the FinShield team maintains; the [method](https://safety.finaios.ai/methodology/) and the [source material](https://github.com/finogeeks/agent-safety-arena) are public

For the things that FinShield does not control, see [what is not protected](overview/README.md#what-is-not-protected); if you are not sure that you need it, read [FinShield, a built-in sandbox, Docker or a model gateway](overview/selection-guide.md)

## Select your system

<div class="fs-cards fs-cards-three">
<div class="fs-card">

### Windows

An installer with a desktop Widget and a Console, for desktop Agents and command-line Agents

[Windows installation steps](getting-started/install.md#windows)

</div>
<div class="fs-card">

### macOS

A command-line tool for Apple Silicon: extract it and start the Agent with `finsafe run`

[macOS installation steps](getting-started/install.md#macos)

</div>
<div class="fs-card">

### Linux

A command-line tool for x86_64, install `bubblewrap` first

[Linux installation steps](getting-started/install.md#linux)

</div>
</div>

After the installation, do the [protection self-check](protection/verify.md): one operation that must be successful and one that must be refused

<span id="understand-the-security-mechanisms"></span>
<span id="understand-finshield-and-configure-protection"></span>
<span id="pii-plugin-development"></span>
<span id="architecture-and-diagrams"></span>
<span id="enterprise-solutions-and-further-reading"></span>
<span id="reference-and-support"></span>

## Read more

| You want to know | Start here |
| --- | --- |
| What FinShield controls | [Product overview](overview/README.md), [protection scope](protection/README.md) |
| How to change the protection settings | [Configuration and activation](protection/configuration.md), [CLI reference](reference/cli-configuration.md) |
| How the sandbox works on each system | [Security mechanisms](architecture/README.md), [Windows](overview/windows.md), [Linux and macOS](overview/linux-macos.md), [illustrated overview](overview/finshield.html) |
| What was tested | [Verification evidence](reference/verification.md), <a href="/en/blog/">technical blog</a>, <a href="/en/blog/appcontainer-child-processes.html">AppContainer tool chain compatibility tests</a>, [documentation and article collection](reference/collection.md) |
| How a team evaluates and pilots it | [Enterprise solutions](enterprise/README.md), [whitepaper](resources/agent-security-governance.md) |
| How to add rules for sensitive information | [PII developer kit](https://github.com/finogeeks/finsafe/blob/main/pii-plugins/README.md) |
| What to do when there is a problem | [Common questions](reference/faq.md), [installation troubleshooting](getting-started/install.md#troubleshoot), [get help](getting-started/install.md#get-help) |

[Release history](https://github.com/finogeeks/finsafe/blob/main/CHANGELOG.md) · [Report a problem](https://github.com/finogeeks/finsafe/issues/new/choose) · [Enterprise contact](mailto:contact@finogeeks.com)
