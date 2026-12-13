---
pageType: task
---

<a id="hermes-desktop"></a>

# Connect Hermes Desktop (Windows)

[中文](../../zh-CN/agents/hermes.md)

Start it from the FinShield desktop entry. You do not need the experimental plugin. The execution Host is protected: it runs in AppContainer. The desktop window stays outside AppContainer and only connects to the Host

| Item | Scope |
| --- | --- |
| System | Windows x64 |
| Agent | Hermes Desktop. The console and the widget find registered MSIX installs and source installs |
| FinShield | Standalone install. Finish [Windows installation and preparation](../getting-started/install.md#windows) first |
| Not covered | Hermes CLI on macOS and Linux, and the experimental Hermes plugin |

The separate [preview Git plugin](https://github.com/finogeeks/finsafe/tree/main/integrations/hermes/windows) is described in its README.

## Before you start

- Install Hermes Desktop separately first
- Install standalone Windows FinShield and finish preparation with the [installation guide](../getting-started/install.md#windows)

## Steps

**1 Confirm the program**

In the console or the widget, confirm the selected program and the native profile

**2 Start**

Start it from the FinShield secure launch entry. To return to a desktop that is already open, use `打开`

Hermes opened from its own entry is not protected by FinShield

## Check once

Do the [three checks](README.md#check-a-task-and-recover-from-a-failure) with your own temporary files

> **Limits**
>
> - For Hermes CLI on macOS and Linux, use the current release's command-line help and the policy examples. Do not use these Windows desktop steps
> - Hermes opened from its own entry is not protected by FinShield. This desktop entry does not use the experimental plugin
