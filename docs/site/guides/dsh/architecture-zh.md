<span id="dsh-desktop-的-finshield设计与运行"></span>
<span id="finshield-for-dsh-desktop-design-and-operation"></span>
# DSH Desktop 的保护流程与组件

FinShield 将 DSH 的执行 Host 及其工具进程放进 Windows AppContainer；桌面 Main 和负责安装、授权协调的更新器仍是普通进程。因此，判断保护是否生效，要看当前 Host 的状态，不能只看插件是否安装。

本文适用于 Windows x64 上的 DSH Desktop `>=0.2.1-rc.5 <0.3.0`。安装入口和日常操作见 [DSH 完整教程](https://github.com/finogeeks/finsafe/blob/main/integrations/dsh/windows/README-zh.md)。

<span id="组件与所有权"></span>
<span id="ipc-and-bound-targets"></span>
<span id="components-and-ownership"></span>
<span id="ipc-与绑定目标"></span>
## 各组件负责什么

| 组件 | 职责与所在位置 |
| --- | --- |
| DSH Main | 承载桌面界面，沿用原有账号与会话；作为普通进程运行。 |
| DSH Host 与插件 | Host 执行 Agent 和工具；插件通过 DSH Gateway 提供页面服务，并读取当前 Host 的保护状态。保护启动后，Host 在 AppContainer 中运行。 |
| 独立更新器 | 在 AppContainer 外运行，复用 DSH 选用的 Node。接收经过认证的固定管理请求，协调原生安装、授权和应用启动。 |
| FinSAFE Node SDK | 随插件交付公共原生 DLL 及依赖，调用现有产品接口。插件没有独立的原生保护引擎。 |
| 安装器、Prepare、AppSeam 与 Core | 安装器部署原生软件，Prepare 准备权限；AppSeam 处理 DSH 兼容设置和启动；Core 执行沙箱隔离。 |

保护中的 Host 可以连接本次会话已有的普通更新器，不能在连接失败时自行启动一个沙箱外更新器。插件页面只提交固定管理操作，不给 Host 任意启动普通进程的能力。关闭页面也不会结束后端或当前保护会话。

<span id="dsh-激活修正2026-11-24"></span>
<span id="node-wrap-launcher"></span>
<span id="restart"></span>
<span id="activation-and-readiness"></span>
<span id="dsh-activation-correction-2026-11-24"></span>
<span id="激活与就绪状态"></span>
<span id="重启"></span>
<span id="node-wrap-启动器"></span>
## 从安装准备到受保护的启动

DSH 管理插件包的安装、启用和加载。首次启用后，缺失的原生软件通过对应版本的完整安装器部署；配置生成和 Windows 授权在后台继续。准备期间 DSH 可以保持普通运行，安装进度不代表当前任务已经受保护。

启动时，插件读取当前 Host 与所选授权的状态：

```mermaid
flowchart TD
    A[Host 加载 FinShield] --> B{当前 Host 已在 AppContainer 中?}
    B -->|是| C[保持当前 Host 并连接已有更新器]
    B -->|否| D{所选授权已完成?}
    D -->|否| E[保持普通运行并显示准备状态]
    D -->|是| F[通过 AppSeam 替换应用启动]
    F --> G[新 Host 在 AppContainer 中加载]
```

替换启动会停止旧 Main，再通过 AppSeam 启动应用并保留新的 Main。新 Main 仍是普通进程，执行 Host 进入 AppContainer。启动不以新 Host 已连接管理通道为前提；之后连接失败会显示实际错误，不自动重复替换。

在已运行的普通会话中完成准备后，保存工作，按页面提示退出 DSH，再手动打开。只有所选原生安装、配置和授权都准备完成，才应出现重新打开的提示；进行中、失败、取消或等待系统重启的任务不能当作已就绪。下次启动仍按当前事实判断，不沿用旧会话的“已保护”结论。

<span id="页面观察与呈现"></span>
<span id="page-observation-and-presentation"></span>
## 怎样理解页面状态

打开 **插件 → 已安装 → FinShield**。页面分别显示当前保护、目标准备和操作错误：

| 观察 | 能说明什么 |
| --- | --- |
| 当前 Host 的 AppContainer token | 当前执行 Host 是否进入了 AppContainer。它本身不证明每条文件或网络规则都已验收。 |
| 所选目标的下载、安装、配置与授权结果 | 下一次启动或更新目标的准备情况；完成后仍需检查实际启动状态。 |
| 状态读取或操作错误 | 对应请求失败的原因。读取失败不能推导为未授权，也不能推导为已保护。 |

当前 Host 可以已受保护，同时另一个版本仍在准备或更新失败。准备页、历史安装记录和更新器存在都不能替代当前 token 观察。状态查询不会自动补做授权、恢复更新器或再次替换应用。

<span id="安装实例与路径"></span>
<span id="policy"></span>
<span id="appseam-settings"></span>
<span id="installation-instances-and-paths"></span>
<span id="appseam-设置"></span>
<span id="策略"></span>
## 配置位置与默认规则

插件使用独立的 `finshield.dsh` 安全域，按请求的发布版本和 Windows 已知目录推导路径。个人版原有文件、配置和授权保留。

| 内容 | 默认位置 |
| --- | --- |
| 原生软件 | `%ProgramFiles%/FinSAFE/dsh-plugin-versions/<release>/` |
| Candidate 与生效配置 | `%ProgramData%/FinSAFE/dsh-plugin-versions/<release>/config/` |
| 下载及安装结果 | `%LOCALAPPDATA%/FinSAFE/dsh-plugin/downloads/<release>/` |
| 插件诊断 | `<DSH_HOME>/finsafe-windows/` |
| 更新器及依赖 | `%LOCALAPPDATA%/FinSAFE/dsh-updater/<version>/` |

Candidate 是待解析的策略输入；原生配置流程生成生效配置，Prepare 负责准备相应权限。复制插件或暂存新版本不会自行增加授权。插件不提供原生安装路径设置。

仓库插件 `0.11.84` 的默认策略把文件系统根规则设为 `read_write`，再对指定敏感路径设置拒绝或只读规则。DSH 数据、默认工作区和临时目录可写；可写文件仍可能被修改或删除。网络模式为 `host`，不会自动启用目的地址过滤、代理、TLS 检查、PII 脱敏或出站内容过滤。具体路径见 [插件默认策略](https://github.com/finogeeks/finsafe/blob/main/docs/zh-CN/protection/defaults.md)，权限检查见 [保护自查](https://github.com/finogeeks/finsafe/blob/main/docs/zh-CN/protection/verify.md)。

<span id="更新准备完成2026-11-24"></span>
<span id="updates-and-removal"></span>
<span id="update-preparation-completion-2026-11-24"></span>
<span id="更新与移除"></span>
## 更新、退出与移除

通过 DSH 更新插件包。已加载插件选择需要准备的原生目标版本；更新器自己的运行版本不能替代该目标。下载会并行尝试配置的公开存储与 GitHub 上的同版本资产，并校验 SHA-256。包更新成功、原生准备完成和当前 Host 使用新版本，是三个不同结果。

DSH 正常退出时，独立更新器随 Main 退出；更新器退出不会反过来终止 DSH。安装工作会随更新器停止，已被原生授权流程接受的工作则可独立继续。中断安装可能留下部分文件或配置，现有记录没有承诺自动检测、修复或回滚。

禁用或移除插件不能把已运行的 Host 移出 AppContainer。退出并重新打开后，新的启动才反映插件加载变化。可执行清理时，AppSeam 恢复它管理的桌面沙箱字段；pnpm 的 `storeDir` 绑定保留。更新器不可用或清理失败时，覆盖设置可能残留，不能假设下次普通启动已恢复全部原值。该流程没有自动崩溃恢复保证。

移除插件包仍保留原生软件、下载、日志、配置和授权。原生软件需通过对应 Windows 已安装应用项或该安装目录的 `finsafe-uninstall.exe` 单独卸载。卸载所选用户/安全域 ID 的授权，也会影响使用同一 ID 的其他安装目录；不同 ID 相互独立。详细操作见 [禁用与移除](https://github.com/finogeeks/finsafe/blob/main/integrations/dsh/windows/OPERATIONS-zh.md#停用与卸载)。

<span id="dsh-插件已知安全漏洞"></span>
<span id="publication-and-verification"></span>
<span id="dsh-plugin-known-security-vulnerabilities"></span>
<span id="发布与验证"></span>
## 已知风险与尚未完成的验收

公开原设计记录列出了两项尚无完整解决证据的启动链风险：

- **DSH-PLUGIN-SEC-01**：可写的插件代码、依赖或加载配置，可能在之后的普通启动或普通更新器中执行。事后复制或计算哈希不能证明其来源可信。
- **DSH-PLUGIN-SEC-02**：沙箱内可写的模块元数据提供了普通 AppSeam/pnpm 使用的 store 路径；该来源的可信性校验仍存在缺口。

当前资料不足以确认这两项风险已经解决。某个 Candidate 路径为只读，不能单独证明整个代码加载和启动链安全；也不应把 IPC 认证视为上述风险的修复。风险原文见 [公开设计中的已知安全漏洞](https://github.com/finogeeks/finsafe/blob/c1fe183c9d25e07740456f158eef512c0e203aef/integrations/dsh/windows/DESIGN.md#dsh-plugin-known-security-vulnerabilities)。

已有单元和受控替身检查覆盖部分任务、状态、绑定、清理和打包逻辑。它们不等于已安装产品的完整验收。原生安装/升级/移除、跨账号授权、实际包更新/移除、完整启动与替换流程、原生通道权限、基线文件写入拒绝及会话 Job 关系，仍需要各自的实际环境证据。公开 DSH 场景评测也不能代替这些生命周期检查。

<span id="问题反馈"></span>
<span id="problem-feedback"></span>
## 集成时需要记录的结果

按 [DSH 完整教程](https://github.com/finogeeks/finsafe/blob/main/integrations/dsh/windows/README-zh.md) 完成安装与状态检查，再用自己的测试文件核对允许和拒绝操作。记录 DSH、插件、原生 FinShield 与 Windows 版本、使用的配置、当前 Host 状态和原始错误。文件操作成功只能证明该操作可用；预期拒绝与当前保护状态也要分别记录。

遇到问题使用 [公开反馈表](https://github.com/finogeeks/finsafe/issues/new/choose)，提交最小复现和脱敏后的错误信息。
