---
pageType: task
---

<a id="hermes-desktop"></a>

<a id="接入hermes-desktopwindows"></a>

# Hermes Agent 桌面版沙箱防护：Git 插件与个人版

[English](../../en/agents/hermes.md)

FinShield 使用 Windows AppContainer 保护 Hermes Agent 桌面应用的执行 Host。你可以选 Hermes Desktop 内的 Git 插件，也可以从个人版桌面入口启动；桌面窗口仍在沙箱外运行。

| 项 | 范围 |
| --- | --- |
| 系统 | Windows x64 |
| Agent | Hermes Desktop。辅助控制台和悬浮控件能发现已注册的MSIX和源码安装 |
| FinShield | Git 插件；或用于下文步骤的个人版独立安装 |
| 不含 | macOS 和 Linux 上的 Hermes CLI |

## Git 插件和个人版怎么选

| 入口 | 怎样启动与配置 | 核对范围 |
| --- | --- | --- |
| Git 插件 | 按[公开 Git 来源](https://github.com/finogeeks/finsafe/tree/main/integrations/hermes/windows#readme)安装，在 FinShield 插件页查看状态 | Windows x64、Hermes 0.23.1 或更高版本；准备状态与当前 Host |
| 个人版 | [安装 Windows 客户端](../getting-started/install.md#windows)，再从悬浮控件或辅助控制台选择 Hermes | 所选独立安装的配置与授权 |
| 网络控制 | 在个人版支持的配置中设置访问目标 | Git 插件暂不提供网络访问控制 |

核对这次入口实际选中的安装和策略。文件规则见[Windows 配置](../protection/configuration-windows.md)，网络与内容检查见[支持路径和前提](../protection/network-pii.md)。插件的受保护启动会关闭并重新打开桌面窗口，切换前先保存工作。插件更新由 Hermes 管理。

下文步骤使用个人版。macOS、Linux 上的 Hermes CLI，另查[兼容范围](compatibility.md)和对应命令行指南。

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
