---
pageType: task
---

<a id="kilo-cli"></a>

# Connect Kilo CLI (Windows)

Applies to Windows x64 and Kilo CLI's local interactive TUI.

[中文](../../zh-CN/agents/kilo.md)

FinShield uses Windows AppContainer to restrict a protected Kilo session's access to files and system functions according to the selected configuration. Keep your Agent, account and project, and continue launching `kilo` as usual.

Install the plugin, complete Windows authorization, then confirm current-process protection. The plugin prepares its native components; you do not need the standalone FinShield client first.

[FinShield website](../README.md) · [Download Personal Edition](../getting-started/download.md) · [npm plugin package](https://www.npmjs.com/package/@finogeeks2026/finshield-kilo)

## Before you start

- Have Kilo CLI installed and available as `kilo` in PowerShell. The npm package declares its [Kilo and Node.js compatibility requirements](https://www.npmjs.com/package/@finogeeks2026/finshield-kilo?activeTab=code).
- Allow downloads of the plugin and its native components. Windows may request administrator consent during setup.
- Save your work and exit Kilo.

## Install

Run in PowerShell:

```powershell
kilo.cmd plugin @finogeeks2026/finshield-kilo --global --force
```

Kilo installs the latest stable npm package and reports `Detected tui target`, `Plugin config updated`, and `Installed @finogeeks2026/finshield-kilo`. `--global` makes it available across projects. For a project-only installation, run the command in that project without `--global`.

## Open Kilo and complete preparation

Open Kilo in your project as usual:

```powershell
kilo .
```

The plugin downloads and verifies the required native components, prepares its dedicated configuration and starts authorization when needed. Complete the Windows administrator prompt if it appears. Open **FinShield** in Kilo's command palette to see progress or an error.

The ordinary session remains usable while preparation runs and is shown as **Not protected**. Closing the progress panel does not cancel preparation.

When offered a protected restart, finish or stop active tools, save your work and accept the restart. **Later** keeps the ordinary session. A prepared startup can switch automatically to the protected instance.

The protected replacement opens in a separate terminal. It carries over the saved conversation and project directory. Save unsent text separately and finish active model requests before switching.

## Confirm protection

In the replacement session, open **FinShield** in Kilo's command palette. Check the **current process** protection status. If it still says **Not protected**, read the progress or error before starting sensitive work.

Then use your own temporary files for the [three task checks](README.md#check-a-task-and-recover-from-a-failure): a permitted operation, a denied operation and a normal task.

## Update, disable and remove

In **FinShield**, choose **Check for plugin updates** and follow the prompt. Keep the original project or global installation scope. Save your work, close Kilo and reopen with your usual `kilo` command to load the update. Check protection again. The install command above also updates a global installation without pinning a version.

Disabling or removing the plugin stops its interface and status observation. An already protected process stays confined until it exits. Remove the plugin from its original Kilo configuration scope. Uninstalling its native FinShield components is a separate action; disable or remove the plugin before permanent native removal.

> **Limits**
>
> - This integration covers the local interactive TUI. For `kilo run`, remote attach, daemon workspaces, mini mode, Kilo Desktop, IDE integrations, Linux or macOS, choose another supported [integration route](compatibility.md).
> - Saved conversations are restored; unsent text and running model requests are not. Finish active work before a protected restart.
>
> Acceptance and installation details: [Kilo integration record](../reference/kilo-integration-records.md).

[Report a problem](https://github.com/finogeeks/finsafe/issues/new/choose) · [Download Personal Edition](../getting-started/download.md)
