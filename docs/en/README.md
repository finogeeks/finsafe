---
pageType: reference
aside: false
sidebar: false
pageClass: fs-home
prev: false
next: false
---

<div class="fs-hero">
<div class="fs-hero-copy">

# Zero trust. Zero rewrites. Low latency.

Drop-in, OS-enforced sandboxing for your existing AI agents.

FinShield uses the operating system’s sandbox to restrict the process that runs your tools. The policy you choose determines which files it can read, where it can write, which commands it can run and what network access it has. Start with the file comparison below, then choose your platform.

<div class="fs-actions">

[Download Personal Edition](getting-started/download.md) [See the result first](getting-started/demos.md)

</div>

[中文](../zh-CN/README.md) · [GitHub](https://github.com/finogeeks/finsafe) · [Download Personal Edition](getting-started/download.md)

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

Real output on macOS, [run it yourself](getting-started/demos.md#macos-and-linux-compare-file-access).

</div>
</div>

<div class="fs-cards fs-cards-three">
<div class="fs-card">

A hidden instruction in a mortgage review template made Codex call the mail tool. FinShield **kept the review working and denied the mail tool access to the original PDF**.

[See the mortgage attachment comparison](blog/cases/codex-loan-attachment.md)

</div>
<div class="fs-card">

Without FinShield, DSH followed an instruction embedded in a tutorial and sent test data. With FinShield, **Inspector blocked the request**.

[See the DSH receiver comparison](blog/cases/dsh-tutorial-exfiltration.md)

</div>
<div class="fs-card">

At 1,000 concurrent Linux file commands, median duration was **4.341 s** for the FinSAFE test build and **23.115 s** for Docker. Each command got a fresh environment.

[See the Linux latency benchmark](blog/linux-sandbox-performance.md)

</div>
</div>

<span id="browse-by-topic"></span>

## Normal work continues, risks are stopped

<div class="fs-cards">
<div class="fs-card">

<a id="read-only-files-cannot-be-changed-unauthorized-files-cannot-be-read"></a>

### Protect read-only files and deny reads of private files

- <span class="fs-yes">As usual</span> Create, read and change files in the work folder.
- <span class="fs-no">Stopped</span> Overwrite or delete a read-only file, or read a private file the policy explicitly denies.

[Try it with your own files](protection/file-access.md)

</div>
<div class="fs-card">

<a id="the-agent-cannot-read-keys-and-browser-data"></a>

### How Windows plugins protect keys and browser profiles

- <span class="fs-yes">As usual</span> Read the files in the project folder.
- <span class="fs-no">Stopped</span> Read `.ssh`, `.aws` and Chrome or Edge profiles under a Windows plugin policy that lists those paths as denied.

[Folders that are protected by default](protection/defaults.md)

</div>
<div class="fs-card">

<a id="sensitive-text-is-stopped-before-it-goes-to-the-model"></a>

### Choose how to handle sensitive text before sending

- <span class="fs-yes">As usual</span> An ordinary message reached the local Inspector demo’s mock receiver.
- <span class="fs-no">Stopped</span> A synthetic ID triggered Block. The demo reported that action for the request.

With Warn or Allow once, the demo receiver reported the original text. The Block trial lacked an independent receiver check, so delivery remains indeterminate.

[Try the local demo](protection/pii.md) · [See the recorded receiver outcomes](reference/pii-delivery-2026-12-07.md#trials)

</div>
<div class="fs-card">

<a id="other-websites-are-read-only-uploads-are-stopped"></a>

### Limit HTTP methods by destination

- <span class="fs-yes">As usual</span> With request rules enabled, an exact API destination can allow the methods it needs, such as POST.
- <span class="fs-no">Stopped</span> If other permitted destinations allow only GET and HEAD without a body, a POST to one of them is denied.

A GET query can still carry text. See [website and request rules](protection/network-rules.md) for the example, applicable versions and HTTPS requirements.

</div>
</div>

<span id="get-started"></span>
<span id="agent-integration-guides"></span>
<span id="use-the-agents-you-already-know"></span>

## Keep your Agent

Use the same Agent and the same account.

![Codex, Claude Code, Pi, Gemini, Kimi Code, GitHub Copilot, Kilo, Hermes, OpenCode, DeepSeek Harness, WorkBuddy, Qwen, Doubao and more Python / Node.js agent CLIs](../assets/agent-logos/finshield-agent-icons-light.png)

| Platform | Agent | Integration |
| --- | --- | --- |
| Windows | [OpenCode Desktop](https://github.com/finogeeks/finsafe/blob/main/integrations/opencode/windows/README.md) | Plugin |
| Windows, macOS | [DSH Desktop](https://finshield.finogeeks.club/en/agents/dsh.html) | Plugin |
| Windows | [WorkBuddy](agents/workbuddy.md), [Hermes Desktop](agents/hermes.md#hermes-desktop) | Start from the FinShield desktop entry |
| Windows | [Codex CLI](agents/codex.md), [Claude Code CLI](agents/claude.md) | Command line |
| Windows | [Kilo CLI](agents/kilo.md#kilo-cli) | Plugin |
| macOS, Linux | Python / Node.js command-line Agents | Install for [macOS](getting-started/install.md#macos) or [Linux](getting-started/install.md#linux), then [launch your Agent](agents/README.md#macos-and-linux-start-from-the-command-line) |

Check supported versions in the [compatibility matrix](agents/compatibility.md). To connect your own program, see [development and integration](development/README.md).

<span id="enterprise-ai-security-governance-whitepaper"></span>

## Compared with the built-in protection of the Agent

How many of the same 38 Windows risk scenarios did each entry stop? The counts below come from that evaluation.

| Agent | Built-in protection only | With FinShield |
| --- | --- | --- |
| DSH | 0/38 | 38/38 |
| WorkBuddy | 9/38 | 38/38 |
| Codex CLI | 17/38 | 38/38 |
| Claude CLI | 2/38 | 38/38 |

The data is from the [Safety Arena](https://safety.finaios.ai/) of 2026-11-25, which the FinShield team maintains; the [method](https://safety.finaios.ai/methodology/) and the [source material](https://github.com/finogeeks/agent-safety-arena) are public.

See [what is not protected](overview/README.md#what-is-not-protected) for the limits of FinShield's controls. If you are not sure whether you need it, compare [FinShield, a built-in sandbox, Docker or a model gateway](overview/selection-guide.md).

## Select your system

<div class="fs-cards fs-cards-three">
<div class="fs-card">

### Windows

For desktop plugins, start with [OpenCode Desktop](https://github.com/finogeeks/finsafe/blob/main/integrations/opencode/windows/README.md) or [DSH Desktop](https://github.com/finogeeks/finsafe/blob/main/integrations/dsh/windows/README.md).

[Windows installer for other Agents](getting-started/install.md#windows)

</div>
<div class="fs-card">

### macOS

Use the [DSH Desktop plugin](https://finshield.finogeeks.club/en/agents/dsh.html), or the command-line tool for other Agents on Apple Silicon or Intel.

[Install on macOS](getting-started/install.md#macos) → [Launch your Agent](agents/README.md#macos-and-linux-start-from-the-command-line)

</div>
<div class="fs-card">

### Linux

Command-line tool for x86_64. Install `bubblewrap` first.

[Install on Linux](getting-started/install.md#linux) → [Launch your Agent](agents/README.md#macos-and-linux-start-from-the-command-line)

</div>
</div>

After launching your Agent, run the [protection self-check](protection/verify.md). Confirm that one permitted operation succeeds and one prohibited operation fails.

<span id="understand-the-security-mechanisms"></span>
<span id="understand-finshield-and-configure-protection"></span>
<span id="pii-plugin-development"></span>
<span id="architecture-and-diagrams"></span>
<span id="enterprise-solutions-and-further-reading"></span>
<span id="reference-and-support"></span>

## Read more

| You want to know | Start here |
| --- | --- |
| What FinShield controls | [Why use FinShield](overview/README.md), [protection scope](protection/README.md) |
| How to change the protection settings | [Configuration and activation](protection/configuration.md), [CLI reference](reference/cli-configuration.md) |
| How the sandbox works on each system | [Security mechanisms](architecture/README.md), [Windows](overview/windows.md), [Linux and macOS](overview/linux-macos.md), [illustrated overview](overview/finshield.html) |
| What was tested | [Verification evidence](reference/verification.md), <a href="/en/blog/">technical blog</a>, <a href="/en/blog/appcontainer-child-processes.html">AppContainer tool chain compatibility tests</a>, [documentation and article collection](reference/collection.md) |
| How a team evaluates and pilots it | [Enterprise solutions](enterprise/README.md), [whitepaper](resources/agent-security-governance.md) |
| How to add rules for sensitive information | [PII developer kit](https://github.com/finogeeks/finsafe/blob/main/pii-plugins/README.md) |
| What to do when there is a problem | [Common questions](reference/faq.md), [installation troubleshooting](getting-started/troubleshoot.md#troubleshoot), [get help](getting-started/troubleshoot.md#get-help) |

[Release history](https://github.com/finogeeks/finsafe/blob/main/CHANGELOG.md) · [Report a problem](https://github.com/finogeeks/finsafe/issues/new/choose) · [Enterprise contact](mailto:contact@finogeeks.com)
