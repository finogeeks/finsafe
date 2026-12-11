---
pageType: capability
---

<span id="dsh-desktop-的-finshield设计与运行"></span>
<span id="finshield-for-dsh-desktop-design-and-operation"></span>

# DSH Desktop

[English](DESIGN.md)

FinShield把DSH的执行Host和它的工具进程放进Windows AppContainer。桌面Main，以及负责安装和授权的更新器，仍是普通进程

要判断保护有没有生效，看当前Host的状态。插件已经安装，还要再看这个状态

这页适用于Windows x64上的DSH Desktop `>=0.2.1-rc.5 <0.3.0`。安装和每天怎么用，见[DSH桌面版](https://github.com/finogeeks/finsafe/blob/main/integrations/dsh/windows/README-zh.md)

<span id="组件与所有权"></span>
<span id="ipc-and-bound-targets"></span>
<span id="components-and-ownership"></span>
<span id="ipc-与绑定目标"></span>

## 各组件负责什么

| 组件 | 做什么 |
| --- | --- |
| DSH Main | 放桌面窗口，沿用原来的账号和会话，作为普通进程运行 |
| DSH Host与插件 | Host执行Agent和工具。插件通过DSH Gateway提供页面，并读取当前Host的保护状态。保护启动后，Host在AppContainer里运行 |
| 独立更新器 | 在AppContainer外运行，用DSH选中的Node。它接收经过认证的固定管理请求，协调原生安装、授权和应用启动 |
| FinSAFE Node SDK | 随插件带上公共原生DLL和依赖，调用现有产品接口。插件没有另一套原生保护引擎 |
| 安装器、Prepare、AppSeam与Core | 安装器部署原生软件。Prepare准备权限。AppSeam处理DSH兼容设置和启动。Core执行沙箱隔离 |

保护中的Host可以连接这次会话里已有的普通更新器。连接失败时，它不能自己再启动一个沙箱外的更新器。插件页面只提交固定的管理操作，不让Host任意启动普通进程。关掉页面，后端和当前保护会话还在运行

<span id="dsh-激活修正2026-11-24"></span>
<span id="node-wrap-launcher"></span>
<span id="restart"></span>
<span id="activation-and-readiness"></span>
<span id="dsh-activation-correction-2026-11-24"></span>
<span id="激活与就绪状态"></span>
<span id="重启"></span>
<span id="node-wrap-启动器"></span>

## 从安装准备到受保护的启动

DSH负责插件包的安装、启用和加载。第一次启用时，缺的原生软件用对应版本的完整安装器部署。配置生成和Windows授权在后台继续。准备期间DSH可以保持普通运行。安装进度是目标的准备情况，这次任务还没有因此进入保护

启动时，插件读取当前Host和选中授权的状态

```mermaid
flowchart TD
    A[Host 加载 FinShield] --> B{当前 Host 已在 AppContainer 中?}
    B -->|是| C[保持当前 Host 并连接已有更新器]
    B -->|否| D{所选授权已完成?}
    D -->|否| E[保持普通运行并显示准备状态]
    D -->|是| F[通过 AppSeam 替换应用启动]
    F --> G[新 Host 在 AppContainer 中加载]
```

替换启动会停掉旧的Main，再通过AppSeam启动应用，并留下新的Main。新Main仍是普通进程，执行Host进入AppContainer。启动不等待新Host连上管理通道。之后连接失败会显示实际错误，不会自动再做一次替换

在已经运行的普通会话里准备完成以后，保存工作，按页面提示退出DSH，再自己打开。只有选中的原生安装、配置和授权都准备完成，页面才应该提示重新打开。进行中、失败、取消，或还在等系统重启的任务，都还没就绪。下次启动按当时的事实判断，不沿用旧会话里“已保护”的结论

<span id="页面观察与呈现"></span>
<span id="page-observation-and-presentation"></span>

## 怎样读页面状态

打开**插件 → 已安装 → FinShield**。页面分开显示当前保护、目标准备和操作错误

| 你看到的 | 怎么读 |
| --- | --- |
| 当前Host的AppContainer token | 当前执行Host有没有进入AppContainer。文件规则和网络规则要另外检查 |
| 选中目标的下载、安装、配置和授权结果 | 下一次启动或更新目标准备到了哪一步。准备完成以后，仍要检查实际启动状态 |
| 状态读取或操作错误 | 这一次请求失败的原因。整个状态请求失败时，先解决错误，再查当前Host，不沿用别的Host的状态。更新器报错时，仍可能独立读到当前Host的有效token |

当前Host可以已经受保护，同时另一个版本还在准备，或那次更新失败了。准备页、历史安装记录、更新器在不在，都代替不了当前token。查状态不会自动补做授权，不会恢复更新器，也不会再次替换应用

<span id="安装实例与路径"></span>
<span id="policy"></span>
<span id="appseam-settings"></span>
<span id="installation-instances-and-paths"></span>
<span id="appseam-设置"></span>
<span id="策略"></span>

## 配置放在哪里，默认规则是什么

插件使用单独的`finshield.dsh`安全域。路径按请求的发布版本和Windows已知目录推导。个人版原来的文件、配置和授权都还留着

| 内容 | 默认位置 |
| --- | --- |
| 原生软件 | `%ProgramFiles%/FinSAFE/dsh-plugin-versions/<release>/` |
| Candidate与生效配置 | `%ProgramData%/FinSAFE/dsh-plugin-versions/<release>/config/` |
| 下载及安装结果 | `%LOCALAPPDATA%/FinSAFE/dsh-plugin/downloads/<release>/` |
| 插件诊断 | `<DSH_HOME>/finsafe-windows/` |
| 更新器及依赖 | `%LOCALAPPDATA%/FinSAFE/dsh-updater/<version>/` |

Candidate是待解析的策略输入。原生配置流程生成生效配置，Prepare准备对应的权限。复制插件，或暂存一个新版本，不会多出一份授权。插件里没有原生安装路径这项设置

仓库插件`0.11.84`的默认策略把文件系统根规则设为`read_write`，再对指定的敏感路径设置拒绝或只读。DSH数据、默认工作区和临时目录可写。可写文件仍可能被修改或删除。网络模式是`host`，不会自动打开目的地址过滤、代理、TLS检查、PII脱敏或出站内容过滤。具体路径见[插件默认防护](https://github.com/finogeeks/finsafe/blob/main/docs/zh-CN/protection/defaults.md)，权限检查见[检查防护是否生效](https://github.com/finogeeks/finsafe/blob/main/docs/zh-CN/protection/verify.md)

<span id="更新准备完成2026-11-24"></span>
<span id="updates-and-removal"></span>
<span id="update-preparation-completion-2026-11-24"></span>
<span id="更新与移除"></span>

## 更新、退出与移除

通过DSH更新插件包。已经加载的插件选择要准备的原生目标版本。不要把更新器自己正在跑的版本当成这个目标。下载会并行尝试配置的公开存储，以及GitHub上的同版本资产，并校验SHA-256。包更新成功、原生准备完成、当前Host用上新版本，要分开看。三件事里完成一件，另外两件不一定已经完成

DSH正常退出时，独立更新器随Main退出。更新器退出不会反过来停掉DSH。安装工作跟着更新器停。原生授权流程已经接受的工作，可以自己继续。中断安装可能留下一部分文件或配置。现有记录没有承诺自动检测、修复或回滚，继续操作前先检查这些项目

停用或移除插件，不能把已经在跑的Host移出AppContainer。退出并重新打开以后，新的启动才反映插件加载的变化。清理能够执行时，AppSeam恢复它管理的桌面沙箱字段，pnpm的`storeDir`绑定仍留着。更新器不可用，或清理失败时，覆盖设置可能还在。不要以为下一次普通启动已经恢复了全部原值。这个清理流程没有自动崩溃恢复保证，崩溃后要重新检查这些设置

移除插件包以后，原生软件、下载、日志、配置和授权都还在。原生软件要在对应的Windows已安装应用里卸载，或运行这个安装目录里的`finsafe-uninstall.exe`。卸载选中的用户或安全域ID的授权时，使用同一个ID的别的安装目录也会受影响。不同ID互不影响。步骤见[停用与卸载](https://github.com/finogeeks/finsafe/blob/main/integrations/dsh/windows/OPERATIONS-zh.md#停用与卸载)

<span id="dsh-插件已知安全漏洞"></span>
<span id="publication-and-verification"></span>
<span id="dsh-plugin-known-security-vulnerabilities"></span>
<span id="发布与验证"></span>

## 已知限制

> **限制**
>
> - **DSH-PLUGIN-SEC-01**：可写的插件代码、依赖或加载配置，可能在后续普通启动或普通更新器里执行。需要核对加载来源，不能只靠事后复制或计算哈希
> - **DSH-PLUGIN-SEC-02**：沙箱里可写的模块元数据提供AppSeam和pnpm使用的store路径，其来源校验仍有缺口。核对启动链时要一并检查这个输入
> - Candidate文件只读和IPC认证，不能代替整个代码加载与启动链的检查。选用这个集成前，核对两项风险的解决记录和生命周期验收范围
>
> 已有公开资料不足以确认两项风险已经解决。原始记录和验收缺口见[DSH集成记录](https://github.com/finogeeks/finsafe/blob/main/docs/zh-CN/reference/dsh-integration-records.md)

<span id="问题反馈"></span>
<span id="problem-feedback"></span>

## 集成时要记下什么

按[DSH使用说明](https://github.com/finogeeks/finsafe/blob/main/integrations/dsh/windows/README-zh.md)完成安装和状态检查，再用自己的测试文件核对允许和拒绝。记下DSH、插件、原生FinShield和Windows的版本，使用的配置，当前Host状态，以及原始错误。文件操作成功，只说明这次操作能用。预期中的拒绝，和当前保护状态，要分开记

遇到问题，用[公开反馈表](https://github.com/finogeeks/finsafe/issues/new/choose)，提交最小复现和脱敏后的错误信息
