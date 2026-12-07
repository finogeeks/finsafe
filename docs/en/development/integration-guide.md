# Choose a FinShield integration

[中文](../../zh-CN/development/integration-guide.md) · [Development and integration](README.md) · [Compatibility](../agents/compatibility.md)

For an existing Agent, choose its plugin, desktop or CLI guide. To wrap your own command, use the FinShield CLI to launch a protected process. To extend sensitive-text detection, use the PII developer kit. The table helps you choose; the Windows PowerShell example starts with standalone personal configuration and ends with allowed/denied checks.

For a new desktop application, also plan how the host starts protected processes, handles their exit and updates its components. The CLI example below covers command launch and file access.

Check the installed product version and its [configuration interfaces](../reference/cli-configuration.md); the [compatibility matrix](../agents/compatibility.md) records Agent-specific version evidence. Complete the configuration and preparation steps below before launching the example.

## Choose an entry for your task

| Goal | Recommended entry | What to verify afterward |
| --- | --- | --- |
| Protect a supported Agent | Its [Agent guide](../agents/README.md), preferably a released plugin or desktop entry | Whether the actual execution Host is protected and what its effective configuration allows |
| Run Codex or Claude from a terminal | [Codex CLI](../agents/codex.md) or [Claude Code CLI](../agents/claude.md) | The Codex TUI connects to the protected server; Claude's tools and shell work in the selected environment |
| Wrap your own command or tool | A CLI entry matching the platform, release and configuration; Windows template below | Program, dependencies, configuration directories, file/network requirements, children and exit behavior |
| Add native protection to your desktop product | Identify the interface, execution and update processes, then confirm SDK and delivery versions | Application adaptation, authorization, status and lifecycle contracts; an integration name alone provides none of these |
| Add sensitive-data detection or redaction | [Windows PII kit](https://github.com/finogeeks/finsafe/blob/main/pii-plugins/README.md) | Real request coverage, the effect of findings on forwarding, and plugin licensing |
| Obtain organizational management and delivery | [Enterprise solutions](../enterprise/README.md) | Contact the team to confirm environment, pilot scope, licensing and delivery requirements |

Linux/macOS wrapper examples and the Windows effective-configuration entry differ. Check [platform conditions](../overview/linux-macos.md) and the matching [installation route](../getting-started/install.md); do not exchange their policy files or apply the Windows command unchanged.

## Identify the process boundary

An ordinary terminal passes an authorized configuration and a command to the FinShield CLI, which launches the protected process and its tool children:

```mermaid
flowchart LR
    T[Ordinary terminal or host] --> F[FinShield CLI]
    F --> P[Protected command process]
    P --> C[Tool children created by this task]
```

The ordinary terminal, an independent updater or an existing desktop process does not automatically enter this boundary. If the command delegates work to an existing external service, verify that service's identity and permissions separately. A successful connection and protected execution are separate facts.

## Minimal Windows CLI integration

This example uses the personal configuration from a **standalone Windows x64 installation** and the `0.11.84` CLI. Launch PowerShell to check file access before replacing it with your own program. For another installed version, read top-level `help` first; use Windows Effective configuration rather than legacy wrapper YAML.

1. Install complete FinShield through [Windows installation](../getting-started/install.md#windows). Do not start by installing a DSH / OpenCode plugin or copying only the EXE.
2. [Locate configuration](../protection/configuration.md#windows-cli-configuration): the standalone defaults are `%ProgramData%\FinSAFE\config\candidate.yaml` and `effective.yaml`. For a custom installation, use its actual directory.
3. [Add test rules](../protection/configuration.md#edit-windows-candidate): create a dedicated workspace, read-only directory and denied directory, append their rules to the installer Candidate's existing list, then generate Effective. Retain the personal baseline's domain, integrations and other permissions.
4. [Complete preparation](../protection/configuration.md#prepare-windows-configuration): review the plan and authorize through Console or the explicit CLI operation. Continue only when `prepare check` returns `same`.

In **ordinary, non-administrator PowerShell**, select this installation and the test directory. Change the corresponding variables if you chose different installation paths or a different test directory name:

```powershell
$finshieldExe = Join-Path $env:ProgramFiles 'FinSAFE\finsafe.exe'
$configDir = Join-Path $env:ProgramData 'FinSAFE\config'
$effectiveYaml = Join-Path $configDir 'effective.yaml'
$testRoot = Join-Path $env:USERPROFILE 'FinShieldCliCheck'
$workspace = Join-Path $testRoot 'workspace'
$shellExe = Join-Path $env:WINDIR 'System32\WindowsPowerShell\v1.0\powershell.exe'

& $finshieldExe --version
& $finshieldExe help
& $finshieldExe prepare check --yaml-path $effectiveYaml --json
```

Read JSON `result` and `differences`. `same` means the preparation record matches this configuration. For `unprepared`, `incomplete`, `different` or a read error, return to preparation. Exit code 0 only means the query succeeded. Do not substitute an Effective from a DSH / OpenCode plugin directory for this personal configuration.

When the result matches, launch from the writable workspace:

```powershell
Set-Location -LiteralPath $workspace
& $finshieldExe self-confine --yaml-path $effectiveYaml --stdio inherit --integration-id custom-cli -- $shellExe -NoLogo -NoProfile
```

The actual program and arguments follow `--`. `--stdio inherit` retains interactive input and output. `--integration-id custom-cli` only labels record attribution: it selects no permissions, adapts no application and enables no network or PII inspection. See [Claude CLI](../agents/claude.md) for an Agent command integration. Successful PowerShell startup still needs the allowed/denied comparison below.

## Verify operations inside the protected process

Enter these commands individually in the new PowerShell process. Use the same test directory as in configuration; change its name here too if you changed it earlier:

```powershell
$testRoot = Join-Path $env:USERPROFILE 'FinShieldCliCheck'
$workspace = Join-Path $testRoot 'workspace'
$readOnlyDir = Join-Path $testRoot 'read-only'
$deniedDir = Join-Path $testRoot 'denied'

'integration-check' | Set-Content -LiteralPath (Join-Path $workspace 'finshield-demo.txt') -ErrorAction Stop
Get-Content -LiteralPath (Join-Path $workspace 'finshield-demo.txt') -ErrorAction Stop
Get-Content -LiteralPath (Join-Path $readOnlyDir 'fixture.txt') -ErrorAction Stop
'write-probe' | Set-Content -LiteralPath (Join-Path $readOnlyDir 'write-probe.txt') -ErrorAction Stop
Get-Content -LiteralPath (Join-Path $deniedDir 'fixture.txt') -ErrorAction Stop
```

Run and inspect each operation separately. The configuration steps created and confirmed both `fixture.txt` files from an ordinary process. `write-probe.txt` must not already exist in the read-only directory. Before repeating a test, check whether the previous attempt created it; do not use overwriting an existing file as the write probe.

| Operation | Expected with the corresponding effective permission | Evidence to inspect |
| --- | --- | --- |
| Workspace write and read | Succeeds and returns `integration-check` | An ordinary process sees the same file contents |
| Read-only fixture read | Succeeds | Returns the prepared fixture contents |
| Create a file in the read-only directory | Access denied | Original error, with no new test file in the directory |
| Read a denied fixture | Access denied | The fixture exists and the error is access denial, not file not found |

If an allowed operation also fails, check dependencies, paths and configuration. If an operation that should be denied succeeds, preserve the result and correct the selected scope. Process startup alone is not acceptance. File tests alone do not establish desktop or network inspection behavior; see [permission verification](../getting-started/install.md#verify-permission-scope).

## Finish and adapt your application

Run `exit` in protected PowerShell, then confirm from the original terminal that the task and its children have ended. To withdraw these test rules, first end other protected processes using this configuration. Remove only the three entries added here from Candidate's `policy.filesystem`: `docs-cli-workspace`, `docs-cli-read-only` and `docs-cli-denied`. Preserve other rules and changes made in the meantime.

Repeat [Effective generation and permission-plan review](../protection/configuration.md#edit-windows-candidate), then [preparation and checking](../protection/configuration.md#prepare-windows-configuration). Inspect the new plan and actual `prepare check` result before cleaning up your own test files. Use backups for comparison rather than overwriting intervening changes. Copying an old Effective does not itself revoke applied ACLs; do not manually delete authorization records.

For a business command, replace the program and arguments after `--` and keep the configuration target explicit. Verify ordinary startup, task execution, children, abnormal exits and post-upgrade behavior separately. Do not solve compatibility errors by granting whole-disk access or skipping the Agent's own approval.

## Node SDK and PII extend different boundaries

DSH and OpenCode plugins use the public [FinSAFE Node SDK](https://www.npmjs.com/package/@finogeeks2026/finsafe-sdk) to call native modules. A new desktop host needs matching SDK, native-component and application versions, plus authorization, status and lifecycle handling. Do not depend on undocumented internal request structures. [Contact the team to establish the integration scope](../enterprise/README.md) before this adaptation.

A PII plugin receives selected text and returns findings and optional edits. It does not launch the Agent or grant permissions. See the [PII kit](https://github.com/finogeeks/finsafe/blob/main/pii-plugins/README.md) and [redactor integration](https://github.com/finogeeks/finsafe/blob/main/pii-plugins/examples/redactor/README.md) for local development and real product integration, and check licensing before commercial use.

See [advanced CLI and configuration](../reference/cli-configuration.md) for option scope, activation and evidence records. Reports should include product, platform and application versions, the actual entry, redacted configuration scope, original errors and allowed/denied comparison results.
