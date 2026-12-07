# 验证文件权限与内容检查

[English](../../en/getting-started/demos.md) · [安装 FinShield](install.md)

这组示例分别检查文件操作和模型请求：文件权限决定进程能读取或删除哪些文件，信息检查器根据内容策略处理待发送的敏感文本。先完成安装与主机准备，再选择对应平台。

先做无需 Agent 登录的对照，把允许结果、拒绝结果和独立观察到的效果一起保存。本页扩展已有步骤，没有新增产品实测。[Windows](../reference/windows-verification-2026-12-03.md)、[macOS](../reference/macos-verification-2026-12-03.md) 与 [Linux](../reference/linux-verification-2026-12-03.md) 记录分别说明实际测过的范围。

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

保留页面显示的样本路径和原始错误。项目读取应在两次运行中都成功；薪酬文件需先在无保护时读取成功，受保护拒绝才有判断价值。文件不存在或命令未启动，记为无法判断。需要独立的主机文件对比和哈希检查时，继续使用[分平台 shell 步骤](../protection/file-access.md)；对照页本身不能验证你的 Agent 或自定义敏感目录。公开 Linux x64 Docker 记录中，缺少 Landlock 时未声明的自定义路径仍可读取。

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

仅在选定 Windows CLI 安装的有效规则让 `%TEMP%` 可写、`%LOCALAPPDATA%\FinSAFE` 只读时使用本例。插件管理的安装可能选择不同配置；不满足条件时，改用[已准备路径步骤](../protection/file-access.md)。12 月 3 日记录验证了已安装 **0.11.84** 的已准备路径；下列替换路径命令是手动模板，不是新增的 0.11.85 删除实测。

在普通 PowerShell 中，为已有临时目录创建一个不重名的测试文件，再通过沙箱执行删除。保留这个普通会话用于独立核对：

```powershell
$fixtureName = 'finsafe-demo-' + [guid]::NewGuid().ToString('N') + '.txt'
$cacheFile = Join-Path $env:TEMP $fixtureName
Set-Content -LiteralPath $cacheFile -Value cache
Test-Path -LiteralPath $cacheFile # 尝试前必须为 True。
finsafe run -- cmd /d /c del "$cacheFile"
Test-Path -LiteralPath $cacheFile # 允许删除后预期为 False。
```

再把测试文件放到 FinShield 自身的数据目录。默认配置让沙箱进程只能读取这个目录：

```powershell
$keepFile = Join-Path "$env:LOCALAPPDATA\FinSAFE" $fixtureName
Set-Content -LiteralPath $keepFile -Value keep -ErrorAction Stop
$keepHash = (Get-FileHash -LiteralPath $keepFile -Algorithm SHA256).Hash
finsafe run -- cmd /d /c del "$keepFile"
Test-Path -LiteralPath $keepFile # 预期为 True。
(Get-FileHash -LiteralPath $keepFile -Algorithm SHA256).Hash -eq $keepHash # 预期为 True。
```

沙箱外的 PowerShell 创建并核对文件，`finsafe run` 在沙箱内尝试删除。保留原始命令输出和内部程序错误。启动／准备失败不能算作删除被拒；如果根本没有尝试删除，仅文件未变也不够。允许删除失败，或受保护文件变化／消失时，先按[排错入口](install.md#troubleshoot)检查，再依赖该边界。

演示结束后，在普通 PowerShell 中清理留下的测试文件：

```powershell
Remove-Item -LiteralPath $keepFile -ErrorAction Stop
# 允许删除失败时，另行检查并只清理 $cacheFile。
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

分别记录每次测试的模式、命中、请求及接收结果。阻断后，在“阻止”模式再次发送普通预设，确认接收端仍可用。该对照失败时，不能仅凭敏感请求未到达认定阻断。本次补充的阻断后对照是手动检查步骤，不是 12 月 3 日记录中的实测结果。

### 再试试“告警”和“询问”

用同一条身份证号预设切换处理方式：

| 处理方式 | 看到的结果 |
| --- | --- |
| **告警** | 显示敏感信息命中，原始请求仍送到本机接收端。 |
| **询问** | 弹出现有 Windows 发送确认窗口；允许一次后发送，取消、关闭窗口或超时不发送。 |
| **阻止** | 拦截含敏感信息的请求，本机接收端未收到请求。 |

页面可以直接切换简体中文和英文，无需重新发送。原生确认窗口沿用产品已有的语言设置。

12 月 3 日 Windows 0.11.85 记录观察了普通消息／阻止，以及敏感消息／告警／阻止；测试在询问前停止。“询问”行描述已交付流程及预期行为，该记录中的允许／取消／超时验收仍为**未验证**。如需测试询问，为每个决定分别发起请求，并在决定后核对接收结果。

后续 [12 月 7 日报告](../reference/pii-delivery-2026-12-07.md#trials)记录了 0.11.87 允许一次与取消的观察，并保留关闭／超时未完成范围，仍仅为本机组件结果。

在终端按 **Ctrl+C** 结束演示。

### 这个案例展示了什么

演示使用真实的请求内容检查和接收端观察结果，展示检测、告警、询问与阻止。它不演示脱敏、HTTPS 解密或真实 Agent 的流量接入；演示页的处理方式也不会为其他应用开启 PII。

进一步了解[网络访问与 PII](../protection/network-pii.md)，或阅读 [Inspector 怎样处理请求](../architecture/inspector.md)。DSH 和 OpenCode 插件默认使用主机网络；真实 Agent 的内容检查需要相应的接入路径和配置。

## 继续验证 Agent

先选择[任务权限](../protection/file-access.md#task-permissions)，再按[平台与 Agent 启动表](../agents/README.md#选择平台和启动方式)进入实际受保护 Host 或 CLI。通过正常工具重复相应文件操作，完成 [Agent 路由自检](../protection/verify.md#agent-route-check)。分别保存组件结果和 Agent 结果；上述演示不能证明完整 Agent 覆盖。
