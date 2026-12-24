---
pageType: reference
---

# Agent security resources: FinShield references and records

<a id="reference"></a>

[中文](../../zh-CN/reference/README.md)

<a id="reference-and-support"></a>

FinShield’s Agent security resources link setup and configuration references to dated protection and performance records. For commands available on your machine, start with `finsafe help`. For a protection result, look for a record that matches your version, platform and launch entry.

| Question | Where to start |
| --- | --- |
| New to AI, Agents or sandboxes? | [Background questions](background-questions.md) explains the concepts. [Common questions](faq.md) covers FinShield itself |
| Which public source answers a question? | [Collection & public sources](collection.md) maps 50 questions to the pages that own the answers and the original sources. [Blog reading paths](../blog/README.md#reading-paths) connects articles to guides and records |
| Which version do I need? | Get installers from [releases](https://github.com/finogeeks/finsafe/releases/latest). Check the Agent and entry in the [compatibility matrix](../agents/compatibility.md). Look up older changes in [release history](https://github.com/finogeeks/finsafe/releases) |
| Where do I report a problem? | See [installation troubleshooting](../getting-started/troubleshoot.md#get-help), [Codex](../agents/codex.md#troubleshooting) or [Claude](../agents/claude.md#troubleshooting). Report the version and redacted observations through [public intake](https://github.com/finogeeks/finsafe/issues/new/choose). Use support for sensitive reports |

<a id="enterprise-governance-whitepaper"></a>

## Governance and technical whitepapers

The [enterprise information security governance whitepaper](../resources/agent-security-governance.md) is for teams planning pilots and evaluations. The November 2026 edition includes PDF previews, downloads and full HTML text in English and Chinese. For historical mechanisms, evaluation methods and cases, read the [technical archive](https://github.com/finogeeks/finsafe/blob/f7f9c4194cf0188d8b9e9990551a04f124a62ee1/docs/en/reference/whitepaper.md).

<a id="advanced-configuration-and-cli"></a>

## CLI, configuration and diagnostics

The [CLI and configuration reference](cli-configuration.md) distinguishes supported, experimental and internal parameters and lists their entries and defaults. If your interface has no setting, look up the supported command for your release. Then [change and apply settings](../protection/configuration.md) and check the running process.

If an operation fails or a log is missing, [Records and diagnostics](../protection/records.md) leads to the manual collection steps for each platform. Redact the evidence before sharing it. Check [Stop, update and uninstall](../protection/lifecycle.md) before removing task files or native components.

<a id="child-process-compatibility-experiments"></a>

## Protection results and compatibility experiments

| What to check | Record |
| --- | --- |
| Files, networking, resource limits and performance | [Verification evidence](verification.md) distinguishes Windows, macOS and Docker linuxkit results, and identifies gaps for native Linux and other Agents. To [check your own installation](../protection/verify.md), try one permitted operation and one restricted operation |
| Which value reached the receiver after a PII finding? | The [PII delivery and approval record](pii-delivery-2026-12-07.md) covers actions and receipt in the Windows local demo. Real Agents, HTTPS, tool results and retention each need evidence from those paths |
| Can child processes communicate? | The [AppContainer article](../blog/appcontainer-child-processes.md) explains where calls stopped. The [experiment record](appcontainer-child-process-experiments.md) gives results and public sources for native AC, MXC and FinShield by environment |

<a id="ai-readable-documentation"></a>

## Read documentation with a tool

Choose a language at the [language index](https://finshield.finogeeks.club/llms.txt), then open the [English topic index](https://finshield.finogeeks.club/en/llms.txt) for Markdown. Tools can select a page by route from the [machine catalog](https://finshield.finogeeks.club/docs.json). For AI-assisted integration, see the [integration task example](../development/ai-integration.md) and [developer topic index](https://finshield.finogeeks.club/en/development/llms.txt).

The [full text bundle](https://finshield.finogeeks.club/en/llms-full.txt) contains current documentation and links to original sources. The exports and website use the same sources. Search indexing and model citations depend on the service.
