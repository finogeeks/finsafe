# AppContainer子进程实验记录

[English](../../en/reference/appcontainer-child-process-experiments.md) · [返回文章](../blog/appcontainer-child-processes.md)

本文保存原生AC、MXC与FinShield子进程对照实验的环境、完整结果、源码索引和采集范围。结论对应下列版本与配置，作为[技术文章](../blog/appcontainer-child-processes.md)的配套记录。

## 结果概览

| 完成约定流程的案例 | 普通进程 | 原生AC控制组 | MXC 1.0.1 | FinShield 0.11.72 |
| --- | --- | --- | --- | --- |
| Python／Node.js基础案例 | 29/29 | 0/29 | 12/29 | 29/29 |
| 实际Agent执行入口 | 6/6 | 0/6 | 1/6 | 6/6 |

这些数字统计约定功能流程是否完成。入口初始化失败也记为未完成，不意味着对应子进程API已经执行。35项FinShield最终复测的进程身份观察均符合AC预期；两项asyncio基础案例与两个AgentScope入口使用默认执行代码，没有用IPv6替换取得通过结果。

测试调用实际发布代码，不经过模型；MCP使用合成本地服务，未包含工具调用。DSH Host通过提取发布包中的`DesktopHostProcess`声明运行真实Host，父测试入口也在被测边界内。完整桌面界面、PPT交付及所有资源边界没有在这里验收。

## 实验环境与对照条件

原生AC、MXC结果于11月28日采集，FinShield最终复测于11月29日完成。完整源码和采集器位于公开仓库的[实验目录](https://github.com/finogeeks/finsafe/tree/main/examples/appcontainer-child-processes)。

| 项目 | 版本或配置 |
| --- | --- |
| 系统 | Windows 11 23H2 x64，22631.6199 |
| Python基础案例／AgentScope | CPython 3.12.10；AgentScope 2.0.12 |
| Hermes | v0.23.5，按发行锁文件安装；CPython 3.14.7 |
| Node基础案例／DSH Shell | Node.js 24.22.1，libuv 1.52.1；DSH 0.2.2-rc.5 |
| DSH Desktop | 0.2.2-rc.5；Electron 44.7.0／Node 24.21.0 |
| OpenCode | Windows发行文件1.19.6，按实际发行运行时测试 |
| MXC对照 | SDK 1.0.1，appcontainer-dacl |
| FinShield最终复测 | 公开0.11.72 CLI／运行时，既有shared身份，network为host |

原生组的零能力与目录授权、MXC的策略准备、FinShield的既有shared授权并非等价安全策略；目录组织和部分依赖安装也有差别。因此，跨产品表用于呈现实际功能结果，不代表各组采用等价的安全策略。最终复测期间，代码与测试脚本的哈希保持不变。

## 六条执行路径与公开源码

| 产品与入口 | 执行链 | 公开源码参考 |
| --- | --- | --- |
| AgentScope本地命令 | `LocalBackend.exec_shell` → asyncio子进程 → 输出采集 | [命令后端](https://github.com/agentscope-ai/agentscope/blob/b76f2726751e774541ece42256def65c247d4131/src/agentscope/tool/_builtin/_backend.py#L991-L1040) |
| AgentScope本地MCP | MCP客户端 → stdio服务 → 协议交换 | [MCP客户端](https://github.com/agentscope-ai/agentscope/blob/b76f2726751e774541ece42256def65c247d4131/src/agentscope/mcp/_mcp_client.py#L221-L231) |
| Hermes长驻进程 | `_spawn_long_lived` → 字节标准流 → 多次请求与EOF | [长驻进程](https://github.com/NousResearch/hermes-agent/blob/a428f5344f777ccafe389c79d5b09384abef1437/tools/environments/local.py#L1344-L1359) |
| DSH Desktop Host | Electron Node模式 → Host → 标准流与IPC | [Host生命周期](https://github.com/deepseek-ai/deepseek-harness/blob/4b399c39a6d1479cd84ca591b4d7c88e24d38a96/apps/desktop/src/host-process.ts#L223-L245) |
| DSH PowerShell | `PwshLocalExecutor` → subprocess服务 → PowerShell → 工具 | [PowerShell提供者](https://github.com/deepseek-ai/deepseek-harness/blob/4b399c39a6d1479cd84ca591b4d7c88e24d38a96/packages/shell/pwsh-local/src/index.ts#L198-L214) |
| OpenCode本地MCP | MCP客户端 → stdio transport → 服务 | [stdio transport](https://github.com/anomalyco/opencode/blob/59af60fbf44b6144e1c2e1051e7f8fd576c8d8d9/packages/core/src/mcp/stdio.ts#L100-L113) |


## 29项基础案例的完整对照结果

“入口失败”指盘符元数据检查阶段退出，尚未执行对应API；失败和超时都不计为通过。程序不存在、预期非零退出等负向案例，以观察到预期错误为通过。

| 案例 | 普通进程 | 原生AC控制组 | MXC 1.0.1 | FinShield 0.11.72 |
| --- | --- | --- | --- | --- |
| Python Popen，独立stdout／stderr | 通过 | 失败 | 通过 | 通过 |
| Python Popen，合并stderr | 通过 | 失败 | 通过 | 通过 |
| Python Popen，继承标准流 | 通过 | 失败 | 通过 | 通过 |
| Python Popen，忽略标准流 | 通过 | 失败 | 通过 | 通过 |
| Python asyncio，直接执行 | 通过 | 超时 | 超时 | 通过 |
| Python asyncio，Shell执行 | 通过 | 超时 | 超时 | 通过 |
| Python双向标准流与EOF | 通过 | 失败 | 通过 | 通过 |
| Python多段输出 | 通过 | 失败 | 通过 | 通过 |
| Python 256 KiB输出 | 通过 | 失败 | 通过 | 通过 |
| Python multiprocessing spawn | 通过 | 失败 | 失败 | 通过 |
| Python → cmd → 工具 | 通过 | 失败 | 失败 | 通过 |
| Python → PowerShell → 工具 | 通过 | 失败 | 通过 | 通过 |
| Python → Node | 通过 | 失败 | 失败 | 通过 |
| Python，程序不存在 | 通过 | 失败 | 通过 | 通过 |
| Python，预期非零退出 | 通过 | 失败 | 通过 | 通过 |
| Python，有限超时 | 通过 | 失败 | 通过 | 通过 |
| Python，取消直接子进程 | 通过 | 失败 | 通过 | 通过 |
| Node spawn，pipe | 通过 | 入口失败 | 入口失败 | 通过 |
| Node spawn，inherit | 通过 | 入口失败 | 入口失败 | 通过 |
| Node spawn，ignore | 通过 | 入口失败 | 入口失败 | 通过 |
| Node exec | 通过 | 入口失败 | 入口失败 | 通过 |
| Node execFile | 通过 | 入口失败 | 入口失败 | 通过 |
| Node fork，IPC往返 | 通过 | 入口失败 | 入口失败 | 通过 |
| Node双向标准流与EOF | 通过 | 入口失败 | 入口失败 | 通过 |
| Node多段输出 | 通过 | 入口失败 | 入口失败 | 通过 |
| Node 256 KiB输出 | 通过 | 入口失败 | 入口失败 | 通过 |
| Node → Python | 通过 | 入口失败 | 入口失败 | 通过 |
| Node，程序不存在 | 通过 | 入口失败 | 入口失败 | 通过 |
| Node，预期非零退出 | 通过 | 入口失败 | 入口失败 | 通过 |

多段输出检查内容完整性，不验证实时到达延迟；256 KiB输出不是吞吐测试。超时与取消针对直接子进程，不证明任意后代进程树的整体回收。


## 六个实际执行入口的完整对照结果

| 实际执行入口 | 普通进程 | 原生AC控制组 | MXC 1.0.1 | FinShield 0.11.72 |
| --- | --- | --- | --- | --- |
| AgentScope命令执行 | 通过 | 方法前超时 | 方法前超时 | 通过 |
| AgentScope本地MCP | 通过 | 方法前超时 | 方法前超时 | 通过 |
| Hermes长驻进程 | 通过 | 初始化超时 | 通过 | 通过 |
| DSH Desktop Host | 通过 | NUL初始化失败 | 盘符元数据失败 | 通过 |
| DSH PowerShell | 通过 | 盘符元数据失败 | 盘符元数据失败 | 通过 |
| OpenCode本地MCP | 通过 | 盘符元数据失败 | 盘符元数据失败 | 通过 |

MCP结果限于连接／初始化、工具发现和适用的关闭流程，没有包含工具调用。属于某个Job的观察不证明具体Job限额。


## 采集方法、局部授权更新与未覆盖范围

`python_probe.py`、`node_probe.mjs` 覆盖基础API、通信、嵌套执行及异常；`python_channels.py`、`node_channels.mjs` 和 `asyncio_bootstrap.py` 分离初始化问题；`agent_python.py`、`agent_dsh.mjs`、`agent_dsh_host.cjs` 调用实际发布实现。采集器保存命令、版本、源码哈希、输出、退出或超时状态，并查询进程令牌。没有结果、异常退出和身份未知都不算通过。

本次还完成了一次局部授权更新验证。只调整网络配置后，官方检查先返回 `filesystem: same`、`network: different`；重新授权后两者均为 `same`。文件系统摘要、授权收据、传播进度和兼容授权记录不变，网络摘要更新，身份不变，支持这次更新复用了文件系统授权。

网络内容检查、完整模型任务与PPT渲染，以及完整资源和后代生命周期验收，不在本文结论范围内。原始日志含有本地路径和短期服务令牌，没有作为公开下载发布；公开代码不等于作者本机的全部原始证据。
