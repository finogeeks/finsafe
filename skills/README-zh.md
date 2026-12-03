# FinSAFE 技能（供 AI Agent）

> 文中旧版操作参考链接已固定到清理前的历史版本，采用前请核对实际安装版本。

**English:** [README.md](./README.md)

本目录下的运维技能为**自包含**：运维人员只需 [GitHub Releases](https://github.com/finogeeks/finsafe/releases) 中的对应二进制与本技能文件，**无需**本地克隆文档仓库。

## 仓库写作与问题报告

打开本仓库，先阅读 [AGENTS.md](../AGENTS.md)，再选择对应技能。
写作技能依赖本仓库的正式文档和网站维护指南。
贡献与发布范围见[贡献指南](../CONTRIBUTING-zh.md)。

| 技能 | 适用场景 |
| --- | --- |
| [finsafe-write-docs](finsafe-write-docs/SKILL.md) | 为公开操作指南、能力说明和技术文章拟提纲、写作、编辑或翻译 |
| [finsafe-report-bug](finsafe-report-bug/SKILL.md) | 收集证据、检查重复、提交英文 bug 报告并验证修复 |

写作技能附带三类可调整的模板：
[操作指南](finsafe-write-docs/templates/task-guide.md)、
[能力说明](finsafe-write-docs/templates/capability-explanation.md)、
[技术文章](finsafe-write-docs/templates/technical-article.md)。
技能与模板用英文维护，产出的公开文档按要求保持中英文一致。

## 脱离仓库使用运维技能

以下运维技能也可以脱离本仓库单独使用。

1. 将技能文件交给 Agent（例如 `finsafe-bundlectl/SKILL-zh.md`）。
2. 确保 `finsafe-bundlectl` 在 `PATH` 上，并按技能设置环境变量。
3. 技能内已含安装、命令、故障排查与最小策略 YAML 示例。

## Agent 沙箱（Hermes、OpenCode、agy 等）

**从这里开始：** [docs/agent-sandbox-guide-zh.md](https://github.com/finogeeks/finsafe/blob/bada9f48043eb09878c529d824190e5d7aa84d1f/docs/agent-sandbox-guide-zh.md) · [English](https://github.com/finogeeks/finsafe/blob/bada9f48043eb09878c529d824190e5d7aa84d1f/docs/agent-sandbox-guide.md) — 含 Agent 专用 **`learn` / `explain`** 流程。

| 技能 | 文件 | 适用场景 |
|------|------|----------|
| **finsafe-agent-sandbox-run** | [SKILL-zh.md](./finsafe-agent-sandbox-run/SKILL-zh.md) · [English](./finsafe-agent-sandbox-run/SKILL.md) | 运行 Agent；用 **`learn`**、**`explain`**、`--audit`、trace 迭代策略 |
| **finsafe-agent-sandbox-verify** | [SKILL.md](./finsafe-agent-sandbox-verify/SKILL.md) | Agent 能跑后：证明隔离 |
| **finsafe-trace-denials** | [SKILL.md](./finsafe-trace-denials/SKILL.md) | macOS：**`learn`** 报 0 拒绝但 stderr 仍拒绝时 |

## 企业舰队

| 技能 | 文件 | 适用场景 |
|------|------|----------|
| **finsafe-enterprise-setup** | [SKILL-zh.md](./finsafe-enterprise-setup/SKILL-zh.md) · [English](./finsafe-enterprise-setup/SKILL.md) | 托管舰队端到端 |
| **finsafe-bundlectl** | [SKILL-zh.md](./finsafe-bundlectl/SKILL-zh.md) · [English](./finsafe-bundlectl/SKILL.md) | bundle 发布 + MDM 哨兵 |

## 可选延伸阅读（仅完整 URL）

运维技能正文不依赖仓库内相对路径。需要更多背景时：

- https://github.com/finogeeks/finsafe/releases
- https://github.com/finogeeks/finsafe/tree/main/docs
