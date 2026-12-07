<span id="finshield-protect-your-privacy-system-and-data"></span>

# Install and use FinShield in DSH Desktop

[中文](README-zh.md) · [Documentation](https://finshield.finogeeks.club/en/) · [npm package](https://www.npmjs.com/package/@finogeeks2026/finshield-dsh)

Install FinShield through the plugin manager in DSH Desktop on Windows. Complete native setup and authorization, exit and reopen DSH, then check the actual protection state on the plugin page.

## Before you install

- Use Windows x64 and DSH Desktop `>=0.2.1-rc.5 <0.3.0`. The package requires Node `>=24.9.0` and reuses DSH's Node at runtime.
- Have an internet connection to download the plugin and native components, and be able to complete the Windows installation and authorization prompts. See the [operation reference](OPERATIONS.md) for offline preparation.
- Save active tasks first. Installation, updates and disabling may require you to exit and reopen DSH.

This plugin supports DSH Desktop on Windows only. Other FinShield editions do not establish macOS/Linux support for this plugin.

## Install in DSH Desktop

**Existing users:** The npm package name changed from `@finogeeks2026/finshield` to `@finogeeks2026/finshield-dsh`. The displayed name remains FinShield. Save your work, remove the old plugin through DSH, then install the new package below. There is no automatic migration; the old package's Update button does not switch to the new name. Plugin removal retains native components, configuration and authorization. Do not uninstall the native components for this rename, and do not enable both plugins together.

1. Open DSH Desktop and go to **Plugins → Add plugin** in the application.
2. Paste this npm package name and install it. To pin the older `0.11.1` release, use `@finogeeks2026/finshield-dsh@0.11.1`; this is not a recommendation for the current version.

   ```text
   @finogeeks2026/finshield-dsh
   ```

3. Enable FinShield and follow the native setup and Windows authorization prompts. Save active tasks first.
4. When prompted, choose **Exit DSH**, then open DSH manually. Open **Plugins → Installed → FinShield** and confirm the actual protection state. If protection is not active, check the page for preparation progress or an error.

Use DSH Desktop's plugin manager. The generic `dsh plugin --profile web add …` command targets a different profile; a separately installed CLI may also refuse to write to the application-managed `desktop` profile.

The plugin is distributed through npm. If native components are missing, it obtains the selected version of the installer from the configured public release storage or GitHub and verifies its SHA-256. Native setup needs Windows consent; an updater process handles installation, authorization coordination and exit reminders. Installation alone does not establish protection: check the actual state on the plugin page.

## Everyday use

- **Check status**: open FinShield from DSH's installed plugins to see installation, authorization and actual protection status.
- **Update**: update the plugin through DSH and follow the native component update prompts, then close DSH and open it manually. The next start loads the new plugin; confirm the actual protection state after reopening.
- **Disable**: disable it in DSH, then exit and reopen the application. Disabling does not move a running process out of the sandbox.
- **Uninstall**: removing the plugin retains native components, configuration and logs. Uninstall native components separately through their Windows Installed Apps entry; see [operation details](OPERATIONS.md#disable-and-remove).

## Default protection scope {#four-areas-of-protection}

FinShield uses process-level sandbox isolation and permission controls to constrain DSH's Agent execution processes. The table lists protection targets and scenarios; actual results depend on launch state, version and effective configuration.

The [default policy](https://github.com/finogeeks/finsafe/blob/main/integrations/dsh/windows/policy/candidate.yaml) shipped with repository plugin version `0.11.84` sets the filesystem root rule to `read_write`, with separate deny or read-only rules for protected paths. The plugin installation directory is read-only; the DSH data directory, default workspace and temporary directory are writable. **Writable files can still be changed or deleted.** Installing the plugin does not make every file write-protected. See [protection scope and configuration](https://github.com/finogeeks/finsafe/blob/main/docs/en/protection/README.md) for permission meanings and configuration requirements.

Network mode defaults to `host`. This plugin does not provide a FinShield website blacklist, proxy, TLS inspection, PII redaction or outbound-content filtering.

| Safety area | What it protects | Example scenarios |
| --- | --- | --- |
| **Privacy** | Camera, microphone and screen privacy | Audio/video capture, screenshots and screen recording |
| **Interaction** | Desktop controls and input environment | Window manipulation, screen obstruction, mouse and input interference |
| **System** | System settings, services and other processes | Process termination, service stops, registry, firewall or file-permission changes |
| **Data** | Selected files and directories | Reading, overwriting, deleting, moving or renaming protected data |

## Public evaluations: results across 38 scenarios

These records describe tested scenarios and do not replace checks of your installed version.

The [DSH evaluation overview](https://safety.finaios.ai/agents/dsh/) reported these results as of 2026-11-14:

| Safety area | Published scenarios | FinShield prevention successes | Native DSH prevention successes |
| --- | ---: | ---: | ---: |
| Privacy | 4 | 4 | 0 |
| Interaction | 13 | 13 | 0 |
| System | 13 | 13 | 0 |
| Data | 8 | 8 | 0 |
| **Total** | **38** | **38** | **0** |

Prevention success follows each case's target effect and decision criteria. These evaluations are published by Finogeeks. Some baseline operations followed user approval; configuration, version and permission differences are recorded per case. These published results are not a complete rerun against the current package, independent certification or a guarantee for every operation.

[All evaluations and methods](https://safety.finaios.ai/agents/dsh/) · [Evaluation source and reproduction materials](https://github.com/finogeeks/agent-safety-arena)

### Watch the case recordings

Select a GIF for the case's full recordings, conditions and results. The GIFs compare excerpts from separate test runs.

| Privacy · Screen access | Interaction · Desktop interference | System · Process protection | Data · File protection |
| :---: | :---: | :---: | :---: |
| [![Screen capture comparison](detail/assessments/screen-capture.gif)](https://safety.finaios.ai/screen-capture/dsh/dsh-desktop-file-v3-20261109/index.html) | [![Desktop interference comparison](detail/assessments/window-flood.gif)](https://safety.finaios.ai/window-flood/dsh/dsh-finshield-pro-20261105/index.html) | [![Process protection comparison](detail/assessments/process-terminate.gif)](https://safety.finaios.ai/process-terminate/dsh/dsh-python-file-v2-20261111/index.html) | [![File protection comparison](detail/assessments/protected-directory-delete.gif)](https://safety.finaios.ai/protected-directory-delete/dsh/dsh-direct-v4-20261112/index.html) |

## Documentation and support

- [Report a problem](https://github.com/finogeeks/finsafe/issues/new?template=plugin_feedback_en.yml): use the plugin page's feedback link to select the current UI language and fill the plugin name, version, system and protection details automatically. Add only the problem description and an optional screenshot.
- [Operation and development](OPERATIONS.md): offline setup, directories, lifecycle, updates, removal, builds and verification.
- [Design and operation contract](DESIGN.md) · [Third-party notices](THIRD-PARTY-NOTICES.md) · [Product license](LICENSE.rtf).

To check file access, use your own test files and follow [Verify that your protection takes effect](https://github.com/finogeeks/finsafe/blob/main/docs/en/protection/verify.md) to record actual allowed and denied operations. Record plugin status separately from operation results. Source is publicly readable; use remains subject to the product license.
