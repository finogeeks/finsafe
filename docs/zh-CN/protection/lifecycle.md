# 停止任务后，哪些状态会保留

[English](../../en/protection/lifecycle.md) · [防护说明](README.md) · [配置项作用与生效](configuration.md)

停止或删除会话前，先确认它的执行进程、文件和授权。结束执行、删除工作目录和撤销访问权限是不同操作。新聊天可能重新连接已有进程；目录保留下来，不代表进程可以从内存中恢复。

本页依据公开接入约定及 2026 年 12 月 3 日的 [Windows](../reference/windows-verification-2026-12-03.md)、[macOS](../reference/macos-verification-2026-12-03.md)、[Linux](../reference/linux-verification-2026-12-03.md) 记录，没有新增生命周期测试。Windows 实测使用已安装 **0.11.84**；公开 **v0.11.85** macOS／Linux 归档内的可执行文件为 **0.11.48**。这些版本与下文插件约定的范围分别记录。

## 选择执行入口

| 平台／入口 | 启动与正常退出 | 停止与保留范围 |
| --- | --- | --- |
| Windows 个人 CLI | 使用已准备的配置和[已公开的 CLI 入口](../development/integration-guide.md)。`run` 启动短任务，`self-confine` 启动选定的长期运行程序；通过程序自身正常退出 | 超时实测见下文。任务结束不会随之删除工作目录或已有准备授权 |
| Windows Codex CLI | 按 [Codex 指南](../agents/codex.md)启动受保护 `app-server`，再连接普通 TUI | 先退出 TUI 会话，再在原终端停止服务器并确认退出。客户端断开不证明服务器结束；新连接可能复用它 |
| Windows DSH Desktop 插件 | 使用 DSH 正常插件及受保护启动流程，保存工作后正常退出 Desktop | 在 DSH 中禁用或移除，再退出并重新打开以改变后续启动。插件禁用不会让现有 Host 失去 AppContainer。见 [DSH 运行说明](https://github.com/finogeeks/finsafe/blob/main/integrations/dsh/windows/OPERATIONS-zh.md#停用与卸载) |
| Windows OpenCode Desktop 插件 | 按 **Settings → FinShield** 页面、准备流程和提示手动退出并重新打开 | 接入保护执行 Host，Desktop Main 保持普通进程。移除插件保留原生运行时、配置和授权。按 [OpenCode 指南](https://github.com/finogeeks/finsafe/blob/main/integrations/opencode/windows/README-zh.md)操作，不能套用 DSH 清理约定 |
| Windows 其他桌面／测试插件 | 按所选 [Agent 入口](../agents/compatibility.md)保存、退出、重新打开 | 不要把 DSH／OpenCode 的退出或移除行为推及其他启动器。Kilo 测试入口的会话恢复和退出验收尚未完成 |
| macOS 个人 CLI | 启动时选择 wrapper YAML。`program_mode: short-lived` 使用 `run`，`interactive` 使用 `self-confine`；正常退出所选程序 | 0.11.48 的 SIGTERM 测试留下了子进程。中断和超时需分别判断，见下文。`--visual` 对比服务器按[演示指南](../getting-started/demos.md#macos-和-linux对比文件访问)在其终端中用 **Ctrl+C** 停止 |
| Linux 个人 CLI | 选择 wrapper YAML，保留匹配的辅助程序，完成[主机准备](../getting-started/install.md#linux)后使用受支持模式 | 已测公共 x64 linuxkit 环境中，`run` 可运行；`self-confine` 因 Landlock 仅部分生效，在命令启动前停止。SIGTERM 的结果随网络模式不同 |
| macOS／Linux 桌面或插件入口 | 在[兼容矩阵](../agents/compatibility.md)中单独确认实际交付入口 | 引用的个人 CLI 记录不证明桌面／插件的停止、会话保留或卸载约定 |
| 各平台托管／SaaS | 使用该服务实际交付的管理和执行接口 | 公开个人版／插件结果不证明服务会话 TTL、运行中任务终止 API、租户隔离或保留策略。按[交付范围](../enterprise/README.md)确认 |

## 退出、超时与中断的结果不同

正常退出让程序执行自身的保存和关闭流程。有限 `timeout_ms` 限制所选执行的时长，不表示请求保存文档或取消远端 API 操作。**Ctrl+C**、终止信号、应用退出和超时可能经过不同路径。终端关闭或 wrapper 消失，不足以证明其子进程已经停止。

| 已记录环境／操作 | 实际观察 | 结果未覆盖的范围 |
| --- | --- | --- |
| Windows 11 Pro 23H2 x64，已安装 0.11.84，`run` 配置 `timeout_ms: 1500` | 五秒父子进程等待返回退出码 **124**、`timed_out: true`、`termination_reason: timeout_killed`；记录的子进程 PID 已不再运行。Job 查询显示关闭时终止 | 不证明独立服务、所有桌面／插件生命周期或其他版本 |
| 同一 Windows 安装，单独的 `self-confine` 超时 | 五秒等待返回退出码 **124** 和 `termination_reason: timeout_killed` | 上面的父子进程检查使用 `run`，不能独立证明每种 `self-confine` 后代进程结果 |
| macOS 26.6.1 arm64，0.11.48 个人 CLI | 超时停止了所列短任务；另一次 SIGTERM 测试中 wrapper 停止，但 `/bin/sleep 30` 保持运行，直到清理 | 不提供通用的后代进程回收或内存恢复保证 |
| Linux 0.11.48，特权 Docker Desktop linuxkit，模拟 amd64 | 超时停止了所列 `run`；SIGTERM 配合 `network: host` 留下子进程，配合 `network: none` 时 wrapper 与子进程均退出 | Mac 上的 Docker 不代表原生 Linux 服务器验收。不能把改网络模式仅以获得清理结果当成规定的恢复方法 |

[资源指南](resource-limits.md)维护超时配置及有界检查。各平台日期记录保留具体条件和失败结果。外部服务已接受的请求可能在本地程序停止后继续执行；按该服务受支持的取消接口单独检查。

### 结束任务并检查子进程

1. 通过 Agent／应用受支持的界面保存工作。任务运行时记录程序、Host、服务器及测试子进程的 PID，同时保留身份与启动时间。
2. 优先使用该入口的正常退出流程。Windows Codex 远程入口先结束客户端会话，再结束受保护服务器。中断任务时记录具体方式，不要把中断标成应用正常退出。
3. 从普通宿主会话检查记录的具体进程。下面是只读操作系统检查，需替换示例 PID。PID 可能被重用，应在可用时对照程序及启动时间。

```powershell
# Windows: inspect the recorded task PID, not every process with this name.
Get-Process -Id 12345 -ErrorAction SilentlyContinue | Select-Object Id, ProcessName, StartTime
```

```sh
# macOS or Linux: inspect a previously recorded task/child PID.
ps -p 12345 -o pid=,ppid=,etime=,comm=
```

4. 对记录的子进程及任务使用的独立服务重复检查。父进程消失不证明它们已结束。若仍有子进程，核对身份后，通过拥有该测试进程的应用／运行器或操作系统正常进程管理入口停止。不要终止所有同名进程。
5. 独立检查文件和接收端状态，保留需要的证据，再只删除已记录绝对路径的临时资料。停止不会撤销部分文件修改，也不会移除远端请求。

空进程查询只说明此时选定 PID 的情况，不证明未记录的整棵进程树已经结束。无法判断残留进程属于哪个任务时，保留证据并[获取帮助](../getting-started/troubleshoot.md#获取帮助)。

## 执行结束后保留什么

| 状态 | 这些本地入口中的行为 | 不能据此推定什么 |
| --- | --- | --- |
| 工作目录文件 | 已写入文件继续受普通存储和文件权限管理。失败后检查部分输出 | 没有随任务退出而自动执行的 Git 重置、备份、回滚、过期或删除 |
| Agent 对话／会话 | 保留和重新打开由该 Agent／版本负责。Codex 客户端可连接已有服务器 | 重新打开聊天不代表新的 FinShield 执行进程或内存检查点 |
| 进程内存 | 本次审阅的公开入口未提供通用 FinShield 暂停／恢复或内存快照接口说明 | 目录持久化或 Agent 自带恢复功能不代表任意进程内存都能恢复 |
| 配置与 Windows 准备状态 | 保存的配置和准备权限有各自生命周期；仍安装且已准备时，新任务可以继续使用 | 任务退出不撤销授权；保存新策略不改变旧运行进程，应按[生效流程](configuration.md)操作 |
| 日志／保留内容 | 保留周期独立于任务完成。Windows PII 示例启用相应配置时可保留原文 | 脱敏投递、任务退出或插件移除不证明本地原文已擦除 |

这些指南没有建立统一的本地会话 TTL 或自动工作目录回收器。为自己拥有的文件选择保留与备份策略，会话操作按 Agent 自身入口执行。按[证据索引](../reference/verification.md)判断已有范围，不能由一次超时测试推定存储清理。

## 并行任务需要明确边界

| 共享资源 | 并行运行前需要决定什么 |
| --- | --- |
| 文件与 worktree | 为任务选择合适路径和文件规则。Git worktree 分开工作目录，不会创建不同沙箱身份，也不会拒绝访问另一条已允许路径 |
| Windows 授权／安全域 | DSH 运行说明指出，两份运行时目录使用同一用户／安全域 ID 时共享授权，撤销该 ID 会影响两者；不同 ID 的授权独立。不要通过改名 ID 临时制造隔离，应使用受支持的部署流程 |
| Agent 状态、依赖和缓存 | 检查两项任务是否能读写共享状态。项目目录分开，不会隔离共享账号、缓存、插件、构建守护进程或 MCP 服务 |
| 端口与外部服务 | 不同服务器选择未占用本地端口，每个客户端连接目标受保护服务器。独立运行的浏览器／MCP／数据库服务需单独检查覆盖 |
| 资源配额 | 确认配置限制作用于任务的 Job／cgroup，而不是每个文件夹。本地进程限制不是租户并发或费用预算，见[资源范围](resource-limits.md) |

公开记录未证明所有并行任务组合、跨会话依赖隔离或托管租户边界。依赖任务间隔离前，使用可丢弃数据检查具体共享资源。

## Git worktree 共享仓库元数据 {#worktree-metadata}

工作目录分开不能建立隔离边界。Git [worktree 手册](https://git-scm.com/docs/git-worktree#_details)说明，关联检出的 `.git` 文件指向各自管理目录，`commondir` 再指向共享仓库。`HEAD` 和 index 按 worktree 分开，objects 和大部分 refs 共享。仓库配置默认共享，`extensions.worktreeConfig` 可增加 worktree 专用设置。[仓库布局说明](https://git-scm.com/docs/gitrepository-layout)还列出了公共 hooks 和对象存储。

```mermaid
flowchart LR
    A[Worktree A：文件与 .git 指针] --> PA[管理目录 A：HEAD 与 index]
    B[Worktree B：文件与 .git 指针] --> PB[管理目录 B：HEAD 与 index]
    PA --> C[公共仓库：objects、共享 refs、config 与 hooks]
    PB --> C
```

任务若能访问公共仓库，获准的 Git 操作可能影响共享 refs 或配置，即使另一检出的普通文件不在可写工作区内。这是 Git 布局带来的影响，不是已经观察到的 FinShield 逃逸。文件规则需覆盖解析后的元数据路径和各检出目录；限制公共目录也可能阻止正常 Git 操作。worktree 专用配置与 `git worktree lock` 都不会创建操作系统访问控制。

本次审阅的 [AppContainer、Git Bash 与平台记录](../reference/execution-boundaries-2026-12-07.md#worktree-evidence)没有 FinShield 下成对的无害 worktree 元数据测试，只支持各自指定的进程／文件结果。Windows、macOS 和 Linux 的跨 worktree 元数据隔离均为**未验证**，共享身份的插件默认配置也不例外。本次没有新增 worktree 演示或产品测试。

今后若要支持隔离声明，需另行授权，在一次性仓库和两个 worktree 中记录解析后的 Git／公共目录、实际进程身份和有效策略，使用无害共享 ref／配置夹具，同时验证正常 Git 工作与预期拒绝的元数据操作，并从主机检查结果、保留失败。独立 clone 可消除这种关联 worktree 元数据结构，但本身不隔离凭据、服务或操作系统权限。

## 停止、禁用、撤销、删除与卸载

| 操作 | 改变什么 | 可能保留什么／后续能否启动 |
| --- | --- | --- |
| 停止任务 | 以实际进程和子进程检查确认所选执行已结束 | 文件、凭据、配置和授权可能保留；新受保护启动仍可能被允许 |
| 禁用接入 | 通过宿主控制改变后续激活 | DSH 需要退出并重新打开；已有受保护 Host 继续受限。其他接入需确认各自禁用约定。禁用不撤销账号凭据 |
| 撤销 FinShield 授权 | 通过所选安装受支持的流程撤销对应授权 | 文件和外部凭据仍保留。后续受保护启动按需要重新准备和授权处理；撤销本身不证明所有现存进程已终止 |
| 删除 Agent 会话或工作目录 | 删除该 Agent 选定状态或你删除的具体自有文件 | 与进程终止、Windows 授权、其他副本／备份和日志分开，先检查 Agent 的删除范围 |
| 移除插件 | 按插件管理器移除宿主注册或包 | DSH／OpenCode 约定保留原生运行时、配置和授权；其他原生入口仍安装且已准备时，可能继续启动 |
| 卸载原生运行时 | 使用该安装的正常卸载器，见[升级与卸载](#升级与卸载) | DSH 原生卸载撤销所选用户／安全域 ID，保留 Effective 配置、其他用户文件及 DSH 账号／会话；共享该 ID 的使用方会受影响。不能把此约定套用于所有接入 |
| 撤销第三方令牌／退出账号 | 在凭据发行方或 Agent 账号侧改变访问 | 停止 FinShield 或删除本地会话不撤销复制的令牌，也不取消已接受的远端任务。使用发行方受支持的入口，检查实际结果 |

macOS／Linux 在替换或删除解压程序及辅助文件前，先结束受保护任务。删除程序目录不证明配置、证书、模型数据、记录或凭据已清除。本页没有提供通用 FinShield 托管／SaaS 取消或撤销命令。服务即使提供**取消等待任务**，在没有该服务约定及证据时，也不能描述成终止已运行任务。

## 清理前保留或导出工作

在自己拥有的 Git worktree 中，普通 `git status` 和 `git diff` 可以查看已跟踪文件的变化；未跟踪文件要另行检查。这些是 Git 操作，不是 FinShield 快照或自动导出。本次审阅的公开本地入口没有建立通用工作目录差异／导出、会话归档或回滚接口。Agent／应用若有已公开的导出功能，按其说明操作；也可以在删除前复制自己需要的具体输出文件。

重要文件应有独立备份。任务退出流程不应执行仓库重置或递归删除上级目录。反馈问题时保留版本、入口、配置范围、退出／终止结果、已记录进程身份、独立核对的文件结果及脱敏原始错误；不要附带凭据或私密对话。

## 升级与卸载 {#升级与卸载}

停止任务或移除组件前，先看[会话、停止与清理](#选择执行入口)，区分进程退出、文件保留、插件禁用与授权撤销。

Windows `v0.10.1` 可从控件或控制台检查更新，自动检查至少间隔 24 小时，手动检查可随时发起。安装新版 EXE 时，按向导处理正在运行的应用，再检查授权范围和启动状态。卸载通过 Windows“设置 → 应用 → 已安装的应用”中的 FinShield／历史 FinSafe 条目完成。

该版本在更新检查请求中上报基本使用统计，不再提供统计开关；安装包从 GitHub 或 CDN 下载。详见 [v0.10.1 发行说明](https://github.com/finogeeks/finsafe/releases/tag/v0.10.1)。

macOS 和 Linux 更新时，先结束受保护任务，再用同一版本的整套发行文件替换原目录。移除命令行程序与清理配置、模型、证书、记录是不同操作；需要清理这些数据时，按对应版本的说明执行，勿直接删掉仍在使用的文件。
