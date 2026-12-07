# FinShield: an operating-system sandbox for AI agents

[中文](../../zh-CN/overview/README.md) · [Documentation](../README.md)

## What FinShield controls {#1-what-finshield-is}

FinShield uses operating-system sandboxes to restrict the files, system objects and other resources available to protected execution processes and their tools. Its command-line tool is named `finsafe`. Start by identifying the execution process you need to protect and the permissions it needs. Installing a plugin does not automatically apply the same controls to the desktop UI, existing external services or other tools.

Windows, macOS and Linux use different isolation mechanisms, integration routes and enforceable limits. For an existing Agent, select a route from the [compatibility matrix](../agents/compatibility.md). For your own command or application, start with the [application integration guide](../development/integration-guide.md).

## Who should use it?

Use FinShield when a supported local Agent must run tools while access to files, desktop resources or system operations needs a defined boundary. Developers can protect a coding workspace; desktop users can constrain supported Agent execution; administrators can evaluate a delivered managed integration. Start with the [platform and entry matrix](../agents/compatibility.md), then check [effective defaults](../protection/defaults.md). A desktop window, a CLI and an IDE extension are different entries.

Windows uses AppContainer and applicable Job/UI controls. macOS uses Seatbelt; Linux depends on available namespace, bubblewrap, Landlock, seccomp and cgroup support. The [platform comparison](../protection/README.md#compare-protection-by-platform) preserves the separate December 3 records: Windows plugin configuration 0.11.85, macOS/Linux archive v0.11.85 with executable 0.11.48, and the separate Linux aarch64 CLI 0.9.105. These are scoped records, not evidence that all controls work on every platform.

FinShield complements an Agent's own approvals and sandbox. Keep the Agent's checks, OS permissions and remote-service permissions in the assessment: each decides a different operation. A container can provide a separate execution environment; a model gateway handles routed model requests. Neither placement alone establishes protection of an external browser or MCP service. Follow the [execution and data paths](../architecture/README.md#execution-boundaries) before choosing a combination.


## Choose controls for the operations you need to restrict {#2-security-capabilities}

| Operation | Relevant controls | What to check |
| --- | --- | --- |
| Read, overwrite or delete files | File and directory access rules | Which actual paths the effective rules cover; writable files can still be deleted, and file controls do not provide backups |
| Interact with other windows, the clipboard or processes | Windows AppContainer, object access rules and Job/UI restrictions | Protected process, desktop mode and permitted interaction; these controls do not transfer directly to Linux/macOS |
| Run too long or consume too many resources | Timeout, memory, process-count and CPU fields | Platform, execution mode and observed results; a field does not prove enforcement on that platform |
| Connect to services or send sensitive text | Network policy and content inspection | Whether the request uses the configured route; HTTPS inspection and PII handling require separate setup and verification |

The published DSH/OpenCode Windows plugins do not restrict all writes to a workspace. They use a broad read/write baseline with deny rules for specific sensitive paths. Both use host networking by default, without HTTPS inspection or PII redaction. Read [protection defaults](../protection/defaults.md), then use the [configuration guide](../protection/configuration.md) to determine which controls your route applies.

## Choose an entry point for your platform and application {#3-integration-options}

| Environment | Publicly documented routes | Next step |
| --- | --- | --- |
| Windows desktop Agents | DSH and OpenCode plugins; FinShield desktop routes for WorkBuddy and Hermes | [Windows guide](windows.md): check application versions and the execution Host |
| Windows terminal Agents | Codex CLI and Claude Code CLI guides; Kilo CLI test plugin | [Compatibility matrix](../agents/compatibility.md): distinguish verified versions from test scope |
| macOS or Linux command-line workloads | Platform CLI and policy examples | [Linux/macOS guide](linux-macos.md): check host prerequisites and resource-limit differences |
| Your own command or desktop application | Generic CLI; native SDK integration with application adaptation | [Application integration guide](../development/integration-guide.md): prepare configuration and verify process and exit behavior |
| Additional sensitive-information rules | Windows PII development kit | [PII development kit](https://github.com/finogeeks/finsafe/blob/main/pii-plugins/README.md): check versions, the real request path and licensing |

Runtime records also depend on the integration path. Content inspection, original-text retention and processing before transmission have separate settings. A file sandbox does not automatically collect all conversations, and redacting outgoing text does not mean local originals have been deleted. For retention or auditing, check request and record coverage in the [network and PII guide](../protection/network-pii.md). For organization-wide delivery, use the [enterprise guide](../enterprise/README.md) to establish environment and pilot requirements.

## Published Windows evaluations {#4-evaluation-results}

The [Safety Arena](https://safety.finaios.ai/) results dated 2026-11-25 cover 38 Windows scenarios for four Agents: four privacy, 13 interaction, 13 system and eight data scenarios. Prevention successes were:

| Agent | Built-in protection | With FinShield |
| --- | --- | --- |
| [DSH](https://safety.finaios.ai/agents/dsh/) | 0/38 | 38/38 |
| [WorkBuddy](https://safety.finaios.ai/agents/workbuddy/) | 9/38 | 38/38 |
| [Codex CLI](https://safety.finaios.ai/agents/codex-cli/) | 17/38 | 38/38 |
| [Claude CLI](https://safety.finaios.ai/agents/claude-cli/) | 2/38 | 38/38 |

These results show that FinShield prevented the target operations in the tested configurations. They do not cover other platforms, application forms or subsequent versions. The FinAIOS team that develops FinShield maintains the evaluations; see the [counting method and project relationship](https://safety.finaios.ai/methodology/) and [original material](https://github.com/finogeeks/agent-safety-arena). Platform resource tests are recorded separately in the [configuration guide](../protection/configuration.md).

## Check the result after installation {#5-platform-guides-and-further-reading}

Start the target application with the [installation guide](../getting-started/install.md), then use your own fixtures to check both allowed and denied file operations. Test desktop, network or resource controls separately when you need them. Follow [protection verification](../protection/verify.md) for the checks; successful startup is only the beginning of compatibility testing.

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


For diagrams, see the [illustrated introduction](finshield.html). For how the system enforces restrictions, continue to [security mechanisms](../architecture/README.md).
