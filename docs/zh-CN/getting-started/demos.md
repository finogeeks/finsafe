# 验证文件权限与内容检查

[English](../../en/getting-started/demos.md) · [安装 FinShield](install.md)

这组示例分别检查文件操作和模型请求：文件权限决定进程能读取或删除哪些文件，信息检查器根据内容策略处理待发送的敏感文本。先完成安装与主机准备，再选择对应平台。

## macOS 和 Linux：对比文件访问

解压对应平台的 [CLI 发布包](https://github.com/finogeeks/finsafe/releases/latest)，保留随附程序。先按[平台安装说明](install.md)完成主机准备；Linux 可在解压目录用 `./finsafe doctor` 检查所需的主机能力。环境准备失败与文件操作被拒绝是不同结果。

在解压目录打开本机对照页：

```sh
./finsafe --visual
```

如果浏览器没有打开，手动打开终端打印的本机地址。无需 Agent、模型账号、API Key 或策略 YAML。

1. 选择“**文件保险箱**”，保留初始文件规则。
2. 选择“**项目简报**”，点击“**开始对比**”。关闭和开启沙箱时，项目示例文件都可读取。
3. 选择“**薪酬数据**”，点击“**开始对比**”。关闭沙箱时可以读取合成薪酬文件；开启后，文件规则阻止访问。

页面显示两次运行的实际命令、输出和结果，并在本机临时演示目录创建合成测试文件。这个案例展示文件访问规则；薪酬样例根据路径规则被阻止，不是由 PII 内容检测器判定。下面的 Windows `finsafe demo inspector` 是另一个入口。

在终端按 **Ctrl+C** 停止对照服务。如果受保护运行无法启动，应先解决报告的主机或环境问题，不能将启动失败视为成功拦截。公开 v0.11.85 的 macOS、Linux 压缩包复用了 v0.11.48 CLI，压缩包版本名不代表包含 Windows 新增的信息检查器演示。

## Windows：开始之前

在已安装 FinShield 的 Windows 上打开 PowerShell。文件案例使用默认目录权限，请先完成安装时的权限准备。Inspector 演示需要包含 `finsafe demo inspector` 的 Windows 版本，该入口从 **v0.11.85** 引入。先确认当前命令：

```powershell
finsafe version
finsafe help
```

如果 `finsafe` 尚未加入 `PATH`，默认独立安装可将它替换为 `& "$env:ProgramFiles\FinSAFE\finsafe.exe"`。如果帮助中没有演示入口，请使用包含该功能的 Windows 版本，见[发行说明与下载](https://github.com/finogeeks/finsafe/releases)。下面两个案例面向 Windows。

<a id="缓存照常清理受保护的数据删不掉"></a>

## 文件权限：验证只读目录的删除限制

先在临时目录创建测试文件，再通过沙箱执行删除。默认配置允许写入这个目录：

```powershell
Set-Content "$env:TEMP\finsafe-demo-cache.txt" cache
finsafe run -- cmd /c del "$env:TEMP\finsafe-demo-cache.txt"
# 删除成功。
```

再把测试文件放到 FinShield 自身的数据目录。默认配置让沙箱进程只能读取这个目录：

```powershell
Set-Content "$env:LOCALAPPDATA\FinSAFE\finsafe-demo-keep.txt" keep
finsafe run -- cmd /c del "$env:LOCALAPPDATA\FinSAFE\finsafe-demo-keep.txt"
# 拒绝访问，文件仍在。
```

测试文件在沙箱外的 PowerShell 中创建，`finsafe run` 在沙箱中执行删除。同一用户创建的两个文件得到不同结果，是因为沙箱中的目录权限不同。这里只操作指定测试文件，不需要额外 YAML 或新的目录授权。

演示结束后，在普通 PowerShell 中清理留下的测试文件：

```powershell
Remove-Item "$env:LOCALAPPDATA\FinSAFE\finsafe-demo-keep.txt"
```

这个案例展示默认目录边界。其他允许写入的目录仍可能被修改或删除，详见[插件默认防护](../protection/defaults.md)。

<a id="敏感信息发送前先过-inspector"></a>

## 内容检查：阻止敏感文本发往模型

启动信息检查器＋PII 本机演示，检查请求是否真正到达接收端：

```powershell
finsafe demo inspector
```

命令会自动打开浏览器，并在终端打印本机地址。如果浏览器没有打开，手动打开这个地址即可。演示期间保留终端。

无需 Agent、模型账号、API Key 或 YAML。演示复用已有 Inspector 内容检查链路和内置检测器，由本机模拟模型接收请求；不会请求 UAC、安装证书或修改已安装的保护设置。

### 发送两条消息

1. 保持“**阻止**”，发送“**普通消息**”预设：`Hello, FinShield.`。消息经过检查，本机接收端正常收到。
2. 选择“**含身份证号**”预设并发送。合成测试样例包含 `11010519491231002X`。Inspector 显示命中 `cn.resident_id`，请求被阻止，本机接收端未收到请求。

页面展示准备发送的内容、实际检查结果和本机接收情况。展开请求详情，可以对比自动生成的 Chat Completions JSON 和接收端实际收到的请求，不用自己组织聊天记录。

### 再试试“告警”和“询问”

用同一条身份证号预设切换处理方式：

| 处理方式 | 看到的结果 |
| --- | --- |
| **告警** | 显示敏感信息命中，原始请求仍送到本机接收端。 |
| **询问** | 弹出现有 Windows 发送确认窗口；允许一次后发送，取消、关闭窗口或超时不发送。 |
| **阻止** | 拦截含敏感信息的请求，本机接收端未收到请求。 |

页面可以直接切换简体中文和英文，无需重新发送。原生确认窗口沿用产品已有的语言设置。

在终端按 **Ctrl+C** 结束演示。

### 这个案例展示了什么

演示使用真实的请求内容检查和接收端观察结果，展示检测、告警、询问与阻止。它不演示脱敏、HTTPS 解密或真实 Agent 的流量接入；演示页的处理方式也不会为其他应用开启 PII。

进一步了解[网络访问与 PII](../protection/network-pii.md)，或阅读 [Inspector 怎样处理请求](../architecture/inspector.md)。DSH 和 OpenCode 插件默认使用主机网络；真实 Agent 的内容检查需要相应的接入路径和配置。
