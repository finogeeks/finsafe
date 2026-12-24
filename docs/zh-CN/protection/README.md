---
pageType: capability
---

<a id="finshield防护什么"></a>

# Agent 沙箱防护范围：文件、桌面、网络与资源

[English](../../en/protection/README.md)

FinShield 的 Agent 沙箱防护范围是从受支持入口启动的本机执行进程。文件、桌面、网络和资源控制取决于平台、入口与有效策略；下面分别列出可配置的能力和插件默认打开的防护。

范围外的应用要各自设置防护。FinShield 不备份文件，也不能撤销已经发生的修改。

## 防四类风险

| 你担心的 | FinShield做什么 | 要先确认 | 详细 |
| --- | --- | --- | --- |
| Agent读了、改了或删了不该碰的文件 | 按路径规则限制读取、修改和删除 | 生效的路径规则、准备状态、这个平台上的实际效果 | [任务权限与文件访问](file-access.md) |
| Agent改系统设置、结束别的进程、摄录或干扰桌面 | 限制受保护进程的系统操作和桌面操作 | 只在Windows上有。看Windows版本、执行模式和生效的Job/UI权限 | [Windows系统与桌面防护](windows-security.md) |
| Agent访问不该去的网站，或把敏感文字发出去 | 限制访问目标，检查发出去的敏感文字 | 网络模式、支持的协议、TLS信任和实际的检查路径 | [网络访问、外泄与PII](network-pii.md) |
| Agent跑得太久，或占满内存、进程数、CPU | 限制运行时间、内存、进程数和CPU | 平台、产品版本、执行模式和主机条件 | [运行时限与资源限制](resource-limits.md) |

这四类是产品本身的能力。某个Agent的任务有没有进到受保护进程或内容检查路径，是接入的事，要另外核对

## 装好以后默认防什么

默认值跟着接法走，接法不同，默认值也不同

DSH和OpenCode的公开Windows插件，网络默认是`network.mode: host`。界面显示“已受保护”，只说明进程在保护里。网站限制、HTTPS检查和PII脱敏没有开，要另外配置

用这两个插件，并且从受保护的入口启动，默认是下面这样。完整清单见[插件默认防护](defaults.md)

| 你关心的事 | 默认的防护 | 边界在哪里 |
| --- | --- | --- |
| Agent读SSH、云服务或浏览器的资料 | 随包配置拒绝访问列出的敏感目录，例如`.ssh`、`.aws`、Chrome和Edge的用户资料目录 | 只管列出的路径。放在别处的、没列出的文件，没有同样的保护 |
| Agent覆盖或删除重要文件 | `deny`拒绝访问。`read_only`能读，不能写 | 允许写的目录里，文件还是会被改或被删。FinShield不备份，也不能撤销 |
| Agent摄录或干扰桌面 | AppContainer和生效的Job/UI限制，一起管设备和桌面操作 | 不保证拦住所有截屏方法。同一桌面上读屏幕等边界，见[Windows系统与桌面防护](windows-security.md) |
| Agent结束别的进程或改系统设置 | 受保护进程受Windows权限边界约束 | 一次测评通过，只说明那一次操作。别的系统操作要各自检查 |
| Agent访问网站，或向模型发文字 | 默认用宿主网络 | 默认没有FinShield网站黑名单，这份配置也没打开PII检查 |

这些场景的测试条件和结果，见[产品机制与测评资料（历史）](https://github.com/finogeeks/finsafe/blob/f7f9c4194cf0188d8b9e9990551a04f124a62ee1/docs/zh-CN/reference/whitepaper.md)。场景通过了几个，不是PII检测率

其他接法的默认值

| 接法 | 默认值看哪里 |
| --- | --- |
| 支持内容检查的Windows配置，以及PII开发集成 | 按生效的配置检查代理、TLS、允许的目标和检测器。开发示例不是插件默认值 |
| WorkBuddy、Hermes、Codex、Claude和其他入口 | 先看各自的[兼容范围](../agents/compatibility.md)。不要套用DSH、OpenCode的默认配置 |
| macOS个人CLI | 用你选的Seatbelt策略，见[macOS安装](../getting-started/install.md#macos)。`run`、`self-confine`、`visual-sandbox`，以及host网络下Codex的完整任务，结果在[macOS记录](../reference/macos-verification-2026-12-03.md) |
| Linux个人CLI | 核对你选的策略和[Linux主机条件](../getting-started/install.md#linux)。helper和shim要和`run`来自同一个归档。公开linux-x64上，Agent调模型的任务没有做完。结果在[Linux记录](../reference/linux-verification-2026-12-03.md) |
| 各平台的托管和SaaS部署 | 到[企业方案](../enterprise/README.md)确认交付入口、策略管理和记录范围。个人版的默认值，说明不了租户隔离和服务行为 |

## 三个常见问题

**装上插件后，只有工作区能写吗？**

不是。公开插件把`filesystem_coverage.root`设成`read_write`，再列出拒绝和只读规则。工作区以外的文件，不是默认都不能碰。这两份默认配置里，也没有按文件名拒绝`.env`的通用规则。重要资料要核对实际路径和生效的规则，见[插件默认防护](defaults.md)

**哪些网站不能访问？**

这两个插件的默认配置里，没有FinShield的目标白名单，也没有按网站分类拦截。主机防火墙、企业网络或网站自己，仍然会拒绝请求。要限制目标，就用支持这项功能的接法，并配置允许的目标。见[网站访问规则](network-pii.md#哪些网站会被阻止)

**检测到身份证号，就一定不会发出去吗？**

不一定。先要有内容检查，并且这次请求确实经过它。命中以后，`warning`照样发出，`block`拦住，`approval_required`等审批。脱敏还要有有效的替换文本，并且允许改写。见[命中后怎样处理](network-pii.md#pii-命中后怎样处理)

## 自己检查一次

```mermaid
flowchart TD
    A[确认能力与执行模式] --> B[核对实际保护状态和有效配置]
    B --> C[用自有测试数据验证允许与拒绝操作]
    C --> D[核对真实文件结果及实际发送内容]
    D --> E[记录版本、配置与结果]
```

- 从一次文件测试开始。在已授权的测试目录里新建并读取文件，再去改一份你自己的只读样本，看是不是被拒绝
- 看真实的文件内容和工具返回。模型说“成功”或“拒绝”不算数
- 入口没法设置只读测试目录时，这一项记成没做完
- 产品能力用受保护的小程序或合成负载就能测，不用模型账号，也不用先登录Agent。要确认某个Agent也受这些控制，再用它的工具做一遍
- 网络和PII，看你自己的接收端实际收到的合成文本

步骤见[防护自检](verify.md)，已有的版本测试记录见[证据索引](../reference/verification.md)

## 每项设置看哪一页

四类风险各自的设置，见第一张表里的链接。其他几页

- [插件默认防护](defaults.md)：默认目录、写入范围和保护对象
- [配置项作用与生效](configuration.md)：路径权限、网络、PII、资源字段，以及哪些入口已经公开
- [记录与诊断](records.md)：能用的记录入口、拒绝证据、保留范围和脱敏的支持资料
- [会话、停止与清理](lifecycle.md)：执行退出、留下的文件、并行边界、授权和移除

插件界面上没有某个开关，不等于产品没有这项能力。再看别的受支持的配置入口、适用的版本和执行模式

要给一项任务定防护，按这个顺序

1. 按任务选方案，见[选择指南](../overview/selection-guide.md)
2. 沿[执行边界与数据流](../architecture/README.md#execution-boundaries)确认范围
3. 核对这种接法的[默认值](defaults.md)，再按[配置生效流程](configuration.md)操作

字段能不能配、随包默认值是什么、实测结果怎样，是三个问题

## 各平台的记录

<a id="按平台查看防护范围"></a>

[各平台的配置与实测记录](../reference/platform-records.md)按日期和版本列出：Windows上DSH和OpenCode 0.11.85随包配置的默认值，macOS和Linux上个人CLI的实测结果

> **限制**
>
> - 用小程序测通过，说明产品能力有效，不说明某个Agent的任务也经过它
> - 删程序包之前先结束任务。文件修改和第三方凭据不会被撤销，见[会话、停止与清理](lifecycle.md)
> - 带日期的默认值和实测结果，只说明列出的版本和入口
