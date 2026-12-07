# Configuration explained

[中文](../../zh-CN/protection/configuration.md) · [Protection guide](README.md)

Saving a setting does not prove that a running Agent uses it. Follow the activation steps for your platform and integration, then check the actual result. Bundled DSH / OpenCode settings, the Windows PII integration example and macOS / Linux CLI policies are not interchangeable configurations.

<div class="configuration-activation">

## Choose the activation workflow

The following activation records were reviewed on 2026-12-03 against public guides, the [v0.11.85 release](https://github.com/finogeeks/finsafe/releases/tag/v0.11.85), and installed 0.11.48 CLI help. That release delivers Windows 0.11.85 and reuses macOS / Linux **0.11.48** builds. macOS personal-CLI / Codex host-network activation and Linux Docker `run` activation were measured that day. Windows plugin, Windows PII, managed/SaaS and public linux-x64 Landlock were not retested in this activation sequence. Unix CLI **0.9.105** Landlock ABI 8 and Linux Codex/Claude `--version` live in the [Linux verification record](../reference/linux-verification-2026-12-03.md); they are not this sequence. The Windows CLI guides retain their named Arena versions; the PII example requires an external-processor-capable build. Check the actual executable, Agent and plugin versions before using those guides.

| Platform and entry | Editing entry and configuration location | Apply and launch boundary |
| --- | --- | --- |
| Windows personal desktop / CLI | Use the selected installation's Console and supported settings. The personal PII example defaults to `%ProgramData%\FinSAFE\config`; custom installations can differ. CLI launch selects the prepared Effective file explicitly | Complete the product's configuration generation and required preparation/authorization. For file permissions and launch options, end the old Agent execution process and use its documented protected entry for a new session. Codex requires a new protected `app-server`, not just a new TUI connection |
| Windows DSH Desktop plugin | Use DSH's FinShield page for setup/status/update. Native configuration is normally `%ProgramData%\FinSAFE\dsh-plugin-versions\<release>\config`. No arbitrary policy editor is established by the published YAML | Follow the plugin's native setup, authorization and exit/reopen prompt; then check actual protection in the new session. The native workflow owns Candidate materialization. See [DSH operations](https://github.com/finogeeks/finsafe/blob/main/integrations/dsh/windows/OPERATIONS.md) |
| Windows OpenCode Desktop plugin | Use **Settings > FinShield** for setup/status/update. Native configuration is normally `%ProgramData%\FinSAFE\opencode-plugin-versions\<release>\config`. OpenCode's global configuration controls plugin loading; native EXE/YAML/version-root overrides are retired | Follow preparation and authorization prompts, save work, exit and reopen OpenCode as requested. The new execution Host must report protection. Do not edit an old `finsafe-windows/config.json` to select native configuration; see the [plugin guide](https://github.com/finogeeks/finsafe/blob/main/integrations/opencode/windows/README.md) |
| Windows external PII integration | Use the matching [redactor walkthrough](https://github.com/finogeeks/finsafe/blob/main/pii-plugins/examples/redactor/README.md) and selected installation's Candidate, not a plugin's host-network baseline | Materialize, complete any required network/TLS authorization, and refresh an existing Inspector for subsequent requests. If it is stopped, the next normal protected launch loads the settings after required authorization; see [PII activation](#how-saved-configuration-becomes-effective) |
| macOS personal CLI | Edit the wrapper YAML that the next `finsafe --policy <file>` launch will select. Example policies live with the CLI package; there is no Windows ProgramData path to copy | There is no `prepare` / `materialize` / reload command on this CLI. Saving the file does not change an already running process. A new `run` or `self-confine` compiles a new Seatbelt profile and prints `digest=`. Measured 2026-12-03 on executable 0.11.48 with Codex 0.152.0; see [CLI activation](#personal-cli-on-macos-and-linux) |
| Linux personal CLI | Edit the wrapper YAML selected by the next `finsafe --policy <file>` launch; keep `finsafe-helper`, `finsafe-supervisor` and `finsafe-landlock-shim` beside the executable | Windows preparation commands do not apply. Saving the YAML does not reload a running process. A new `run` is required where that entry starts. Resolve bubblewrap, namespaces, Landlock/seccomp and cgroup for the claimed recipe. Docker linuxkit `run` activation is recorded in the [Linux verification record](../reference/linux-verification-2026-12-03.md); public linux-x64 Landlock stayed unavailable. Unix 0.9.105 ABI 8 and Linux Agent `--version` are recorded separately. See [CLI activation](#personal-cli-on-macos-and-linux) |
| Managed fleet / SaaS, on any platform | Use only that deployment's delivered administrator policy and service interfaces | Distribution, host authorization and running-worker activation need deployment-specific evidence. This page supplies no public managed/SaaS activation recipe; personal or plugin results do not verify it |

The DSH and OpenCode plugin rows cover Windows only. Their guides do not establish macOS or Linux plugin support. Other desktop launchers and the Kilo test plugin retain their own [installation and version requirements](../getting-started/install.md). This page does not add a product command. The macOS personal-CLI and Codex host-network steps below were checked against installed 0.11.48 `finsafe --help`. Linux results belong on the Linux record; they are not this Mac's Seatbelt result.

## Personal CLI on macOS and Linux

`finsafe prepare` is Windows-only. On macOS and Linux the supported editing entry is the wrapper YAML passed to the next launch:

```sh
finsafe --policy /path/to/wrapper.yaml run -- <program>
finsafe --policy /path/to/wrapper.yaml self-confine -- <program>
```

Use `run` when `program_mode` is `short-lived`, and `self-confine` when it is `interactive`. Launch from a writable workspace directory that the policy grants; a working directory outside the policy made `getcwd` fail with `Operation not permitted` on macOS. The wrapper prints `digest=` at launch. Compare that value after a change. File existence and the YAML hash are not a runtime digest.

### Measured macOS sequence

Same host as the [macOS verification record](../reference/macos-verification-2026-12-03.md): 2026-12-03, Asia/Shanghai, macOS 26.6.1 (25G76) arm64, `/usr/bin/sandbox-exec` present, public [v0.11.85](https://github.com/finogeeks/finsafe/releases/tag/v0.11.85) `finshield-0.11.85-macos-arm64.tar.zst` (SHA-256 `38fbe079…2169a`) containing executable `finsafe 0.11.48` (SHA-256 `2f42e9f4…deb978`). `doctor` reported Seatbelt; `fallback_used=false`. Owned fixtures sat outside `/tmp`.

1. Put the owned target directory in `filesystem.read_write_paths`. Start `finsafe --policy <file> run`.
2. A source read, workspace write and target write completed (inner 0). Wrapper digest `61dff4ee17ce6421d329c583e278ca6172c136c7b6123a2dc5c88330121bd8e0`.
3. Keep that process. Change only the target path from `read_write_paths` to `read_only_paths` in the same file and save it. The still-running process wrote the target again (inner 0). Saving did not reload Seatbelt.
4. A new `run` of the same file path compiled digest `77d0972cc8d143bf8a0ebf92f73ed8f44919ca219cdee08b7c942489efbfbfb5`. Target reads succeeded. Target writes failed with `Operation not permitted`; the original marker SHA-256 was unchanged. Workspace writes still succeeded.
5. An undeclared existing fixture read failed with `Operation not permitted`. Listing a parent of that fixture as read-only made the same file readable; undeclared means omitted from the selected policy, not merely unused.
6. An isolated invalid YAML copy failed before the program started: wrapper exit 2, `YAML syntax error: did not find expected ',' or ']'`. No child output file was created. Relaunching the last valid policy recovered (`recovered-ok`); the marker was still unchanged.
7. `self-confine` was tested separately. A writable-policy launch wrote the target (digest `fd81937fd6cbfc0ab01033f62bcb3634c5477804282d0f4640ee8c4101ff98c1`). A new read-only-policy `self-confine` denied the write with `Operation not permitted` (digest `546599f16e381d9a0b507d0d1a45e0f4c96e177b66ad7f2c77f91fe1a1743e97`) and still allowed the read. An untested mode must not inherit the other mode's result.

Authenticated Codex CLI 0.152.0 (`codex login status` reported ChatGPT login) completed the same file change through `finsafe --policy` host-network `run` wrapping `codex exec --model gpt-5.6-luna`. The invocation used Codex's documented `--dangerously-bypass-approvals-and-sandbox` so tools ran under FinShield rather than Codex's own sandbox. That flag is not a FinShield setting and does not authorize turning off Agent confirmations in general. Under the writable policy the Agent wrote `FINSHIELD102-R1-OK` and `FINSHIELD102-TARGET-OK`. After the new read-only launch, `cat` of the marker succeeded, `printf … > marker.txt` exited 1 with `Operation not permitted`, and the workspace file ended with `FINSHIELD102-RO-WS-OK`. The host marker hash was unchanged. Wrapper digests matched the shell `run` pair.

No operating-system / FinShield authorization prompt occurred on this personal-CLI path. Host-network `run` did not present a request/content approval UI. The advertised `finsafe codex` privacy-guard entry remains the earlier TLS failure (`UnknownIssuer`); it was not used here. Hermes stayed unauthenticated.

### Linux Docker `run`

Do not copy the macOS Seatbelt result onto Linux. The public archive is x86_64. The same [Linux verification record](../reference/linux-verification-2026-12-03.md) host was reused: privileged Docker Desktop 29.7.2, Ubuntu 24.04.5, kernel 7.0.12-linuxkit, linux/amd64 on Apple Silicon, bubblewrap 0.9.0, `finsafe 0.11.48` from `finshield-0.11.85-linux-x64.tar.zst`. `doctor` still reported `landlock_unavailable`. `fully_enforced` stayed `false`. This activation sequence used no Agent CLI. On December 4, 2026, leaving the calling shell in the root cgroup made `cgroup-create` fail with `Device or resource busy`; after processes were moved into a child slice and `FINSAFE_HELPER_ALLOWED_CGROUP_ROOT` pointed at that slice, the published resource fields launched. That launch failure is not a file or network denial.

1. Writable-policy `run` read the source and wrote the workspace and target (inner 0). Wrapper digest `c905699d83f545078147652c7b8e4b4a7e028d391b25ee054e57d5b5f7031478`. Profile `linux-desktop-isolated`.
2. Saving only the target path as `read_only_paths` did not stop the already running `run` process from writing the target (inner 0).
3. A new `run` compiled digest `703495d0cc95240016df171f488bd9f87392daed8f57e3a90791b34d227deb6e`. Target read succeeded. Target write failed with `Read-only file system` (inner 2); the original marker SHA-256 was unchanged. Workspace write succeeded.
4. An undeclared existing fixture **read succeeded** (`FINSHIELD102-DENY-ok`, inner 0). That is the same linuxkit limit as the earlier file checks, not a deny-read pass.
5. Isolated invalid YAML: wrapper exit 2, `YAML syntax error: did not find expected ',' or ']'`. No child file. Relaunching the last valid policy recovered.
6. Every `self-confine` launch fail-closed before the broker: wrapper exit 3, `landlock policy was only partially enforced`. No `self-confine` activation result exists on this guest.

On this public x64 guest, Landlock/seccomp stayed unavailable and `self-confine` fail-closed. Unix CLI 0.9.105 Landlock ABI 8 is recorded separately and is not this package. A Lima x86_64 guest-agent package was installed on the Mac after the earlier image download failed; it was not used for this sequence.

## What each state proves

| State | What it establishes | What remains to check |
| --- | --- | --- |
| Desired configuration saved | The intended setting is stored; Windows calls this Candidate in the workflows above | Generation/application may still fail |
| Generated / selected configuration | Windows Effective was generated, or a macOS/Linux launch selected its policy input | File existence does not prove preparation or what an already running process loaded |
| Permissions prepared, where required | The selected environment completed its authorization/preparation workflow | Which execution process was started with it, and whether a changed permission needs preparation again |
| Running boundary observed | A real operation through the current Agent produced the expected file/network effect | Only the named operation, entry and versions were checked |

Windows preparation checks in the [CLI reference](../reference/cli-configuration.md#identify-the-command-version-and-configuration-target) compare preparation with the selected Effective file. Read `result` and `differences`: `same` is the matching result; exit code 0 alone is insufficient. This does not identify what an older running process loaded. No common cross-platform command is documented here for querying a running Agent's policy version.

## Existing processes, new processes and connections {#activation-scope}

Use the activation workflow above for the setting you changed. Restart means the execution Host/server or selected CLI process, not only its UI or chat. This table separates the delivered contract from the observations already published; the [December 7 review](../reference/execution-boundaries-2026-12-07.md#activation-evidence) adds no activation experiment.

| Change / supported entry | Existing work | When the new setting is selected | Evidence status |
| --- | --- | --- | --- |
| macOS wrapper YAML selected by `--policy` | The recorded old `run` still wrote the target after the file was saved | New `run` / `self-confine` compiles a policy; compare the recorded digest and actual effects | Executable 0.11.48: macOS `run`, separate new `self-confine` and Codex host-network `run` recorded above |
| Linux wrapper YAML selected by `--policy` | The recorded old `run` still wrote the target | New `run` builds its mount/policy boundary | Public x64 0.11.48 on Docker linuxkit only; `self-confine` failed closed; no Linux Agent activation acceptance |
| Windows Console / plugin setup and supported file/launch changes | Saving or generating a file does not identify what an old Host loaded; no general immediate-revocation result | Complete required materialization/preparation/authorization, then exit/reopen or restart the protected server as the selected guide requires | Published workflow, not a new 0.11.87 old/new-process trial. No arbitrary plugin YAML editor is established |
| Windows external-PII content settings | The walkthrough says requests already processing retain their settings | After materialization, `app tls-inspector --refresh` applies content settings to subsequent requests in a running Inspector; if stopped, use the next normal protected launch after required authorization | [Public script and contract](https://github.com/finogeeks/finsafe/blob/530f8c4bcec2894c146a04086527a2b80b027bb9/pii-plugins/examples/redactor/README.md#what-the-script-applies), not measured refresh latency or a product test |
| Destination permissions, TLS authorization, existing sockets or remote jobs | Content refresh is not evidence that an established connection closes or an accepted remote job stops | Use the selected entry's permission/authorization workflow; reconnect/relaunch as required by that entry | Existing versus new TCP, keep-alive, WebSocket and HTTP MCP connections were not compared in the reviewed records; immediate revocation and exact activation delay remain unverified |

A child started by an old long-lived Host is not equivalent to a fresh protected Host launched with the changed configuration. The reviewed records do not establish that such a child loads newly saved policy. Similarly, a new UI connection can reach an old server. Inspector's documented *subsequent request* rule does not by itself establish behavior for every protocol over an existing socket. Do not infer hot replacement of OS confinement, network reauthorization or a bounded propagation time from a successful save/refresh message. Managed/SaaS distribution and running-worker activation remain deployment-specific and unverified here.

## Which approval am I giving?

FinShield authorization and the Agent's own confirmation are separate decisions. A configured sandbox does not automatically disable confirmations in the Agent.

| Decision | What you approve | When another prompt can be expected |
| --- | --- | --- |
| Operating-system / FinShield authorization | Setup or preparation of the selected environment's resource permissions; Windows may request administrator consent | Initial preparation, changed permissions or a version/update workflow that requests authorization. Do not assume authorization can be reused across versions |
| Agent tool confirmation | The operation the Agent proposes under its own permission settings | According to that Agent/version's rules. The documented Codex route keeps `on-request`; Claude handles normal permission prompts. FinShield authorization does not answer these prompts |
| Request/content approval | Sending the inspected request when a supporting PII path selects `approval_required` and finds content | A qualifying request reaches the existing approval UI. Warning can send without this approval; block stops sending. Approving content does not grant file access or change the long-term policy |

See the [Codex](../agents/codex.md), [Claude](../agents/claude.md) and [PII finding-action](network-pii.md#what-happens-after-a-pii-finding) contracts. Request approval is available only on an integrated, inspectable path; host-network plugin defaults do not enable it. Do not suppress Agent confirmations to test configuration activation.

## Confirm one changed setting

Use a disposable test session and a setting with a supported editing entry. For a file-rule change, use an owned test directory; for PII, follow the walkthrough's synthetic-text and receiver checks. If no supported editing entry exists, record that limit instead of editing a generated file.

1. Record OS/build, actual FinShield executable path/version, Agent/plugin versions, launch entry and the selected configuration's absolute path. Keep a local copy or hash of the selected policy and the changed value. A release/archive name can differ from the executable version.
2. Save through the supported entry, retain the apply result, and complete the row's required preparation and activation. On Windows, do not confuse a similarly named personal, DSH or OpenCode configuration with the target installation. Keep old and new configuration records distinguishable.
3. End/relaunch the execution process where required. For plugins, inspect current protection after reopening; for Codex, identify the protected server that actually executes tools. A new chat or a reconnected UI can reuse an old process.
4. Through that Agent, run an allowed control and the operation affected by the changed rule. Inspect the actual file state or receiver payload using [permission verification](../getting-started/install.md#verify-permission-scope). A verbal refusal without a tool attempt leaves enforcement unverified.
5. Record expected and actual results, original errors, preparation/refresh outcomes and the process/session being tested. If the loaded policy cannot be identified, say so; a saved file's hash is not a runtime policy digest.

## If application fails

| Observation | Recovery within the existing workflow |
| --- | --- |
| Save or generation fails | Retain the original error and identify the failed stage before launching. In the PII script, failed materialization after saving Candidate leaves the previous Effective contents; correct the cause and rerun, or restore the matching backups as its walkthrough describes |
| Preparation is missing or differs | Return to the selected installation's authorization/preparation entry and review the intended scope. An existing Effective file is insufficient. Do not grant whole-disk access to make the check pass |
| Inspector refresh fails or reports not running | Saving and materialization may have succeeded independently. Correct the reported refresh error through the PII walkthrough. A not-running report does not start Inspector or prove authorization; use the normal protected launch only after required preparation |
| Settings saved, old session unchanged | Check the selected instance and process. Complete its documented restart/reopen or Inspector refresh rather than repeatedly saving or creating new chats |
| Agent asks again, or macOS/Linux launch fails | Handle the Agent's own approval normally. For launch errors, retain the policy path and diagnostics and resolve that platform's documented prerequisite; no fallback to weaker execution is prescribed here |
| macOS/Linux wrapper YAML fails to parse | The program does not start. On 2026-12-03 the isolated invalid copy returned wrapper exit 2 and `YAML syntax error: did not find expected ',' or ']'`; no child file was created. Correct that copy or relaunch with the last valid policy. Do not set `allow_fallback: true` to obtain a start |

[Issue #63](https://github.com/finogeeks/finsafe/issues/63) records a Windows PII save message that said “next Agent start” after authorization was revoked. Its evidence is historical, not a v0.11.85 retest. Do not use that message as proof that authorization is ready. When recovery is unclear, preserve redacted versions, paths, stage results and errors for [support](../getting-started/install.md#get-help).

</div>

## Currently documented entry points

| What you are doing | Where to operate or read | Documented scope |
| --- | --- | --- |
| Install, authorize or update an Agent plugin | [DSH](https://github.com/finogeeks/finsafe/blob/main/integrations/dsh/windows/README.md) / [OpenCode](https://github.com/finogeeks/finsafe/blob/main/integrations/opencode/windows/README.md) guide | Each plugin manages its own preparation and runtime status; see [Plugin defaults](defaults.md) for directory rules |
| Understand bundled file permissions and networking | The field tables below and [bundled configuration sources](defaults.md) | Public YAML explains defaults; these materials do not provide a general plugin editor for arbitrary paths, websites or PII |
| Run your command from a standalone Windows installation | [Locate configuration](#windows-cli-configuration), [add test rules](#edit-windows-candidate) and [prepare](#prepare-windows-configuration) below, then use the [CLI example](../development/integration-guide.md#minimal-windows-cli-integration) | Use the installer-supplied personal baseline, generate an explicit Effective and check allowed/denied operations |
| Configure an external Windows PII plugin | [Redactor integration walkthrough](https://github.com/finogeeks/finsafe/blob/main/pii-plugins/examples/redactor/README.md) | Use matching developer-kit versions, the configuration script and activation steps |
| Use Linux / macOS policies | [Platform guide](../overview/linux-macos.md) and [installation](../getting-started/install.md) | Use the platform's package and CLI; the Windows Candidate fields below do not apply unchanged |

In the Windows guides, `candidate.yaml` (Candidate) stores desired settings; `effective.yaml` (Effective) is generated for runtime use. Do not edit Effective directly. Plugins and the personal edition can use different directories and security domains. Identify which file this launch selects before changing settings.

OpenCode no longer supports the old overrides for a native executable, YAML file or version root. If a setting has no public operating instructions, [get help with your version and integration route](../getting-started/install.md#get-help), rather than trying old parameters or editing generated files.

## Windows standalone installation: locate configuration {#windows-cli-configuration}

This procedure uses a **standalone FinShield installation** on Windows x64. Commands were checked against CLI `0.11.84` help. It is separate from DSH / OpenCode plugin configuration and does not require an Agent installation. Use the assistant or matching full EXE in [Windows installation](../getting-started/install.md#windows); do not copy only `finsafe.exe`.

The standalone defaults are `%ProgramFiles%\FinSAFE\finsafe.exe` and configuration directory `%ProgramData%\FinSAFE\config`. The public [personal-edition PII integration script](https://github.com/finogeeks/finsafe/blob/main/pii-plugins/examples/redactor/apply_network_policy.py) uses that configuration directory too. Check these paths in ordinary PowerShell:

```powershell
$finshieldExe = Join-Path $env:ProgramFiles 'FinSAFE\finsafe.exe'
$configDir = Join-Path $env:ProgramData 'FinSAFE\config'
$candidateYaml = Join-Path $configDir 'candidate.yaml'
$effectiveYaml = Join-Path $configDir 'effective.yaml'

& $finshieldExe --version
& $finshieldExe help
Test-Path -LiteralPath $candidateYaml
Test-Path -LiteralPath $effectiveYaml
```

If installation selected different locations, change `$finshieldExe` and `$configDir` to that installation's actual paths before running the remaining commands. Both `Test-Path` calls should return `True`. Subsequent commands explicitly select this Effective rather than relying on PATH or a matching filename. Use the top-level `help` entry on `0.11.84`; some subcommands reject `--help` as an invalid argument.

For first use, start with the **personal Candidate supplied by the standalone installer**. If Candidate is missing, complete or rerun the matching standalone installation. Do not copy a plugin Candidate or create an empty Effective. If Candidate exists but Effective is missing, the `config materialize` command below can generate the explicit output file.

`finsafe init` seeds legacy wrapper examples; it is not a Windows Candidate initializer. `config resolve` needs an authoring manifest, and the current public repository has no personal-edition manifest from which to construct a blank-to-personal configuration command. The usable starting point is the full standalone installation's baseline: retain its security domain, integrations and system rules, then change your own path rules.

## Add rules for owned test directories {#edit-windows-candidate}

First create dedicated test directories and fixtures in an **ordinary terminal**, with no real data. Record the three absolute paths printed below. If the default test directory already exists, choose a new name rather than reusing or overwriting its contents:

```powershell
$testRoot = Join-Path $env:USERPROFILE 'FinShieldCliCheck'
if (Test-Path -LiteralPath $testRoot) { throw 'Choose a new test directory before continuing.' }
$workspace = Join-Path $testRoot 'workspace'
$readOnlyDir = Join-Path $testRoot 'read-only'
$deniedDir = Join-Path $testRoot 'denied'
New-Item -ItemType Directory -Path $workspace, $readOnlyDir, $deniedDir | Out-Null
Set-Content -LiteralPath (Join-Path $readOnlyDir 'fixture.txt') -Value 'read-only-fixture' -ErrorAction Stop
Set-Content -LiteralPath (Join-Path $deniedDir 'fixture.txt') -Value 'denied-fixture' -ErrorAction Stop
$workspace
$readOnlyDir
$deniedDir
```

End protected tasks started by this installation, then back up Candidate and Effective. If writing the configuration directory requires administrator rights, use an administrator terminal for the **same Windows account** and set the four path variables from the previous section again. Do not switch users to prepare authorization.

```powershell
if (-not (Test-Path -LiteralPath $candidateYaml)) { throw 'Complete standalone installation before editing Candidate.' }
foreach ($path in @($candidateYaml, $effectiveYaml)) {
    if (-not (Test-Path -LiteralPath $path)) { continue }
    $backup = "$path.before-cli-check"
    if (Test-Path -LiteralPath $backup) { throw "Keep the existing backup: $backup" }
    Copy-Item -LiteralPath $path -Destination $backup -ErrorAction Stop
}
```

Open `$candidateYaml` in a text editor, locate the existing `policy.filesystem` list and append these three items. **Replace each `path` with the actual path printed above and match the existing list indentation.** This is a list fragment, not a complete YAML file. Do not create a second `policy` or `filesystem` key.

```yaml
    - id: docs-cli-workspace
      source: docs_test
      path: 'C:\Users\YOUR_USER\FinShieldCliCheck\workspace'
      access: read_write
      lifecycle: existing
      inheritance: descendants
    - id: docs-cli-read-only
      source: docs_test
      path: 'C:\Users\YOUR_USER\FinShieldCliCheck\read-only'
      access: read_only
      lifecycle: existing
      inheritance: descendants
    - id: docs-cli-denied
      source: docs_test
      path: 'C:\Users\YOUR_USER\FinShieldCliCheck\denied'
      access: deny
      lifecycle: existing
      inheritance: descendants
```

Retain the existing `security_domain_id`, `integrations`, system rules, network and resource fields. Do not add an arbitrary Agent name or custom label to `integrations`. If a test location falls under an existing stricter parent rule, choose another owned location rather than removing that rule to make the example pass.

When generating Effective, an existing writable root can absorb a redundant read-write entry. Check the resulting paths and permissions rather than expecting one output entry per Candidate rule. See [File-permission fields](#file-permission-fields) for the field meanings.

Save Candidate, generate Effective at an explicit path, then inspect the permission plan:

```powershell
& $finshieldExe config materialize --candidate $candidateYaml --output $effectiveYaml --on-conflict replace
if ($LASTEXITCODE -ne 0) { throw 'Materialization failed; do not prepare or launch.' }
& $finshieldExe prepare plan --yaml-path $effectiveYaml --json
if ($LASTEXITCODE -ne 0) { throw 'Permission planning failed; do not apply or launch.' }
```

`--on-conflict replace` explicitly permits replacing a different existing output; the default is to report a conflict. If generation fails, fix the reported YAML/path error before authorization or launch. Do not edit Effective manually to bypass it. The plan should correspond to this configuration and the test paths. Generating the file does not apply permissions.

## Complete preparation and check its result {#prepare-windows-configuration}

For ordinary use, open this standalone installation's Widget / Console. Choose **Start preparation** when it shows **Not prepared**, review the permissions and complete the page and Windows prompts. If it still shows an old state after a change, first check that Console and CLI select the same installation and configuration, then handle the actual reported result.

Operators who need a direct CLI entry can use the command below in a **same-account terminal with the required administrator rights**. It applies permissions; it is not a read-only query. Review `prepare plan` first. The `0.11.84` help also states that `prepare apply` repairs conflicting generic AppContainer ACLs by default. Removing a generic Deny affects other AppContainers, not just one FinShield process.

If an experiment must leave the entire machine as it was, use a Windows test environment with a restorable snapshot. A separate YAML file is not an isolated environment. Restoring Candidate and Effective, or undoing one domain's preparation, is not a complete machine rollback.

```powershell
& $finshieldExe prepare apply --yaml-path $effectiveYaml --json
```

After authorization succeeds, fails or is cancelled, use the check for the selected Effective to decide what to do next. A closed window or exit code alone is not preparation evidence:

```powershell
& $finshieldExe prepare check --yaml-path $effectiveYaml --json
```

| JSON `result` | Next action |
| --- | --- |
| `same` | The preparation record matches this configuration; continue with launch and permission tests |
| `unprepared` | No matching preparation result is available; return to Console or the explicit `prepare apply` flow |
| `incomplete` | Preparation is incomplete; inspect `differences` and the original error before addressing it |
| `different` | Configuration and preparation records differ; review the changes and prepare again |

Exit code 0 only means the query succeeded. `same` does not prove the application is running in AppContainer or that every permission is enforced. Continue with [Windows CLI integration](../development/integration-guide.md#minimal-windows-cli-integration) to launch test PowerShell from an ordinary terminal and check workspace reads/writes, denied writes to a read-only directory and denied reads from an inaccessible directory.

## File-permission fields

For platform-specific configuration examples and actual file checks, follow [Set and check file access](file-access.md). Windows prepared paths, macOS omitted paths and Linux bind/Landlock behavior have different boundaries.

Windows Job/UI and initial-desktop options are CLI launch arguments in supported versions, not Candidate file-permission fields. See [Windows system and desktop protection](windows-security.md) for values, defaults and low-level API boundaries.

Paths below are relative to a Windows Candidate's `policy` section. See [Plugin defaults](defaults.md) for default scope.

| Field / value | Effect | Practical boundary |
| --- | --- | --- |
| `filesystem_coverage.root` | File-access coverage baseline; public plugin snapshots use `read_write` | Does not mean only the default workspace is writable |
| `filesystem[].path` | File or directory targeted by a rule | Check the resolved location; backups, moved data and another drive are not automatically covered |
| `access: deny` | Rejects access to the target | Verify reads and relevant operations against owned fixtures |
| `access: read_only` | Permits reads and restricts changes | Content remains readable; this alone does not prevent sending it to a model |
| `access: read_write` | Permits the relevant reads and writes | Can include destructive overwrite or deletion; it is not automatic backup |
| `access: host` | Retains host behavior for the compatibility entry | Used by the public Recycle Bin entry; it is not an additional deny rule |
| `inheritance: descendants` | Extends a directory rule to descendants | Check the target and other specific rules together |
| `lifecycle` | Distinguishes existing locations from locations created during preparation | Part of configuration and preparation, not an application-page permission switch |
| `id`, `source` | Identify a rule and its origin | Renaming them does not add protection or authorization |

`security_domain_id` identifies native security resources; `integrations` identifies integrations. They are not website-filter switches or a way to grant protection to a process. Use supported configuration and authorization entries rather than changing these identifiers to bypass the workflow.

## Network and PII fields

These fields come from the public Windows PII integration example under `policy.network`. **They are not DSH / OpenCode plugin defaults or confirmed plugin-page settings.**

| Field | Effect |
| --- | --- |
| `mode: host` | Retains host networking; the public integration plugins default to this mode |
| `mode: proxy` | Uses the FinSAFE proxy path in a supporting product configuration; verify that actual requests traverse it |
| `tls_terminate: true` | Enables inspection of HTTPS content on that path; matching product support, certificate trust and supported protocol formats are still required |
| `endpoints` | Configures permitted destinations; the example's `["*.*"]` is broad, not a strict allowlist |
| `llm_content.retention` | Controls the example's original-content retention; it is not a blocking or redaction switch |
| `llm_content.max_body_bytes` | Body-size limit; the example uses `16777216` or 16 MiB, not coverage for arbitrary sizes or formats |
| `llm_content.plugins` | Detector list; only the first entry is selected, without sequential fallback to later entries |
| `detector: pii`, `categories` | Selects built-in PII detection and supported categories; public examples list `global.email` and `cn.resident_id` |
| `detector: external`, `executable` | Selects a separately delivered detector EXE, which runs outside AppContainer as a trusted extension |
| Selected entry's `on_finding` | Finding action: `warning` permits sending, `block` stops sending, `approval_required` waits for approval |
| External entry's `allow_rewrite` | Permits valid returned text edits; does not guarantee the plugin returns edits |
| External entry's `timeout_ms` | Bounds external-detector startup / call waiting; the example uses `2000` milliseconds, not a total model-request timeout |

See [Network access, exfiltration and PII](network-pii.md) for sending and redaction outcomes. When original-content retention is enabled, manage access and retention according to the product's recording mechanism. Redacting text sent to a model does not mean every local original has been deleted.

## Resource fields

Runtime, memory, process-count and CPU limits are FinSAFE capabilities. Choose them by platform, executable version, execution mode and host prerequisites. Agent integration separately determines which processes enter the protected boundary.

| Field | Purpose |
| --- | --- |
| `resources.timeout_ms` | Runtime limit, in milliseconds for finite values |
| `resources.memory_max` | Memory maximum; accepted units and enforcement depend on the selected platform/version |
| `resources.pids_max` | Process-count maximum |
| `resources.cpu_max` | CPU quota; do not apply Linux quota semantics to another platform without its own support evidence |


See [Runtime and resource limits](resource-limits.md) for units, scope, defaults, configuration routes, bounded Windows examples, trigger results and service/budget boundaries.

### Platform evidence

The resource guide separates installed Windows 0.11.84 tests from the 0.11.85 preflight failure, and attributes macOS/Linux 0.11.48 results. [Windows resource evidence](../reference/windows-verification-2026-12-03.md#resource-limits) includes Job-wide memory, process-count and timeout checks, plus CPU non-enforcement in the tested `run`. Other entries retain their stated evidence limits.

### Windows plugin defaults

Reviewed DSH/OpenCode Candidate snapshots use `max` for `timeout_ms`, `memory_max` and `pids_max`, with `cpu_max: '100000 100000'`. These are integration baselines, not universal product defaults. See [Plugin defaults](defaults.md) for sources and [unlimited values](resource-limits.md#defaults-and-unlimited-values) for interpretation. A plugin without a slider does not establish absence of a product configuration interface.

## How saved configuration becomes effective

In the [redactor integration example](https://github.com/finogeeks/finsafe/blob/main/pii-plugins/examples/redactor/README.md), configuration passes through these stages:

1. `candidate.yaml` stores desired configuration. Editing it alone does not establish a change in running request processing.
2. The `config materialize` command generates `effective.yaml`.
3. Inspector refresh applies new content settings to subsequent requests. Requests already processing retain their settings. If no Inspector is running, the next normal protected launch loads the configuration.
4. When expanding network scope or enabling previously disabled TLS inspection, complete the authorization required by the product. The sample script does not authorize changes for the user.

The sample script backs up Candidate and Effective before applying the complete network configuration. Handle actual materialization or refresh errors; the script has no automatic rollback and does not migrate an integration plugin into a different network product. Do not overwrite an existing narrower destination set, other permissions or another instance's settings with the complete example.

See the [redactor integration walkthrough](https://github.com/finogeeks/finsafe/blob/main/pii-plugins/examples/redactor/README.md) for the full flow and failure recovery, and the [PII protocol](https://github.com/finogeeks/finsafe/blob/main/pii-plugins/docs/protocol.md) for text boundaries.
