<span id="finshield-for-dsh-desktop-design-and-operation"></span>
# How FinShield protects DSH Desktop

FinShield places DSH's execution Host and its tool processes in Windows AppContainer. The desktop Main process and the updater that coordinates installation and authorization remain ordinary processes. Check the current Host's state to determine whether protection is active; an installed plugin alone does not establish that.

This integration applies to DSH Desktop `>=0.2.1-rc.5 <0.3.0` on Windows x64. Follow the [DSH tutorial](https://github.com/finogeeks/finsafe/blob/main/integrations/dsh/windows/README.md) for installation and everyday use.

<span id="components-and-ownership"></span>
<span id="ipc-and-bound-targets"></span>
## Component responsibilities

| Component | Role and execution context |
| --- | --- |
| DSH Main | Hosts the desktop interface using the existing account and sessions; runs as an ordinary process. |
| DSH Host and plugin | Host executes the Agent and tools. The plugin exposes page services through DSH Gateway and observes the current Host. After protected startup, Host runs in AppContainer. |
| Independent updater | Runs outside AppContainer using DSH's selected Node. Accepts authenticated, fixed management requests and coordinates native installation, authorization and application launch. |
| FinSAFE Node SDK | Delivers the public native DLL and dependencies with the plugin and calls existing product interfaces. The plugin has no separate native protection engine. |
| Installer, Prepare, AppSeam and Core | Installer deploys native software; Prepare prepares permissions; AppSeam applies DSH compatibility settings and launches the application; Core enforces confinement. |

A protected Host can connect to the ordinary updater already associated with its session. A failed connection does not let it start an outside updater. The page submits fixed management operations, not arbitrary ordinary-process launches. Closing the page leaves the backend and current protected session running.

<span id="dsh-activation-correction-2026-11-24"></span>
<span id="activation-and-readiness"></span>
<span id="restart"></span>
<span id="node-wrap-launcher"></span>
## From preparation to protected startup

DSH owns plugin package installation, enablement and loading. On first activation, a matching full installer deploys missing native software. Configuration and Windows authorization continue in the background. DSH can remain ordinary during preparation; installation progress does not mean that its current tasks are protected.

At startup, the plugin reads the current Host and selected authorization state:

```mermaid
flowchart TD
    A[Host loads FinShield] --> B{Host already in AppContainer?}
    B -->|Yes| C[Keep Host and connect to existing updater]
    B -->|No| D{Selected authorization complete?}
    D -->|No| E[Keep ordinary execution and show preparation]
    D -->|Yes| F[Replace application launch through AppSeam]
    F --> G[New Host loads in AppContainer]
```

Replacement stops the old Main, launches the application through AppSeam and retains the new Main. Main remains ordinary while the execution Host enters AppContainer. Launch does not wait for the new Host to bind its management channel. A later binding failure reports its actual error without automatically repeating replacement.

When preparation completes in a running ordinary session, save your work, follow the page's exit prompt and reopen DSH manually. A reopen reminder requires the selected native installation, configuration and authorization to be ready. Work that is running, failed, cancelled or awaiting a system reboot is not ready. The next startup evaluates current facts rather than inheriting the previous session's protected state.

<span id="page-observation-and-presentation"></span>
## Reading the page state

Open **Plugins → Installed → FinShield**. The page shows current protection, target preparation and operation errors separately:

| Observation | What it establishes |
| --- | --- |
| Current Host's AppContainer token | Whether this execution Host entered AppContainer. It does not establish acceptance of every file or network rule. |
| Selected target's download, installation, configuration and authorization results | Preparation for the next startup or update target; actual startup still needs checking. |
| Status-read or operation error | The cause of that request's failure. A failed read proves neither incomplete authorization nor active protection. |

The current Host can be protected while another version is being prepared or its update has failed. Preparation state, historical installation records and updater existence cannot replace the current token observation. A status query does not submit authorization, recover an updater or replace the application again.

<span id="installation-instances-and-paths"></span>
<span id="appseam-settings"></span>
<span id="policy"></span>
## Configuration locations and defaults

The plugin uses the separate `finshield.dsh` security domain. It derives paths from the requested release and Windows known folders, preserving personal-edition files, configuration and authorization.

| Content | Default location |
| --- | --- |
| Native software | `%ProgramFiles%/FinSAFE/dsh-plugin-versions/<release>/` |
| Candidate and effective configuration | `%ProgramData%/FinSAFE/dsh-plugin-versions/<release>/config/` |
| Downloads and setup results | `%LOCALAPPDATA%/FinSAFE/dsh-plugin/downloads/<release>/` |
| Plugin diagnostics | `<DSH_HOME>/finsafe-windows/` |
| Updater and dependencies | `%LOCALAPPDATA%/FinSAFE/dsh-updater/<version>/` |

Candidate is the policy input to resolution. Native configuration generates the effective configuration, and Prepare prepares its permissions. Copying the plugin or staging a new version adds no authorization. The plugin exposes no native installation-path setting.

The repository's plugin `0.11.84` defaults set the filesystem root rule to `read_write`, then deny or restrict writes to selected sensitive paths. DSH data, the default workspace and temporary directories remain writable. Writable files can still be changed or deleted. Network mode is `host`; destination filtering, proxying, TLS inspection, PII redaction and outbound-content filtering are not automatically enabled. See [Plugin defaults](https://github.com/finogeeks/finsafe/blob/main/docs/en/protection/defaults.md) for paths and [Protection checks](https://github.com/finogeeks/finsafe/blob/main/docs/en/protection/verify.md) for validation.

<span id="update-preparation-completion-2026-11-24"></span>
<span id="updates-and-removal"></span>
## Updates, exit and removal

Update the package through DSH. The loaded plugin selects the native target release; the updater's own running version does not select that target. Downloads try the configured public storage and the same-version GitHub asset in parallel, with SHA-256 verification. Package update, native preparation and the current Host running the new version are separate results.

Normal DSH exit ends the updater with Main. Updater exit does not terminate DSH. Installation stops with the updater, while work already accepted by native authorization can continue independently. Interrupted installation may leave partial files or configuration; the records do not promise automatic detection, repair or rollback.

Disabling or removing the plugin cannot move a running Host out of AppContainer. Exit and reopen for a new launch to reflect plugin-loading changes. When cleanup can run, AppSeam restores the desktop sandbox fields it manages; the pnpm `storeDir` binding remains. If the updater is unavailable or cleanup fails, overrides can remain. Do not assume a later ordinary launch has restored every original value. The flow has no automatic crash-recovery guarantee.

Package removal retains native software, downloads, logs, configuration and authorization. Uninstall native software separately through its Windows Installed Apps entry or its installation directory's `finsafe-uninstall.exe`. Revoking the selected user/security-domain ID also affects other installation directories sharing that ID; distinct IDs remain independent. See [Disable and remove](https://github.com/finogeeks/finsafe/blob/main/integrations/dsh/windows/OPERATIONS.md#disable-and-remove).

<span id="dsh-plugin-known-security-vulnerabilities"></span>
<span id="publication-and-verification"></span>
## Known risks and acceptance gaps

The public design records two startup-chain risks for which complete resolution has not been established:

- **DSH-PLUGIN-SEC-01:** writable plugin code, dependencies or loading configuration can execute on a later ordinary launch or in the ordinary updater. Copying or hashing it afterward does not authenticate its source.
- **DSH-PLUGIN-SEC-02:** sandbox-writable module metadata supplies the store path used by ordinary AppSeam/pnpm; validation of that source's trustworthiness remains a gap.

The available material does not confirm that these risks are resolved. A read-only Candidate path alone does not establish protection of the entire code-loading and startup chain. IPC authentication is not a fix for these risks. See the [known vulnerabilities in the public design](https://github.com/finogeeks/finsafe/blob/c1fe183c9d25e07740456f158eef512c0e203aef/integrations/dsh/windows/DESIGN.md#dsh-plugin-known-security-vulnerabilities).

Unit and controlled-fixture checks cover parts of task, status, binding, cleanup and packaging logic. They do not establish complete installed-product acceptance. Native installation/upgrade/removal, cross-account authorization, real package update/removal, complete startup and replacement, native channel permissions, denial of baseline file writes and session Job relationships still need evidence from their applicable environments. Published DSH scenario evaluations do not replace these lifecycle checks.

<span id="problem-feedback"></span>
## Evidence to collect for an integration

Complete installation and status checks in the [DSH tutorial](https://github.com/finogeeks/finsafe/blob/main/integrations/dsh/windows/README.md), then use your own test files to check allowed and denied operations. Record DSH, plugin, native FinShield and Windows versions, the configuration, current Host state and original errors. A successful file operation establishes that operation's usability; expected denial and current protection must be recorded separately.

Use the [public feedback form](https://github.com/finogeeks/finsafe/issues/new/choose) with a minimal reproduction and redacted errors.
