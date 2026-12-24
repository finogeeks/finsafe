---
pageType: task
---

<a id="test-and-debug-a-plugin-with-the-local-page"></a>

# Agent PII debugging: test a detector locally

<a id="debugging"></a>

[中文](debugging-zh.md)

For Agent PII debugging on Windows x64, use FinShield’s local workbench to send synthetic text to a detector EXE, change its masking rule, rebuild and resend the same text. Compare the findings and replacement preview. Install stable Rust and the MSVC build tools, use any editor and run these commands from the public `pii-plugins/` directory.

The directory contains the protocol, SDK, developer host, redaction and findings-only examples, fixtures and verification scripts. Copy it as a unit. [release.json](../release.json) identifies the matching product version and source revision. Cargo uses local paths to the bundled SDK. Starting the workbench requires no private source, separately published SDK crate, prebuilt developer tool, FinSAFE, DSH, WorkBuddy or model account.

<a id="build-and-open-the-page"></a>

**1 Build and open the workbench**

Double-click **start-workbench.cmd** or run `.\start-workbench.cmd` in the kit directory. The launcher uses built-in Windows PowerShell to build, start the host, wait for HTTP readiness and open your default browser. It needs neither Python nor PowerShell 7. The first build can take a few minutes. Keep the console open. If the build fails, the window stays open with the error. To start manually, run:

```powershell
cargo build --workspace --locked
cargo run -p finshield-pii-dev -- ui --project .\examples\redactor --timeout-ms 12000
```

On the computer running the host, open the loopback URL printed by this run. The host serves the page and starts the plugin EXE. Enter:

```text
My ID is 11010119900101123X.
```

Click **Send to plugin**. The host sends the input to the EXE over IPC. **Findings and edits** shows its actual findings and full-segment replacement text. The preview should read:

```text
My ID is 110XXX123X.
```

<a id="edit-compile-and-try-again"></a>

**2 Change the rule and resend**

In `examples/redactor/src/main.rs`, change `Redactor::new(3, 4)` to `new(0, 4)`. The page retains the input until you send it again. Click **Rebuild and restart**. The host stops the old EXE to release the Windows file lock, runs Cargo and shows the new PID. Click **Send to plugin**. The preview should now read `My ID is XXX123X.`. To keep the first six and last four characters, use `new(6, 4)`. Restore `new(3, 4)`, rebuild and resend to return to the original result.

Edit `examples/redactor/src/lib.rs` to change detection or masking logic. Read compiler errors in the terminal and IPC, processing or timeout errors on the page. `--timeout-ms` sets the wait for a development call. A timeout ends its session. **Stop plugin** stops the EXE and keeps the page available for a restart. Close the terminal or press Ctrl+C to end the host. Normal exit cleans up its processes and runtime record.

<a id="existing-exe-or-another-cargo-project"></a>

**3 Test your project or EXE**

Replace the path with your executable or Cargo project and choose the corresponding command:

```powershell
cargo run -p finshield-pii-dev -- ui --exe C:\Plugins\my-plugin.exe --timeout-ms 12000
cargo run -p finshield-pii-dev -- ui --project C:\Projects\my-plugin --timeout-ms 12000
```

You can also pass `-Executable` or `-Project` to `start-workbench.cmd`. Project mode builds with Cargo and finds the EXE from its artifact metadata. Use `--bin NAME` to select among multiple binaries. Existing-EXE mode relaunches your file on restart. Recompile that file yourself. For one command-line call, run:

```powershell
cargo run -p finshield-pii-dev -- run --project .\examples\redactor --text "My ID is 11010119900101123X." --timeout-ms 12000
```

<a id="complete-the-local-loop"></a>

**4 Check output and process cleanup**

Try two synthetic IDs surrounded by Chinese text. Check both replacements and the surrounding text. Send ordinary text and check it arrives unchanged. Stop and restart the plugin and confirm the old PID has exited. For the optional verifier, use Python 3.11 or later and install PyYAML with `python -m pip install PyYAML` in that interpreter. To check the CLI, page, rebuild and cleanup together, run:

```powershell
cargo test -p finsafe-pii-redactor --lib --locked
python scripts/verify.py --dry-run
python scripts/verify.py
python scripts/verify.py --export
```

`--dry-run` lists the checks. `--export` copies only the kit outside the repository and builds and tests that copy. Once the preview behaves as expected, follow [PII integration](integration.md) to check delivery. [Protocol v1](protocol.md) describes the user and tool fields.

<a id="verified-local-loop"></a>

> **Limits**
>
> - The sample matches an 18-character format. It does not validate dates, checksums or 15-digit IDs. The [local workbench record](https://github.com/finogeeks/finsafe/blob/ac4f941/pii-plugins/docs/debugging.md#verified-local-loop) covers rebuild, export, browser and cleanup results.
> - The host accepts up to 64 KiB of request headers and returns HTTP 431 above that limit. Browsers share loopback cookies across ports, so an older host may return `{"error":"header limit"}`. With the fix, keep your cookies. The terminal logs header sizes only.
