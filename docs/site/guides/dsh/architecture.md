---
pageType: capability
---

<span id="finshield-for-dsh-desktop-design-and-operation"></span>

<a id="how-finshield-protects-dsh-desktop"></a>

# DSH Desktop

[中文](DESIGN-zh.md)

On Windows, DSH Main runs the desktop window. A separate Host runs the Agent and its tools. On a protected start, FinShield places the Host and tool processes in AppContainer. Main and the updater that coordinates installation and authorization stay outside.

This integration supports DSH Desktop `>=0.2.1-rc.5 <0.3.0` on Windows x64. To install the plugin and check current Host protection, see the [DSH Desktop guide](https://github.com/finogeeks/finsafe/blob/main/integrations/dsh/windows/README.md).

<span id="components-and-ownership"></span>
<span id="ipc-and-bound-targets"></span>

<a id="component-responsibilities"></a>

## What each component does

| Component | Role |
| --- | --- |
| DSH Main | Displays the desktop window and uses the existing account and sessions outside the sandbox. |
| DSH Host and plugin | The Host runs the Agent and its tools. The plugin serves pages through DSH Gateway and reads the Host’s protection status. After a protected start, the Host runs in AppContainer. |
| Independent updater | Runs outside AppContainer using the Node runtime selected by DSH. It accepts a fixed set of authenticated management requests and coordinates native installation, authorization and startup. |
| FinSAFE Node SDK | Ships the public native DLL and its dependencies with the plugin. It calls existing product interfaces. The plugin has no separate native protection engine. |
| Installer, Prepare, AppSeam and Core | The installer deploys native components. Prepare sets up permissions for configured resources. AppSeam applies DSH compatibility settings and starts the application. Core enforces the sandbox. |

A protected Host can connect to its session’s existing updater. If the connection fails, the Host cannot start another updater outside the sandbox. The plugin page accepts only predefined management operations. It gives the Host no way to launch arbitrary ordinary processes. Closing the page leaves the backend and protected session running.

<span id="dsh-activation-correction-2026-11-24"></span>
<span id="activation-and-readiness"></span>
<span id="restart"></span>
<span id="node-wrap-launcher"></span>

<a id="from-preparation-to-protected-startup"></a>

## From installation to a protected start

DSH installs, enables and loads the plugin. On first enablement, the matching installer supplies any missing native components. Configuration and Windows authorization continue in the background. An ordinary Host can keep running tasks outside AppContainer while the plugin page shows installation progress for the selected version.

At startup the plugin checks whether the Host is already in AppContainer and whether the selected authorization is ready.

```mermaid
flowchart TD
    A[Host loads FinShield] --> B{Host already in AppContainer?}
    B -->|Yes| C[Keep Host and connect to existing updater]
    B -->|No| D{Selected authorization complete?}
    D -->|No| E[Keep ordinary execution and show preparation]
    D -->|Yes| F[Replace application launch through AppSeam]
    F --> G[New Host loads in AppContainer]
```

During replacement, the old Main exits and AppSeam restarts DSH. The new Main stays outside AppContainer while the execution Host enters it. Startup proceeds without waiting for the new Host to connect to the management channel. If that connection fails, the page reports the error without restarting DSH again.

If preparation finishes in an ordinary session, save your work at the prompt, exit DSH and reopen it yourself. The prompt should appear only when native installation, configuration and authorization are complete. A running, failed, cancelled or reboot-pending task is incomplete. Check protection on the newly opened Host. The previous session’s status applied to its own Host.

<span id="page-observation-and-presentation"></span>

<a id="reading-the-page-state"></a>

## Read the status page

Open **Plugins → Installed → FinShield**. The page shows protection for the current Host alongside preparation for the next start.

| What you see | What it tells you |
| --- | --- |
| Current Host’s AppContainer token | It shows whether this Host entered AppContainer. Check file and network rules separately. |
| Download, installation, configuration and authorization for the selected release | These apply to the version being prepared for the next launch. Once ready, reopen DSH and check the new Host’s protection. |
| Status or operation error | If the whole status request fails, resolve the error and check this Host again. If the updater reports an error, the page may still read this Host’s token independently. Do not reuse another Host’s status. |

The old Host can stay protected during preparation of a new version or after an update fails. Its token identifies its sandbox state. Neither a previous installation record nor a running updater supplies that information. Checking status does not grant authorization, restart the updater or trigger another replacement.

<span id="installation-instances-and-paths"></span>
<span id="appseam-settings"></span>
<span id="policy"></span>

<a id="configuration-locations-and-defaults"></a>

## Configuration locations and default rules

The plugin uses the separate `finshield.dsh` security domain. It derives installation paths from the selected release and Windows known folders. Existing personal-edition files, configuration and authorization are preserved.

| Content | Default location |
| --- | --- |
| Native software | `%ProgramFiles%/FinSAFE/dsh-plugin-versions/<release>/` |
| Candidate and effective configuration | `%ProgramData%/FinSAFE/dsh-plugin-versions/<release>/config/` |
| Downloads and installation results | `%LOCALAPPDATA%/FinSAFE/dsh-plugin/downloads/<release>/` |
| Plugin diagnostics | `<DSH_HOME>/finsafe-windows/` |
| Updater and dependencies | `%LOCALAPPDATA%/FinSAFE/dsh-updater/<version>/` |

Native configuration resolves the Candidate policy into the effective configuration. Prepare sets up its permissions. Copying or staging the plugin grants no additional authorization. The plugin has no setting for the native installation path.

Plugin `0.11.84` sets the filesystem root to `read_write`, with deny or read-only rules for selected sensitive paths. DSH data, the default workspace and temporary directories are writable. Writable files can still be changed or deleted. Network mode is `host`. Destination filtering, proxying, TLS inspection, PII redaction and outbound-content filtering do not turn on automatically. See [Plugin default protection](https://github.com/finogeeks/finsafe/blob/main/docs/en/protection/defaults.md) for paths and [Check that protection works](https://github.com/finogeeks/finsafe/blob/main/docs/en/protection/verify.md) for permission checks.

<span id="update-preparation-completion-2026-11-24"></span>
<span id="updates-and-removal"></span>

## Updates, exit and removal

Update the package in DSH. The loaded plugin selects the required native release independently of the updater’s version. The updater tries the configured public store and matching GitHub installer in parallel and checks SHA-256. Native installation may still be running after the package updates. Once configuration and authorization finish, reopen DSH and check the running version and Host protection.

On normal DSH exit, Main and the updater exit and installation stops. Closing only the updater leaves DSH running. Work already accepted for native authorization may continue. An interrupted installation may leave partial files or configuration. Check them before continuing. Automatic detection, repair or rollback is not assured.

After disablement or removal, the running Host stays in AppContainer until it exits. Reopen DSH for the plugin-loading change to take effect. Successful cleanup restores the desktop sandbox fields AppSeam manages and keeps the pnpm `storeDir` binding. If the updater is unavailable, cleanup fails or DSH crashes, overrides may remain. Check those settings after the next ordinary start.

Removing the package keeps native components, downloads, logs, configuration and authorization. Uninstall native components through their Windows Installed Apps entry or run `finsafe-uninstall.exe` in that installation directory. Revoking authorization for the selected user or security-domain ID also affects installations sharing that ID. Other IDs stay independent. See [Disable and remove](https://github.com/finogeeks/finsafe/blob/main/integrations/dsh/windows/OPERATIONS.md#disable-and-remove).

<span id="dsh-plugin-known-security-vulnerabilities"></span>
<span id="publication-and-verification"></span>

<a id="known-risks-and-acceptance-gaps"></a>

## Known limits

> **Limits**
>
> - **DSH-PLUGIN-SEC-01.** Writable plugin code, dependencies or load configuration may execute on a later ordinary start or in the ordinary updater. Check their source. Copying or hashing them afterward cannot authenticate it.
> - **DSH-PLUGIN-SEC-02.** Sandbox-writable module metadata supplies the store path used by AppSeam and pnpm. Validation of that source remains a gap. Include this input when checking startup.
> - A read-only Candidate file and authenticated IPC still leave the rest of the loading and startup chain to check. Before choosing this integration, review the resolution records for both risks and the scope of lifecycle testing.
>
> The public records do not confirm resolution of either risk. See [DSH integration records](https://github.com/finogeeks/finsafe/blob/main/docs/en/reference/dsh-integration-records.md) for the original findings and outstanding checks.

<span id="problem-feedback"></span>

<a id="evidence-to-collect-for-an-integration"></a>

## How to check a file operation

Follow the [DSH Desktop guide](https://github.com/finogeeks/finsafe/blob/main/integrations/dsh/windows/README.md) to install the plugin. Record the DSH, plugin, native FinShield and Windows versions, configuration and current Host status. Edit your own test file in a writable workspace and confirm that the new content was saved. If you have a read-only test directory, try editing a file there. Record the tool error and confirm the original content remains.

If results differ from the rules, use the [public feedback form](https://github.com/finogeeks/finsafe/issues/new/choose). Include the shortest steps that reproduce the problem, both results and the redacted original error. Report Host status separately so readers can distinguish a startup problem from a file rule.
