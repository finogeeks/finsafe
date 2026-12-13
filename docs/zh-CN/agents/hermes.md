---
pageType: task
---

<a id="hermes-desktop"></a>

# 接入Hermes Desktop（Windows）

[English](../../en/agents/hermes.md)

从FinShield的桌面入口启动，不用装实验插件。受保护的是执行Host，它在AppContainer里。桌面窗口在AppContainer外面，只是连到它

| 项 | 范围 |
| --- | --- |
| 系统 | Windows x64 |
| Agent | Hermes Desktop。辅助控制台和悬浮控件能发现已注册的MSIX和源码安装 |
| FinShield | 独立安装。先做完[Windows安装和准备](../getting-started/install.md#windows) |
| 不含 | macOS和Linux的Hermes CLI、实验性Hermes插件 |

另有[通过 Git 分发的测试版插件](https://github.com/finogeeks/finsafe/tree/main/integrations/hermes/windows)，说明见插件 README。

## 开始前

- 先单独安装Hermes Desktop
- 按[安装FinShield](../getting-started/install.md#windows)装好独立的Windows版，并做完准备

## 步骤

**1 确认程序**

在辅助控制台或悬浮控件里确认选中的程序和原生配置

**2 启动**

从FinShield的安全启动入口运行。要回到已经开着的桌面，用“打开”

从Hermes自己的入口直接打开的，不在FinShield保护里

## 检查一次

用自己的临时文件做[三件检查](README.md#检查一次任务并处理失败)

> **限制**
>
> - macOS和Linux的Hermes CLI用当前发行版的命令行帮助和策略示例。不要套用本页的Windows桌面步骤
> - 从Hermes自己的入口直接打开的，不在FinShield保护里。这条桌面入口不用实验插件
