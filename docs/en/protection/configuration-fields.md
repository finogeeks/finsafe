---
pageType: reference
---

<a id="configuration-fields-and-activation-tables"></a>

# AI agent sandbox configuration reference: fields and activation

[中文](../../zh-CN/protection/configuration-fields.md)

Use this FinShield configuration reference to look up file, network, PII and resource fields in a Windows Candidate. The activation tables identify each entry’s configuration location, when a process uses changed settings and what each approval covers.

How these fields become the setting in use: [Change and apply settings](configuration.md). Units, defaults, and limit results: [time and resource limits](resource-limits.md)

## File-permission fields {#file-permission-fields}

Platform examples and real file checks: [file access](file-access.md). A prepared path on Windows, a path the policy does not list on macOS, and bind plus Landlock on Linux are different boundaries

The Windows Job, UI, and initial desktop use CLI launch arguments of a supported version. They are not the Candidate file-permission fields on this page. Values, default behavior, and API boundaries: [Windows system and desktop protection](windows-security.md)

The paths below are relative to `policy` in a Windows Candidate. Default scope: [plugin defaults](defaults.md)

<div class="configuration-activation">

| Field or value | What it does | When you use it |
| --- | --- | --- |
| `filesystem_coverage.root` | The baseline for file access. Public plugin snapshots use `read_write` | A path outside the default workspace still follows the other rules and the Windows permissions |
| `filesystem[].path` | The file or directory the rule targets | Check the resolved path. A backup, moved data, or another disk needs its own rule |
| `access: deny` | Denies access to the target | Use your own test target, and see the read and the related operations denied |
| `access: read_only` | Allows read and limits changes | The content stays readable. When you send it to a model, also read [network and PII](network-pii.md) |
| `access: read_write` | Allows the matching read and write | Overwrite and delete are included. There is no automatic backup here |
| `access: host` | This compatibility value follows host behavior | The public Recycle Bin entry uses this value. It is not an extra deny rule |
| `inheritance: descendants` | A directory rule extends to descendants | Read it together with the target path and the other specific rules |
| `lifecycle` | Separates a place that already exists from a place created during preparation | This is a convention of configuration and preparation. It is not a permission switch on an application page |
| `id`, `source` | Marks the rule and its source so you can recognize it | A new name adds no protection and no authorization |

</div>

`security_domain_id` names a set of native security resources. `integrations` marks integrations. They are not switches that turn on website filtering, and they do not by themselves make a process protected. Use the normal configuration and authorization entry. Do not change these identifiers to bypass that flow

Do not edit Effective directly. How to append a rule and prepare on a Windows standalone install: [Windows steps](configuration-windows.md)

## Network and PII fields {#network-and-pii-fields}

These fields come from the public Windows PII integration example, under `policy.network`. **They are not the DSH or OpenCode plugin defaults, and they are not plugin-page settings that have been confirmed as open.**

<div class="configuration-activation">

| Field | What it does |
| --- | --- |
| `mode: host` | Follows host networking. Public integration plugins use this mode by default |
| `mode: proxy` | Uses the FinSAFE proxy path in a product configuration that supports this mode. Also check that the real request uses that path |
| `tls_terminate: true` | Allows inspection of HTTPS content on this path. Also match the product, certificate trust, and the supported protocol formats |
| `endpoints` | Destinations the configuration allows. The example `["*.*"]` is wide. To narrow it, list the destinations the work needs. Do not use it to replace a range that is already narrower |
| `llm_content.retention` | Controls original-text retention as the example describes it. Blocking and redaction follow `on_finding` |
| `llm_content.max_body_bytes` | The size limit for a request body. The example is `16777216`, which is 16 MiB. A larger body or another format is outside this limit |
| `llm_content.plugins` | The list of content detectors. Only the first item is selected. Later items do not run |
| `detector: pii`, `categories` | Uses built-in PII detection and the supported categories you select. The public example lists `global.email` and `cn.resident_id` |
| `detector: external`, `executable` | Uses a separately delivered external detector EXE. The program runs outside the AppContainer as a trusted extension |
| `on_finding` on the selected entry | The action after a finding. `warning` can send. `block` stops the send. `approval_required` waits for approval |
| `allow_rewrite` on an external entry | Applies a valid text change that the plugin returns. The plugin must return a change before anything is written back |
| `timeout_ms` on an external entry | Limits how long the external detector may take to start and to answer. The public example is `2000` milliseconds. This is not the timeout of the whole model request |

</div>

Actual send and redaction results: [network, outbound data, and PII](network-pii.md). When original-text retention is on, control access to these records and how they are stored through the product's retention mechanism. After the text sent to the model is redacted, the local original can still remain

## Resource fields {#resource-fields}

Runtime limit, memory, process count, and CPU quota are FinSAFE capabilities. Choose them by platform, executable version, execution mode, and host prerequisites. Agent integration separately decides which processes enter the protected boundary

| Field | What it does |
| --- | --- |
| `resources.timeout_ms` | The runtime limit. A finite value is in milliseconds |
| `resources.memory_max` | The memory limit. Confirm the accepted unit and the effect for the selected platform and version |
| `resources.pids_max` | The process-count limit |
| `resources.cpu_max` | The CPU quota. Before you use a Linux quota string on another platform, read that platform's own record |

Units, ranges, defaults, how to configure them, the bounded Windows example, limit results, and service and budget boundaries: [time and resource limits](resource-limits.md)

The installed Windows 0.11.84 build measured Job memory as a whole, process count, and timeout. The tested `run` did not enforce the CPU quota. The 0.11.85 prerequisite failure is recorded separately. The macOS and Linux results are from 0.11.48. See [time and resource limits](resource-limits.md) and the [Windows resource record](../reference/windows-verification-2026-12-03.md#resource-limits). Other entries keep the evidence scope in their own records

Checked DSH and OpenCode Candidate snapshots set `timeout_ms`, `memory_max`, and `pids_max` to `max`, and they keep `cpu_max: '100000 100000'`. That is an integration baseline, not one default for every version. Source: [plugin defaults](defaults.md). Meaning: [defaults and unlimited values](resource-limits.md#defaults-and-unlimited-values). The plugin page has no slider. The absence of a slider does not remove the configuration fields. Change these values through the supported configuration fields

Windows uses `policy.resources.<field>`. The macOS and Linux personal CLI wrapper uses top-level `resources.<field>`. Do not substitute one complete file for the other. Steps: the platform procedures linked from [where you set them](resource-limits.md#where-you-set-them)

## How saved configuration becomes effective {#how-saved-configuration-becomes-effective}

In the [redactor example](https://github.com/finogeeks/finsafe/blob/main/pii-plugins/examples/redactor/README.md), configuration moves in this order

1. `candidate.yaml` stores the desired configuration. If you change only this file, a request already in progress still uses the previous settings
2. `config materialize` generates `effective.yaml`
3. After an Inspector refresh, later requests use the new content settings. A request already in progress keeps the previous settings. If no Inspector is running, the next normal protected launch loads the configuration
4. Before you widen the network, or turn on TLS inspection that was off, finish the authorization the product requires. The example script does not perform this authorization for you

The example script backs up Candidate and Effective, then applies the full network configuration. If generation or refresh fails, handle the actual error. It has no automatic rollback, and it does not turn an integration plugin into another network product. Do not use the full example to replace a narrower destination range, other permissions, or another instance's configuration

The full flow and recovery after failure: [redactor example](https://github.com/finogeeks/finsafe/blob/main/pii-plugins/examples/redactor/README.md). Protocol and text boundaries: [PII protocol](https://github.com/finogeeks/finsafe/blob/main/pii-plugins/docs/protocol.md). How to tell which stage failed: [if application fails](configuration.md#if-application-fails)

## Where each entry keeps its configuration {#public-entries}

The table below says where each public entry keeps its configuration, and what you do after a change. The short choice is in [choose your entry](configuration.md#currently-documented-entry-points)

<div class="configuration-activation">

| Platform and entry | Where you change it, and where the files are | Apply and launch boundary |
| --- | --- | --- |
| Windows personal desktop and CLI | Use the console and the supported settings of the selected install. The personal PII example defaults to `%ProgramData%\FinSAFE\config`. A custom install uses its own directory. At CLI launch, name the Effective file that is already prepared | Finish configuration generation and the preparation and authorization the product requires. After a file-permission or launch-option change, stop the old Agent execution process, then start a new session from the matching protected entry. Codex needs a new protected `app-server`. A new TUI connection is not enough |
| Windows DSH Desktop plugin | Install, read status, and update on the FinShield page in DSH. Native configuration is usually in `%ProgramData%\FinSAFE\dsh-plugin-versions\<release>\config`. Published YAML is not an editor for an arbitrary policy | Finish native installation, authorization, and exit-and-reopen as the plugin prompts, then check the real protection state of the new session. The native flow materializes Candidate. See [DSH operations](https://github.com/finogeeks/finsafe/blob/main/integrations/dsh/windows/OPERATIONS.md) |
| Windows OpenCode Desktop plugin | Install, read status, and update in **Settings > FinShield**. Native configuration is usually in `%ProgramData%\FinSAFE\opencode-plugin-versions\<release>\config`. The OpenCode global configuration controls plugin loading. The entries that manually override the native EXE, YAML, and version root are retired | Finish preparation and authorization as prompted, save your work, then exit and reopen OpenCode as required. The new execution Host must show that it is actually protected. Do not select the native configuration through the old `finsafe-windows/config.json`. See the [plugin guide](https://github.com/finogeeks/finsafe/blob/main/integrations/opencode/windows/README.md) |
| Windows external PII integration | Use the matching [redactor example](https://github.com/finogeeks/finsafe/blob/main/pii-plugins/examples/redactor/README.md) and the Candidate of the selected install. Do not replace the plugin host-network baseline | Materialize the configuration, finish the required network and TLS authorization, then refresh an Inspector that is already running so later requests use the new content settings. If Inspector is not running, the next normal protected launch after the required authorization loads the configuration. See [how a PII save becomes effective](#how-saved-configuration-becomes-effective) |
| macOS personal CLI | Edit the wrapper YAML that the next `finsafe --policy <file>` will select. Example policies ship with the CLI package. Do not copy Windows ProgramData paths | This CLI has no `prepare`, `materialize`, or reload command. Saving a file does not change a process that is already running. A new `run` or `self-confine` compiles a new Seatbelt configuration and prints `digest=`. Measured on 2026-12-03 with executable 0.11.48 and Codex 0.152.0. See the [macOS and Linux steps](configuration-macos-linux.md) |
| Linux personal CLI | Edit the wrapper YAML that the next `finsafe --policy <file>` will select. Keep `finsafe-helper`, `finsafe-supervisor`, and `finsafe-landlock-shim` beside the main program | Do not use the Windows prepare commands. Saving the YAML does not reload a process that is running. A new `run` is required before this entry uses the change. Prepare bubblewrap, namespace, Landlock, seccomp, and cgroup for the recipe you use. The `run` record on Docker linuxkit is in the [Linux verification record](../reference/linux-verification-2026-12-03.md). Public linux-x64 still has no Landlock. Unix 0.9.105 ABI 8 and the Linux Agent `--version` are recorded separately. See the [macOS and Linux steps](configuration-macos-linux.md) |
| Managed terminals and SaaS on each platform | Use only the administrator policy and service interface delivered for this deployment | Policy distribution, host authorization, and when a running worker uses the new setting need evidence from this deployment. This page has no public managed or SaaS activation recipe. Personal or plugin results cannot accept these deployments |

</div>

The DSH and OpenCode rows apply to Windows only. For DSH on macOS, see the [plugin guide](https://finshield.finogeeks.club/en/agents/dsh.html). Kilo and the other desktop entries still follow their own [installation and version requirements](../getting-started/install.md). The macOS personal CLI steps and the Codex host-network steps below were checked against `finsafe --help` of the installed 0.11.48. The Linux results are in the Linux record. Do not treat them as this Mac's Seatbelt results

Open the guide that matches the job you are doing

| What you are doing | Where you operate or read | What the current text covers |
| --- | --- | --- |
| Install, authorize, or update an Agent plugin | The [DSH](https://finshield.finogeeks.club/en/agents/dsh.html) and [OpenCode](https://github.com/finogeeks/finsafe/blob/main/integrations/opencode/windows/README.md) guides | The plugin owns its own preparation and running state. Directory defaults: [plugin defaults](defaults.md) |
| Understand the plugin file permissions and the network baseline | The field tables on this page and the [shipped configuration source](defaults.md) | Published YAML can explain the defaults. These materials do not provide a general plugin editor for an arbitrary path, website, or PII rule |
| Run your own command from a standalone Windows install | The [Windows steps](configuration-windows.md), then the [CLI run example](../development/integration-guide.md#minimal-windows-cli-integration) | Use the personal baseline from the installer, generate an explicit Effective, and check the allowed and denied operations |
| Configure the Windows external PII plugin | The [redactor example](https://github.com/finogeeks/finsafe/blob/main/pii-plugins/examples/redactor/README.md) | Use the matching development package, configuration script, and activation steps |
| Use a Linux or macOS policy | The [platform notes](../overview/linux-macos.md) and the [installation guide](../getting-started/install.md) | Use the package and CLI for that platform. Do not reuse a Windows Candidate there |

`candidate.yaml` (Candidate) stores the desired configuration. `effective.yaml` (Effective) is the generated file for runtime. Do not edit Effective directly. Different plugins and the personal edition can use different directories and security domains. Before you act, confirm which file this launch selects

OpenCode has retired the old override entries that manually named the native program, the YAML, or the version root. When the setting you want to change has no public steps, [get help](../getting-started/troubleshoot.md#get-help) and include the version and the integration. Do not try old parameters, and do not edit a generated file directly

## Existing processes and connections {#existing-processes-and-connections}

The table below separates a delivered contract from a published observation: what the old work still does, when the new setting is selected, and how far the evidence goes. The short conclusion is in [which processes use the new setting](configuration.md#activation-scope)

Restart means the execution Host, the server, or the selected CLI process, not only the UI or the chat. The [December 7 review](../reference/execution-boundaries-2026-12-07.md#activation-evidence) did not run a new activation experiment

<div class="configuration-activation">

| Supported entry you change | Work already in progress | When the new setting is selected | Evidence status |
| --- | --- | --- | --- |
| macOS wrapper YAML selected by `--policy` | The recorded old `run` could still write the target after the file was saved | A new `run` or `self-confine` compiles the policy. Compare the recorded digest with the actual effect | The [macOS and Linux steps](configuration-macos-linux.md) record the macOS `run` of executable 0.11.48, a separate `self-confine`, and a Codex host-network `run` |
| Linux wrapper YAML selected by `--policy` | The recorded old `run` could still write the target | A new `run` builds the mounts and the policy boundary | Public x64 0.11.48 on Docker linuxkit only. `self-confine` failed closed. There is no Linux Agent activation acceptance |
| Windows Console and plugin settings, and supported file and launch-setting changes | A saved or generated file does not show what the old Host loaded. There is no general immediate-revocation result | Finish the required materialize, preparation, and authorization, then exit and reopen as the selected guide says, or restart the protected server | This is a published flow. It is not a new 0.11.87 old-process and new-process test. There is no open editor for an arbitrary plugin YAML |
| Windows external PII content settings | The example says a request already in progress keeps its previous settings | After materialize, `app tls-inspector --refresh` applies the content settings to later requests of an Inspector that is running. If Inspector is not running, the next normal protected launch after the required authorization loads the configuration | The [public script and contract](https://github.com/finogeeks/finsafe/blob/530f8c4bcec2894c146a04086527a2b80b027bb9/pii-plugins/examples/redactor/README.md). This is not a measurement of refresh delay, and it is not a product test |
| Destination permissions, TLS authorization, existing sockets, or remote jobs | A content refresh does not show that an existing connection has closed, and it does not show that a job the remote side has already received has stopped | Use the permission and authorization flow of the selected entry, and reconnect or restart as that entry requires | The review record did not compare existing connections with new TCP, keep-alive, WebSocket, and HTTP MCP connections. The review did not measure how long immediate revocation takes |

</div>

When an old long-running Host starts a child process, that child is not a new protected Host created from the changed configuration. The existing records do not contain a result in which that child loaded the newly saved policy. A new UI connection can also reach the old server. The "later requests" rule in the Inspector documents covers later requests only. It does not let you infer the behavior of every protocol on an existing socket. A successful save or refresh does not show that the OS limits have been replaced, that the network has been authorized again, or how long the change takes to finish propagating. Policy distribution for managed deployments and SaaS, and when a running worker uses the new setting, follow the instructions for that deployment. This page has no public acceptance record for that case

## What each confirmation approves {#what-each-confirmation-approves}

The table below says what you approve each time a confirmation appears, and when that confirmation can ask again. The three decisions do not stand in for one another. See [what each confirmation approves](configuration.md#which-approval-am-i-giving)

FinShield authorization and the Agent's own confirmation are two separate decisions. After the sandbox is configured, the Agent can still ask for confirmation

| Decision | What you approve | When it can ask again |
| --- | --- | --- |
| OS or FinShield authorization | Installation of the selected environment, or preparation of resource permissions. Windows can ask for an administrator | The first preparation, a permission change, or a version or update flow that asks for authorization. Do not carry one authorization forward onto another version |
| Agent tool confirmation | The operation the Agent proposes under its own permission settings | The prompt follows the rules of this Agent and this version. The Codex entry in the documents keeps `on-request`. Claude handles permission prompts as usual. FinShield authorization does not answer these confirmations for you |
| Request or content approval | Whether to send this request when a path that supports PII inspection uses `approval_required` and a finding hits | A request that meets the conditions enters the existing approval UI. `warning` can send. `block` stops the send. Approving this content grants no file permission and does not change the long-term policy |

The specific agreements are in [Codex](../agents/codex.md), [Claude](../agents/claude.md), and [what happens after a PII finding](network-pii.md#what-happens-after-a-pii-finding). Request approval appears only on a path that is already integrated and that can be inspected. The plugin host-network default does not turn this approval on. Do not turn off Agent confirmations in order to see whether the configuration is active

## Confirm that one setting changed: five steps {#confirm-steps}

Use a temporary test session. For a file rule, use your own test directory. For PII, use synthetic text and your own receiver

**1** Record the OS version, the FinShield program path and version, the Agent and plugin versions, the launch entry, and the absolute path of the configuration file. Keep a copy or a hash of the policy. The package name and the program version are sometimes different

**2** Save from a supported entry, and finish the activation steps in the table above. Configuration files with the same name in the personal edition, DSH, and OpenCode are not the same install

**3** Stop and restart the execution process. After you reopen a plugin, read the protection state. For Codex, confirm which protected service actually runs the tools

**4** Have the Agent do one allowed operation, then one operation that this rule affects. Read the file or the receiver as described in [Check that protection works](verify.md#verify-permission-scope). If the model only refuses in words and does not call a tool, this check is not done

**5** Record the expected result, the actual result, the original error, and the process you tested. If you cannot tell which policy was loaded, write that down. A file hash is not the runtime `digest=`

## Version and one historical prompt {#version-and-one-historical-prompt}

In [v0.11.85](https://github.com/finogeeks/finsafe/releases/tag/v0.11.85), the Windows program is 0.11.85, and the macOS and Linux packages still contain **0.11.48**. Check the real program, Agent, and plugin versions before you start. The commands in the Windows steps were checked against CLI 0.11.84 help, and the Windows CLI guide still keeps the version range of its Arena tests

On Windows, after authorization is revoked, saving PII can still show the message “下次启动智能体时生效”. See [Issue #63](https://github.com/finogeeks/finsafe/issues/63). That record is from an older version. v0.11.85 was not run again for it. Do not treat that message as authorization already done

## `finsafe init` and `config resolve` {#finsafe-init}

`finsafe init` writes an old wrapper example. It does not initialize a Windows Candidate. `config resolve` needs a manifest from the author. The public repository has no personal-edition manifest, so it cannot build a personal configuration from a blank start. Start from the baseline of a complete standalone install. Keep the security domain, the integrations, and the system rules, then change your own path rules
