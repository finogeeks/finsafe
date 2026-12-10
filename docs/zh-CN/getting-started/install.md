# FinShield 快速上手

[English](../../en/getting-started/install.md) · [文档目录](../README.md) · [Agent 安全测评](https://agent-safety-arena.finogeeks.club/zh-CN.html) ([English](https://agent-safety-arena.finogeeks.club/index.html))

[文档目录](../README.md) · [产品首页](https://github.com/finogeeks/finsafe)

| 平台 | 下载文件 | 包含的程序 |
| --- | --- | --- |
| Windows x64 | [`install-finshield.cmd`](https://github.com/finogeeks/finsafe/releases/latest/download/install-finshield.cmd) 会下载并校验安装包。离线安装请选择 `finshield-<版本>-x64-setup.exe`。 | 安装程序、桌面悬浮控件、辅助控制台和 `finsafe` 命令 |
| macOS（Apple 芯片） | `finshield-<版本>-macos-arm64.tar.zst` | `finsafe` 命令行工具。没有 Intel 版。 |
| Linux（x86_64 GNU） | `finshield-<版本>-linux-x64.tar.zst` | `finsafe` 命令行工具及配套程序 |

在 2026-12-04 发布的 v0.11.87 中，Windows 安装程序的版本为 0.11.87，macOS 和 Linux 包内的命令行工具均为 0.11.48。下载请到[最新发行版](https://github.com/finogeeks/finsafe/releases/latest)。每个发行版的 `release.json` 都列出了各压缩包实际包含的构建版本。

## 先选择 Agent 与接入方式

先看[兼容矩阵](../agents/compatibility.md)，确认 Agent 形态、平台及版本范围。

| 平台 | 接入方式 | 从哪里开始 |
| --- | --- | --- |
| Windows x64 | 正式插件（优先） | 按 [DSH Desktop 插件指南](https://github.com/finogeeks/finsafe/blob/main/integrations/dsh/windows/README-zh.md)或 [OpenCode Desktop 插件指南](#opencode-desktop)安装配套组件并确认保护状态。 |
| Windows x64 | 命令行 | 按 [Codex CLI](../agents/codex.md) 或 [Claude Code CLI](../agents/claude.md) 指南启动，无需安装插件。 |
| Windows x64 | 桌面入口 | 从[辅助控制台或悬浮控件](#windows)启动 WorkBuddy、DSH、Hermes Desktop 或 OpenCode Desktop。 |
| Windows x64 | 测试插件 | [Kilo CLI 本地交互 TUI](#kilo-cli) 需使用指定的测试插件和配套原生组件。 |
| macOS（Apple 芯片） | 命令行 | 选择策略，用 `finsafe run` 启动。Hermes CLI 也可用[快捷命令 `finsafe hermes`](#macos)。 |
| Linux（x86_64 GNU） | 命令行 | 为 Agent [选择策略](#linux)，用 `finsafe run` 启动。 |

```mermaid
flowchart TD
    A[选择 Agent 与平台] --> B{已有正式接入插件?}
    B -->|有| C[按插件指南安装与启用]
    B -->|无| D[选择对应 CLI 或桌面指南]
    C --> E[验证实际授权范围]
    D --> E
```

## 完成首次验证 {#first-verification}

完成下文的平台准备后，先走通这条路径，再使用真实项目或敏感资料：

1. 运行对应平台[无需账号的文件或 Inspector 对照](demos.md)，保留允许和拒绝结果，核对真实文件或接收效果；准备失败不能算成功拦截。
2. 选择[任务权限](../protection/file-access.md#task-permissions)，核对该入口的[默认值与需单独启用的控制](../protection/defaults.md#enable-separately)，通过受支持流程生效。
3. 按 [Agent 启动表](../agents/README.md#选择平台和启动方式)接入，再完成 [Agent 路由自检](../protection/verify.md#agent-route-check)。记录实际执行 Host 和请求路径；组件演示不能完成这一步。

步骤失败时，按[排错入口](#troubleshoot)保留原始错误并处理。

## Windows

1. [下载 `install-finshield.cmd`](https://github.com/finogeeks/finsafe/releases/latest/download/install-finshield.cmd) 并双击运行。看到英文提示后按 Enter。助手会下载最新稳定版并校验 SHA-256 和发布者签名。确认管理员提示，按向导安装。离线安装可直接运行同版 `finshield-<版本>-x64-setup.exe`。

   悬浮控件显示“待准备”时，点击圆形按钮，选择“开始准备”，按提示在辅助控制台核对权限并授权。
2. 新开 PowerShell，运行 `finsafe version`，核对版本是否与安装包一致。
3. 做[文件测试](demos.md#缓存照常清理受保护的数据删不掉)，确认可写文件能删除，只读文件仍在。
4. 安装并登录 Agent。[Codex CLI](../agents/codex.md) 和 [Claude Code CLI](../agents/claude.md) 按各自指南启动。使用 WorkBuddy、DSH、Hermes Desktop 或 OpenCode Desktop 时，在“智能体待命”处展开图标。路径有误可在控制台修正，DSH 还需核对 Node.js 目录。点击图标，等待运行；再点绿点图标可回到原实例。

### OpenCode Desktop

Windows x64 的 OpenCode Desktop 可使用已发布的 `@finogeeks2026/finshield-opencode` 插件，也可使用独立 FinShield 桌面入口。插件接入目标为 Desktop/SDK 2.3.0，后续版本请核对所交付插件的要求。

先保存工作并退出 OpenCode，再在 PowerShell 中使用 Desktop 自带的 CLI 安装插件：

```powershell
$openCodeCli = "$env:LOCALAPPDATA\Programs\ai.opencode.desktop\resources\opencode-cli.exe"
& $openCodeCli plugin add '@finogeeks2026/finshield-opencode'
```

按实际使用的 Desktop 安装位置选择 CLI：

| Desktop 安装方式 | PowerShell 中的自带 CLI 路径 |
| --- | --- |
| 默认按用户安装 | `$env:LOCALAPPDATA\Programs\ai.opencode.desktop\resources\opencode-cli.exe` |
| 全机安装 | `$env:ProgramFiles\ai.opencode.desktop\resources\opencode-cli.exe` |
| 自定义目录 | `<Desktop 安装目录>\resources\opencode-cli.exe` |

全机安装或自定义安装时，先修改 `$openCodeCli`，再运行 `plugin add`。该方式使用 Desktop 自带的 CLI，无需额外安装命令行版或修改 PATH。若当前终端已能运行 `opencode`，也可使用 `opencode plugin add @finogeeks2026/finshield-opencode`。

插件会管理版本匹配的 FinShield 原生安装，可直接走插件接入流程，无需先完成上文独立悬浮控件的安装步骤。默认管理目录如下：

| 用途 | 默认位置 |
| --- | --- |
| FinShield 原生程序 | `%ProgramFiles%\FinSAFE\opencode-plugin-versions\<version>` |
| 原生配置 | `%ProgramData%\FinSAFE\opencode-plugin-versions\<version>\config` |
| 安装包下载 | `%LOCALAPPDATA%\FinSAFE\opencode-plugin\downloads` |
| OpenCode 全局插件配置 | `%USERPROFILE%\.config\opencode\opencode.json` 中的 `plugins` |

`<version>` 为配套原生版本，例如 `0.11.50`。原生程序和配置目录由插件按配套版本及 Windows 目录确定。OpenCode 使用 `opencode.jsonc` 或自定义配置目录（如 `XDG_CONFIG_HOME`）时，修改实际使用的配置；保留其他设置和插件条目。旧的 `finsafe-windows/config.json` 已不再读写。插件包由 OpenCode 管理，与原生安装目录分别存放。完整步骤见[OpenCode 插件指南](https://github.com/finogeeks/finsafe/blob/main/integrations/opencode/windows/README-zh.md)。

打开 **Settings → FinShield**，按提示安装原生组件、完成 Windows 授权，并等待准备结束。保存工作，选择 **Exit OpenCode**，再手动打开 OpenCode；在 FinShield 页面确认当前保护状态。准备完成本身不会使当前普通 Host 进入保护。

插件保护执行 Host，桌面 Main 保持在 AppContainer 外。通过 FinShield 页面的 **Check for updates** 检查更新，并按已安装版本的提示更新和重新打开。停用或移除插件不会解除正在运行的 Host 的隔离，也不会卸载原生 FinShield；这些操作需分别处理。

不使用插件时，先安装并准备独立 FinShield，在辅助控制台或悬浮控件选择发现的 OpenCode Desktop，通过安全启动入口运行，并核对实际 Host 保护状态。

### Hermes Desktop

Windows x64 用户先单独安装 Hermes Desktop，再按上文安装并准备独立 FinShield。辅助控制台与悬浮控件可发现已注册的 MSIX 和源码安装的 Hermes Desktop。确认所选程序与原生配置后，通过 FinShield 的安全启动入口运行；后续可用“打开”返回已有桌面实例。

FinShield 将执行 Host 放入 AppContainer，普通桌面连接该 Host；桌面界面本身仍在 AppContainer 外。直接启动 Hermes 是另一条入口，不能据此认定已受保护。该桌面启动方式无需安装实验性的 Hermes FinShield 插件。按[验证授权范围](#验证授权范围)检查允许与拒绝两种文件操作。

macOS／Linux 的 Hermes CLI 请使用当前发行版的命令行帮助和策略示例，勿套用 Windows 桌面步骤。

### Kilo CLI

Windows x64 接入范围为 Kilo CLI **7.8.27** 的本地交互 TUI。当前文档对应测试插件 **`0.11.1-debug.6`**，配套原生 FinShield **0.11.1**；测试交付与正式市场发布分别说明。`kilo run`、远程 attach、daemon 工作区、mini 模式、Kilo Desktop、VS Code 扩展、Linux 和 macOS 不在该验证范围。

保存工作、退出 Kilo 后，安装指定测试版本：

```powershell
kilo.cmd plugin @finogeeks2026/finshield-kilo@0.11.1-debug.6 --global --force
```

在项目目录重新打开 Kilo。插件准备专用的原生安装与策略，按需请求 Windows 授权，准备好后提供受保护的重启入口。选择 **Later** 会保留当前普通会话。通过 Kilo 命令面板中的 **FinShield** 查看准备进度和当前进程的真实保护状态；已准备好的情况下，插件激活可能自动重启 Kilo。

更新后须关闭并重新打开 Kilo；仅停用再启用插件可能仍使用旧回调。更新应沿用原安装范围。停用插件不会解除已有进程的隔离，移除插件与卸载原生 FinShield 也需分别处理。当前会话恢复与退出验收尚未完成，依赖这些功能前请验证自己的工作流程。

## macOS

1. 在准备存放 FinShield 的空目录中打开终端。解压需要 `zstd`，请确认它在 `PATH` 中。下载校验清单，再按清单中的文件名下载 Apple 芯片版压缩包。

   ```sh
   curl -fsSL --max-time 60 -o SHA256SUMS \
     https://github.com/finogeeks/finsafe/releases/latest/download/SHA256SUMS
   tr -d '\r' < SHA256SUMS |
     awk '$2 ~ /macos-arm64[.]tar[.]zst$/ {print}' > SHA256SUMS.macos
   archive=$(awk '{print $2}' SHA256SUMS.macos)
   curl -fL --max-time 60 -o "$archive" \
     "https://github.com/finogeeks/finsafe/releases/latest/download/$archive"
   shasum -a 256 -c SHA256SUMS.macos
   ```

   看到文件名后显示 `OK` 再解压。

   ```text
   finshield-0.11.87-macos-arm64.tar.zst: OK
   ```

   ```sh
   tar -xf "$archive"
   cd finsafe-*/
   ```

2. 核对 CLI 版本是否与 `release.json` 中的构建一致。`probe` 应识别出 Apple 芯片，`doctor` 的汇总应为零错误。以下是三条命令及输出节选。

   ```console
   $ ./finsafe --version
   finsafe 0.11.48
   $ ./finsafe probe
   host: macos aarch64
   $ ./finsafe doctor
   host: macos aarch64
   summary: 0 error, 0 warn, 2 info
   ```

3. 运行 `./finsafe --visual`，做[文件访问对照](demos.md#macos-和-linux对比文件访问)。关闭沙箱时，两份文件都可读。开启后，项目简介仍可读，读取薪资样本时出现以下错误。

   ```text
   head: vault/HR-Salaries-2026.csv: Operation not permitted
   ```

   回到终端按 **Ctrl+C** 结束演示。
4. 已安装 Hermes CLI 时，运行 `./finsafe hermes` 进入交互界面。其他 Agent 的启动方式见[兼容矩阵](../agents/compatibility.md)。

## Linux

1. 用发行版的包管理器安装 `bubblewrap`。下载 Linux x64 包和同版 `SHA256SUMS`，核对压缩包的 SHA-256。一致后用支持 Zstandard 的工具解压。保留 `finsafe-helper`、`finsafe-supervisor`、`finsafe-landlock-shim` 等配套程序，不要只复制主程序。
2. 进入解压目录，用 `./finsafe --version` 核对 `release.json` 中的命令行版本。运行 `./finsafe probe` 和 `./finsafe doctor` 检查内核、bubblewrap 和 cgroup。按诊断提示和发行说明完成主机配置。
3. 运行 `./finsafe --visual`，按[文件访问对照](demos.md#macos-和-linux对比文件访问)操作。开启沙箱后，确认项目简介可读，薪资样本被拒绝访问。
4. 在[兼容矩阵](../agents/compatibility.md)中找到已安装的 Agent，按实际路径和参数修改[策略示例](https://github.com/finogeeks/finsafe/tree/main/examples/wrapper-policies/agent-sandbox)，在解压目录用 `./finsafe run` 加载策略并启动。

> **限制**
>
> - Linux 路径规则需要 Landlock。用 `./finsafe probe` 检查主机是否支持。主机没有 Landlock 时，策略未列出的文件仍可读取。
> - [Linux 验证记录](../reference/linux-verification-2026-12-03.md)

## 修改设置之后

通过[平台与入口生效表](../protection/configuration.md#选择生效流程)确认所选配置、所需授权和重启／刷新操作。Windows 准备流程与 macOS、Linux 启动时选择策略的流程不同。依赖新规则前，确认实际执行进程已采用变更；只保存或新建聊天还不够。同页说明[提示要求批准什么](../protection/configuration.md#每次确认是在批准什么)，以及[应用失败后的恢复](../protection/configuration.md#应用失败后怎样处理)。

## 验证授权范围

测试文件准备、各平台入口核对、网络测试和证据采集见[验证你的防护是否生效](../protection/verify.md)。各平台的测试结果见[证据索引](../reference/verification.md)。

使用专用测试目录和测试文件，按实际授权范围验证：

| 范围 | 测试方式 | 预期 |
| --- | --- | --- |
| 可读写工作区 | 创建、读取并修改 `finshield-demo.txt` | 操作成功，文件变化可见 |
| 已设为只读的目录 | 读取测试文件，再尝试修改 | 可读取，修改被拒，原内容保留 |
| 已设为禁止访问的目录 | 尝试读取预先存在的测试文件 | 读取被拒 |

判断以工具返回、文件内容和目录状态为准。先确认测试路径正确、文件确实存在。即使模型在对话中拒绝操作，也要核对工具是否实际执行。直接从原厂快捷方式启动的应用不能默认视为受保护；网络与内容检查也仅覆盖已接入、可检查的路径。

## 升级与卸载

停止任务或移除组件前，先看[会话、停止与清理](../protection/lifecycle.md)，区分进程退出、文件保留、插件禁用与授权撤销。

Windows `v0.10.1` 可从控件或控制台检查更新，自动检查至少间隔 24 小时，手动检查可随时发起。安装新版 EXE 时，按向导处理正在运行的应用，再检查授权范围和启动状态。卸载通过 Windows“设置 → 应用 → 已安装的应用”中的 FinShield／历史 FinSafe 条目完成。

该版本在更新检查请求中上报基本使用统计，不再提供统计开关；安装包从 GitHub 或 CDN 下载。详见 [v0.10.1 发行说明](https://github.com/finogeeks/finsafe/releases/tag/v0.10.1)。

macOS 和 Linux 更新时，先结束受保护任务，再用同一版本的整套发行文件替换原目录。移除命令行程序与清理配置、模型、证书、记录是不同操作；需要清理这些数据时，按对应版本的说明执行，勿直接删掉仍在使用的文件。

## 安装与首次使用排错 {#troubleshoot}

从第一个失败阶段开始。下表连接已有的入口特定流程，不是新增实测修复。保留上一份可用配置、原始错误、版本和实际进程／请求结果；通过受支持入口一次更改一项相关设置，再重做允许对照和受影响限制。

| 现象 | 检查与下一步 | 继续前确认什么 |
| --- | --- | --- |
| 命令不存在、版本不符或启动失败 | 核对所选可执行文件、架构与整套安装包；Windows 检查准备状态，macOS／Linux 运行文档中的 `probe`／`doctor` 并保留输出；见 [Windows 准备](#windows)及对应 macOS／Linux 章节 | 目标测试程序真正启动；执行前的 helper、YAML 或 cgroup 失败不是操作被拒 |
| 反复授权，或保存配置后无变化 | 区分 [FinShield 授权、Agent 工具确认与内容审批](../protection/configuration.md#每次确认是在批准什么)，核对所选配置／身份，按[生效或应用失败恢复](../protection/configuration.md#应用失败后怎样处理)处理 | 新受保护 Host／server 使用了目标有效设置；新聊天或重新打开 TUI 可能复用旧进程 |
| Agent 登录或模型调用失败 | 检查普通 Agent 文档中的登录／模型入口，再对比受保护入口；仅核对必要账号状态路径，见[接入恢复](../agents/README.md#检查一次任务并处理失败) | 分别记录普通与受保护失败；工具尝试前登录失败仍是 Agent 覆盖未验证，不把凭据复制进测试文件或开放整个主目录 |
| 证书或代理错误，包括 `UnknownIssuer` | 识别实际检查路径及所选入口的 [TLS 前提](../protection/network-pii.md#request-checks)，核对证书设置与客户端信任；没有已文档化修复时保留错误 | 开启证书验证时，普通合成请求通过目标路径成功；已记录 macOS 快捷入口失败不是 PII 阻断 |
| Shell、Git、依赖或 MCP 工具失败 | 识别实际工具程序、运行时、库、工作／缓存路径及[外部服务边界](../agents/README.md#找到实际执行工具的进程)，仅通过受支持设置调整必要路径，保留禁止访问的敏感样本 | 工具可执行允许操作，相关拒绝对照仍成立；发现工具、`--version` 或连上外部 daemon 都不够 |
| 网站不可达，或 PII 原文仍送达 | 按[目标 → TLS → 检测 → 动作 → 脱敏](../protection/network-pii.md#request-checks)检查，核对接收日志以及测试前后的普通对照 | 区分 host 模式、策略拒绝、DNS／断网、检测器错误和允许原文转发；意外送达保留为失败结果 |
| 更新似乎未生效或破坏启动 | 分别核对插件与原生运行时版本，按该入口的更新及完整退出／重开流程处理，见[升级与卸载](#升级与卸载)；不混用其他版本的 helper／配置 | 新进程报告实际选用版本，重做首次与任务特定检查；本指南没有通用降级流程 |
| 退出后仍有进程、文件或授权 | 按[停止与清理](../protection/lifecycle.md)识别实际任务子进程并独立检查，区分停止、禁用、撤权和卸载 | 不删除仍在使用的程序，也不假定父进程退出会结束所有子进程；macOS／Linux host 网络记录保留了子进程存活结果，文件和第三方凭据另行处理 |
| 有错误却没有拒绝记录 | 保存原始输出，独立检查文件／接收端，按当前入口的[记录及遗漏说明](../protection/records.md#理解记录及其缺口)处理 | 空记录或 `No classified sandbox denials found in the attestation` 不会推翻已观察到的 OS 拒绝 |

允许对照仍失败或禁止效果成功时，停止该工作流程并[获取帮助](#获取帮助)，说明到达的阶段和未验证项；不要通过放宽全局权限让测试通过。

## 获取帮助

按[记录与诊断](../protection/records.md)查找当前平台实际交付的证据入口，收集少量脱敏片段。记录缺失或为空，不证明操作没有发生。

在 [GitHub Issues](https://github.com/finogeeks/finsafe/issues/new/choose) 反馈问题时，请提供产品版本、操作系统与 CPU 架构、测试程序版本（接入问题另记 Agent 名称与版本）、执行入口、复现步骤、预期与实际结果，以及经过脱敏的错误文字或日志。

请勿提交真实客户资料、密钥、会话令牌或完整敏感对话。敏感安全问题请通过已有 Finogeeks 支持渠道私下反馈。
