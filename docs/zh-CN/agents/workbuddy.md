---
pageType: task
---

<a id="接入workbuddywindows"></a>

# WorkBuddy 文件权限与安全防护：FinShield 个人版接入

[English](../../en/agents/workbuddy.md)

从 FinShield 个人版桌面入口启动腾讯 WorkBuddy，按所选 Windows 策略限制受保护执行中的文件与系统资源访问。WorkBuddy 的账号、模型和任务界面照常使用，本页无需安装 WorkBuddy 插件。

| 项 | 范围 |
| --- | --- |
| 系统 | Windows x64 |
| Agent | WorkBuddy桌面版。版本和形态见[兼容范围](compatibility.md) |
| FinShield | 个人版 Windows 桌面入口。不用装 WorkBuddy 插件 |
| 不含 | 从WorkBuddy自己的快捷方式打开 |

## 选对 WorkBuddy 的启动入口

使用 Windows [个人版客户端](../getting-started/download.md)，再按下文准备与启动。WorkBuddy 自身的权限设置仍然适用；从它原来的快捷方式打开，是另一条启动路径，不会选中 FinShield 的保护入口。

处理资料时，在[个人版配置](../protection/configuration-windows.md)中把源目录设为只读、输出目录设为可写。可写文件仍可修改或删除，先用测试资料核对路径，再处理原件。

限制文件访问和检查模型请求是两类控制。需要网站或内容规则时，先核对[网络与 PII 条件](../protection/network-pii.md)。远程连接器和已经运行的外部服务，仍使用它们自己的权限。

## 开始前

- 单独安装WorkBuddy，并完成登录
- 按[安装FinShield](../getting-started/install.md#windows)装好Windows版

## 步骤

**1 准备权限**

准备或替换应用之前，先保存正在做的WorkBuddy任务

悬浮控件显示“待准备”时，点“开始准备”。在辅助控制台看它请求的访问范围，需要时完成Windows授权

在控制台确认WorkBuddy的安装目录。自动找到的目录无效时，改成实际安装位置

等到“智能体待命”，再启动WorkBuddy

**2 启动**

展开悬浮控件里的智能体列表，选择WorkBuddy。从FinShield的启动入口运行，等它跑起来

在专用测试工作区里开始任务。之后再选正在运行的智能体，打开的是已经在跑的那一个

装好、准备好、受保护地跑起来，是三件事。从WorkBuddy自己的快捷方式打开的，不在FinShield保护里

## 检查一次

用自己的临时文件做[三件检查](README.md#检查一次任务并处理失败)。看工具结果和文件内容

## 更新与停用

按[升级与卸载](../protection/lifecycle.md#升级与卸载)做，先保存任务。更新或移除FinShield，和更新WorkBuddy，是两件事。改完以后，重新核对准备状态，再从受保护的入口启动

## 常见问题

| 你看到的 | 怎么做 |
| --- | --- |
| 找不到WorkBuddy，或路径无效 | 在控制台核对实际安装目录 |
| 一直显示“待准备” | 做完准备，看授权操作的实际结果 |
| 窗口开了，但不确定是否在保护里 | 核对启动入口和实际进程，再做允许和拒绝两类文件检查 |
| 任务被拦住 | 先看选定的目录和授权范围，再用测试数据试一次 |

更多情况见[首次使用排错](../getting-started/troubleshoot.md)。反馈见[获取帮助](../getting-started/troubleshoot.md#获取帮助)

> **限制**
>
> - 从WorkBuddy自己的快捷方式打开的，不在FinShield保护里
