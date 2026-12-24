---
pageType: article
---

<a id="限制网站访问能防泄露吗"></a>

# Agent 网站白名单：允许的网站也会泄露数据吗？

[English](../../en/blog/website-restrictions-and-disclosure.md)

<p class="blog-meta">公开源码分析与已有记录 · 2026-12-07 · 未新增产品试验</p>

<a id="限制网站访问能否防止敏感信息泄露"></a>

Agent 网站白名单限制执行进程可以连接哪些目标，获准访问的模型服务或代码仓库仍可能收到敏感内容。提交文档时，要核对实际目标仓库、可见性、请求正文，以及令牌能操作哪些仓库。网站规则是否生效，还取决于当前请求走的网络路径和有效配置。

<a id="一个许可主机可以提供多个账号和操作"></a>

## 网站、正文和账号分别管什么

**假设示例**：任务允许Agent连接模型服务和`api.github.com`，并要求它提交一份合成文档。连接成功，只说明这个主机可达。文档里是否有敏感值、仓库是否公开、令牌能否修改其他仓库，需要另外核对

| 要判断的事 | 查什么 |
| --- | --- |
| 哪些服务可达？ | 看执行进程的有效目标策略。拒绝一个文件分享主机，约束的是这个目标；其他允许的模型、仓库或API仍可能收到请求 |
| 文档里发送了什么？ | 内容动作只处理选定文本。没有命中也可能有字段未被选中；告警或“允许一次”可以让原文送达 |
| 谁能操作哪个仓库？ | 在接收服务核对账号、令牌和资源权限。远端授权不会替代本地文件保护或正文检查 |
| 谁能使用凭据？ | 分清工作进程能否读取令牌，以及是否由受信组件提供令牌。替换正文里的PII不会改变令牌的权限 |

支持的本地设置见[凭据与服务端授权](../protection/network-pii.md#凭据与服务端授权)和[网站与请求规则](../protection/network-rules.md)。公开指南没有提供通用的网站类别拒绝清单或凭据代理接口

<a id="先确认实际使用的网络策略"></a>

## 先看正在使用哪条网络路径

Windows的[DSH](https://github.com/finogeeks/finsafe/blob/c3013b2/integrations/dsh/windows/policy/candidate.yaml)和[OpenCode](https://github.com/finogeeks/finsafe/blob/c3013b2/integrations/opencode/windows/policy/candidate.yaml)公开配置都使用`mode: host`。在这个默认设置下，FinShield不限制目标，也不开启代理或PII检查。主机或企业网络仍可能拒绝连接。界面显示Host受到保护，说明的是执行入口；网站规则是否生效，要看实际网络设置。[插件默认值](../protection/defaults.md)

另一个[外部PII模板](https://github.com/finogeeks/finsafe/blob/c3013b2/pii-plugins/examples/redactor/network-policy.example.yaml)使用`mode: proxy`、`tls_terminate: true`和`endpoints: ["*.*"]`。目标范围很宽，不能把它当成只允许模型服务的清单。`warning`控制告警，`allow_rewrite: true`允许改写，`retention: true`开启留存。还需要支持外部处理器的构建，并使配置生效。用它覆盖更窄的策略，可能扩大允许的范围

公开资料没有完整定义这个PII模板的`endpoints`怎样匹配域名根（apex）、子域名、IP、端口或URL路径。选择规则时只使用有说明的语法，并考虑重定向、API和CDN可能连接不同目标。[Windows网络围栏](../architecture/windows-network.md)控制连接，[Inspector代理](../architecture/inspector.md)处理经过代理的请求。开启代理后，策略外的直连是否被拒绝，还要单独检查

<a id="能到达代理还不等于能检查内容"></a>

## 什么情况下才能看到HTTPS正文

客户端需要走检查路径、信任适用证书，并发送支持的请求格式。[PII协议](../development/pii-protocol.html)选择当前用户文本，或末尾工具结果和紧邻其前的assistant内容。它不会检查全部上传、图片、二进制块和历史。没有进入模型请求的文件不在这个文本范围内，用户直接输入则没有经过文件读取

按[外部正则样例](https://github.com/finogeeks/finsafe/blob/c3013b2/pii-plugins/examples/redactor/src/lib.rs)源码推导，合成输入`11010119900101123X`会改成`110XXX123X`。它只检查格式，不校验日期或校验码。实际出站改写和接收结果要沿请求核对。内置本地演示使用另一种检测器，不做脱敏。[检测与交付](pii-detection-and-delivery.md)

| 平台和入口 | 实际观察 |
| --- | --- |
| [Windows](../reference/pii-delivery-2026-12-07.md)，已安装0.11.87，本地Inspector演示 | Warn报告模拟模型收到合成原文。D08中，原生提示显示`智安演示`，点“允许一次”后，演示自己的`received`事件报告收到原文。D03返回`block`，D09返回`rejected`，两次都没有`received`事件。缺少独立接收记录和事后的普通对照，交付判定均为`indeterminate`，策略符合性为`unresolved`。演示没有接入真实Agent、目标许可清单或HTTPS |
| [macOS](../reference/macos-verification-2026-12-03.md#本机网络与-pii) 26.6.1 arm64，v0.11.85包、可执行文件0.11.48 | Codex 0.152.0通过显式host网络的`run`指示工具，把合成原值POST到自有接收端。这个HTTP请求由工具发出。另一条`finsafe codex`路径报`invalid peer certificate: UnknownIssuer`。本地改写输出与TLS失败都没有给出模型接收到的正文 |
| [Linux](../reference/linux-verification-2026-12-03.md)，同一发行包、可执行文件0.11.48 | 在特权Docker linuxkit、模拟amd64上，Shell的host网络POST到达自有接收端，也运行过本地PII检查。这里没有已认证的Agent或HTTPS结果 |

[12月4日的macOS和Linux网络对照](../protection/network-check-unix.md#在-macos-或-linux-检查自有接收端)在none模式尝试前后都发送了普通对照，比较的是特定host和none配置下的可达性。这些试次没有在同一许可清单下比较允许和排除的目标，也没有测量HTTPS或PII

<a id="服务权限仍须单独决定"></a>

## 接收服务怎样限制账号

Cloudflare在2026年4月13日的[Sandbox auth文章](https://blog.cloudflare.com/sandbox-auth/)里介绍了一个方案：受信出站处理器按身份处理请求、提供凭据，另行配置TLS拦截。工作进程、提供凭据的组件和接收服务可以各有权限。Windows 0.11.87的公开源码支持显式配置`network.request_rules`，按目标限制受支持的HTTP方法和正文大小。要确认实际生效，核对交付版本、代理路径和请求结果。公开资料没有给出通用方法和路径编辑器，也没有说明怎样在这些本地入口配置Cloudflare式凭据注入或业务资源授权。[网站与请求规则](../protection/network-rules.md)

> **限制**
>
> - 即使工作进程看不到令牌，也要到接收服务核对令牌获准访问的仓库，以及它在每个仓库能读还是能写。本地规则允许某个HTTP方法和路径时，这些仓库权限仍然适用。如果要在任务结束时撤销访问，还要到服务端撤销远端会话
> - 判断假设任务时，还要查[文件权限](file-permissions-and-content-inspection.md)和[本地留存](../protection/records-retention.md)。改写出站正文不会删除已经保存的原文。上述记录各有具体平台和入口，托管服务、SaaS和其他桌面集成都需要相应记录。[选择平台与入口](../protection/network-pii.md#先选择平台与入口) · [证据索引](../reference/verification.md)
