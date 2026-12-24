---
pageType: task
---

# AI-assisted integration: guide an AI coding agent

<a id="integrate-with-ai"></a>

[中文](../../zh-CN/development/ai-integration.md)

For AI-assisted integration with FinShield, give your AI coding agent the operating system, FinShield and Agent versions, target application and existing configuration. Ask it to read the matching public guides before proposing integration steps.

You can copy the prompt below. Afterward, check the configuration with a real file read or write

## Documents to give the agent

Start with the [English documentation index](https://finshield.finogeeks.club/en/llms.txt), then read individual pages for the task. Give tools complete site URLs, so each link keeps the context of its page

| Entry | Purpose |
| --- | --- |
| [Language entry](https://finshield.finogeeks.club/llms.txt) | Use it to select English or Chinese |
| [Developer topic index](https://finshield.finogeeks.club/en/development/llms.txt) | Use it to select documents for the integration task |
| [Full English text](https://finshield.finogeeks.club/en/llms-full.txt) | Read it offline, or when you process documents in bulk |
| [Machine-readable catalog](https://finshield.finogeeks.club/docs.json) | Use it to select document URLs for tools |

These entries are published with the matching website release. If an entry does not open, use another index or Markdown page, and record what is missing. For a long task, read pages as you need them, and do not include the full text of unrelated platforms

The text bundle contains the current documentation bodies. Historical snapshots list source links only. Images and external links still need network access

The machine catalog states the language, the page summary, the content kind, the canonical page, and the matching Markdown. When a standalone diagram has no Markdown, that field is `null`

## Confirm the platform, version, and support status first

**1 Write down the environment**

Record the operating system, the architecture, the FinShield version, and the Agent version. Record whether the form is CLI, desktop, or plugin. Also record the task and the configuration entry you already have

**2 Ask the agent to read compatibility first**

Ask it to read the [compatibility matrix Markdown](https://finshield.finogeeks.club/en/agents/compatibility.md) first. It must separate released integrations, test releases, evaluation evidence, and examples only

**3 Confirm the configuration before you reuse a Windows CLI result**

A Windows CLI result does not apply on its own to a desktop edition, an IDE, or Linux and macOS. The Windows CLI example also needs an effective configuration that is already prepared. If you do not know the configuration path, read [Prepare and start](integration-cli-example.md#prepare-and-start) first

The public guides do not include one configuration lookup or creation flow for every installation. When the path is still unknown, do not let the agent fill the steps with a path it guessed

## Give the agent the task prompt

Replace the text in brackets with your environment before you use the prompt. The prompt first produces a plan you can check. When you later run the steps, follow the permissions you already gave and the product's normal authorization

```text
Help me integrate FinShield.
Environment: [OS/architecture]; FinShield: [version].
Agent/application: [name, version and form]. Goal: [specific task].
Configuration target: [existing supported entry; no secrets; write "not obtained" if unknown].

Read first:
https://finshield.finogeeks.club/en/llms.txt
https://finshield.finogeeks.club/en/agents/compatibility.md
https://finshield.finogeeks.club/en/development/integration-guide.md
https://finshield.finogeeks.club/en/reference/cli-configuration.md

Choose a matching documented entry. List prerequisites, version scope and sources.
Give minimal steps, paths to replace, allowed/denied tests and cleanup.
If the configuration is unavailable, list missing information and the support route.
Do not present a placeholder path as a usable configuration.
Record unexecuted steps, actual results and missing conditions separately.
Do not guess interfaces, expand permissions or bypass normal authorization.
When permission is needed, explain the operation and its scope.
```

## Check what the agent produced

- Use the [Windows CLI integration example](integration-cli-example.md) to check the real EXE, the selected configuration, and the execution process
- Use an effective configuration that is already prepared. If the file exists, or the query exit code is 0, still read `prepare check` and confirm that `result` is `same`
- In a dedicated test directory, check three results: an allowed write succeeds, a change in the read-only directory is denied, and a denied read is denied
- Save the original error, and inspect the file state on its own
- A verbal refusal, a missing path, or a failed launch is not a blocked operation. Read the tool result and the file contents
- File checks show file permissions. To check Inspector or PII, read the [Inspector Markdown](https://finshield.finogeeks.club/en/architecture/inspector.md) and confirm that the real request uses that path

## What you can give the agent

Use synthetic text and redacted diagnostics. Do not put real customer data, secrets, or sensitive conversations in the prompt. Public technical material describes supported integration entries

Enterprise deployment, management interfaces, and authorization procedures come with the project delivery. When you need them, contact the team through [enterprise solutions](https://finshield.finogeeks.club/en/enterprise/) and confirm the scope. After an upgrade, check the applicable versions again, and repeat the checks for this integration

After the agent cites a document, confirm that the generated command actually ran
