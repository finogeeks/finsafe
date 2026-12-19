# DeerFlow 接入 FinShield

Python 3.12 或更高版本 · DeerFlow 2.3 开发版 API · 源码预览

[English](https://github.com/finogeeks/finsafe/blob/main/integrations/deerflow/README.md)

`finshield-deerflow` 是 DeerFlow 的外部沙箱提供程序。它通过已安装的
FinShield，在 Windows、macOS 和 Linux 上执行命令与文件操作，无需修改
DeerFlow 源码。

## 保护哪些操作

在 DeerFlow 中选择 `finshield_deerflow.provider:FinShieldSandboxProvider`。
提供程序把每次命令或文件操作交给原生 worker：Windows 使用 AppContainer，
macOS 使用 Seatbelt，Linux 使用 bubblewrap。DeerFlow 客户端和模型连接在这些
worker 之外运行。

工作区、上传文件和产物沿用 DeerFlow 的目录。访问范围由原生策略决定，网络
也遵循该策略；默认的 `network: host` 使用宿主机网络。

## 包与配置

此目录提供首个 alpha 版本的源码，PyPI 发布尚未完成。
[公开库构建流程](https://github.com/finogeeks/finsafe/blob/main/.github/workflows/publish-finshield-deerflow.yml)从此仓库
生成 wheel 和源码包。Python 包与原生 FinShield 分别管理版本。

先正常安装 DeerFlow 和 FinShield。选用的受保护 Python 环境中须有 DeerFlow
harness 和本包。下面的路径需换成实际安装路径：

```yaml
sandbox:
  use: finshield_deerflow.provider:FinShieldSandboxProvider
  executable: /absolute/path/to/finsafe
  effective: /absolute/path/to/existing-policy.yaml
  python: /absolute/path/to/protected-venv/bin/python
  shell: /bin/bash
```

Windows 使用已安装的 `finsafe.exe`、准备好的 Effective YAML、受保护环境的
`Scripts/python.exe`，以及 PowerShell 或 cmd.exe。提供程序沿用已有授权，不负责
安装 FinShield 或准备权限。

> **限制**
>
> - 当前为源码预览，包发布后再选择对应的公开版本。
> - 先正常安装 DeerFlow，其开发版 harness 是单独的依赖。
>
> API 基线与发布状态见[接入记录](https://finshield.finogeeks.club/zh-CN/reference/deerflow-integration-records.html)。

适配器采用 [MIT 许可证](https://github.com/finogeeks/finsafe/blob/main/integrations/deerflow/LICENSE)，来源与署名见 [NOTICE](https://github.com/finogeeks/finsafe/blob/main/integrations/deerflow/NOTICE)。
原生 FinShield 单独安装和授权。
