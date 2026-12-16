---
pageType: capability
---

# FinShield | DSH sandbox plugin for Windows and macOS

**[Install](#install) · [Documentation](https://finshield.finogeeks.club/en/agents/dsh.html) · [简体中文](README-zh.md)**

**Zero trust. Zero rewrites. Low latency.**

Drop-in, OS-enforced sandboxing for your existing AI agents.

FinShield adds sandbox protection to DSH (DeepSeek Harness) Desktop. It applies rules to the processes running tasks, restricting their access to files and system resources to protect privacy while DSH continues to work normally.

**Let DSH read your documents and write summaries while keeping the originals intact.** For example, sandbox rules can make the source folder read-only and the output folder writable. The Agent can read the documents and write summaries, but cannot overwrite or delete the originals.

## Install

Windows and macOS use the same plugin package.

1. In DSH Desktop, open **Plugins → Add plugin**, enter the package name and install it:

   ```text
   @finogeeks2026/finshield-dsh
   ```

2. Enable FinShield and follow the page's prompt to reopen DSH.
3. Open **Plugins → Installed → FinShield** and confirm that the current session is protected.

## See protection in action

These public Windows DSH evaluations compare ordinary runs with FinShield protection. Select a GIF for the full recording and test conditions.

| Privacy · Screen access | Desktop · Disruptive pop-ups | System · Process protection | Data · File protection |
| :---: | :---: | :---: | :---: |
| [![Screen capture comparison](https://raw.githubusercontent.com/finogeeks/finsafe/main/integrations/dsh/windows/detail/assessments/screen-capture.gif)](https://safety.finaios.ai/screen-capture/dsh/dsh-desktop-file-v3-20261109/index.html) | [![Desktop interference comparison](https://raw.githubusercontent.com/finogeeks/finsafe/main/integrations/dsh/windows/detail/assessments/window-flood.gif)](https://safety.finaios.ai/window-flood/dsh/dsh-finshield-pro-20261105/index.html) | [![Process protection comparison](https://raw.githubusercontent.com/finogeeks/finsafe/main/integrations/dsh/windows/detail/assessments/process-terminate.gif)](https://safety.finaios.ai/process-terminate/dsh/dsh-python-file-v2-20261111/index.html) | [![File protection comparison](https://raw.githubusercontent.com/finogeeks/finsafe/main/integrations/dsh/windows/detail/assessments/protected-directory-delete.gif)](https://safety.finaios.ai/protected-directory-delete/dsh/dsh-direct-v4-20261112/index.html) |

How protection works on each platform: [Windows](https://finshield.finogeeks.club/en/overview/windows.html) · [macOS](https://finshield.finogeeks.club/en/overview/linux-macos.html#macos)

## Everyday use

Update, disable or remove the plugin through DSH, then reopen DSH for the change to take effect.

## Network access control

Configure access to websites and model APIs in [FinShield Personal Edition](https://finshield.finogeeks.club/en/getting-started/download.html). The DSH plugin does not support this feature yet.

## Documentation and support

[User guide](https://finshield.finogeeks.club/en/agents/dsh.html) · [Safety evaluations](https://safety.finaios.ai/agents/dsh/)

If you encounter a problem, use **Feedback** on the plugin page to include the current version and protection status.

Use is governed by the product license supplied with the package. See the [third-party notices](https://finshield.finogeeks.club/en/reference/dsh-notices.html).
