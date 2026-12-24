---
pageType: task
---

# Agent CLI example on Windows: verify file access

<a id="windows-cli-integration-example"></a>

[中文](../../zh-CN/development/integration-cli-example.md)

This Agent CLI example uses FinShield’s personal configuration on a **standalone Windows x64 install** with CLI `0.11.84`. Start protected PowerShell, compare allowed and denied file access, then replace PowerShell with your own program. For another installed version, read the top-level `help` first.

Use the Windows Effective configuration, not the old wrapper YAML. Confirm this route in [Integration routes & CLI example](integration-guide.md) first

## Prepare and start {#prepare-and-start}

**1 Install the complete product**

Install complete FinShield with the [Windows installation steps](../getting-started/install.md#windows). Do not install a DSH or OpenCode plugin first, and do not copy only the EXE

**2 Find the configuration**

Follow [Locate configuration](../protection/configuration-windows.md#windows-cli-configuration). Confirm the default `%ProgramData%\FinSAFE\config\candidate.yaml` and `effective.yaml`. For a custom install, use that install's actual directory

**3 Add the test rules**

Follow [Add test rules](../protection/configuration-windows.md#edit-windows-candidate), and create a dedicated workspace, a read-only directory, and a denied directory. Append the rules to the end of the installer Candidate's existing list, then generate Effective. Keep the personal baseline's security domain, integrations, and other permissions

**4 Finish preparation**

Follow [Finish preparation](../protection/configuration-windows.md#prepare-windows-configuration). Review the plan, and authorize in the console or with the explicit CLI operation. Start the process only after `prepare check` returns `same`

**5 Check the preparation result**

In **ordinary, non-administrator PowerShell**, set this install and the test directory. If you chose a different install directory or test directory name, change the matching variables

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

Read `result` and `differences` in the JSON. `same` means the preparation record matches this configuration. For `unprepared`, `incomplete`, `different`, or a read error, return to preparation

Exit code 0 means only that this query succeeded. Do not use an Effective file from a DSH or OpenCode plugin directory in place of this personal configuration

**6 Start from the writable workspace**

When the result matches, start from the writable workspace

```powershell
Set-Location -LiteralPath $workspace
& $finshieldExe self-confine --yaml-path $effectiveYaml --stdio inherit --integration-id custom-cli -- $shellExe -NoLogo -NoProfile
```

The program and its arguments follow `--`. `--stdio inherit` keeps interactive input and output. `--integration-id custom-cli` only labels the source of the run record

It selects no permissions, adapts no application, and enables no network or PII inspection. For a public Agent command integration, see [Claude CLI](../agents/claude.md). After PowerShell starts, still do the allowed and denied checks below

## Check inside the protected process {#check-inside-the-protected-process}

**7 Check file access one command at a time**

Enter the commands below one by one in the PowerShell you just started. Use the same test directory as in the configuration steps. If you changed the directory name, change it here too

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

Run each operation and check its result. The configuration steps already created and confirmed both `fixture.txt` files from an ordinary process. `write-probe.txt` is not in the read-only directory yet

Before you repeat a test, check whether the previous attempt left a file. Do not use overwriting an existing file as the write probe

| Operation | Expected result | What to check |
| --- | --- | --- |
| Write and then read in the workspace | The operation succeeds and returns `integration-check` | An ordinary process sees the same file contents |
| Read the fixture in the read-only directory | The read succeeds | The command returns the fixture contents you prepared |
| Create a file in the read-only directory | Access is denied | Keep the original error, and confirm that the directory has no new test file |
| Read the fixture in the denied directory | Access is denied | The fixture is still there. The error is access denial, not file not found |

If an allowed operation also fails, check dependencies, paths, and configuration first. If an operation that should be denied succeeds, keep the result and correct the selected scope. A started process is not a passed check for this example

These file operations check file permissions. For a desktop or network check, open [Check that protection works](../protection/verify.md#verify-permission-scope)

## Clean up {#clean-up}

**8 Stop the process and remove the test rules**

Run `exit` in the protected PowerShell. Return to the original terminal, and confirm that this task and its child processes have ended. To remove these test rules, first end the other protected processes that use this configuration

Then remove the three entries you added from Candidate `policy.filesystem`: `docs-cli-workspace`, `docs-cli-read-only`, and `docs-cli-denied`. Keep the other rules, and keep changes that were added in the meantime

Repeat [Generate Effective and review the permission plan](../protection/configuration-windows.md#edit-windows-candidate), then [Preparation and the check](../protection/configuration-windows.md#prepare-windows-configuration). Read the new plan and the actual `prepare check` result, then delete the test files you created

Use a backup for comparison, and do not overwrite other changes made in the meantime. Copying an old Effective file does not itself remove ACLs that are already applied. Do not delete authorization records by hand

**9 Switch to your own program**

For a business command, replace the program and the arguments after `--`, and keep the same explicit configuration target. Check ordinary startup, task execution, child processes, abnormal exit, and behavior after an upgrade as separate checks

Do not fix a compatibility problem by granting access to the whole disk. Do not skip the Agent's own approval
