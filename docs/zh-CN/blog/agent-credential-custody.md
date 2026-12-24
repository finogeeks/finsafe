---
pageType: article
---

<a id="agent-的凭据应该放在哪里"></a>

<a id="agent的凭据放在哪里"></a>

<a id="agent-api-key-安全存放文件环境变量与凭据保管"></a>

# Agent 的 API Key 应该放在哪里？

[English](../../en/blog/agent-credential-custody.md)

接入方式支持时，可复用 API Key 应由任务之外的可信组件保管，Agent 只获取完成工作所需的服务权限。客户端如果必须拿到密钥原文，还要管好它的文件、环境变量、子进程和已经留下的副本。

<p class="blog-meta">公开源码分析与已有记录 · 2026-12-07 · 未新增产品试验</p>

配置本地 FinShield 文件规则时，先在[DSH](/zh-CN/agents/dsh.html)或[OpenCode](/zh-CN/agents/opencode.html)页面选定插件或个人版入口，再使用对应的[文件权限配置](../protection/file-access.md)。复制到其他位置的密钥、已经继承的环境变量要另查。[网络与凭据说明](../protection/network-pii.md#凭据与服务端授权)解释了为什么获准连接一个目标，仍需限制服务令牌的权限。

<a id="分别决定谁能读取凭据谁能使用权限"></a>

## 谁能拿到原值？

选保管方式前，先问客户端最后拿到什么。凭据库能保护磁盘上的秘密，但获准客户端取回原值后，秘密就进入它的内存。由外部代理代发请求，秘密可以留在代理里，此时要信任代理的运营方和放行规则

具体集成能用哪种凭据保管方式，要看交付说明。在[治理记录](../enterprise/governance.md#authorization-record)中写下签发方、保管人、允许的服务操作、到期时间、撤销负责人和可能留下的副本

| 做法 | 谁掌握凭据或权限 | 还要管什么 |
| --- | --- | --- |
| 放在项目配置或其他文件里 | 文件所有者管读取和备份，签发方管令牌权限 | 有读取权限就能复制。只读文件仍能泄露原文，Git历史、归档或输出里也可能有副本 |
| 启动时放进环境变量 | 启动方选择哪个进程取得值以及子进程继承什么 | 任务代码能读原值，子进程可能继承，调试输出或上下文可能记录它。删掉启动设置后，旧进程内存里仍可能有值 |
| 用操作系统凭据库或秘密管理服务 | 存储方管取用，客户端或helper的身份决定它能申请什么 | 如果接口返回原值，还要管客户端内存和接下来的使用 |
| 签发短期、有限范围的访问权限 | 签发方管信任关系、接受令牌的服务、权限和期限，操作者管谁能领取 | 到期前仍可能被滥用。远端已完成的操作、已经复制的输出可能保留 |
| 让可信代理代发 | 代理保管凭据并按任务身份和操作放行，服务方管接收账号权限 | 获准请求仍可能造成损害或带出任务能读的数据。还要检查其他出口、重定向、响应和代理日志 |

Git的`store`保存明文，`cache`暂存在内存。还有使用Windows Credential Manager、macOS Keychain和Linux Secret Service的helper。它们由Git及对应平台提供，保护方式各不相同。GitHub Actions则能在配置信任关系后，用工作负载身份换取云服务签发的短期访问。这些能力由各自的产品提供。[Git凭据helper](https://git-scm.com/doc/credential-helpers) · [GitHub Actions的OIDC](https://docs.github.com/en/actions/concepts/security/openid-connect)

<a id="看不到秘密不等于服务权限已经受控"></a>

## 谁决定远端操作能不能做？

Cloudflare的公开设计让出站Worker按沙箱身份选择秘密，在前往目标的请求中加入凭据。秘密留在Worker里。图中展示这种参考设计。FinShield是否交付凭据注入和对应的身份代理，要看具体交付契约，目前的公开记录没有确认这两项。[Cloudflare设计](https://blog.cloudflare.com/sandbox-auth/) · [已交付的治理能力](../enterprise/governance.md#先确定已交付范围)

```mermaid
flowchart LR
    W[不持有可复用秘密的不可信工作负载] --> Q[携带工作负载身份的请求]
    Q --> P[可信代理检查目标与操作]
    K[保管人持有服务凭据] --> P
    P --> S[接收服务检查账号权限]
    S --> R[获准效果与响应]
    R --> W
```

**假设示例。** 一个报告任务通过`reports.example.invalid`上的`GET /reports/demo`读取合成台账。代理保存秘密，只允许访问这个资源。服务账号也只有演示数据的只读权限。这样设计时，请求删除数据会遇到两层限制：代理不放行，服务账号也没有删除权限。这是预期行为，还没有在这个示例上做实测

仅按主机名放行的代理，仍可能接受同一主机上不需要的方法、路径或请求体。服务最终允许读写哪些记录，要看该账号。即使任务始终看不到令牌，也可能保存或转发读到的响应；令牌到期不会收回响应

<a id="finshield-公开默认值与记录能说明什么"></a>

## 文件防护已经测到了哪里？

Windows版DSH和OpenCode插件`0.11.87`的Candidate策略列出特定凭据目录的规则，文件系统根规则是`read_write`，默认网络模式是`host`。查自己这次启动的Effective策略，另查自定义凭据路径和传入的环境变量。外部已登录服务使用自己的账号。host模式不会启用凭据代理或内容检查。[DSH策略](https://github.com/finogeeks/finsafe/blob/75667ff/integrations/dsh/windows/policy/candidate.yaml) · [OpenCode策略](https://github.com/finogeeks/finsafe/blob/75667ff/integrations/opencode/windows/policy/candidate.yaml) · [插件默认防护](../protection/defaults.md)

| 记录 | 实际观察 |
| --- | --- |
| [12月3日macOS记录](../reference/macos-verification-2026-12-03.md) | 在macOS 26.6.1 arm64上，v0.11.85包中的0.11.48可执行文件按显式Seatbelt策略拒绝读指定凭据文件。Codex 0.152.0的host联网任务没有测凭据可见性；privacy-guard入口报TLS错误`UnknownIssuer` |
| [12月3日Linux记录](../reference/linux-verification-2026-12-03.md) | 特权Docker linuxkit里的公开x64版本0.11.48缺少Landlock和seccomp。工作区`.env`拒读，未声明的自定义凭据文件仍能读。`self-confine`未能启动受限任务。另一台aarch64环境测的是0.9.105 |
| [12月7日Windows PII记录](../reference/pii-delivery-2026-12-07.md#data-flow) | 已安装的0.11.87用了本机模拟模型，没有Agent或账号。采集文件保留了合成输入。D03和D09的交付判定仍为`indeterminate`，符合性为`unresolved`。采集文件说明不了实际产品留存、凭据库或令牌注入 |

这些检查没有测试三种系统的凭据库隔离或代理行为。托管版和SaaS也要按各自交付确认。PII检测器只处理选定文本，不能改请求头。要判断认证头如何处理，需要查实际请求路径。[执行边界记录](../reference/execution-boundaries-2026-12-07.md) · [PII插件契约](https://github.com/finogeeks/finsafe/blob/75667ff/pii-plugins/docs/integration.md)

<a id="把清理交给对应授权的责任人"></a>

## 任务结束后，谁负责收回？

先沿着文件、工具结果、提示、模型响应、日志和工作区找副本。出站内容已经脱敏时，也要单独查是否启用了原文留存，以及谁能删除留存记录。[数据流](../architecture/README.md#data-flows) · [记录的留存与分享](../protection/records-retention.md)

为旧进程、残留文件、FinShield授权和第三方令牌分别指定负责人。重启进程或清理文件后，由签发方按服务支持的方式限制范围、轮换或撤销令牌，再查服务侧已经发生的操作。[修改设置并生效](../protection/configuration.md) · [停止、升级与卸载](../protection/lifecycle.md) · [检查防护是否生效](../protection/verify.md)

在[批准脚本时批准了什么](script-approval.md)中核对脚本用哪个账号。任务换阶段时，还要一起核对[依赖准备和任务执行的网络权限](task-stage-network-permissions.md)
