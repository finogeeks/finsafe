---
pageType: capability
---

<a id="connect-your-agent"></a>

# AI agent sandbox integrations: choose a FinShield entry

[中文](../../zh-CN/agents/README.md)

Connect your Agent to FinShield with a plugin, desktop entry or CLI that starts supported execution processes under your policy. Choose by operating system and Agent form, then check the tools that actually run. An Agent opened outside that entry and independent services keep their own permissions.

## Three ways to connect

| Way | What you do | Which Agents |
| --- | --- | --- |
| Plugin | Install the FinShield plugin in the Agent | DSH Desktop, OpenCode Desktop, Kilo CLI, Hermes Desktop |
| Desktop entry | Start the Agent from the [widget or console](../getting-started/install.md#windows) | WorkBuddy, Hermes Desktop. DSH and OpenCode Desktop too |
| Command line | Start the Agent with the `finsafe` command | Codex CLI and Claude Code CLI on Windows. CLI Agents on macOS and Linux |

For DSH, install the plugin in the Desktop profile. The `web` profile is a different installation target.

On Windows, to start WorkBuddy, DSH, Hermes Desktop or OpenCode Desktop from the desktop entry:

1. Expand the icons at `智能体待命`
2. Click the icon of your Agent and wait until it is running
3. Click the icon with the green dot to go back to the running instance

If a path is wrong, correct it in the console. DSH also needs the Node.js directory. Without a plugin or FinShield launch entry, an Agent opened from its own shortcut is not protected

## Find your Agent {#select-a-platform-and-a-launch-route}

The desktop version, the IDE extension and the command-line version of one Agent connect separately. Each has its own guide

| Agent | System | Way | Guide |
| --- | --- | --- | --- |
| DSH Desktop | Windows, macOS | Plugin; Windows also has a desktop entry | [Protection overview](https://finshield.finogeeks.club/en/agents/dsh.html) |
| OpenCode Desktop | Windows | Plugin, or desktop entry | [Install with the bundled CLI](https://github.com/finogeeks/finsafe/blob/main/integrations/opencode/windows/README.md#opencode-desktop), [install without the CLI](https://finshield.finogeeks.club/en/agents/opencode.html#install-without-the-cli) |
| WorkBuddy | Windows | Desktop entry | [Guide](workbuddy.md) |
| Hermes Desktop | Windows | [Git plugin](https://github.com/finogeeks/finsafe/tree/main/integrations/hermes/windows#readme) or desktop entry | [Guide](hermes.md#hermes-desktop) |
| Codex CLI | Windows | Command line | [Guide](codex.md) |
| Claude Code CLI | Windows | Command line | [Guide](claude.md) |
| Kilo CLI | Windows | Plugin | [Guide](kilo.md#kilo-cli) |
| DeerFlow | Windows, macOS, Linux | Python provider (published on PyPI) | [Package and configuration](https://finshield.finogeeks.club/en/agents/deerflow.html) |
| Codex CLI | macOS | Command line | [Install](../getting-started/install.md#macos), [steps](#macos-and-linux-start-from-the-command-line) |
| Hermes CLI | macOS | Command line, or `finsafe hermes` | [Steps](#macos-and-linux-start-from-the-command-line), [macOS record](../reference/macos-verification-2026-12-03.md) |
| Claude Code CLI | macOS | Command line | [Steps](#macos-and-linux-start-from-the-command-line), [macOS record](../reference/macos-verification-2026-12-03.md) |
| CLI Agents | Linux | Command line | [Install](../getting-started/install.md#linux), [steps](#macos-and-linux-start-from-the-command-line) |
| OpenCode and agy examples | macOS, Linux | Command line | [Example policies](https://github.com/finogeeks/finsafe/tree/main/examples/wrapper-policies/agent-sandbox) |
| Managed, SaaS | Ask the administrator | Enterprise entry | [Enterprise](../enterprise/README.md) |

For the supported versions and what was tested, see [Compatibility](compatibility.md), the [macOS record](../reference/macos-verification-2026-12-03.md) and the [Windows record](../reference/windows-verification-2026-12-03.md)

## macOS and Linux: start from the command line {#macos-and-linux-start-from-the-command-line}

1. Keep the complete archive. Write down `finsafe --version`, the Agent version, and the `probe` and `doctor` output. On Linux, meet the host requirements first. A start that fails because a requirement is missing is not a blocked operation
2. Without FinShield, make sure that the Agent works: it can call your model and complete one task with a temporary file. FinShield does not create the Agent account. Do not put login credentials in commands, prompts or reports
3. Copy a local policy that fits this Agent. Check the program and library paths, the writable work folder, the configuration, state and cache folders, and the network mode. Keep the limits on unrelated files. Do not use `allow_fallback: true` or skip-approval flags from old examples. Keep the Agent's own confirmations
4. Name the policy with `--policy` and start from a work folder that the policy permits. After a policy change, start again. Replace the paths and arguments below with your own:

```sh
finsafe --policy /absolute/path/short-lived.yaml run -- /absolute/path/agent AGENT_ARGUMENTS
finsafe --policy /absolute/path/interactive.yaml self-confine -- /absolute/path/agent AGENT_ARGUMENTS
```

A policy for `run` needs `program_mode: short-lived`. A policy for `self-confine` needs `interactive`, and the host must support it. The Windows preparation commands do not apply here. See [configuration activation](../protection/configuration.md#personal-cli-on-macos-and-linux) and [file access](../protection/file-access.md)

## Check once after you connect {#check-a-task-and-recover-from-a-failure}

Prepare some [temporary files](../protection/file-access.md) of your own. Let the Agent do three things with its own tools:

1. Read and write a permitted file
2. Change a read-only file
3. Read a denied file

Then look at the files from the host. Item 1 must succeed. Items 2 and 3 must be refused

| What you see | What to do |
| --- | --- |
| Login or the model fails in the ordinary environment | Repair the account or the model first. Do not copy a token into a test file |
| When protected, it cannot read a necessary state file or write the cache | Open only the necessary paths, start again, then do the permitted and the denied checks again |
| Certificate or proxy error | Find the inspection path. See [Network and PII](../protection/network-pii.md). Do not turn off certificate verification |
| Wrong process, or the old configuration is in use | End the old execution Host or server and open it again with the steps of that entry. A new chat can still use the old process |
| The entry is not supported, or the host does not have a necessary facility | Keep the error. Do not set `allow_fallback: true`. Do not use the configuration of a different platform |

After the check, end the process that runs the tools. For the files and the authorization that stay, see [Sessions and cleanup](../protection/lifecycle.md). For more cases, see [Troubleshoot first use](../getting-started/troubleshoot.md)

## What is protected and what is not {#locate-the-tools-that-actually-execute}

FinShield protects the process that runs the tools. Something that runs outside that process is not protected

DSH on Windows and macOS, and OpenCode Desktop on Windows: the execution Host is protected. The desktop UI only connects to it

```mermaid
flowchart LR
    U[Ordinary desktop UI] --> H[Protected execution Host]
    H --> T[Tools started here]
    U -. separate connection .-> E[Independent browser or MCP service]
```

`run` on macOS: the selected program starts in the compiled Seatbelt policy

```mermaid
flowchart LR
    S[Ordinary shell] --> F[FinShield selects wrapper]
    F --> A[Agent CLI in Seatbelt limits]
    A --> C[Tool child processes]
    A -. external request .-> E[Service outside this start]
```

Linux has its own bubblewrap and kernel requirements and does not use the macOS flow above. For Windows, see also the [Codex server diagram](codex.md#connect-the-codex-terminal-ui) and the [Claude CLI diagram](claude.md#start-claude-cli)

| Tool or dependency | What to check |
| --- | --- |
| The Agent's own read, search and edit tools | Find the process that opens the file. These tools use the permissions of that process and do not go through a shell |
| Shell, Python, Node, build tools, Git Bash | Check the program that runs, its child processes, libraries, work folder, cache folder and the file result. A shell that does not start is a compatibility failure, not a blocked file |
| IDE extension or Desktop Main | This is a different process. The command-line connection does not put an open IDE or UI into the sandbox |
| Browser automation | Find if the browser is a new one started in the protected range, or an external browser that is already open. The external browser uses its own permissions |
| stdio MCP | Check the server program, the launcher and the child processes, not only the tool list |
| An existing HTTP MCP, remote build service or daemon | A request to a service that is already running does not start it again with your limits. The service writes files and uses the network with its own permissions |

Records: [execution boundaries review](../reference/execution-boundaries-2026-12-07.md), [macOS record](../reference/macos-verification-2026-12-03.md#complete-agent-file-and-host-network-checks-through-run), [Windows record](../reference/windows-verification-2026-12-03.md#actual-agent-attempts), [MCP record](../reference/appcontainer-child-process-experiments.md)
