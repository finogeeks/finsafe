---
pageType: task
---

<a id="验证-pii-插件与实际转发内容"></a><a id="从本地代码到-finshield"></a>

# Agent PII 接入：核对实际收到的请求文本

<a id="产品接入"></a>

[English](integration.md)

在Windows x64上检查FinShield的Agent PII接入时，先把干净文本、用户消息和工具结果直连发给本机接收端，再从受保护会话经显式HTTP代理发送相同合成样例，按测试ID比对实收正文。无需模型账号。以下CLI步骤依据[v0.11.84发布](https://github.com/finogeeks/finsafe/releases/tag/v0.11.84)，其他版本先核对其公开接口。

<a id="完成调试演练后"></a>

**1 检查开发宿主输出**

在独立`pii-plugins/`目录按[调试指南](debugging-zh.md)准备Rust与MSVC。[随包样本](../fixtures/resident-id.json)提供两个合成号码和预期预览。运行：

```powershell
cargo test -p finsafe-pii-redactor --lib --locked
cargo run -p finshield-pii-dev -- run --project .\examples\redactor --text "My ID is 11010119900101123X." --timeout-ms 12000
```

开发宿主应输出`example.cn_resident_id`、修改和`My ID is 110XXX123X.`。保留stdout和错误。此处超时只用于开发调用，格式正则不校验日期或校验码。检查EXE和工作台的完整生命周期另需Python 3.11或更新版本。运行：

```powershell
python -m pip install PyYAML
python scripts/verify.py --dry-run
python scripts/verify.py
```

工作台的`/inspect`只接收一个`text`字符串并显示插件IPC结果，不能用作模型请求接收端或产品代理

<a id="准备接收端和直连对照"></a>

**2 做直连对照**

在新的测试目录保存[接收端和发送端两个Python文件](../../docs/zh-CN/development/pii-test-fixtures.md)。在普通终端启动接收端：

```powershell
python .\pii_receiver.py --port 8766 --output .\direct-received
```

保持接收端运行。在同目录打开第二个普通终端。端口被占用时换空闲端口，并在所有命令中使用打印的URL：

```powershell
python .\pii_send.py --target http://127.0.0.1:8766/v1/chat/completions --case plain --direct --output .\direct-sent
python .\pii_send.py --target http://127.0.0.1:8766/v1/chat/completions --case user --direct --output .\direct-sent
python .\pii_send.py --target http://127.0.0.1:8766/v1/chat/completions --case tool --direct --output .\direct-sent
```

应有三个HTTP 200及三对接收端`.json`和`.body`。按`X-PII-Test-Id`对应客户端结果，比较双方SHA-256；包括合成号码在内，直连正文应逐字节相同

<a id="激活选定的产品配置"></a>

**3 激活产品配置**

结束共用安全域的测试会话，刷新会影响它们此后的请求。复制YAML到另一个目录不能创建独立安全域。如需还原权限和证书信任，使用有可恢复快照的测试机

按[脱敏插件示例](../examples/redactor/README-zh.md)编译release EXE并与模板、应用脚本放在同一目录。记录[开发包版本](../release.json)、产品版本、EXE和配置路径。脚本会替换整个`policy.network`，每次覆盖两份`.bak`。保留较窄端点范围并另存恢复副本，用`--finsafe`及`--config-dir`指定本次安装。核对已准备的Candidate、Effective均存在，修改的是正确的Candidate、生成成功、Effective第一项选择目标插件。确认刷新成功或受支持的新启动加载配置，并完成所需授权。脚本报错即停；刷新不会启动缺失的Inspector，也不授权。正在处理的请求沿用旧设置

<a id="通过已确认的检查路径做实验"></a>

**4 启动受保护会话并读取代理**

确认Effective的`policy.network.mode: proxy`、第一项外部插件、`allow_rewrite: true`和`on_finding: warning`。接收端的`127.0.0.1`地址和端口、Python、依赖、脚本和证据目录都须在已有权限内，端点拒绝优先。按[Windows准备流程](../../docs/zh-CN/protection/configuration-windows.md)操作。在测试目录的非管理员PowerShell核对真实路径：

```powershell
$finshieldExe = Join-Path $env:ProgramFiles 'FinSAFE\finsafe.exe'
$effectiveYaml = Join-Path $env:ProgramData 'FinSAFE\config\effective.yaml'
$shellExe = Join-Path $env:WINDIR 'System32\WindowsPowerShell\v1.0\powershell.exe'

& $finshieldExe --version
& $finshieldExe help
& $finshieldExe prepare check --yaml-path $effectiveYaml --json
```

`prepare check`的`result`为`same`才继续。配置不同、未准备或出错，返回准备流程；退出码0单独不能确认匹配。用Ctrl+C结束直连接收端，在另一个普通终端重新启动，分开保存证据：

```powershell
python .\pii_receiver.py --port 8766 --output .\inspection-received
```

在选好配置的普通PowerShell启动受保护Shell。下面只在启动时清除继承的代理变量，会话退出后恢复普通Shell原值，系统和用户代理设置不变：

```powershell
$previousHttpProxy = $env:HTTP_PROXY
$previousHttpsProxy = $env:HTTPS_PROXY
try {
    $env:HTTP_PROXY = $null
    $env:HTTPS_PROXY = $null
    & $finshieldExe self-confine --yaml-path $effectiveYaml --stdio inherit --integration-id pii-verification -- $shellExe -NoLogo -NoProfile
} finally {
    $env:HTTP_PROXY = $previousHttpProxy
    $env:HTTPS_PROXY = $previousHttpsProxy
}
```

在**新启动的受保护PowerShell**中校验注入地址。若无`HTTP_PROXY`或校验失败，停止并核对Effective模式、准备结果、启动错误和版本。不要猜端口或复用工作台地址：

```powershell
$proxyUri = $null
if (-not [Uri]::TryCreate([string]$env:HTTP_PROXY, [UriKind]::Absolute, [ref]$proxyUri)) {
    throw 'No valid HTTP_PROXY was supplied to this protected session.'
}
if ($proxyUri.Scheme -ne 'http' -or -not $proxyUri.IsLoopback -or
    $proxyUri.Port -lt 1 -or $proxyUri.UserInfo -or $proxyUri.Query -or
    $proxyUri.Fragment -or $proxyUri.AbsolutePath -ne '/') {
    throw 'Expected a loopback HTTP proxy URL without credentials, path, query or fragment.'
}
$piiProxy = $proxyUri.AbsoluteUri
$piiProxy
python -c "import sys; print(sys.executable)"
```

在同一受保护会话和测试目录发送三次，按实际端口替换：

```powershell
python .\pii_send.py --target http://127.0.0.1:8766/v1/chat/completions --case plain --proxy $piiProxy --output .\inspection-sent
python .\pii_send.py --target http://127.0.0.1:8766/v1/chat/completions --case user --proxy $piiProxy --output .\inspection-sent
python .\pii_send.py --target http://127.0.0.1:8766/v1/chat/completions --case tool --proxy $piiProxy --output .\inspection-sent
```

客户端显式连接该代理、记录socket对端，发送绝对HTTP请求目标，不依赖自动代理选择或localhost绕过规则。普通HTTP的这条路由无需特定模型域名。干净对照失败时先保存错误并查端点策略和夹具

**5 核对接收端正文**

按[接收字段与结果判定](../../docs/zh-CN/development/pii-test-fixtures.md#results)逐项核对当前用户消息、工具结果及紧邻助手参数。保留较早历史、角色、工具调用ID、原始正文和请求头。HTTP 200只能说明收到响应。换策略时重新激活，为每次请求用新ID并保留原记录

只有第一项插件运行，即使未命中或失败也不调用下一项。插件只报告命中与整段修改，无法决定审批、目标地址、请求头、历史或角色；[协议v1](protocol.md)列出可处理字段。结束后在受保护Shell运行`exit`，用Ctrl+C停接收端。移除示例，重新生成并刷新；还原后检查准备状态，新开会话读取代理。保留共享授权和证书，恢复快照前先保存结果

## 接收端文件与判定说明在哪里

<a id="检查送达内容并判定结果"></a><a id="只选择一个插件"></a>

| 要查什么 | 对应位置 |
| --- | --- |
| 接收和发送的Python文件 | [接收端](../../docs/zh-CN/development/pii-test-fixtures.md#receiver)、[发送端](../../docs/zh-CN/development/pii-test-fixtures.md#sender) |
| 实收字段、缺失请求、插件选择与处理失败 | [检查字段与实际结果](../../docs/zh-CN/development/pii-test-fixtures.md#results) |

> **限制**
>
> - 该检查只覆盖显式普通HTTP。透明接管、DSH或OpenCode默认host网络、所有直连受限均需另有依据。HTTPS须保持两段连接的证书验证，并保存实收载荷；目标Agent须另记版本、执行进程、原生模型和请求设置及实际送达
> - 检测失败或超时仍可能转发原文；gzip重新压缩失败会返回HTTP错误。[PII交付与审批记录](../../docs/zh-CN/reference/pii-delivery-2026-12-07.md)区分了演示事件和独立接收证据，尚无本流程的完整实测
