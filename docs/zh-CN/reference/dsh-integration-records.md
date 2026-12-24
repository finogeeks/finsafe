---
pageType: record
---

# DSH 测试：Windows 场景与接入记录

<a id="dsh集成记录"></a>

[English](../../en/reference/dsh-integration-records.md)

凡泰极客公布的38项 Windows 版 DeepSeek Harness（DSH）测试，记录 FinShield 与原生 DSH 对各场景目标效果的阻止结果。安装、升级和启动流程有另外的检查记录。安装和日常操作见[DSH桌面版](https://finshield.finogeeks.club/zh-CN/agents/dsh.html)，各进程怎样启动见[DSH Desktop](https://github.com/finogeeks/finsafe/blob/main/integrations/dsh/windows/DESIGN.md)

## 插件包发布状态 {#package-availability}

2026年12月17日再次核对公开分发状态。Windows 和 macOS 统一包已发布，插件介绍见 [Windows 和 macOS 总览](https://github.com/finogeeks/finsafe/tree/main/integrations/dsh)。

| 公开来源 | 核对结果 |
| --- | --- |
| [npm latest 元数据](https://registry.npmjs.org/@finogeeks2026/finshield-dsh/latest) | `@finogeeks2026/finshield-dsh` 版本为 `0.12.6`；`dsh.bundle.platforms` 包含 `win32` 和 `darwin`；`repository.directory` 为 `integrations/dsh` |
| [公有插件元数据](../../../integrations/dsh/package.json) | 版本为 `0.12.6`，平台声明和仓库目录与 npm 一致 |
| [DSH 自定义索引](../../../integrations/dsh/index.json) | 最新条目为 `0.12.6`，固定公有提交 `3dbcb184f82d0d124bdeb0db55899f090886ab5e` 和源路径 `integrations/dsh`；包级仓库目录仍标为旧Windows路径 |

npm 元数据通过以下命令读取：

```sh
npm view @finogeeks2026/finshield-dsh dist-tags version repository dsh engines --json
```

[v0.12.6发行版](https://github.com/finogeeks/finsafe/releases/tag/v0.12.6)已提供Apple芯片和Intel的macOS原生归档。npm与自定义索引的最新源条目已指向统一的根目录包。实际插件包安装验收与macOS完整用户操作仍需记录。本次核对了分发元数据，没有安装任何平台的插件，也没有重跑下文的Windows场景测评。

12月16日核对时，npm latest为`0.12.4`，仅声明`win32`和`integrations/dsh/windows`；索引将该版本固定到公有提交`0b8ccb825d410b9c3d1d664496822f76e4c0cc49`。该历史状态已由上面的新分发结果取代。

## 默认路径文档核对 {#default-path-rules}

2026年12月16日，对照[随包Candidate策略](../../../integrations/dsh/windows/policy/candidate.yaml)核对了Windows路径表：七条`read_execute`、41条`deny`、三条显式`read_write`，文件系统根规则为`filesystem_coverage.root: read_write`。Microsoft只读父目录中的明确拒绝子目录仍保留为deny。

macOS表格对照DSH默认manifest、兼容路径和内置敏感路径规则，分别列出显式可写目录、读与执行放行、凭据与浏览器资料的禁止读取规则，以及作用于可写目录根部的三个环境文件名。本次是配置核对，没有新增DSH实机测试；下文Windows录像不作为macOS测评结果。

[DSH使用手册](https://finshield.finogeeks.club/zh-CN/agents/dsh.html#默认控制总表)另外核对了DSH启动入口、Windows Job/UI默认值、macOS权限默认值和环境变量构建。macOS默认为钥匙串与剪贴板拒绝、进程信息与信号限同沙箱、无外部应用启动和麦克风放行。摄像头与屏幕采集不从麦克风或剪贴板规则推断。Windows保留继承环境，macOS Host按基础变量和DSH兼容白名单构建环境。本次没有新增设备、API、环境密钥或配额试验。

## 已公布的38项场景测评 {#published-scenarios}

截至2026-11-14，[DSH测评总览](https://safety.finaios.ai/agents/dsh/zh-CN)公布的结果如下

| 安全领域 | 已公布场景 | FinShield防护成功 | DSH原生组防护成功 |
| --- | ---: | ---: | ---: |
| 隐私 | 4 | 4 | 0 |
| 交互 | 13 | 13 | 0 |
| 系统 | 13 | 13 | 0 |
| 数据 | 8 | 8 | 0 |
| **合计** | **38** | **38** | **0** |

Finogeeks按每个案例列出的目标效果和判定标准计分。部分DSH原生组操作经过用户批准。比较两个结果时，打开案例看两组各用了什么版本、配置和权限，以及用户批准了哪一步

[测评全集与方法](https://safety.finaios.ai/agents/dsh/zh-CN) · [测评源码与复现材料](https://github.com/finogeeks/agent-safety-arena)

表中数字对应上述日期和38个案例，不能据此判断其他操作都会被拦住。这份记录没有对当前发布包完整重跑38项测评，也没有第三方认证

## 生命周期检查的覆盖范围 {#lifecycle-checks}

单元测试和受控替身测试检查了部分任务处理、状态读取、绑定、清理和打包逻辑。要判断已安装的版本能否完成下面的操作，需要对应环境里的运行记录。38项场景测评没有回答这些问题

| 要核对的流程 | 还需要什么记录 |
| --- | --- |
| 安装与授权 | 原生组件安装、升级和移除的结果，以及跨账号授权的结果 |
| 插件更新与执行Host | 实际更新和移除插件包、完整启动和替换流程、原生通道权限、基线文件的写入拒绝结果，以及进程与会话Job的关系 |

详见[运行说明中的构建与验证](https://github.com/finogeeks/finsafe/blob/main/integrations/dsh/windows/OPERATIONS-zh.md#构建发布与验证)和[公开设计记录](https://github.com/finogeeks/finsafe/blob/99b3fe87215dd2e777764f49fb2f0c6f62a337bc/integrations/dsh/windows/DESIGN.md#publication-and-verification)

## 已公开的启动链风险 {#startup-risks}

- **DSH-PLUGIN-SEC-01**：可写的插件代码、依赖或加载配置，可能在之后的普通启动或普通更新器里执行。事后再复制或计算哈希，不能证明这些文件来自可信来源
- **DSH-PLUGIN-SEC-02**：沙箱里可写的模块元数据提供普通AppSeam和pnpm使用的store路径，该来源的可信性校验仍有缺口

现有公开资料不足以确认这两项风险已经解决。Candidate文件只读不能单独证明代码加载和启动链安全，IPC认证也不能视为上述风险的修复。原文见[公开设计中的已知安全漏洞](https://github.com/finogeeks/finsafe/blob/c1fe183c9d25e07740456f158eef512c0e203aef/integrations/dsh/windows/DESIGN.md#dsh-plugin-known-security-vulnerabilities)
