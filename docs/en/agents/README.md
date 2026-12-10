# Agent integration

[中文](../../zh-CN/agents/README.md) · [Documentation](../README.md)

Use the [compatibility matrix](compatibility.md) to select a platform and Agent form. [Codex CLI](codex.md) and [Claude Code CLI](claude.md) already support command-line integration on the documented Windows route. DSH uses its [released Windows plugin](https://github.com/finogeeks/finsafe/blob/main/integrations/dsh/windows/README.md). WorkBuddy desktop setup is in its [integration guide](workbuddy.md). Plugin availability and CLI support are recorded separately.

Windows also supports the [OpenCode Desktop plugin or desktop launcher](https://github.com/finogeeks/finsafe/blob/main/integrations/opencode/windows/README.md), the [Hermes Desktop launcher](hermes.md#hermes-desktop), and the [Kilo CLI local interactive TUI test plugin](kilo.md#kilo-cli). See each section for installation, versions, and protection status checks.

After changing settings, follow [configuration activation](../protection/configuration.md#choose-the-activation-workflow) for your platform and entry. A new chat can reuse an existing execution process. [FinShield authorization, Agent tool confirmation and content approval](../protection/configuration.md#which-approval-am-i-giving) remain separate decisions; keep the Agent's own prompts enabled as its guide describes.

## Integration guides

- [Codex CLI](codex.md)
- [Claude Code CLI](claude.md)
- [OpenCode Desktop](https://github.com/finogeeks/finsafe/blob/main/integrations/opencode/windows/README.md)
- [Hermes Desktop](hermes.md#hermes-desktop)
- [Kilo CLI](kilo.md#kilo-cli)
- [DSH Desktop](https://github.com/finogeeks/finsafe/blob/main/integrations/dsh/windows/README.md)
- [WorkBuddy](workbuddy.md)

## Select a platform and a launch route

Check the [versioned compatibility matrix](compatibility.md) before installing. A CLI result does not establish support for the same Agent's Desktop or IDE extension. The routes below link to their canonical installation instructions rather than repeating plugin setup in another place. Version scope reflects the public records reviewed on December 3, 2026; this guide adds no new installed-Agent acceptance.

| Platform / Agent form | Install and launch | Verify before working |
| --- | --- | --- |
| Windows DSH Desktop | Use the [DSH Desktop plugin manager](https://github.com/finogeeks/finsafe/blob/main/integrations/dsh/windows/README.md#install-in-dsh-desktop), install `@finogeeks2026/finshield-dsh`, complete native setup/authorization, then exit and reopen DSH | Check **Plugins → Installed → FinShield** and run the file checks below through its tools. A `web` profile install is a different target |
| Windows OpenCode Desktop | Use [Desktop's bundled CLI](https://github.com/finogeeks/finsafe/blob/main/integrations/opencode/windows/README.md#opencode-desktop) or the [plugin's global configuration entry](https://finshield.finogeeks.club/en/agents/opencode.html#install-without-the-cli). Complete setup, exit and reopen | Check **Settings → FinShield**, then actual Host tool effects; Desktop Main remains outside the sandbox |
| Windows WorkBuddy / Hermes Desktop | Install the Agent separately; use the [standalone Console / Widget launch](../getting-started/install.md#windows). [Hermes Desktop](hermes.md#hermes-desktop) has its own native profile | Confirm the selected executable and protected execution Host. Opening a vendor shortcut or the ordinary UI does not establish that boundary |
| Windows Codex CLI | Follow the [two-terminal route](codex.md): prepared FinShield `self-confine` starts `app-server`; ordinary TUI connects to it | Identify the server executing tools, not just the TUI connection. The guide retains its Arena versions; the separate installed-0.11.84 protected authentication failure is in the [Windows record](../reference/windows-verification-2026-12-03.md) |
| Windows Claude Code CLI | Follow the [native EXE route](claude.md) through the selected installation's prepared `self-confine` | Check ordinary login/shell first, then file effects through the protected CLI. Claude Desktop and IDE forms are separate |
| Windows Kilo local interactive TUI | Use the [pinned test plugin](kilo.md#kilo-cli): Kilo 7.8.27, plugin `0.11.1-debug.6`, native FinShield 0.11.1 | This is a test release. Process binding has evidence; session restoration and exit acceptance remain incomplete. Headless, remote and IDE forms are outside scope |
| macOS arm64 personal CLI / Codex CLI | [Install the matching archive](../getting-started/install.md#macos), then select a reviewed wrapper and start a new `run`; see the workflow below | Archive v0.11.85 contains executable 0.11.48. Codex 0.152.0 completed host-network file/model work. The advertised privacy-guard shortcut failed TLS; it is not the successful route |
| macOS Hermes / Claude Code CLI | Same CLI prerequisites. Hermes CLI can also use `finsafe hermes`. Use only the [entry and versions actually recorded](../reference/macos-verification-2026-12-03.md) | Hermes 0.21.0 interpreter `--version` and Claude 2.1.212 `--version` succeeded; login/model tasks did not complete. These are component results |
| Linux personal CLI / Agent CLI | [Install linux-x64 and matching helpers](../getting-started/install.md#linux), then check the host and selected wrapper | Public 0.11.48 Docker `run` has product-test evidence, but undeclared reads succeeded without Landlock and `self-confine` failed closed. Linux Agent model-task acceptance is absent. The separate 0.9.105 aarch64 `--version` trials are not public-package acceptance |
| macOS/Linux OpenCode, agy and other examples | Review the [example-policy directory](https://github.com/finogeeks/finsafe/tree/main/examples/wrapper-policies/agent-sandbox) and matrix before adapting a policy | Examples can have obsolete arguments or broader grants. Their existence is not installed-version acceptance or a desktop plugin release |
| Managed/SaaS | Confirm the delivered [enterprise entry](../enterprise/README.md) with its administrator | This guide establishes no common tenant installer, policy distribution command or complete service acceptance |

For WorkBuddy, DSH, Hermes Desktop or OpenCode Desktop, expand the Widget at Agent standby. Correct invalid paths in the Console, including the Node.js directory for DSH. Click the Agent icon and wait for running status. Click its green-dot icon to reopen it.

### Personal CLI workflow on macOS and Linux

1. Keep the complete archive for the chosen platform; record the actual `finsafe --version`, Agent version and `probe` / `doctor` output. Linux additionally needs the host facilities required by that execution mode. Resolve missing prerequisites before interpreting a failed launch as a denied tool operation.
2. Confirm the Agent works ordinarily, including its selected model and a disposable file task. FinShield does not create the Agent account. Keep login credentials out of commands, prompts and reports.
3. Make a local copy of a policy matching the Agent runtime. Review executable/library paths, writable workspace, required configuration/state/cache directories and network mode. Retain restrictions for unrelated files. Older samples with `allow_fallback: true` or approval-bypass arguments are not a recommended recovery path; select fail-closed behavior and keep normal Agent confirmations.
4. Select that wrapper explicitly, launch from its allowed workspace and start a new process after a change. The following are **syntax templates**, not newly tested Agent commands. Replace all placeholders; do not run the Agent without its required per-entry policy:

```sh
finsafe --policy /absolute/path/short-lived.yaml run -- /absolute/path/agent AGENT_ARGUMENTS
finsafe --policy /absolute/path/interactive.yaml self-confine -- /absolute/path/agent AGENT_ARGUMENTS
```

`run` requires `program_mode: short-lived`; `self-confine` requires `interactive` and host support. macOS uses a newly compiled Seatbelt profile. Linux `self-confine` did not start on the recorded public x64 guest. Windows Candidate/Effective and preparation commands do not apply to this wrapper workflow. See [configuration activation](../protection/configuration.md#personal-cli-on-macos-and-linux) and [file-access checks](../protection/file-access.md).

The [December 3 macOS record](../reference/macos-verification-2026-12-03.md) identifies the prerequisites and failures below. Check them in your own ordinary environment before testing a protected task; these are recorded outcomes, not current model availability or instructions to change global settings.

| Agent / version | Recorded prerequisite or failure | What to check before retrying |
| --- | --- | --- |
| Codex 0.152.0 | Ordinary `codex login status` reported `Logged in using ChatGPT`. The successful host-network task used `gpt-5.6-luna`; `gpt-6.2-sol`, `gpt-4o` and `o4-mini` attempts returned `model_not_in_accessible_catalog` | Confirm login and an accessible model with an ordinary task. An unavailable model does not test file protection |
| Hermes 0.21.0 | The bash wrapper failed on `libreadline`. Launching its installed Python interpreter printed the version, but oneshot returned `No access token found for Nous Portal login` | Resolve runtime startup and ordinary account access separately. A version result does not establish login or a tool task |
| Claude Code 2.1.212 | `--version` succeeded; oneshot returned `Not logged in · Please run /login` | Complete the Agent's ordinary login workflow and file task before attributing a protected-task failure to FinShield |

The successful Codex host-network route does not establish privacy inspection, the `finsafe codex` shortcut, every approval configuration or other Agent accounts. The shortcut's `invalid peer certificate: UnknownIssuer` is a separate TLS failure; resolve the selected inspection route's trust requirements without disabling certificate verification.

## Locate the tools that actually execute

For the Windows DSH/OpenCode Desktop routes, the execution Host is the protected component. The ordinary desktop UI connects to it:

```mermaid
flowchart LR
    U[Ordinary desktop UI] --> H[Protected execution Host]
    H --> T[Tools launched within this boundary]
    U -. separate connection .-> E[Independent browser or MCP service]
```

For a personal macOS CLI `run`, the selected program is launched under the compiled Seatbelt policy:

```mermaid
flowchart LR
    S[Ordinary shell] --> F[FinShield selects wrapper]
    F --> A[Seatbelt-confined Agent CLI]
    A --> C[Tool child processes]
    A -. external request .-> E[Service outside this launch]
```

Linux uses its own bubblewrap/kernel prerequisites rather than this macOS Seatbelt flow. The Windows [Codex server diagram](codex.md#connect-the-codex-terminal-ui) and [Claude CLI diagram](claude.md#start-claude-cli) describe their distinct entries.

| Tool or dependency | Boundary to verify |
| --- | --- |
| Native file read/search/edit tool | Locate the process that opens the file. An in-process tool uses that process's permissions without starting a shell. A shell wrapper does not intercept file operations performed by an ordinary UI, IDE or external server |
| Shell, Python/Node, build tools, Git Bash | Check the actual executable and children, runtime libraries, work/cache paths and resulting file effects. A shell failing to initialize is a compatibility failure, not a successful file denial |
| IDE extension or Desktop Main | Separate process/form; a CLI integration does not move an existing IDE or UI into the sandbox |
| Browser automation | Identify whether a new browser child runs within the boundary or the tool controls an existing external browser. A successful control connection alone says nothing about that browser's permissions |
| MCP over stdio | Inspect the server executable/launcher and child process, not only tool discovery. The historical [Windows MCP records](../reference/appcontainer-child-process-experiments.md) did not perform MCP tool calls |
| Existing HTTP MCP, remote build service, daemon | The service has its own identity, filesystem and network access. Local restrictions do not prove service-side authorization or containment |

For Windows DSH/OpenCode, the published integration protects the execution Host; it does not independently certify every native file tool in every Agent version. The [macOS Codex record](../reference/macos-verification-2026-12-03.md#complete-agent-file-and-host-network-checks-through-run) contains shell and file-change effects under one selected `run` policy. The [Windows Codex attempt](../reference/windows-verification-2026-12-03.md#actual-agent-attempts) failed before file tools, so it supplies no native-file acceptance. Linux Agent model tasks and MCP tool-call effects remain unverified in the reviewed inventory. See the [December 7 boundary review](../reference/execution-boundaries-2026-12-07.md) for source versions and the remaining coverage gaps.

Children launched inside a boundary must be attributed to their actual identity and effective policy. A request to an already running browser, MCP server or build daemon does not relaunch that service under the caller's confinement. The service may write files or call remote APIs with its own permissions. Connection permission, service-side authorization and useful task completion therefore need separate evidence.

## Check a task and recover from a failure

Use [owned disposable files](../protection/file-access.md): one allowed read/write task, then separate read-only modification and denied-read attempts. For integration acceptance, make the Agent actually invoke its tool and inspect the files from the host. A startup banner, `--version`, model refusal or successful product shell test does not establish complete Agent coverage. Record launch identity and available [diagnostic evidence](../protection/records.md) alongside the original tool result.

| Observation | Supported next step |
| --- | --- |
| Ordinary Agent login/model task fails | Fix the Agent's account/model configuration first. Do not copy tokens into a test fixture or assume FinShield caused the baseline failure |
| Protected task cannot read required state or write cache | Check that entry's selected policy and authorization. Grant only required paths through its supported workflow, then relaunch and repeat allowed/denied checks |
| Certificate / proxy error | Identify the actual inspection route and trust requirements; see [network and PII](../protection/network-pii.md). Do not disable certificate verification |
| Wrong process or old configuration | End the old execution Host/server and follow the entry's documented reopen or launch steps; a new chat can reuse an old process |
| Unsupported entry or missing host facility | Preserve the error and the matrix's support level. Do not set fallback or borrow another platform's configuration to obtain a pass |

After checking, end the actual execution process and handle retained files and authorization through the [lifecycle guide](../protection/lifecycle.md). For help, provide versions, form, selected entry, sanitized rule scope, exact operation, original error and independent result; never attach full credentials or private conversations.
