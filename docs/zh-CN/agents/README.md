# Agent 接入

[English](../../en/agents/README.md) · [Documentation](../README.md)

按[兼容矩阵](compatibility.md)选择平台和 Agent 形态。[Codex CLI](codex.md)和[Claude Code CLI](claude.md)已支持文档中的 Windows 命令行接入路径。DSH 可使用[已发布的 Windows 插件](https://github.com/finogeeks/finsafe/blob/main/integrations/dsh/windows/README-zh.md)。WorkBuddy 桌面入口见[接入指南](workbuddy.md)。插件交付状态与 CLI 支持情况分别说明。

Windows 还支持 [OpenCode Desktop 插件或桌面入口](https://github.com/finogeeks/finsafe/blob/main/integrations/opencode/windows/README-zh.md)、[Hermes Desktop 桌面入口](hermes.md#hermes-desktop)和 [Kilo CLI 本地交互 TUI 测试插件](kilo.md#kilo-cli)。各入口的安装方式、版本和保护状态确认见对应章节。

变更设置后，按平台与入口的[配置生效流程](../protection/configuration.md#选择生效流程)操作。新聊天仍可能复用已有执行进程。[FinShield 授权、Agent 工具确认和内容审批](../protection/configuration.md#每次确认是在批准什么)各自决定不同事项，按对应指南保留 Agent 自身的确认。

## 接入指南

- [WorkBuddy](workbuddy.md)
- [DSH Desktop](https://github.com/finogeeks/finsafe/blob/main/integrations/dsh/windows/README-zh.md)
- [Codex CLI](codex.md)
- [Claude Code CLI](claude.md)
- [OpenCode Desktop](https://github.com/finogeeks/finsafe/blob/main/integrations/opencode/windows/README-zh.md)
- [Hermes Desktop](hermes.md#hermes-desktop)
- [Kilo CLI](kilo.md#kilo-cli)

## 选择平台和启动方式

安装前先查[带版本的兼容矩阵](compatibility.md)。CLI 结果不证明同名 Agent 的 Desktop 或 IDE 扩展也受支持。下表链接到各自的规范安装说明，不另写一套插件安装流程。版本范围依据 2026 年 12 月 3 日核对的公开记录；本指南没有新增已安装 Agent 验收。

| 平台／Agent 形态 | 安装与启动 | 开始工作前检查什么 |
| --- | --- | --- |
| Windows DSH Desktop | 在 [DSH Desktop 插件管理器](https://github.com/finogeeks/finsafe/blob/main/integrations/dsh/windows/README-zh.md#在dsh桌面版安装)安装 `@finogeeks2026/finshield-dsh`，完成原生准备和授权，退出并重新打开 DSH | 查看 **Plugins → Installed → FinShield**，再通过工具执行下文文件检查；安装到 `web` 配置是另一目标 |
| Windows OpenCode Desktop | 使用 [Desktop 随带 CLI](https://github.com/finogeeks/finsafe/blob/main/integrations/opencode/windows/README-zh.md#opencode-desktop)或[插件的全局配置入口](https://finshield.finogeeks.club/zh-CN/agents/opencode.html#不使用-cli-安装)。完成准备，退出并重新打开 | 查看 **Settings → FinShield**，再检查实际 Host 工具效果；Desktop Main 仍在沙箱外 |
| Windows WorkBuddy／Hermes Desktop | 单独安装 Agent，通过[独立版 Console／Widget](../getting-started/install.md#windows)启动；[Hermes Desktop](hermes.md#hermes-desktop)使用自己的原生配置 | 确认选中的可执行文件和受保护执行 Host；供应商快捷方式或普通 UI 已打开，不证明该边界成立 |
| Windows Codex CLI | 按[双终端流程](codex.md)，让已准备 FinShield `self-confine` 启动 `app-server`，普通 TUI 再连接它 | 确认实际执行工具的服务端，不只看 TUI 已连接。指南保留 Arena 原版本；已安装 0.11.84 的受保护认证失败见 [Windows 记录](../reference/windows-verification-2026-12-03.md) |
| Windows Claude Code CLI | 按[原生 EXE 流程](claude.md)，通过所选安装已准备的 `self-confine` 启动 | 先确认普通登录与 shell，再检查受保护 CLI 的文件效果；Claude Desktop 与 IDE 形态另行判断 |
| Windows Kilo 本地交互 TUI | 按[固定版本测试插件](kilo.md#kilo-cli)操作：Kilo 7.8.27、插件 `0.11.1-debug.6`、原生 FinShield 0.11.1 | 这是测试交付。进程绑定已有证据，会话恢复和退出验收尚未完成；无头、远程与 IDE 形态不在范围内 |
| macOS arm64 个人 CLI／Codex CLI | [安装匹配归档](../getting-started/install.md#macos)，选择审阅过的 wrapper，再启动新 `run`；见下文流程 | v0.11.85 归档内是可执行文件 0.11.48。Codex 0.152.0 完成过 host 网络文件与模型任务；privacy-guard 快捷入口 TLS 失败，不是成功的那条路径 |
| macOS Hermes／Claude Code CLI | 同样先满足 CLI 前提。Hermes CLI 也可以用 `finsafe hermes`。只使用[实际记录的入口和版本](../reference/macos-verification-2026-12-03.md) | Hermes 0.21.0 通过解释器执行 `--version`、Claude 2.1.212 `--version` 成功；登录／模型任务未完成。这些是组件结果 |
| Linux 个人 CLI／Agent CLI | [安装 linux-x64 与匹配 helper](../getting-started/install.md#linux)，检查宿主和所选 wrapper | 公共 0.11.48 的 Docker `run` 有产品测试证据，但无 Landlock 时未声明读取成功，`self-confine` 拒绝启动。没有 Linux Agent 模型任务验收；独立 0.9.105 aarch64 的 `--version` 不是公共包验收 |
| macOS／Linux OpenCode、agy 与其他示例 | 改策略前审阅[示例目录](https://github.com/finogeeks/finsafe/tree/main/examples/wrapper-policies/agent-sandbox)和兼容矩阵 | 示例可能使用过期参数或更宽授权；文件存在不代表已安装版本验收，也不代表桌面插件发布 |
| 托管／SaaS | 与管理员确认实际交付的[企业入口](../enterprise/README.md) | 本指南不建立通用租户安装器、策略分发命令或完整服务验收 |

使用 WorkBuddy、DSH、Hermes Desktop 或 OpenCode Desktop 时，在“智能体待命”处展开图标。路径有误可在控制台修正，DSH 还需核对 Node.js 目录。点击图标，等待运行；再点绿点图标可回到原实例。

### macOS 与 Linux 个人 CLI 流程

1. 保留所选平台的完整归档，记录实际 `finsafe --version`、Agent 版本和 `probe`／`doctor` 输出。Linux 还需满足该执行模式的宿主前提。先处理缺失前提，不能把启动失败当作工具操作被拒。
2. 确认 Agent 在普通环境中可用，包括所选模型与临时文件任务。FinShield 不创建 Agent 账号；登录凭据不能写进命令、提示词或报告。
3. 复制一份匹配 Agent 运行时的本地策略，检查可执行文件／库路径、可写工作目录、必要配置／状态／缓存目录与网络模式。保留无关文件的限制。旧示例中的 `allow_fallback: true` 或跳过审批参数不是推荐的恢复方式；选择拒绝不完整隔离的行为，保留正常 Agent 确认。
4. 显式选择 wrapper，从它允许的工作目录启动，变更后重新启动进程。下列是**语法模板**，不是本次新验证的 Agent 命令。替换全部占位内容，先准备该入口所需策略，再启动 Agent：

```sh
finsafe --policy /absolute/path/short-lived.yaml run -- /absolute/path/agent AGENT_ARGUMENTS
finsafe --policy /absolute/path/interactive.yaml self-confine -- /absolute/path/agent AGENT_ARGUMENTS
```

`run` 要求 `program_mode: short-lived`；`self-confine` 要求 `interactive` 和宿主支持。macOS 使用新编译的 Seatbelt 配置。Linux `self-confine` 在已有记录中的公共 x64 客户机上未启动。Windows Candidate／Effective 与准备命令不适用于这个 wrapper 流程。见[配置生效](../protection/configuration.md#macos-与-linux-个人-cli)和[文件访问检查](../protection/file-access.md)。

[12 月 3 日 macOS 记录](../reference/macos-verification-2026-12-03.md)明确了下列前提和失败。测试受保护任务前，先在自己的普通环境中检查；这些是当时的结果，不代表当前模型可用性，也不要求修改全局设置。

| Agent／版本 | 已记录的前提或失败 | 重试前检查什么 |
| --- | --- | --- |
| Codex 0.152.0 | 普通 `codex login status` 返回 `Logged in using ChatGPT`。成功的 host 网络任务使用 `gpt-5.6-luna`；`gpt-6.2-sol`、`gpt-4o` 和 `o4-mini` 尝试返回 `model_not_in_accessible_catalog` | 用普通任务确认已登录且模型可用。模型不可用不能检验文件保护 |
| Hermes 0.21.0 | bash wrapper 因 `libreadline` 失败。通过已安装的 Python 解释器可打印版本，但 oneshot 返回 `No access token found for Nous Portal login` | 分别处理运行时启动和普通账号访问；版本成功不证明已登录或工具任务成功 |
| Claude Code 2.1.212 | `--version` 成功；oneshot 返回 `Not logged in · Please run /login` | 先完成 Agent 自身的普通登录流程与文件任务，再判断受保护任务失败是否由 FinShield 导致 |

成功的 Codex host 网络路径不证明隐私检查、`finsafe codex` 快捷入口、所有审批配置或其他 Agent 账号可用。快捷入口的 `invalid peer certificate: UnknownIssuer` 是另一项 TLS 失败；按所选检查路径满足信任前提，不要关闭证书验证。

## 找到实际执行工具的进程

Windows DSH／OpenCode Desktop 入口保护的是执行 Host，普通桌面 UI 连接该 Host：

```mermaid
flowchart LR
    U[普通桌面 UI] --> H[受保护执行 Host]
    H --> T[在该边界内启动的工具]
    U -. 独立连接 .-> E[独立浏览器或 MCP 服务]
```

macOS 个人 CLI `run` 在编译后的 Seatbelt 策略下启动所选程序：

```mermaid
flowchart LR
    S[普通 shell] --> F[FinShield 选择 wrapper]
    F --> A[Seatbelt 限制内的 Agent CLI]
    A --> C[工具子进程]
    A -. 外部请求 .-> E[此次启动之外的服务]
```

Linux 有自己的 bubblewrap／内核前提，不采用上面的 macOS Seatbelt 流程。Windows [Codex 服务端图](codex.md#连接-codex-终端界面)与 [Claude CLI 图](claude.md#启动-claude-cli)分别说明它们的入口。

| 工具或依赖 | 需要确认的边界 |
| --- | --- |
| 原生文件读取／搜索／编辑工具 | 找到实际打开文件的进程。进程内工具直接使用该进程权限，无需启动 Shell。Shell 包装不会拦截普通 UI、IDE 或外部服务端执行的文件操作 |
| Shell、Python／Node、构建工具、Git Bash | 检查实际可执行文件与子进程、运行库、工作／缓存路径和文件结果。Shell 初始化失败是兼容性失败，不是文件拒绝成功 |
| IDE 扩展或 Desktop Main | 属于独立进程／形态；CLI 接入不会把已有 IDE 或 UI 移入沙箱 |
| 浏览器自动化 | 确认是边界内新启动的浏览器子进程，还是控制已有外部浏览器。控制连接成功不证明该浏览器的权限范围 |
| stdio MCP | 检查服务端可执行文件／启动器与子进程，不能只看工具发现。历史 [Windows MCP 记录](../reference/appcontainer-child-process-experiments.md)没有执行 MCP 工具调用 |
| 已有 HTTP MCP、远程构建服务、daemon | 服务有自己的身份、文件和网络权限。本地限制不证明服务端授权或隔离 |

Windows DSH/OpenCode 的公开接入保护执行 Host；这不等于逐项验收了所有 Agent 版本的原生文件工具。[macOS Codex 记录](../reference/macos-verification-2026-12-03.md#通过-run-完成的-agent-文件与-host-network-检查)包含同一选定 `run` 策略下的 Shell 与文件修改效果。[Windows Codex 尝试](../reference/windows-verification-2026-12-03.md#真实-agent-尝试)在文件工具前失败，不能提供原生文件工具验收。本次盘点中的 Linux Agent 模型任务与 MCP 工具调用效果仍未验证。源码版本和覆盖缺口见 [12 月 7 日执行边界审阅](../reference/execution-boundaries-2026-12-07.md)。

边界内启动的子进程仍需归属到实际身份和有效策略。向已有浏览器、MCP 服务端或构建 daemon 发请求，不会让该服务按调用方限制重新启动。服务可能用自己的权限写文件或调用远端 API，因此连接权限、服务端授权与有用任务完成需有各自证据。

## 检查一次任务并处理失败

使用[自有临时文件](../protection/file-access.md)，先做允许的读取／写入任务，再分别尝试修改只读文件和读取拒绝文件。接入验收需要 Agent 实际调用工具，再从宿主检查文件。启动提示、`--version`、模型拒绝或单独产品 shell 测试成功，都不证明完整 Agent 覆盖。将启动身份、可用[诊断证据](../protection/records.md)与原始工具结果一起记录。

| 观察 | 受支持的下一步 |
| --- | --- |
| 普通 Agent 登录／模型任务失败 | 先修 Agent 账号或模型配置；不要把 token 复制进测试资料，也不要假定 FinShield 导致了对照失败 |
| 受保护任务无法读取必要状态或写缓存 | 检查该入口所选策略和授权；通过受支持流程只授予必要路径，重新启动，再重复允许／拒绝检查 |
| 证书／代理错误 | 确认实际检查路径与信任前提，见[网络与 PII](../protection/network-pii.md)；不要关闭证书验证 |
| 进程不对或仍用旧配置 | 结束原执行 Host／服务端，按该入口的重新打开或启动步骤操作；新聊天可能复用旧进程 |
| 入口不支持或缺少宿主能力 | 保留错误与矩阵中的支持等级；不要靠启用回退或借用其他平台配置获得通过 |

检查后结束实际执行进程，按[生命周期指南](../protection/lifecycle.md)处理保留文件和授权。获取帮助时提供版本、形态、所选入口、脱敏规则范围、确切操作、原始错误与独立结果，不附完整凭据或私密对话。
