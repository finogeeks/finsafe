---
pageType: capability
---

<a id="网络外发数据与pii"></a>

# Agent 防外泄：网络与内容检查

[English](../../en/protection/network-pii.md)

FinShield 的 Agent 防外泄要分别核对网络模式、已开启的请求规则和受支持的内容检查路径。DSH 与 OpenCode Windows 插件默认使用宿主网络，不启用目标过滤或 PII 检查。

文件权限、外发请求规则和 PII 命中动作管的是任务中的不同环节。按入口选择[网站与请求规则](network-rules.md)和[敏感文本（PII）](pii.md)，再看自有接收端实际收到了什么。

## 先选择平台与入口 {#先选择平台与入口}

v0.11.85的macOS和Linux归档里，可执行文件是**0.11.48**。Windows上的Inspector演示用**0.11.85**。Windows外部处理器示例另有匹配的构建要求

| 入口 | 网络和目标 | 内容检查 | 凭据 |
| --- | --- | --- | --- |
| Windows DSH插件 | 随包`mode: host`，没有目标限制 | 默认没有代理、TLS检查、PII | 没有公开的凭据替换，也没有HTTP方法或路径编辑 |
| Windows OpenCode插件 | 随包`mode: host`，没有目标白名单 | 默认没有代理、TLS检查、PII | 与DSH插件相同 |
| Windows个人CLI或桌面，已配PII | 用`policy.network.mode: proxy`和`endpoints`。已有的范围更窄时保留它 | 要产品支持、授权、受信任的检查证书、能解析的载荷。外部处理器另外交付 | 公开流程配置检测器和命中策略 |
| Windows `demo inspector` | 本机模拟模型，不是目标过滤或真实Agent | 0.11.85有普通文本、告警、阻止的接收结果。询问那次没跑 | 不用凭据 |
| macOS个人CLI，0.11.48 | `network: host`到达自有接收端。`network: none`和Seatbelt端口拒绝拦住了测试请求 | `privacy verify`报告改写。host下Codex发出原始合成PII。`finsafe codex` TLS失败：`UnknownIssuer` | 没有凭据替换或方法、路径配置 |
| Linux个人CLI，0.11.48，Docker linuxkit | host的POST到达自有接收端。`network: none`拦住那次回环。不是按目标白名单 | 本地PII是组件结果。容器里没有已登录Agent的请求结果 | 没有凭据替换。不要借用macOS的Seatbelt选项 |
| macOS、Linux桌面插件，各平台托管和SaaS | 用实际交付的接入或管理接口 | 个人CLI和本机演示说明不了这些入口 | 先确认这个部署的接口。本页没有这些入口的操作步骤 |

主机、版本和失败见[Windows](../reference/windows-verification-2026-12-03.md)、[macOS](../reference/macos-verification-2026-12-03.md)、[Linux](../reference/linux-verification-2026-12-03.md)。没有公开配置的入口，按那个部署的接口来。改过的设置按[配置怎么生效](configuration.md#选择生效流程)核对，不要把另一台安装的配置拷过来

## 一次请求上的控制 {#request-checks}

按表从上到下看。每一行单独核对。边界外的组件见[数据流](../architecture/README.md#data-flows)

| 阶段 | 核对 | 结果 |
| --- | --- | --- |
| 目标 | 协议、主机、端口、重定向、模式、允许的目标 | `host`没有目标清单。同一策略下各测一个允许目标和一个排除目标 |
| HTTPS | 支持的代理、受信任的检查证书、能解析的格式 | TLS失败在内容检查之前。修好信任，不要关验证。本机演示不用证书 |
| 检测 | 先普通文本，再合成命中。用户文字和工具结果分开 | 没有命中，只说明这次检测器没报告。检测器输出不是Agent请求 |
| 命中动作 | 告警、审批、阻断，以及接收端 | 告警发出原文。[0.11.87演示](../reference/pii-delivery-2026-12-07.md#trials)有允许一次和取消。关闭、超时、真实Agent审批不在那份记录里 |
| 脱敏 | edits、`allow_rewrite`、允许发送的策略，再比接收正文 | 预览和没变的输入框不是发出去的正文。`block`仍阻断。Windows内置演示不脱敏 |
| 留存和远端 | 留下的文字和转发出去的分开。账号权限和连接许可分开 | 脱敏留下原文。已登录账号在远端能做什么，仍由服务决定 |

排除的目标收到了请求，或敏感原文违反规则送到了，就停止用这份配置处理敏感工作，并留下脱敏后的结果。什么都没收到时，先发一条普通文本，确认接收端还在。启动、证书和网络错误见[排错](../getting-started/troubleshoot.md#troubleshoot)

这几份记录没有测通的HTTPS和PII组合，都当作没测过。其中包括Linux上的Agent请求，和macOS上失败的`finsafe codex`快捷入口

## 公开插件的默认

公开的DSH和OpenCode Windows插件，网络模式是`host`。DSH运行说明写明不做代理、TLS检查、PII和出站内容过滤。OpenCode的公开说明没有完整的网络隔离

默认插件没有打开这些：网站白名单、网盘上传阻断、HTTPS内容检查、PII命中阻断、自动脱敏。界面上的“已受保护”只说明进程在保护里。Windows的PII接入是另一套配置，见[配置怎么生效](configuration.md)。默认目录也见[插件默认防护](defaults.md)

## 凭据与服务端授权 {#凭据与服务端授权}

PII脱敏不会向Agent藏起登录凭据

| 控制 | 它管什么 |
| --- | --- |
| 凭据文件 | 受保护进程能不能读这个路径。拒绝`.ssh`只管列出的位置。别处的凭据另看。读得到的文件仍可能被复制或发出去 |
| 凭据替换 | 支持这项的受信任组件把凭据放进请求，工作负载拿不到原值。上面的入口没有这份配置。PII替换文本不是凭据注入 |
| 目标许可 | 可以去连允许的服务。账号、仓库、收件人、远端操作由服务决定 |
| 方法和URL路径 | 支持这项的交付按请求形式限制。业务权限另算。方法和正文不规定URL路径 |
| 远端授权 | 服务决定登录身份能做什么。token、本地文件、每个载荷分开看 |

连上`api.github.com`，不会把token限制在一个仓库。方法和路径也定不了仓库或收件人，还要看远端身份、token权限和请求内容。到这个服务的管理工具里核对最小权限。本页不提供凭据代理、注入token的YAML或内部L7接口

外部插件看[发布元数据](https://github.com/finogeeks/finsafe/blob/main/pii-plugins/release.json)和[许可](https://github.com/finogeeks/finsafe/blob/main/pii-plugins/LICENSE)。商用要先有书面许可。配置里有公开字段，或装了个人版，不等于能用托管凭据和L7能力。先确认这次交付的接口和条款

## 请求规则要自己打开 {#http-request-rules}

`network.request_rules`限制HTTP方法和请求正文大小，和PII分开。不写这个对象时，流量和TLS保持原样：不会自动改成只允许GET和HEAD，也不会自动做TLS解密

你自己在支持这项的交付里打开。步骤和YAML在[网站与请求规则](network-rules.md)

Windows 0.11.87的发布源码里有这项。公开Linux和macOS的v0.11.87压缩包仍是可执行文件**0.11.48**，没有这项。版本和步骤见[网站与请求规则](network-rules.md)

## 哪些网站会被阻止 {#哪些网站会被阻止}

插件默认`mode: host`没有FinShield的网站拒绝清单。主机、企业网络或网站自己仍可能拒绝连接。允许哪些目标、`endpoints: ["*.*"]`怎么理解，见[网站与请求规则](network-rules.md#哪些网站会被阻止)

## 在macOS或Linux检查自有接收端 {#在-macos-或-linux-检查自有接收端}

这条检查看显式`network: host`能不能到达你自己的回环接收端，以及`network: none`会不会拦住。它不检查HTTPS、PII或按目标过滤。步骤在[在macOS或Linux检查网络开关](network-check-unix.md)

## PII命中后怎样处理 {#pii-命中后怎样处理}

`warning`发出原文，`block`拦住这次请求，`approval_required`等你批准这一次。检测器失败、超时，或这次检查用不上时，原文仍可能发出去。见[敏感文本（PII）](pii.md#pii-命中后怎样处理)

## 怎样确认没有外发原文 {#怎样确认没有外发原文}

看你自己的接收端里实际收到的正文，不要只看输入框。步骤在[敏感文本（PII）](pii.md#怎样确认没有外发原文)

> **限制**
>
> - 公开插件默认是宿主网络。没有网站限制，也没有HTTPS内容检查
> - 方法与正文规则只约束匹配的受支持请求。允许的 URL、查询参数、请求头或正文仍可能携带数据，要核对接收端实际收到的内容。
> - 允许连上一个目标，不决定那边的账号、仓库或收件人
