---
pageType: capability
---

<a id="opencode-desktop-的保护流程与组件"></a>
<span id="opencode-windows-插件架构"></span>
<span id="opencode-windows-plugin-architecture"></span>

# OpenCode Agent 隔离：Windows 桌面防护架构

<a id="opencode-desktop"></a>

[English](DESIGN.md)

在Windows x64上，FinShield通过受保护启动把OpenCode Desktop的Agent执行Host放入AppContainer，Main和更新器留在沙箱外。Host执行Agent和工具，Main显示桌面窗口，更新器处理安装与授权。插件按OpenCode Desktop/SDK `2.3.0`接口接入，其他版本需要单独验收；WSL不适用。安装入口见[OpenCode教程](https://github.com/finogeeks/finsafe/blob/main/integrations/opencode/windows/README-zh.md)。

<a id="组件如何连接"></a>
<span id="复用-opencode-运行时11892026-11-25"></span>
<span id="shared-updater-extraction-contract"></span>
<span id="components"></span>
<span id="installation-dependencies"></span>
<span id="plugin-independence"></span>
<span id="reuse-opencodes-runtime-1189-2026-11-25"></span>
<span id="插件独立性"></span>
<span id="安装依赖"></span>
<span id="组件"></span>
<span id="共用更新器提取契约"></span>

## 窗口、Host和更新器怎样连接

| 组件 | 处理什么 |
| --- | --- |
| Main和Host | Main通过OpenCode原生服务连接执行Host。Host运行工具，插件注册管理接口。桌面设置页通过原生Promise RPC读取状态、提交请求，会话业务流量仍走原来的连接 |
| 普通更新器 | 在AppContainer外，通过经过认证的本地管道接收固定请求，调用随包FinSAFE SDK执行安装、授权和AppSeam操作 |
| AppSeam和Core | AppSeam负责替换Host并检查身份，Core用AppContainer实施隔离 |

更新器复用已安装的OpenCode可执行文件，以Bun CLI模式运行插件暂存的脚本。插件带有公共SDK、原生DLL和Koffi，OpenCode提供插件和GUI接口，无需安装全局Node或另行下载Node。如果可执行文件编译时没有启用Bun CLI，这种启动会失败，保留实际错误以判断版本兼容性

<a id="安装准备与-host-交接"></a>
<span id="分离启动决策修订2026-11-23"></span>
<span id="opencode-desktop-reattachment"></span>
<span id="startup-through-appseam"></span>
<span id="startup-and-handoff-simplification-2026-11-23"></span>
<span id="independent-runs-2026-11-23"></span>
<span id="separate-startup-decision-revision-2026-11-23"></span>
<span id="独立运行2026-11-23"></span>
<span id="简化启动与交接2026-11-23"></span>
<span id="通过-appseam-启动"></span>
<span id="opencode-桌面重新附加"></span>

## 启动时怎样交接Host

OpenCode安装和加载插件。插件注册管理接口后，更新器在后台下载、安装原生版本并准备授权，桌面无需等待。在缺少可用安装或选定授权未完成时，普通Host继续运行。准备就绪后，启动流程可以通过AppSeam交接

```mermaid
flowchart LR
    A[OpenCode 加载插件] --> B[读取当前 Host 与所选授权]
    B --> C[保持当前 Host 或执行受保护交接]
    C --> D[观察当前 Host token]
    A --> E[后台准备匹配的原生版本]
    E --> F[准备完成后按提示退出并手动重开]
```

AppSeam保留同一个Main，先启动并确认新的AppContainer Host，再终止指定的旧Host。OpenCode负责原生服务注册和业务连接恢复。新Host就绪后，管理连接还要确认Main实际连到哪个Host

交接失败时会报告原始错误，释放本次尝试的资源，不会回滚服务注册或自动重启旧Host或Main。OpenCode随后恢复时可能启动普通Host，保护状态要重新读取那个Host的token。再次激活桌面或连接到不同Host时，也要重新核对管理绑定和token

受保护Host只会连接当前会话已有的普通更新器。如果连接失败，沙箱内的Host不能再启动一个普通更新器。关闭设置页不会停止保护会话

<a id="状态页分别证明什么"></a>
<span id="sdk-http-查询修订11632026-11-22"></span>
<span id="page-observation-alignment-2026-11-22"></span>
<span id="sdk-http-query-revision-1163-2026-11-22"></span>
<span id="页面观察对齐2026-11-22"></span>

## 如何读懂设置页的状态

在**设置 → FinShield**中，当前Host的token说明执行进程是否在AppContainer。旁边的下载、安装和授权进度属于选定的原生版本。“准备就绪、等待重新打开”时，保存工作，选择**退出OpenCode**，再手动打开。退出不会启动替代窗口，已受保护会话准备好更新时也要重开

更新器通过SDK查询选定原生实例的状态。HTTP查询成功后，仍要核对Main连接的Host。查询失败时保留原始错误和其他已经读到的结果，不把目标改报成授权失败，也不把当前Host改报成未保护。查看状态不会触发安装或恢复

<a id="配置与默认权限"></a>
<span id="推导操作输入2026-11-24"></span>
<span id="configuration-and-removal"></span>
<span id="derived-operation-inputs-2026-11-24"></span>
<span id="配置与移除"></span>

## 配置和默认权限

OpenCode通过全局配置加载插件。插件根据已加载的版本和Windows已知目录找到原生软件及配置，默认位置分别为`%ProgramFiles%/FinSAFE/opencode-plugin-versions/<version>/`和`%ProgramData%/FinSAFE/opencode-plugin-versions/<version>/config/`。手动指定原生可执行文件、YAML或版本根目录的方式已停用，也不再读写`finsafe-windows/config.json`

插件使用`finshield.opencode`安全域。配置流程把Candidate解析为有效配置，授权流程再准备权限。暂存新版本时会保留编辑过的Candidate，旧的活动配置仍在原处。原生安装完成后，当前运行的Host不会自动采用新版本

插件`0.11.89`的[随包策略](https://github.com/finogeeks/finsafe/blob/ac4f94181d3022ad03229fb83e97874ff8307538/integrations/opencode/windows/policy/candidate.yaml)把根规则设为`read_write`，对指定凭据和浏览器数据路径另设拒绝或只读。OpenCode配置、缓存、数据、默认工作区和部分工作区外路径仍能写入，没有通用的`.env`文件名拒绝规则。默认`host`网络不会启用目标过滤、TLS检查或PII脱敏。见[插件默认策略](https://github.com/finogeeks/finsafe/blob/main/docs/zh-CN/protection/defaults.md)和[网络与PII](https://github.com/finogeeks/finsafe/blob/main/docs/zh-CN/protection/network-pii.md)

<a id="更新退出与移除"></a>
<span id="手动重新打开修订2026-11-22"></span>
<span id="available-package-updates"></span>
<span id="manual-reopen-revision-2026-11-22"></span>
<span id="可用包更新"></span>

## 更新或移除后，当前会话怎样变化

OpenCode负责更新插件包。FinShield页显示可用更新，由用户发起安装。只有加载新插件后，新版本才成为原生准备目标。如果需要重开才能加载新模块，后续原生准备完成时可能还要再重开一次

受保护会话中的新插件可以请已有的普通更新器准备目标版本。更新器仍使用启动时的运行时和SDK。下载匹配的原生安装器时，会并行尝试配置的公开存储与同版本GitHub资产，并校验SHA-256。分别查看包安装结果、已加载的模块版本、原生目标准备进度和当前Host的token

**Extensions**开关只控制GUI。要禁用服务端插件，需要使用OpenCode原生配置的禁用条目。移除插件包会释放管理绑定，当前Host仍在AppContainer，原生软件、配置和授权也会保留。插件不提供原生卸载操作。见[升级与卸载](https://github.com/finogeeks/finsafe/blob/main/docs/zh-CN/protection/lifecycle.md#升级与卸载)

<a id="证据范围与待验收项目"></a>
<span id="此次对齐的验证"></span>
<span id="design-references-and-local-ownership"></span>
<span id="verification-for-this-alignment"></span>
<span id="设计参考与本地责任归属"></span>

## 哪些场景需要单独检查

记录OpenCode、插件、SDK、原生FinShield和Windows版本。按[OpenCode教程](https://github.com/finogeeks/finsafe/blob/main/integrations/opencode/windows/README-zh.md)分别检查当前token、Main实际连接的Host、目标准备结果和预期文件权限

> **限制**
>
> - 同一Main内的插件重载和真正启动还没有可靠的等价阶段信号。适配器使用启动默认值时，也可能只是插件重载
> - 跨原生版本复用授权凭据、原生交接失败、完整崩溃和多窗口恢复，仍缺对应安装环境的验收
> - 文件读写通过后，模型请求、MCP和业务网络仍需分别测试。接口来源和运行时探测范围见[OpenCode组件记录](https://github.com/finogeeks/finsafe/blob/main/docs/zh-CN/reference/platform-records.md#opencode-runtime)
