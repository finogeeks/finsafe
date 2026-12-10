---
aside: false
sidebar: false
pageClass: fs-home
prev: false
next: false
---

<div class="fs-hero">
<div class="fs-hero-copy">

# Your Agent works as usual. Only risky operations are stopped.

FinShield uses the sandbox of the operating system to set the scope that an AI Agent can access. Inside the scope, the Agent reads and writes files, runs commands and calls the model as usual. The system refuses an operation that goes outside the scope.

<div class="fs-actions">

[Install](getting-started/install.md) [See the result first](getting-started/demos.md)

</div>

Windows x64 · macOS (Apple Silicon) · Linux x86_64. The demonstrations need no Agent, account or API key.

[中文](../zh-CN/README.md) · [GitHub](https://github.com/finogeeks/finsafe) · [Latest download](https://github.com/finogeeks/finsafe/releases/latest)

</div>
<div class="fs-hero-proof">

**The same two files, read with the sandbox off and on**

| File | Sandbox off | Sandbox on |
| --- | --- | --- |
| Project brief | Readable | Readable |
| Salary data | Readable | `Operation not permitted` |

With the sandbox on, the terminal shows this for the salary data:

```text
head: vault/HR-Salaries-2026.csv: Operation not permitted
```

This is a recorded result on macOS (Apple Silicon) with CLI 0.11.48 and synthetic files. Run `./finsafe --visual` to get the same result; see the [comparison steps](getting-started/demos.md#macos-and-linux-compare-file-access).

</div>
</div>

<span id="browse-by-topic"></span>

## Normal work continues. Risks are stopped.

Each item shows two results: a normal operation is successful, and a risky operation is refused.

<div class="fs-cards">
<div class="fs-card">

### Read-only and unauthorized files cannot be changed or deleted

- <span class="fs-yes">As usual</span> Create, read and change files in the authorized work folder.
- <span class="fs-no">Stopped</span> Overwrite or delete a read-only file. Read a private file that is not authorized.

Recorded runs on Windows 0.11.84 and on macOS show both results. On Linux, a read restriction needs Landlock on the host.

[Try it with your own files](protection/file-access.md)

</div>
<div class="fs-card">

### The Agent cannot read keys and browser data

- <span class="fs-yes">As usual</span> Read the project files in the authorized folders.
- <span class="fs-no">Stopped</span> Read the listed folders, such as `.ssh`, `.aws` and the Chrome and Edge user profiles.

The rule applies to paths. If you keep a key in a different location, add that location to the rules.

[See the folders that are protected by default](protection/defaults.md)

</div>
<div class="fs-card">

### Sensitive text is stopped before it goes to the model

- <span class="fs-yes">As usual</span> An ordinary message passes the inspection, and the receiver gets it.
- <span class="fs-no">Stopped</span> A message with a resident ID number is blocked, and the receiver does not get it. You can select a warning or a question instead.

This is the result of the local demonstration on Windows. Content inspection for the Agent that you use needs a separate configuration.

[Run `finsafe demo inspector`](getting-started/demos.md#catch-sensitive-text-before-it-is-sent)

</div>
<div class="fs-card">

### Other websites are read-only. Uploads are stopped.

- <span class="fs-yes">As usual</span> Send data to the model address that you specify. Open other web pages with GET.
- <span class="fs-no">Stopped</span> Send a request with a body to a different website, for example a file upload with POST.

This is an optional configuration. Windows 0.11.87 contains it, and there is no acceptance record with a real Agent yet. An address or a request header can still carry data.

[See the HTTP request rules](protection/network-pii.md#http-request-rules)

</div>
</div>

<span id="get-started"></span>
<span id="agent-integration-guides"></span>
<span id="use-the-agents-you-already-know"></span>

## Keep your Agent

Continue to use your Agent and your login. FinShield starts the Agent and restricts its execution process.

![Codex, Claude Code, Pi, Gemini, Kimi Code, GitHub Copilot, Kilo, Hermes, OpenCode, DeepSeek Harness, WorkBuddy, Qwen, Doubao and more Python / Node.js agent CLIs](../assets/agent-logos/finshield-agent-icons-light.png)

| Platform | Agent | Integration |
| --- | --- | --- |
| Windows | [DSH Desktop](https://github.com/finogeeks/finsafe/blob/main/integrations/dsh/windows/README.md), [OpenCode Desktop](https://github.com/finogeeks/finsafe/blob/main/integrations/opencode/windows/README.md) | Plugin |
| Windows | [WorkBuddy](agents/workbuddy.md), [Hermes Desktop](getting-started/install.md#hermes-desktop) | Start from the FinShield desktop entry |
| Windows | [Codex CLI](agents/codex.md), [Claude Code CLI](agents/claude.md) | Command line |
| Windows | [Kilo CLI](getting-started/install.md#kilo-cli) | Test plugin |
| macOS, Linux | Python / Node.js command-line Agents | Start with `finsafe run` and a policy |

The [compatibility matrix](agents/compatibility.md) gives the supported versions and forms. To protect your own program, see [development and integration](development/README.md).

<span id="enterprise-ai-security-governance-whitepaper"></span>

## Compared with the built-in protection of the Agent

<div class="fs-split">
<div>

Number of scenarios in which the target operation was blocked, in 38 Windows risk scenarios:

| Agent | Built-in protection only | With FinShield |
| --- | --- | --- |
| DSH | 0/38 | 38/38 |
| WorkBuddy | 9/38 | 38/38 |
| Codex CLI | 17/38 | 38/38 |
| Claude CLI | 2/38 | 38/38 |

The source is the [Safety Arena](https://safety.finaios.ai/) of 2026-11-25. The team that develops FinShield maintains this evaluation. The [method](https://safety.finaios.ai/methodology/) and the [source material](https://github.com/finogeeks/agent-safety-arena) are public. The results apply only to the tested Agent versions and configurations. There is no public evaluation for macOS and Linux yet.

</div>
<div class="fs-limits">

**What it does not do**

- In a folder that permits writes, files can still be changed or deleted. FinShield does not make backups.
- A program that you do not start through FinShield is not protected.
- The Windows plugins for DSH and OpenCode use the host network by default and do not inspect the content that goes to the model.
- External MCP servers, browsers and remote services need their own permission controls.
- On Windows, a protected process can still read the screen of the same desktop.

For the full description, see [what is not protected](overview/README.md#what-is-not-protected). If you are not sure that you need FinShield, read [FinShield, a built-in sandbox, Docker or a model gateway](overview/selection-guide.md).

</div>
</div>

## Select your system

<div class="fs-cards fs-cards-three">
<div class="fs-card">

### Windows

An installer with a desktop Widget and a Console. For desktop Agents and command-line Agents.

[Windows installation steps](getting-started/install.md#windows)

</div>
<div class="fs-card">

### macOS

A command-line tool for Apple Silicon. Extract it and start the Agent with `finsafe run`.

[macOS installation steps](getting-started/install.md#macos)

</div>
<div class="fs-card">

### Linux

A command-line tool for x86_64. Install `bubblewrap` first.

[Linux installation steps](getting-started/install.md#linux)

</div>
</div>

After the installation, follow the [protection self-check](protection/verify.md): try one permitted operation and one refused operation.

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
