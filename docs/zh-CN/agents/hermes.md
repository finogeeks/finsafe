---
pageType: task
---

<a id="hermes-desktop"></a>

# 接入Hermes Desktop（Windows）

[English](../../en/agents/hermes.md)

在 Windows 上，你可以安装 FinShield 的 Git 插件，也可以从 FinShield 桌面入口启动 Hermes Desktop。两种方式都保护在 AppContainer 中运行的执行 Host。桌面窗口在沙箱外运行。

| 项 | 范围 |
| --- | --- |
| 系统 | Windows x64 |
| Agent | Hermes Desktop。辅助控制台和悬浮控件能发现已注册的MSIX和源码安装 |
| FinShield | 独立安装。先做完[Windows安装和准备](../getting-started/install.md#windows) |
| 不含 | macOS 和 Linux 上的 Hermes CLI |

使用插件请查看[Git 插件安装说明](https://github.com/finogeeks/finsafe/tree/main/integrations/hermes/windows#readme)。插件要求 Hermes 0.23.1 或更高版本。以下步骤适用于独立客户端，无需安装插件。

## 开始前

- 先单独安装Hermes Desktop
- 按[安装FinShield](../getting-started/install.md#windows)装好独立的Windows版，并做完准备

## 步骤

**1 确认程序**

在辅助控制台或悬浮控件里确认选中的程序和原生配置

**2 启动**

从FinShield的安全启动入口运行。要回到已经开着的桌面，用“打开”

## 检查一次

用自己的临时文件做[三件检查](README.md#检查一次任务并处理失败)

> **限制**
>
> - macOS和Linux的Hermes CLI用当前发行版的命令行帮助和策略示例。不要套用本页的Windows桌面步骤
> - 未启用插件时，请从 FinShield 启动 Hermes。直接打开 Hermes 不会启用防护。
