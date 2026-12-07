<span id="opencode-windows-plugin-architecture"></span>
# How FinShield protects OpenCode Desktop

FinShield protects the Host that executes Agents and tools in OpenCode Desktop. Desktop Main remains ordinary, and an independent ordinary updater coordinates installation and authorization. An installed plugin, prepared components and a protected current Host are separate states that an integration must check separately.

This page covers the Windows x64 OpenCode Desktop plugin entry, not WSL. The plugin uses the OpenCode Desktop/SDK `2.3.0` contract; other versions need compatibility acceptance. See the [OpenCode tutorial](https://github.com/finogeeks/finsafe/blob/main/integrations/opencode/windows/README.md) for installation, configuration and status checks.

<span id="reuse-opencodes-runtime-1189-2026-11-25"></span>
<span id="plugin-independence"></span>
<span id="installation-dependencies"></span>
<span id="components"></span>
<span id="shared-updater-extraction-contract"></span>
## How the components connect

| Component | Responsibility |
| --- | --- |
| OpenCode Main | Retains the desktop window and connects to the execution Host through OpenCode's native business channel. |
| OpenCode Host and plugin | Execute Agents and tools and register management interfaces. Protection state comes from the current Host's actual token. |
| FinShield settings page | Reads status and submits management requests through OpenCode's native RPC. It does not proxy session traffic. |
| Independent updater | Runs outside AppContainer, receives fixed requests over an authenticated local pipe and uses the packaged FinSAFE SDK for installation, authorization and AppSeam operations. |
| AppSeam and Core | AppSeam handles application-specific Host handoff and identity checks; Core enforces AppContainer confinement. |

The updater reuses the installed OpenCode executable in Bun CLI mode to run scripts staged with the plugin. It needs neither a global Node installation nor a separate Node download. The package delivers the public SDK, native DLL and Koffi dependencies; OpenCode supplies its own plugin and GUI interfaces.

The public runtime probe used OpenCode Desktop `2.3.2`, Bun `1.4.4`, SDK `0.11.50` and Koffi `3.1.1`. It observed external JavaScript execution, synchronous FFI and asynchronous native queries. This was not clean-profile installation or protected-session acceptance. Executables compiled without Bun CLI support cannot use this mechanism; preserve their actual launch errors rather than claiming compatibility with every version.

<span id="separate-startup-decision-revision-2026-11-23"></span>
<span id="independent-runs-2026-11-23"></span>
<span id="startup-and-handoff-simplification-2026-11-23"></span>
<span id="startup-through-appseam"></span>
<span id="opencode-desktop-reattachment"></span>
## Preparation and Host handoff

OpenCode owns package installation and loading. After the plugin registers management interfaces, native download, installation and authorization proceed in the background without making desktop startup wait for the entire preparation flow. An ordinary Host stays ordinary when a usable installation is absent or authorization is incomplete. Once selected authorization is complete, startup can hand off to a protected Host through AppSeam.

```mermaid
flowchart LR
    A[OpenCode loads plugin] --> B[Read current Host and selected authorization]
    B --> C[Keep Host or perform protected handoff]
    C --> D[Observe current Host token]
    A --> E[Prepare matching native release in background]
    E --> F[When ready, exit and reopen as prompted]
```

AppSeam handoff retains the same Main, starts and verifies a new AppContainer Host, then stops the specified old Host. OpenCode owns native service registration and business-connection recovery. The management connection must also confirm the Host actually connected to Main. New-Host readiness is not confirmation of that connection.

On handoff failure, the operation reports the actual error and releases this attempt's resources. It does not roll back service registration or automatically relaunch the previous Host/Main. Later native OpenCode recovery may start an ordinary Host. FinShield must report that Host's actual token rather than inherit the previous Host's protection.

When preparation completes during a session, save your work, choose **Exit OpenCode** as prompted in Settings and reopen manually. Exit does not launch a replacement window. An already protected session with a prepared update also requires close/reopen; live native-version switching while retaining the window is not promised.

A protected Host only connects to the ordinary updater already associated with its session. A failed connection cannot bootstrap a new ordinary updater from inside the sandbox. Closing Settings leaves the protected session running. Desktop reactivation or attachment to a different Host requires fresh binding and token observations; unchanged Main does not justify reuse of the previous protection result.

<span id="sdk-http-query-revision-1163-2026-11-22"></span>
<span id="page-observation-alignment-2026-11-22"></span>
## What the status page establishes

**Settings → FinShield** shows the current execution environment separately from target preparation:

| State | Meaning |
| --- | --- |
| Current Host in AppContainer | A protection observation about this execution process, not acceptance of every policy, model or MCP scenario. |
| Download, installation or authorization in progress | Preparation of the selected target; current Host protection is shown separately. |
| Ready, awaiting reopen | Components and permissions for the next startup are prepared; the current ordinary Host has not thereby switched. |
| Read or command error | Preserve the actual cause. One failed observation must not erase another successful one or turn a ready target into an authorization failure. |

The updater uses SDK queries for the selected native instance. The current Host's token remains the protection fact. HTTP query success does not prove Main is connected to that Host; query failure must not fabricate an unprotected state or authorization failure. Observing status initiates no installation or recovery operation.

<span id="derived-operation-inputs-2026-11-24"></span>
<span id="configuration-and-removal"></span>
## Configuration and default permissions

OpenCode's global configuration is the plugin-loading entry. Native software defaults to `%ProgramFiles%/FinSAFE/opencode-plugin-versions/<version>/` and configuration to `%ProgramData%/FinSAFE/opencode-plugin-versions/<version>/config/`. Paths derive from the loaded plugin release and Windows known folders. Manual native-executable, YAML and version-root overrides are retired, and the old `finsafe-windows/config.json` is no longer read or written.

The plugin uses the `finshield.opencode` security domain. Native configuration resolves the Candidate policy input into effective configuration, then authorization prepares its permissions. Staging a new version retains edited Candidates and leaves the old active configuration in place. Installing a new version does not mean the current Host has adopted it.

The repository's plugin `0.11.84` sets the default filesystem root rule to `read_write`, with separate deny or read-only rules for selected credential and browser-data paths. OpenCode configuration, cache, data and default workspace locations remain writable. Defaults do not restrict file access to the workspace and have no general `.env` filename-deny rule. Network mode is `host`, without automatic destination filtering, TLS inspection or PII redaction. See [Plugin defaults](https://github.com/finogeeks/finsafe/blob/main/docs/en/protection/defaults.md) and [Network and PII requirements](https://github.com/finogeeks/finsafe/blob/main/docs/en/protection/network-pii.md).

<span id="manual-reopen-revision-2026-11-22"></span>
<span id="available-package-updates"></span>
## Updates, exit and removal

OpenCode updates the plugin package. The FinShield page shows an available update, and the user initiates installation. Only after the new plugin actually loads does its version select the native preparation target. Package success does not establish module loading. If loading first requires a reopen, subsequent native preparation may require another reopen.

A new plugin in a protected session can ask the existing ordinary updater to prepare the new native target. That updater retains the runtime and SDK it started with; its own version must not be presented as the target version. Downloads of matching native installers try the configured public storage and same-version GitHub assets in parallel, with SHA-256 verification. Package completion, module version, native preparation and current protection need separate results.

**The Extensions switch controls GUI only.** It does not establish that the server plugin has stopped loading. OpenCode's native disabled configuration entry controls server loading. Removing the package releases its management binding but leaves the current Host in AppContainer and retains native software, configuration and authorization. The plugin has no native uninstall operation. For separate removal, use the [installation guide's update and uninstall entry](https://github.com/finogeeks/finsafe/blob/main/docs/en/getting-started/install.md#update-and-uninstall).

<span id="verification-for-this-alignment"></span>
<span id="design-references-and-local-ownership"></span>
## Evidence and acceptance gaps

The plugin interfaces use public OpenCode `v2.3.0` source at commit `a6b15d33daf6ab7d35569f6d711fdb630b9f04e7`. They use existing service registration, Promise RPC and GUI settings pages, without a desktop patch or additional session proxy. The runtime probe above and unit/page-fixture checks do not replace installed-product acceptance.

The available records retain these gaps:

- Plugin reload within the same Main and actual startup lack a reliable equivalent phase signal. The adapter's startup default does not prove the application has just started.
- Authorization receipt reuse across native versions, native handoff failure paths, complete crash recovery and multi-window recovery have not completed their applicable installed-environment acceptance.
- Model requests, MCP and network business scenarios need separate acceptance. File-operation checks do not cover them.

Record OpenCode, plugin, SDK/native FinShield and Windows versions, and separately check the current token, Main/Host connection, preparation results and intended file permissions. Complete the observable file check in the [OpenCode tutorial](https://github.com/finogeeks/finsafe/blob/main/integrations/opencode/windows/README.md), then check your particular model, tool and recovery scenarios. One successful startup does not establish acceptance of them all.
