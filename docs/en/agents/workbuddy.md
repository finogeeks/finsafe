---
pageType: task
---

<a id="connect-workbuddy-windows"></a>

# Tencent WorkBuddy file protection on Windows with FinShield

[中文](../../zh-CN/agents/workbuddy.md)

Launch Tencent WorkBuddy through FinShield Personal Edition to apply the selected Windows file and system-resource permissions to its protected execution. Keep WorkBuddy's account, models and task interface; this route uses the FinShield desktop entry, not a WorkBuddy plugin.

| Item | Scope |
| --- | --- |
| System | Windows x64 |
| Agent | WorkBuddy desktop. Version and form: [Compatibility](compatibility.md) |
| FinShield | Personal Edition Windows desktop entry. No WorkBuddy plugin |
| Not covered | A window opened from WorkBuddy's own shortcut |

## Choose the protected WorkBuddy entry

Use the Windows [Personal Edition client](../getting-started/download.md) and the launch procedure below. WorkBuddy's own permission settings still apply to its tasks. Opening its ordinary shortcut is a separate launch and does not select the FinShield entry.

For document processing, configure source folders as read-only and an output folder as writable in [Personal Edition settings](../protection/configuration-windows.md). Writable files can still be changed or deleted. Test the selected paths before using original documents.

File permissions and model-request handling are separate controls. Check [network and PII requirements](../protection/network-pii.md) before relying on destination or content rules. Remote connectors and already-running external services retain their own permissions.

## Before you start

- Install WorkBuddy and sign in
- Install Windows FinShield with the [installation guide](../getting-started/install.md#windows)

## Steps

**1 Prepare permissions**

Save the WorkBuddy task you are doing before you prepare or replace the application

When the widget shows `待准备`, choose `开始准备`. In the console, review the access it requests and complete Windows authorization when it asks

Confirm the WorkBuddy install folder in the console. If the folder it found is invalid, set the real install location

Wait until `智能体待命`, then start WorkBuddy

**2 Start**

Expand the Agent list on the widget and select WorkBuddy. Start it from the FinShield entry and wait until it is running

Start the task in a dedicated test workspace. Select the running Agent again later to open the one that is already running

Installed, prepared and protected are three states. A window opened from WorkBuddy's own shortcut is not protected by FinShield

## Check once

Do the [three checks](README.md#check-a-task-and-recover-from-a-failure) with your own temporary files. Look at the tool result and the file contents

## Update and removal

Follow [Update and uninstall](../protection/lifecycle.md#update-and-uninstall). Save the task first. Updating or removing FinShield, and updating WorkBuddy, are two operations. After a change, check preparation again and start from the protected entry

## Common problems

| What you see | What to do |
| --- | --- |
| WorkBuddy is missing, or the path is invalid | Check the real install folder in the console |
| It stays on `待准备` | Finish preparation and read the authorization result |
| A window is open, but you are not sure it is protected | Check the launch entry and the real process, then do the allowed and denied file checks |
| A task is blocked | Check the selected folder and the authorization, then try again with test data |

More cases are in [Troubleshoot first use](../getting-started/troubleshoot.md). Report through [Get help](../getting-started/troubleshoot.md#get-help)

> **Limits**
>
> - A window opened from WorkBuddy's own shortcut is not protected by FinShield
