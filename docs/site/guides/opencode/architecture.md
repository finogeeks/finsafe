---
pageType: capability
---

<a id="how-finshield-protects-opencode-desktop"></a>
<span id="opencode-windows-plugin-architecture"></span>

# OpenCode Agent isolation: Windows Desktop architecture

<a id="opencode-desktop"></a>

[中文](DESIGN-zh.md)

On Windows x64, FinShield places OpenCode Desktop’s Agent execution Host in AppContainer during protected startup while Main and the updater remain outside. The Host runs Agents and tools, Main displays the desktop window, and the updater handles installation and authorization. The plugin uses the OpenCode Desktop/SDK `2.3.0` contract. Other versions need compatibility testing. This entry does not support WSL. See the [OpenCode tutorial](https://github.com/finogeeks/finsafe/blob/main/integrations/opencode/windows/README.md) for installation.

<a id="how-the-components-connect"></a>
<span id="reuse-opencodes-runtime-1189-2026-11-25"></span>
<span id="plugin-independence"></span>
<span id="installation-dependencies"></span>
<span id="components"></span>
<span id="shared-updater-extraction-contract"></span>

## How the window, Host and updater connect

| Component | What it handles |
| --- | --- |
| Main and Host | Main connects to the execution Host through OpenCode's native service. The Host runs tools and the plugin registers management interfaces. Settings reads status and submits requests over native Promise RPC. Session traffic keeps its original connection. |
| Ordinary updater | Receives fixed requests over an authenticated local pipe outside AppContainer. It uses the packaged FinSAFE SDK for installation, authorization and AppSeam operations. |
| AppSeam and Core | AppSeam replaces the Host and checks its identity. Core enforces isolation through AppContainer. |

The updater reuses the installed OpenCode executable in Bun CLI mode to run scripts staged by the plugin. The plugin includes the public SDK, native DLL and Koffi. OpenCode supplies the plugin and GUI interfaces. No global Node installation or separate Node download is needed. An executable compiled without Bun CLI support cannot start this way. Keep the launch error when checking version compatibility.

<a id="preparation-and-host-handoff"></a>
<span id="separate-startup-decision-revision-2026-11-23"></span>
<span id="independent-runs-2026-11-23"></span>
<span id="startup-and-handoff-simplification-2026-11-23"></span>
<span id="startup-through-appseam"></span>
<span id="opencode-desktop-reattachment"></span>

## How startup replaces the Host

OpenCode installs and loads the plugin. After the plugin registers its management interfaces, the updater downloads and installs the native version and prepares authorization in the background. The desktop can start meanwhile. Without a usable installation or completed authorization, an ordinary Host keeps running. Once ready, startup can hand off through AppSeam.

```mermaid
flowchart LR
    A[OpenCode loads plugin] --> B[Read current Host and selected authorization]
    B --> C[Keep Host or perform protected handoff]
    C --> D[Observe current Host token]
    A --> E[Prepare matching native release in background]
    E --> F[When ready, exit and reopen as prompted]
```

AppSeam keeps the same Main. It starts and verifies the new AppContainer Host before stopping the specified old Host. OpenCode handles native service registration and restores the session connection. Once the new Host is ready, the management connection must still confirm which Host Main actually uses.

A failed handoff reports the original error and releases resources for that attempt. It does not undo service registration or automatically restart the old Host or Main. OpenCode may subsequently recover with an ordinary Host. Read that Host's token for its protection status. Check the management binding and token again after desktop reactivation or attachment to a different Host.

A protected Host connects only to the ordinary updater already associated with its session. If that connection fails, the sandboxed Host cannot start a new ordinary updater. Closing Settings leaves the protected session running.

<a id="what-the-status-page-establishes"></a>
<span id="sdk-http-query-revision-1163-2026-11-22"></span>
<span id="page-observation-alignment-2026-11-22"></span>

## Reading the status in Settings

In **Settings → FinShield**, the current Host token shows whether the execution process is in AppContainer. The download, installation and authorization progress beside it describes the selected native version. When the target is ready and awaiting reopen, save your work, choose **Exit OpenCode** and open it manually. Exit does not launch a replacement window. A protected session also needs to reopen after preparing an update.

The updater queries the selected native instance through the SDK. After a successful HTTP query, still check which Host Main uses. If the query fails, keep its original error and the other observations that succeeded. Do not report authorization failure or an unprotected Host solely because of that error. Reading status does not trigger installation or recovery.

<span id="derived-operation-inputs-2026-11-24"></span>
<span id="configuration-and-removal"></span>

## Configuration and default permissions

OpenCode loads the plugin through global configuration. The plugin locates native software and configuration from the loaded version and Windows known folders. The defaults are `%ProgramFiles%/FinSAFE/opencode-plugin-versions/<version>/` and `%ProgramData%/FinSAFE/opencode-plugin-versions/<version>/config/` respectively. Manual overrides for the native executable, YAML or version root are retired. The plugin no longer reads or writes `finsafe-windows/config.json`.

The plugin uses the `finshield.opencode` security domain. Configuration resolves the Candidate into effective settings. Authorization then prepares permissions. Staging a new version preserves edited Candidates and leaves the old active configuration in place. A running Host does not automatically adopt a newly installed native version.

The `0.11.89` plugin's [bundled policy](https://github.com/finogeeks/finsafe/blob/ac4f94181d3022ad03229fb83e97874ff8307538/integrations/opencode/windows/policy/candidate.yaml) sets the root to `read_write` and restricts selected credential and browser-data paths to denied or read-only access. OpenCode configuration, cache, data, the default workspace and some paths outside it remain writable. There is no general `.env` filename-deny rule. The default `host` network does not enable destination filtering, TLS inspection or PII redaction. See [plugin defaults](https://github.com/finogeeks/finsafe/blob/main/docs/en/protection/defaults.md) and [network and PII](https://github.com/finogeeks/finsafe/blob/main/docs/en/protection/network-pii.md).

<a id="updates-exit-and-removal"></a>
<span id="manual-reopen-revision-2026-11-22"></span>
<span id="available-package-updates"></span>

## What an update or removal changes in the current session

OpenCode updates the plugin package. The FinShield page shows available updates and the user initiates installation. The new version becomes the native preparation target only after OpenCode loads the new plugin. If loading the module requires a reopen, subsequent native preparation may require another.

A new plugin in a protected session can ask the existing ordinary updater to prepare the target version. That updater keeps the runtime and SDK it started with. Downloads of matching native installers try configured public storage and same-version GitHub assets in parallel and check SHA-256. Check package installation, loaded module version, native target progress and the current Host token separately.

The **Extensions** switch controls only the GUI. To disable the server plugin, use the disabled entry in OpenCode's native configuration. Removing the package releases its management binding. The current Host remains in AppContainer and native software, configuration and authorization are retained. The plugin has no native uninstall operation. See [update and uninstall](https://github.com/finogeeks/finsafe/blob/main/docs/en/protection/lifecycle.md#update-and-uninstall).

<a id="evidence-and-acceptance-gaps"></a>
<span id="verification-for-this-alignment"></span>
<span id="design-references-and-local-ownership"></span>

## Which scenarios need separate checks?

Record OpenCode, plugin, SDK, native FinShield and Windows versions. Use the [OpenCode tutorial](https://github.com/finogeeks/finsafe/blob/main/integrations/opencode/windows/README.md) to check the current token, the Host actually connected to Main, target preparation and expected file permissions.

> **Limits**
>
> - A plugin reload within the same Main and a true startup have no reliable equivalent phase signal. The adapter can use its startup default on a reload.
> - Authorization receipt reuse across native versions, native handoff failure, full crash recovery and multi-window recovery still lack applicable installed-environment acceptance.
> - After file checks pass, test model requests, MCP and application network traffic separately. See the [OpenCode component record](https://github.com/finogeeks/finsafe/blob/main/docs/en/reference/platform-records.md#opencode-runtime) for the interface source and runtime probe.
