---
pageType: capability
---

# Agent security integration: FinShield developer guide

<a id="integration-overview"></a>

[中文](../../zh-CN/development/README.md)

For Agent security integration with FinShield, choose the route that matches your application: an existing Agent plugin, a CLI launch of your own command, a desktop host integration, or a PII extension for selected request text. Match the Agent form, operating system and versions before you start; check process protection and request inspection separately.

| I want to | Open this page |
| --- | --- |
| Protect an existing Agent, wrap my own command with the CLI, or integrate a desktop host | [Integration routes & CLI example](integration-guide.md) |
| Run the CLI template on Windows with an authorized configuration, and check file permissions | [Windows CLI integration example](integration-cli-example.md) |
| Give an AI coding agent the documents, environment, and task, then check the generated steps and record the actual result | [Integrate with AI](ai-integration.md) |
| Separate supported, experimental, and internal options, and check defaults, precedence, and activation | [CLI and configuration reference](../reference/cli-configuration.md) |
| Check the Agent form, the operating system, and the version scope | [Compatibility](../agents/compatibility.md) |
| Extend sensitive-data detection and redaction | [Developer kit](https://finshield.finogeeks.club/en/development/pii.html), [protocol](https://finshield.finogeeks.club/en/development/pii-protocol.html), [product integration](https://finshield.finogeeks.club/en/development/pii-integration.html), [debugging](https://finshield.finogeeks.club/en/development/pii-debugging.html), [redactor example](https://finshield.finogeeks.club/en/development/pii-redactor.html) |
| Discuss team deployment, enterprise management, or a specific integration | See [enterprise solutions](../enterprise/README.md), and contact Finogeeks to confirm the delivery scope |

## Security boundaries

- For network restrictions, see [Windows network isolation and WFP](../architecture/windows-network.md)
- For desktop interaction restrictions, see [Windows desktop interaction and Job UI](../architecture/windows-job-ui.md)
- For request inspection and redaction, see [Inspector network and content inspection](../architecture/inspector.md)
- For current plugin defaults and configuration changes, see [Plugin default protection](../protection/defaults.md) and [Change and apply settings](../protection/configuration.md)
- Check installation, permission preparation, actual process protection, and content inspection separately
- A component or an option in the source is not necessarily an integration interface that your product release supports. Check the support scope of that release

## Extend PII

The [Windows PII developer kit](https://github.com/finogeeks/finsafe/blob/main/pii-plugins/README.md) keeps the SDK, the protocol, the examples, and the local workbench together. Follow its [debugging guide](https://github.com/finogeeks/finsafe/blob/main/pii-plugins/docs/debugging.md) for the development steps

A PII detection or redaction plugin extends content processing. It is a different job from an Agent integration plugin. Match the kit version to the product version, and check whether real requests reach inspection

Commercial plugin use needs written permission first. See the [kit license](https://github.com/finogeeks/finsafe/blob/main/pii-plugins/LICENSE)
