---
pageType: capability
---

<a id="plugin-default-protection"></a>

# AI agent plugin default permissions: DSH and OpenCode on Windows

[中文](../../zh-CN/protection/defaults.md)

FinShield’s Windows plugins for DeepSeek Harness (DSH) and OpenCode protect selected folders with path rules. The baseline permits broad writes, while host networking leaves destination filtering and PII inspection off. For other Agents, macOS and Linux, check [Compatibility](../agents/compatibility.md) and [Records by platform](README.md#compare-protection-by-platform).

## At a glance

| Item | Default | Meaning |
| --- | --- | --- |
| File baseline `filesystem_coverage.root` | `read_write` | Paths outside the workspace are not all denied. Also check the explicit folder rules and the real Windows permissions |
| Sensitive folders | `deny`, `read_only` | These rules limit read, change or delete on the matching paths |
| Network `network.mode` | `host` | Network access is the same as usual. The FinShield proxy, destination limits and model-content checks are off |
| `timeout_ms`, `memory_max`, `pids_max` | `max` | No finite run time, memory limit or process-count limit. Platform permissions and limits still apply |
| Recycle Bin `$Recycle.Bin` | `access: host` | Host Recycle Bin behavior stays. This is not a rule that denies the Recycle Bin |

These defaults are not a reason to loosen a stricter configuration that you already have. For resource fields and entry limits, see [Configuration explained](configuration.md)

## Which process is protected {#which-processes-are-protected}

The DSH and OpenCode plugins protect the Agent execution Host and the matching controlled execution paths. Desktop Main, ordinary updaters and other applications on the computer do not all enter the same sandbox

## Folders denied by default {#data-directories-denied-by-default}

By default, the protected Agent cannot read or change these folders. The DSH and OpenCode configurations use the same rules

Environment variables mean the current Windows user or system locations. A rule covers that folder and everything under it. Check a non-default location on its own

| Category | Listed folders or application data |
| --- | --- |
| Developer and cloud credentials | `.ssh`, `.aws`, `.gnupg` and `.kube` under `%USERPROFILE%`. `gcloud` and `GitHub CLI` under `%APPDATA%` |
| Browser data | Listed user-profile folders for Chrome, Edge, Firefox, Brave, Opera, Vivaldi, QQ Browser, Sogou and 360 Browser |
| Password managers | Bitwarden desktop, the CLI, and the listed Microsoft Store data location |
| Messaging and collaboration | Listed local-data folders for QQ, QQNT, WeChat 3, WeChat 4, WeCom, DingTalk, Feishu, Lark, Teams, Slack and Signal, plus some Store locations |
| Mail data | Outlook local data, the default Outlook archive folder, and Thunderbird Profiles |
| Messaging files in the default Documents folder | `Tencent Files`, `WeChat Files`, `WXWork`, `WXWork Files` and `xwechat_files` under `Documents` |

Two examples. A private key saved in `D:\MyKeys` is outside the rule for `%USERPROFILE%\.ssh`. The browser rule is not a rule for every file with `cookie` in its name

## Read-only and writable folders

| Folder | Default |
| --- | --- |
| FinSAFE install folder, configuration folder and some runtime-data folders | Read-only, so a protected execution process has less chance to change the protection components or the configuration |
| `%APPDATA%\Microsoft`, `%LOCALAPPDATA%\Microsoft`, `%ProgramData%\Microsoft` | Read-only. A more specific deny rule inside these folders still applies |
| DSH runtime data, the default workspace and the Node temporary folder | Writable, so DSH can keep working |
| OpenCode cache, configuration, data, state, install folder and default workspace | Writable, so OpenCode can keep working |
| DSH plugin install root, and the stable parent of the selected OpenCode native version | Read-only |

Compatibility paths resolve for the real installation and the real user. An absolute path on one computer is not a fixed location for every installation

## Not protected by default

With the default configuration, these actions can still succeed

- Create, overwrite, move or delete files in a location that allows writes. Read-only and deny rules apply only to the paths that they list. The sandbox does not restore a file that was changed or deleted
- Read data that no deny rule covers, when Windows permissions allow the read. Neither default has a general `.env` file-name deny
- Reach a model, a website or another service through the host network. The default does not block by category, such as "dangerous site", "cloud drive" or "social site"
- Send file content that the rules allow, or sensitive text that you type, to the model. File rules and outbound checks are separate controls
- Do the action yourself, or in an ordinary application, outside the protected execution process. A connected plugin does not put the whole computer under the same rules

For important data, check the read and write scope, the network targets and the content checks together. See [Network access, exfiltration and PII](network-pii.md)

## Controls that you enable separately {#enable-separately}

| Need | What you do |
| --- | --- |
| Only the project may be changed | Use [task permissions](file-access.md#task-permissions) and an entry that can set them. A workspace grant leaves the broad write baseline in place |
| Limit targets or inspect outgoing text | Set the supported network and inspection path, TLS trust, and the detector and action. Then [check what was actually received](network-pii.md#verify-that-original-content-was-not-sent). Host mode leaves these controls off |
| A finite run time or resource limits | Choose a supported finite [resource field](resource-limits.md) and check the effect on your platform. `max` is not a spending limit |
| Keep records of operations or conversations | Use a delivered [record interface](records.md) and a retention policy. Protected status does not turn on a full audit or conversation retention |

Readable files, environment variables, existing sign-in sessions and allowed remote actions each have their own scope. Default path rules do not remove credentials that another channel already gave you

Use the workflow that this entry supports. Do not guess a setting

## Where the defaults come from

This page follows the configuration in the public repository. Saved settings, the effective policy, authorization and the running process are four different things. See [Configuration explained](configuration.md)

A path denial, the decision on outgoing content and the authorization of the remote service happen at different boundaries. See [Execution boundary](../architecture/README.md#execution-boundaries) and [Data, credentials and records](../architecture/README.md#data-flows)

- [DSH bundled Candidate YAML](https://github.com/finogeeks/finsafe/blob/main/integrations/dsh/windows/policy/candidate.yaml)
- [OpenCode bundled Candidate YAML](https://github.com/finogeeks/finsafe/blob/main/integrations/opencode/windows/policy/candidate.yaml)
- [DSH operations](https://github.com/finogeeks/finsafe/blob/main/integrations/dsh/windows/OPERATIONS.md)
- [OpenCode plugin README](https://github.com/finogeeks/finsafe/blob/main/integrations/opencode/windows/README.md)

These YAML files explain the public defaults. Do not use them to replace the active configuration

After an upgrade, record the version and check again with your own test files. See [Verify that your protection takes effect](verify.md) and [Task permissions and file access](file-access.md). Check another Agent, a personal edition and an enterprise configuration separately

> **Limits**
>
> - This page describes the bundled configuration. It is not the effective configuration and authorization on your computer
> - Installed, authorized, "reopen needed" and "this process is protected" are different states. After you install and reopen, look at the real protection state and do the [allow and deny check](verify.md#verify-permission-scope). An open desktop window and a protected execution process are different states
