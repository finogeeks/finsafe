---
pageType: task
---

# 先看效果

[English](../../en/getting-started/demos.md) · [安装FinShield](install.md)

三个演示，装好就能跑，不需要Agent、模型账号和API Key

| 演示 | 系统 | 照常 | 拦下 |
| --- | --- | --- | --- |
| [读文件](#macos-和-linux对比文件访问) | macOS、Linux | 项目简报读得到 | 薪酬数据读不到 |
| [删文件](#缓存照常清理受保护的数据删不掉) | Windows | 临时目录里的文件删掉了 | 只读目录里的文件还在 |
| [发敏感内容](#敏感信息发送前先过-inspector) | Windows | 普通消息送到了 | 带身份证号的消息没送出去 |

<a id="macos-和-linux对比文件访问"></a>

## 读文件：项目简报读得到，薪酬数据读不到

适用于macOS和Linux

1. 解压[发布包](https://github.com/finogeeks/finsafe/releases/latest)，在解压目录运行：

   ```sh
   ./finsafe --visual
   ```

2. 浏览器打开对照页后，选“**文件保险箱**”
3. 选“**项目简报**”，点“**开始对比**”：关沙箱、开沙箱都读得到
4. 选“**薪酬数据**”，点“**开始对比**”：关沙箱读得到，开沙箱后显示：

   ```text
   head: vault/HR-Salaries-2026.csv: Operation not permitted
   ```

5. 在终端按**Ctrl+C**结束

页面上的两份文件都是合成样例，放在本机临时目录里

- 浏览器没有自动打开：手动打开终端里打印的地址
- Linux上跑不起来：先运行`./finsafe doctor`，按提示补齐主机条件
- 想换成自己的目录：见[任务权限与文件访问](../protection/file-access.md)

<a id="缓存照常清理受保护的数据删不掉"></a>

## 删文件：临时文件删掉了，只读目录里的删不掉

适用于Windows，使用默认配置：`%TEMP%`可写，`%LOCALAPPDATA%\FinSAFE`只读

1. 在PowerShell里建一个临时文件，让沙箱里的程序去删：

   ```powershell
   $name = 'finsafe-demo-' + [guid]::NewGuid().ToString('N') + '.txt'
   $cacheFile = Join-Path $env:TEMP $name
   Set-Content -LiteralPath $cacheFile -Value cache
   finsafe run -- cmd /d /c del "$cacheFile"
   Test-Path -LiteralPath $cacheFile   # False：删掉了
   ```

2. 在只读目录里再建一个，同样去删：

   ```powershell
   $keepFile = Join-Path "$env:LOCALAPPDATA\FinSAFE" $name
   Set-Content -LiteralPath $keepFile -Value keep
   finsafe run -- cmd /d /c del "$keepFile"
   Test-Path -LiteralPath $keepFile    # True：还在
   ```

   输出里有一行`Access is denied.`，这是`del`被系统拒绝

3. 清理：

   ```powershell
   Remove-Item -LiteralPath $keepFile
   ```

- 找不到`finsafe`命令：换成`& "$env:ProgramFiles\FinSAFE\finsafe.exe"`
- 第1步的文件没删掉，或者`finsafe run`报错：这是启动问题，不是拦截，见[安装排错](install.md#troubleshoot)
- 用插件接入的Agent目录规则不同：见[插件默认防护](../protection/defaults.md)

<a id="敏感信息发送前先过-inspector"></a>

## 发敏感内容：普通消息送到了，带身份证号的没送出去

适用于Windows，v0.11.85及以后的版本

1. 在PowerShell里运行，浏览器会打开演示页：

   ```powershell
   finsafe demo inspector
   ```

2. 处理方式保持“**阻止**”，发送“**普通消息**”：接收端收到了
3. 发送“**含身份证号**”：页面显示命中`cn.resident_id`，接收端没有收到
4. 把处理方式换成“**告警**”或“**询问**”，再发一次含身份证号的消息：

   | 处理方式 | 结果 |
   | --- | --- |
   | 告警 | 有提示，消息照样送到 |
   | 询问 | 弹出确认窗口，点允许才发送 |
   | 阻止 | 消息没送出去 |

5. 在终端按**Ctrl+C**结束

演示里的身份证号是合成样例，接收端是本机的模拟模型，演示不改动已安装的设置

给自己的Agent开启内容检查，见[网络访问与PII](../protection/network-pii.md)，原理见[Inspector](../architecture/inspector.md)

## 换成自己的Agent

演示用的是样例文件和模拟模型，下一步在自己的Agent上试：

1. 选好[任务权限](../protection/file-access.md#task-permissions)
2. 按[平台与Agent启动表](../agents/README.md#选择平台和启动方式)启动Agent
3. 做一遍[防护自检](../protection/verify.md#agent-route-check)

各系统实际测过的范围：[Windows](../reference/windows-verification-2026-12-03.md)、[macOS](../reference/macos-verification-2026-12-03.md)、[Linux](../reference/linux-verification-2026-12-03.md)
