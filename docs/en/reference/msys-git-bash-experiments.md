---
pageType: record
---

# Agent Git Bash: Windows sandbox experiment records

<a id="git-bash-and-appcontainer-experiment-record"></a>

[中文](../../zh-CN/reference/msys-git-bash-experiments.md) · [Back to article](../blog/msys-git-bash-compatibility.md)

Agent Git Bash experiments compare ordinary processes, native AppContainer (AC), MXC and FinShield on Windows, using the November 30, 2026 records. The main matrix has 66 invocations per environment, 264 in total. Expanding the four-channel Python diagnostic gives 69 checks and 276 result cells. The current summary uses each check’s latest valid verification; FinShield’s Bash version check uses the user-requested single retest. Original historical records are retained.

## Current results

|Scope|Ordinary process|Native AC|MXC 1.0.1|FinShield 0.11.72|
|---|---:|---:|---:|---:|
|MSYS and Agent Shell|20/20|0/20|0/20|20/20|
|Agent component entries|9/9|0/9|0/9|9/9|
|Python and Node.js mechanisms|30/30|1/30|0/30|30/30|
|Initialization diagnostics|6/6|3/6|0/6|6/6|
|Python channels|4/4|2/4|0/4|4/4|
|Total|69/69|6/69|0/69|69/69|

Counts indicate checks meeting their functional and identity conditions. Expected errors, nonzero exits, timeout handling and cancellation are assessed against their own criteria. MXC’s four Python channels produced no individual results and are explicitly marked unavailable. Entry failures and timeouts do not establish a failure inside a particular function.

## Versions and preparation

|Item|Condition|
|---|---|
|Windows|11 23H2, build 22631|
|FinShield|0.11.72|
|MXC|Official SDK 1.0.1; appcontainer-dacl|
|CodeBuddy|CLI 2.187.0; DeepSeek API; deepseek-flash|
|Hermes|v0.23.5|
|AgentScope / DSH / OpenCode|2.0.12 / 0.2.2-rc.5 / 1.19.6|
|Python / Node.js|CPython 3.14.7; existing Agent environments and initialization diagnostics use Python 3.12.10 / Node.js 24.22.1|
|Git package|2.56.1+1|

Ordinary processes, native AC and MXC use the original MSYS DLL. FinShield uses the same Git package version with the released compatibility DLL. The original DLL SHA-256 is 2a89b7c31b323c42e2fb37900af087aeb27417694e630a210bc75b0369410bc7; the compatibility DLL SHA-256 is 0ccbad23f894636d1644704396e943b8e3fa95c40680007fb4ef28a514b18b49. Its provenance references the [upstream MSYS adaptation](https://github.com/git-for-windows/msys2-runtime/pull/148) and fixed commit 903a8450767c9a4b6b66c7bca5443a608f16940a.

Native AC uses the existing zero-capability experimental identity and directory grants. MXC has Node directory read/execute preparation but no additional drive-root or NUL authorization. FinShield uses the existing effective configuration. These are different security policies; the tables compare functional outcomes under the recorded conditions.

## MSYS and Agent Shell

|Case|Ordinary process|Native AC|MXC|FinShield|
|---|---|---|---|---|
|`agent.codebuddy-shell`|Pass|Fail (identity unconfirmed)|Fail (identity unconfirmed)|Pass|
|`agent.hermes-shell`|Pass|Timeout (identity unconfirmed)|Timeout (identity unconfirmed)|Pass|
|`bash.version`|Pass|Fail|Timeout (identity unconfirmed)|Pass|
|`bash.builtin`|Pass|Fail|Timeout (identity unconfirmed)|Pass|
|`bash.external`|Pass|Fail|Timeout (identity unconfirmed)|Pass|
|`bash.subshell`|Pass|Fail|Timeout (identity unconfirmed)|Pass|
|`bash.command-substitution`|Pass|Fail|Timeout (identity unconfirmed)|Pass|
|`bash.pipeline`|Pass|Fail|Timeout (identity unconfirmed)|Pass|
|`bash.redirect-eof`|Pass|Fail|Timeout (identity unconfirmed)|Pass|
|`bash.background-wait`|Pass|Fail|Timeout|Pass|
|`bash.nested-shell`|Pass|Fail|Timeout (identity unconfirmed)|Pass|
|`bash.environment`|Pass|Fail|Timeout|Pass|
|`bash.nonzero`|Pass|Fail|Timeout|Pass|
|`bash.logic`|Pass|Fail|Timeout|Pass|
|`bash.space-unicode-path`|Pass|Fail|Timeout|Pass|
|`bash.cwd`|Pass|Fail|Timeout (identity unconfirmed)|Pass|
|`bash.python`|Pass|Fail|Timeout (identity unconfirmed)|Pass|
|`bash.node`|Pass|Fail|Timeout (identity unconfirmed)|Pass|
|`python.bash`|Pass|Fail|Timeout (identity unconfirmed)|Pass|
|`node.bash`|Pass|Fail (identity unconfirmed)|Timeout (identity unconfirmed)|Pass|

## Agent component entries {#agent-components}

|Case|Ordinary process|Native AC|MXC|FinShield|
|---|---|---|---|---|
|`agent.agentscope-command`|Pass|Fail|Timeout|Pass|
|`agent.agentscope-mcp`|Pass|Fail|Timeout|Pass|
|`agent.hermes-terminal`|Pass|Timeout|Timeout|Pass|
|`agent.hermes-long-lived`|Pass|Timeout|Timeout|Pass|
|`agent.dsh-host`|Pass|Entry failed|Timeout|Pass|
|`agent.dsh-powershell`|Pass|Entry failed|Timeout|Pass|
|`agent.dsh-bash`|Pass|Entry failed|Timeout|Pass|
|`agent.opencode-shell`|Pass|Entry failed|Timeout|Pass|
|`agent.opencode-mcp`|Pass|Entry failed|Timeout|Pass|

## Python and Node.js mechanisms

|Case|Ordinary process|Native AC|MXC|FinShield|
|---|---|---|---|---|
|`python.popen-pipe`|Pass|Fail|Timeout (identity unconfirmed)|Pass|
|`python.popen-merged`|Pass|Fail|Timeout (identity unconfirmed)|Pass|
|`python.popen-inherit`|Pass|Fail|Timeout (identity unconfirmed)|Pass|
|`python.popen-ignore`|Pass|Fail|Timeout (identity unconfirmed)|Pass|
|`python.asyncio-exec`|Pass|Fail|Timeout (identity unconfirmed)|Pass|
|`python.asyncio-shell`|Pass|Fail|Timeout (identity unconfirmed)|Pass|
|`python.duplex`|Pass|Pass|Timeout (identity unconfirmed)|Pass|
|`python.stream`|Pass|Fail|Timeout (identity unconfirmed)|Pass|
|`python.bulk`|Pass|Fail|Timeout (identity unconfirmed)|Pass|
|`python.multiprocessing`|Pass|Fail|Timeout (identity unconfirmed)|Pass|
|`python.nested-cmd`|Pass|Fail|Timeout (identity unconfirmed)|Pass|
|`python.nested-pwsh`|Pass|Fail|Timeout (identity unconfirmed)|Pass|
|`python.nested-bash`|Pass|Fail|Timeout (identity unconfirmed)|Pass|
|`python.cross-node`|Pass|Fail|Timeout (identity unconfirmed)|Pass|
|`python.missing-program`|Pass|Fail|Timeout (identity unconfirmed)|Pass|
|`python.nonzero-exit`|Pass|Fail|Timeout (identity unconfirmed)|Pass|
|`python.timeout`|Pass|Fail|Timeout (identity unconfirmed)|Pass|
|`python.cancel`|Pass|Fail|Timeout (identity unconfirmed)|Pass|
|`node.spawn-pipe`|Pass|Entry failed|Timeout (identity unconfirmed)|Pass|
|`node.spawn-inherit`|Pass|Entry failed|Timeout (identity unconfirmed)|Pass|
|`node.spawn-ignore`|Pass|Entry failed|Timeout (identity unconfirmed)|Pass|
|`node.exec`|Pass|Entry failed|Timeout (identity unconfirmed)|Pass|
|`node.exec-file`|Pass|Entry failed|Timeout (identity unconfirmed)|Pass|
|`node.fork-ipc`|Pass|Entry failed|Timeout (identity unconfirmed)|Pass|
|`node.duplex`|Pass|Entry failed|Timeout (identity unconfirmed)|Pass|
|`node.stream`|Pass|Entry failed|Timeout (identity unconfirmed)|Pass|
|`node.bulk`|Pass|Entry failed|Timeout (identity unconfirmed)|Pass|
|`node.cross-python`|Pass|Entry failed|Timeout (identity unconfirmed)|Pass|
|`node.missing-program`|Pass|Entry failed|Timeout (identity unconfirmed)|Pass|
|`node.nonzero-exit`|Pass|Entry failed|Timeout (identity unconfirmed)|Pass|

## Initialization diagnostics

|Case|Ordinary process|Native AC|MXC|FinShield|
|---|---|---|---|---|
|`diagnostic.node-eval-inherit`|Pass|Pass|Timeout (identity unconfirmed)|Pass|
|`diagnostic.node-eval-pipe`|Pass|Timeout|Timeout (identity unconfirmed)|Pass|
|`diagnostic.node-eval-ipc`|Pass|Timeout|Timeout (identity unconfirmed)|Pass|
|`diagnostic.bootstrap-event-loop`|Pass|Pass|Timeout (identity unconfirmed)|Pass|
|`diagnostic.bootstrap-socketpair`|Pass|Pass|Timeout (identity unconfirmed)|Pass|
|`diagnostic.bootstrap-asyncio-pipe`|Pass|Fail|Timeout (identity unconfirmed)|Pass|

## Python channels

|Case|Ordinary process|Native AC|MXC|FinShield|
|---|---|---|---|---|
|`channel.nul`|Pass|Fail|No channel result (identity unconfirmed)|Pass|
|`channel.anonymous`|Pass|Pass|No channel result (identity unconfirmed)|Pass|
|`channel.named-global`|Pass|Fail|No channel result (identity unconfirmed)|Pass|
|`channel.named-local`|Pass|Pass|No channel result (identity unconfirmed)|Pass|

## MSYS startup diagnostic {#msys-startup-diagnostic}

A separate diagnostic uses the system Git 2.51.0 original MSYS runtime and the same MXC SDK. After Node read/execute preparation, the actual Bash process is observed with an AC identity and stderr records:

~~~text
*** fatal error - NtCreateDirectoryObject(\BaseNamedObjects\msys-2.0S5-1888ae32e00d56aa): 0xC0000022
~~~

This error belongs to the Git 2.51.0 diagnostic and does not replace missing startup evidence in the Git 2.56.1+1 matrix. Its outer watchdog terminates the invocation after 15 seconds.

## Retest and evidence scope

The initial concurrent FinShield collection includes one Bash version query returning 0xC0000142. Five subsequent independent queries pass. The latest user-requested single retest takes about 0.344 seconds, exits with code 0, prints the version and matches the expected AC identity, with unchanged scripts, critical runtime files and effective configuration digests. The current version check is updated to pass; the historical anomaly is retained and its cause remains unconfirmed.

CodeBuddy performs one actual model-driven Bash tool call, with verified independent result files and working directory. Hermes Shell and the other nine component entries do not call a model. MCP verification covers initialization, discovery and closure, without tool invocation. This round does not verify the complete WorkBuddy desktop application or all security resource boundaries.

Completion records for ordinary processes, native AC and FinShield confirm that the full 23,509-input snapshot is unchanged. The scoped MXC round checks 58 source probes, copies, configuration and critical runtime files, anchored to the earlier complete manifest digest. Outer timeouts include preparation, SDK startup and target execution. Forced termination does not prove normal SDK temporary-permission cleanup. Test scripts are unchanged; no experiments are rerun for translation.

[Complete per-check CSV](https://github.com/finogeeks/finsafe/blob/main/examples/msys-git-bash/RESULTS-2026-11-30-FOUR-ENVIRONMENTS.csv) · [Public scripts and historical records](https://github.com/finogeeks/finsafe/tree/main/examples/msys-git-bash)
