<span id="opencode-windows-插件架构"></span>
<span id="opencode-windows-plugin-architecture"></span>
# OpenCode Desktop 的保护流程与组件

FinShield 保护 OpenCode Desktop 中执行 Agent 和工具的 Host。桌面 Main 保留在普通环境，安装与授权由独立的普通更新器协调。插件已安装、组件已准备和当前 Host 已受保护是不同状态；集成时应分别检查。

本文面向 Windows x64 的 OpenCode Desktop 插件入口，不适用于 WSL。插件接口依据 OpenCode Desktop/SDK `2.3.0` 的契约实现；其他版本需要兼容性验收。安装命令、配置入口和状态检查见 [OpenCode 完整教程](https://github.com/finogeeks/finsafe/blob/main/integrations/opencode/windows/README-zh.md)。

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
## 组件如何连接

| 组件 | 职责 |
| --- | --- |
| OpenCode Main | 保留桌面窗口，通过 OpenCode 原生业务通道连接执行 Host。 |
| OpenCode Host 与插件 | 执行 Agent 和工具，注册管理接口；保护状态来自当前 Host 的实际 token。 |
| FinShield 设置页 | 通过 OpenCode 原生 RPC 读取状态并提交管理请求，不代理会话业务流量。 |
| 独立更新器 | 在 AppContainer 外运行，通过经过认证的本地管道接收固定请求，使用随包交付的 FinSAFE SDK 调用安装、授权和 AppSeam。 |
| AppSeam 与 Core | AppSeam 完成应用相关的 Host 交接和身份检查，Core 执行 AppContainer 隔离。 |

更新器复用 OpenCode 已安装的可执行文件，以 Bun 的 CLI 模式运行随插件暂存的脚本。它不需要另外安装全局 Node 或下载独立 Node。软件包同时交付公共 SDK、原生 DLL 和 Koffi 依赖；OpenCode 提供自身的插件与 GUI 接口。

这一运行时方案的公开探测使用 OpenCode Desktop `2.3.2`、Bun `1.4.4`、SDK `0.11.50` 和 Koffi `3.1.1`，观察到外部 JavaScript、同步 FFI 和异步原生查询可运行。这不是干净用户环境安装或受保护会话验收。编译时未启用 Bun CLI 能力的可执行文件不能使用此机制；应保留其实际启动错误，不据此宣称所有版本兼容。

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
## 安装准备与 Host 交接

OpenCode 管理插件包的安装和加载。插件注册管理接口后，原生下载、安装及授权在后台进行，不要求桌面启动等待整个准备流程。在普通 Host 中，缺少可用安装或授权尚未完成时保持普通运行；所选授权完成后，启动流程可以通过 AppSeam 交接到受保护 Host。

```mermaid
flowchart LR
    A[OpenCode 加载插件] --> B[读取当前 Host 与所选授权]
    B --> C[保持当前 Host 或执行受保护交接]
    C --> D[观察当前 Host token]
    A --> E[后台准备匹配的原生版本]
    E --> F[准备完成后按提示退出并手动重开]
```

AppSeam 的 Host 交接保留同一个 Main，先启动并确认新的 AppContainer Host，再终止指定的旧 Host。OpenCode 自己负责原生服务注册和业务连接恢复；管理连接还需核对实际连接的 Host。新 Host 就绪不等于 Main 已连接成功。

交接失败时保留实际错误，清理本次尝试的资源，不回滚服务注册或自动重启旧 Host/Main。OpenCode 后续的原生恢复可能启动普通 Host；FinShield 必须按那个 Host 的实际 token 报告，不能继承前一个 Host 的保护状态。

运行中准备完成后，按设置页提示保存工作、选择 **退出 OpenCode**，再手动打开。退出操作不会自动启动替代窗口。已受保护会话的准备更新也需要关闭并重新打开，不承诺在保留窗口的同时热切换原生版本。

保护中的 Host 只连接当前会话已有的普通更新器；连接失败不能从沙箱内启动一个新的普通更新器。关闭设置页不会结束保护会话。桌面再次激活或连接到不同 Host 时，需要重新确认绑定与 token，不能因为 Main 没变就复用旧保护结论。

<span id="sdk-http-查询修订11632026-11-22"></span>
<span id="page-observation-alignment-2026-11-22"></span>
<span id="sdk-http-query-revision-1163-2026-11-22"></span>
<span id="页面观察对齐2026-11-22"></span>
## 状态页分别证明什么

**设置 → FinShield** 同时显示当前执行环境和目标准备进度：

| 状态 | 解释 |
| --- | --- |
| 当前 Host 已进入 AppContainer | 当前执行进程的保护观察；不等于所有策略、模型或 MCP 场景已经验收。 |
| 下载、安装或授权进行中 | 所选目标版本正在准备；当前 Host 的保护状态另行显示。 |
| 准备就绪、等待重新打开 | 下一次启动所需组件和权限已准备；不证明当前普通 Host 已切换。 |
| 读取或命令错误 | 保留原始原因。一个观察失败不能抹掉另一个成功观察，也不能把已就绪目标改说成授权失败。 |

更新器通过 SDK 查询所选原生实例的状态，当前 Host 的 token 仍是保护事实。HTTP 查询成功不能证明 Main 已连接到该 Host；查询失败也不能伪造“未保护”或“授权失败”。观察状态不会触发新安装或恢复操作。

<span id="推导操作输入2026-11-24"></span>
<span id="configuration-and-removal"></span>
<span id="derived-operation-inputs-2026-11-24"></span>
<span id="配置与移除"></span>
## 配置与默认权限

OpenCode 的全局配置是插件加载入口。原生软件默认位于 `%ProgramFiles%/FinSAFE/opencode-plugin-versions/<version>/`，配置位于 `%ProgramData%/FinSAFE/opencode-plugin-versions/<version>/config/`。路径从加载的插件版本和 Windows 已知目录推导；原生可执行文件、YAML 和版本根目录的手动覆盖方式已经停用，也不再读写旧的 `finsafe-windows/config.json`。

插件使用 `finshield.opencode` 安全域。原生配置流程把 Candidate 策略输入解析为生效配置，再由授权流程准备权限。暂存新版本会保留已编辑的 Candidate，并让旧的活动配置留在原处；新版本安装完成不表示当前 Host 已采用它。

仓库插件 `0.11.84` 的默认文件系统根规则为 `read_write`，另对指定凭据和浏览器数据目录设拒绝或只读规则。OpenCode 配置、缓存、数据和默认工作区等目录仍可写。默认策略不把文件访问限制在工作区，也没有通用 `.env` 文件名拒绝规则。网络为 `host`，不自动提供目的地址过滤、TLS 检查或 PII 脱敏。详见 [插件默认策略](https://github.com/finogeeks/finsafe/blob/main/docs/zh-CN/protection/defaults.md) 和 [网络与 PII 条件](https://github.com/finogeeks/finsafe/blob/main/docs/zh-CN/protection/network-pii.md)。

<span id="手动重新打开修订2026-11-22"></span>
<span id="available-package-updates"></span>
<span id="manual-reopen-revision-2026-11-22"></span>
<span id="可用包更新"></span>
## 更新、退出与移除

OpenCode 负责更新插件包；FinShield 页展示可用更新，由用户发起安装。只有新插件实际加载后，它的版本才成为原生准备目标。包更新成功不等于新模块已加载；如果需要先重开才能加载新插件，后续原生准备完成仍可能要求再次重开。

保护会话中的新插件可以请求已有普通更新器准备新原生目标。该更新器继续使用自己启动时的运行时和 SDK，不能据此把它的版本显示为目标版本。匹配的原生安装器下载会并行尝试配置的公开存储与同版本 GitHub 资产，并校验 SHA-256。包完成、模块版本、原生准备和当前保护应分别显示。

**Extensions 开关只控制 GUI**，不能据此判断服务端插件已经停用。服务端加载由 OpenCode 原生配置的禁用条目控制。移除插件包会释放管理绑定，但不会把当前 Host 移出 AppContainer，也不卸载原生软件、删除配置或撤销授权。插件没有原生卸载操作；需要单独卸载时，使用 [安装指南中的更新与卸载入口](https://github.com/finogeeks/finsafe/blob/main/docs/zh-CN/getting-started/install.md#升级与卸载)。

<span id="此次对齐的验证"></span>
<span id="design-references-and-local-ownership"></span>
<span id="verification-for-this-alignment"></span>
<span id="设计参考与本地责任归属"></span>
## 证据范围与待验收项目

插件接口依据公开 OpenCode `v2.3.0` 源码，提交为 `a6b15d33daf6ab7d35569f6d711fdb630b9f04e7`。它使用现有服务注册、Promise RPC 和 GUI 设置页，不通过桌面补丁、额外会话代理来接管业务连接。上面的运行时探测与单元、页面替身检查，均不能替代实际安装验收。

当前资料仍留下这些缺口：

- 同一个 Main 中的插件重载与真正启动，没有可靠的等价阶段信号；适配器的启动默认行为不能证明应用确实刚启动。
- 跨原生版本的授权凭据复用、原生交接失败路径、完整崩溃恢复及多窗口恢复，尚未完成相应的已安装环境验收。
- 模型请求、MCP 与网络业务场景仍需单独验收；文件读写检查不覆盖这些流程。

集成检查应记录 OpenCode、插件、SDK/原生 FinShield 和 Windows 版本，分别核对当前 token、Main 与 Host 连接、准备结果及预期文件权限。按 [OpenCode 完整教程](https://github.com/finogeeks/finsafe/blob/main/integrations/opencode/windows/README-zh.md) 完成可观察的文件检查，再检查你的具体模型、工具和恢复场景；不要把一次启动成功外推为全部场景通过。
