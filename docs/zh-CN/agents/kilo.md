---
pageType: task
---

<a id="kilo-cli"></a>

# 接入Kilo CLI（Windows）

[English](../../en/agents/kilo.md)

测试插件。装上之后，它准备专用的原生程序和策略，再给你一个受保护的重启入口

| 项 | 范围 |
| --- | --- |
| 系统 | Windows x64 |
| Agent | Kilo CLI `7.8.27`，本地交互TUI |
| FinShield | 测试插件`@finogeeks2026/finshield-kilo@0.11.1-debug.6`，配套原生程序`0.11.1` |
| 不含 | `kilo run`、远程attach、daemon工作区、mini模式、Kilo Desktop、VS Code扩展、Linux、macOS |

## 开始前

- 保存正在做的工作，退出Kilo

## 步骤

**1 安装这个测试版本**

```powershell
kilo.cmd plugin @finogeeks2026/finshield-kilo@0.11.1-debug.6 --global --force
```

**2 在项目目录里重新打开Kilo**

插件准备专用的原生安装和策略，需要时请求Windows授权。准备好以后，给出受保护的重启入口

选**Later**，就留在当前的普通会话。已经准备好时，插件一激活，可能会自动重启Kilo

## 检查一次

打开Kilo命令面板里的**FinShield**，看准备进度，以及当前进程是不是在保护里。再用自己的临时文件做[三件检查](README.md#检查一次任务并处理失败)

## 更新与停用

更新之后，关掉Kilo再打开。只停用再启用，可能还用着旧的回调。更新时沿用原来的安装范围

停用插件，不会去掉已经在跑的进程的隔离。移除插件，和卸载原生FinShield，分开做

> **限制**
>
> - 这是测试插件`0.11.1-debug.6`，不是正式市场发布
> - 会话恢复和退出的验收还没做完。要依赖这两项，先在自己的工作流程里试一遍
> - `kilo run`、远程attach、daemon工作区、mini模式、Kilo Desktop、VS Code扩展、Linux和macOS不在本页
