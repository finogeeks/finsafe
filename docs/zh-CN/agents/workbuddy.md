---
pageType: task
---

# 接入WorkBuddy（Windows）

[English](../../en/agents/workbuddy.md)

从FinShield的桌面入口启动。WorkBuddy的账号、模型和任务界面都不变，FinShield按你选的授权范围管它的执行

| 项 | 范围 |
| --- | --- |
| 系统 | Windows x64 |
| Agent | WorkBuddy桌面版。版本和形态见[兼容范围](compatibility.md) |
| FinShield | Windows桌面入口。不用装WorkBuddy插件 |
| 不含 | 从WorkBuddy自己的快捷方式打开 |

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
