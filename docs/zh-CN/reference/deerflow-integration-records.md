---
pageType: record
---

# DeerFlow 测试：Windows 与 macOS 接入记录

<a id="deerflow-接入记录"></a>

[English](../../en/reference/deerflow-integration-records.md)

在 FinShield 0.12.9 下，DeerFlow 已在 Windows 和 macOS 完成真实模型本地 CLI 任务，取回产物与保存文件的字节一致。2026年12月20日的运行使用已发布的 PyPI 适配器和官方 DeerFlow 代码。Windows 复用已有个人版准备；Linux 真实模型安装与交互 TUI 仍待验收。

## 已发布的包

[finshield-deerflow 0.12.9](https://pypi.org/project/finshield-deerflow/0.12.9/)
已通过 PyPI Trusted Publishing 发布。版本跟随 FinShield 统一版本。

- [公开源码](https://github.com/finogeeks/finsafe/tree/fb8281227c088b6bdaa91c8b8d1301e89a0b641d/integrations/deerflow)。
- [发布成功的工作流](https://github.com/finogeeks/finsafe/actions/runs/50573504241)。
- PyPI wheel SHA-256：`832d56065614d09062d13ab47196402db563f315fb257dd65776356a91db3213`。
- 需要 Python 3.12+、DeerFlow 2.3 开发版 API。

## 2026-12-20 真实模型本地 CLI 流程

两平台使用未修改的官方 DeerFlow
`b5677bd17128dcce5531a1cc521345af9a27a7e9`、全新 Python 环境、真实 PyPI
适配器 0.12.9 和公开 FinShield 0.12.9。通过官方嵌入式 CLI 调用真实
DeepSeek API，没有使用网页账号或网页服务。

| 平台与入口 | 实际结果 |
| --- | --- |
| Windows x64、Python 3.12.14，`deerflow --json` | 教程中的受保护目录布局用时 52.765 秒，退出码 0。模型编写并执行 Python、读取文件，生成包含 5050 的 Markdown/CSV；官方 client 和原生有界下载取得的两份产物字节一致。 |
| macOS 26.6.1 arm64、Python 3.12.13，`deerflow --json` | 49.635 秒，退出码 0，stderr 为空。营收 5000、成本 2700、利润 2300、求和 5050 均正确；官方 client 取回三个产物，与磁盘字节一致。 |

Windows 原生 attestation 为 `windows_appcontainer`、
`degraded_execution=false`。对源码/配置目录和独立 Python 安装目录中的
自有 canary 文件写入被拒绝，内容未变。源码、Python、venv 和操作配置均位于
个人版策略只读/执行的 FinSAFE 目录，与可写任务数据分开。

macOS 补充原生读取的 attestation 为 Seatbelt `enforce`，无 fallback、
未降级。正常用户策略保留个人版保护规则，源码/Python 只读，任务数据另设可写目录。
策略文件哈希前后均为
`be2cb06d0e8c8cff1cd1c4dbcd18c8587e2879d37b6e7ea56f404397bc097f22`。
重新下载的原生归档与公开 `SHA256SUMS` 一致。

CLI 和任务进程均已退出。模型 key 通过进程环境提供，未写入仓库，采集输出时
进行了脱敏。Mac 的临时密钥接收材料已清理。

## 先前检查和证据范围

先前 Windows 真实模型 CSV 任务用时 58.257 秒，退出码 0，另有本地启动器
求和得到 5050。那次探索安装使用了其他目录布局；公开教程采用上面另行核对的受保护布局。

Windows 从已有准备的个人版 0.12.6 升级，Candidate 和 Effective 哈希未变。
该结果不包含全新系统安装和首次准备。有一次模型文字误称运行在 Linux，
实际原生证据确认平台为 Windows。

先前原生基线为官方 DeerFlow `324c90a578429c51a684521891d6a7b2ddd2f7f0`。
macOS、Linux fixture 检查使用固定模型响应和公开 Actions 适配器产物 0.12.9，
覆盖文件、上传/删除、产物、输出上限与超时。该产物 wheel 与上述真实 PyPI
wheel 分开记录。Linux 的真实模型新用户 CLI 安装流程尚未运行。

## 使用步骤与待验收项

- [本地运行教程](https://finshield.finogeeks.club/zh-CN/agents/deerflow.html)。
- 交互 TUI、Windows 任意 Bash 语法兼容性需另行核对。
- 修订后的公开教程仍待首次真人读者验收。
