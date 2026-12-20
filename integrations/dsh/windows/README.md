# FinShield for DSH Desktop on Windows and macOS

**[User guide](https://finshield.finogeeks.club/en/agents/dsh.html) · [Safety evaluations](https://safety.finaios.ai/agents/dsh/) · [简体中文](README-zh.md)**

**Windows and Mac use the same FinShield plugin, which supports Macs powered by Apple or Intel chips.**

Use DSH (DeepSeek Harness) Desktop as usual. FinShield runs the agent and the tools it calls in a sandbox. The operating system limits which files and system resources they can access.

## Install

1. In DSH, open **Plugins → Add plugin** and install `@finogeeks2026/finshield-dsh`.
2. Enable FinShield. When prompted, save your work and reopen DSH.
3. Open **Plugins → Installed → FinShield** and confirm that the current session is protected.

## Protection on Windows and macOS

- On [Windows](https://finshield.finogeeks.club/en/overview/windows.html), FinShield can restrict the agent’s ability to read or write to the clipboard, control other apps’ windows, and access sensitive files.
- On [macOS](https://finshield.finogeeks.club/en/overview/linux-macos.html#macos), the default rules restrict the agent’s ability to read the clipboard, access Keychain, and launch other apps.

Permissions depend on the rules in effect. On either platform, the agent may still be able to change or delete files in writable folders.

### See protection in action on Windows

These four examples compare DSH on Windows with and without FinShield. Select a GIF to see the full recording, test conditions, and results.

| Privacy · Screen access | Desktop · Disruptive pop-ups | System · Process protection | Data · File protection |
| :---: | :---: | :---: | :---: |
| [![Screen capture comparison](https://raw.githubusercontent.com/finogeeks/finsafe/main/integrations/dsh/windows/detail/assessments/screen-capture.gif)](https://safety.finaios.ai/screen-capture/dsh/dsh-desktop-file-v3-20261109/index.html) | [![Desktop interference comparison](https://raw.githubusercontent.com/finogeeks/finsafe/main/integrations/dsh/windows/detail/assessments/window-flood.gif)](https://safety.finaios.ai/window-flood/dsh/dsh-finshield-pro-20261105/index.html) | [![Process protection comparison](https://raw.githubusercontent.com/finogeeks/finsafe/main/integrations/dsh/windows/detail/assessments/process-terminate.gif)](https://safety.finaios.ai/process-terminate/dsh/dsh-python-file-v2-20261111/index.html) | [![File protection comparison](https://raw.githubusercontent.com/finogeeks/finsafe/main/integrations/dsh/windows/detail/assessments/protected-directory-delete.gif)](https://safety.finaios.ai/protected-directory-delete/dsh/dsh-direct-v4-20261112/index.html) |

## Everyday use

After updating, disabling, or removing the plugin in DSH, save your work and reopen DSH. If you disable the plugin, sandboxed processes stay protected until they exit.

On Mac, the plugin checks the current session with the runtime that started it. If you set a custom executable path, make sure that executable supports `finsafe app launch dsh-desktop` before you reopen DSH.

Removing the plugin leaves the Windows native components installed. [How to uninstall them](https://finshield.finogeeks.club/en/agents/dsh-operations.html)

## Network access control

In **FinShield Personal Edition**, you can choose which websites and services DSH can reach. For example, you can allow connections to your team’s model APIs and code repositories while blocking all other destinations.

The DSH plugin does not yet support network access control. [Download FinShield Personal Edition ↗](https://finshield.finogeeks.club/en/getting-started/download.html)

## Support and license

Select **Report a problem** on the plugin page to open a report with the available version details and protection status filled in. You can also [report a problem on GitHub](https://github.com/finogeeks/finsafe/issues/new?template=plugin_feedback_en.yml).

The product license included in the package governs use of this plugin. See the [third-party notices](https://finshield.finogeeks.club/en/reference/dsh-notices.html).
