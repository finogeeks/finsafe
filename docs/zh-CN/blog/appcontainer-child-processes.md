---
pageType: article
---

<a id="appcontainer-中的-agent-工具链兼容性实测"></a>

<a id="appcontainer里的agent工具链"></a>

# Agent 沙箱兼容性：AppContainer 里的工具能跑完吗？

[English](../../en/blog/appcontainer-child-processes.md)

<p class="blog-meta">实测文章 · Windows 11 23H2 x64 · 2026-11-29</p>

<a id="1-为什么要测试子进程和通信"></a>

判断 Agent 沙箱兼容性，要看整次工具调用能否完成。制作演示文稿时，Agent 可能先用 Python 生成图表，再启动转换程序并读取输出；子进程要收到输入、交回结果并正常退出。在这组 Windows AppContainer 实验里，调用可能停在 NUL 访问、命名管道、盘符信息检查或事件循环初始化。

四组实验用了同一批子进程调用。使用既有 shared 身份和 host 网络的 FinShield 0.11.72 完成了 29 项 Python 和 Node.js 基础案例，以及 6 个实际 Agent 执行入口。六个入口都没有调用模型，实验只运行了这些工具，没有制作完整的演示文稿。

<a id="2-实验条件与结果概览"></a>

## 四种环境各完成了多少

AppContainer（AC）是Windows隔离进程的机制。Windows会根据进程的应用身份、能力和资源权限，决定它能访问哪些对象。FinShield用这个机制运行本机工具。[微软权限说明](https://learn.microsoft.com/en-us/windows/win32/secauthz/implementing-an-appcontainer) · [传统应用](https://learn.microsoft.com/en-us/windows/win32/secauthz/appcontainer-for-legacy-applications-) · [资源隔离](https://learn.microsoft.com/en-us/windows/win32/secauthz/appcontainer-isolation)

| 完成约定流程 | 普通进程 | 原生AC | MXC 1.0.1 | FinShield 0.11.72 |
| --- | ---: | ---: | ---: | ---: |
| Python和Node.js基础案例 | 29/29 | 0/29 | 12/29 | 29/29 |
| Agent执行入口 | 6/6 | 0/6 | 1/6 | 6/6 |

普通进程先确认脚本和依赖能工作。原生AC使用零能力身份和指定目录授权，微软的[MXC SDK](https://github.com/microsoft/mxc)使用准备好的AppContainer后端，FinShield沿用既有授权。各组的目录和部分依赖安装也有差异。目标调用开始前就失败的案例也算未完成。要比较安全策略的强弱，还需要其他测试

<a id="3-原生-ac-中的四类失败"></a>

## 子进程为什么停下来

一次最小的Python调用就能看出问题：父进程希望子进程打印一行文字。它先打开Windows的NUL设备，给子进程提供空输入，然后才建立输出通道。在原生AC里，打开NUL就遇到了拒绝访问。脚本本身能读取，仍然可能在这一步停下

另外三个对照把失败位置进一步分开：

| 运行时在做什么 | 观察到的结果 |
| --- | --- |
| Python创建管道，让两个进程交换数据 | 原生AC能创建匿名管道和LOCAL命名管道。使用相同参数创建全局命名管道时，Windows返回`WinError 5`。程序请求一个管道时，运行时可能会给它分配全局名称 |
| Node.js启动子进程 | 原生AC先在文件入口检查盘符信息时失败。改用求值入口后，继承标准流能完成；设置pipe或IPC时，`spawn()`一直没有返回，最后由外部看门狗终止 |
| Python通过asyncio启动子进程 | 原生AC和MXC都在事件循环建立本机连接时超时。程序还没进入协程，里面设置的八秒超时也还没有开始计时 |

MXC能完成同步Popen、双向标准流和部分嵌套调用，包括Python调用PowerShell。但多进程工作进程的消息往返返回了`WinError 5`，Python调用cmd或Node.js也未完成。FinShield的最终复测沿用原执行代码；Node.js从文件入口启动，pipe返回预期输出，IPC返回`ping`，两项asyncio案例使用默认事件循环并正常退出

<a id="35-这些测试项来自开源agent的日常执行路径"></a>
<a id="5-六个实际-agent-执行入口"></a>

## 六个Agent入口实际做了什么

AgentScope的命令入口调用发布包中的`LocalBackend.exec_shell`。它启动子进程并采集输出。实验检查退出码，再确认标准输出中含有预期标记：

```python
backend = LocalBackend(workdir=workspace)
result = await backend.exec_shell(
    [python_exe, probe_file, "--child", "echo"],
    cwd=workspace,
    timeout=8,
)
assert result.exit_code == 0
assert b"AC_PROBE_OK" in result.stdout
```

| 发布代码入口 | 工具完成的工作 |
| --- | --- |
| AgentScope命令和本地MCP | 前者运行本地命令并采集输出，后者与本地MCP服务交换协议消息 |
| Hermes长驻进程 | 通过标准流多次收发数据，再检查输入结束和进程退出 |
| DSH Desktop Host和PowerShell | 从发布包提取`DesktopHostProcess`声明运行真实Host，父测试进程也在被测环境中。另一个入口通过Shell服务运行PowerShell工具 |
| OpenCode本地MCP | 启动本地服务，通过标准输入输出连接并发现工具 |

六个入口在FinShield下全部完成。MXC完成了Hermes长驻进程，两个AgentScope入口在进入方法前超时，DSH两个入口与OpenCode在检查盘符信息时失败。原生AC没有完成这六项。各入口使用的版本、公开源码和逐项结果见[实验记录](../reference/appcontainer-child-process-experiments.md)

> **限制**
>
> - 六个入口都没有调用模型。MCP使用合成本地服务，完成连接、初始化、发现工具和适用的关闭步骤；实际工具调用、完整桌面界面和业务任务需要各自的结果
> - FinShield组29项基础案例与6个入口均观察到预期的AC进程身份。要判断某项资源是否受到保护，还要检查对这项资源的实际操作。设备防护另见[摄像头对照实测](https://safety.finaios.ai/zh-cn/cases/camera-capture/)和[其他场景](https://safety.finaios.ai/)

## 逐项数据在哪里

<a id="31-python启动python先在nul上失败了"></a>
<a id="32-管道通信相同参数不同名称空间"></a>
<a id="33-node启动nodespawn还没返回程序就卡住了"></a>
<a id="34-asyncio启动python还没进入协程就停在了初始化"></a>
<a id="4-同样的调用在-mxc-与-finshield-中怎样表现"></a>
<a id="python-多进程与嵌套调用"></a>
<a id="管道node-与异步初始化"></a>
<a id="finshield-如何让-agent-的工具链在-appcontainer-中正常工作"></a>
<a id="1-做一份ppt为什么会启动这么多程序"></a>
<a id="2-finshield为什么选择appcontainer"></a>
<a id="6-对照结果从启动解释器到完成执行链"></a>
<a id="3-先从最简单的子进程调用测起"></a>
<a id="4-换成微软mxc这些基础调用能运行吗"></a>
<a id="41-结果概览12项通过17项未通过"></a>
<a id="5-finshield怎样让这些执行路径跑通"></a>
<a id="42-python多进程与嵌套调用仍失败"></a>
<a id="51-python从popen到多进程嵌套调用"></a>
<a id="43-命名管道nul能打开全局管道仍被拒绝"></a>
<a id="44-node启动node入口检查失败绕过后通信仍阻塞"></a>
<a id="45-asyncio启动python事件循环仍未完成初始化"></a>
<a id="52-管道原来的全局名称也能创建成功"></a>
<a id="53-node文件入口pipe和ipc都完成了"></a>
<a id="54-asyncio进入协程取得输出正常退出"></a>
<a id="55-实际agent入口沿用发布代码完成执行流程"></a>

| 想查什么 | 去哪里看 |
| --- | --- |
| NUL、管道、Node.js和asyncio怎样定位失败？ | [原生AC的诊断代码与输出](../reference/appcontainer-child-process-experiments.md#native-diagnostics) |
| MXC与FinShield运行同一调用时有哪些差别？ | [多进程、嵌套调用和异步通信对照](../reference/appcontainer-child-process-experiments.md#runtime-comparison) |
| 版本、授权更新和采集方法是什么？ | [实验环境与完整记录](../reference/appcontainer-child-process-experiments.md)、[公开实验代码](https://github.com/finogeeks/finsafe/tree/main/examples/appcontainer-child-processes) |
