---
pageType: capability
---

<span id="dsh-desktop-的-finshield设计与运行"></span>
<span id="finshield-for-dsh-desktop-design-and-operation"></span>

<a id="dsh-desktop-的保护流程与组件"></a>

# DSH Desktop

[English](DESIGN.md)

在Windows上，DSH的桌面窗口由Main进程运行，Agent和工具由另一个进程（Host）执行。受保护启动时，FinShield把Host和工具进程放进AppContainer。Main和负责安装、授权的更新器仍在沙箱外

适用于Windows x64上的DSH Desktop `>=0.2.1-rc.5 <0.3.0`。安装插件和查看当前Host的保护状态，见[DSH桌面版](https://github.com/finogeeks/finsafe/blob/main/integrations/dsh/windows/README-zh.md)

<span id="组件与所有权"></span>
<span id="ipc-and-bound-targets"></span>
<span id="components-and-ownership"></span>
<span id="ipc-与绑定目标"></span>

## 各组件负责什么

| 组件 | 做什么 |
| --- | --- |
| DSH Main | 显示桌面窗口，沿用现有账号和会话，在沙箱外运行 |
| DSH Host与插件 | Host执行Agent和工具。插件通过DSH Gateway提供页面，并读取当前Host的保护状态。保护启动后，Host在AppContainer里运行 |
| 独立更新器 | 在AppContainer外运行，用DSH选中的Node。它接收经过认证的固定管理请求，协调原生安装、授权和应用启动 |
| FinSAFE Node SDK | 随插件带上公共原生DLL和依赖，调用现有产品接口。插件没有另一套原生保护引擎 |
| 安装器、Prepare、AppSeam与Core | 安装器部署原生组件，Prepare为配置中的资源准备权限。AppSeam应用DSH兼容设置并启动应用，Core执行沙箱限制 |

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

DSH负责安装、启用和加载插件。第一次启用时，如果缺少原生组件，对应版本的安装器会补齐组件，随后在后台生成配置、办理Windows授权。原先在沙箱外运行的Host仍可继续执行任务；页面上的安装进度显示的是所选版本的准备进度

每次启动时，插件先看当前Host是否已经进入AppContainer，再根据所选授权是否就绪决定怎样启动

```mermaid
flowchart TD
    A[Host 加载 FinShield] --> B{当前 Host 已在 AppContainer 中?}
    B -->|是| C[保持当前 Host 并连接已有更新器]
    B -->|否| D{所选授权已完成?}
    D -->|否| E[保持普通运行并显示准备状态]
    D -->|是| F[通过 AppSeam 替换应用启动]
    F --> G[新 Host 在 AppContainer 中加载]
```

需要替换启动时，旧Main退出，AppSeam重新启动DSH。新Main仍在沙箱外，执行Host进入AppContainer。应用启动时不用等待新Host连上管理通道。如果随后连接失败，页面会显示错误，不会自动再重启一次

如果准备工作是在普通会话里完成的，按页面提示保存工作、退出，再手动打开DSH。只有所选原生版本安装完毕、配置已生成、授权已完成，页面才应提示重开。如果任务还在运行、失败、已取消或正在等待系统重启，就还没准备好。重开后查看新Host的保护状态，旧会话的结果不适用于它

<span id="页面观察与呈现"></span>
<span id="page-observation-and-presentation"></span>

<a id="怎样理解页面状态"></a>

## 怎样读页面状态

打开**插件 → 已安装 → FinShield**。同一页既显示当前Host是否受保护，也显示下一次启动所需的组件准备到了哪一步

| 你看到的 | 怎么读 |
| --- | --- |
| 当前Host的AppContainer token | 当前执行Host有没有进入AppContainer。文件规则和网络规则要另外检查 |
| 所选版本的下载、安装、配置和授权进度 | 这组进度针对下次启动准备使用的版本。完成后，重新打开DSH并查新Host的保护状态 |
| 读取状态或执行操作时报错 | 如果整个状态请求失败，处理错误后重新查当前Host。如果只是更新器报错，页面仍可能读到当前Host的有效token。不要沿用另一个Host的状态 |

旧版本的Host可以继续在沙箱里工作，即使新版还在准备或更新失败了。判断当前Host要看它自己的token；以前的安装记录和正在运行的更新器都无法代替它。查看状态不会重新授权、重启更新器或触发替换启动

<span id="安装实例与路径"></span>
<span id="policy"></span>
<span id="appseam-settings"></span>
<span id="installation-instances-and-paths"></span>
<span id="appseam-设置"></span>
<span id="策略"></span>

<a id="配置位置与默认规则"></a>

## 配置放在哪里，默认规则是什么

插件使用单独的安全域`finshield.dsh`，根据所选版本和Windows已知目录确定安装位置。个人版已有的文件、配置和授权会保留

| 内容 | 默认位置 |
| --- | --- |
| 原生软件 | `%ProgramFiles%/FinSAFE/dsh-plugin-versions/<release>/` |
| Candidate与生效配置 | `%ProgramData%/FinSAFE/dsh-plugin-versions/<release>/config/` |
| 下载及安装结果 | `%LOCALAPPDATA%/FinSAFE/dsh-plugin/downloads/<release>/` |
| 插件诊断 | `<DSH_HOME>/finsafe-windows/` |
| 更新器及依赖 | `%LOCALAPPDATA%/FinSAFE/dsh-updater/<version>/` |

原生配置流程把Candidate策略解析成生效配置，再由Prepare准备相应权限。仅仅复制插件或暂存新版，并不会给它增加授权。插件没有用来更改原生安装路径的设置

仓库插件`0.11.84`的默认策略把文件系统根规则设为`read_write`，再对指定的敏感路径设置拒绝或只读。DSH数据、默认工作区和临时目录可写。可写文件仍可能被修改或删除。网络模式是`host`，不会自动打开目的地址过滤、代理、TLS检查、PII脱敏或出站内容过滤。具体路径见[插件默认防护](https://github.com/finogeeks/finsafe/blob/main/docs/zh-CN/protection/defaults.md)，权限检查见[检查防护是否生效](https://github.com/finogeeks/finsafe/blob/main/docs/zh-CN/protection/verify.md)

<span id="更新准备完成2026-11-24"></span>
<span id="updates-and-removal"></span>
<span id="update-preparation-completion-2026-11-24"></span>
<span id="更新与移除"></span>

## 更新、退出与移除

在DSH里更新插件包后，由已加载的插件选择需要的原生组件版本。更新器自己的版本号不能用来判断要装哪个版本。下载时，更新器同时尝试配置的公开发布存储和GitHub上的同版本安装包，并校验SHA-256。插件包已更新时，原生组件可能还在安装。等配置和授权完成，重开DSH，再核对实际运行的版本和Host的保护状态

正常退出DSH时，Main和更新器都会退出，安装也随更新器停止。单独退出更新器不会关闭DSH，原生授权流程已接受的工作仍可能继续。安装中断后，可能只写入了一部分文件或配置。继续前先检查这些内容，现有记录没有确认它们一定会自动检测、修复或回滚

停用或移除插件后，正在运行的Host仍留在AppContainer里，直到退出。重开DSH才会使用更改后的插件加载设置。清理成功时，AppSeam恢复它管理的桌面沙箱字段，但pnpm的`storeDir`绑定会保留。如果更新器不可用、清理失败或DSH崩溃，原来的覆盖设置可能仍在，下次普通启动后要重新核对

移除插件包会保留原生组件、下载、日志、配置和授权。要卸载原生组件，在Windows已安装应用中选对应的条目，或运行该安装目录里的`finsafe-uninstall.exe`。撤销所选用户或安全域ID的授权，也会影响使用同一ID的其他安装目录。不同ID互不影响。操作见[停用与卸载](https://github.com/finogeeks/finsafe/blob/main/integrations/dsh/windows/OPERATIONS-zh.md#停用与卸载)

<span id="dsh-插件已知安全漏洞"></span>
<span id="publication-and-verification"></span>
<span id="dsh-plugin-known-security-vulnerabilities"></span>
<span id="发布与验证"></span>

<a id="已知风险与尚未完成的验收"></a>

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

<a id="集成时需要记录的结果"></a>

## 如何核对一次文件操作

按[DSH桌面版](https://github.com/finogeeks/finsafe/blob/main/integrations/dsh/windows/README-zh.md)完成安装，记下DSH、插件、原生FinShield和Windows的版本、所用配置及当前Host状态。用自己的测试文件做两次操作：在可写工作区改一份文件，确认新内容已保存；如果有只读测试目录，试着改里面的文件，记下工具返回的错误，并确认原文仍在

如果结果和规则不符，用[公开反馈表](https://github.com/finogeeks/finsafe/issues/new/choose)提交复现所需的最少步骤、两次操作的实际结果和脱敏后的原始错误。把Host状态单独列出，方便区分启动问题和文件规则问题
