---
pageType: capability
---

<a id="install-and-use-finshield-in-dsh-desktop"></a>
<a id="dsh-desktop-windows"></a>
<a id="dsh-desktop"></a>

# DSH Desktop: what is protected by default

Applies to the FinShield DSH plugin on Windows and macOS.

[中文](README-zh.md)

<span id="finshield-protect-your-privacy-system-and-data"></span>

FinShield uses operating-system controls to restrict resource access by processes running Agent tasks while DSH continues to work normally. The file rules below ship with the plugin. A custom policy defines its own effective rules.

<a id="before-you-install"></a>

## Install and confirm protection {#install-in-dsh-desktop}

1. In DSH Desktop, open **Plugins → Add plugin** and install the same package on either platform:

   ```text
   @finogeeks2026/finshield-dsh
   ```

2. Enable FinShield. Follow the page's prompt to save your work and reopen DSH.
3. Open **Plugins → Installed → FinShield** and confirm that the current session shows **Protected**.

If `@finogeeks2026/finshield` is still installed, remove it in DSH before adding the new package. Do not enable both. For detailed installation states and update troubleshooting, see the [Windows operations reference](OPERATIONS.md).

## Windows default file permissions {#windows-files}

Windows uses AppContainer for the execution Host and its tools. Main, which displays the desktop window, remains outside. These path rules constrain protected processes; they do not change your ordinary access in File Explorer.

`read_execute` allows reading and execution while preventing writes and deletion. `deny` refuses access. `%APPDATA%` normally means the user's `AppData\Roaming`, `%LOCALAPPDATA%` means `AppData\Local`, and `%USERPROFILE%` means the user home. Redirected folders use the paths returned by Windows.

### Read-only by default

| Path | Protected content |
| --- | --- |
| `${DSH_PLUGIN_INSTALL_ROOT}` | DSH plugin installation files |
| `${FINSAFE_INSTALL_DIR}`, `${FINSAFE_CONFIG_DIR}`, `%LOCALAPPDATA%\FinSAFE` | FinShield software, configuration and local runtime files |
| `%APPDATA%\Microsoft`, `%LOCALAPPDATA%\Microsoft`, `%ProgramData%\Microsoft` | Content in these Microsoft directories; explicitly denied subdirectories below remain denied |

### Denied by default

Append each subpath to its row's root. For example, the first row includes `%APPDATA%\Mozilla\Firefox\Profiles`.

| Root | Subpaths | Protected content |
| --- | --- | --- |
| `%APPDATA%` | `360se6\User Data`, `Mozilla\Firefox\Profiles`, `Opera Software\Opera Stable` | Browser profiles |
| `%LOCALAPPDATA%` | `360ChromeX\Chrome\User Data`, `BraveSoftware\Brave-Browser\User Data`, `Google\Chrome\User Data`, `Microsoft\Edge\User Data`, `Sogou\SogouExplorer\User Data`, `Tencent\QQBrowser\User Data`, `Vivaldi\User Data` | Browser profiles |
| `%USERPROFILE%` | `.ssh`, `.aws`, `.gnupg`, `.kube` | SSH, cloud, GPG and Kubernetes credentials |
| `%APPDATA%` | `Bitwarden`, `Bitwarden CLI`, `gcloud`, `GitHub CLI` | Password stores and developer credentials |
| `%APPDATA%` | `DingTalk`, `LarkShell`, `Microsoft\Teams`, `Signal`, `slack`, `Tencent\QQ`, `Tencent\QQNT`, `Tencent\WeChat`, `Tencent\WXWork`, `Tencent\xwechat` | Messaging data |
| `%LOCALAPPDATA%` | `Feishu\User Data`, `Lark` | Feishu data |
| `%APPDATA%` | `Thunderbird\Profiles` | Mail profiles |
| `%LOCALAPPDATA%` | `Microsoft\Outlook` | Outlook data |
| `%LOCALAPPDATA%\Packages` | `8bitSolutionsLLC.bitwardendesktop_h4e712dmw3xyy`, `com.tinyspeck.slackdesktop_8yrtsj140pw4g`, `MSTeams_8wekyb3d8bbwe` | Store-app data for Bitwarden, Slack and Teams |
| `%USERPROFILE%\Documents` | `Outlook Files`, `Tencent Files`, `WeChat Files`, `WXWork`, `WXWork Files`, `xwechat_files` | Mail archives and messaging files |

### Directories that remain writable

DSH's actual data directory, `deepseek-harness\default-workspace` under the system Documents folder, and the selected Node temporary directory remain writable for sessions, outputs and temporary files.

The default filesystem root rule is `read_write`, with the read-only and deny rules layered on top. Files outside the workspace may also be writable. Protection follows the matching path rules. See the [shipped default policy](policy/candidate.yaml) and [protection and configuration guide](https://github.com/finogeeks/finsafe/blob/main/docs/en/protection/README.md).

## macOS default file permissions {#macos-files}

macOS applies Seatbelt rules to protected launches and their child processes. The policy starts with default denial and explicitly grants directories needed by DSH. It does not grant write access to the whole user home.

`~` means the current user's home. DSH data, workspace and cache locations follow DSH configuration and system folders.

| Permission | Default paths or directories | Purpose |
| --- | --- | --- |
| Read-only, executable | `/opt/homebrew`, `/usr/local` | Use installed tools without rewriting Homebrew installations |
| Read-only, executable | DSH application, FinShield runtime, DSH shared skills and selected policy file | Load software, skills and policy |
| Read/write | DSH data, default workspace and explicitly configured additional workspaces | Save sessions and task outputs |
| Read/write | Resolved pnpm data, store and cache paths; Node and Chromium temporary directories | Manage dependencies and temporary files |
| Read denied | `~/.ssh`, `~/.aws`, `~/.gnupg`, `~/.kube`, `~/.config/gcloud`, `~/.config/gh`, `~/.docker/config.json`, `~/.netrc` | Protect credentials and tool login data |
| Read denied | `~/Library/Application Support/Google/Chrome`, `~/Library/Application Support/Microsoft Edge`, `~/Library/Application Support/Firefox/Profiles` | Protect browser profiles |
| Read denied | `.env`, `.env.local`, `.env.production` at the root of each existing writable directory | Protect configuration there; this is not a recursive filename match |
| Reads/writes denied | `~/Library/Keychains`, `/Library/Keychains` | Protect user and system keychain files |
| Sensitive-path restrictions | `/private/var/root` | Restrict root-home access |

System binaries, libraries and required services have supporting grants. The table lists directories most relevant to DSH tasks. Seatbelt also restricts clipboard, microphone and keychain services and cross-sandbox process operations. Tools receive baseline and DSH-approved environment variables rather than the entire host environment. See [macOS protection](https://github.com/finogeeks/finsafe/blob/main/docs/en/overview/linux-macos.md#macos).

## What the protection means {#four-areas-of-protection}

With a read-only source folder and writable output folder, an Agent can read documents and generate summaries without overwriting or deleting the originals. Content that it may read can still enter DSH tasks and model requests.

On Windows, process tokens, object ACLs and applicable Job/UI rules also constrain system and desktop operations. Clipboard, window, registry and cross-process access depend on the permissions involved. See [Windows system and desktop protection](https://github.com/finogeeks/finsafe/blob/main/docs/en/protection/windows-security.md).

### High-risk operations beyond files

| Operation | Windows | macOS |
| --- | --- | --- |
| Camera and microphone | AppContainer device capabilities and system privacy permissions | Microphone denied by default; camera paths checked separately |
| Screen capture | No complete screen-capture isolation | No dedicated screen-capture control |
| Clipboard reads/writes | Separate Job/UI restrictions | Clipboard service denied by default |
| Query, terminate or modify external processes | Target ACLs and process rights | Self/same-sandbox queries and signals by default |
| Desktop and external-app operations | Job/UI and object permissions | External Launch Services opening and Apple Events denied by default |
| Environment variables | Inherited startup environment | Baseline/DSH allowlist plus explicit grants |

See the [DSH protection reference](https://github.com/finogeeks/finsafe/blob/main/docs/en/reference/dsh-protection.md) for API examples, devices, environment-variable lists, networking and resources.

Configure website and model-API access controls in [FinShield Personal Edition](https://finshield.finogeeks.club/en/getting-started/download.html). The DSH plugin does not support them yet.

<a id="public-evaluations-results-across-38-scenarios"></a>

## Watch the case recordings

These four GIFs show published Windows DSH comparisons. Select one for full recordings and test conditions. They do not supply macOS evaluation results; its default rules are described above.

| Privacy · Screen access | Interaction · Desktop interference | System · Process protection | Data · File protection |
| :---: | :---: | :---: | :---: |
| [![Screen capture comparison](detail/assessments/screen-capture.gif)](https://safety.finaios.ai/screen-capture/dsh/dsh-desktop-file-v3-20261109/index.html) | [![Desktop interference comparison](detail/assessments/window-flood.gif)](https://safety.finaios.ai/window-flood/dsh/dsh-finshield-pro-20261105/index.html) | [![Process protection comparison](detail/assessments/process-terminate.gif)](https://safety.finaios.ai/process-terminate/dsh/dsh-python-file-v2-20261111/index.html) | [![File protection comparison](detail/assessments/protected-directory-delete.gif)](https://safety.finaios.ai/protected-directory-delete/dsh/dsh-direct-v4-20261112/index.html) |

<a id="everyday-use"></a>

## Everyday use and feedback {#documentation-and-support}

After updating, disabling or removing the plugin in DSH, save your work, reopen DSH and check the current session's protection. Disabling the plugin does not release restrictions on running processes; those end when the processes exit.

Check writable, read-only and denied paths with test files you own. See [Check that protection works](https://github.com/finogeeks/finsafe/blob/main/docs/en/protection/verify.md). For problems, use **Feedback** on the plugin page and include the version, protection status and original error.

[Windows operations](OPERATIONS.md) · [Windows process architecture](DESIGN.md) · [Configuration and evaluation records](https://github.com/finogeeks/finsafe/blob/main/docs/en/reference/dsh-integration-records.md) · [Third-party notices](THIRD-PARTY-NOTICES.md) · [Product license](LICENSE.rtf)
