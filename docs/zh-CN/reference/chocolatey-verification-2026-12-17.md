---
pageType: record
---

# AI 沙箱安装：Chocolatey 安装与卸载验证

<a id="chocolatey-安装验证"></a>

FinShield 0.12.3，Windows x64；记录日期：2026 年 12 月 17 日。

[English](../../en/reference/chocolatey-verification-2026-12-17.md)

这次 AI 沙箱安装验证在干净、一次性的 GitHub 托管 Windows runner 上，从 Chocolatey 社区源安装已审批的 `finshield` 包并成功卸载。本次补齐 [#217](https://github.com/finogeeks/finsafe/issues/217) 要求的审批后验证。本次未测试保护激活、桌面准备或重启行为。

## 审批与先前证据

公开包 API 返回 `IsApproved=true`、`PackageStatus=Approved`、`PackageTestResultStatus=Passing`、`PackageValidationResultStatus=Passing`。`PackageApprovedDate` 为 `2026-12-15T12:41:19.96`。

- [包页面](https://community.chocolatey.org/packages/finshield/0.12.3)。
- [发布流程](https://github.com/finogeeks/finsafe/actions/runs/49492170279)：本地包安装、从 0.12.2 升级、卸载及投稿均通过。
- [Chocolatey 验证器日志](https://gist.github.com/choco-bot/4632cd7d8d7155ca9fb59a789eac0674)：审批前在 Windows Server 2019 上通过社区源安装与卸载。

## 审批后实测

[验收流程](https://github.com/finogeeks/finsafe/actions/runs/50012395289)，任务 `Chocolatey community`，产物 `chocolatey-community`：

| 字段 | 实测值 |
| --- | --- |
| 实测源码提交 | `3841896f3c0bb2e45b9fe02579b190d6eac13619` |
| 主机 | `windows-2025`，Windows 构建 `10.0.26100.0`，x64 |
| Chocolatey | `2.7.5` |
| 审批状态检查时间 | `2026-12-17T08:40:30.8745768Z` |
| 包来源 | `https://community.chocolatey.org/api/v2/` |
| 已安装 CLI | `finsafe 0.12.3` |
| Authenticode 签名 | `Valid` |

本次没有构建本地包，实际运行：

```powershell
choco install finshield --source=https://community.chocolatey.org/api/v2/ -y
```

原始输出节选：

```text
Downloading package from source 'https://community.chocolatey.org/api/v2/'
 The install of finshield was successful.
Chocolatey installed 1/1 packages.
```

安装耗时 22.47 秒，退出码 `0`。断言确认：产品卸载注册项只有一条，安装版本符合预期，CLI 签名有效，机器 PATH 中的安装目录只有一项。

runner 执行安装目录下的 `finsafe.exe version`，输出 `finsafe 0.12.3`，随后运行：

```powershell
choco uninstall finshield -y --no-progress --execution-timeout=180 --use-package-exit-codes
```

卸载耗时 10.47 秒，退出码 `0`。检查未发现产品注册项、CLI／服务／卸载程序二进制文件、机器 PATH 项、产品服务或 Chocolatey 包状态残留。JSON 报告最终为 `result=passed`、`remainingInstallations=[]`。

## 范围与复验

本次覆盖启用防护前的静默安装与卸载，没有操作桌面准备流程、启用防护或测试重启行为。CLI 通过注册安装路径执行，同时检查机器 PATH 值；没有新开交互式终端验证。

复验时运行 [Chocolatey package acceptance](https://github.com/finogeeks/finsafe/actions/workflows/chocolatey-acceptance.yml)，设 `community=true`、`publish=false`。此模式核对包定义中的版本与社区源，不会投稿。正常发布仍须先通过本地候选包安装和升级测试。

用户操作见[安装 FinShield](../getting-started/install.md#chocolatey)。
