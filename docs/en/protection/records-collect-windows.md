---
pageType: task
---

<a id="collect-a-windows-record"></a>

# Windows AI agent logs: capture one FinShield run

[中文](../../zh-CN/protection/records-collect-windows.md)

When investigating Windows AI agent logs, start with one FinShield personal-CLI `run --json` capture using a temporary file you own. The commands come from the installed 0.11.84 record; check results for your paths and version. This is a CLI workload record, not a complete Agent audit.

## Before you start

- Use your own temporary material from the [file-access checks](file-access.md). On the host, first confirm that the test file exists and that it contains the synthetic marker you expect
- As well as the operation that should be denied, run one allowed operation as a control
- Write down the actual time, the time zone, the target path, the policy you selected and the entry
- Do not read real credentials in order to create a denial, and do not change global permissions in order to create a denial
- Create the capture directory outside the tested boundary, and use a new directory each time. Files in that directory may contain local paths and program output. Check the files before you share them

## Collection steps

**1 Select the program and the test file**

Use the EXE from the same install, and use the Effective that is already prepared. For the test file, use a synthetic file that an existing deny rule covers. When no supported test path is available, keep the diagnostic from program start and use the [file-access guide](file-access.md) to find the missing prerequisite

**2 Run and save the output**

The command below prints the version first, then runs `run --json`, and stores stdout and stderr as separate files in a new directory

```powershell
$finshieldExe = 'C:\Program Files\FinSAFE\finsafe.exe'
$effectiveYaml = 'C:\YourFinShieldConfig\effective.yaml'
$fixture = 'C:\YourPreparedTest\private\fixture.txt'
$captureDir = Join-Path $env:TEMP ('finsafe-records-' + [guid]::NewGuid().ToString('N'))
New-Item -ItemType Directory -Path $captureDir | Out-Null
& $finshieldExe --version
& $finshieldExe run --yaml-path $effectiveYaml --stdio capture --json -- cmd.exe /d /c type $fixture 1> (Join-Path $captureDir 'run.json') 2> (Join-Path $captureDir 'run.stderr.txt')
$runExit = $LASTEXITCODE
$runExit
Get-Content -Raw -LiteralPath (Join-Path $captureDir 'run.json') | ConvertFrom-Json
Get-Content -LiteralPath (Join-Path $captureDir 'run.stderr.txt')
```

**3 Read the two files**

Read `run.json` and `run.stderr.txt`. If a launch error or an authorization error appears before `type` runs, that result is not a successful denial of the file read

On installed 0.11.84, the [Windows record](../reference/windows-verification-2026-12-03.md#file-checks-through-run-and-self-confine) shows this result: the read was denied, and the synthetic file did not change. That record is not a complete audit of each operation, and it is not an acceptance result for Windows 0.11.85

Keep the output and the stderr as they are. For how to read the fields, see [Records and diagnostics](records.md#interpret-the-record-and-its-omissions)

> **Limits**
>
> - This page collects `run`. Do not assume that `self-confine --json` returns the same envelope. In a separate check on installed 0.11.84, that command replayed broker text, not the JSON you expect. A failure to parse the JSON is not a policy denial
> - The installed help says that the file-denial log is best-effort collection, and the help provides `--no-audit` to turn that collection off. When you investigate a missing event, do not turn the collection off
> - A denial from Job, the UI, the registry or a low-level API may not appear in the log. The reason is in [Windows system and desktop protection](windows-security.md). Whether you can read the diagnostic log, and whether the source is present, also changes what is actually collected
> - On macOS and Linux, `--audit` has a different meaning. See [Collect a macOS or Linux record](records-collect-unix.md#audit)
