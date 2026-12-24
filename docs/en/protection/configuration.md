---
pageType: capability
---

<a id="change-and-apply-settings"></a>

# Apply AI agent sandbox policy changes in FinShield

[中文](../../zh-CN/protection/configuration.md)

To apply AI agent sandbox policy changes in FinShield, complete your entry’s activation workflow and restart the execution process. Confirm the new rule with a real operation.

The DSH plugin, the OpenCode plugin, the Windows PII example, and the macOS and Linux CLI each have their own configuration, and one does not replace another

## Choose your entry {#choose-the-activation-workflow}

<a id="currently-documented-entry-points"></a>

| Entry | Where you change it | What you do after the change |
| --- | --- | --- |
| Windows standalone install (personal desktop and CLI) | The console of this install, or its Candidate file. See the [Windows steps](configuration-windows.md) | Generate the configuration, finish preparation and authorization, stop the old Agent process, and start again from the protected entry |
| DSH plugin, Windows only | The FinShield page in DSH | Finish installation and authorization as prompted, exit and reopen, then read the protection state of the new session |
| OpenCode plugin, Windows only | **Settings > FinShield** | Finish preparation and authorization as prompted, save your work, and exit and reopen. The new execution Host must show that it is protected |
| Windows external PII example | The matching redactor example, plus the Candidate of the selected install | Generate the configuration, finish network and TLS authorization, then refresh Inspector. See [how a PII example becomes effective](configuration-fields.md#how-saved-configuration-becomes-effective) |
| macOS and Linux personal CLI | The wrapper YAML for the next `finsafe --policy` launch. See the [macOS and Linux steps](configuration-macos-linux.md) | Start a new `run` or `self-confine`. There is no `prepare`, `materialize`, or reload here |
| Managed and SaaS | The administrator policy and interface delivered for this deployment | Follow the instructions for this deployment. Personal or plugin results cannot accept it |

On Windows, `candidate.yaml` stores the settings you want, and `effective.yaml` is generated for runtime. Do not edit Effective. The personal edition and each plugin use different directories, so confirm which file this launch selects. See [where each entry keeps its configuration](configuration-fields.md#public-entries)

If your entry has no public steps for a change, [get help](../getting-started/troubleshoot.md#get-help). Do not try old parameters or edit a generated file

## Where the setting is {#what-each-state-proves}

| State | What it tells you | What you still check |
| --- | --- | --- |
| Saved | The setting you want is stored. On Windows, this file is Candidate | Generation or apply can still fail |
| Generated or selected | Windows has generated Effective, or the macOS or Linux launch has selected a policy file | The file can exist before preparation is done, and it does not show which file the old process loaded |
| Prepared | Authorization and preparation are done | Which process started with it. Prepare again after a permission change |
| Result seen | A real Agent operation showed the expected file or network result | Only this operation, this entry, and these versions |

Windows `prepare check` compares the preparation state with the selected Effective. Only `same` in `result` is a match. Exit code 0 only means the query finished. The [CLI reference](../reference/cli-configuration.md#identify-the-command-version-and-configuration-target) explains `result` and `differences`. No command reports which policy version a running Agent is using

## Which processes use the new setting {#activation-scope}

A save does not change a running process. Restart the process that runs the tools: the Host, the server, or the CLI process. A reopened UI or a new chat is not enough, because a new UI can still reach the old server

- **macOS and Linux personal CLI:** After the save, the old `run` still writes files under the old policy. A new `run` uses the new policy, and on macOS a new `self-confine` does too
- **Windows console, plugins, and file settings:** After you generate the configuration and finish preparation and authorization, exit and reopen as the guide says, or restart the protected server
- **Windows external PII:** After `app tls-inspector --refresh`, later requests use the new content settings. A request in progress keeps the previous settings
- **Existing connections and remote jobs:** A successful refresh does not show that an old connection has closed or that a remote job has stopped. To change them, reconnect or restart as that entry requires

The evidence for each item, and what is not yet measured, is in [existing processes, new processes, and connections](configuration-fields.md#existing-processes-and-connections)

## Confirm that the setting changed {#confirm-one-changed-setting}

In a temporary test session, restart the process that runs the tools. Have the Agent do one allowed operation and one operation that this rule affects, then read the file or the receiver as in [Check that protection works](verify.md#verify-permission-scope). If the model only refuses in words and does not call a tool, this check is not done. To keep a record, follow the [five-step checklist](configuration-fields.md#confirm-steps)

## What each confirmation approves {#which-approval-am-i-giving}

OS or FinShield authorization, the Agent's own tool confirmation, and request approval after a PII finding are three separate decisions. One does not stand in for another. After the sandbox is configured, the Agent can still ask under its own rules. Do not turn off the Agent's confirmations to see whether a setting is active. See the table in [what each confirmation approves](configuration-fields.md#what-each-confirmation-approves)

## If application fails {#if-application-fails}

| What you see | What to do |
| --- | --- |
| Save or generation fails | Keep the original error, and confirm which step failed before you launch. When the PII script has saved Candidate and generation fails, Effective still has its previous contents. Fix the cause and run again, or restore the matching backup |
| Not prepared yet, or the preparation result differs | Return to this install's authorization entry and check the expected scope. An Effective file on disk is not enough. Do not grant the whole disk to pass the check |
| Inspector refresh fails, or Inspector reports that it is not running | Save and generation may already have succeeded. "Not running" does not start Inspector, and it does not show that authorization is done. After preparation, start normally from the protected entry |
| The setting is saved, and the old session is unchanged | Check the selected install and process, then restart, exit and reopen, or refresh Inspector. Saving again or opening a new chat does not make it active |
| The Agent asks for confirmation again, or macOS or Linux fails to start | Handle the Agent confirmation as usual. When startup fails, keep the policy path and the diagnostics, and meet the platform prerequisites. There is no weaker-confinement fallback here |
| The macOS or Linux wrapper YAML does not parse | The program does not start. Correct this file, or start again with the previous valid policy. Do not set `allow_fallback: true` to start. The measured error is in the [macOS and Linux steps](configuration-macos-linux.md) |

When you cannot tell how to recover, [get help](../getting-started/troubleshoot.md#get-help) and include redacted versions, paths, the result of each step, and the error.

## Where the steps and fields are

<a id="windows-cli-configuration"></a><a id="edit-windows-candidate"></a><a id="prepare-windows-configuration"></a><a id="personal-cli-on-macos-and-linux"></a><a id="measured-macos-sequence"></a><a id="file-permission-fields"></a><a id="network-and-pii-fields"></a><a id="resource-fields"></a><a id="platform-evidence"></a><a id="how-saved-configuration-becomes-effective"></a>

| What you need | It is here |
| --- | --- |
| Windows standalone install: find the configuration, add a rule for a test directory, finish preparation, and read the result | [Windows steps](configuration-windows.md) |
| The steps for the macOS and Linux personal CLI, and the results of December 3 | [macOS and Linux steps](configuration-macos-linux.md) |
| Field meanings, resource records for each platform, the PII example order, version notes, and [one historical prompt](configuration-fields.md#version-and-one-historical-prompt) | [Configuration fields and activation tables](configuration-fields.md) |

> **Limits**
>
> - The 2026-12-03 measurement covered the macOS personal CLI, Codex host-network, and `run` in Linux Docker. Windows plugins, Windows PII, managed deployments, SaaS, and Landlock on public linux-x64 were not rerun
> - There is no general hot reload, and no measured result for immediate permission revocation on a running task
