---
pageType: article
---

# Common questions

[中文](../../zh-CN/reference/faq.md) · [Documentation](../README.md)

Find answers about installing FinShield, checking its protection and deciding when to use it, with [background reading on AI safety, Agent safety and sandboxes](background-questions.md).

## Installation and everyday use

### Which operating systems does FinShield support?

It depends on your CPU. Windows x64 has an installer, a desktop application and Agent plugins. Apple Silicon Macs and x86_64 GNU/Linux systems use command-line archives. There is no Intel Mac package in v0.11.87. See the [installation guide](../getting-started/install.md).

### Should my Agent use a plugin, desktop launcher or command line?

It depends on which Agent you use. On Windows, use the plugin for DSH Desktop or OpenCode Desktop, the desktop launcher for WorkBuddy or Hermes Desktop, and the command line for Codex CLI or Claude Code CLI. On macOS and Linux, the command line is the only route. Use `finsafe run` with your selected policy. See the [Agent compatibility matrix](../agents/compatibility.md).

### Does installing FinShield automatically protect my existing Agent?

No. Only execution started through FinShield gets its protection. On Windows, follow the plugin’s instructions to restart the Agent, use the FinShield desktop launcher, or start the Agent through its protected CLI entry. On macOS and Linux, launch it with `finsafe run` and your policy. See the [installation guide](../getting-started/install.md).

### Do I need an Agent or an account to try it?

No. On Windows, try the file test in PowerShell or run `finsafe demo inspector` (available from v0.11.85). On macOS or Linux, run `./finsafe --visual` from the extracted directory to open the file comparison. See the [no-account demos](../getting-started/demos.md).

### The page says protected. How do I check file restrictions?

It depends on your platform. On Windows, try deleting test files in writable and read-only directories through FinShield. In ordinary PowerShell, check that only the file in the writable directory disappeared. On macOS and Linux, the project brief should open with protection off and on, the salary sample only with protection off. See the [Windows deletion test](../getting-started/demos.md#clean-up-a-cache-keep-protected-data) and the [macOS and Linux file comparison](../getting-started/demos.md#macos-and-linux-compare-file-access).

### Is disabling a plugin the same as uninstalling FinShield?

No. Agent plugins are available on Windows only. Disabling one leaves the native FinShield installation in place and a running protected Host stays confined. Use Windows Settings to uninstall FinShield. On macOS and Linux, finish protected tasks, then remove the extracted program directory. See [updates and removal](../getting-started/install.md#update-and-uninstall).

### Why does the macOS or Linux archive report an older version than the release?

It depends on which build the release packages. Release v0.11.87 (2026-12-04) reused CLI 0.11.48 for both macOS and Linux. In the v0.11.87 `release.json`, find your archive by name and read `artifact_version` for the version inside. See the [v0.11.87 manifest](https://github.com/finogeeks/finsafe/releases/download/v0.11.87/release.json).

## Choosing FinShield and understanding protection {#finshield}

### My Agent already has a sandbox. Why add FinShield, and what gap does it fill? {#25-my-agent-already-has-a-sandbox-why-add-finshield-and-what-gap-does-it-fill}

It depends on which operations your sandbox stops. In the 2026-11-25 Windows evaluation, native Codex CLI prevented the target operation in 8/8 data scenarios and 0/13 system scenarios. The FinShield configuration prevented it in 13/13 system scenarios. These counts apply to the Agent versions and configurations tested. The team that develops FinShield maintains the evaluation. See the [selection guide](../overview/selection-guide.md) and [results by scenario type](whitepaper.md#32-coverage-by-safety-area).

### Operating systems already have AppContainer and Seatbelt. What product value does FinShield add? {#26-operating-systems-already-have-appcontainer-and-seatbelt-what-product-value-does-finshield-add}

It depends on your platform. FinShield uses the operating system’s isolation mechanisms to start a supported Agent with the resource permissions you choose. On Windows you can use a plugin, desktop launcher or CLI. On macOS and Linux you select a policy at the command line. See the [platform overview](../overview/README.md).

### Why constrain an Agent on the existing computer instead of moving the task into a VM or remote environment? {#27-why-constrain-an-agent-on-the-existing-computer-instead-of-moving-the-task-into-a-vm-or-remote-environment}

It depends on where the task needs to run. If it needs files, tools or applications already on your computer, FinShield can limit a supported Agent’s access there. If the task needs its own operating-system kernel, consider a VM. See the [selection guide](../overview/selection-guide.md).

### Does FinShield replace, complement or combine with the native sandbox? Which layer enforces which rules? {#28-does-finshield-replace-complement-or-combine-with-the-native-sandbox-which-layer-enforces-which-rules}

It depends on the integration. The Agent can control tool calls, FinShield limits the local execution process, and remote services enforce their own account permissions. FinShield authorization, the Agent’s tool confirmation and content approval are three separate decisions. See [which approval you are giving](../protection/configuration.md#which-approval-am-i-giving) and the [selection guide](../overview/selection-guide.md).

### How can I compare FinShield protection, integrations, platforms and results? {#29-where-are-the-differences-protection-scope-agent-integration-platforms-policy-management-or-verifiable-results}

It depends on the operation you need to control. Match your Agent and platform, then look for a test of that operation. In the 2026-11-25 Windows evaluation, each of four Agents with FinShield prevented the target operation in 38/38 scenarios, for the Agent versions and configurations tested. The team that develops FinShield maintains the evaluation. See the [platform comparison and evaluation results](../overview/README.md).

### When is FinShield worth using, and when is an existing solution enough? {#30-when-is-finshield-worth-using-and-when-is-an-existing-solution-enough}

It depends on whether your current setup enforces the permissions you need. Try a task that should succeed and an operation that should be blocked. If your setup handles both and meets your deployment needs, keep it. If a supported Agent still has access you need to restrict, evaluate FinShield with the same task. See the [selection guide](../overview/selection-guide.md).

### What does FinShield not solve, and which capabilities are not enabled by default? {#31-what-does-finshield-not-solve-and-which-capabilities-are-not-enabled-by-default}

It depends on what you want to protect. FinShield limits resource access. It cannot check that a model’s answer is correct or restore a deleted file. Files the Agent can write can still be changed or deleted. The DSH and OpenCode Desktop plugins (Windows only) use host networking by default, without website filtering, HTTPS inspection or PII redaction. See the [default protections](../protection/defaults.md).

### If Agent vendors keep improving native sandboxes, what is FinShield's long-term value? {#32-if-agent-vendors-keep-improving-native-sandboxes-what-is-finshields-long-term-value}

It depends on what your Agents’ own sandboxes cover. If one already meets your access requirements, it can be enough. If you use several supported Agents, check whether FinShield can enforce the file and resource permissions you need for each one as versions change. See the [Agent compatibility matrix](../agents/compatibility.md).

For more on AI safety, Agent safety and sandboxes, see [Background questions](background-questions.md).
