---
pageType: task
---

<a id="hermes-desktop"></a>

# Connect Hermes Desktop (Windows)

[中文](../../zh-CN/agents/hermes.md)

On Windows, you can use the FinShield Git plugin or start Hermes Desktop from the FinShield desktop entry. Both routes protect the execution Host in AppContainer. The desktop window runs outside the sandbox.

| Item | Scope |
| --- | --- |
| System | Windows x64 |
| Agent | Hermes Desktop. The console and the widget find registered MSIX installs and source installs |
| FinShield | Standalone install. Finish [Windows installation and preparation](../getting-started/install.md#windows) first |
| Not covered | Hermes CLI on macOS and Linux |

For the plugin, see the [Git installation guide](https://github.com/finogeeks/finsafe/tree/main/integrations/hermes/windows#readme). It requires Hermes 0.23.1 or later. The steps below use the standalone client and require no plugin.

## Before you start

- Install Hermes Desktop separately first
- Install standalone Windows FinShield and finish preparation with the [installation guide](../getting-started/install.md#windows)

## Steps

**1 Confirm the program**

In the console or the widget, confirm the selected program and the native profile

**2 Start**

Start it from the FinShield secure launch entry. To return to a desktop that is already open, use `打开`

## Check once

Do the [three checks](README.md#check-a-task-and-recover-from-a-failure) with your own temporary files

> **Limits**
>
> - For Hermes CLI on macOS and Linux, use the current release's command-line help and the policy examples. Do not use these Windows desktop steps
> - Without the plugin enabled, start Hermes from FinShield. Opening Hermes directly will not enable protection.
