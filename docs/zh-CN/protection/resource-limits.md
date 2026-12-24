---
pageType: capability
---

<a id="运行时限与资源限制"></a>

# Agent 资源限制：时限、内存与 CPU

[English](../../en/protection/resource-limits.md)

给 FinShield 受保护的本机任务设置平台支持的时限、内存、进程数和 CPU 配额。使用 Agent 资源限制前，先核对当前平台与入口实际执行哪些控制。

这些限制管受保护的本地执行，不管模型Token、外部API次数和费用。哪些进程进入这个边界，由Agent接入决定

## 每个系统限制什么

Windows的结果来自已安装的0.11.84独立CLI。macOS、Linux用公开的v0.11.85归档，里面的可执行文件是0.11.48

| 平台与被测入口 | 运行时限 | 内存 | 进程数 | CPU配额 |
| --- | --- | --- | --- | --- |
| Windows 11 x64，0.11.84`run`、`self-confine` | `1500`毫秒结束了五秒等待，退出码124 | `128M`设置了134,217,728字节的Job上限，有界分配失败 | `2`允许主进程和一个子进程，再启动子进程被拒绝 | **未执行**：接受了`1000 100000`，Job CPU控制标志为零 |
| macOS 26.6.1 arm64，0.11.48个人CLI`run` | `1500`毫秒结束了`sleep 5` | **未执行**：`32M`下仍成功分配80 MiB | **未执行**：`2`下仍启动三个额外进程 | 演示健康接口报告**未强制执行**，没有测量CPU配额 |
| Linux，0.11.48个人CLI`run`，特权Docker Desktop linuxkit、模拟amd64 | 结束了`sleep 5` | `32M`分配测试的内部退出码137 | `2`阻止bubblewrap派生进程。应用没有启动 | `10000 100000`减少了有界忙循环完成的工作量 |

记录里用的值：macOS是`resources.timeout_ms: 1500`加`/bin/sleep 5`，Linux分三次用了`memory_max: '32M'`、`pids_max: '2'`、`cpu_max: '10000 100000'`。这些只是字段值，不是完整策略。wrapper和启动语法，按记录的那个版本来写

[Windows记录](../reference/windows-verification-2026-12-03.md#资源限制)保存了这些对照和Job查询。macOS行和Linux行来自[macOS报告](https://github.com/finogeeks/finsafe/issues/110#issuecomment-7372339261)和[Linux报告](https://github.com/finogeeks/finsafe/issues/110#issuecomment-7373101907)。[Linux记录](../reference/linux-verification-2026-12-03.md)把公开x64归档和另一份aarch64 0.9.105程序分开

## 字段和单位

| 字段 | 输入和单位 | 碰到上限时 |
| --- | --- | --- |
| `timeout_ms` | 毫秒，或`max` | 按实际经过的时间计算。被测`run`会结束，Windows`self-confine`也会超时。它和CPU时间、模型请求超时分开算 |
| `memory_max` | 内存大小，或`max` | Windows管整个Job的提交内存，不是单个进程的工作集。`128M`等于134,217,728字节。Linux把内存计入受控cgroup，两边的统计范围不同 |
| `pids_max` | 个数，或`max` | Windows统计Job里同时活动的进程，包含启动的主程序。Linux的cgroup`pids.max`统计任务和线程，还要给启动器留出数量 |
| `cpu_max` | Linux的配额和周期，单位都是微秒 | 在一个周期里节流。`10000 100000`是整个cgroup占用一个CPU时间的10%。`100000 100000`等于一个CPU的时间，不是全部宿主CPU |

Job内存和进程数的含义见Microsoft的[扩展限制](https://learn.microsoft.com/en-us/windows/win32/api/winnt/ns-winnt-jobobject_extended_limit_information)和[基本Job限制](https://learn.microsoft.com/en-us/windows/win32/api/winnt/ns-winnt-jobobject_basic_limit_information)。Linux的内存、任务计数和CPU周期见[cgroup v2控制器](https://docs.kernel.org/admin-guide/cgroup-v2.html)

## 默认值与不设上限 {#默认值与不设上限}

已核对的DSH、OpenCode Windows Candidate快照，以及被测独立版Candidate，把运行时限、内存、进程数写成`max`，并保留`cpu_max: '100000 100000'`。这是这些配置的基线，不是每个FinShield版本的统一默认值

`max`表示这个字段不设有限上限。宿主自己的限制和其他控制还在。被测Windows`run`上，这个CPU字符串没有变成配额

macOS和Linux的测量写了明确的wrapper值。这里不给省略的字段写默认值，也不沿用以前的SaaS默认值。要限制就写出具体值

不要用`0`代替`max`。进程数或内存设得太紧时，启动器或运行时会在应用开始工作前停住

## 在哪里设置

Windows用`policy.resources.<字段>`。macOS、Linux个人CLI的wrapper YAML用顶层`resources.<字段>`。两份文件不能整份互换

| 平台和入口 | 怎么改 | 生效条件 |
| --- | --- | --- |
| Windows Candidate、Effective | 改所选Candidate副本里的`policy.resources`，用同一安装的命令行生成Effective，启动时用`--yaml-path`指向输出。步骤见[在Windows上检查资源限制](resource-limits-windows.md) | 已准备的AppContainer配置和所需Inspector要对上这个安装。`prepare check`的JSON要是`result: same`。不要为了这次检查去申请新权限 |
| macOS个人CLI | 改`finsafe --policy <文件> run`所选wrapper的顶层`resources` | 要有配套程序，以及系统的Seatbelt、`sandbox-exec`入口。新的一次启动才会读入设置。被测0.11.48的`run`执行了时限，其他资源字段没有执行 |
| Linux个人CLI | 改所选wrapper的顶层`resources`，再启动新的`run` | 要有配套的helper、supervisor、shim，能用的cgroup v2和所需控制器委派，以及入口要求的bubblewrap和内核条件 |

各安装怎么一步步生效，见[配置生效流程](configuration.md#选择生效流程)。插件界面里没有调这些值的滑块。YAML解析通过，不等于这项限制已经在执行，要对照第一张表

## 触到限制以后

正常退出、中断、并行工作和保留的授权，见[会话、停止与清理](lifecycle.md)

- Windows`run`的1500毫秒时限结束了五秒的父子进程测试，返回后记录里的子进程PID已经不在。Job查询显示有关闭时终止进程的标志。这只管这个Job和这次启动，不管独立服务，也不管每一种桌面或插件的生命周期
- macOS、Linux的记录里，时限结束了指定的`run`，没有显示每个后代进程都已回收
- 另外的中断测试里，macOS的SIGTERM留下了子进程。公开Linux 0.11.48在`network: host`时留下子进程，在`network: none`时回收了子进程
- 超时、中断、应用退出是三件不同的事。留下结果、错误和有效设置，再单独查看还有没有测试子进程
- 停止执行不会撤销文件修改，不会收回凭据，也不会取消远端已经接受的请求

## 资源限制不管什么

| 你想限制的 | 为什么不归资源限制管 |
| --- | --- |
| SaaS租户并发 | 这是单独的服务能力。本地`pids_max`不是租户并发上限 |
| 宿主调度、托管预算 | 这是管理员或调度器的约定，不是每次`run`的资源字段 |
| 模型Token | 资源限制不管Token。很短的进程也可以提交很大的请求 |
| 外部API调用次数 | 资源限制不统计调用次数。允许访问一个目标，不会计算请求次数 |
| 金额预算 | 资源限制不是费用上限。费用由远端服务计算 |

服务上的需求见[企业交付范围](../enterprise/README.md)

> **限制**
>
> - 被测的Windows`run`没有执行CPU配额
> - Windows 0.11.85插件内测试在负载启动前停下，原因是`transparent caller is not this installation's Inspector executable`。看不出资源限制有没有执行。0.11.84的结果不是0.11.85的验收
> - 这些结果只用于上面列出的入口和设置，不包括Windows RestrictedToken、其他桌面或插件启动、macOS`self-confine`的资源行为、Linux`self-confine`的配额
> - aarch64 0.9.105的Landlock结果，不是公开0.11.48的资源验收
