---
pageType: capability
---

<a id="结束任务并检查子进程"></a>

# 停止 Agent 任务：核对退出与子进程

[English](../../en/protection/lifecycle-stop.md)

停止 Agent 任务时，先保存工作，按 FinShield 对应入口正常退出，再核对记录过的父进程、子进程和独立服务。超时、中断和客户端断开后的结果要分别判断。停止、禁用、撤销和卸载的差别，见[停止、升级与卸载](lifecycle.md#停止禁用撤销删除与卸载)

## 各入口怎样启动和退出 {#选择执行入口}

Windows的超时结果来自已安装的0.11.84。公开v0.11.85的macOS和Linux归档里，程序版本是0.11.48。插件的约定和这两个版本的命令行结果要分开看

| 平台和入口 | 启动与正常退出 | 停止以后 |
| --- | --- | --- |
| Windows个人CLI | 用已经准备好的配置和[已公开的CLI入口](../development/integration-guide.md)。`run`启动短任务，`self-confine`启动选定的长期运行程序。让程序自己正常退出 | 任务结束不会删除工作目录，也不会删除已有的准备授权。超时的结果见[下一节](#退出超时与中断的结果不同) |
| Windows Codex CLI | 按[Codex指南](../agents/codex.md)启动受保护的`app-server`，再连接普通TUI | 先退出TUI会话，再在原来的终端里停止服务器，并确认它已经退出。客户端断开以后，服务器可能还在跑，新连接可能复用它 |
| Windows DSH Desktop插件 | 用DSH正常的插件和受保护启动流程。保存工作以后正常退出Desktop | 在DSH里禁用或移除插件，再退出并重新打开，以后的启动才会改变。禁用插件不会让已经在跑的Host离开AppContainer。见[DSH运行说明](https://github.com/finogeeks/finsafe/blob/main/integrations/dsh/windows/OPERATIONS-zh.md#停用与卸载) |
| Windows OpenCode Desktop插件 | 按**Settings → FinShield**页面、准备流程和提示，手动退出再重新打开 | 接入保护的是执行Host，Desktop Main仍是普通进程。移除插件会留下原生运行时、配置和授权。按[OpenCode指南](https://github.com/finogeeks/finsafe/blob/main/integrations/opencode/windows/README-zh.md)操作，不要套用DSH的清理约定 |
| Windows Kilo CLI 插件 | 按 [Kilo 指南](../agents/kilo.md)操作，保存工作后正常退出 | 移除插件后，现有进程仍受隔离。原生组件另行卸载 |
| Windows 上其他桌面入口 | 按所选的 [Agent 指南](../agents/compatibility.md)操作 | 各启动器有自己的退出和移除流程 |
| macOS个人CLI | 启动时选择wrapper YAML。`program_mode: short-lived`用`run`，`interactive`用`self-confine`。正常退出所选的程序 | 0.11.48的SIGTERM测试留下了子进程。中断和超时要分开判断，见[下一节](#退出超时与中断的结果不同)。`--visual`对比服务器在它自己的终端里用**Ctrl+C**停止，见[演示指南](../getting-started/demos.md#macos-和-linux对比文件访问) |
| Linux个人CLI | 选择wrapper YAML，保留配套的辅助程序。完成[主机准备](../getting-started/install.md#linux)以后使用支持的模式 | 在测过的公共x64 linuxkit环境里，`run`能运行。`self-confine`因为Landlock只部分生效，在命令启动前就停了。SIGTERM的结果随网络模式不同 |
| macOS、Linux的桌面或插件入口 | 在[兼容矩阵](../agents/compatibility.md)里单独确认实际交付的入口 | 上面的个人CLI记录，不说明桌面或插件怎样停止、怎样保留会话、怎样卸载 |
| 各平台的托管或SaaS | 用这个服务实际交付的管理和执行接口 | 公开的个人版和插件结果，不说明服务的会话TTL、运行中任务的终止接口、租户隔离或保留策略。按[交付范围](../enterprise/README.md)确认 |

## 退出、超时与中断的结果不同 {#退出超时与中断的结果不同}

正常退出时，程序会走自己的保存和关闭流程。有限的`timeout_ms`只限制所选执行的时长，它不会替你保存文档，也不会取消远端的API操作。**Ctrl+C**、终止信号、应用退出和超时，走的路径可能不同。终端关了，或者wrapper不见了，都不足以说明它的子进程已经停止

| 结束方式 | 记录里看到的 | 这个结果不包括 |
| --- | --- | --- |
| Windows，`run`配置有限的`timeout_ms` | 时限到了，这次执行被终止，记下的子进程也不再运行。退出码和Job的查询结果见[Windows记录](../reference/windows-verification-2026-12-03.md#资源限制)和[运行时限与资源限制](resource-limits.md) | 独立运行的服务、桌面和插件入口、别的版本 |
| Windows，`self-confine`超时 | 在同一个安装上单独测过，时限到了，执行被终止 | 上面的父子进程检查用的是`run`。`self-confine`的后代进程要单独检查 |
| macOS，超时和SIGTERM | 超时停止了测试里的短任务。另一次SIGTERM测试里，wrapper停了，测试子进程还在运行，直到清理。见[macOS记录](../reference/macos-verification-2026-12-03.md#记录资源与生命周期) | 没有通用的后代进程回收，也没有内存恢复 |
| Linux，超时和SIGTERM | 超时停止了测试里的`run`。SIGTERM配合`network: host`时留下了子进程，配合`network: none`时wrapper和子进程都退出了。见[Linux记录](../reference/linux-verification-2026-12-03.md#同日补充公开-linux-x64-归档) | 测试环境是Mac上的Docker，不是原生Linux服务器。不要为了让子进程被清理而改网络模式，这不是规定的恢复办法 |

外部服务已经接受的请求，可能在本地程序停止以后继续执行。用这个服务支持的取消接口单独检查

## 结束任务以后这样检查

**1 先保存，并记下进程**

任务还在跑的时候，用Agent或应用自己的界面保存工作。记下程序、Host、服务器和测试子进程的PID，同时记下它们的身份和启动时间

**2 优先正常退出**

用上面表里这个入口的正常退出方式。Windows Codex远程入口先结束客户端会话，再结束受保护的服务器。如果任务是被中断的，记下具体方式，不要把中断写成正常退出

**3 检查记下的进程**

在普通的宿主会话里，检查你记下的那几个进程。下面两条命令只读取操作系统的信息，把示例PID换成你记下的PID。PID可能被系统重新分配，能对照程序名和启动时间时就对照一下

```powershell
# Windows: inspect the recorded task PID, not every process with this name.
Get-Process -Id 12345 -ErrorAction SilentlyContinue | Select-Object Id, ProcessName, StartTime
```

```sh
# macOS or Linux: inspect a previously recorded task/child PID.
ps -p 12345 -o pid=,ppid=,etime=,comm=
```

**4 再查子进程和独立服务**

对记下的子进程，以及任务用到的独立服务，重复上面的检查。父进程不见了，它们可能还在运行。如果还有子进程，先核对身份，再通过拥有这个测试进程的应用、运行器，或者操作系统正常的进程管理入口把它停下。不要按名字终止所有同名进程

**5 核对文件和接收端**

文件和接收端的状态要单独检查。留下需要的证据，然后只删除你记下了绝对路径的临时资料。停止任务不会撤销已经做了一半的文件修改，也不会移除远端的请求

查询结果为空，只说明这一刻这一个PID的情况。没记下的那部分进程树，要另外检查。分不清残留进程属于哪个任务时，留下证据，再[获取帮助](../getting-started/troubleshoot.md#获取帮助)
