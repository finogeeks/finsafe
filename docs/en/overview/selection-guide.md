---
pageType: capability
---

<a id="finshield-a-built-in-sandbox-docker-or-a-model-gateway-which-do-you-need"></a>

# AI agent sandbox comparison: choose by execution path

Describes FinShield 0.11.87 on Windows x64, and command-line version 0.11.48 on macOS (Apple Silicon) and Linux (x86_64).

[中文](../../zh-CN/overview/selection-guide.md) · [Documentation](../README.md)

Start an AI agent sandbox comparison with the task’s execution path and the operations you need to limit. Use FinShield for supported processes that need existing local tools and files, or a container for work packaged to run inside it; check the documented coverage of any built-in sandbox. A model gateway handles routed model requests, while online services still enforce their own account permissions.

## What each tool controls

| Tool | Controls | Does not control |
| --- | --- | --- |
| [FinShield](../protection/README.md) | Which local files, system objects and resources the Agent's protected processes can use | The desktop UI, applications started outside FinShield and remote services |
| Sandbox built into the Agent | The execution path documented for your Agent version | Tools outside that path. Check where your tools, child processes and MCP servers run. |
| Container ([Docker Engine](https://docs.docker.com/engine/security/)) | Processes inside the container | Mounts, privileges, outbound connections and credentials need their own settings. |
| Model gateway (e.g., [Cloudflare AI Gateway](https://developers.cloudflare.com/ai-gateway/)) | Logging, caching and rate limits for model requests routed through it | Local files and processes, or model requests sent by another route |

## Which one to use

| Your situation | Use | Check first |
| --- | --- | --- |
| The Agent needs files, tools and applications already on your computer | FinShield through a supported entry | Find your Agent and platform in the [compatibility matrix](../agents/compatibility.md). |
| The job can start in a clean environment on a server each time | A container or virtual machine | Which mounts, privileges and outbound connections the job needs |
| You need to see model requests or limit their rate | A model gateway alongside your execution controls | Does every model request go through the gateway? |
| The Agent uses a remote repository, mail or another online service | Account permissions on that service | Check the Agent's account whichever tool you use. |

Your Agent's built-in sandbox can be enough if it enforces the limits you need for every tool the task uses. See the [Windows results for four Agents with and without FinShield](README.md#evaluation-results).

## Use them together

Each tool controls only the operations that pass through it. For example, the Agent can approve a tool call, FinShield limits the files and resources its protected process can use, and the remote service decides what the Agent's account can do. See the [FAQ on combining controls](../reference/faq.md#finshield).

> **Limits**
>
> - FinShield controls differ on Windows, macOS and Linux. Before choosing it, [check the controls for your platform](README.md#what-finshield-controls).
>
> Test details: [Windows](../reference/windows-verification-2026-12-03.md), [macOS](../reference/macos-verification-2026-12-03.md) and [Linux](../reference/linux-verification-2026-12-03.md).

## Next steps

- [Install FinShield](../getting-started/install.md).
- [Try the protection](../getting-started/demos.md).
- [Check your own setup](../protection/verify.md).
