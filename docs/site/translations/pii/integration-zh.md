# 验证 PII 插件与实际转发内容

<a id="从本地代码到-finshield"></a>

[English](https://github.com/finogeeks/finsafe/blob/main/pii-plugins/docs/integration.md)

要确认 PII 插件是否修改了发出的文本，可以通过 FinShield 向本地接收端发送合成请求，再比较收到的内容。下面先检查插件在开发宿主中的输出，再将它接入产品代理。整个示例不需要模型账号。

| 检查层次 | 能确认什么 | 还不能确认什么 |
| --- | --- | --- |
| 插件库与开发宿主 | 检测、修改、预览和插件 IPC | 模型请求解析、产品策略与转发 |
| 本地接收端直连 | 发送 JSON 与接收证据一致 | 没有经过 FinShield 检查 |
| 已确认的产品检查路径 | 该路径的当前输入选择、允许的修改和实际送达 | 其他路径、HTTPS 和具体 Agent |
| 应用验收 | 已安装 Agent 的请求经过已验证路径 | 其他应用、版本与配置 |

## 完成调试演练后

在独立 `pii-plugins/` 目录中，按[调试指南](https://github.com/finogeeks/finsafe/blob/main/pii-plugins/docs/debugging-zh.md)准备 Windows x64、Rust/MSVC。[随包样本](https://github.com/finogeeks/finsafe/blob/main/pii-plugins/fixtures/resident-id.json)包含两个合成号码及预期脱敏预览。

```powershell
cargo test -p finsafe-pii-redactor --lib --locked
cargo run -p finshield-pii-dev -- run --project .\examples\redactor --text "My ID is 11010119900101123X." --timeout-ms 12000
```

开发宿主的 JSON 应包含类别为 `example.cn_resident_id` 的检测结果、修改和预览 `My ID is 110XXX123X.`。这里的超时是开发设置，不会改变产品配置中的超时。保留 stdout 与错误。示例使用格式正则，不验证日期或校验码，见[示例说明](https://github.com/finogeeks/finsafe/blob/main/pii-plugins/examples/redactor/README-zh.md)。

完整公开开发包检查还包括 EXE 和工作台生命周期：

```powershell
python -m pip install PyYAML
python scripts/verify.py --dry-run
python scripts/verify.py
```

该脚本验证开发包，不启动产品代理，也不验证 Agent。工作台 `/inspect` 接口接收一个 `text` 字符串，显示插件输出；它的回环服务不是模型请求接收端，也不是 FinShield 代理。

## 准备接收端和直连对照

在一个新的测试目录保存下面两个 Python 3 文件。它们是仅依赖标准库的文档样例，不是产品组件；保存合成请求正文与客户端结果，不修改代理、证书或授权设置。接收端只监听 `127.0.0.1`。2 MiB 上限及不支持 chunked 输入是样例限制，不是产品限制。

保存为 `pii_receiver.py`：

```python
import argparse
import hashlib
import json
import uuid
from http.server import BaseHTTPRequestHandler, HTTPServer
from pathlib import Path

parser = argparse.ArgumentParser()
parser.add_argument('--port', type=int, default=8766)
parser.add_argument('--output', type=Path, required=True)
args = parser.parse_args()
args.output.mkdir(parents=True, exist_ok=True)
LIMIT = 2 * 1024 * 1024

class Receiver(BaseHTTPRequestHandler):
    def do_POST(self):
        self.connection.settimeout(10)
        if self.path != '/v1/chat/completions':
            self.send_error(404)
            return
        try:
            if self.headers.get('Transfer-Encoding'):
                raise ValueError('Fixture requires Content-Length; chunked input is not supported')
            length = int(self.headers['Content-Length'])
            if not 0 <= length <= LIMIT:
                raise ValueError('Fixture body limit is 2 MiB')
            body = self.rfile.read(length)
            if len(body) != length:
                raise ValueError('Incomplete body')
        except (TypeError, ValueError, OSError) as error:
            self.send_error(400, str(error))
            return
        stem = args.output / uuid.uuid4().hex
        stem.with_suffix('.body').write_bytes(body)
        record = {
            'request_line': self.requestline,
            'headers': list(self.headers.raw_items()),
            'body_file': stem.name + '.body',
            'body_sha256': hashlib.sha256(body).hexdigest(),
            'body_bytes': len(body),
        }
        stem.with_suffix('.json').write_text(json.dumps(record, indent=2), encoding='utf-8')
        reply = json.dumps({'id': 'local-fixture', 'object': 'chat.completion',
            'choices': [{'index': 0, 'message': {'role': 'assistant',
            'content': 'Synthetic request received.'}, 'finish_reason': 'stop'}]}).encode()
        self.send_response(200)
        self.send_header('Content-Type', 'application/json')
        self.send_header('Content-Length', str(len(reply)))
        self.end_headers()
        self.wfile.write(reply)
        print('saved', stem.name, record['body_sha256'], flush=True)

server = HTTPServer(('127.0.0.1', args.port), Receiver)
print(f'http://127.0.0.1:{server.server_port}/v1/chat/completions', flush=True)
try:
    server.serve_forever()
except KeyboardInterrupt:
    pass
finally:
    server.server_close()
```

保存为 `pii_send.py`：

```python
import argparse
import hashlib
import http.client
import json
import uuid
from pathlib import Path
from urllib.parse import urlsplit

parser = argparse.ArgumentParser()
parser.add_argument('--target', required=True)
parser.add_argument('--case', choices=['plain', 'user', 'tool'], required=True)
parser.add_argument('--output', type=Path, required=True)
route = parser.add_mutually_exclusive_group(required=True)
route.add_argument('--direct', action='store_true')
route.add_argument('--proxy')
args = parser.parse_args()
target = urlsplit(args.target)
peer = urlsplit(args.proxy) if args.proxy else target
for url in (target, peer):
    if url.scheme != 'http' or not url.hostname or url.username or url.password or url.fragment:
        parser.error('Use HTTP URLs without credentials or fragments')
if target.path != '/v1/chat/completions' or target.query:
    parser.error('Target path must be /v1/chat/completions')
if args.proxy and (peer.path not in ('', '/') or peer.query):
    parser.error('Proxy URL must contain only its scheme and authority')
current = '11010119900101123X'
history = '320102200002020011'
if args.case == 'plain':
    messages = [{'role': 'user', 'content': 'Synthetic clean text.'}]
elif args.case == 'user':
    messages = [{'role': 'user', 'content': 'History ID ' + history},
        {'role': 'assistant', 'content': 'Ready.'},
        {'role': 'user', 'content': 'My ID is ' + current + '.'}]
else:
    messages = [{'role': 'user', 'content': 'History ID ' + history},
        {'role': 'assistant', 'tool_calls': [{'id': 'read-1', 'type': 'function',
            'function': {'name': 'read_file', 'arguments': json.dumps({'note': current})}}]},
        {'role': 'tool', 'tool_call_id': 'read-1', 'content': 'File says: ' + current}]
payload = {'model': 'local-test', 'stream': False, 'messages': messages}
body = json.dumps(payload, ensure_ascii=False).encode('utf-8')
test_id = uuid.uuid4().hex
args.output.mkdir(parents=True, exist_ok=True)
stem = args.output / test_id
stem.with_suffix('.sent.json').write_bytes(body)
record = {'test_id': test_id, 'case': args.case, 'target': args.target,
    'proxy': args.proxy, 'sent_sha256': hashlib.sha256(body).hexdigest()}
connection = http.client.HTTPConnection(peer.hostname, peer.port or 80, timeout=10)
try:
    connection.connect()
    record['connected_peer'] = connection.sock.getpeername()
    request_target = args.target if args.proxy else target.path
    connection.request('POST', request_target, body, headers={
        'Host': target.netloc, 'Content-Type': 'application/json',
        'X-PII-Test-Id': test_id})
    response = connection.getresponse()
    record['status'] = response.status
    stem.with_suffix('.response').write_bytes(response.read(1024 * 1024))
except (OSError, http.client.HTTPException) as error:
    record['error'] = repr(error)
finally:
    connection.close()
    stem.with_suffix('.result.json').write_text(json.dumps(record, indent=2), encoding='utf-8')
    print(json.dumps(record, indent=2))
if record.get('status') != 200:
    raise SystemExit(1)
```

在普通终端启动接收端：

```powershell
python .\pii_receiver.py --port 8766 --output .\direct-received
```

保持运行。如果端口占用，选择空闲端口，后续命令统一使用输出的 URL。在同一测试目录打开第二个普通终端：

```powershell
python .\pii_send.py --target http://127.0.0.1:8766/v1/chat/completions --case plain --direct --output .\direct-sent
python .\pii_send.py --target http://127.0.0.1:8766/v1/chat/completions --case user --direct --output .\direct-sent
python .\pii_send.py --target http://127.0.0.1:8766/v1/chat/completions --case tool --direct --output .\direct-sent
```

预期得到三个 HTTP 200 结果，以及三组接收端 `.json`／`.body` 文件。用 `X-PII-Test-Id` 对应客户端结果，比较发送与接收 SHA-256：直连正文应逐字节相同，包括合成号码原文。这是接收端对照，不是脱敏测试。返回的占位响应仅确认接收，不实现模型，也不完成 Agent 任务。结束后用 Ctrl+C 停止接收端。

## 激活选定的产品配置

切换策略前，先结束同一安全域中的测试会话，因为 Inspector 刷新也会影响这些会话的后续请求。把 Candidate／Effective 复制到另一个目录不会创建独立安全域。如果需要在权限或证书信任实验后恢复整台机器，可以使用带可恢复快照的测试机。

先运行 `cargo build --release -p finsafe-pii-redactor --locked` 构建 release EXE，再按[脱敏示例接入](https://github.com/finogeeks/finsafe/blob/main/pii-plugins/examples/redactor/README-zh.md)操作。EXE、YAML 模板与应用脚本放在同一目录。记录开发包 [release.json](https://github.com/finogeeks/finsafe/blob/main/pii-plugins/release.json)、已安装 FinSAFE 版本、程序路径和选定配置目录；开发包版本不证明任意产品安装都兼容。

脚本要求 `candidate.yaml` 和 `effective.yaml` 均已存在。它完整替换 `policy.network`，把两文件备份为 `.bak`，写入 Candidate、生成 Effective，再请求 Inspector 刷新。每次执行覆盖同名备份。应用模板前保留更窄的端点范围，并另存一份恢复副本；通过 `--finsafe` 和 `--config-dir` 指明本次安装。

分别核对：正确的 Candidate 已变更；生成成功；Effective 的第一插件为目标条目；刷新成功或受支持的保护启动加载了配置；所需授权已完成。生成或刷新失败时脚本报错停止。文件已保存不等于 Inspector 已生效；脚本不启动缺失的 Inspector，也不授权。已在处理的请求沿用旧设置。

模板启用代理与 TLS 检查，DSH／OpenCode 插件的宿主网络默认值不能证明这条路径已启用。HTTPS 需使用产品支持的证书信任流程，不关闭证书验证。普通 HTTP 不需要 TLS，但仍需要受支持的内容检查路径和请求格式。

## 启动受保护会话并读取代理 {#通过已确认的检查路径做实验}

以下命令适用于 [FinSAFE v0.11.84](https://github.com/finogeeks/finsafe/releases/tag/v0.11.84) 的 Windows CLI。使用有效 `mode: proxy` 配置执行 `self-confine` 时，子进程会通过 `HTTP_PROXY` 获得代理地址。在受保护会话中读取这个地址，再通过它向本地接收端发送 `/v1/chat/completions` 请求。这条内容检查路径支持普通 HTTP，不要求使用特定模型域名。

1. 选择上节已激活的独立安装及 Effective，确认 `policy.network.mode: proxy`、第一项外部检测器、`allow_rewrite: true` 和 `on_finding: warning`。这里使用显式代理模式，不是透明接管或 Agent 插件默认的 host 网络。端点策略必须允许接收端的 `127.0.0.1` 地址和端口，拒绝规则优先于允许规则。保留已有较窄策略，不为运行示例直接扩大权限。
2. 完成 [Windows 配置准备](https://github.com/finogeeks/finsafe/blob/main/docs/zh-CN/protection/configuration.md#prepare-windows-configuration)。策略须允许 Python、依赖、样例脚本及证据目录。在测试目录打开普通、非管理员 PowerShell；若使用自定义路径，先修改下面变量：

```powershell
$finshieldExe = Join-Path $env:ProgramFiles 'FinSAFE\finsafe.exe'
$effectiveYaml = Join-Path $env:ProgramData 'FinSAFE\config\effective.yaml'
$shellExe = Join-Path $env:WINDIR 'System32\WindowsPowerShell\v1.0\powershell.exe'

& $finshieldExe --version
& $finshieldExe help
& $finshieldExe prepare check --yaml-path $effectiveYaml --json
```

只有 `prepare check` 的 `result` 为 `same` 才继续。配置不同、未准备或报错时，返回正式准备流程；退出码 0 本身不是确认。使用其他版本时，应核对其公开 CLI 行为并记录实际版本，不假定注入方式完全相同。

3. 停止直连对照接收端。在另一个**普通终端**用独立证据目录重新启动，并保持运行：

```powershell
python .\pii_receiver.py --port 8766 --output .\inspection-received
```

4. 在已选定配置的普通 PowerShell 中启动受保护 shell。下面只在启动期间清除继承的代理环境变量，受保护 shell 退出后恢复普通 shell 中的原值，不修改系统或用户代理设置。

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

5. 在**新启动的受保护 PowerShell** 中读取并校验注入端点，不复制旧运行或工作台的端口。三次请求期间保持此会话运行。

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

如果没有 `HTTP_PROXY` 或校验失败，停止本阶段，核对所选 Effective 模式、准备结果、启动错误及产品版本。透明或 host 模式不能提供这里要求的显式模式证据；不猜端口，也不用普通终端的代理冒充会话端点。

6. 在同一受保护 PowerShell、同一测试目录执行三个样例。若修改了接收端端口，在下面统一替换：

```powershell
python .\pii_send.py --target http://127.0.0.1:8766/v1/chat/completions --case plain --proxy $piiProxy --output .\inspection-sent
python .\pii_send.py --target http://127.0.0.1:8766/v1/chat/completions --case user --proxy $piiProxy --output .\inspection-sent
python .\pii_send.py --target http://127.0.0.1:8766/v1/chat/completions --case tool --proxy $piiProxy --output .\inspection-sent
```

客户端显式连接注入端点、记录 socket 对端，并发送绝对 HTTP 请求目标，不由环境变量代理发现或 localhost 绕过规则选择连接。按下节将记录与接收端实际载荷对照；仅有注入变量或 HTTP 200 不能证明脱敏。

本节检查该会话的显式普通 HTTP 转发，不验证透明接管、所有直连均受限、HTTPS/TLS 或 Agent 自身网络客户端。干净对照未送达时，先保留原始错误并检查端点策略和样例，不能直接将 PII 请求未送达解释为阻断。收集完成后，在受保护 shell 运行 `exit`，接收端用 Ctrl+C 停止。

## 检查送达内容并判定结果

保留接收端 `.body` 原文件：它保存收到的 HTTP 实体字节，旁边的 `.json` 保存请求头与摘要。用测试 ID 对应 `.sent.json` 和 `.result.json`。检查内容时按收到的 `Content-Encoding` 解码；gzip 可对副本使用 `gzip.decompress`，仍保留原 `.body`。传输编码不受样例支持或样例报错，表示实验未完成，不能据此认定产品阻断。

示例外部检测器使用 `allow_rewrite: true`、`on_finding: warning` 时，检查以下字段：

| 样例 | 受支持且正常工作的路径中，预期送达内容 |
| --- | --- |
| `plain` | `messages[0].content` 仍为 `Synthetic clean text.` |
| `user` | 较早的 `messages[0].content` 保留 `320102200002020011`；当前 `messages[2].content` 变为 `My ID is 110XXX123X.` |
| `tool` | 较早用户历史保留原号码；紧邻助手的 `tool_calls[0].function.arguments` 字符串含 `110XXX123X`；尾部工具内容变为 `File says: 110XXX123X` |

保留历史符合“当前输入”范围。不能因为请求某处还有号码，就认定当前输入改写失败。还应确认角色、工具调用 ID 和其他 JSON 字段没有改变。[公开协议](https://github.com/finogeeks/finsafe/blob/main/pii-plugins/docs/protocol.md)定义了选择与回填范围，开发宿主预览本身不经过这些步骤。

每测试另一种策略设置，都按同一产品流程激活，使用新的测试 ID 并保留原始记录，避免后一次运行覆盖证据。

| 观察 | 判定与下一步 |
| --- | --- |
| 当前文本已脱敏，接收端确认，产品能对应到所选路径 | 该样例和配置的改写／送达通过 |
| `allow_rewrite: false`、warning，原文送达 | 符合不改写行为，不是脱敏成功 |
| `block`、有命中记录，干净对照送达，命中请求未送达 | 可作为按检测结果阻断的证据；同时保留客户端状态／错误和产品命中记录 |
| 需要审批 | 记录实际提示及决定，再核对是否送达；插件不决定审批 |
| 接收端没有请求，也没有对应命中记录或干净对照 | 连接、授权、代理、样例或策略问题未排除；缺少接收记录本身不能证明阻断 |
| 预期改写但当前原文送达 | 检查活动配置、第一插件、路径／格式适用性、超时与无效／缺失修改；不记为检测安全 |
| 检测器出错或超时 | 检查失败，仍可能转发原文；`on_finding: block` 不承诺所有处理失败都阻断 |

路径通过后，再在目标 Agent 中复测相关样例，保留版本、执行进程、原生模型／请求设置与接收端实际载荷。合成 HTTP 客户端不能证明 Agent 路由、应用兼容或完整任务验收。HTTPS 需另测，两段连接均使用有效信任，并保留接收载荷证据。

## 只选择一个插件

只执行 `plugins` 第一项；无命中或失败时也不转到后续项。`detector: pii` 与 `external` 经过产品的解码／处理／编码流程。gzip 请求先解码再压缩转发，内置检测无改写时也一样。编码错误返回 HTTP 错误，不会回退转发未修改原文。

插件接收已选定文本，返回检测结果与可选的完整片段修改，不能选择目标地址、改变请求头／历史／角色或授予审批。FinShield 用 `--socket` 启动 release EXE，不把开发宿主配置成插件，也不另启插件守护进程。外部 EXE 是 AppContainer 外的受信任宿主扩展，具有用户正常权限；生产内存／进程限制及启动／调用超时与开发宿主设置分别确认。

用 Ctrl+C 停止接收端。移除示例时，按接入指南删除相应配置条目、重新生成 Effective 并刷新 Inspector。恢复设置后，检查准备状态，再启动新的受保护会话取得代理地址。保留共享授权与证书状态。如果使用了整机快照，先保存所需结果再恢复快照；仅复制回 YAML 文件不会撤销权限或信任变更。
