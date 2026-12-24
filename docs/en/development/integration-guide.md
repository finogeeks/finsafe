---
pageType: task
---

# Agent CLI integration: choose an execution route

<a id="integration-routes--cli-example"></a>

[中文](../../zh-CN/development/integration-guide.md)

For Agent CLI integration, use FinShield to launch your own command as a protected process with a configuration that matches the platform and release. For an existing Agent, follow its plugin, desktop or CLI guide. Extend sensitive-text detection separately with the PII developer kit.

First use the table below to choose a route. To integrate your own desktop application, also plan three things: how the host starts a protected process, how it handles process exit, and how it updates components

Before you start, check the installed product version and its [configuration interfaces](../reference/cli-configuration.md). Agent version evidence is in the [compatibility matrix](../agents/compatibility.md). The Windows commands and file checks are in the [Windows CLI integration example](integration-cli-example.md). Finish the configuration and preparation on that page before you run the commands

## Choose a route

| Goal | Open this | Confirm after you integrate |
| --- | --- | --- |
| Protect a supported Agent | Open its [Agent guide](../agents/README.md), and prefer a released plugin or desktop entry | Confirm that the execution Host is protected, and confirm what the current configuration allows |
| Run Codex or Claude from a terminal | Open the [Codex CLI](../agents/codex.md) guide or the [Claude Code CLI](../agents/claude.md) guide | Confirm that the Codex TUI connects to the protected server. Confirm that Claude's tools and shell work in the target environment |
| Wrap your own command or tool | Use a CLI that matches the platform, the release, and the configuration. The Windows template is the [Windows CLI integration example](integration-cli-example.md) | Check the program, dependencies, configuration directories, file access, network access, child processes, and exit behavior |
| Add native protection to your desktop product | Identify the host process, the execution process, and the update flow, then confirm the SDK and delivery versions | Confirm the adaptation, authorization, status, and lifecycle agreements. It is not sufficient to change only the integration name |
| Add sensitive-data detection or redaction | Open the [Windows PII kit](https://github.com/finogeeks/finsafe/blob/main/pii-plugins/README.md) | Confirm that real requests pass the inspection path, confirm how findings affect sending, and check the plugin license |
| Get enterprise management and organizational delivery | Open [enterprise solutions](../enterprise/README.md) | Contact the team and confirm the environment, the pilot scope, the license, and the delivery requirements |

Linux and macOS CLI examples differ from the Windows effective-configuration entry. Choose with the [platform conditions](../overview/linux-macos.md) and the matching [install guide](../getting-started/install.md). Do not swap the policy files, and do not run the Windows commands unchanged on Linux or macOS

## Which processes are protected

An ordinary terminal passes an authorized configuration and a command to the FinShield CLI. The CLI then starts the protected process and the tool child processes that this task creates

```mermaid
flowchart LR
    T[Ordinary terminal or host] --> F[FinShield CLI]
    F --> P[Protected command process]
    P --> C[Tool children created by this task]
```

The ordinary terminal, a separate updater, or a desktop process that is already running does not join this protection because of the call. If the program hands work to an existing external service, confirm that service's identity and permissions on their own. Check a successful connection and a protected execution process as two separate results

## The SDK and PII do different work

DSH and OpenCode plugins call native modules through the public [FinSAFE Node SDK](https://www.npmjs.com/package/@finogeeks2026/finsafe-sdk). A new desktop host must match the SDK, native component, and application versions. It must also handle authorization, status, and lifecycle

Do not depend on internal request structures that are not published. When you need this adaptation, [contact the team and confirm the integration scope](../enterprise/README.md) first

A PII plugin receives text that is already selected. It returns findings, and it can also return edits. It does not start the Agent, and it does not grant permissions

Local development and real product integration are in the [PII kit](https://github.com/finogeeks/finsafe/blob/main/pii-plugins/README.md) and the [redactor example](https://github.com/finogeeks/finsafe/blob/main/pii-plugins/examples/redactor/README.md). Check the license before commercial use. Parameters, activation rules, and evidence records are in [CLI and configuration reference](../reference/cli-configuration.md)

A problem report includes the product, platform, and application versions, and the actual entry. Also include the redacted configuration scope, the original error, and the allowed and denied results

## Where the example steps are

<a id="minimal-windows-cli-integration"></a>

| What you need | It is here |
| --- | --- |
| Install, prepare, and start PowerShell on a standalone Windows x64 install | [Prepare and start](integration-cli-example.md#prepare-and-start) |
| Check files inside the protected process | [Check inside the protected process](integration-cli-example.md#check-inside-the-protected-process) |
| Clean up, and switch to your own program | [Clean up](integration-cli-example.md#clean-up) |
