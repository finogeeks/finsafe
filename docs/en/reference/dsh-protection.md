---
pageType: reference
---

# DSH protection reference: files, devices and high-risk operations

Applies to the FinShield DSH plugin's default policies on Windows and macOS.

[简体中文](../../zh-CN/reference/dsh-protection.md)

This page lists default controls by resource and operation. First open **Plugins → Installed → FinShield** and confirm that the current session is protected. Custom policies and explicit compatibility grants can change the result.

## Which processes are protected

Both integrations protect the Host running the Agent and its tools, including children started through the protected entry. DSH Main retains ordinary permissions to display the desktop window and handle desktop interaction. Existing external applications, independent MCP services and remote APIs use their own permissions.

Windows enforces restrictions through AppContainer tokens, object ACLs and Job/UI rules. macOS confines the Host with Seatbelt; children inherit its rules. Python, Node.js, shells and native extensions remain subject to the operating system's resource checks.

API and service names below identify resource classes. FinShield does not maintain a per-API interception blacklist. The same API can produce different results for different targets and requested permissions.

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
| Time, memory, process count and CPU | Shipped timeout, memory and process-count limits are `max`; a CPU field alone is not verified quota enforcement | Policy numbers are not Linux cgroup-equivalent quotas; see [resource limits](../protection/resource-limits.md) for execution and measurement scope |

## Files: the actual protected paths

The [DSH guide](https://finshield.finogeeks.club/en/agents/dsh.html#windows-files) lists all seven Windows read-only rules, 41 deny rules and explicit writable directories. Its [macOS table](https://finshield.finogeeks.club/en/agents/dsh.html#macos-files) covers Homebrew, software/runtime paths, workspaces, caches, browsers and credentials.

- **Windows read-only examples:** `%APPDATA%\Microsoft`, `%LOCALAPPDATA%\Microsoft`, `%ProgramData%\Microsoft` and FinShield installation/configuration paths. Explicitly denied Teams, Edge and Outlook children remain denied.
- **Windows deny examples:** `%USERPROFILE%\.ssh`, `.aws`, `.gnupg`, `.kube`, and listed browser, password-store, messaging and mail data. The complete table supplies each root and subpath.
- **macOS credentials:** reads of `~/.ssh`, `~/.aws`, `~/.gnupg`, `~/.kube`, `~/.config/gcloud`, `~/.config/gh`, `~/.docker/config.json` and `~/.netrc` are denied by default.
- **macOS environment files:** `.env`, `.env.local` and `.env.production` at each existing writable-directory root have read denials. This is not recursive matching of every file with those names.

Read-only files remain readable; writable files can still be overwritten or deleted. Content made readable to a task may enter model requests. File permissions do not retract text already read.

## Camera, microphone, screen and clipboard

Device restrictions apply to the protected process making the request. DSH Main, existing browsers and external services have their own system permissions; Host status does not determine their capture access.

Windows checks device capabilities, AppContainer identity and privacy settings. Job/UI separately restricts clipboard reads and writes, external USER objects, global atoms, desktop/session operations, system parameters, display settings, and supported IME/injection operations. See [Windows system and desktop protection](../protection/windows-security.md).

macOS defaults deny microphone-device and clipboard-service access. Keychain controls cover both services and file reads/writes under `~/Library/Keychains` and `/Library/Keychains`. Granting one category does not grant the others or change the user's macOS privacy authorizations.

Screen capture requires separate assessment. Existing Windows Job/UI masks do not completely prevent same-desktop screen reads through `GetDC(NULL)`. macOS has no dedicated screen-capture control. The public Windows GIFs cover specific versions, configurations and calls; see [evaluation records](dsh-integration-records.md#published-scenarios).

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

The plugin defaults to host networking. Configure website and model-API controls in [FinShield Personal Edition](../getting-started/download.md). The DSH plugin does not currently provide PII redaction, TLS content inspection or automatic outbound approval.

Protection status identifies the current Host's sandbox membership. Check paths, devices, APIs and quotas separately rather than treating installation, a configuration field or one recording as a result for all controls. Use owned files, processes and receivers; see [Check that protection works](../protection/verify.md). Configuration inspection and existing evaluation scope are recorded in [DSH integration records](dsh-integration-records.md#default-path-rules).
