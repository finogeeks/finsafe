---
pageType: reference
---

<a id="install-and-use-finshield-in-dsh-desktop"></a>
<a id="dsh-desktop-windows"></a>
<a id="dsh-desktop"></a>
<a id="dsh-desktop-protection"></a>

# DeepSeek Harness (DSH) sandbox: FinShield security plugin

FinShield is a local sandbox security plugin for DeepSeek Harness (DSH) Desktop. It uses operating-system permissions to restrict which files and system resources the task execution Host, tools and their child processes can access. Use it to limit access to credentials and system resources while letting DSH work with the local files your task needs.

Available for DSH Desktop on Windows and macOS, with the same plugin package on both platforms and support for Apple and Intel Macs. Check the [current plugin metadata](https://registry.npmjs.org/@finogeeks2026/finshield-dsh/latest) for DSH and Node version requirements, or the [compatibility guide](https://github.com/finogeeks/finsafe/blob/main/docs/en/agents/compatibility.md) for other integration options.

[中文](README-zh.md)

<span id="finshield-protect-your-privacy-system-and-data"></span>

## Choose the protection for your task

DSH's [native sandbox service](https://github.com/deepseek-ai/deepseek-harness/blob/master/packages/sandbox/sandbox/README.md) provides per-command file-access modes such as `read-only` and `workspace-write`; enforcement depends on the executor, backend and configuration. This page covers the FinShield plugin's permissions for the execution Host, tools and system resources, for users who need to check access to sensitive paths, the clipboard or other processes on their own computer.

FinShield enforces local resource permissions. It does not provide cloud containers or code vulnerability scans. Windows uses AppContainer and macOS uses Seatbelt. The default resource permissions below ship with the plugin; a custom policy defines its own effective rules.

> **Limits**
>
> - Files in writable directories can still be changed or deleted. The Windows root rule defaults to `read_write`, so files outside the workspace can also be writable.
> - The desktop Main process, existing external apps, independent MCP services and remote APIs use their own permissions. Host protection does not put those entry points inside the same boundary.
> - The plugin defaults to host networking, without a website allowlist or PII redaction. Use [FinShield Personal Edition](https://github.com/finogeeks/finsafe/blob/main/docs/en/getting-started/download.md) when you need website and model-API access controls.
>
> See [DSH integration records](https://github.com/finogeeks/finsafe/blob/main/docs/en/reference/dsh-integration-records.md) for configuration checks, Windows evaluations and installation acceptance scope.

<a id="before-you-install"></a>

## Install and confirm protection {#install-in-dsh-desktop}

1. In DSH Desktop, open **Plugins → Add plugin** and install the same package on either platform:

   ```text
   @finogeeks2026/finshield-dsh
   ```

2. Enable FinShield. Follow the page's prompt to save your work and reopen DSH.
3. Open **Plugins → Installed → FinShield** and confirm that the current session shows **Protected**.

If `@finogeeks2026/finshield` is still installed, remove it in DSH before adding the new package. Do not enable both. For detailed installation states and update troubleshooting, see the [Windows operations reference](OPERATIONS.md).

Start with a temporary file you own: ask DSH to create `allowed.txt` in a writable workspace, write `finshield-check-allowed`, and read it back. Open the file yourself to check its contents. This checks an allowed operation; to check denial rules, follow the [protection verification guide](https://github.com/finogeeks/finsafe/blob/main/docs/en/protection/verify.md#first-verification) with test files in read-only or denied directories. Do not use real credentials.

## Which processes are protected

Both integrations protect the Host running the Agent and its tools, including children started through the protected entry. DSH Main retains ordinary permissions to display the desktop window and handle desktop interaction. Existing external applications, independent MCP services and remote APIs use their own permissions.

Windows enforces restrictions through AppContainer tokens, object ACLs and Job/UI rules. macOS confines the Host with Seatbelt; children inherit its rules. Python, Node.js, shells and native extensions remain subject to the operating system's resource checks.

API and service names below identify resource classes. FinShield does not maintain a per-API interception blacklist. The same API can produce different results for different targets and requested permissions.

<a id="high-risk-operations-beyond-files"></a>

## Default controls

| Operation or resource | Windows | macOS |
| --- | --- | --- |
| Read, overwrite or delete files | Effective `read_execute`, `read_write` and `deny` rules; the default root remains `read_write` | Default denial with DSH directory grants and additional sensitive-path read denials |
| Camera | Direct device access depends on AppContainer capabilities, device permissions and system privacy settings; this does not establish coverage of every capture path | No dedicated camera grant or permission switch; ungranted devices and services follow default denial, with capture paths checked separately |
| Microphone | Direct audio-device access is subject to AppContainer and system privacy permissions | Default `microphone: false` generates a `device-microphone` denial |
| Screenshots and recording | Job/UI does not provide complete screen-capture isolation; one recorded case does not cover every capture API | No dedicated screen-capture permission switch; file, clipboard and microphone rules are not complete recording protection |
| Clipboard reads and writes | Default Job/UI restrictions treat reading and writing separately; ordinary Main interactions are distinct from Host access | Default `clipboard: deny` blocks the `com.apple.pasteboard.1` service |
| Keychains, passwords and login data | Deny rules cover named browser, password-store and developer-credential paths; system objects retain their ACL checks | Default `keychain: deny` blocks keychain services and user/system keychain file reads and writes; other credentials have path read denials |
| Query or control external processes | `OpenProcess` and related operations check requested rights against target ACLs, tokens and integrity boundaries | Process information and signals default to `same-sandbox`, permitting the corresponding operations on self and same-sandbox processes |
| Terminate processes, write memory or duplicate handles | `TerminateProcess`, `WriteProcessMemory` and `DuplicateHandle` require target-specific rights that confinement does not automatically grant | No general cross-sandbox process-control or debugging grant; same-sandbox operations follow the default rules |
| Start shells, programs and children | Task programs can run; tools started through the protected entry retain restrictions | `process-exec` and `process-fork` are allowed; children inherit Seatbelt rather than gaining ordinary host permissions |
| Launch external apps or automate the desktop | Job/UI and Windows permissions constrain external USER objects, desktop and session operations | Default `external_app_launch: false` denies Launch Services `lsopen` and Apple Events sending |
| Registry, services and system settings | Registry and service ACLs apply; Job/UI separately restricts system parameters, display settings and applicable desktop operations | No Windows registry; system-file writes and service connections follow Seatbelt grants |
| Environment variables | Inherited environment plus launch overlays; no equivalent general macOS-style allowlist | Clear the child environment, then supply baseline, DSH-compatible and explicitly authorized variables |
| Websites, model APIs and outbound text | Default `network.mode: host`; the plugin provides no website allowlist or PII filter | Default `network: host`; model-request bodies are not automatically inspected or rewritten, while sensitive local sockets have separate rules |
| Time, memory, process count and CPU | Shipped timeout, memory and process-count limits are `max`; a CPU field alone is not verified quota enforcement | Policy numbers are not Linux cgroup-equivalent quotas; see [resource limits](https://github.com/finogeeks/finsafe/blob/main/docs/en/protection/resource-limits.md) for execution and measurement scope |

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

## Camera, microphone, screen and clipboard

Device restrictions apply to the protected process making the request. DSH Main, existing browsers and external services have their own system permissions; Host status does not determine their capture access.

Windows checks device capabilities, AppContainer identity and privacy settings. Job/UI separately restricts clipboard reads and writes, external USER objects, global atoms, desktop/session operations, system parameters, display settings, and supported IME/injection operations. See [Windows system and desktop protection](https://github.com/finogeeks/finsafe/blob/main/docs/en/protection/windows-security.md).

macOS defaults deny microphone-device and clipboard-service access. Keychain controls cover both services and file reads/writes under `~/Library/Keychains` and `/Library/Keychains`. Granting one category does not grant the others or change the user's macOS privacy authorizations.

Screen capture requires separate assessment. Existing Windows Job/UI masks do not completely prevent same-desktop screen reads through `GetDC(NULL)`. macOS has no dedicated screen-capture control. The public Windows GIFs cover specific versions, configurations and calls; see [evaluation records](https://github.com/finogeeks/finsafe/blob/main/docs/en/reference/dsh-integration-records.md#published-scenarios).

## Processes, external apps and system operations

Windows checks process query, termination, memory-write and handle-duplication rights separately. Registry, service, named-pipe and shared-object operations also use their own ACLs; Job/UI does not disable all IPC.

macOS allows local program execution and child creation, retaining same-sandbox process queries and signals while restricting cross-sandbox operations. Launch Services application opening and Apple Events sending are denied by default, limiting delegation to independently privileged apps. Explicitly authorizing external launch requires separate assessment of the launched app's permissions.

Docker-style management sockets are not ordinary documents. macOS restricts connections to identified sensitive Unix sockets such as `~/.docker/run/docker.sock` and `~/.orbstack/run/docker.sock`. Windows named pipes follow object permissions rather than this macOS path list.

## Environment variables passed to tools

The macOS baseline is `PATH`, `HOME`, `TMPDIR`, `SHELL`, `TERM`, `COLORTERM`, `LANG`, `LC_ALL`, `LC_CTYPE` and `TZ`.

DSH compatibility additionally passes `ELECTRON_RUN_AS_NODE`, `NODE_CHANNEL_FD`, `NODE_CHANNEL_SERIALIZATION_MODE`, `DSH_HOME`, `DSH_CLIENT_VERSION`, `DSH_TELEMETRY_MODE`, `PNPM_HOME`, `XDG_DATA_HOME`, `XDG_CACHE_HOME` and `MAC_CHROMIUM_TMPDIR`. Explicitly authorized variables and runtime-generated values are merged separately.

Unlisted host variables, including unauthorized API keys or loader variables, are not automatically passed. Tools can still read values explicitly supplied to them; this is not interception of individual `getenv` calls.

Windows inherits its startup environment and applies launch overlays without the same default allowlist. The macOS filter is not a shared cross-platform feature. Protected status alone does not mean Windows tools cannot read inherited secrets.

## Network, resources and verification

The plugin defaults to host networking. Configure website and model-API controls in [FinShield Personal Edition](https://github.com/finogeeks/finsafe/blob/main/docs/en/getting-started/download.md). The DSH plugin does not currently provide PII redaction, TLS content inspection or automatic outbound approval.

Protection status identifies the current Host's sandbox membership. Check paths, devices, APIs and quotas separately rather than treating installation, a configuration field or one recording as a result for all controls. Use owned files, processes and receivers; see [Check that protection works](https://github.com/finogeeks/finsafe/blob/main/docs/en/protection/verify.md). Configuration inspection and existing evaluation scope are recorded in [DSH integration records](https://github.com/finogeeks/finsafe/blob/main/docs/en/reference/dsh-integration-records.md#default-path-rules).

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

[Windows operations](OPERATIONS.md) · [Windows process architecture](DESIGN.md) · [Configuration and evaluation records](https://github.com/finogeeks/finsafe/blob/main/docs/en/reference/dsh-integration-records.md) · [Third-party notices](../THIRD-PARTY-NOTICES.md) · [Product license](../LICENSE.rtf)
