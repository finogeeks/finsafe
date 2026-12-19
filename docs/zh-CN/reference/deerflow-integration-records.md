---
pageType: record
---

# DeerFlow 接入记录

[English](../../en/reference/deerflow-integration-records.md)

## 源码与构建

首个 `finshield-deerflow` 源码版本为 `0.1.0a1`，使用 Python 3.12 或更高版本，
面向 DeerFlow 2.3 开发版 API。核对过的官方 DeerFlow 基线为
`324c90a578429c51a684521891d6a7b2ddd2f7f0`。

发布 FinShield 稳定版时，发布脚本会把 Windows、macOS 和 Linux 的 worker、
测试和构建文件同步到[公开仓库的包目录](https://github.com/finogeeks/finsafe/tree/main/integrations/deerflow)。
同步后，公开仓库的构建流程可生成 wheel 和源码包。依赖项见包目录中的 `pyproject.toml`。

## 发布验收

PyPI 发布及公开包安装验收尚未完成。Python 包有独立的版本号。
原生 FinShield 需单独安装并完成授权。

[接入说明](https://finshield.finogeeks.club/zh-CN/agents/deerflow.html)
