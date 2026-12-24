---
pageType: article
---

# Agent sandbox FAQ: FinShield setup and protection limits

<a id="common-questions"></a>

[中文](../../zh-CN/reference/faq.md) · [Documentation](../README.md)

For FinShield protection, start the Agent through a supported plugin, desktop launcher or CLI entry and check the actual execution process and its file permissions. Installation alone does not place an existing Agent process in the sandbox. Use this Agent sandbox FAQ for setup, default limits and removal, with [background reading on AI safety, Agent safety and sandboxes](background-questions.md) for concepts.

## Installation and everyday use

### Which operating systems does FinShield support?

Windows x64 has an installer, a desktop application and Agent plugins. macOS supports the DSH Desktop plugin and CLI tools for Apple Silicon or Intel. Linux x86_64 GNU uses the CLI. See the [installation guide](../getting-started/install.md).

### Should my Agent use a plugin, desktop launcher or command line?

On Windows, use the plugin for DSH Desktop or OpenCode Desktop, the desktop launcher for WorkBuddy or Hermes Desktop, and the command line for Codex CLI or Claude Code CLI. On macOS, DSH Desktop supports the same plugin package as Windows. Other macOS Agents and Linux use `finsafe run` with your selected policy. See the [Agent compatibility matrix](../agents/compatibility.md).

### Does installing FinShield automatically protect my existing Agent?

No. Only execution started through FinShield gets its protection. On Windows, follow the plugin’s instructions to restart the Agent, use the FinShield desktop launcher, or start the Agent through its protected CLI entry. For DSH on macOS, follow the [plugin guide](https://finshield.finogeeks.club/en/agents/dsh.html). For other macOS Agents and Linux, launch with `finsafe run` and your policy. See the [installation guide](../getting-started/install.md).

### Do I need an Agent or an account to try it?

No. On Windows, try the file test in PowerShell or run `finsafe demo inspector` if your installation includes it. On macOS or Linux, run `./finsafe --visual` from the extracted directory to open the file comparison. See the [no-account demos](../getting-started/demos.md).

### The page says protected. How do I check file restrictions?

On Windows, try deleting test files in writable and read-only directories through FinShield. In ordinary PowerShell, check that only the file in the writable directory disappeared. On macOS and Linux, the project brief should open with protection off and on, the salary sample only with protection off. See the [Windows deletion test](../getting-started/demos.md#clean-up-a-cache-keep-protected-data) and the [macOS and Linux file comparison](../getting-started/demos.md#macos-and-linux-compare-file-access).

### Is disabling a plugin the same as uninstalling FinShield?

No. The DSH plugin is available on Windows and macOS. Disabling it does not release restrictions on a running protected Host; reopen DSH as the [plugin guide](https://finshield.finogeeks.club/en/agents/dsh.html#documentation-and-support) directs. Native installation and retained data are separate. For standalone packages, see [updates and removal](../protection/lifecycle.md#update-and-uninstall).

### Why does the macOS or Linux archive report an older version than the release?

A release can reuse a CLI artifact. In that release's `release.json`, find your archive by name and read `artifact_version` for the version inside. Compare it with `finsafe --version`. Dated examples are in the [platform records](platform-records.md).

## Choosing FinShield and understanding protection {#finshield}

### My Agent already has a sandbox. Why add FinShield, and what gap does it fill? {#25-my-agent-already-has-a-sandbox-why-add-finshield-and-what-gap-does-it-fill}

It depends on which operations your sandbox stops. In the 2026-11-25 Windows evaluation, native Codex CLI prevented the target operation in 8/8 data scenarios and 0/13 system scenarios. The FinShield configuration prevented it in 13/13 system scenarios. These counts apply to the Agent versions and configurations tested. The team that develops FinShield maintains the evaluation. See the [selection guide](../overview/selection-guide.md) and [results by scenario type](https://github.com/finogeeks/finsafe/blob/f7f9c4194cf0188d8b9e9990551a04f124a62ee1/docs/en/reference/whitepaper.md#32-coverage-by-safety-area).

### Operating systems already have AppContainer and Seatbelt. What product value does FinShield add? {#26-operating-systems-already-have-appcontainer-and-seatbelt-what-product-value-does-finshield-add}

It depends on your platform. FinShield uses the operating system’s isolation mechanisms to start a supported Agent with the resource permissions you choose. On Windows you can use a plugin, desktop launcher or CLI. macOS also has a DSH Desktop plugin. For other macOS Agents and Linux, select a policy at the command line. See the [platform overview](../overview/README.md).

### Why constrain an Agent on the existing computer instead of moving the task into a VM or remote environment? {#27-why-constrain-an-agent-on-the-existing-computer-instead-of-moving-the-task-into-a-vm-or-remote-environment}

If the task needs files, tools or applications already on your computer, FinShield can limit a supported Agent’s access there. If the task needs its own operating-system kernel, consider a VM. See the [selection guide](../overview/selection-guide.md).

### Does FinShield replace, complement or combine with the native sandbox? Which layer enforces which rules? {#28-does-finshield-replace-complement-or-combine-with-the-native-sandbox-which-layer-enforces-which-rules}

It depends on the integration. The Agent can control tool calls, FinShield limits the local execution process, and remote services enforce their own account permissions. FinShield authorization, the Agent’s tool confirmation and content approval are three separate decisions. See [which approval you are giving](../protection/configuration.md#which-approval-am-i-giving) and the [selection guide](../overview/selection-guide.md).

### How can I compare FinShield protection, integrations, platforms and results? {#29-where-are-the-differences-protection-scope-agent-integration-platforms-policy-management-or-verifiable-results}

Start with the operation you need to control. Match your Agent and platform, then look for a test of that operation. In the 2026-11-25 Windows evaluation, each of four Agents with FinShield prevented the target operation in 38/38 scenarios, for the Agent versions and configurations tested. The team that develops FinShield maintains the evaluation. See the [platform comparison and evaluation results](../overview/README.md).

### When is FinShield worth using, and when is an existing solution enough? {#30-when-is-finshield-worth-using-and-when-is-an-existing-solution-enough}

Check whether your current setup enforces the permissions you need. Try a task that should succeed and an operation that should be blocked. If your setup handles both and meets your deployment needs, keep it. If a supported Agent still has access you need to restrict, evaluate FinShield with the same task. See the [selection guide](../overview/selection-guide.md).

### What does FinShield not solve, and which capabilities are not enabled by default? {#31-what-does-finshield-not-solve-and-which-capabilities-are-not-enabled-by-default}

FinShield limits resource access. It cannot check that a model’s answer is correct or restore a deleted file. Files the Agent can write can still be changed or deleted. The DSH plugin on Windows and macOS, and the OpenCode Desktop plugin on Windows, use host networking by default, without website filtering, HTTPS inspection or PII redaction. See the [default protections](../protection/defaults.md).

### If Agent vendors keep improving native sandboxes, what is FinShield's long-term value? {#32-if-agent-vendors-keep-improving-native-sandboxes-what-is-finshields-long-term-value}

If an Agent’s own sandbox already meets your access requirements, it can be enough. If you use several supported Agents, check whether FinShield can enforce the file and resource permissions you need for each one as versions change. See the [Agent compatibility matrix](../agents/compatibility.md).

For more on AI safety, Agent safety and sandboxes, see [Background questions](background-questions.md).
