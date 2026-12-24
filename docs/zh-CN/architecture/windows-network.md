---
pageType: capability
---

<a id="windows-网络隔离与-wfp"></a>

# Agent 网络隔离：Windows WFP 与代理

<a id="windows网络隔离与wfp"></a>

[English](../../en/architecture/windows-network.md)

FinShield为Agent的AppContainer身份设置Windows WFP（Windows Filtering Platform）规则，限制该身份的连接。WFP检查连接；请求文本要经过已配置且支持其协议的代理与Inspector才会受检。DSH和OpenCode Windows插件默认使用`host`，不会自动启用目标限制或PII检查。见[插件默认配置](../protection/defaults.md)。

<a id="wfp-管住哪一层"></a>

## Windows根据什么限制连接

FinShield在准备和授权时，为AppContainer的Package SID设置网络规则。Windows根据发起连接的容器身份和网络路径放行或拒绝。受保护Host中的脚本从Python换成Node.js，仍受同一身份的网络规则约束。见[Microsoft的WFP说明](https://learn.microsoft.com/en-us/windows/win32/fwp/about-windows-filtering-platform)

先查清谁建立了连接：受保护Host和使用相同受控身份的子进程受对应规则限制，普通桌面Main、更新器和宿主本机服务需要分别核对。比如Agent读取一份合成名单并向服务发送时，先看文件能否读取，再看执行进程能否连到目标，最后查接收端拿到的是原文还是替换文本

<a id="网络模式怎样影响连接"></a>

## 有效网络模式怎样影响请求

| 模式或策略 | 连接会经过哪里 |
| --- | --- |
| `host` | 沿用宿主网络。FinShield不会通过这个模式限制出站目标或开启代理、PII检查。Windows防火墙、其他安全产品或网络环境仍可能拒绝连接 |
| `none` | 支持这个模式的入口拒绝受保护身份的出站连接。要从实际执行进程测试任务用到的地址族和协议 |
| Windows有效配置中的`proxy` | 将需要治理的请求接入本机代理，并以网络围栏限制直接外连。代理的目的地规则只处理经过它的请求 |
| 通用CLI的allowlist策略 | 对应版本的沙箱网络边界和代理执行目标规则。旧版通用策略和Windows Candidate的字段格式不同，填写前查看本机帮助和匹配的样例 |

通过所用入口支持的配置和授权流程更改网络模式。准备完成只说明选定的授权流程已完成，连接结果要看实际请求。出现准备或连接错误时保留原始原因，别通过删除Windows过滤规则、更改身份、放开网络或扩大目标范围来掩盖错误

<a id="wfp代理和-inspector-怎样配合"></a>

## 代理和Inspector分别处理什么

Windows先检查受保护进程的连接。按有效模式，获准的连接可以直达目标，也可以经过本机服务或Inspector

```mermaid
flowchart LR
    A[受保护执行进程] --> B[Windows 网络访问检查]
    B -->|拒绝| C[连接错误]
    B -->|获准本机路径| D[本机服务或 Inspector]
    D --> E[目标服务]
    B -->|host 等获准直连路径| E
```

代理处理支持的连接和目标规则。WFP不会解密HTTPS。要让Inspector检查正文，客户端需要信任检查证书，还要启用TLS和内容检查，并发送支持的请求格式。见[Inspector](inspector.md)和[网络访问与PII](../protection/network-pii.md)

Windows有效代理配置允许TCP和UDP回环，以便代理和本机程序协作。回环是否可用还取决于版本、授权结果和Windows防火墙。本机服务收到请求后，可能用自己的权限操作或另行外连。因此，即使限制了受保护进程直接外连，也要查清本机中介建立了哪些连接

<a id="怎样验证网络限制"></a>

## 怎样验证目标和转发结果

用合成内容和自己控制的接收端，记录FinShield、测试客户端和Windows版本、执行入口及有效模式。测Agent时另记Agent和发起实际请求的路径

| 路径 | 怎样核对 |
| --- | --- |
| 允许或拒绝的远端目标 | 允许时核对客户端结果和接收端记录。应当拒绝时保留原始连接或代理错误，并确认接收端没有收到请求，以便分辨服务故障 |
| 指定代理 | 查看真实请求有没有经过所选代理。客户端即使设置了代理环境变量，也可能没有采用它 |
| 本机服务 | 分别检查任务需要的回环通信和中介服务独立发起的外连 |
| 内容检查 | 对比普通文本与合成敏感文本，核对接收端实际拿到的载荷，或阻断时未收到请求 |

<a id="集成时应保留哪些信息"></a>

## 集成需要记录什么

记录执行进程、有效模式、授权结果、业务目的地、代理和证书要求。遇到错误时区分Windows连接限制、代理拒绝和TLS失败。配置和接入范围见[配置说明](../protection/configuration.md)、[Agent兼容矩阵](../agents/compatibility.md)和[Windows系统防护](../protection/windows-security.md)

> **限制**
>
> 一个IPv4 TCP请求被拒绝，只覆盖那条路径。需要IPv6、UDP或其他客户端时分别测试。宿主程序能联网也不能用来判断容器连接的结果。各平台与配置的既有记录见[平台记录](../reference/platform-records.md)
