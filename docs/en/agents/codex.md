---
pageType: task
---

<a id="connect-codex-cli-windows"></a>

# Codex CLI sandbox on Windows with FinShield

[中文](../../zh-CN/agents/codex.md)

FinShield Personal Edition runs the Codex CLI `app-server` in a Windows sandbox, using the prepared policy to limit its file and system access. Your ordinary terminal connects to that server; no Codex plugin is required.

| Item | Scope |
| --- | --- |
| System | Windows x64 |
| Agent | Codex CLI. It must support `app-server --listen` and TUI `--remote`. The version in the record of this route is `0.166.0` |
| FinShield | Personal Edition standalone install. The version in the record of this route is `0.10.9`. After an upgrade, do the check again. Versions: [Compatibility](compatibility.md) |
| Not covered | Desktop app, IDE extension, macOS, Linux |

## Choose the Codex execution boundary

Codex has its own [sandbox and approval controls](https://learn.chatgpt.com/docs/sandboxing). This guide uses the Windows Personal Edition process boundary for the app-server, with Codex approvals retained as shown below. For macOS or Linux CLI entries, check [platform compatibility](compatibility.md).

For read-only source files and writable outputs, set those paths in [Personal Edition configuration](../protection/configuration-windows.md), complete preparation, and start a new server. Existing desktop, IDE and independent service processes keep their own permissions.

## Before you start

- [Install FinShield](../getting-started/install.md#windows), then finish preparation and authorization
- Install Codex CLI, sign in, and confirm that it works without FinShield
- In the console, confirm access to the workspace, the Codex program, and the configuration and state folders. Use the prepared `effective.yaml` for this installation. Do not use a DSH plugin configuration, and do not edit the generated `effective.yaml`
- After an authorization change, regenerate the configuration in the product, prepare again, then start a new session. FinShield does not set up the Codex account or the model
- A standalone install defaults to `%ProgramFiles%\FinSAFE\finsafe.exe` and `%ProgramData%\FinSAFE\config\effective.yaml`. Find the installer-generated configuration in [Configuration, preparation and checks](../development/integration-guide.md#minimal-windows-cli-integration). The commands below use those default paths. For a custom install, use the real paths. Do not substitute a plugin configuration. Replace the workspace path with yours

## Steps

**1 Check the paths and the preparation result**

Set the paths in an ordinary PowerShell window. `Get-Command` must find the real `codex.exe`. Do not use the npm `.cmd` or `.ps1` script in place of that EXE

```powershell
$finshieldExe = Join-Path $env:ProgramFiles 'FinSAFE\finsafe.exe'
$codexExe = (Get-Command codex.exe -CommandType Application -ErrorAction Stop).Source
$effectiveYaml = Join-Path $env:ProgramData 'FinSAFE\config\effective.yaml'
$workspace = 'C:\YourAuthorizedWorkspace'

foreach ($file in @($finshieldExe, $codexExe, $effectiveYaml)) {
    if (-not (Test-Path -LiteralPath $file -PathType Leaf)) { throw "File not found: $file" }
}
if (-not (Test-Path -LiteralPath $workspace -PathType Container)) { throw "Workspace not found: $workspace" }
& $finshieldExe --version
& $codexExe --version
& $codexExe app-server --help
& $codexExe --help
& $finshieldExe prepare check --yaml-path $effectiveYaml --json
```

Read `result` in the JSON. Continue only when it is `same`. Exit code 0 means the query succeeded. If preparation is missing, the configuration does not match, or the check reports an error, fix it in the product before you start

**2 Start the protected server**

Choose a local port that nothing else is using, for example `8765`. Run this in the same window

```powershell
Set-Location -LiteralPath $workspace
& $finshieldExe self-confine --yaml-path $effectiveYaml --stdio inherit --integration-id codex -- $codexExe app-server --listen ws://127.0.0.1:8765
```

Keep this window and the server running. Confirm that it is listening, then connect. Listen only on `127.0.0.1`. If the port is in use, change both commands to another free port

**3 Connect the terminal**

<a id="connect-the-codex-terminal-ui"></a>

Open a second ordinary PowerShell window. Use the same Codex EXE and the same workspace

```powershell
$codexExe = (Get-Command codex.exe -CommandType Application -ErrorAction Stop).Source
$workspace = 'C:\YourAuthorizedWorkspace'
& $codexExe --remote ws://127.0.0.1:8765 -C $workspace --sandbox danger-full-access --ask-for-approval on-request
```

The protected `app-server` in the first window does the work. The second window is the UI. PowerShell commands that you type yourself in the second window are not protected by FinShield. Use `--remote` to reach this server. A desktop or IDE session that is already open is not this server

`--sandbox danger-full-access` gives the execution boundary to FinShield. Approval stays `on-request`. Use this setting only when this connection goes to the protected server. Do not write it into the global configuration. Do not use the switch that skips both approval and the sandbox. You do not need to edit `config.toml`

```mermaid
flowchart LR
    A[Codex TUI in an ordinary terminal] --> B[FinShield-wrapped app-server]
    B --> C[Tools and files within authorized scope]
```

## Check once

Do the [three checks](README.md#check-a-task-and-recover-from-a-failure) with your own temporary files. Look at the tool result and the file contents. A listening server only means the connection is up

`--integration-id codex` only labels the records. It does not select permissions. This launch command does not turn on PII checks. To check content, configure network and content checks separately

## Exit

Exit the Codex session in the second window. Then stop `app-server` in the first window and confirm that the server has exited. When you change the configuration, upgrade, or return to an ordinary run, stop the old server first and start a new session, so you do not connect to the old process

<a id="troubleshooting"></a>

## Common problems

| What you see | What to do |
| --- | --- |
| No EXE, only an npm launcher | Use the full path of the real `codex.exe`. Do not guess a versioned folder |
| `--remote` or `--listen` is not supported | Read that version's help. Without those two interfaces, do not use this page |
| Preparation fails, or start is denied | Check the install, the effective configuration and the authorized folders. Fix them in the product and prepare again. Do not open the whole disk to get past the error |
| Cannot connect to the server | Read the original error in the first window. Check the listen address, the port and that the server is still running |
| The model or sign-in fails | Without FinShield, confirm sign-in, the model and the network. Then check authorization, the proxy and the certificate. Do not send credentials |

More cases are in [Troubleshoot first use](../getting-started/troubleshoot.md). Report through [Get help](../getting-started/troubleshoot.md#get-help)

> **Limits**
>
> - This page connects Codex CLI on the Windows command line. The desktop app, the IDE extension, macOS and Linux are outside this page
> - Listen only on `127.0.0.1`. Use `--sandbox danger-full-access` only when connected to this protected server, and do not write it into the global configuration
