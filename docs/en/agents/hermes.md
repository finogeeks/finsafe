---
pageType: task
---

<a id="hermes-desktop"></a>

<a id="connect-hermes-desktop-windows"></a>

# Hermes Desktop sandbox on Windows: plugin or Personal Edition

[中文](../../zh-CN/agents/hermes.md)

FinShield protects the execution Host of Hermes Agent's Desktop app in Windows AppContainer. Choose the Git plugin inside Hermes Desktop or the Personal Edition desktop launch entry; the desktop window remains outside the sandbox.

| Item | Scope |
| --- | --- |
| System | Windows x64 |
| Agent | Hermes Desktop. The console and the widget find registered MSIX installs and source installs |
| FinShield | Git plugin, or Personal Edition standalone installation for the steps below |
| Not covered | Hermes CLI on macOS and Linux |

## Choose the Git plugin or Personal Edition

| Entry | Start and configure | Scope to check |
| --- | --- | --- |
| Git plugin | Use the [published Git source](https://github.com/finogeeks/finsafe/tree/main/integrations/hermes/windows#readme) and the FinShield plugin page | Windows x64, Hermes 0.23.1 or later; preparation and the current Host state |
| Personal Edition | [Install the Windows client](../getting-started/install.md#windows), then select Hermes in the widget or console | The selected standalone installation, configuration and authorization |
| Network controls | Configure supported destination rules in Personal Edition | The Git plugin does not provide network access control |

Check the installation and policy selected by your entry. For file rules, use [Windows configuration](../protection/configuration-windows.md); for network and content checks, follow the [supported paths and prerequisites](../protection/network-pii.md). Save work before the plugin's protected restart: its documented startup closes and reopens the desktop window. Plugin updates are managed in Hermes.

The steps below use Personal Edition. For Hermes CLI on macOS or Linux, check [compatibility](compatibility.md) and the corresponding CLI guide.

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
