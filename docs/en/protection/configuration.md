# Configuration explained

[中文](../../zh-CN/protection/configuration.md) · [Protection guide](README.md)

Saving a setting does not prove that a running Agent uses it. Follow the activation steps for your platform and integration, then check the actual result. Bundled DSH / OpenCode settings, the Windows PII integration example and macOS / Linux CLI policies are not interchangeable configurations.

<div class="configuration-activation">

## Choose the activation workflow

Reviewed on 2026-12-03 against public guides and the [v0.11.85 release](https://github.com/finogeeks/finsafe/releases/tag/v0.11.85). That release delivers Windows 0.11.85 and reuses macOS / Linux **0.11.48** builds. This review adds no installed-product acceptance. The Windows CLI guides retain their named Arena versions; the PII example requires an external-processor-capable build. Check the actual executable, Agent and plugin versions before using those guides.

| Platform and entry | Editing entry and configuration location | Apply and launch boundary |
| --- | --- | --- |
| Windows personal desktop / CLI | Use the selected installation's Console and supported settings. The personal PII example defaults to `%ProgramData%\FinSAFE\config`; custom installations can differ. CLI launch selects the prepared Effective file explicitly | Complete the product's configuration generation and required preparation/authorization. For file permissions and launch options, end the old Agent execution process and use its documented protected entry for a new session. Codex requires a new protected `app-server`, not just a new TUI connection |
| Windows DSH Desktop plugin | Use DSH's FinShield page for setup/status/update. Native configuration is normally `%ProgramData%\FinSAFE\dsh-plugin-versions\<release>\config`. No arbitrary policy editor is established by the published YAML | Follow the plugin's native setup, authorization and exit/reopen prompt; then check actual protection in the new session. The native workflow owns Candidate materialization. See [DSH operations](https://github.com/finogeeks/finsafe/blob/main/integrations/dsh/windows/OPERATIONS.md) |
| Windows OpenCode Desktop plugin | Use **Settings > FinShield** for setup/status/update. Native configuration is normally `%ProgramData%\FinSAFE\opencode-plugin-versions\<release>\config`. OpenCode's global configuration controls plugin loading; native EXE/YAML/version-root overrides are retired | Follow preparation and authorization prompts, save work, exit and reopen OpenCode as requested. The new execution Host must report protection. Do not edit an old `finsafe-windows/config.json` to select native configuration; see the [plugin guide](https://github.com/finogeeks/finsafe/blob/main/integrations/opencode/windows/README.md) |
| Windows external PII integration | Use the matching [redactor walkthrough](https://github.com/finogeeks/finsafe/blob/main/pii-plugins/examples/redactor/README.md) and selected installation's Candidate, not a plugin's host-network baseline | Materialize, complete any required network/TLS authorization, and refresh an existing Inspector for subsequent requests. If it is stopped, the next normal protected launch loads the settings after required authorization; see [PII activation](#how-saved-configuration-becomes-effective) |
| macOS personal CLI | Use the policy file selected by the matching CLI launch and its platform-specific examples. There is no Windows ProgramData configuration path to copy | Select the changed policy for a new protected launch; do not assume a running Agent reloads it. Check the documented Seatbelt / `sandbox-exec` prerequisites. Per-Agent configuration-change acceptance remains unverified; [compatibility](../agents/compatibility.md) scopes the recorded personal-CLI measurements |
| Linux personal CLI | Use the policy file selected by the matching CLI launch and Linux examples; keep the matching helper programs | Select the changed policy for a new protected launch. Resolve the documented host requirements for bubblewrap, namespaces, Landlock/seccomp and cgroup where applicable. Windows preparation commands do not apply. Native-Linux Agent configuration-change acceptance remains unverified; Docker component results have a narrower scope |
| Managed fleet / SaaS, on any platform | Use only that deployment's delivered administrator policy and service interfaces | Distribution, host authorization and running-worker activation need deployment-specific evidence. This page supplies no public managed/SaaS activation recipe; personal or plugin results do not verify it |

The DSH and OpenCode plugin rows cover Windows only. Their guides do not establish macOS or Linux plugin support. Other desktop launchers and the Kilo test plugin retain their own [installation and version requirements](../getting-started/install.md). This page adds no new executable command or verified Agent recipe for macOS or Linux.

## What each state proves

| State | What it establishes | What remains to check |
| --- | --- | --- |
| Desired configuration saved | The intended setting is stored; Windows calls this Candidate in the workflows above | Generation/application may still fail |
| Generated / selected configuration | Windows Effective was generated, or a macOS/Linux launch selected its policy input | File existence does not prove preparation or what an already running process loaded |
| Permissions prepared, where required | The selected environment completed its authorization/preparation workflow | Which execution process was started with it, and whether a changed permission needs preparation again |
| Running boundary observed | A real operation through the current Agent produced the expected file/network effect | Only the named operation, entry and versions were checked |

Windows preparation checks in the [CLI reference](../reference/cli-configuration.md#identify-the-command-version-and-configuration-target) compare preparation with the selected Effective file. Read `result` and `differences`: `same` is the matching result; exit code 0 alone is insufficient. This does not identify what an older running process loaded. No common cross-platform command is documented here for querying a running Agent's policy version.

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

[Issue #63](https://github.com/finogeeks/finsafe/issues/63) records a Windows PII save message that said “next Agent start” after authorization was revoked. Its evidence is historical, not a v0.11.85 retest. Do not use that message as proof that authorization is ready. When recovery is unclear, preserve redacted versions, paths, stage results and errors for [support](../getting-started/install.md#get-help).

</div>

## Currently documented entry points

| Setting or operation | Public scope |
| --- | --- |
| Integration-plugin installation, authorization, protection status, updates and disablement | Follow the [DSH](https://github.com/finogeeks/finsafe/blob/main/integrations/dsh/windows/README.md) / [OpenCode](https://github.com/finogeeks/finsafe/blob/main/integrations/opencode/windows/README.md) guide |
| Bundled plugin file permissions and network baseline | Published YAML explains defaults; it does not establish an arbitrary path, website or PII editor in the plugin page |
| Windows external PII configuration | Matching-version developer integration examples, a configuration script and activation steps are public; this is a separate integration workflow |
| Unpublished settings or settings without a supported entry | Not listed as current user switches; field names and prototypes alone do not establish availability |
| OpenCode manual native executable, YAML or version-root overrides | Public documentation retires these overrides; this guide does not restore old parameters |

Installed, authorized and protected statuses do not replace checking an individual effective setting. Plugins and personal-edition installations can use different configuration locations and security domains. Editing one similarly named file does not establish a change to the current Agent.

## File-permission fields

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

| Field | Purpose and public default |
| --- | --- |
| `resources.timeout_ms` | Runtime limit; public plugin snapshots use `max`, without a finite limit in this field |
| `resources.memory_max` | Memory maximum; snapshots use `max`, not a stated fixed memory quota |
| `resources.pids_max` | Process-count maximum; snapshots use `max`, not one process by default |
| `resources.cpu_max` | CPU quota field; snapshots retain `100000 100000`. Enforcement depends on platform and version; Linux quota interpretation is not verified Windows plugin behavior |

These fields do not establish corresponding sliders or inputs in the plugin UI. Changes to platform resource behavior require a supported entry in the installed version and verification of actual results.

## How saved configuration becomes effective

The public PII example separates these stages:

1. `candidate.yaml` stores desired configuration. Editing it alone does not establish a change in running request processing.
2. The existing `config materialize` command generates `effective.yaml`.
3. The existing Inspector refresh applies new content settings to subsequent requests. Requests already processing retain their settings. If no Inspector is running, the next normal protected launch loads the configuration.
4. Network-scope or TLS changes requiring new authorization still use the existing authorization workflow. The sample script does not perform authorization for the user.

The sample script backs up Candidate and Effective before applying the complete network configuration. Handle actual materialization or refresh errors; the script has no automatic rollback and does not migrate an integration plugin into a different network product. Do not overwrite an existing narrower destination set, other permissions or another instance's settings with the complete example.

See the [redactor integration walkthrough](https://github.com/finogeeks/finsafe/blob/main/pii-plugins/examples/redactor/README.md) for the full flow and failure recovery, and the [PII protocol](https://github.com/finogeeks/finsafe/blob/main/pii-plugins/docs/protocol.md) for text boundaries.
