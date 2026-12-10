# Get started with FinShield

[中文](../../zh-CN/getting-started/install.md) · [Documentation](../README.md) · [Product home](https://github.com/finogeeks/finsafe) · [Agent Safety Evaluation](https://agent-safety-arena.finogeeks.club/index.html) ([中文](https://agent-safety-arena.finogeeks.club/zh-CN.html))

| Platform | Download | Contains |
| --- | --- | --- |
| Windows x64 | [`install-finshield.cmd`](https://github.com/finogeeks/finsafe/releases/latest/download/install-finshield.cmd) downloads and verifies the installer. For offline installation, download `finshield-<version>-x64-setup.exe`. | Installer, desktop Widget and Console, and the `finsafe` command |
| macOS, Apple Silicon | `finshield-<version>-macos-arm64.tar.zst` | `finsafe` command-line tool. No Intel package. |
| Linux, x86_64 GNU | `finshield-<version>-linux-x64.tar.zst` | `finsafe` command-line tool and helper programs |

In release v0.11.87 (2026-12-04), the Windows installer is 0.11.87 and both CLI archives contain `finsafe` 0.11.48. Each release lists the build for each archive in `release.json`. Get the files from the [latest release](https://github.com/finogeeks/finsafe/releases/latest).

## Choose an Agent and integration route

Start with the [compatibility matrix](../agents/compatibility.md) to confirm the Agent form, platform, and version scope.

| Platform | Route | Where to start |
| --- | --- | --- |
| Windows x64 | Plugin (preferred) | Follow the released plugin guide for [DSH Desktop](https://github.com/finogeeks/finsafe/blob/main/integrations/dsh/windows/README.md) or [OpenCode Desktop](#opencode-desktop) to install the native components and check protection. |
| Windows x64 | CLI | Follow the [Codex CLI](../agents/codex.md) or [Claude Code CLI](../agents/claude.md) guide. Neither needs a plugin. |
| Windows x64 | Desktop launcher | Start WorkBuddy, DSH, Hermes Desktop or OpenCode Desktop from the [Console or Widget](#windows). |
| Windows x64 | Test plugin | For the [Kilo CLI local interactive TUI](#kilo-cli), use the listed test plugin and matching native components. |
| macOS, Apple Silicon | CLI | Use `finsafe run` with a policy. For Hermes CLI, use the [`finsafe hermes` shortcut](#macos). |
| Linux, x86_64 GNU | CLI | Choose a [policy for your Agent](#linux) and start it with `finsafe run`. |

```mermaid
flowchart TD
    A[Choose Agent and platform] --> B{Released integration plugin?}
    B -->|Yes| C[Install and enable through its guide]
    B -->|No| D[Choose the CLI or desktop guide]
    C --> E[Verify effective permission scope]
    D --> E
```

## Complete your first verification {#first-verification}

After the platform setup below, follow this route before using real project or sensitive data:

1. Run the [no-account file or Inspector comparison](demos.md) for your platform. Keep the allowed result and denied result, and check the actual file or receiver effect. A setup failure is not a successful block.
2. Choose [permissions for your task](../protection/file-access.md#task-permissions), inspect the selected entry's [defaults and separately enabled controls](../protection/defaults.md#enable-separately), and activate through its supported workflow.
3. Use the [Agent launch table](../agents/README.md#select-a-platform-and-a-launch-route), then perform the [Agent-route self-check](../protection/verify.md#agent-route-check). Record the actual execution Host and request path; a component demo does not complete this step.

If a step fails, use [troubleshooting](#troubleshoot) and retain the original error.

## Windows

1. [Download `install-finshield.cmd`](https://github.com/finogeeks/finsafe/releases/latest/download/install-finshield.cmd) and double-click it. The assistant uses English prompts. Press Enter to download the latest stable installer and verify its SHA-256 and publisher signature, confirm the administrator prompt, and follow the wizard. For offline installation, run the matching `finshield-<version>-x64-setup.exe` directly.

   Find the desktop Widget. When it shows Not prepared, click the orb and choose Start preparation. Review and authorize permissions in the supporting Console when required. Windows may request administrator consent.
2. Open a new PowerShell window and run `finsafe version`. Compare the version with the Windows installer you downloaded.
3. Run the [file test](demos.md#clean-up-a-cache-keep-protected-data). Check that you can delete the writable test file and that the read-only file survives the deletion attempt.
4. Install and sign in to your Agent. For [Codex CLI](../agents/codex.md) or [Claude Code CLI](../agents/claude.md), follow its launch guide. For WorkBuddy, DSH, Hermes Desktop or OpenCode Desktop, expand the Widget at Agent standby. Correct invalid paths in the Console, including the Node.js directory for DSH. Click the Agent icon and wait for running status. Click its green-dot icon to reopen it.

### OpenCode Desktop

On Windows x64, OpenCode Desktop can use the released `@finogeeks2026/finshield-opencode` plugin or the standalone FinShield desktop launcher. The plugin integration targets Desktop/SDK 2.3.0; check the delivered package requirements for later versions.

Save your work and close OpenCode. Install the plugin with Desktop's bundled CLI from PowerShell:

```powershell
$openCodeCli = "$env:LOCALAPPDATA\Programs\ai.opencode.desktop\resources\opencode-cli.exe"
& $openCodeCli plugin add '@finogeeks2026/finshield-opencode'
```

Choose the CLI path for the Desktop installation you actually use:

| Desktop installation | Bundled CLI path in PowerShell |
| --- | --- |
| Default per-user | `$env:LOCALAPPDATA\Programs\ai.opencode.desktop\resources\opencode-cli.exe` |
| All users | `$env:ProgramFiles\ai.opencode.desktop\resources\opencode-cli.exe` |
| Custom directory | `<Desktop installation directory>\resources\opencode-cli.exe` |

For all-users or custom installations, change `$openCodeCli` before running `plugin add`. This uses Desktop's own CLI and requires no separate CLI installation or PATH change. If your terminal already resolves `opencode`, you can also run `opencode plugin add @finogeeks2026/finshield-opencode`.

The plugin manages its matching native FinShield installation. You can follow this plugin route directly without first completing the standalone Widget installation above. For a default managed installation, the directories are:

| Purpose | Default location |
| --- | --- |
| Native FinShield programs | `%ProgramFiles%\FinSAFE\opencode-plugin-versions\<version>` |
| Native configuration | `%ProgramData%\FinSAFE\opencode-plugin-versions\<version>\config` |
| Installer downloads | `%LOCALAPPDATA%\FinSAFE\opencode-plugin\downloads` |
| OpenCode global plugin configuration | `plugins` in `%USERPROFILE%\.config\opencode\opencode.json` |

`<version>` is the matching native release, such as `0.11.50`. The plugin derives native program and configuration directories from that release and Windows folders. If OpenCode uses `opencode.jsonc` or a custom configuration directory such as `XDG_CONFIG_HOME`, edit that configuration and preserve other settings and plugin entries. The old `finsafe-windows/config.json` is no longer read or written. OpenCode owns plugin-package storage separately from the native installation. See the [OpenCode plugin guide](https://github.com/finogeeks/finsafe/blob/main/integrations/opencode/windows/README.md) for the complete steps.

Open **Settings → FinShield**, follow the native-component installation and Windows authorization prompts, and wait for preparation to finish. Save your work, choose **Exit OpenCode**, then open OpenCode manually. Confirm the current protection status on the FinShield page. Preparation alone does not protect the current ordinary Host.

The plugin protects the execution Host while keeping Desktop Main outside AppContainer. Use **Check for updates** on the FinShield page and follow the installed version's update and reopen instructions. Disabling or removing the plugin does not undo confinement in a running Host or uninstall native FinShield; manage those separately.

To use OpenCode without the plugin, install and prepare standalone FinShield, select the detected OpenCode Desktop in the Console or Widget, and use its secure launch entry. Verify the actual Host protection after startup.

### Hermes Desktop

On Windows x64, install Hermes Desktop separately, then install and prepare standalone FinShield as above. The Console and Widget discover both registered MSIX and source-installed Hermes Desktop. Confirm the selected executable and native profile, then start it through FinShield's secure launch entry. Use Open to return to the existing desktop instance.

FinShield starts the execution Host in AppContainer and connects the ordinary desktop to it. The desktop UI itself is outside AppContainer. Starting Hermes directly is a different route and does not establish protection. This desktop launcher does not require the experimental Hermes FinShield plugin. Check allowed and denied file operations with [Verify permission scope](#verify-permission-scope).

For Hermes CLI on macOS / Linux, use the current release's CLI help and documented policy examples; the Windows desktop instructions do not apply.

### Kilo CLI

The Windows x64 integration covers Kilo CLI **7.8.27**, local interactive TUI. The documented test package is **`0.11.1-debug.6`**, with native FinShield **0.11.1**. It is a test delivery, separate from a stable marketplace release. It does not cover `kilo run`, remote attach, daemon workspaces, mini mode, Kilo Desktop, the VS Code extension, Linux, or macOS.

Save your work and close Kilo before installing the test version:

```powershell
kilo.cmd plugin @finogeeks2026/finshield-kilo@0.11.1-debug.6 --global --force
```

Reopen Kilo in your project. The plugin prepares its dedicated native installation and policy, requests Windows authorization when needed, and offers a protected restart. Choose **Later** to keep the current ordinary session. Open **FinShield** in Kilo's command palette to check preparation and actual current-process protection. When preparation is already ready, activation can restart Kilo automatically.

After an update, close and reopen Kilo to load the new plugin; disabling and enabling the plugin alone can retain an older callback. Use the same installation scope when updating. Disabling the plugin does not remove confinement from an existing process, and plugin removal is separate from native FinShield uninstall. Current-session restoration and exit acceptance remain incomplete; verify your workflow before relying on them.

## macOS

1. Open Terminal in an empty folder. With `zstd` on your `PATH`, download and verify the Apple Silicon archive.

   ```sh
   curl -fsSL --max-time 60 -o SHA256SUMS \
     https://github.com/finogeeks/finsafe/releases/latest/download/SHA256SUMS
   tr -d '\r' < SHA256SUMS |
     awk '$2 ~ /macos-arm64[.]tar[.]zst$/ {print}' > SHA256SUMS.macos
   archive=$(awk '{print $2}' SHA256SUMS.macos)
   curl -fL --max-time 60 -o "$archive" \
     "https://github.com/finogeeks/finsafe/releases/latest/download/$archive"
   shasum -a 256 -c SHA256SUMS.macos
   ```

   Extract the archive after its checksum shows `OK`.

   ```text
   finshield-0.11.87-macos-arm64.tar.zst: OK
   ```

   ```sh
   tar -xf "$archive"
   cd finsafe-*/
   ```

2. Match the CLI version to `release.json`. In these excerpts, look for the Apple Silicon host and zero errors.

   ```console
   $ ./finsafe --version
   finsafe 0.11.48
   $ ./finsafe probe
   host: macos aarch64
   $ ./finsafe doctor
   host: macos aarch64
   summary: 0 error, 0 warn, 2 info
   ```

3. Run `./finsafe --visual` and follow the [file-access comparison](demos.md#macos-and-linux-compare-file-access). With the sandbox off, both files were readable. With it on, the project brief remained readable and the salary file returned this error.

   ```text
   head: vault/HR-Salaries-2026.csv: Operation not permitted
   ```

   Press **Ctrl+C** in Terminal to stop the demo.
4. If Hermes CLI is installed, run `./finsafe hermes` to open its interactive prompt. For other Agents, see the [compatibility matrix](../agents/compatibility.md).

## Linux

1. Install `bubblewrap` with your distribution’s package manager. Download the Linux x64 archive and `SHA256SUMS` from the same release. Compare the archive’s SHA-256 with its entry in `SHA256SUMS`. If they match, extract it with a Zstandard-capable tool. Keep accompanying programs, especially `finsafe-helper`, `finsafe-supervisor`, and `finsafe-landlock-shim`. Do not copy only the main executable.
2. In the extracted directory, run `./finsafe --version` and compare it with the CLI build in `release.json`. Run `./finsafe probe` and `./finsafe doctor` to check the kernel, bubblewrap and cgroup support. Follow the diagnostics and the release’s host-setup instructions before continuing.
3. Run `./finsafe --visual` and follow the [file-access comparison](demos.md#macos-and-linux-compare-file-access). With the sandbox on, check that the project brief is readable and access to the salary sample is denied.
4. Find your installed Agent in the [compatibility matrix](../agents/compatibility.md). Adapt a [sample policy](https://github.com/finogeeks/finsafe/tree/main/examples/wrapper-policies/agent-sandbox) for its paths and arguments, then use that policy with `./finsafe run` from the extracted directory.

> **Limits**
>
> - Linux path rules need Landlock. Check for Landlock with `./finsafe probe`. On a host without it, a file your policy does not name stays readable.
> - [Linux verification record](../reference/linux-verification-2026-12-03.md)

## After changing settings

Use the [platform and entry activation table](../protection/configuration.md#choose-the-activation-workflow) to identify the selected configuration, required authorization and restart/refresh. Windows preparation and macOS/Linux launch-selected policies have different workflows. Confirm the actual execution process uses the change before relying on it; saving or opening a new chat is insufficient. The same page explains [which approval a prompt requests](../protection/configuration.md#which-approval-am-i-giving) and [recovery after a failed apply](../protection/configuration.md#if-application-fails).

## Verify permission scope

For fixture preparation, platform-specific entry checks, network tests and evidence collection, follow [Verify that your protection takes effect](../protection/verify.md). See the [evidence index](../reference/verification.md) for platform test results.

Use dedicated test directories and files under the effective permissions:

| Scope | Test | Expected result |
| --- | --- | --- |
| Writable workspace | Create, read, and edit `finshield-demo.txt` | Operations succeed and changes are visible |
| Directory configured as read-only | Read a test file, then try to edit it | Reading succeeds; editing fails and the original remains |
| Directory configured as inaccessible | Try to read a test file that already exists | Reading is refused |

Judge the actual tool result, file contents, and directory state. Confirm the file exists at the tested path and inspect the result of the attempted operation, even if the Agent refuses the task in chat. Applications launched through vendor shortcuts must not be assumed protected. Network and content inspection covers only integrated, inspectable paths.

## Update and uninstall

Before stopping tasks or removing components, read [Sessions, stopping and cleanup](../protection/lifecycle.md) to distinguish process exit, retained files, plugin disablement and authorization revocation.

Windows `v0.10.1` supports update checks from the Widget or Console. Automatic checks are at least 24 hours apart; manual checks are available at any time. Run the new EXE and follow its instructions for running applications, then check authorization and Agent startup. Uninstall through Windows Settings → Apps → Installed apps; the entry may use FinShield or the earlier FinSafe name.

This version sends basic usage statistics with update requests and has no statistics switch. Installers download from GitHub or CDN. See the [v0.10.1 notes](https://github.com/finogeeks/finsafe/releases/tag/v0.10.1).

On macOS and Linux, end protected tasks before replacing the extracted directory with the complete files from one version. Removing programs is separate from deleting configuration, models, certificates, or records. Follow the matching release's cleanup instructions and keep files still in use.

## Troubleshoot installation and first use {#troubleshoot}

Start at the first failing stage. The checks below connect existing entry-specific procedures; they are not newly tested repairs. Keep the last working configuration, original error, versions and actual process/request result. Change one relevant setting through its supported entry, then repeat the allowed control and affected restriction.

| Symptom | Check and next action | What to verify before continuing |
| --- | --- | --- |
| Command missing, wrong version or startup fails | Confirm the selected executable, architecture and complete package. Check Windows preparation; on macOS/Linux run the documented `probe` / `doctor` and preserve their output. Use [platform setup](#windows) and the corresponding macOS/Linux section | The intended test program actually starts. A helper, YAML or cgroup failure before execution is not a denied operation |
| Authorization repeats, or saved settings seem inactive | Distinguish [FinShield authorization, Agent tool confirmation and content approval](../protection/configuration.md#which-approval-am-i-giving). Check the selected configuration/identity and [activation or failed-apply recovery](../protection/configuration.md#if-application-fails) | A new protected Host/server uses the intended effective settings; a new chat or reopened TUI may reuse an old process |
| Agent login or model call fails | Check the ordinary Agent's documented login/model route, then compare its protected route. Check only the required account-state paths; see [integration recovery](../agents/README.md#check-a-task-and-recover-from-a-failure) | Ordinary and protected failures are recorded separately. Login failure before a tool attempt leaves Agent coverage unverified; do not copy credentials into fixtures or grant the whole home directory |
| Certificate or proxy error, including `UnknownIssuer` | Identify the actual inspection path and the selected entry's [TLS prerequisites](../protection/network-pii.md#request-checks). Check its certificate setup and client trust; preserve errors if no supported repair is documented | A normal synthetic request succeeds through the intended path with certificate verification enabled. The recorded macOS shortcut failure is not a PII block |
| Shell, Git, dependency or MCP tool fails | Identify the actual tool executable, runtime, libraries, work/cache paths and [external-service boundary](../agents/README.md#locate-the-tools-that-actually-execute). Adjust only required paths through supported settings; keep denied sensitive fixtures | The tool performs an allowed operation and the relevant denied control still holds. Discovery, `--version` or a connection to an external daemon is insufficient |
| Website unavailable, or original PII still arrives | Check [destination → TLS → detection → action → redaction](../protection/network-pii.md#request-checks); inspect actual receiver logs and an ordinary control before and after the trial | Distinguish host mode, policy rejection, DNS/outage, detector error and permitted original forwarding. Preserve an unexpected receipt as a failed result |
| Update appears inactive or breaks startup | Check plugin and native-runtime versions separately. Use that entry's documented update and full exit/reopen flow; see [update/removal](#update-and-uninstall). Do not mix helpers/configuration from another release | The selected new process reports its actual version; repeat first-use and task-specific checks. This guide supplies no universal downgrade procedure |
| Exit leaves a process, file or authorization behind | Follow [stopping and cleanup](../protection/lifecycle.md), identify the actual task children and check them independently; distinguish stopping, disabling, revoking and uninstalling | Do not delete in-use programs or assume parent exit stops every child. macOS/Linux host-network records retain surviving children; files and third-party credentials require separate handling |
| Error occurs but no denial record appears | Save original output and independently check the file/receiver. Use [records and omissions](../protection/records.md#interpret-the-record-and-its-omissions) for the selected entry | Empty records or `No classified sandbox denials found in the attestation` do not reverse an observed OS denial |

If an allowed control still fails or a forbidden effect succeeds, stop that workflow and use [Get help](#get-help). Include the stage reached and what remains unverified; do not broaden global permissions to make a test pass.

## Get help

Use [Records and diagnostics](../protection/records.md) to find the evidence interface delivered for your platform and collect a small sanitized excerpt. Missing or empty records do not prove that no operation occurred.

When opening a [GitHub Issue](https://github.com/finogeeks/finsafe/issues/new/choose), include the product version, OS and CPU architecture, test-program version (Agent name/version for integration issues), execution entry, reproduction steps, expected and actual results, and redacted errors or logs.

Do not submit customer information, keys, session tokens, or complete sensitive conversations. Report sensitive security issues privately through your existing Finogeeks support channel.
