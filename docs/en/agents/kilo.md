---
pageType: task
---

<a id="kilo-cli"></a>

# Connect Kilo CLI (Windows)

[中文](../../zh-CN/agents/kilo.md)

Test plugin. After you install it, the plugin prepares its own native program and policy, then offers a protected restart

| Item | Scope |
| --- | --- |
| System | Windows x64 |
| Agent | Kilo CLI `7.8.27`, local interactive TUI |
| FinShield | Test plugin `@finogeeks2026/finshield-kilo@0.11.1-debug.6`, with native program `0.11.1` |
| Not covered | `kilo run`, remote attach, daemon workspaces, mini mode, Kilo Desktop, the VS Code extension, Linux, macOS |

## Before you start

- Save your work and exit Kilo

## Steps

**1 Install this test version**

```powershell
kilo.cmd plugin @finogeeks2026/finshield-kilo@0.11.1-debug.6 --global --force
```

**2 Reopen Kilo in the project folder**

The plugin prepares its own native install and policy, and requests Windows authorization when it needs to. When preparation is finished, it offers a protected restart

Choose **Later** to keep the current ordinary session. If preparation is already finished, activating the plugin can restart Kilo

## Check once

Open **FinShield** in Kilo's command palette. Check the preparation progress and whether the current process is protected. Then do the [three checks](README.md#check-a-task-and-recover-from-a-failure) with your own temporary files

## Update and removal

After an update, close Kilo and open it again. If you only disable the plugin and enable it again, it can keep an old callback. Update with the same installation scope

Disabling the plugin leaves a process that is already running confined. Removing the plugin and uninstalling native FinShield are separate

> **Limits**
>
> - This is test plugin `0.11.1-debug.6`, not a stable marketplace release
> - Acceptance of session restore and exit is not complete. Before you rely on them, try them in your own workflow
> - `kilo run`, remote attach, daemon workspaces, mini mode, Kilo Desktop, the VS Code extension, Linux and macOS are outside this page
