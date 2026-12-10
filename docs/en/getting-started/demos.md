---
pageType: task
---

# See the results

[中文](../../zh-CN/getting-started/demos.md) · [Install FinShield](install.md)

Three demonstrations that you can run immediately after the installation. They need no Agent, model account or API key.

| Demonstration | System | As usual | Stopped |
| --- | --- | --- | --- |
| [Read a file](#macos-and-linux-compare-file-access) | macOS, Linux | The project brief is readable | The salary data is not readable |
| [Delete a file](#clean-up-a-cache-keep-protected-data) | Windows | The file in the temporary folder is deleted | The file in the read-only folder stays |
| [Send sensitive text](#catch-sensitive-text-before-it-is-sent) | Windows | An ordinary message arrives | A message with a resident ID number is not sent |

<a id="macos-and-linux-compare-file-access"></a>

## Read a file: the brief is readable, the salary data is not

For macOS and Linux

1. Extract the [release archive](https://github.com/finogeeks/finsafe/releases/latest) and run this command in the extracted folder:

   ```sh
   ./finsafe --visual
   ```

2. The browser opens the comparison page. Select **File vault**
3. Select **Project brief**, then **Run comparison**: the file is readable with the sandbox off and on
4. Select **Salary data**, then **Run comparison**: the file is readable with the sandbox off, and with the sandbox on you see:

   ```text
   head: vault/HR-Salaries-2026.csv: Operation not permitted
   ```

5. Press **Ctrl+C** in the terminal to stop

The two files are synthetic samples in a local temporary folder

- The browser does not open: open the address that the terminal prints
- It does not start on Linux: run `./finsafe doctor` and follow its instructions for the host
- To use your own folders: see [task permissions and file access](../protection/file-access.md)

<a id="clean-up-a-cache-keep-protected-data"></a>

## Delete a file: the temporary file is deleted, the read-only file stays

For Windows with the default configuration: `%TEMP%` is writable and `%LOCALAPPDATA%\FinSAFE` is read-only

1. In PowerShell, create a temporary file and let a program in the sandbox delete it:

   ```powershell
   $name = 'finsafe-demo-' + [guid]::NewGuid().ToString('N') + '.txt'
   $cacheFile = Join-Path $env:TEMP $name
   Set-Content -LiteralPath $cacheFile -Value cache
   finsafe run -- cmd /d /c del "$cacheFile"
   Test-Path -LiteralPath $cacheFile   # False: deleted
   ```

2. Create a second file in the read-only folder and try the same deletion:

   ```powershell
   $keepFile = Join-Path "$env:LOCALAPPDATA\FinSAFE" $name
   Set-Content -LiteralPath $keepFile -Value keep
   finsafe run -- cmd /d /c del "$keepFile"
   Test-Path -LiteralPath $keepFile    # True: still there
   ```

   The output contains the line `Access is denied.`: the system refused the `del` command

3. Clean up:

   ```powershell
   Remove-Item -LiteralPath $keepFile
   ```

- The `finsafe` command is not found: use `& "$env:ProgramFiles\FinSAFE\finsafe.exe"`
- The file in step 1 is not deleted, or `finsafe run` shows an error: this is a start problem, not a stopped operation; see [installation troubleshooting](install.md#troubleshoot)
- An Agent that uses a plugin has different folder rules: see [plugin defaults](../protection/defaults.md)

<a id="catch-sensitive-text-before-it-is-sent"></a>

## Send sensitive text: the ordinary message arrives, the resident ID does not

For Windows, v0.11.85 and later

1. Run this command in PowerShell. The browser opens the demonstration page:

   ```powershell
   finsafe demo inspector
   ```

2. Keep **Block** selected and send **Ordinary message**: the receiver gets it
3. Send **Resident ID**: the page shows the finding `cn.resident_id`, and the receiver gets nothing
4. Select **Warn** or **Ask** and send the resident ID message again:

   | Mode | Result |
   | --- | --- |
   | Warn | You see a warning, and the message arrives |
   | Ask | A confirmation window opens, and the message is sent only after you allow it |
   | Block | The message is not sent |

5. Press **Ctrl+C** in the terminal to stop

The resident ID number is a synthetic sample, the receiver is a mock model on your computer, and the demonstration does not change your installed settings

To turn on content inspection for your own Agent, see [network access and PII](../protection/network-pii.md). For the mechanism, see [Inspector](../architecture/inspector.md)

## Continue with your own Agent

The demonstrations use sample files and a mock model. Next, try your own Agent:

1. Select the [task permissions](../protection/file-access.md#task-permissions)
2. Start the Agent from the [platform and Agent launch table](../agents/README.md#select-a-platform-and-a-launch-route)
3. Do the [protection self-check](../protection/verify.md#agent-route-check)

What was tested on each system: [Windows](../reference/windows-verification-2026-12-03.md), [macOS](../reference/macos-verification-2026-12-03.md), [Linux](../reference/linux-verification-2026-12-03.md)
