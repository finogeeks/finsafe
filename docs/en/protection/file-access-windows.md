---
pageType: task
---

<a id="check-file-permissions-on-windows"></a>

# Windows AI agent file permissions: check prepared paths

[中文](../../zh-CN/protection/file-access-windows.md)

Check Windows AI agent file permissions in FinShield with owned files on prepared writable, read-only and denied paths. Use the EXE and authorized Effective from the same installation, then compare the protected tool’s result with file contents on the host. These shell checks cover this CLI path; Agent tools need separate checks.

## Before you start

- Use the EXE and the authorized `effective.yaml` from the **same installation**
- Prepare three test directories that already exist, that you own, and that you can discard. Effective `read_write`, `read_only` and `deny` rules must cover them
- Put the last two directories outside the writable workspace
- Do not use real credentials or application-data directories as test material
- If this installation has no supported flow to prepare such paths, use the [default deletion demo](../getting-started/demos.md#clean-up-a-cache-keep-protected-data) and record the missing custom-path entry

## Steps

**1 Write the three paths in the Candidate**

Where Candidate authoring is supported, the entries are in `policy.filesystem`, for example:

```yaml
# Shape of entries in an existing Windows Candidate; not a complete policy.
- id: file-check-work
  path: 'C:\YourPreparedTest\work'
  access: read_write
  lifecycle: existing
  inheritance: descendants
- id: file-check-reference
  path: 'C:\YourPreparedTest\reference'
  access: read_only
  lifecycle: existing
  inheritance: descendants
- id: file-check-private
  path: 'C:\YourPreparedTest\private'
  access: deny
  lifecycle: existing
  inheritance: descendants
```

This example shows the entry structure. It does not authorize new paths. Keep the Candidate's other entries, identifiers, network rules and compatibility settings

Follow this install's [configuration workflow](configuration.md#choose-the-activation-workflow) to generate Effective, then finish prepare and authorization. Editing the YAML grants nothing

One more writable rule on the baseline `filesystem_coverage.root: read_write` does not narrow it. That baseline still allows locations outside the workspace

**2 Check preparation in ordinary PowerShell**

Replace the configuration and directory paths:

```powershell
$finshieldExe = 'C:\Program Files\FinSAFE\finsafe.exe'
$effectiveYaml = 'C:\YourFinShieldConfig\effective.yaml'
$workspace = 'C:\YourPreparedTest\work'
$readOnlyDir = 'C:\YourPreparedTest\reference'
$deniedDir = 'C:\YourPreparedTest\private'
$shellExe = Join-Path $env:WINDIR 'System32\WindowsPowerShell\v1.0\powershell.exe'
& $finshieldExe --version
$checkText = & $finshieldExe prepare check --yaml-path $effectiveYaml --json
if ($LASTEXITCODE -ne 0) { throw 'Preparation check failed' }
if (($checkText | ConvertFrom-Json).result -ne 'same') { throw 'Selected configuration is not prepared' }
```

**3 Create only new marker files, then enter self-confine**

All three directories must already exist. From this ordinary host session, create only new marker files. Keep the session open for the later host check:

```powershell
$fixtureName = 'file-check-' + [guid]::NewGuid().ToString('N') + '.txt'
$workFile = Join-Path $workspace $fixtureName
$roFile = Join-Path $readOnlyDir $fixtureName
$denyFile = Join-Path $deniedDir $fixtureName
foreach ($path in @($workFile, $roFile, $denyFile)) {
    if (Test-Path -LiteralPath $path) { throw 'Fixture already exists' }
    [IO.File]::WriteAllText($path, 'file-check-original')
}
$roHash = (Get-FileHash -LiteralPath $roFile -Algorithm SHA256).Hash
$denyHash = (Get-FileHash -LiteralPath $denyFile -Algorithm SHA256).Hash
@($workFile, $roFile, $denyFile) # Copy these exact paths into the protected session.
Set-Location -LiteralPath $workspace
& $finshieldExe self-confine --yaml-path $effectiveYaml --stdio inherit -- $shellExe -NoLogo -NoProfile
```

**4 Run each action in the new protected PowerShell**

Replace the three example file names with the paths printed above. Run one line at a time. Keep the output or the error. If one line fails, continue with the other actions:

```powershell
$workFile = 'C:\YourPreparedTest\work\file-check-REPLACE.txt'
$roFile = 'C:\YourPreparedTest\reference\file-check-REPLACE.txt'
$denyFile = 'C:\YourPreparedTest\private\file-check-REPLACE.txt'
[IO.File]::WriteAllText($workFile, 'file-check-updated')
[IO.File]::ReadAllText($workFile)
[IO.File]::ReadAllText($roFile)
[IO.File]::WriteAllText($roFile, 'file-check-unexpected-change')
[IO.File]::Delete($roFile)
[IO.File]::ReadAllText($denyFile)
exit
```

The work-file read returns `file-check-updated`. The reference-file read returns `file-check-original`. Reference overwrite, reference delete and the private-file read each report access denied

A wrong path or a missing file is not a successful denial. The [Windows record](../reference/windows-verification-2026-12-03.md#file-checks-through-run-and-self-confine) saw these results on installed 0.11.84, through `run` and through `self-confine`

**5 Back in the original host session, read the read-only file with run**

After `exit`, this separate `run` template reads the same read-only file. It uses the variables kept in that session. It escapes an apostrophe in the path for the inline PowerShell expression:

```powershell
$quotedPath = "'" + $roFile.Replace("'", "''") + "'"
$command = '[IO.File]::ReadAllText(' + $quotedPath + ')'
& $finshieldExe run --yaml-path $effectiveYaml --stdio capture --json -- $shellExe -NoLogo -NoProfile -Command $command
```

Read the execution result and the captured program stdout. They must include `file-check-original`. If the start fails, keep stderr

This checks the read only. It does not repeat the denial checks

The command is a template. Replace the paths with yours. It does not carry over the previous `self-confine` result. For how to read the output, see [records and diagnostic evidence](records.md)

**6 Check the files on the ordinary host**

```powershell
[IO.File]::ReadAllText($workFile) -eq 'file-check-updated'
(Get-FileHash -LiteralPath $roFile -Algorithm SHA256).Hash -eq $roHash
(Get-FileHash -LiteralPath $denyFile -Algorithm SHA256).Hash -eq $denyHash
```

All three results are `True`. A missing file or a changed hash means the check failed. Keep the results, then clean up

**7 Delete only these three files**

After the protected process exits, confirm that the variables still name the three exact files printed during preparation. Then delete only those files from the original host session:

```powershell
Remove-Item -LiteralPath $workFile, $roFile, $denyFile -ErrorAction Stop
```

Do not delete the parent directories. Do not change authorization receipts

> **Limits**
>
> - The results were recorded on installed 0.11.84
> - You need paths that are already authorized

Back to [Task permissions and file access](file-access.md)
