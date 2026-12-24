---
pageType: reference
---

# Agent 沙箱命令：FinShield CLI 与配置参考

<a id="cli与配置参考"></a>

[English](../../en/reference/cli-configuration.md)

Agent沙箱命令要匹配FinShield的版本和安装实例。这里列出Windows个人版的配置与准备命令、已公开的Job/UI启动选项及PII配置入口。修改规则的步骤见[在Windows独立安装上改一条规则](../protection/configuration-windows.md)。配置保存后怎样生效，见[修改设置并生效](../protection/configuration.md)。

Linux和macOS的策略与运行要求见[平台条件](../overview/linux-macos.md)和[安装FinShield](../getting-started/install.md)。各Agent的接入见[兼容范围](../agents/compatibility.md)

## 配置命令和启动参数 {#确认命令版本与配置目标}

先用下面的命令确认版本，再从顶层`help`查找参数。各入口支持哪些操作，见[修改设置并生效](../protection/configuration.md#当前哪些入口已经公开)。帮助里列出了参数以后，还要按对应步骤页检查这个入口的支持条件和实际结果

在0.11.84上，`config --help`、`prepare --help`和`self-confine --help`返回参数错误。`run --help`返回`unknown flag: --help`。这些错误发生在解析帮助参数时，不是执行沙箱操作得到的结果

在顶层`help`的`CONFIG OPTIONS`、`PREPARE`和`RUN OPTIONS`中查找参数。其他版本以各自的帮助为准

多套安装、插件或配置同时存在时，使用真实EXE的完整路径，避免PATH选到另一版。`--yaml-path`要指向这一套安装已经准备好的`effective.yaml`，不能只按文件名来选

示例路径见[Windows CLI接入示例](../development/integration-cli-example.md#准备并启动)。DSH、OpenCode和独立个人版里同名的文件，不是同一套安装

```powershell
$finshieldExe = Join-Path $env:ProgramFiles 'FinSAFE\finsafe.exe'
& $finshieldExe --version
& $finshieldExe help
```

启动参数、配置字段和程序自己的参数，不放在同一个位置。`--yaml-path`选择这一次用的有效配置。文件规则写在配置里

`--`后面的参数交给被启动的程序。`--stdio inherit`和`--stdio capture`不改文件权限，也不改网络权限

| 命令或参数 | 作用 | 平台 | 步骤在哪里 |
| --- | --- | --- | --- |
| `config materialize --candidate <path> --output <path> --on-conflict replace` | 生成Effective，替换该输出文件，不授予Windows权限 | Windows | 先备份，见[在Windows独立安装上改一条规则](../protection/configuration-windows.md#edit-windows-candidate) |
| `prepare plan --yaml-path <path> --json` | 查看权限计划。授权前核对目标和变更 | Windows | [完成准备](../protection/configuration-windows.md#prepare-windows-configuration) |
| `prepare apply --yaml-path <path> --json` | 执行准备计划，并修改权限 | Windows | 同账号、管理员权限和通用AppContainer ACL，见[完成准备](../protection/configuration-windows.md#prepare-windows-configuration) |
| `self-confine --yaml-path <path>` | 明确选择这次Windows执行使用的有效配置，不依赖安装的默认目标。文件存在不代表已经授权，用`prepare check`查询准备状态 | Windows | [Windows CLI接入示例](../development/integration-cli-example.md#准备并启动) |
| `prepare check --yaml-path <path> --json` | 查询准备结果，不修改权限。退出码0不等于准备结果匹配。读JSON：`result`为`same`才匹配；为`incomplete`时，查看`differences`和原始错误 | Windows | 其余取值见[完成准备](../protection/configuration-windows.md#prepare-windows-configuration)。之后还要在受保护进程中按[检查防护是否生效](../protection/verify.md)测试实际权限 |
| `--stdio inherit` | 写在`run`或`self-confine`后面，继承输入和输出。交互式Agent示例要写上它 | Windows | [Windows CLI接入示例](../development/integration-cli-example.md#准备并启动) |
| `--stdio capture` | 写在`run`或`self-confine`后面，捕获标准输入输出，不继承终端。已安装的Windows 0.11.84里，非交互`run --json`示例用它采集JSON执行记录。不要加到交互式Agent会话 | Windows | [在Windows采集运行记录](../protection/records-collect-windows.md) |
| `--integration-id <id>` | 写在执行子命令后面，标记运行记录从哪来。它不选择权限、桌面默认值或Agent适配，改标签不会多出保护 | Windows | [Windows CLI接入示例](../development/integration-cli-example.md#准备并启动) |
| `--` | 后面写要启动的程序及其参数，不要把程序自己的参数写进FinSAFE参数区 | Windows | [Windows CLI接入示例](../development/integration-cli-example.md#准备并启动) |
| `--windows-ui-*`、`--windows-desktop` | 受支持的Windows执行入口上的启动选项，不是Candidate里的同名字段 | Windows | [UI权限](../protection/windows-security.md#cli-如何表达-ui-权限) |

启动模板和可恢复的文件测试，见[Windows CLI接入示例](../development/integration-cli-example.md#准备并启动)。Codex和Claude的程序参数，按[接入你的Agent](../agents/README.md)来写

## 桌面与Job UI参数

剪贴板、UI对象隔离、桌面控制、系统设置、IME、注入和初始桌面的取值，见[UI权限](../protection/windows-security.md#cli-如何表达-ui-权限)

`--windows-ui-clipboard read`移除剪贴板读取限制，写入仍受限；它没有“仅在用户点击时才能读取”的条件。`--windows-ui-isolation desktop`控制UI隔离，`--windows-desktop inherit`选择初始桌面，两者是不同设置

允许一组操作只改变对应的限制，AppContainer和其他对象权限仍然有效

改之前记下默认值，再按[检查防护是否生效](../protection/verify.md)试一次允许的操作和一次拒绝的操作。插件设置页见[接入你的Agent](../agents/README.md)

## YAML字段和启动参数

下表列出字段在哪一页，以及它和这一次启动的关系

| 你要查的 | 字段在哪里 | 和这一次启动的关系 |
| --- | --- | --- |
| 文件覆盖范围和路径权限 | [文件权限字段](../protection/configuration-fields.md#文件权限字段) | 这一次用你选中的有效配置，启动命令不新建文件授权 |
| 网络模式和目标 | [网络与PII字段](../protection/configuration-fields.md#网络与pii字段) | 实际模式决定流量路径。启动成功不代表代理或内容检查已经开启，要按[网络、外发数据与PII](../protection/network-pii.md#request-checks)用一次实际请求核对 |
| PII、改写和留存 | [网络、外发数据与PII](../protection/network-pii.md) | 单独测试PII插件只能看到检测器的输出。要确认Agent请求受检，按[敏感文本（PII）](../protection/pii.md#怎样确认没有外发原文)核对实际请求和接收端收到的正文 |
| 资源 | [资源字段](../protection/configuration-fields.md#资源字段) | 核对这个平台是否执行该资源限制，以及实际生效的值。`max`不设有限配额，见[默认值与不设上限](../protection/resource-limits.md#默认值与不设上限) |
| UI和初始桌面 | [UI权限](../protection/windows-security.md#cli-如何表达-ui-权限) | 这是启动输入，不要写成YAML字段 |

没有“CLI总是覆盖YAML”这条通用规则。先确认两边改的是同一项、同一个入口、同一份配置，再按这项的公开约定处理

## 保存配置后怎样生效

按[生效流程](../protection/configuration.md#选择生效流程)核对保存的输入、生成或选中的配置、已经准备的权限，以及正在运行的进程

PII的生成、授权和Inspector刷新见[保存之后怎样生效](../protection/configuration-fields.md#保存之后怎样生效)。那几步不适用于每一个CLI或插件

不要手改生成的`effective.yaml`，见[在Windows独立安装上改一条规则](../protection/configuration-windows.md)。不要用示例里较宽的端点范围覆盖已经更窄的配置，见[网络与PII字段](../protection/configuration-fields.md#网络与pii字段)

## 改完记什么、看什么

记下产品版本、平台版本、真实EXE、所选配置、改了哪一项、改前的值、改后的值、授权或激活结果、测试输入、原始结果和最终状态。输入输出、文件、桌面和网络分开看，做法见[检查防护是否生效](../protection/verify.md)

正式评测要保留的项目见[评测与证据规范](../protection/evaluation.md)

> **限制**
>
> - 文档标成测试版的入口，要使用写明的版本。旧文档或源码中的字段可能不适用于当前版本。遇到未记载的参数、找不到这套安装使用的配置路径或版本冲突，带上`help`输出、实际版本和脱敏错误[获取帮助](../getting-started/troubleshoot.md#获取帮助)
> - 旧wrapper YAML、Windows Candidate、Effective和旧JSON用途不同。文件名相同也不能互换，使用前先核对所属安装和配置格式
>
> 已有版本的测试结果见[防护验证与性能证据索引](verification.md)
