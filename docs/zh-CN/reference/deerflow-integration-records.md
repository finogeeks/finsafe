---
pageType: record
---

# DeerFlow 接入记录

[English](../../en/reference/deerflow-integration-records.md)

## 源码预览

首个 `finshield-deerflow` 源码版本为 `0.1.0a1`，使用 Python 3.12 或更高版本，
面向 DeerFlow 2.3 开发版 API。核对过的官方 DeerFlow 基线为
`324c90a578429c51a684521891d6a7b2ddd2f7f0`。

包中包含 Windows、macOS、Linux worker，并保留已安装包、提供程序及原生验收
探针。发布流程从公开库源码构建 wheel 和源码包。

## 发布验收

PyPI 发布及公开包安装验收尚未完成。公开源码预览不等于已完成 Python 发布版的
安装验证。原生 FinShield 仍需单独安装并完成授权。
依赖以[包元数据](https://github.com/finogeeks/finsafe/blob/main/integrations/deerflow/pyproject.toml)为准，
原生程序和 Python 包分别管理版本。

[接入说明](https://finshield.finogeeks.club/zh-CN/agents/deerflow.html)
