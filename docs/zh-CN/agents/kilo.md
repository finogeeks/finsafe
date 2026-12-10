<a id="kilo-cli"></a>

# Kilo CLI 接入

[English](../../en/agents/kilo.md)

Windows x64 接入范围为 Kilo CLI **7.8.27** 的本地交互 TUI。当前文档对应测试插件 **`0.11.1-debug.6`**，配套原生 FinShield **0.11.1**；测试交付与正式市场发布分别说明。`kilo run`、远程 attach、daemon 工作区、mini 模式、Kilo Desktop、VS Code 扩展、Linux 和 macOS 不在该验证范围。

保存工作、退出 Kilo 后，安装指定测试版本：

```powershell
kilo.cmd plugin @finogeeks2026/finshield-kilo@0.11.1-debug.6 --global --force
```

在项目目录重新打开 Kilo。插件准备专用的原生安装与策略，按需请求 Windows 授权，准备好后提供受保护的重启入口。选择 **Later** 会保留当前普通会话。通过 Kilo 命令面板中的 **FinShield** 查看准备进度和当前进程的真实保护状态；已准备好的情况下，插件激活可能自动重启 Kilo。

更新后须关闭并重新打开 Kilo；仅停用再启用插件可能仍使用旧回调。更新应沿用原安装范围。停用插件不会解除已有进程的隔离，移除插件与卸载原生 FinShield 也需分别处理。当前会话恢复与退出验收尚未完成，依赖这些功能前请验证自己的工作流程。
