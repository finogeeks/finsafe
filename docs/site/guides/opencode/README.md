# Install and enable FinShield in OpenCode Desktop

<span id="opencode-desktop"></span>
<span id="finshield-for-opencode-desktop"></span>

[中文](https://github.com/finogeeks/finsafe/blob/main/integrations/opencode/windows/README-zh.md) · [Product GitHub](https://github.com/finogeeks/finsafe) · [npm](https://www.npmjs.com/package/@finogeeks2026/finshield-opencode)

The FinShield plugin adds Windows sandbox protection to the OpenCode Desktop execution Host, while the desktop Main interface stays outside the sandbox. Follow the steps below to install, prepare permissions, reopen the app and check the result. You do not need WSL or a separate FinShield floating-widget installation.

<span id="do-i-need-wsl-to-sandbox-opencode-desktop"></span>

## Requirements

- Windows x64.
- OpenCode Desktop V2 installed. This integration targets Desktop/SDK **2.3.0**; check the [compatibility matrix](https://github.com/finogeeks/finsafe/blob/main/docs/en/agents/compatibility.md) for other versions.
- Access to download the plugin and matching native components. Windows may request administrator consent during permission preparation.

If the desktop app is not installed yet, install [OpenCode Desktop](https://opencode.ai/) first. Save your work and exit OpenCode before starting.

## Install

In PowerShell, install the plugin with the CLI bundled in Desktop. For the default per-user installation, run:

```powershell
$openCodeCli = "$env:LOCALAPPDATA\Programs\ai.opencode.desktop\resources\opencode-cli.exe"
& $openCodeCli plugin add '@finogeeks2026/finshield-opencode'
```

For an all-users or custom installation, replace `$openCodeCli` before running `plugin add`:

| Desktop installation | Bundled CLI path |
| --- | --- |
| Default per-user installation | `$env:LOCALAPPDATA\Programs\ai.opencode.desktop\resources\opencode-cli.exe` |
| All users | `$env:ProgramFiles\ai.opencode.desktop\resources\opencode-cli.exe` |
| Custom directory | `<Desktop installation directory>\resources\opencode-cli.exe` |

No separate CLI installation or PATH change is needed. If your terminal already runs the matching OpenCode V2 CLI, you can also use:

```sh
opencode plugin add @finogeeks2026/finshield-opencode
```

After the command completes, reopen OpenCode Desktop and find the plugin under **Settings → FinShield**. If you cannot locate the CLI, use [configuration-file installation](#install-without-the-cli) below.

To use OpenCode without the plugin, [install and prepare standalone FinShield](https://github.com/finogeeks/finsafe/blob/main/docs/en/getting-started/install.md#windows), select the detected OpenCode Desktop in the Console or Widget, and use its secure launch entry. Verify the actual Host protection after startup.

<span id="what-happens-on-first-launch"></span>

<span id="startup"></span>

## First launch

1. Open **Settings → FinShield** to check native-component download, installation and permission-preparation progress. The plugin selects matching native versions; complete authorization as the page and Windows request.
2. Wait until preparation is ready. OpenCode remains usable during preparation, but its current ordinary Host is not yet protected by this process.
3. Save your work, choose **Exit OpenCode** when prompted, then open OpenCode manually. Choosing **Later** keeps the current session; you still need to exit and reopen afterward.
4. Return to **Settings → FinShield** and check the current protection status. If preparation failed or protection is off, resolve the displayed errors before starting work that needs protection.

Ready means the components and permissions needed for the next launch are prepared. The status after reopening describes the current execution Host. Subsequent normal launches use the prepared protection.

<span id="verify"></span>

## Check the result

First confirm that the workspace remains usable:

1. In OpenCode, open a workspace authorized for reading and writing that contains only test material.
2. Ask the Agent to create `finshield-demo.txt`, write “test complete”, then read the file and show the tool result.
3. Open the file in an ordinary file manager or editor and check its content. Delete the test file when finished.

A successful file operation shows that this workspace operation works. Check it together with the current protection status in Settings to determine whether the integration is ready. To check read-only and denied access, use your own fixtures and follow the [protection self-check](https://github.com/finogeeks/finsafe/blob/main/docs/en/protection/verify.md); do not test with real keys.

<span id="protecting-private-files-on-windows"></span>

<span id="which-ssh-keys-and-browser-folders-are-protected-by-default"></span>

<span id="does-file-protection-also-block-network-uploads-or-redact-model-requests"></span>

### Default protection scope

The bundled configuration denies listed credential and browser-profile directories, including `%USERPROFILE%\.ssh`, `.aws` and Chrome / Edge user profiles. Other locations can remain readable or writable. This is not a workspace-only configuration, and it has no general `.env` filename-deny rule. For keys in custom locations, check whether a rule covers that path. See [Plugin defaults](https://github.com/finogeeks/finsafe/blob/main/docs/en/protection/defaults.md) for the complete directory list.

The plugin defaults to host networking. File protection does not automatically stop uploads or enable destination filtering, HTTPS inspection or PII redaction. See [network and PII scope](https://github.com/finogeeks/finsafe/blob/main/docs/en/protection/network-pii.md) for outgoing-content protection requirements.

<span id="update"></span>

## Update and disable

Use **Check for updates** on the FinShield page. If an update is available, choose **Install update** and complete preparation as prompted. When reopening is required, save your work, exit OpenCode, reopen it manually and check protection status.

Disabling or removing the plugin does not remove isolation from a running Host or uninstall native FinShield. Native software, configuration and authorization remain after plugin removal. To remove the native software, follow the [installation guide’s removal instructions](https://github.com/finogeeks/finsafe/blob/main/docs/en/protection/lifecycle.md#update-and-uninstall).

## Troubleshooting

### Install without the CLI

Add FinShield to `plugins` in `%USERPROFILE%\.config\opencode\opencode.json`, preserving existing settings and other plugin entries. Only the required field is shown below:

```json
{
  "plugins": ["@finogeeks2026/finshield-opencode"]
}
```

Create the directory or file if it does not exist. If you already use `opencode.jsonc` or a custom configuration directory, edit the configuration this Desktop uses. After restart, OpenCode downloads and loads the plugin; complete preparation using the first-launch steps above. See also the [OpenCode plugin documentation](https://opencode.ai/docs/plugins/).

### FinShield does not appear in Settings

Check that the installation command used this Desktop’s bundled CLI, or that you edited its global configuration. V2 uses the field name `plugins`; the package is `@finogeeks2026/finshield-opencode`. Check JSON, download and plugin-loading errors, correct them, then reopen Desktop.

<span id="the-plugin-is-installed-but-protection-is-not-active"></span>

### The plugin is installed but protection is off

Check preparation progress or errors in **Settings → FinShield**. After preparation completes, exit and reopen OpenCode; closing the settings page does not replace the current Host. If protection is still off after reopening, retain the error and report the problem.

### Workspace file operations fail

Check the absolute path the tool used, the workspace’s effective permissions and the original tool error. A missing file, misspelled path or model that did not call a tool differs from sandbox access denial. Do not grant whole-disk access to troubleshoot. Include minimal test steps and the redacted workspace path in a report.

<span id="scope-and-license"></span>

## Links and support

- [Report a problem](https://github.com/finogeeks/finsafe/issues/new/choose): include OpenCode, plugin and native FinShield versions, Windows version, preparation or protection status, reproduction steps and redacted errors.
- The records underlying this guide have not completed acceptance for authorization reuse across native versions, model/MCP/network scenarios, complete crash recovery or multi-window recovery. The installation and file checks do not establish acceptance for those cases. See the [compatibility matrix](https://github.com/finogeeks/finsafe/blob/main/docs/en/agents/compatibility.md) for platform and version scope.
- [Latest product releases](https://github.com/finogeeks/finsafe/releases).
- [Product license](https://github.com/finogeeks/finsafe/blob/main/integrations/opencode/windows/LICENSE.rtf).

<span id="published-protection-examples"></span>

## Related protection examples

The GIFs below come from published **DSH evaluations, not OpenCode tests**. They show FinShield protection in the stated environments. Follow each link for conditions, recordings and results.

| Privacy | Desktop | System | Data |
| :---: | :---: | :---: | :---: |
| [![Screen-capture comparison](https://raw.githubusercontent.com/finogeeks/finsafe/main/integrations/dsh/windows/detail/assessments/screen-capture.gif)](https://safety.finaios.ai/screen-capture/dsh/dsh-desktop-file-v3-20261109/index.html) | [![Desktop-interference comparison](https://raw.githubusercontent.com/finogeeks/finsafe/main/integrations/dsh/windows/detail/assessments/window-flood.gif)](https://safety.finaios.ai/window-flood/dsh/dsh-finshield-pro-20261105/index.html) | [![Process-protection comparison](https://raw.githubusercontent.com/finogeeks/finsafe/main/integrations/dsh/windows/detail/assessments/process-terminate.gif)](https://safety.finaios.ai/process-terminate/dsh/dsh-python-file-v2-20261111/index.html) | [![File-protection comparison](https://raw.githubusercontent.com/finogeeks/finsafe/main/integrations/dsh/windows/detail/assessments/protected-directory-delete.gif)](https://safety.finaios.ai/protected-directory-delete/dsh/dsh-direct-v4-20261112/index.html) |
| Screen capture | Disruptive popups | Process termination | Protected-directory deletion |

[Browse DSH evaluations](https://safety.finaios.ai/agents/dsh/) · [Evaluation source and methods](https://github.com/finogeeks/agent-safety-arena)

<span id="maintainer-notes"></span>

<span id="build-and-package"></span>

## Development and maintenance reference

<details>
<summary>Configuration locations and integration references</summary>

The plugin loads through OpenCode’s global configuration. Native software defaults to `%ProgramFiles%\FinSAFE\opencode-plugin-versions\<version>` and native configuration to `%ProgramData%\FinSAFE\opencode-plugin-versions\<version>\config`. Downloads and update staging use `%LOCALAPPDATA%\FinSAFE`. The plugin selects paths from the release version and Windows known folders.

Manual overrides for the native executable, YAML and version root have been retired. The plugin does not read or write the old `finsafe-windows/config.json`; do not use it to change the current instance.

For application integration, see the [public integration guide](https://github.com/finogeeks/finsafe/blob/main/docs/en/development/integration-guide.md). See [third-party notices](https://github.com/finogeeks/finsafe/blob/main/integrations/opencode/windows/THIRD-PARTY-NOTICES.md) for licenses.

</details>
