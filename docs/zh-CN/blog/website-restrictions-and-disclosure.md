# 限制网站访问，能否防止敏感信息泄露？

[English](../../en/blog/website-restrictions-and-disclosure.md) · [技术博客](README.md)

**网站限制能减少可达目标，但仅凭允许或拒绝网站，不能证明敏感数据无法外发。** 已许可的模型或协作服务仍可能收到敏感文本。目标许可、载荷检查与接收账号权限分别回答不同问题。

<p class="blog-meta">公开源码分析与已有记录 · 2026-12-07 · 未新增产品试验</p>

## 一个许可主机可以提供多个账号和操作

考虑一个**假设任务**：允许模型端点和 `api.github.com`，随后将合成文档提交到某个仓库。目标检查可能允许连接，却不能据此确认仓库是否符合预期、是否公开，或凭据是否还能修改其他仓库。同样，模型请求可以发往预期提供商，正文却含有本应留在本地的值。

| 控制 | 读者的问题 | 范围限制 |
| --- | --- | --- |
| 目标许可 | 有效策略是否允许该进程连接此目标？ | 主机名不能代表账号、收件人或资源权限 |
| 载荷检查 | 支持的选定文本是否触发动作，或得到有效编辑？ | 无命中不能证明全部内容安全；告警或审批可以允许原文 |
| 接收服务授权 | 已认证账号／令牌可以对哪个资源做什么？ | 远端授权不能证明本地文件受保护或所有请求均被检查 |
| 凭据处理 | 工作负载能读取凭据，还是由可信组件提供？ | 正文 PII 替换不等于凭据注入或令牌限权 |

因此，拒绝一个文件分享主机名可以约束该目标，却不能证明不会经已许可的模型、仓库或 API 泄露。[网络指南](../protection/network-pii.md#凭据与服务端授权)维护支持的设置及限制，没有提供通用网站类别拒绝清单或通用凭据代理接口。

## 先确认实际使用的网络策略

公开 Windows [DSH](https://github.com/finogeeks/finsafe/blob/c3013b2/integrations/dsh/windows/policy/candidate.yaml) 和 [OpenCode](https://github.com/finogeeks/finsafe/blob/c3013b2/integrations/opencode/windows/policy/candidate.yaml) 配置使用 `mode: host`。这一基线不启用 FinShield 目标限制、代理或 PII 检查；主机和企业网络规则仍可能拒绝连接。Host 受保护状态说明执行入口的情况，不能证明网站策略已启用，见[插件默认值](../protection/defaults.md)。

独立的公开[外部 PII 模板](https://github.com/finogeeks/finsafe/blob/c3013b2/pii-plugins/examples/redactor/network-policy.example.yaml)选择 `mode: proxy`、`tls_terminate: true` 和 `endpoints: ["*.*"]`。这是宽泛目标范围，不能作为仅允许模型服务的清单。`warning`、`allow_rewrite: true` 和 `retention: true` 分别描述不同内容／存储选择。它需要匹配且支持外部处理器的构建和激活；用此样例覆盖较窄策略，可能扩大许可范围。

公开资料没有完整定义顶级域名、子域名、IP、端口或 URL 路径的匹配规则。本文不从已有样例推导其他通配语法。重定向、API 调用和 CDN 可能使用不同于用户所开页面的目标。[WFP／网络围栏](../architecture/windows-network.md)与 [Inspector 代理](../architecture/inspector.md)各有职责：连接限制不能证明内容可见，代理设置也不能单独证明策略外的直连已被拒绝。

## 能到达代理，还不等于能检查内容

支持的 HTTPS 检查要求客户端经过检查路径、信任适用证书，并使用支持的请求格式。本地 HTTP 演示没有这样的 TLS 验收。[公开 PII 协议](../development/pii-protocol.html)选择当前用户文本，或当前工具结果及前序 assistant 内容；它不扫描每次上传、图片、二进制块或全部历史。不在模型请求中的文件读取不属于此文本契约；用户直接输入则完全不经过文件读取控制。

[外部正则样例](https://github.com/finogeeks/finsafe/blob/c3013b2/pii-plugins/examples/redactor/src/lib.rs)可推导格式替换，例如 `11010119900101123X` → `110XXX123X`。它不验证日期／校验码，与内置检测器不同。这个源码示例既不能证明有效改写，也不能证明实际接收。内置本地演示不做脱敏。[检测、告警、审批、阻止和交付](pii-detection-and-delivery.md)必须保留各自含义。

已有记录说明了这些限制，没有建立通用覆盖：

| 记录／路径 | 已有观察 | 不能证明什么 |
| --- | --- | --- |
| [Windows，12 月 7 日](../reference/pii-delivery-2026-12-07.md)，已安装 0.11.87，本地 Inspector 演示／内置检测器 | Warn 和 Allow once 报告演示自带模拟模型收到合成原文 | 不构成真实 Agent、目标许可清单或 HTTPS 验收。D03/D09 的 `block`/`rejected` 与缺少 `received` 事件仍对应交付 `indeterminate`、符合情况 `unresolved`；缺少独立接收证据和试次后对照 |
| [macOS，12 月 3 日](../reference/macos-verification-2026-12-03.md#本机网络与-pii)，macOS 26.6.1 arm64，v0.11.85 包／可执行文件 0.11.48，Codex 0.152.0 | 显式 host 网络 `run` 允许 Agent 指示工具将合成原值 POST 到自有接收端；另一条 `finsafe codex` 路径因 `invalid peer certificate: UnknownIssuer` 而 TLS 失败 | 工具 HTTP 不等于发往模型的正文。本地改写输出和 TLS 失败不能证明模型请求已成功检查 |
| [Linux，12 月 3 日](../reference/linux-verification-2026-12-03.md)，同发行版／可执行文件 0.11.48，特权 Docker linuxkit、模拟 amd64 | Shell 的 host 网络 POST 到达自有接收端；运行过本地 PII 检查 | 没有已认证 Agent 或 HTTPS 验收，不代表原生 Linux 覆盖 |

[12 月 4 日 macOS/Linux host 与 none 后续核对](../protection/network-pii.md#在-macos-或-linux-检查自有接收端)记录了 none 尝试前后的普通对照，支持相应范围内的可达性比较。它没有在同一许可清单下对比允许与排除的目标，也没有 HTTPS 或 PII 结果。上述记录都不能代表托管／SaaS 或所有桌面集成的行为。

## 服务权限仍须单独决定

Cloudflare 于 2026 年 4 月 13 日发布的 [Sandbox auth 原文](https://blog.cloudflare.com/sandbox-auth/)描述可信出站处理器如何注入凭据、按身份处理请求，并单独解释 TLS 拦截安排。可借鉴的设计区别是：工作负载、提供凭据的组件与接收服务可以拥有不同权限。这是方法参考，不能证明 FinShield 已交付这些接口。

对于上表中的本地 FinShield 入口，本次审阅没有建立通用公开凭据注入、方法／路径编辑器或业务资源授权的设置方法。即使凭据对工作负载不可见，服务端令牌／账号权限仍需配置。例如，允许 `api.github.com` 不会将令牌限定在某一个仓库；允许某个 HTTP 方法和路径，也不能单独证明业务授权符合预期。

对于假设的文档任务，应按数据及资源选择支持的目标策略、内容动作和接收身份。同时考虑[文件权限](file-permissions-and-content-inspection.md)与[本地留存](../protection/records.md)：出站改写不会移除已存原文，停止本地执行也不会撤销远端会话。[平台／入口指南](../protection/network-pii.md#先选择平台与入口)与[证据索引](../reference/verification.md)提供支持的操作方法及已有观察的限制。
