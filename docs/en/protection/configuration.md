# Configuration explained

[中文](../../zh-CN/protection/configuration.md) · [Protection guide](README.md)

This page explains file-permission, network, PII and resource-limit fields. First identify your configuration source: DSH / OpenCode plugins bundle settings, the Windows PII example changes the selected installation’s network configuration, and Linux / macOS use their own CLI policies. These files are not interchangeable.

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

Resource limits constrain a protected workload’s runtime, memory, process count and CPU use. Enforcement differs by platform. The table explains the fields; the following section records platform tests. An Agent integration must place the workload in the processes or tasks to which these controls apply.

| Field | Purpose |
| --- | --- |
| `resources.timeout_ms` | Runtime limit, in milliseconds for finite values |
| `resources.memory_max` | Memory maximum; accepted units and enforcement depend on the selected platform/version |
| `resources.pids_max` | Process-count maximum |
| `resources.cpu_max` | CPU quota; do not apply Linux quota semantics to another platform without its own support evidence |

### Platform evidence

The following results are attributed to the public [macOS](https://github.com/finogeeks/finsafe/issues/110#issuecomment-7372339261) and [Linux](https://github.com/finogeeks/finsafe/issues/110#issuecomment-7373101907) reports from December 3, 2026. This page does not rerun them. Both used executable **0.11.48** from the **v0.11.85** archives.

| Platform / execution mode | Recorded result | Scope and prerequisites |
| --- | --- | --- |
| Windows | This section has no finite-quota enforcement test | Check the installed version and execution mode; bundled defaults below are configuration evidence |
| macOS personal CLI `run` | `timeout_ms: 1500` stopped `sleep 5`; an 80 MiB allocation exceeded `memory_max: 32M`, and three extra processes ran under `pids_max: 2`. The demo health interface reported CPU as unenforced; no CPU-quota measurement is claimed | macOS 26.6.1 arm64, Seatbelt. Linux cgroup quotas do not apply |
| Linux personal CLI `run` | Timeout stopped `sleep 5`; `memory_max: 32M` yielded inner exit 137 for an 80 MiB allocation; `pids_max: 2` prevented fork; `cpu_max: 10000 100000` reduced a bounded busy-loop count | Privileged Docker Desktop linuxkit, Ubuntu 24.04.5, emulated amd64 on Apple Silicon, functional cgroup v2. Not general Linux-host acceptance |

A resource test can use a bounded sleep, allocation, process-spawn or CPU workload without an Agent or model account. Record effective values, the controlled process/task scope, errors or termination and remaining child processes. These observations do not establish every process-tree, session or scheduler cleanup contract. Managed/SaaS tenant concurrency and host scheduling budgets require their own documentation and evidence.

### Windows plugin defaults

The public DSH and OpenCode Candidate snapshots use `max` for `timeout_ms`, `memory_max` and `pids_max`: these fields set no finite quota. They retain `cpu_max: '100000 100000'`; its presence does not establish Windows CPU enforcement. These are integration defaults, not global FinSAFE defaults. See [Plugin defaults](defaults.md) for the configuration sources and review date.

These fields control runtime resources, not model tokens, external API-call counts or monetary budgets. Before setting a finite quota, check the platform results above and your execution mode, then verify the value with a bounded workload.

## How saved configuration becomes effective

In the [redactor integration example](https://github.com/finogeeks/finsafe/blob/main/pii-plugins/examples/redactor/README.md), configuration passes through these stages:

1. `candidate.yaml` stores desired configuration. Editing it alone does not establish a change in running request processing.
2. The `config materialize` command generates `effective.yaml`.
3. Inspector refresh applies new content settings to subsequent requests. Requests already processing retain their settings. If no Inspector is running, the next normal protected launch loads the configuration.
4. When expanding network scope or enabling previously disabled TLS inspection, complete the authorization required by the product. The sample script does not authorize changes for the user.

The sample script backs up Candidate and Effective before applying the complete network configuration. Handle actual materialization or refresh errors; the script has no automatic rollback and does not migrate an integration plugin into a different network product. Do not overwrite an existing narrower destination set, other permissions or another instance's settings with the complete example.

See the [redactor integration walkthrough](https://github.com/finogeeks/finsafe/blob/main/pii-plugins/examples/redactor/README.md) for the full flow and failure recovery, and the [PII protocol](https://github.com/finogeeks/finsafe/blob/main/pii-plugins/docs/protocol.md) for text boundaries.
