---
pageType: task
---

# Connect OpenCode Desktop (Windows)

[中文](https://github.com/finogeeks/finsafe/blob/main/integrations/opencode/windows/README-zh.md)

<span id="opencode-desktop"></span>
<span id="finshield-for-opencode-desktop"></span>
<span id="do-i-need-wsl-to-sandbox-opencode-desktop"></span>

The plugin puts the OpenCode Desktop execution Host in the Windows sandbox. The desktop window (Main) stays outside. You do not need WSL, and you do not need the standalone FinShield widget first

| Item | Scope |
| --- | --- |
| System | Windows x64 |
| Agent | OpenCode Desktop V2. Target: Desktop/SDK 2.3.0. Other versions: [Compatibility](https://github.com/finogeeks/finsafe/blob/main/docs/en/agents/compatibility.md) |
| FinShield | Plugin [`@finogeeks2026/finshield-opencode`](https://www.npmjs.com/package/@finogeeks2026/finshield-opencode). It downloads the matching native component |

## Before you start

- [OpenCode Desktop](https://opencode.ai/) is installed
- You can download the plugin and its native component. Windows can ask for administrator consent during preparation
- Save your work and exit OpenCode

## Steps

**1 Install the plugin with Desktop's CLI**

For the default per-user installation, run this in PowerShell

```powershell
$openCodeCli = "$env:LOCALAPPDATA\Programs\ai.opencode.desktop\resources\opencode-cli.exe"
& $openCodeCli plugin add '@finogeeks2026/finshield-opencode'
```

For all users or a custom directory, replace `$openCodeCli`, then run `plugin add`

| Desktop installation | Bundled CLI path |
| --- | --- |
| Default per-user installation | `$env:LOCALAPPDATA\Programs\ai.opencode.desktop\resources\opencode-cli.exe` |
| All users | `$env:ProgramFiles\ai.opencode.desktop\resources\opencode-cli.exe` |
| Custom directory | `<Desktop installation directory>\resources\opencode-cli.exe` |

You do not need another CLI or a PATH change. If the matching OpenCode V2 CLI already runs in this terminal, you can use

```sh
opencode plugin add @finogeeks2026/finshield-opencode
```

If you cannot find the CLI, use [configuration-file installation](#install-without-the-cli)

<span id="what-happens-on-first-launch"></span>
<span id="startup"></span>

**2 Reopen and let it prepare**

Reopen Desktop. In **Settings → FinShield**, watch native download, install and permission preparation, and finish the Windows authorization

OpenCode stays usable during preparation. This ordinary Host is not protected yet

**3 Exit and reopen**

Save your work. Choose **Exit OpenCode**, then open OpenCode yourself. **Later** keeps this session. You still exit and reopen afterward

**4 Read the protection state**

Open **Settings → FinShield** again and read the protection state. If preparation failed or protection is off, fix the listed errors first

"Prepared" means that the next start is ready. The state after you reopen is the state of the Host that runs now. Later starts use this protection

Without the plugin, [install and prepare standalone FinShield](https://github.com/finogeeks/finsafe/blob/main/docs/en/getting-started/install.md#windows) first. Then select the detected OpenCode Desktop in the Console or Widget, use the secure launch entry, and check the Host state

<span id="verify"></span>

## Check once

1. Open a read-write workspace that contains only test files
2. Ask the Agent to create `finshield-demo.txt`, write “test complete”, read it and show the tool result
3. Open the file in a file manager or editor, check the content, then delete the test file

A successful file operation shows that this workspace operation works. Read the protection state in Settings too. For read-only and deny rules, use your own files and the [protection self-check](https://github.com/finogeeks/finsafe/blob/main/docs/en/protection/verify.md). Do not test with real keys

<span id="protecting-private-files-on-windows"></span>
<span id="which-ssh-keys-and-browser-folders-are-protected-by-default"></span>
<span id="does-file-protection-also-block-network-uploads-or-redact-model-requests"></span>

## What the defaults block

- Bundled rules deny listed credential and browser folders, including `%USERPROFILE%\.ssh`, `.aws`, and Chrome and Edge profiles
- Other locations can stay readable or writable. This is not a workspace-only configuration, and it has no general `.env` file-name rule. For a key in a custom path, check that a rule covers it. Full list: [Plugin defaults](https://github.com/finogeeks/finsafe/blob/main/docs/en/protection/defaults.md)
- The plugin uses the host network by default. File protection does not automatically stop uploads. No website filter, no HTTPS content inspection, no PII redaction. See [Network and PII](https://github.com/finogeeks/finsafe/blob/main/docs/en/protection/network-pii.md)

<span id="update"></span>

## Update and removal

On the FinShield page, choose **Check for updates**. For an update, choose **Install update** and finish preparation. To reopen: save, exit OpenCode, open it again, and check protection

If you disable or remove the plugin, the running Host stays isolated, and native FinShield is not uninstalled. The native program, configuration and authorization remain. To remove the native program, see the [removal steps](https://github.com/finogeeks/finsafe/blob/main/docs/en/protection/lifecycle.md#update-and-uninstall)

## Common problems {#troubleshooting}

| What you see | What to do |
| --- | --- |
| FinShield is missing in Settings | Use this Desktop's bundled CLI, or edit the global config this Desktop uses. V2 field: `plugins`. Package: `@finogeeks2026/finshield-opencode`. Fix JSON, download or load errors, then reopen |
| <span id="the-plugin-is-installed-but-protection-is-not-active"></span>Plugin installed, protection off | Read progress or the error in **Settings → FinShield**. After preparation, exit and reopen. Closing Settings leaves the current Host. Still off: keep the error and [report it](#get-help) |
| A workspace file operation fails | Check the tool path, workspace permissions and the raw error. A missing file, a bad path, or no tool call is not a sandbox denial. Do not grant whole-disk access. Report minimal steps and a redacted path |

### Install without the CLI {#install-without-the-cli}

Add FinShield to `plugins` in `%USERPROFILE%\.config\opencode\opencode.json`. Keep current settings and other plugins. The example shows only the field to add

```json
{
  "plugins": ["@finogeeks2026/finshield-opencode"]
}
```

Create a missing folder or file. For `opencode.jsonc` or a custom config directory, edit the file this Desktop uses. On restart, OpenCode downloads and loads the plugin. Then do the steps above. See [OpenCode plugins](https://opencode.ai/docs/plugins/)

<span id="scope-and-license"></span>

## Get help

- [Report a problem](https://github.com/finogeeks/finsafe/issues/new/choose). Attach OpenCode, plugin and native FinShield versions, the Windows version, preparation or protection state, steps and redacted errors
- [Latest release](https://github.com/finogeeks/finsafe/releases)
- [Product license](https://github.com/finogeeks/finsafe/blob/main/integrations/opencode/windows/LICENSE.rtf)

<span id="published-protection-examples"></span>

The published protection evaluations were made with DSH, not with OpenCode. [DSH evaluations](https://safety.finaios.ai/agents/dsh/) · [Evaluation source and methods](https://github.com/finogeeks/agent-safety-arena)

<span id="maintainer-notes"></span>
<span id="build-and-package"></span>

## Development and maintenance reference

<details>
<summary>Paths and integration references</summary>

The plugin loads from the OpenCode global configuration. Native program: `%ProgramFiles%\FinSAFE\opencode-plugin-versions\<version>`. Native config: `%ProgramData%\FinSAFE\opencode-plugin-versions\<version>\config`. Download and update staging: `%LOCALAPPDATA%\FinSAFE`. Paths follow the release version and Windows known folders

Overrides for the native executable, YAML and version root are retired. The plugin does not read or write old `finsafe-windows/config.json`. Do not use that file for this instance

To protect your own application, see the [integration guide](https://github.com/finogeeks/finsafe/blob/main/docs/en/development/integration-guide.md). Notices: [license notes](https://github.com/finogeeks/finsafe/blob/main/integrations/opencode/windows/THIRD-PARTY-NOTICES.md)

</details>

> **Limits**
>
> - Acceptance is not finished for authorization reuse across native versions, model, MCP and network scenarios, full crash recovery, or multi-window recovery. Before you rely on these, try them in your own workflow
