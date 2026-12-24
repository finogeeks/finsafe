---
pageType: reference
---

<a id="finshield-for-dsh-desktop-operation-and-development"></a>
<a id="dsh-operations"></a>

# DSH Agent operations: Windows install, update and removal

<a id="dsh-operations-for-windows"></a>

For DSH Agent operations on Windows, check FinShield’s preparation state and the current Host separately before restarting, updating or removing the plugin. For installation and default protection on Windows and macOS, see the [DSH Desktop guide](README.md).

[中文](OPERATIONS-zh.md)

On Windows x64, the Host runs Agent tasks and Main runs the desktop window. An ordinary-user updater handles installation, authorization and upgrades. **Plugins → Installed → FinShield** shows preparation of the selected native version alongside the current Host's protection status. See [DSH Desktop](README.md#install-in-dsh-desktop) for installation and file checks, and [DSH architecture](DESIGN.md) for the process relationships.

DSH and Node requirements: [latest plugin metadata](https://registry.npmjs.org/@finogeeks2026/finshield-dsh/latest).

## What to do at each installation state {#install-and-authorize}

Open DSH once to create its Desktop profile. Install the plugin through DSH's Add Plugin entry or market. Windows needs network access to the matching full FinSAFE stable installer and consent for setup. Normal operation uses DSH's selected Node and the personal-edition DLL supplied by the public Node SDK. PowerShell is not required.

On first activation, the plugin downloads and verifies the installer if the matching native runtime is missing. Activation returns while installation and authorization continue in the background. The updater calls `finsafe desktop authorization` in the selected installation. It uses the same Desktop function as the Widget and Console and promptly returns Ready or Pending. An accepted native task keeps its execution owner until completion. Respond to Windows consent prompts as usual. The plugin adds no authorization button and does not open Console.

| State or action | What happens next |
| --- | --- |
| Installation or authorization in progress | The heading shows the current step and native percentage. Expand it for details. Re-enabling the plugin reconnects to work in progress. |
| Ready, with a switch to protected startup required | When installation, configuration and authorization are ready, choose **Restart DSH** or **Later**. Later dismisses this ready item, including after Host reconnection. |
| Ready before startup | During ordinary startup, DSH wraps once without a restart prompt. Every launch source uses the current Host's native token to check whether it is in AppContainer. |
| Installation failed, authorization was cancelled or a status read failed | The page keeps the original result. A read error leaves the current DSH running. `Keep` lets it continue without adding Main to the updater's Job. Checking the page, polling, applying the plugin again in the same Main or reconnecting the Host does not retry the failure. A later startup consults the native installation state. Historical diagnostic files do not hold up a new installation. |
| Host binding failed | The page shows the binding error. It does not proceed with wrapping, retry automatically or rebuild the updater. Check the Host actually connected. Its token reports protection separately from installation logs. |
| Update in progress or Windows reboot pending | Native components maintain the shared Service and handle required replacements. Work in progress, failed, cancelled or awaiting reboot cannot offer **Restart DSH**. |

```mermaid
flowchart LR
    A[First activation without native runtime] --> B[Run matching native setup]
    B --> C[Shared Desktop authorization]
    C --> D[User confirms Restart DSH]
    D --> E[Updater replaces Main through AppSeam]
```

### Where installation files and diagnostics are stored

| Content | Default location |
| --- | --- |
| Full native runtime | `%ProgramFiles%/FinSAFE/dsh-plugin-versions/<release>/` |
| Candidate and Effective configuration | `%ProgramData%/FinSAFE/dsh-plugin-versions/<release>/config/` |
| Downloads and native setup results | `%LOCALAPPDATA%/FinSAFE/dsh-plugin/downloads/<release>/` |
| Plugin setup diagnostics | `<DSH_HOME>/finsafe-windows/` |
| Ordinary updater and dependencies | `%LOCALAPPDATA%/FinSAFE/dsh-updater/` |
| Original fields saved by AppSeam | `%LOCALAPPDATA%/FinSAFE/AppSeam/dsh-originals/` |

The target release, Windows known folders and actual startup inputs determine the paths, including the DSH home. Use the resolved location for relocated user folders and paths with spaces or Chinese characters. There is no manual native installation or configuration directory setting. Setup records are stored per target directory, so different directories can retain different versions.

The plugin uses its own `finshield.dsh` security domain and preserves personal-edition files, configuration and authorization. Native configuration resolves the Candidate into Effective settings. Prepare handles authorization. The default policy keeps mandatory Windows file protections and base resource settings and selects DSH compatibility rules. Default `host` networking enables no proxy, TLS inspection, PII inspection or outbound-content filter.

## Upgrades, restart and updater exit {#use-and-update}

Update the plugin package through DSH. Its version follows FinSAFE stable releases. A protected Host can send fixed requests to an existing ordinary updater to prepare the selected native version. It cannot start an ordinary updater from the sandbox. The updater reuses DSH's selected Node and stages scripts and dependencies once per plugin version. It does not copy or download another Node or hash every file on activation.

The updater works across plugin versions without rejecting connections by package or protocol version. Only ordinary startup can replace an unavailable updater. It terminates and closes the old named Job, then starts one replacement. A Host binding failure during a session reports the original error.

| Action | Effect on Main, the updater and tasks |
| --- | --- |
| Choose **Restart DSH** | The updater stops old Main and launches the prepared replacement through AppSeam with `finsafe app launch dsh-desktop`. It keeps its Job and switches its exit wait to the new Main. Restart performs no installation or authorization and does not wait for a new Host to bind. Check the current Host token after reopening. |
| Main exits independently | The wait on Main's process handle ends. The updater exits and closes its own Job. Installation stops with it. An already accepted native authorization task continues independently. |
| The updater exits or recovers | DSH runs outside the updater's Job. Wrapped startup does not inherit it. Updater exit or recovery leaves DSH running. FinSAFE does not reload the Host. |
| DSH requires removing the package before reinstalling | Package removal does not end the updater lifetime or invoke native uninstall. Native software and authorization remain. |

Changing the FinSAFE ID is unsupported in this flow. Polling reads status without requesting authorization or wrapping. Read the current Host token on the same status page to check that Host. Download and update readiness appear separately.

## Disable and remove

Use DSH to disable or remove the package. If the updater is available, cleanup restores only Desktop sandbox fields owned by AppSeam. The pnpm storeDir binding remains. Later conflicting edits or an unavailable updater produce an error, and the override may remain. There is no automatic crash recovery.

Wrapped startup disables profile hot reload (HMR). Saving a disabled state keeps it off. Removing an enabled FinShield package enables HMR before DSH performs removal. Plugin and configuration changes saved without HMR take effect after restart. Quit and reopen DSH to change future activation. The running Host stays in AppContainer.

Package removal retains native files, downloads, logs, backups and authorization. To remove the native instance, run its `finsafe-uninstall.exe` or choose its Windows Installed Apps entry. Uninstall removes the selected instance's owned files and setup record. It retains Effective configuration, other user files and DSH accounts and sessions.

Native uninstall uses scoped unprepare to revoke authorization for the FinSAFE ID identified by that directory, configuration and original user. Two directories using the same user and domain ID share authorization. Revoking it affects both. Different IDs stay independent. Uninstall does not clear all IDs under SYSTEM or transfer the Service to another runtime. Personal-edition default configuration and update paths and shortcut names stay the same. See [updates and removal](DESIGN.md#updates-and-removal).

## Choosing a development or acceptance entry {#local-development-and-acceptance}

| What to check | Entry and observable behavior |
| --- | --- |
| Module code | Use `--patch` and an absolute module path or link a local package directory in a test profile. Inspect loading and module behavior. A local market is unnecessary for debugging. |
| Desktop integration | Run the Desktop development entry in a prepared DSH source checkout. Check Main, Host and Renderer in the development application. |
| Built package | Install a prebuilt `.tgz` through the Desktop plugin manager. Check archive contents, activation and removal. |
| Market update | Provide two immutable published versions in an index using the intended distribution source. Check discovery, the Update button and version replacement in Desktop. |

```mermaid
flowchart LR
    A[Select test target] --> B[Source debugging]
    A --> C[Package lifecycle acceptance]
    A --> D[Market update acceptance]
```

### Source debugging

In a prepared DSH source checkout, use a separate test home/profile. To insert a small module, use an overlay with the module's absolute path.

```powershell
pnpm dsh web --patch C:/work/my-plugin/dev.patch.yml
```

Desktop owns the reserved `desktop` profile. Use its plugin manager for package operations. Start Desktop development with the following command.

```powershell
pnpm run dev:desktop
```

It builds Desktop components and uses separate home, project and Electron browser-data directories under `apps/desktop/.desktop-build/development/`. After editing code, rebuild before selecting Reload Page or Restart App and Host. Neither menu builds the code. Do not enable HMR to bypass FinShield's startup requirements. After loading a module in Web or CLI, still check the Desktop Host's AppContainer identity.

### Built-package acceptance

Build the client, policy and parser. Build the public Node SDK's personal-edition DLL separately and package it with the SDK. `npm pack` does not create these files. Run the following from the built package directory.

```powershell
npm pack --ignore-scripts --pack-destination C:/work/artifacts
```

Enter the absolute `.tgz` path under **Plugins → Add plugin → Install a third-party plugin**. Check installation, activation, restart, disablement and removal. Record the installed version and native Host token. Linking a directory cannot expose missing files in a tarball. Installing a second tarball does not exercise the market Update button.

An unpublished plugin needs a matching native installer, valid download metadata and checksum. Record test download sources in the staged artifact and limit their use to the selected test profile. Never silently substitute a public version. The plugin depends on `@finogeeks2026/finsafe-sdk`, which includes the common DLL, pinned Koffi and its Windows x64 native addon. The plugin has no Rust crate, native build command or dedicated DLL and does not require DSH's Koffi. The updater stages the complete SDK and uses the original Node in place. For owned prerelease SDK tests, select the built SDK archive through the fixture's package-manager override. Keep the released dependency declaration.

**Check the plugin introduction.** The product page follows DSH's theme and language. Localized `meta.detail` selects a compact introduction under `detail/`. Discover renders native Markdown and 288×81 assessment GIFs before installation, while enabled and after removal. The active protection page hides the duplicate introduction. Its four safety areas use two columns, a single-line authorization heading and one font in 14px and 18px sizes. Explanatory links open the [Agent Safety Arena](https://safety.finaios.ai/agents/dsh/index.html). The brand illustration opens the [FinShield product site](https://finaios.ai/zh-hans/products/finshield/). Read authorization, restart and protection states on the product page itself. There is no separate verification page.

### Market-update acceptance

The DSH index identifies a version by its Git commit and package subdirectory. Use the same repository and subdirectory for both versions, pin each to its full commit and include built runtime files. Validate the index with DSH's parser. Check actual package and native installer URLs and commits before starting. A local index is only a catalog. Installation files can still come from a remote source. The internal local-market harness does not ship with the public plugin.

Use Desktop's plugin manager to install published version A and check protection on its Host. Update to published version B. Check the package version, actual protection and removal result. Record package and native versions separately. Keep the original package source and metadata for both installed versions. Git transport and native installation each require their own observed results.

## Build, publication and verification

Maintainers with access to the FinSAFE runtime source build and publish the SDK through the product entry before building the DSH plugin. The following commands require that source checkout. The public repository distributes the built artifacts. Policy generation uses `finsafe config resolve`. The policy generation and test environment requires Python and PyYAML.

```powershell
npm --prefix integrations/dsh/windows ci --ignore-scripts --legacy-peer-deps
npm --prefix integrations/dsh/windows run build
npm --prefix integrations/dsh/windows run build:pnpm-parser
./target/release/finsafe.exe config resolve --manifest windows/config/dsh-plugin/manifest.yaml --output integrations/dsh/windows/policy/candidate.yaml
python scripts/prod/build-node-sdk.py
python scripts/dev/verify.py --lane dsh-windows-plugin --lane dsh-windows-updater --dry-run
python scripts/dev/verify.py --lane dsh-windows-plugin --lane dsh-windows-updater
```

The native installer uses the release workflow's configured public mirror (COS or CDN). The plugin reads the selected version's metadata and verifies SHA-256 before setup. If the channel is unavailable, it downloads the same version from GitHub and verifies the checksum. Invalid metadata or checksums stop installation. The plugin package uses a separately managed source.

The published Windows artifacts are in the [public repository](https://github.com/finogeeks/finsafe/tree/main/integrations/dsh/windows). Product releases synchronize built runtime files, configuration, version metadata and required license notices. The root DSH package READMEs are maintained with the implementation upstream and synchronized to public Git and npm for the same release. The legacy Windows README paths contain compatibility links to the root READMEs. Independent website and user guides are maintained in this public repository and preserved during synchronization. The [custom DSH index](https://raw.githubusercontent.com/finogeeks/finsafe/main/integrations/dsh/index.json) pins a public Git commit and package subdirectory for each version and records its originating FinSAFE source commit. Add that URL as a custom plugin index. Index publication and market-listing acceptance are separate steps.

The plugin includes `LICENSE.rtf` and [third-party notices](../THIRD-PARTY-NOTICES.md). Native setup supplies runtime notices. AppSeam bundles the pnpm metadata reader and its notices. Dependencies need no extraction.

> **Limits**
>
> Automated adapter, instance, policy and index checks cover their respective components. Installation, upgrade and removal, cross-account authorization, original-session retention, browser layout and remote Git installation need acceptance in the relevant environment. The old shared-domain prototype and Desktop Channel observations did not exercise the independent-domain package, the Node updater's new IPC or the installed lifecycle. See the [lifecycle checks](https://github.com/finogeeks/finsafe/blob/main/docs/en/reference/dsh-integration-records.md#lifecycle-checks) and [published startup risks](https://github.com/finogeeks/finsafe/blob/main/docs/en/reference/dsh-integration-records.md#startup-risks).
