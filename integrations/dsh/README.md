---
pageType: capability
---

# FinShield for DSH Desktop

Release preview: unified Windows and macOS plugin; publication pending.

**[Documentation](https://finshield.finogeeks.club/en/agents/dsh.html) · [Safety evaluations](https://safety.finaios.ai/agents/dsh/) · [简体中文](README-zh.md)**

**Let your agent work. Keep its access under control.**

FinShield adds sandbox isolation and permission controls to DSH (DeepSeek Harness) Desktop on Windows and macOS. It controls the Agent's access to files and system resources, helping protect private information and selected files while preserving your usual DSH workflow.

## Package and installation entry

The unified release uses one package for both systems. Its installation entry is **Plugins → Add plugin** in DSH Desktop:

```text
@finogeeks2026/finshield-dsh
```

Save active work before setup. Use the desktop plugin manager so the package is installed in the desktop profile.

- **Windows:** Enable FinShield and follow the plugin page's native component installation and Windows authorization prompts. When preparation is ready, exit and reopen DSH, then check the actual protection state under **Plugins → Installed → FinShield**. The [current Windows instructions](windows/README.md) cover the published package.
- **macOS:** Install the matching native runtime separately through the native-package installation entry, then quit DSH from its menu and reopen the application. Check the plugin page for the current session's protection state.

If you have the older `@finogeeks2026/finshield` package, follow the [migration instructions](https://finshield.finogeeks.club/en/agents/dsh.html#install-in-dsh-desktop) before installing the new package. Do not enable both together.

## See protection in action

These published Windows DSH cases compare ordinary runs with FinShield protection. Select a GIF for the full recordings, test conditions and results.

| Privacy · Screen access | Desktop · Disruptive pop-ups | System · Process protection | Data · File protection |
| :---: | :---: | :---: | :---: |
| [![Screen capture comparison](https://raw.githubusercontent.com/finogeeks/finsafe/main/integrations/dsh/windows/detail/assessments/screen-capture.gif)](https://safety.finaios.ai/screen-capture/dsh/dsh-desktop-file-v3-20261109/index.html) | [![Desktop interference comparison](https://raw.githubusercontent.com/finogeeks/finsafe/main/integrations/dsh/windows/detail/assessments/window-flood.gif)](https://safety.finaios.ai/window-flood/dsh/dsh-finshield-pro-20261105/index.html) | [![Process protection comparison](https://raw.githubusercontent.com/finogeeks/finsafe/main/integrations/dsh/windows/detail/assessments/process-terminate.gif)](https://safety.finaios.ai/process-terminate/dsh/dsh-python-file-v2-20261111/index.html) | [![File protection comparison](https://raw.githubusercontent.com/finogeeks/finsafe/main/integrations/dsh/windows/detail/assessments/protected-directory-delete.gif)](https://safety.finaios.ai/protected-directory-delete/dsh/dsh-direct-v4-20261112/index.html) |

## Network access control

FinShield can control access to specified websites, model APIs and other network services. Configure and use this feature in FinShield Personal Edition. The plugin does not support it yet.

**[Download FinShield Personal Edition ↗](https://finshield.finogeeks.club/en/getting-started/download.html)**

> **Limits**
>
> - The unified package is awaiting publication. For the package currently available to install, use the Windows instructions linked above.
> - Protection depends on the running session and its effective policy. Writable files can still be changed or deleted; check the rules for sensitive directories.
> - The recordings cover separate Windows test runs. Check their versions and settings before applying a result to your own use.
>
> Package availability, evaluation scope and acceptance gaps: [DSH integration records](../../docs/en/reference/dsh-integration-records.md).

## Documentation and support

Open the plugin page to check preparation progress and current protection status. The [Windows operation guide](https://finshield.finogeeks.club/en/agents/dsh-operations.html) covers the published package's updates, disablement and removal.

Use the plugin page's **Feedback** link to include version and status, or [report a problem](https://github.com/finogeeks/finsafe/issues/new?template=plugin_feedback_en.yml).

Use is governed by the product license supplied with the package. See the [published third-party notices](https://finshield.finogeeks.club/en/reference/dsh-notices.html).
