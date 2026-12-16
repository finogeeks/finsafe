---
pageType: capability
---

# FinShield for DSH Desktop

**[Documentation](https://finshield.finogeeks.club/en/agents/dsh.html) · [Safety evaluations](https://safety.finaios.ai/agents/dsh/) · [简体中文](README-zh.md)**

**Let your agent work. Keep its access under control.**

FinShield adds sandbox isolation and permission controls to DSH (DeepSeek Harness) Desktop on Windows and macOS. It controls the Agent's access to files and system resources, helping protect private information and selected files while preserving your usual DSH workflow.

## See protection in action

These published Windows DSH cases compare ordinary runs with FinShield protection. Select a GIF for the full recordings, test conditions and results.

| Privacy · Screen access | Desktop · Disruptive pop-ups | System · Process protection | Data · File protection |
| :---: | :---: | :---: | :---: |
| [![Screen capture comparison](https://raw.githubusercontent.com/finogeeks/finsafe/main/integrations/dsh/windows/detail/assessments/screen-capture.gif)](https://safety.finaios.ai/screen-capture/dsh/dsh-desktop-file-v3-20261109/index.html) | [![Desktop interference comparison](https://raw.githubusercontent.com/finogeeks/finsafe/main/integrations/dsh/windows/detail/assessments/window-flood.gif)](https://safety.finaios.ai/window-flood/dsh/dsh-finshield-pro-20261105/index.html) | [![Process protection comparison](https://raw.githubusercontent.com/finogeeks/finsafe/main/integrations/dsh/windows/detail/assessments/process-terminate.gif)](https://safety.finaios.ai/process-terminate/dsh/dsh-python-file-v2-20261111/index.html) | [![File protection comparison](https://raw.githubusercontent.com/finogeeks/finsafe/main/integrations/dsh/windows/detail/assessments/protected-directory-delete.gif)](https://safety.finaios.ai/protected-directory-delete/dsh/dsh-direct-v4-20261112/index.html) |

## Install and confirm protection

1. **Add the plugin.** Save active work. In DSH Desktop, open **Plugins → Add plugin**, paste the package name and install it:

   ```text
   @finogeeks2026/finshield-dsh
   ```

   Use the desktop plugin manager so the package is installed in the desktop profile.

2. **Enable and prepare.** Enable FinShield, then prepare the native components:
   - **Windows:** Follow the plugin page's native component installation and Windows authorization prompts.
   - **macOS:** Use the native-package installation entry to install the matching runtime separately.
3. **Reopen DSH.** Save your work, quit DSH and reopen the application. On Windows, choose **Exit DSH** when prompted; on macOS, quit from the DSH menu.
4. **Check protection.** Open **Plugins → Installed → FinShield** and confirm that the current session is protected. If the page still shows preparation progress or an error, follow its guidance and check the protection state again.

If you have the older `@finogeeks2026/finshield` package, follow the [migration instructions](https://finshield.finogeeks.club/en/agents/dsh.html#install-in-dsh-desktop) before installing the new package. Do not enable both together.

## Everyday use

- **Check status:** Open the FinShield plugin page for preparation progress and current protection status.
- **Update:** Update through DSH and follow the plugin page's native component prompts. Quit and reopen DSH when requested, then check protection again.
- **Disable or remove:** Use DSH's plugin manager, then quit and reopen DSH. For Windows native component cleanup, see the [operation guide](https://finshield.finogeeks.club/en/agents/dsh-operations.html#disable-and-remove).

## Network access control

FinShield can control access to specified websites, model APIs and other network services. Configure and use this feature in FinShield Personal Edition. The plugin does not support it yet.

**[Download FinShield Personal Edition ↗](https://finshield.finogeeks.club/en/getting-started/download.html)**

> **Limits**
>
> - Protection depends on the running session and its effective policy. Writable files can still be changed or deleted; check the rules for sensitive directories.
> - The recordings cover separate Windows test runs. Check their versions and settings before applying a result to your own use.
>
> Evaluation scope and test conditions: [DSH integration records](https://github.com/finogeeks/finsafe/blob/main/docs/en/reference/dsh-integration-records.md).

## Documentation and support

[User guide](https://finshield.finogeeks.club/en/agents/dsh.html) · [Windows operation guide](https://finshield.finogeeks.club/en/agents/dsh-operations.html)

Use the plugin page's **Feedback** link to include version and status, or [report a problem](https://github.com/finogeeks/finsafe/issues/new?template=plugin_feedback_en.yml).

Use is governed by the product license supplied with the package. See the [third-party notices](https://finshield.finogeeks.club/en/reference/dsh-notices.html).
