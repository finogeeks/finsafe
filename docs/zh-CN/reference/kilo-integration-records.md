---
pageType: record
---

# Kilo 验证：Windows 插件验收与安装记录

<a id="kilo-接入记录"></a>

[English](../../en/reference/kilo-integration-records.md)

Kilo 验证记录包含2026年12月16日产品负责人对 Windows x64 本地交互 TUI 流程的确认，以及一次独立的 FinShield 插件安装检查。安装检查使用 Kilo CLI 7.8.40，将 0.12.4 插件装入临时项目，但未完成受保护会话检查；首次授权、受保护重启、会话恢复和退出的验收依据是负责人的确认。

## 产品负责人验收

2026 年 12 月 16 日，产品负责人确认已走完正式插件的全部流程，结果符合预期。确认范围包括首次授权、受保护重启、会话恢复和退出。这是产品负责人验收，不是文档作者对这些操作的新一轮独立测试。确认来自本次文档更新请求，未另行提供公开的终端记录或录像。

公开 npm 包说明的接入范围为 Windows x64、本地交互 TUI。包清单声明 Kilo 和 Node.js 的引擎要求，并提供 `./tui` 导出。无界面、远程、daemon、mini、Desktop、IDE 及非 Windows 工作流程不在该接入范围内。

## 文档安装检查

2026 年 12 月 16 日，文档作者在 Windows 上使用已安装的 Kilo CLI `7.8.40`，将 npm 包 `@finogeeks2026/finshield-kilo` `0.12.4` 安装到独立的临时项目，没有改动全局 Kilo 配置。

```powershell
kilo.cmd plugin @finogeeks2026/finshield-kilo --force
```

相关输出如下，临时目录路径已省略：

```text
Detected tui target
Plugin config updated
Installed @finogeeks2026/finshield-kilo
Scope: local
Done
```

命令退出码为 `0`。Kilo 命令帮助同时列出了用于全局安装的 `--global` 和用于替换现有插件版本的 `--force`。

自动化终端启动进入了 Kilo 界面，但在检查受保护会话前退出，没有新增授权、恢复、保护状态或清理结果。这些流程依据上面的产品负责人验收。文档负责人随后确认修订文档已经可以，未另行提供读者角色、用时或问题记录。

来源：[npm 包](https://www.npmjs.com/package/@finogeeks2026/finshield-kilo)、[公开发行记录](https://github.com/finogeeks/finsafe/releases/tag/v0.12.4)、[Kilo 插件文档](https://kilo.ai/docs/automate/extending/plugins)。
