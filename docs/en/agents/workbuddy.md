---
pageType: task
---

# Connect WorkBuddy (Windows)

[中文](../../zh-CN/agents/workbuddy.md)

Start it from the desktop entry. WorkBuddy keeps its own account, models and task UI. FinShield limits the execution path with the authorization and configuration you select

| Item | Scope |
| --- | --- |
| System | Windows x64 |
| Agent | WorkBuddy desktop. Version and form: [Compatibility](compatibility.md) |
| FinShield | Windows desktop entry. No WorkBuddy plugin |
| Not covered | A window opened from WorkBuddy's own shortcut |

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
