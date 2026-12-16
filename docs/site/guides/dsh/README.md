---
pageType: task
---

<a id="install-and-use-finshield-in-dsh-desktop"></a>
<a id="dsh-desktop-windows"></a>

# DSH Desktop

Published Windows package. The [unified Windows and macOS overview](https://github.com/finogeeks/finsafe/tree/main/integrations/dsh) is a release preview; the steps below apply to the currently published Windows plugin.

[中文](README-zh.md)

<span id="finshield-protect-your-privacy-system-and-data"></span>

FinShield runs the backend process that executes DSH tools (the Host) in the Windows sandbox. The desktop window stays outside. After installation, open FinShield in DSH to see whether the current Host is protected.

## Before you install

- The published Windows package supports DSH Desktop `>=0.2.1-rc.5 <0.3.0` on Windows x64. It requires Node `>=24.9.0` and uses DSH’s own Node at runtime.
- You need to download the plugin and native components and follow the Windows installation and authorization prompts. For offline setup, see [DSH operations](OPERATIONS.md).
- Save your work. You may need to exit and reopen DSH after installing, updating or disabling the plugin.

## Install in DSH Desktop {#install-in-dsh-desktop}

**If you have the old package**, save your work and remove `@finogeeks2026/finshield` in DSH. The new package is `@finogeeks2026/finshield-dsh`. Both appear as FinShield. The old package cannot migrate automatically or switch names through Update.

Removing the old package keeps native components, configuration and authorization. Leave the native components installed. Install the new package below and avoid enabling both plugins together.

**1 Add the plugin**

Open **Plugins → Add plugin** in DSH Desktop. Paste the package name and install it.

```text
@finogeeks2026/finshield-dsh
```

Use `@finogeeks2026/finshield-dsh@0.11.1` only if you need that older release.

FinShield now appears in the installed plugins list. Use the desktop plugin manager. The command `dsh plugin --profile web add …` writes to another profile. A separately installed CLI may refuse to change the desktop app’s `desktop` profile.

**2 Enable the plugin and authorize it**

Enable FinShield in the installed plugins list. Follow the Windows prompts for native installation and authorization.

If native components are missing, the plugin downloads the selected installer from the configured public store or GitHub. It checks SHA-256 before requesting Windows consent. The updater handles installation, coordinates authorization and prompts you to exit once preparation finishes.

**3 Exit and reopen DSH**

When preparation finishes, select **Exit DSH**, then reopen DSH yourself.

**4 Check protection**

Open **Plugins → Installed → FinShield**. Check whether the Host running this session is protected. If protection is off, check installation and authorization progress and any error on the same page.

## Everyday use

- **Check progress.** Open FinShield from the installed plugins list to check native installation, authorization and current Host protection.
- **Update.** Update the plugin in DSH and follow the native component prompts. Exit and reopen DSH to load the new plugin, then check Host protection again.
- **Disable.** Disable the plugin in DSH, then exit and reopen. Disabling the plugin leaves a running sandboxed process in its sandbox.
- **Uninstall.** Removing the package keeps the native components, configuration and logs. Uninstall the native components separately through their Windows Installed Apps entry. See [Disable and remove](OPERATIONS.md#disable-and-remove).

## Default protection {#four-areas-of-protection}

The sandbox and its permission rules constrain DSH’s execution Host. Which of these operations it restricts depends on whether the Host started in the sandbox, the version and the effective configuration.

The [default policy](https://github.com/finogeeks/finsafe/blob/53b258ae0215d802a12f302d2ec6eabb76c0f1d1/integrations/dsh/windows/policy/candidate.yaml) shipped with plugin `0.11.84` sets the filesystem root to `read_write`. Separate rules deny access to protected paths or make them read-only. The plugin directory is read-only. The DSH data directory, default workspace and temporary directory are writable. For permissions and configuration, see [What FinShield protects](https://github.com/finogeeks/finsafe/blob/main/docs/en/protection/README.md).

| Safety area | What it protects | Example operations |
| --- | --- | --- |
| **Privacy** | Camera, microphone and screen privacy | Audio and video capture, screenshots and screen recording |
| **Interaction** | Desktop controls and input | Window manipulation, screen obstruction and input interference, including mouse input |
| **System** | System settings, services and other processes | Stopping processes or services, changing registry entries, firewall settings or file permissions |
| **Data** | Selected files and directories | Reading, overwriting, deleting, moving or renaming protected data |

<a id="public-evaluations-results-across-38-scenarios"></a>

## Watch the case recordings

For the published scores, test conditions and scope, see [DSH integration records](https://github.com/finogeeks/finsafe/blob/main/docs/en/reference/dsh-integration-records.md#published-scenarios).

Each GIF compares separate runs of the same case. Select it for the full recordings, test conditions and result.

| Privacy · Screen access | Interaction · Desktop interference | System · Process protection | Data · File protection |
| :---: | :---: | :---: | :---: |
| [![Screen capture comparison](detail/assessments/screen-capture.gif)](https://safety.finaios.ai/screen-capture/dsh/dsh-desktop-file-v3-20261109/index.html) | [![Desktop interference comparison](detail/assessments/window-flood.gif)](https://safety.finaios.ai/window-flood/dsh/dsh-finshield-pro-20261105/index.html) | [![Process protection comparison](detail/assessments/process-terminate.gif)](https://safety.finaios.ai/process-terminate/dsh/dsh-python-file-v2-20261111/index.html) | [![File protection comparison](detail/assessments/protected-directory-delete.gif)](https://safety.finaios.ai/protected-directory-delete/dsh/dsh-direct-v4-20261112/index.html) |

> **Limits**
>
> - Writable files can still be changed or deleted. Check that the policy marks sensitive directories read-only or denies access. Test the rule with a file you own.
> - Network mode defaults to `host`. This plugin has no FinShield website blacklist, proxy, TLS inspection, PII redaction or outbound-content filtering. For routes that support these controls, see [Network, outbound data and PII](https://github.com/finogeeks/finsafe/blob/main/docs/en/protection/network-pii.md).
> - Compare the version and configuration in a published case with your own before relying on its result.
>
> See [DSH integration records](https://github.com/finogeeks/finsafe/blob/main/docs/en/reference/dsh-integration-records.md) for evaluation scope and startup risks.

## Documentation and support {#documentation-and-support}

- Select [Report a problem](https://github.com/finogeeks/finsafe/issues/new?template=plugin_feedback_en.yml) on the plugin page. The form uses your UI language and fills in the plugin name, version, system and protection state. Describe the problem and attach a screenshot if helpful.
- [DSH operations](OPERATIONS.md) covers offline setup, directories, lifecycle, updates, removal, builds and verification.
- [DSH architecture](DESIGN.md) · [Third-party notices](THIRD-PARTY-NOTICES.md) · [Product license](LICENSE.rtf)

To check file rules, edit your own test file in the writable workspace and confirm the content changed. If you have a read-only test directory, try editing a file there. Check the tool error and compare the file with its original. Record both results separately from Host status. See [Check that protection works](https://github.com/finogeeks/finsafe/blob/main/docs/en/protection/verify.md). The source is publicly readable. Use is subject to the product license.
