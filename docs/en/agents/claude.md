---
pageType: task
---

<a id="connect-claude-code-cli-windows"></a>

# Claude Code CLI sandbox on Windows with FinShield

[中文](../../zh-CN/agents/claude.md)

Use FinShield Personal Edition to run Claude Code CLI with a prepared Windows file and system-resource policy. The protected `claude.exe` remains interactive in your terminal; no Claude Code plugin is required.

| Item | Scope |
| --- | --- |
| System | Windows x64 |
| Agent | Claude Code CLI `2.1.314`. Use the native `claude.exe` |
| FinShield | Personal Edition, the standalone Windows installation, with its prepared `effective.yaml`. After an upgrade, do the check again. Versions: [Compatibility](compatibility.md) |
| Not covered | Desktop app, macOS, Linux |

## Choose permissions for this Claude session

Claude Code has its own [permissions and Bash sandbox](https://code.claude.com/docs/en/sandbox-reference). This procedure wraps the native Windows CLI with FinShield; it is a different entry from Claude Desktop or a hosted Code session. Keep Claude's permission prompts as documented below.

Use [Personal Edition configuration](../protection/configuration-windows.md) to choose writable task folders, read-only inputs and denied paths. Restart the wrapped process after policy changes. External applications and services outside that process use their own authority.

## Before you start

- [Install FinShield](../getting-started/install.md#windows), then finish preparation and authorization
- Install Claude Code CLI and sign in. Without FinShield, ordinary use and the tools you need must work
- The commands use the native `claude.exe`. If you only have an npm launcher, check that install. Do not use a `.cmd` or `.ps1` script in place of the EXE
- In the console, confirm access to the workspace, the Claude program, the configuration and state folders, and the shell. Use the prepared `effective.yaml` for this installation. Do not edit the generated file, and do not use a DSH plugin configuration
- This page uses PowerShell. First confirm that this Claude version's Windows shell configuration works. A Git Bash start failure is a compatibility problem, not a block. Confirm any other shell separately
- A standalone install defaults to `%ProgramFiles%\FinSAFE\finsafe.exe` and `%ProgramData%\FinSAFE\config\effective.yaml`. Find the installer-generated configuration in [Configuration, preparation and checks](../development/integration-guide.md#minimal-windows-cli-integration). The commands below use those default paths. For a custom install, use the real paths. Do not substitute a plugin configuration. Replace the workspace path with yours

## Steps

**1 Check the paths and the preparation result**

In an ordinary PowerShell window, check the standalone install paths and replace the workspace with yours

```powershell
$finshieldExe = Join-Path $env:ProgramFiles 'FinSAFE\finsafe.exe'
$claudeExe = (Get-Command claude.exe -CommandType Application -ErrorAction Stop).Source
$effectiveYaml = Join-Path $env:ProgramData 'FinSAFE\config\effective.yaml'
$workspace = 'C:\YourAuthorizedWorkspace'

foreach ($file in @($finshieldExe, $claudeExe, $effectiveYaml)) {
    if (-not (Test-Path -LiteralPath $file -PathType Leaf)) { throw "File not found: $file" }
}
if (-not (Test-Path -LiteralPath $workspace -PathType Container)) { throw "Workspace not found: $workspace" }
& $finshieldExe --version
& $claudeExe --version
& $finshieldExe prepare check --yaml-path $effectiveYaml --json
```

Read `result` in the JSON. Continue only when it is `same`. Exit code 0 means the query succeeded. If preparation is missing, the configuration does not match, or the check reports an error, fix it in the product, finish authorization, then continue in the same window

**2 Start Claude CLI**

<a id="start-claude-cli"></a>

```powershell
Set-Location -LiteralPath $workspace
& $finshieldExe self-confine --yaml-path $effectiveYaml --stdio inherit --integration-id claude -- $claudeExe
```

Enter tasks in this session and answer Claude's permission prompts as usual. This route has no remote `app-server`. Do not add `--dangerously-skip-permissions`, `--permission-mode`, or a flag that turns the sandbox off. Do not edit `.claude/settings.local.json` for the wrap

`--stdio inherit` keeps interactive input and output. Claude CLI is the wrapped process. The terminal itself, and commands you type in another terminal, are outside this protection

```mermaid
flowchart LR
    A[Ordinary terminal] --> B[FinShield starts Claude CLI]
    B --> C[Tools and files within authorized scope]
```

## Check once

Do the [three checks](README.md#check-a-task-and-recover-from-a-failure) with your own temporary files. Look at the tool result and the file contents. A file that was never there is not a block

`--integration-id claude` only labels the records. It does not select permissions. Network and PII checks cover only paths that are connected and can be inspected. This launch command does not turn on content checks. To add detection or redaction rules, see the [Windows PII developer kit](https://github.com/finogeeks/finsafe/blob/main/pii-plugins/README.md)

## Exit

Exit Claude CLI normally and confirm that the wrapped process has ended. After a configuration change, an upgrade, or a return to ordinary use, start a new process. `claude` started directly in another terminal is not this protected entry. Change permissions through the product configuration and preparation. Do not edit the generated effective configuration

<a id="troubleshooting"></a>

## Common problems

| What you see | What to do |
| --- | --- |
| `claude.exe` not found | Check the native install and PATH, or set the real EXE path |
| No output, or you cannot type | Use an ordinary interactive terminal and keep `--stdio inherit`. Do not add output-capture options to the interactive session |
| The shell or a tool does not start | Confirm that the same shell works in ordinary Claude, then check that the effective configuration allows its paths. Keep the original error |
| Configuration or preparation error | Check the FinShield install, the effective configuration and the preparation result. Fix them in the product. Do not skip permission prompts to get past the error |
| Sign-in, the model, or the network fails | Separate the Agent's own configuration from the sandbox network limit. Check the real proxy and certificate. Redact the logs |

More cases are in [Troubleshoot first use](../getting-started/troubleshoot.md). Report through [Get help](../getting-started/troubleshoot.md#get-help)

> **Limits**
>
> - This page connects Claude Code CLI on the Windows command line. The desktop app, macOS and Linux are outside this page
> - This page uses PowerShell. A Git Bash start failure is a compatibility problem, not a block
