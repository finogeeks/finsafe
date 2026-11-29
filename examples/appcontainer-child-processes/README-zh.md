# AppContainer 子进程实验脚本

[English](README.md) · [文章正文](../../docs/zh-CN/blog/appcontainer-child-processes.md)

先编写、运行脚本，再依据实验结果写文章。本目录提供机制实验、证据采集器和九个已发布 Agent 组件入口的测试脚本。2026-11-29 的 FinShield 0.11.72 最终复测通过 29/29 项基础案例、6/6 个执行入口，详见文章正文。[2026-11-28 记录](EXPERIMENTS-2026-11-28.md)保留原生 AC／MXC 对照与旧版 FinShield 的预检阻塞，不能当成当前复测结论。完整模型任务和桌面界面验收没有完成。

`agent-cases.json`中的日期记录保留较早批次的观察，包括最终配置更新前的失败。最终29/29项基础案例和6/6个执行入口的结果，以[配套实验记录](../../docs/zh-CN/reference/appcontainer-child-process-experiments.md)为准。

## 先跑普通进程基线

在 Windows 上准备 Python 3.12+ 和 Node.js 24+，从仓库根目录执行：

```powershell
python examples/appcontainer-child-processes/run.py --list
python examples/appcontainer-child-processes/run.py --backend ordinary
```

脚本只使用标准库，不需要安装第三方包。PowerShell 默认从 PATH 解析，也可用 `--pwsh` 指定绝对路径。原生 Bash 需要通过 `--bash` 显式指定，不会自动用 WSL 代替。缺少可选运行时会明确跳过；可用 `--python`、`--node` 固定解释器路径。

定位问题时可单独执行：

```powershell
python examples/appcontainer-child-processes/run.py --case python.asyncio-exec --case node.fork-ipc
python -m unittest discover -s examples/appcontainer-child-processes -p test_runner.py -v
```

当前共有 30 项机制实验：Python 18 项、Node.js 12 项，每项启动独立进程。

| 分组 | 覆盖内容 |
| --- | --- |
| Python 创建进程 | `Popen` 的 pipe、合并 stderr、inherit、ignore；asyncio 直接启动和 Shell |
| Python 通信 | 双向 stdin／stdout 与 EOF、多段输出、256 KiB 输出 |
| Python 工作进程与嵌套 | multiprocessing spawn；cmd、PowerShell、显式指定的 Bash；Python → Node |
| Python 异常 | 程序不存在、预期退出码 7、有限超时和主动取消直接子进程 |
| Node 创建进程 | spawn 的 pipe／inherit／ignore；exec、execFile、fork IPC 请求响应 |
| Node 通信 | 双向 stdin／stdout 与 EOF、多段输出、256 KiB 输出、Node → Python |
| Node 异常 | 程序不存在、预期退出码 7 |

负向案例通过表示观察到了预期错误，不表示目标命令成功。多段输出目前检查内容完整性，不验证实时到达延迟；inherit／ignore 检查退出状态，不声称完成了输出采集验证。

## 将同一批脚本放进不同沙箱

原生 AC、MXC 和 FinShield 的启动配置须依据各自被测版本的文档单独准备，明确运行时读取权限、资源授权、工作目录、临时文件、控制台和环境变量传递。本采集器不安装产品、不修改 ACL、不授权，也不实现沙箱。

将 [launcher.example.json](launcher.example.json) 复制到不受 Git 跟踪的位置，填入验证过的启动命令。`argv` 是 JSON 参数数组，不是 Shell 命令字符串。最后独立的 `{command}` 会展开为实验程序及参数；没有普通进程回退。

```powershell
python examples/appcontainer-child-processes/run.py --backend mxc --launcher C:/lab/mxc-launcher.json
python examples/appcontainer-child-processes/run.py --backend native-ac --launcher C:/lab/native-ac-launcher.json
python examples/appcontainer-child-processes/run.py --backend finshield --launcher C:/lab/finshield-launcher.json
```

示例配置未替换时会拒绝执行。启动器须保留 stdout／stderr、等待结束、传递实验退出码，并传递跨运行时及 Shell 案例使用的 `AC_PROBE_*` 路径。版本字段是人工声明的元数据，需要另存实际版本命令证据；不是自动安装验证。MXC 需确认实际使用 AC 层级，其他 Windows 后端不能混记为 AC。

## 结果与边界

### 真实组件入口与进一步诊断

[run_agents.py](run_agents.py)调用实际发布的 AgentScope、Hermes、DSH 和 OpenCode 实现，使用本地合成输入，不调用模型。固定版本和每个入口的验收范围见实验记录。

```powershell
python examples/appcontainer-child-processes/run_agents.py --lab C:/lab/ac-study --output C:/lab/ac-study/captures/agents-ordinary
python examples/appcontainer-child-processes/run_agents.py --lab C:/lab/ac-study --backend mxc --launcher C:/lab/ac-study/mxc.json --output C:/lab/ac-study/captures/agents-mxc
python examples/appcontainer-child-processes/run_diagnostics.py --lab C:/lab/ac-study --output C:/lab/ac-study/captures/channels
```

这些命令要求事先准备实验目录，不自动安装或准备权限：`probes/` 放本目录脚本；`runtime/` 下放 Python、Node、Git Bash 和 PowerShell；`agents-python/`、`hermes-python/` 为对应版本虚拟环境；`tools/node_modules/` 放 DSH 包，`tools/opencode-1.19.6/` 和 `tools/dsh-desktop-0.2.2-rc.5/` 放解压的官方发行文件，`tools/scope-tools/` 安装 `eslint-scope@8.4.0`。Desktop 组件测试使用发行包的 Electron 及声明提取脚本，不是完整桌面集成测试。

OpenCode 还需 `homes/opencode/opencode.json` 合成配置：本地 MCP 名为 `ac_fixture`，命令为实验 Python 和 `probes/mcp_fixture.py`，启用并设置 10000 ms 超时；`build` Agent 使用只含虚拟值的本地模型配置，允许合成工具调用。`debug agent --pure --tool bash` 与 `mcp list` 不调用模型。不要复制个人账户配置。采集器为各后端设置独立 HOME／缓存，并显式指定实验 Git Bash。

[python_channels.py](python_channels.py)分别探测 NUL、匿名管道、全局／LOCAL 命名管道；[node_channels.mjs](node_channels.mjs)以求值入口隔离文件加载问题；[asyncio_bootstrap.py](asyncio_bootstrap.py)通过阶段标记和 faulthandler 区分事件循环初始化与管道创建。`run_diagnostics.py` 支持 `--backend` 和 `--case` 筛选，使用明确的短超时。MXC 启动器额外提供 `--allow-host-loopback` 以记录显式回环配置的接受或拒绝。

每次创建新的 `results/<UTC 时间>-<后端>-<随机标识>/`，拒绝覆盖现有输出目录：

- `report.json`：实际命令、cwd、系统与运行时观察、源码 SHA-256、各项事件与状态，以及全部九个真实 Agent 的验证状态。
- `<案例>.stdout.bin`／`<案例>.stderr.bin`：原始输出字节和错误。报告只解析实验 JSON 事件，不导出继承的环境变量。
- 功能、进程身份、资源边界分别记录；资源权限与完整 PPT 任务初始为 `not-tested`。

[windows_identity.py](windows_identity.py) 查询 `TokenIsAppContainer` 和是否属于任意 Job。宿主在收到 PID 时采样，短命 Python 子进程还会保留自身令牌查询结果；子进程短暂停留以增加宿主观察机会。两类原始观察分开保存，查询失败保留未知。属于某个 Job 不等于确认属于目标沙箱 Job，也不能证明具体限制；本采集器不会分配新的 Job。

普通基线预期 AC 标志为 false，其余三组预期 true，后端名称不能替代令牌证据。身份未知、冲突、不符，以及功能失败、超时、未能启动或结果不明确，都会使整次运行返回非零状态。跳过项始终可见，不代表覆盖完成；没有输出，或输出通过后进程异常退出，都不能被记录为通过。

宿主超时回收只针对本次启动的 PID 及其 Windows 后代，不按进程名称清理。超时／取消案例回收直接子进程，子进程等待也有上限。**沙箱整体后代回收、无权限工作目录、文件访问边界、网络、完整 Agent 任务和 PPT 任务仍需单独实验。** 九个组件入口的当前范围和失败阶段见实验记录。原始结果已被 Git 忽略，可能包含短期本地服务令牌，不能直接公开。

## 根据脚本写文章

1. 先取得普通进程基线，再运行原生 AC，保留实际错误。
2. 沿代码解释运行时 API、通道建立、子进程初始化与退出，定位失败阶段。
3. 在固定版本及 AC 配置的微软 MXC 中复测，记录成功项和缺口。
4. 针对证实的问题讲解可公开、已核实的 FinShield 处理，再用原脚本复测。
5. 完成 [agent-cases.json](agent-cases.json) 中全部九个真实入口、PPT 全流程和资源／生命周期验证。机制映射是排查入口，不是完整产品的替身。
6. 正文多放可运行的短代码，逐段讲“调用做什么、关键参数为何这样设置、预期事件、实际错误、原因、兼容处理及复测结果”，同时链接完整脚本和证据。

例如以 `async_capture()` 解释 `create_subprocess_exec`、`DEVNULL`、独立管道和 `communicate`，再对照同步 `capture()`、Node 的 `collect()` 与 `fork-ipc`。解释为什么创建成功、完整输出、协议响应、退出和 AC 身份必须分别检查。正文保持既定六节结构，九个 Agent 案例全部保留。

官方 API 文档与源码入口见 [English README](README.md#primary-references) 和案例清单。
