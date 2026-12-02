# Try FinShield on Windows

[中文](../../zh-CN/getting-started/demos.md) · [Install FinShield](install.md)

Try two short examples: clean up a cache while protected data stays in place, then watch Inspector detect sensitive text before it reaches a local mock model.

## Before you start

Use PowerShell with FinShield installed. The file example uses the default Windows permissions, so finish the installer's permission preparation first. The Inspector demo needs a Windows build with `finsafe demo inspector`, introduced in **v0.11.85**. Check your executable:

```powershell
finsafe version
finsafe help
```

If `finsafe` is not on `PATH`, the standard standalone installation uses `& "$env:ProgramFiles\FinSAFE\finsafe.exe"` in its place. If the demo command is missing, use a Windows build that includes it; see the [release notes and downloads](https://github.com/finogeeks/finsafe/releases). These examples are for Windows. See [compatibility](../agents/compatibility.md) for Linux and macOS.

## Clean up a cache, keep protected data

Normal cleanup still works. Create a disposable cache file, then delete it through the sandbox:

```powershell
Set-Content "$env:TEMP\finsafe-demo-cache.txt" cache
finsafe run -- cmd /c del "$env:TEMP\finsafe-demo-cache.txt"
# The cache file is deleted.
```

Now put a test file in FinShield's own data directory, which the default policy makes read-only to sandboxed processes:

```powershell
Set-Content "$env:LOCALAPPDATA\FinSAFE\finsafe-demo-keep.txt" keep
finsafe run -- cmd /c del "$env:LOCALAPPDATA\FinSAFE\finsafe-demo-keep.txt"
# Access is denied. The test file remains.
```

The ordinary PowerShell session creates the test file; `finsafe run` applies the sandbox to the deletion command. Only the named test files are used. No extra YAML or new directory authorization is needed.

When finished, remove the protected test file from the ordinary PowerShell session:

```powershell
Remove-Item "$env:LOCALAPPDATA\FinSAFE\finsafe-demo-keep.txt"
```

This illustrates the default directory boundary. Other writable directories can still be changed or deleted; see [plugin defaults](../protection/defaults.md).

## Catch sensitive text before it is sent

Start the local Inspector + PII walkthrough:

```powershell
finsafe demo inspector
```

The command opens a browser and prints its local address in the terminal. If the browser does not open, open that address manually. Keep the terminal running.

No Agent, model account, API key or YAML is needed. The demo uses the existing Inspector content path and built-in detector, with a local mock model as the receiver. It does not request UAC, install a certificate or change your installed protection settings.

### Send two messages

1. Keep **Block** selected and send the **Ordinary message** preset, `Hello, FinShield.`. The message is inspected and the local receiver gets it.
2. Select the **Resident ID** preset and send it. The synthetic sample contains `11010519491231002X`. Inspector reports `cn.resident_id`, blocks the request, and the local receiver gets no request.

The page shows the prepared content, actual inspection result and local delivery result. Expand the request details to compare the generated Chat Completions JSON with the request actually received. You do not need to construct a conversation yourself.

### Try Warn and Ask

Send the same resident-ID preset with each handling mode:

| Mode | What you see |
| --- | --- |
| **Warn** | A sensitive-information finding; the original request reaches the local receiver. |
| **Ask** | The existing Windows send-confirmation window. Allow once sends the held request; cancel, closing the window or timeout does not send it. |
| **Block** | The sensitive request is stopped; the local receiver gets no request. |

Switch the page between English and Simplified Chinese without resending. The native confirmation window follows the product's existing language preference.

Press **Ctrl+C** in the terminal to stop the demo.

### What this example shows

The demo uses real request-content inspection and actual receiver observations. It demonstrates detection, warning, approval and blocking. It does not demonstrate redaction, HTTPS decryption or interception of a real Agent's traffic. The demo's selected mode does not enable PII in other applications.

Continue with [network access and PII](../protection/network-pii.md) or [how Inspector processes requests](../architecture/inspector.md). DSH and OpenCode plugin defaults use host networking; real-Agent inspection requires a supported inspection path and configuration.
