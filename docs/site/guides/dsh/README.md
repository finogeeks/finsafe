---
pageType: task
---

# DSH Desktop

[中文](README-zh.md)

<span id="finshield-protect-your-privacy-system-and-data"></span>

The FinShield plugin runs DSH’s execution Host in the Windows sandbox. The desktop window stays outside. After installation, open the plugin page to check whether the current Host is protected.

## Before you install

- Use Windows x64 and DSH Desktop `>=0.2.1-rc.5 <0.3.0`. The package requires Node `>=24.9.0` and uses DSH’s own Node at runtime.
- You need to download the plugin and native components and complete the Windows installation and authorization prompts. For offline preparation, see [DSH operations](OPERATIONS.md).
- Save your work. You may need to exit and reopen DSH after installing, updating or disabling the plugin.
- This plugin is for DSH Desktop on Windows only. The macOS and Linux editions of FinShield do not extend support to those platforms.

## Install in DSH Desktop {#install-in-dsh-desktop}

**If you have the old package**, check its npm name. It changed from `@finogeeks2026/finshield` to `@finogeeks2026/finshield-dsh`. Both appear as FinShield in DSH. Save your work, remove the old plugin in DSH, then install the new package. Migration is manual. The old package’s Update button cannot switch package names.

Removing the old plugin keeps the native components, configuration and authorization. Leave the native components installed for this change. Do not enable both plugins together.

**1 Add the plugin**

Open **Plugins → Add plugin** in DSH Desktop. Paste the package name and install it.

```text
@finogeeks2026/finshield-dsh
```

Use `@finogeeks2026/finshield-dsh@0.11.1` only if you need that older release.

FinShield now appears in the installed plugins list. Use the desktop plugin manager for this installation. The command `dsh plugin --profile web add …` writes to a different profile. A separately installed CLI may also refuse to change the application-managed `desktop` profile.

**2 Enable the plugin and authorize it**

Enable FinShield. Follow the prompts to install the native components and complete Windows authorization.

If native components are missing, the plugin downloads the selected installer from the configured public store or GitHub and checks its SHA-256. Windows asks for consent. The updater handles installation, coordinates authorization and prompts you to exit.

**3 Exit and reopen DSH**

When preparation finishes, select **Exit DSH**, then reopen DSH yourself.

**4 Check protection**

Open **Plugins → Installed → FinShield** and check protection. If protection is off, read the preparation progress or error shown there.

A plugin listed as installed still needs enablement and authorization. After reopening DSH, use the current Host’s status to confirm protection.

## Everyday use

- **Check status.** Open FinShield from the installed plugins list to see installation, authorization and protection status.
- **Update.** Update the plugin in DSH and follow the native component prompts. Close DSH and reopen it yourself. The next start loads the new plugin. Check protection again.
- **Disable.** Disable the plugin in DSH, then exit and reopen. Disabling the plugin leaves a running sandboxed process in its sandbox.
- **Uninstall.** Removing the package keeps the native components, configuration and logs. Uninstall the native components separately through their Windows Installed Apps entry. See [Disable and remove](OPERATIONS.md#disable-and-remove).

## Default protection {#four-areas-of-protection}

FinShield uses a process sandbox and permission rules to constrain the process that runs the DSH Agent. The table lists the protection targets. Results depend on whether this Host started under protection, the version and the effective configuration.

The [default policy](https://github.com/finogeeks/finsafe/blob/53b258ae0215d802a12f302d2ec6eabb76c0f1d1/integrations/dsh/windows/policy/candidate.yaml) shipped with plugin `0.11.84` sets the filesystem root to `read_write`. Separate rules deny access to protected paths or make them read-only. The plugin directory is read-only. The DSH data directory, default workspace and temporary directory are writable. For permissions and configuration, see [What FinShield protects](https://github.com/finogeeks/finsafe/blob/main/docs/en/protection/README.md).

| Safety area | What it protects | Example operations |
| --- | --- | --- |
| **Privacy** | Camera, microphone and screen privacy | Audio and video capture, screenshots and screen recording |
| **Interaction** | Desktop controls and input | Window manipulation, screen obstruction and input interference, including mouse input |
| **System** | System settings, services and other processes | Stopping processes or services, changing registry entries, firewall settings or file permissions |
| **Data** | Selected files and directories | Reading, overwriting, deleting, moving or renaming protected data |

## Watch the case recordings

For the published scores, test conditions and scope, see [DSH integration records](https://github.com/finogeeks/finsafe/blob/main/docs/en/reference/dsh-integration-records.md#published-scenarios).

Select a GIF for the full recordings, conditions and result. Each GIF compares excerpts from separate test runs.

| Privacy · Screen access | Interaction · Desktop interference | System · Process protection | Data · File protection |
| :---: | :---: | :---: | :---: |
| [![Screen capture comparison](detail/assessments/screen-capture.gif)](https://safety.finaios.ai/screen-capture/dsh/dsh-desktop-file-v3-20261109/index.html) | [![Desktop interference comparison](detail/assessments/window-flood.gif)](https://safety.finaios.ai/window-flood/dsh/dsh-finshield-pro-20261105/index.html) | [![Process protection comparison](detail/assessments/process-terminate.gif)](https://safety.finaios.ai/process-terminate/dsh/dsh-python-file-v2-20261111/index.html) | [![File protection comparison](detail/assessments/protected-directory-delete.gif)](https://safety.finaios.ai/protected-directory-delete/dsh/dsh-direct-v4-20261112/index.html) |

> **Limits**
>
> - Writable files can still be changed or deleted. Set sensitive directories to read-only or deny access, then check both allowed and denied operations.
> - Network mode defaults to `host`. This plugin has no FinShield website blacklist, proxy, TLS inspection, PII redaction or outbound-content filtering. For routes that support these controls, see [Network, outbound data and PII](https://github.com/finogeeks/finsafe/blob/main/docs/en/protection/network-pii.md).
> - Each published case has specific versions and conditions. Compare them with your configuration, then check the result with your own test files.
>
> See [DSH integration records](https://github.com/finogeeks/finsafe/blob/main/docs/en/reference/dsh-integration-records.md) for evaluation scope and startup risks.

## Documentation and support {#documentation-and-support}

- Use [Report a problem](https://github.com/finogeeks/finsafe/issues/new?template=plugin_feedback_en.yml) on the plugin page. It selects the form for your UI language and fills in the plugin name, version, system and protection state. Describe the problem and add a screenshot if you have one.
- [DSH operations](OPERATIONS.md) covers offline setup, directories, lifecycle, updates, removal, builds and verification.
- [DSH architecture](DESIGN.md) · [Third-party notices](THIRD-PARTY-NOTICES.md) · [Product license](LICENSE.rtf)

Follow [Check that protection works](https://github.com/finogeeks/finsafe/blob/main/docs/en/protection/verify.md) with your own test files. Record allowed and denied operations separately from plugin status. The source is publicly readable. Use follows the product license.
