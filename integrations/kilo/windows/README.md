---
pageType: task
---

# FinShield for Kilo CLI on Windows

**[FinShield website](https://finshield.finogeeks.club/en/) · [Installation and use](https://finshield.finogeeks.club/en/agents/kilo.html) · [Download Personal Edition](https://finshield.finogeeks.club/en/getting-started/download.html) · [简体中文](README-zh.md)**

FinShield adds a Windows AppContainer boundary to Kilo CLI's local interactive TUI on Windows x64. The selected configuration controls the protected process's file and system access. Keep your Agent, account and project. The plugin prepares its native components and guides the switch to a protected terminal.

## Install the latest stable plugin

Save your work and exit Kilo. Run in PowerShell:

```powershell
kilo.cmd plugin @finogeeks2026/finshield-kilo --global --force
```

Reopen Kilo in your project. Complete preparation and Windows authorization, then follow the protected-restart prompt. In the replacement session, open **FinShield** in Kilo's command palette and check current-process protection. See the [full guide](https://finshield.finogeeks.club/en/agents/kilo.html) for expected results, updates, removal and limits.

The plugin prepares its required native components; no standalone client is required first. For other Agents or the desktop client, [download FinShield Personal Edition](https://finshield.finogeeks.club/en/getting-started/download.html).

## Everyday use

Continue launching `kilo` as usual. Use the **FinShield** panel to check preparation, actual protection and plugin updates. After updating, save work, close Kilo and reopen normally. Saved conversations carry over during a protected restart; unsent text and running model requests do not.

Kilo Desktop, IDE integrations, headless and remote workflows are outside this plugin's scope. See [compatibility](https://finshield.finogeeks.club/en/agents/compatibility.html) and the package's [current engine requirements](https://www.npmjs.com/package/@finogeeks2026/finshield-kilo?activeTab=code).

[Report a problem](https://github.com/finogeeks/finsafe/issues/new/choose) · [Acceptance record](https://finshield.finogeeks.club/en/reference/kilo-integration-records.html)
