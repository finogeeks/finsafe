---
pageType: record
---

# DSH集成记录

[English](../../en/reference/dsh-integration-records.md)

这里汇集Windows版DSH集成已经公开的场景测评，以及安装、更新和启动流程仍需补齐的验收记录。日常操作见[DSH桌面版](../agents/dsh.md)，组件和启动流程见[DSH Desktop](../architecture/dsh.md)

## 已公布的38项场景测评 {#published-scenarios}

截至2026-11-14，[DSH测评总览](https://safety.finaios.ai/agents/dsh/zh-CN)公布的结果如下

| 安全领域 | 已公布场景 | FinShield防护成功 | DSH原生组防护成功 |
| --- | ---: | ---: | ---: |
| 隐私 | 4 | 4 | 0 |
| 交互 | 13 | 13 | 0 |
| 系统 | 13 | 13 | 0 |
| 数据 | 8 | 8 | 0 |
| **合计** | **38** | **38** | **0** |

防护成功按各案例的目标效果和判定标准计算。测评由Finogeeks发布，部分原生组操作经过用户批准。两组的配置、版本和权限差异写在各案例里。这些是已公开的测试结果，不是对当前发布包重跑的整套测评，也不是第三方认证。它们没有覆盖你可能做的每一次操作

[测评全集与方法](https://safety.finaios.ai/agents/dsh/zh-CN) · [测评源码与复现材料](https://github.com/finogeeks/agent-safety-arena)

这些数字保留原教程的统计日期。每项结果的版本、配置、用户批准和判定条件，以链接的案例记录为准

## 生命周期检查的覆盖范围 {#lifecycle-checks}

公开的38项场景测评替代不了下列生命周期检查

公开记录将两类检查分开：

| 已有检查 | 仍需实际环境记录的范围 |
| --- | --- |
| 单元检查和受控替身检查覆盖部分任务、状态、绑定、清理和打包逻辑 | 原生安装、升级、移除和跨账号授权 |
| 公开DSH场景测评描述各案例的目标效果和判定结果 | 实际包更新和移除、完整启动与替换、原生通道权限、基线文件写入拒绝和会话Job关系 |

来源：[公开运行说明的构建与验证](https://github.com/finogeeks/finsafe/blob/main/integrations/dsh/windows/OPERATIONS-zh.md#构建发布与验证)、[公开设计记录](https://github.com/finogeeks/finsafe/blob/99b3fe87215dd2e777764f49fb2f0c6f62a337bc/integrations/dsh/windows/DESIGN.md#publication-and-verification)

## 已公开的启动链风险 {#startup-risks}

- **DSH-PLUGIN-SEC-01**：可写的插件代码、依赖或加载配置，可能在之后的普通启动或普通更新器里执行。事后再复制或计算哈希，不能证明这些文件来自可信来源
- **DSH-PLUGIN-SEC-02**：沙箱里可写的模块元数据提供普通AppSeam和pnpm使用的store路径，该来源的可信性校验仍有缺口

现有公开资料不足以确认这两项风险已经解决。Candidate文件只读不能单独证明代码加载和启动链安全，IPC认证也不能视为上述风险的修复。原文见[公开设计中的已知安全漏洞](https://github.com/finogeeks/finsafe/blob/c1fe183c9d25e07740456f158eef512c0e203aef/integrations/dsh/windows/DESIGN.md#dsh-plugin-known-security-vulnerabilities)
