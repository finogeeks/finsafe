---
pageType: capability
---

<span id="finshield-for-dsh-desktop-design-and-operation"></span>

# DSH Desktop

[中文](DESIGN-zh.md)

FinShield runs DSH’s execution Host and its tools in Windows AppContainer. The desktop Main process and the updater that handles installation and authorization run outside it.

After installing the plugin, check the current Host’s status to see whether protection is active.

This integration supports DSH Desktop `>=0.2.1-rc.5 <0.3.0` on Windows x64. For installation and everyday use, see the [DSH Desktop guide](https://github.com/finogeeks/finsafe/blob/main/integrations/dsh/windows/README.md).

<span id="components-and-ownership"></span>
<span id="ipc-and-bound-targets"></span>

## What each component does

| Component | Role |
| --- | --- |
| DSH Main | Runs the desktop window as an ordinary process and uses the existing account and sessions. |
| DSH Host and plugin | The Host runs the Agent and its tools. The plugin serves pages through DSH Gateway and reads the Host’s protection status. After a protected start, the Host runs in AppContainer. |
| Independent updater | Runs outside AppContainer using the Node runtime selected by DSH. It accepts a fixed set of authenticated management requests and coordinates native installation, authorization and startup. |
| FinSAFE Node SDK | Ships the public native DLL and its dependencies with the plugin. It calls existing product interfaces. The plugin has no separate native protection engine. |
| Installer, Prepare, AppSeam and Core | The installer deploys native software. Prepare sets up permissions. AppSeam applies DSH compatibility settings and launches the application. Core enforces the sandbox. |

A protected Host can connect to its session’s existing updater. If the connection fails, the Host cannot start another updater outside the sandbox. The plugin page accepts only predefined management operations. It gives the Host no way to launch arbitrary ordinary processes. Closing the page leaves the backend and protected session running.

<span id="dsh-activation-correction-2026-11-24"></span>
<span id="activation-and-readiness"></span>
<span id="restart"></span>
<span id="node-wrap-launcher"></span>

## From installation to a protected start

DSH installs, enables and loads the plugin. On first enablement, the matching full installer deploys any missing native software. Configuration and Windows authorization continue in the background. DSH can run outside AppContainer during preparation. Installation progress describes the target being prepared. Current tasks do not gain protection from that preparation.

At startup, the plugin checks the current Host and the selected authorization.

```mermaid
flowchart TD
    A[Host loads FinShield] --> B{Host already in AppContainer?}
    B -->|Yes| C[Keep Host and connect to existing updater]
    B -->|No| D{Selected authorization complete?}
    D -->|No| E[Keep ordinary execution and show preparation]
    D -->|Yes| F[Replace application launch through AppSeam]
    F --> G[New Host loads in AppContainer]
```

During replacement, the old Main stops and AppSeam launches the application. The new Main stays outside AppContainer, and the execution Host enters it. Startup does not wait for the new Host to connect to the management channel. If the connection later fails, the page shows the error without repeating the replacement.

If preparation finishes in an ordinary session, save your work, follow the exit prompt and reopen DSH yourself. The prompt should appear only when the selected native installation, configuration and authorization are ready. Preparation is incomplete if a task is running, failed, cancelled or awaiting a reboot. The next start checks protection again instead of reusing the previous session’s status.

<span id="page-observation-and-presentation"></span>

## Read the status page

Open **Plugins → Installed → FinShield**. The page reports current protection, preparation of the selected target and operation errors separately.

| What you see | What it tells you |
| --- | --- |
| Current Host’s AppContainer token | It shows whether this Host entered AppContainer. Check file and network rules separately. |
| Download, installation, configuration and authorization results | These show how far preparation has progressed for the next start or update. Once preparation finishes, check the actual startup result. |
| A status or operation error | It explains why that request failed. If the whole status request fails, resolve the error and check this Host again. Do not reuse another Host’s status. If only the updater reports an error, the page may still read this Host’s valid token independently. |

The current Host can stay protected while another version is being prepared or after its update fails. Neither preparation progress, a previous installation record nor a running updater establishes this Host’s token state. Checking status does not authorize the target, recover the updater or replace the application.

<span id="installation-instances-and-paths"></span>
<span id="appseam-settings"></span>
<span id="policy"></span>

## Configuration locations and default rules

The plugin uses a separate security domain, `finshield.dsh`. It derives paths from the requested release and Windows known folders. Personal-edition files, configuration and authorization stay in place.

| Content | Default location |
| --- | --- |
| Native software | `%ProgramFiles%/FinSAFE/dsh-plugin-versions/<release>/` |
| Candidate and effective configuration | `%ProgramData%/FinSAFE/dsh-plugin-versions/<release>/config/` |
| Downloads and installation results | `%LOCALAPPDATA%/FinSAFE/dsh-plugin/downloads/<release>/` |
| Plugin diagnostics | `<DSH_HOME>/finsafe-windows/` |
| Updater and dependencies | `%LOCALAPPDATA%/FinSAFE/dsh-updater/<version>/` |

The native configuration process resolves the Candidate policy into the effective configuration. Prepare sets up its permissions. Copying the plugin or staging another version grants no additional authorization. The plugin has no setting for the native installation path.

Plugin `0.11.84` sets the filesystem root to `read_write`, with deny or read-only rules for selected sensitive paths. DSH data, the default workspace and temporary directories are writable. Writable files can still be changed or deleted. Network mode is `host`. Destination filtering, proxying, TLS inspection, PII redaction and outbound-content filtering do not turn on automatically. See [Plugin default protection](https://github.com/finogeeks/finsafe/blob/main/docs/en/protection/defaults.md) for paths and [Check that protection works](https://github.com/finogeeks/finsafe/blob/main/docs/en/protection/verify.md) for permission checks.

<span id="update-preparation-completion-2026-11-24"></span>
<span id="updates-and-removal"></span>

## Updates, exit and removal

Update the package through DSH. The loaded plugin selects the native release to prepare, independently of the updater’s own version. The download tries the configured public store and the matching GitHub asset in parallel and checks SHA-256. Check three outcomes separately. Did the package update? Did native preparation finish? Is the current Host running the new version?

On normal DSH exit, the updater exits with Main. An updater exit does not stop DSH. Installation stops with the updater, but work already accepted for native authorization can continue. An interrupted installation may leave partial files or configuration. Check them before continuing. The records give no assurance of automatic detection, repair or rollback.

Disabling or removing the plugin leaves a running Host in AppContainer. Exit and reopen DSH for the change to take effect. When cleanup runs, AppSeam restores the desktop sandbox fields it manages. The pnpm `storeDir` binding remains. If the updater is unavailable or cleanup fails, overrides may remain after an ordinary start. Check these settings after a crash because automatic recovery of these changes is not guaranteed.

Removing the package keeps the native software, downloads, logs, configuration and authorization. To uninstall the native software, use its Windows Installed Apps entry or run `finsafe-uninstall.exe` from its installation directory. Revoking authorization for the selected user or security-domain ID also affects other installation directories that use the same ID. Other IDs remain independent. See [Disable and remove](https://github.com/finogeeks/finsafe/blob/main/integrations/dsh/windows/OPERATIONS.md#disable-and-remove).

<span id="dsh-plugin-known-security-vulnerabilities"></span>
<span id="publication-and-verification"></span>

## Known limits

> **Limits**
>
> - **DSH-PLUGIN-SEC-01.** Writable plugin code, dependencies or load configuration may execute on a later ordinary start or in the ordinary updater. Check their source. Copying or hashing them afterward cannot authenticate it.
> - **DSH-PLUGIN-SEC-02.** Sandbox-writable module metadata supplies the store path used by AppSeam and pnpm. Validation of that source remains a gap. Include this input when checking startup.
> - A read-only Candidate file and authenticated IPC still leave the rest of the loading and startup chain to check. Before choosing this integration, review the resolution records for both risks and the scope of lifecycle testing.
>
> The public records do not confirm resolution of either risk. See [DSH integration records](https://github.com/finogeeks/finsafe/blob/main/docs/en/reference/dsh-integration-records.md) for the original findings and outstanding checks.

<span id="problem-feedback"></span>

## What to record for an integration

Follow the [DSH Desktop guide](https://github.com/finogeeks/finsafe/blob/main/integrations/dsh/windows/README.md) to install and check status. Test an allowed and a denied operation with your own files. Record the DSH, plugin, native FinShield and Windows versions, configuration, current Host status and original error. A successful operation confirms that operation worked. Record expected denials separately from protection status.

To report a problem, send the shortest steps that reproduce it and the redacted error through the [public feedback form](https://github.com/finogeeks/finsafe/issues/new/choose).
