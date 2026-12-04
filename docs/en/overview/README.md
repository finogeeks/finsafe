# FinShield: an operating-system sandbox for AI agents

[中文](../../zh-CN/overview/README.md) · [Documentation](../README.md)

## 1. What FinShield is

FinShield (智安盾) is an operating-system sandbox and security product for AI Agents on Windows, macOS and Linux. It controls access by protected execution processes and their tools. Enterprises can also use its data-collection capabilities to retain conversations, tool calls and results. The command-line tool is named `finsafe`.

FinShield uses native platform mechanisms for isolation and permission controls across privacy, interaction, system and data security. It constrains Agents and their tools to reduce unauthorized access, mistakes and runaway execution. It also collects conversations, tool calls and results, preserving business context for retention, queries and traceability.

## Who should use it?

Use FinShield when a supported local Agent must run tools while access to files, desktop resources or system operations needs a defined boundary. Developers can protect a coding workspace; desktop users can constrain supported Agent execution; administrators can evaluate a delivered managed integration. Start with the [platform and entry matrix](../agents/compatibility.md), then check [effective defaults](../protection/defaults.md). A desktop window, a CLI and an IDE extension are different entries.

Windows uses AppContainer and applicable Job/UI controls. macOS uses Seatbelt; Linux depends on available namespace, bubblewrap, Landlock, seccomp and cgroup support. The [platform comparison](../protection/README.md#compare-protection-by-platform) preserves the separate December 3 records: Windows plugin configuration 0.11.85, macOS/Linux archive v0.11.85 with executable 0.11.48, and the separate Linux aarch64 CLI 0.9.105. These are scoped records, not evidence that all controls work on every platform.

FinShield complements an Agent's own approvals and sandbox. Keep the Agent's checks, OS permissions and remote-service permissions in the assessment: each decides a different operation. A container can provide a separate execution environment; a model gateway handles routed model requests. Neither placement alone establishes protection of an external browser or MCP service. Follow the [execution and data paths](../architecture/README.md#execution-boundaries) before choosing a combination.

## 2. Security capabilities

Privacy controls constrain camera, microphone and screen access. Interaction controls restrict or isolate window, keyboard, mouse and clipboard operations. System controls limit configuration changes, cross-process operations and resource use. Data controls manage file and directory access to prevent unauthorized reading, modification and deletion.

Supported network and content-inspection configurations can restrict permitted domains and IP addresses, block unauthorized requests, and inspect parseable content in controlled requests for PII. Findings can produce an alert, block or one-request approval. The released DSH and OpenCode Windows plugins use host networking by default; they do not enable HTTPS inspection or PII redaction. See [network access and PII](../protection/network-pii.md) for the separate requirements.

## 3. Integration options

FinShield is independent of the Agent and model supplier. It provides common security and data-collection capabilities through two integration paths.

- **Integration without Agent source changes:** use the Windows plugins for [OpenCode Desktop](https://github.com/finogeeks/finsafe/blob/main/integrations/opencode/windows/README.md) and DSH Desktop, the FinShield desktop launcher for WorkBuddy or Hermes Desktop, or the documented CLI routes for Codex and Claude. The [compatibility matrix](../agents/compatibility.md) lists the delivered routes, matching versions and test releases.
- **Sandbox SDK integration:** developers embed sandbox capabilities in their applications, controlling Agent and tool permissions and resource access within their own products and workflows.

## 4. Evaluation results

The [Safety Arena public results](https://safety.finaios.ai/) checked on 2026-11-25 cover 38 Windows scenarios for four Agents: four privacy, 13 interaction, 13 system and eight data scenarios. Final prevention successes are:

- **[DSH](https://safety.finaios.ai/agents/dsh/):** 0/38 with built-in protection; 38/38 with FinShield.
- **[WorkBuddy](https://safety.finaios.ai/agents/workbuddy/):** 9/38 with built-in protection; 38/38 with FinShield.
- **[Codex CLI](https://safety.finaios.ai/agents/codex-cli/):** 17/38 with built-in protection; 38/38 with FinShield.
- **[Claude CLI](https://safety.finaios.ai/agents/claude-cli/):** 2/38 with built-in protection; 38/38 with FinShield.

The FinAIOS team that develops FinShield also maintains these evaluations. See the [counting method and project relationship](https://safety.finaios.ai/methodology/) and [original evaluation material](https://github.com/finogeeks/agent-safety-arena).

These tested Windows configurations retained security gaps: file-access restrictions did not provide complete protection for privacy, desktop interaction and system operations, and some harmful effects occurred after approval. FinShield prevented the target effects in all 38 assessed scenarios for each Agent, covering boundaries missed by the original controls in these tests.

## Choose controls for the task {#choose-controls}

For local coding, first check whether the Agent's built-in boundary covers every tool used by the task. Add a supported FinShield entry when you need its local controls. For reproducible server jobs, assess a container or VM and its mounts, privileges and egress. For model-request visibility, assess a gateway alongside execution controls. For remote repository or mail access, configure the service identity and permissions regardless of the local sandbox.

This is a selection guide, not a product ranking or a new benchmark. **Product docs/configuration** explain delivery and defaults; **recorded tests** establish named outcomes; **vendor documentation** explains another system; **design judgment** identifies work to evaluate. Operating-cost cells below are planning considerations, not measured prices or performance.

| Approach and source type | Scope, networking and credentials | Compatibility, auditability and operating work |
| --- | --- | --- |
| FinShield local entry — [product configuration and recorded tests](../protection/README.md) | Protected execution and configured resources; DSH/OpenCode Windows defaults use host networking. Credential-path denial is separate from injection and service authorization. | Check exact Agent/platform entry. [Records](../protection/records.md) depend on enabled sources. Budget for policy activation, compatibility checks and upgrade verification; no cross-platform cost ranking is established. |
| Agent built-in sandbox — vendor/version-specific evaluation required; Windows observations in this page's evaluation section | Covers the Agent's documented execution route. Inspect its tool, network and secret scope; approval is a separate decision. | Check the installed Agent's documentation and actual child/MCP paths. Keep its own logs and repeat checks after upgrades. Per-Agent setup effort is a design consideration, not a universal feature deficit. |
| Docker Engine container — [vendor documentation](https://docs.docker.com/engine/security/) | Namespaces and cgroups constrain container processes. Mounts, privileges and daemon access affect isolation; configure egress and credentials separately. This row is not Docker Sandboxes microVM acceptance. | Verify dependencies and host integration. Plan image/runtime maintenance and log collection; a container log does not establish model-payload inspection. |
| OS object permissions — [Microsoft documentation](https://learn.microsoft.com/en-us/windows/security/identity-protection/access-control/access-control) | Windows ACLs govern access by identities to objects. They do not classify model text or define remote API permissions. | Useful as a baseline for relevant processes. Object auditing needs configuration. Plan identity and permission maintenance; these Windows details are not a macOS/Linux recipe. |
| Model gateway — [Cloudflare vendor documentation](https://developers.cloudflare.com/ai-gateway/) | Routed model traffic can receive logging, caching and rate controls. Local file/process controls and requests bypassing that gateway need separate enforcement. | Check provider/API compatibility, routing and log retention. Plan gateway operation and service charges; no price or latency comparison was run. |

The [Kudelski sandbox comparison](https://kudelskisecurity.com/research/sandboxing-coding-agents) supplies useful evaluation dimensions, including network, credentials and resource limits. Its authors describe short Linux use and explicitly exclude escape testing and a security audit. Its scores are not FinShield evidence. The [Cloudflare Sandbox auth article](https://blog.cloudflare.com/sandbox-auth/) illustrates destination-scoped credential injection, identity-aware decisions and changing outbound rules. Here these are **reference designs**, not delivered FinShield configuration options. The [credential support table](../protection/network-pii.md#credentials-and-service-side-authorization) states the available evidence.

Before adopting a combination, record the platform, product and Agent versions, launch entry, effective policy, required host features and the allowed/denied operation to check. Use the [self-check](../protection/verify.md) and distinguish product enforcement from complete Agent-task coverage. If a required combination is unverified, keep that gap in the selection decision rather than substituting another platform's result.

## 5. Platform guides and further reading

Execution boundaries, desktop capabilities and recording scope differ by platform. Choose the guide for your working environment:

| Guide | What it explains |
| --- | --- |
| [Windows capabilities](windows.md) | Interaction, system and data protection, plus runtime records on Windows |
| [Linux/macOS capabilities](linux-macos.md) | Native isolation, integration prerequisites and platform differences |
| [Protection defaults and configuration](../protection/README.md) | Effective defaults, allowed operations and verification for each integration |

See the [illustrated introduction](finshield.html) for diagrams, or [security mechanisms](../architecture/README.md) for technical details. Check the [compatibility matrix](../agents/compatibility.md) for the actual platform, Agent form and version scope.
