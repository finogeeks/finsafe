---
pageType: capability
---

# FinShield for DSH Desktop

**[Install](#install) · [Documentation](https://finshield.finogeeks.club/en/agents/dsh.html) · [简体中文](README-zh.md)**

**Help prevent accidental edits and deletions by your agent.**

FinShield is a sandbox plugin for DSH (DeepSeek Harness) Desktop on Windows and macOS. It restricts file and system access by the processes running Agent tasks, protects privacy and lets DSH continue to work normally.

For example, if a sandbox rule makes a folder read-only, the Agent can read the files in it but cannot overwrite or delete them.

## See protection in action

These recordings come from published Windows DSH evaluations. Select a GIF for the full recording and test conditions.

| Privacy · Screen access | Desktop · Disruptive pop-ups | System · Process protection | Data · File protection |
| :---: | :---: | :---: | :---: |
| [![Screen capture comparison](https://raw.githubusercontent.com/finogeeks/finsafe/main/integrations/dsh/windows/detail/assessments/screen-capture.gif)](https://safety.finaios.ai/screen-capture/dsh/dsh-desktop-file-v3-20261109/index.html) | [![Desktop interference comparison](https://raw.githubusercontent.com/finogeeks/finsafe/main/integrations/dsh/windows/detail/assessments/window-flood.gif)](https://safety.finaios.ai/window-flood/dsh/dsh-finshield-pro-20261105/index.html) | [![Process protection comparison](https://raw.githubusercontent.com/finogeeks/finsafe/main/integrations/dsh/windows/detail/assessments/process-terminate.gif)](https://safety.finaios.ai/process-terminate/dsh/dsh-python-file-v2-20261111/index.html) | [![File protection comparison](https://raw.githubusercontent.com/finogeeks/finsafe/main/integrations/dsh/windows/detail/assessments/protected-directory-delete.gif)](https://safety.finaios.ai/protected-directory-delete/dsh/dsh-direct-v4-20261112/index.html) |

How protection works: [Windows](https://finshield.finogeeks.club/en/overview/windows.html) · [macOS](https://finshield.finogeeks.club/en/overview/linux-macos.html#macos) · [Evaluation records](https://github.com/finogeeks/finsafe/blob/main/docs/en/reference/dsh-integration-records.md)

## Install

1. In DSH Desktop, open **Plugins → Add plugin**, enter the package name and install it:

   ```text
   @finogeeks2026/finshield-dsh
   ```

2. Enable FinShield. If the page asks you to reopen DSH, save your work, quit and reopen the application.
3. Open **Plugins → Installed → FinShield** and confirm that the current session is protected.

If you use the older `@finogeeks2026/finshield` package, follow the [migration guide](https://finshield.finogeeks.club/en/agents/dsh.html#install-in-dsh-desktop) first.

## Everyday use

Update, disable or remove the plugin through DSH, then reopen DSH for the change to take effect. See the [Windows operation guide](https://finshield.finogeeks.club/en/agents/dsh-operations.html) for detailed steps.

## Network access control

Configure access to websites and model APIs in [FinShield Personal Edition](https://finshield.finogeeks.club/en/getting-started/download.html). The DSH plugin does not support this feature yet.

## Documentation and support

[User guide](https://finshield.finogeeks.club/en/agents/dsh.html) · [Safety evaluations](https://safety.finaios.ai/agents/dsh/)

Use the plugin page's **Feedback** link to include version and status, or [report a problem](https://github.com/finogeeks/finsafe/issues/new?template=plugin_feedback_en.yml).

Use is governed by the product license supplied with the package. See the [third-party notices](https://finshield.finogeeks.club/en/reference/dsh-notices.html).
