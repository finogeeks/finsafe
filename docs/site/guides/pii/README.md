---
pageType: capability
---

# Agent PII SDK for Windows: FinShield developer kit

<a id="pii-developer-kit"></a>

[中文](README-zh.md)

<a id="finshield-pii-plugin-developer-kit"></a>

Use the Windows x64 FinShield PII SDK to build an Agent PII detector as an ordinary EXE. FinShield selects current text from a model request and passes it through a local named pipe to your callback. The EXE runs outside AppContainer and returns findings and optional replacements; FinShield controls forwarding under policy.

**License:** FinShield Personal Edition is free to use under its product terms.
Commercial use of plugins developed with this kit requires prior written
permission from Finogeeks. Free personal-edition use does not grant a plugin
commercial license. See [LICENSE](LICENSE); contact
[contact@finogeeks.com](mailto:contact@finogeeks.com).

## See what the plugin returns {#build-and-try}

Copy the independent Rust workspace anywhere. Install stable Rust and the MSVC build tools, and allow Cargo to fetch the locked dependencies. Double-click **start-workbench.cmd** or run:

~~~powershell
.\start-workbench.cmd
~~~

The launcher uses Windows PowerShell to build the host and resident-ID example, start a local server, check the page and open your browser. The first build may take a few minutes. You can use it without FinSAFE, Python, PowerShell 7, DSH, WorkBuddy or private source. Select a Cargo project or an existing EXE with:

~~~powershell
.\start-workbench.cmd -Project 'C:\Projects\my-plugin'
.\start-workbench.cmd -Executable 'C:\Plugins\my-plugin.exe'
~~~

For a manual build and test:

~~~powershell
cargo build --workspace --locked
cargo test --workspace --all-targets --locked

.\target\debug\finshield-pii-dev.exe run --project .\examples\employee --text "Employee ACME-1234"
.\target\debug\finshield-pii-dev.exe ui --project .\examples\redactor
~~~

Open the loopback URL printed by the tool and send synthetic text. The page wraps it as one user segment and shows the EXE’s actual findings and rewrite preview. The example matches `[1-9][0-9]{16}[0-9Xx]` with ASCII token boundaries. It skips 15-digit IDs and checks neither dates nor checksums. `Redactor::new(3, 4)` changes `11010119900101123X` to `110XXX123X`. Use `new(0, 4)` for the suffix alone or `new(6, 4)` for a longer prefix.

~~~text
pii-plugins/
  protocol/           Public types, framing and validation
  sdk/                Callback API and Windows pipe client
  devtool/            Standalone CLI and browser test host
  start-workbench.cmd  Double-click to build, start and open the local page
  examples/employee/  Detection-only Cargo project
  examples/redactor/  Resident-ID detection and masking Cargo project
  fixtures/           Synthetic input and expected output
  scripts/verify.py   Independent build, lint, export and native smoke checks
~~~

## Write the callback {#write-a-plugin}

Copy the employee example for detection alone or the redactor for optional replacements. Point Cargo.toml to the kit's SDK. A project next to the kit uses:

~~~toml
[dependencies]
finsafe-pii-plugin-sdk = { path = "../pii-plugins/sdk" }
~~~

Put the processor in `src/lib.rs`. Load any model or matcher once before serving. Keep `src/main.rs` small:

~~~rust
fn main() -> std::io::Result<()> {
    finsafe_pii_plugin_sdk::serve(my_plugin::process)
}
~~~

A `Finding` carries a supplied segment ID, a bounded ASCII category such as `acme.employee_id`, UTF-8 byte offsets `[start, end)` and confidence from 0 to 1. Operators need not register the category. An `Edit` replaces a whole segment. Omitting it keeps the original text. Return `Output::default()` for a successful check with no findings or edits and `Err(())` for failure. A panic ends the process. The host owns history, headers, destinations and surrounding JSON. See [protocol v1](docs/protocol.md) for user and tool inputs, argument strings and complex Messages rewrite limits. The host supplies `--socket`; the SDK handles pipe framing.

## Compare output after editing {#test-and-debug-in-the-local-html-page}

~~~powershell
.\target\debug\finshield-pii-dev.exe ui --project .\examples\redactor --timeout-ms 12000
~~~

Use `--exe` for a binary or `--project` to build a project and locate its EXE from Cargo metadata. Select `--bin` for multiple binary targets. After editing, choose **Rebuild and restart**. The tool stops the old EXE before building and shows the new PID. Send the same text again. It does not replay requests. Closing the terminal or pressing Ctrl+C ends the service and its owned process tree. Use your own editor and debugger. See the [local debugging steps](docs/debugging.md).

## Deploy the same EXE {#integrate-the-same-exe}

Personal Edition provides the host. Distribute the release EXE separately with a [complete network YAML](examples/redactor/network-policy.example.yaml) and [application script](examples/redactor/apply_network_policy.py) in a stable folder. The development tool can stay behind. The Python/PyYAML script resolves the sibling EXE path, backs up candidate and effective, replaces candidate’s `policy.network`, calls the FinSAFE materializer and refreshes Inspector. The template covers proxy mode, TLS inspection, allowed destinations, content limits and retention. On error the script stops, with no manual effective patch, retry, rollback or authorization. Adding the plugin within the same network scope preserves the Windows authorization digest. Enabling TLS inspection or expanding destinations can require authorization. See the [deployment steps](examples/redactor/README.md).

Only the first `plugins` entry runs. Later entries start no workers or EXEs. Choose `detector: pii` for built-in categories or `detector: external` for an EXE. The first entry’s `on_finding` governs both: warning permits forwarding, approval waits for the UI, and block or rejected approval stops forwarding. External entries specify `executable`. The default `timeout_ms` is 2000 (range 100–12000, including startup and IPC). `allow_rewrite` defaults to false. Each external process has a one-process/768 MiB limit and bounded calls and queue. No external detector means no plugin EXE or pipe.

Both detectors inspect decompressed text. FinShield writes valid edits to the original fields when rewriting and forwarding are allowed, then restores the original Content-Encoding. Even without edits, a gzip request is recompressed as gzip. Encoding failure returns an HTTP error. The built-in detector keeps its existing request handling. To check what arrived, use the [synthetic request and receiver](docs/integration.md).

## Verify the standalone kit {#verify-the-delivery-boundary}

The verification script uses Python 3.11+ and PyYAML to read the network example:

~~~powershell
python -m pip install PyYAML
python scripts/verify.py --dry-run
python scripts/verify.py
python scripts/verify.py --export
~~~

Export mode copies the kit outside the repository, then builds and tests that copy. It checks dependencies, both EXEs, CLI and project modes, page requests, process restart and cleanup. Registry downloads are allowed. It publishes nothing to a repository or registry. Stable releases mirror tracked kit files to the public repository. `release.json` identifies the matching product version and source revision. The wire protocol is versioned separately.

> **Limits** The local page shows plugin output and a preview. To check forwarding, inspect the bytes received for that request. An actual Agent needs a check on its own inspected request path. See the [dated PII delivery record](/en/reference/pii-delivery-2026-12-07.html#trials).
