# Agent 兼容矩阵

[English](../../en/agents/compatibility.md) · [文档目录](../README.md) · [快速开始](../getting-started/install.md)

FinShield 面向主流 Agent 提供安全边界。优先使用已发布的 Agent 接入插件；没有插件时，可以通过 `finsafe` 命令行接入。产品支持 Windows、macOS 和 Linux，但每个 Agent 的形态、接入方式和验证范围需分别确认。

本页于 2026-11-24 整理；macOS 个人 CLI、macOS Codex 完整 Agent、Linux Docker `run`、同日 Agent `--version`／Landlock 后续，以及随后的配置生效实测补充于 2026-12-03。**已支持 CLI**表示现在即可通过命令行接入；**已发布**表示有公开交付入口；**测评验证**表示有特定版本、配置和案例的测评证据；**有示例**表示有策略材料，仍需验证当前版本。Agent 接入能力与独立插件交付状态分别列出，暂无公开插件入口不影响已有 CLI 接入。

## 按 Agent 选择

[接入流程](README.md#选择平台和启动方式)链接各入口的安装、启动和验证步骤，并说明账号／状态访问、外部工具与排错方式；与本矩阵的版本范围一起使用。

| Agent／形态 | 平台 | Agent 接入插件 | 非插件接入 | 版本与验证范围 |
| --- | --- | --- | --- | --- |
| DSH Desktop | Windows x64 | **已发布**：`@finogeeks2026/finshield-dsh` | FinShield 桌面入口 | 插件要求 DSH `>=0.2.1-rc.5 <0.3.0`、Node `>=24.9.0`；以[插件说明](https://github.com/finogeeks/finsafe/blob/main/integrations/dsh/windows/README-zh.md)为准 |
| OpenCode Desktop | Windows x64 | **已发布**：`@finogeeks2026/finshield-opencode`；见[安装说明](https://github.com/finogeeks/finsafe/blob/main/integrations/opencode/windows/README-zh.md#opencode-desktop) | FinShield 辅助控制台／悬浮控件桌面入口 | 接入目标为 Desktop/SDK 2.3.0；2.3.2 另有已安装版本退出记录。插件保护执行 Host，桌面 Main 保持普通进程；具体 Agent 版本以已发布插件的要求为准 |
| Hermes Desktop | Windows x64 | 本页不提供已发布的 Hermes 独立插件入口 | FinShield 辅助控制台／悬浮控件桌面入口；见[启动说明](hermes.md#hermes-desktop) | 可发现已注册 MSIX 和源码安装。桌面以原生配置连接受保护的执行 Host，桌面界面本身不在隔离内；Hermes 实验插件与该启动入口分别说明 |
| Kilo CLI，本地交互 TUI | Windows x64 | **测试版**：`@finogeeks2026/finshield-kilo@0.11.1-debug.6` | 本页不提供独立桌面启动入口 | Kilo 7.8.27，配套原生 FinShield 0.11.1；已有受保护进程绑定记录，会话恢复与退出验收尚未完成。无界面、远程、桌面版及 IDE 形态不在该范围；见[测试接入](kilo.md#kilo-cli) |
| Codex CLI | Windows x64 | 暂无公开插件入口 | **已支持 CLI**（测评验证）：`self-confine` 包裹 `app-server`，TUI 连接该服务；见[指南](codex.md) | Arena 配置记录 Codex `0.166.0`；Windows FinShield `0.10.9` 路径见下方实现说明；不构成后续版本的全量兼容承诺 |
| Claude Code CLI | Windows x64 | 暂无公开插件入口 | **已支持 CLI**（测评验证）：`self-confine` 包裹 Claude CLI；见[指南](claude.md) | Arena 配置记录 Claude `2.1.314`；采用与 Codex 相同的已安装 FinShield 配置；具体案例以测评记录为准 |
| WorkBuddy 桌面版 | Windows x64 | 本页不提供已发布独立插件入口 | FinShield 桌面入口 | 桌面接入与测评已有材料；版本和配置见[测评](https://safety.finaios.ai/)及[桌面上手](../getting-started/install.md#windows) |
| 个人 CLI（`run`、`self-confine`、`visual-sandbox`） | macOS arm64 | 无插件 | **已支持 CLI**（2026-12-03 组件实测）：公开 v0.11.85 归档，可执行文件 `finsafe 0.11.48` | macOS 26.6.1（25G76），系统提供 `/usr/bin/sandbox-exec`。已记录文件、网络、超时和 visual-sandbox 车道。不是完整 Agent 验收。见 [macOS 介绍](../overview/linux-macos.md) |
| Hermes CLI | macOS arm64 | 本页不提供已发布插件入口 | **已支持 CLI**（`finsafe hermes` 或 wrapper YAML `run`）：Seatbelt + privacy_guard | Hermes 0.21.0。Python 解释器下 `--version` 成功；bash 包装被拒绝 `libreadline`。一次性 LLM 因缺少 Nous 登录而停止。工具调用未验证 |
| Codex CLI | macOS arm64 | 本页不提供已发布插件入口 | **已支持 CLI**（2026-12-03 完整 Agent 与配置生效实测）：`finsafe --policy` host 网络 `run` 包裹 Codex `exec` | Codex 0.152.0，`gpt-5.6-luna`。已记录文件拒绝、自有接收端 POST，以及稍后把目标从可写改为只读的生效序列。广告入口 `finsafe codex` privacy-guard TLS 失败（`UnknownIssuer`）。`gpt-4o`／`o4-mini` 不在 ChatGPT catalog。见 [macOS 记录](../reference/macos-verification-2026-12-03.md) |
| Claude Code CLI | macOS arm64 | 本页不提供已发布插件入口 | **已支持 CLI**（仅组件 `--version`）：wrapper YAML `run` | Claude 2.1.212 `--version` 在 `run` 下通过。`/login` 与一次性 LLM 未完成。不是完整 Agent |
| OpenCode、agy CLI | macOS | 本页不提供已发布插件入口 | **有示例**：通用 `run`／`self-confine` 与[策略样例](https://github.com/finogeeks/finsafe/tree/main/examples/wrapper-policies/agent-sandbox) | 示例可能沿用旧版 Agent 参数；使用前按当前版本核对、调整并验证，不能直接套用 Windows 指南；见 [macOS 主机条件](../getting-started/install.md#macos)，当前安装版本验收仍未验证 |
| 个人 CLI（`run`） | 特权 Docker 中的 Linux x64 | 无插件 | **已支持 CLI**（2026-12-03 组件与 `run` 生效实测）：公开 v0.11.85 linux-x64 归档，可执行文件 `finsafe 0.11.48` | Ubuntu 24.04.5，linuxkit 7.0.12。已记录 bubblewrap 与 cgroup；该 amd64 客户机无 Landlock／seccomp；未声明读取成功；tmpfs 上 overlay helper 通过；已存在的 `~/.ssh/id_rsa` deny-read 通过；`self-confine` 失败关闭。保存 YAML 后需新的 `run`，目标写入才返回 `Read-only file system`。见 [Linux 记录](../reference/linux-verification-2026-12-03.md) |
| 个人 CLI（`run`、`self-confine`） | 特权 Docker 中的 Linux aarch64 | 无插件 | **另用 unix CLI**（不是公开 linux-x64 包）：调试版 `finsafe 0.9.105` | 同一 linuxkit 内核挂上 `securityfs` 后 Landlock ABI 8；overlay／cgroup 可用；工作目录**外**未声明凭据被拒；`self-confine` echo／ssh／区外写入通过。`seccomp_functional` 仍为 no。不要套到公开 0.11.48 x64 |
| Codex CLI、Claude Code CLI | Linux aarch64 Docker，unix CLI 0.9.105 | 本页不提供已发布插件入口 | **仅 `run` 下 `--version`** | Codex 0.173.0 与 Claude 2.1.335 `--version`。客户机无登录；不是完整 Agent LLM。Hermes 未启动 |
| OpenCode、agy、Hermes CLI | Linux | 本页不提供已发布插件入口 | **有示例**：通用 `run`／`self-confine` 与[策略样例](https://github.com/finogeeks/finsafe/tree/main/examples/wrapper-policies/agent-sandbox) | 示例可能沿用旧版 Agent 参数。公开 linux-x64 的 Landlock 与 Linux Agent LLM 仍未执行。见 [Linux 主机条件](../getting-started/install.md#linux) |
| 其他 Agent／自建 Agent | 按发行包与主机能力选择 | 按该 Agent 的实际交付状态确认 | 通用 CLI 接入需要适配和验证 | 能启动进程不等于已验证该 Agent 的全部工具和防护能力 |

Codex CLI 的测评结果不覆盖 Codex 桌面版或 IDE 扩展；Claude Code CLI 的结果不覆盖 Claude 桌面版。插件安装成功、进程启动成功和保护已生效是不同状态。

## 两类插件

- **Agent 接入插件**：将 FinShield 接入 Agent，处理安装、启动、授权和保护状态。DSH、OpenCode Desktop 及 Kilo CLI 测试插件属于这一类。
- **PII 检测／脱敏插件**：扩展敏感信息识别与文本改写规则。已有[Windows 开发包](https://github.com/finogeeks/finsafe/blob/main/pii-plugins/README-zh.md)，包含 SDK、协议、示例和本地调试工具。它不是 Codex／Claude 接入插件。

PII 开发包以 `pii-plugins/release.json` 标识配套产品版本。独立调试通过不代表某个 Agent 的真实请求已被检查；正式接入还需匹配产品版本、网络配置与可检查的请求路径。插件商用须事先取得书面许可，见[开发包许可](https://github.com/finogeeks/finsafe/blob/main/pii-plugins/LICENSE)。

## 按接入方式核对默认值

[平台防护表](../protection/README.md#按平台查看防护范围)分别说明 Windows、macOS 和 Linux 的默认值、可选配置和证据边界。DSH／OpenCode 随包默认值属于这两个 Windows 插件；CLI 和其他桌面入口需核对各自的有效策略。

上面的 Agent 表说明个人 CLI 和桌面／插件接入。托管策略和 SaaS 需要另行确认[企业交付范围](../enterprise/README.md)。本表不能证明托管默认值、租户隔离或公开 SaaS 配置入口。

实现字段说明机制，发布版本提供入口，测试记录验证指定环境。这是三件事。平台范围于 2026-12-03 核对，测评日期和版本仍以原始记录为准。更换 Agent、产品版本或接入方式后，应重新检查相应操作。

## 防护能力与平台

本矩阵说明 Agent 接入：支持的形态与版本、启动方式，以及哪些进程或请求进入 FinShield。资源限制等产品能力在[防护指南](../protection/README.md)中按平台、版本和执行模式说明。缺少某个 Agent 的任务测试，不会否定已独立验证的产品控制，但该接入的覆盖情况仍未验证。

| 能力 | 使用前需确认 |
| --- | --- |
| 文件与工作区权限 | 当前生效策略及授权；在测试目录验证允许与拒绝两种操作 |
| 系统与桌面操作限制 | 启动入口、Windows 桌面／终端模式和实际平台能力 |
| 网络与敏感信息检查 | 代理、TLS 检查、目标服务和请求格式是否已接入；CLI 包裹本身不证明 PII 检查开启 |
| 运行记录与审计 | 当前版本、有效配置和实际产生的记录；`--integration-id` 仅标记来源，不授予权限 |

Windows 使用 AppContainer；macOS 使用 Seatbelt；Linux 依赖 bubblewrap、cgroup 等主机能力。三者的权限、桌面与资源限制不完全相同，见 [Windows 产品介绍](../overview/windows.md)及 [Linux/macOS 产品介绍](../overview/linux-macos.md)。

## 证据与更新

[12 月 7 日文档审阅](../reference/execution-boundaries-2026-12-07.md)区分原生文件、Shell、子进程及 MCP 效果、worktree 共享元数据和生效缺口；核对公开 0.11.87 接入源码，没有重跑矩阵中的旧入口。功能计数和组件成功状态仍与有用任务完成、性能分开。

[验证与性能证据索引](../reference/verification.md)记录测试日期、环境、范围及剩余的原生 Linux／其他 Agent 缺口。升级后按[自检指南](../protection/verify.md)独立核对允许与拒绝操作结果。

- [Codex 包裹实现](https://github.com/finogeeks/agent-safety-arena/blob/main/docs/codex-finshield-recording.md)及[测评版本配置](https://github.com/finogeeks/agent-safety-arena/blob/main/profiles/agents/codex/evaluation.json)。
- [Claude 包裹实现](https://github.com/finogeeks/agent-safety-arena/blob/main/docs/claude-finshield-recording.md)及[测评版本配置](https://github.com/finogeeks/agent-safety-arena/blob/main/profiles/agents/claude/evaluation.json)。
- [Agent Safety Arena](https://safety.finaios.ai/)：录像、测试条件和结果；测评工具中的接入不等于独立产品插件发布。
- [finogeeks/finsafe#110](https://github.com/finogeeks/finsafe/issues/110)：2026-12-03 的 macOS 个人 CLI、macOS Codex 完整 Agent（`gpt-5.6-luna`）、Linux Docker `run` 与配置生效实测（归档 v0.11.85／可执行文件 0.11.48）。同日补充：macOS Agent `--version` 与 isolation；公开 linux-x64 overlay-tmpfs／ssh deny-read；另用 unix CLI 0.9.105 的 Landlock ABI 8 与 Linux Codex／Claude `--version`。Linux Agent LLM 未执行。

升级 FinShield 或 Agent 后，记录两个产品的版本，重新进行[授权范围验证](../protection/verify.md#验证授权范围)。新增矩阵条目时，同时提供交付入口、平台、版本和验证依据。
