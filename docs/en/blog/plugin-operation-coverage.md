# Which operations are protected after installing a FinShield plugin?

[中文](../../zh-CN/blog/plugin-operation-coverage.md) · [Technical blog](README.md)

**FinShield controls operations performed by the execution processes covered by the selected integration and its effective policy. Installing a plugin, or seeing “protected,” does not establish that every file tool, Shell, MCP server, browser or request is covered.** Start with the process that performs the operation, then follow any service or request it calls.

<p class="blog-meta">Public-source analysis and existing records · 2026-12-07 · No new product trials</p>

## The execution Host is the useful starting point

The two released Windows Desktop plugins below connect FinShield to an execution **Host**, the backend that runs Agent tools. The desktop UI is a separate component. These diagrams explain the documented routes; they are not new process captures. Scope: public plugin source/package **0.11.87**, reviewed at [a8a9dc5](https://github.com/finogeeks/finsafe/tree/a8a9dc5aa66df8cbdf761d327339f9a6931480bc). They do not transfer to macOS, Linux or another Agent form.

### DSH Desktop on Windows

The [DSH plugin guide](../agents/dsh.html) specifies Windows x64, DSH `>=0.2.1-rc.5 <0.3.0` and Node `>=24.9.0`. Its [desktop entry](https://github.com/finogeeks/finsafe/blob/a8a9dc5aa66df8cbdf761d327339f9a6931480bc/integrations/dsh/windows/src/desktop.js) loads the DSH runtime and observes the current token; [activation](https://github.com/finogeeks/finsafe/blob/a8a9dc5aa66df8cbdf761d327339f9a6931480bc/integrations/dsh/windows/updater/common/activation.js) distinguishes an existing AppContainer process from one needing preparation and startup handoff. That is source evidence about entry selection, not a log of every DSH tool.

```mermaid
flowchart LR
    U[DSH Desktop UI outside execution boundary] --> H[DSH execution Host / Node runtime]
    P[Plugin and ordinary updater] -. prepare / observe Host identity .-> H
    H --> F[Native file tool if executed in Host]
    H --> S[Shell / PowerShell]
    S --> C[Python / Node / build children]
    H --> M[Local stdio MCP if launched here]
    H -. service request .-> E[Existing browser / HTTP MCP outside boundary]
    H -. outbound request .-> N[Host network / external API]
```

The intended confinement is Windows AppContainer and the prepared FinShield policy on the execution Host and covered children. A native tool opening files inside that Host uses its permissions directly; it need not start PowerShell. A tool implemented elsewhere needs separate attribution. The [canonical execution guide](../agents/README.md#locate-the-tools-that-actually-execute) owns that distinction and the supported setup.

### OpenCode Desktop on Windows

The [OpenCode plugin guide](../agents/opencode.html) targets Desktop/SDK **2.3.0**; separate 2.3.2 installed-exit evidence is not full tool acceptance. The public [Host code](https://github.com/finogeeks/finsafe/blob/a8a9dc5aa66df8cbdf761d327339f9a6931480bc/integrations/opencode/windows/src/host.js) checks that the native Host PID matches the business Host. Its status reads the actual native identity and omits protected fields when that query fails. [Desktop attachment](https://github.com/finogeeks/finsafe/blob/a8a9dc5aa66df8cbdf761d327339f9a6931480bc/integrations/opencode/windows/src/desktop.js) also handles a reused service. A new window or chat can therefore still use an existing Host.

```mermaid
flowchart LR
    U[OpenCode Desktop Main / UI outside sandbox] --> H[Connected execution Host / backend runtime]
    P[Plugin / native handoff] -. retain Main and replace Host .-> H
    H --> F[Native file tool if executed in Host]
    H --> S[Shell]
    S --> C[Tool child processes]
    H --> M[Local stdio MCP if launched here]
    U -. independent connection .-> B[Existing browser outside sandbox]
    H -. RPC .-> E[HTTP MCP / daemon outside sandbox]
    H -. outbound request .-> N[Host network / external API]
```

The protected component is the connected execution Host, while Desktop Main remains ordinary. The [configuration activation guide](../protection/configuration.md#activation-scope) distinguishes preparation and reopening from policy changes on existing processes or connections. Source logic and a protection indicator cannot establish when every old child or connection adopted a new rule.

## Follow each operation to its actual executor

| Operation | Process or service to identify | What remains separate |
| --- | --- | --- |
| Native read, search, edit | Process opening the file; potentially the Host itself | A Shell result does not verify another native tool. No universal per-tool acceptance is present in the reviewed inventory |
| Shell and descendants | Actual shell executable, Python/Node/build children, identity and effective grants | Successful initialization is compatibility evidence; it does not establish every child operation or tree-cleanup behavior |
| Local stdio MCP | The launched server process and any descendants | Discovery is not a tool call. A server launched outside the protected chain is not covered merely by its client |
| HTTP MCP or build daemon | Existing local or remote server with its own identity | Caller connection permission does not constrain the server's files, credentials or remote actions |
| Browser tool | A new covered browser child, or an already running browser controlled over a connection | Connecting to a browser does not move it into AppContainer; its profile, downloads and authenticated actions need their own boundary |
| Model, tool HTTP or UI request | The component opening the connection and the route to the destination | A Host indicator does not prove that UI traffic or a separate service's requests pass through an Inspector |

These are the [#106 integration boundaries](../agents/README.md) and [#127 evidence gaps](../reference/execution-boundaries-2026-12-07.md#tool-coverage), not an additional installation procedure. Other entries, including the [Kilo test plugin](../agents/kilo.html), Hermes Desktop launcher and CLI wrappers, keep their own version and acceptance scope in the [matrix](../agents/compatibility.md). A Windows Desktop result cannot establish macOS/Linux plugin support.

## A file boundary and a request boundary can differ

The bundled [DSH](https://github.com/finogeeks/finsafe/blob/a8a9dc5aa66df8cbdf761d327339f9a6931480bc/integrations/dsh/windows/policy/candidate.yaml) and [OpenCode](https://github.com/finogeeks/finsafe/blob/a8a9dc5aa66df8cbdf761d327339f9a6931480bc/integrations/opencode/windows/policy/candidate.yaml) Candidates declare `filesystem_coverage.root: read_write`, named exceptions and `network.mode: host`. They are policy inputs; the selected installation's Effective policy and authorization determine the running boundary. The default is not workspace-only isolation. Host networking does not activate FinShield destination filtering, TLS inspection or PII redaction. See [plugin defaults](../protection/defaults.md).

```mermaid
flowchart LR
    F[File accessible to actual executor] --> T[Tool result / selected model text]
    T --> R{Actual request route}
    R --> H[Plugin host-network default]
    H --> X[External service with separate authorization]
    R -. separately configured inspectable route .-> I[Proxy / supported TLS / Inspector policy]
    I --> X
```

**Hypothetical example:** a covered file tool reads `report-synthetic.txt` from a permitted writable folder. A Shell tool then POSTs that text to an allowed service. File confinement can be working while that upload remains permitted by host networking. If an external browser performs the upload instead, the browser's own identity and route apply. Neither situation is a new observed FinShield result. The existing [file/content](file-permissions-and-content-inspection.md), [PII delivery](pii-detection-and-delivery.md) and [website restrictions](website-restrictions-and-disclosure.md) articles explain the additional content and receiving-service questions.

## What the earlier records actually establish

The [AppContainer article](appcontainer-child-processes.md) retains Windows 11 23H2, FinShield **0.11.72**, 29 mechanism cases and six execution-entry flows. Its AgentScope **2.0.12** and OpenCode **1.19.6** MCP rows initialized, discovered and closed services; they did not invoke MCP tools or complete a model task. The [Git Bash article](msys-git-bash-compatibility.md) retains the November 30 **0.11.72** campaign, compatibility MSYS DLL and differing authorization conditions. CodeBuddy **2.187.0** completed the named model-driven Bash task; the other component entries do not become complete Agent results.

The [December 3 macOS Codex record](../reference/macos-verification-2026-12-03.md#complete-agent-file-and-host-network-checks-through-run) has a separate complete-task result under an explicit host-network `run` policy: archive **0.11.85**, executable **0.11.48**, Codex **0.152.0**. The Windows Codex attempt failed authentication before tools; the public Linux x64 record has no authenticated Agent task. Those records supply no new acceptance for either Desktop plugin above.

Use the [platform and entry guide](../agents/README.md#select-a-platform-and-a-launch-route) to select the delivered route. Rely on the intersection of the covered executor, its effective permissions and the independently recorded operation; keep missing native-tool, browser, MCP and request evidence unverified.

The companion [worktree](worktree-protection-boundaries.md) and [built-in sandbox](built-in-sandbox-boundaries.md) articles apply the same executor-based reasoning to separate checkouts and per-command confinement.
