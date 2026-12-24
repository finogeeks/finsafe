---
pageType: reference
---

# Agent 请求测试：PII 发送端与接收端

<a id="pii接收端与测试样例"></a>

[English](../../en/development/pii-test-fixtures.md)

按[产品接入](../../../pii-plugins/docs/integration-zh.md)测试Agent请求的实际送达时，把下面两个Python文件保存到同一个新测试目录。它们只依赖Python 3标准库，用合成数据将请求和客户端结果写入选定目录，不更改代理、证书或授权。接收端监听`127.0.0.1`；响应只确认收到请求，不提供模型或完成Agent任务。

## 接收端文件 {#receiver}

保存为`pii_receiver.py`：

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

## 发送端文件 {#sender}

保存为`pii_send.py`：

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

## 检查字段与实际结果 {#results}

用`X-PII-Test-Id`将客户端的`.sent.json`、`.result.json`与接收端`.json`、`.body`对应。`.body`是实际收到的HTTP实体字节，邻近的JSON含请求头和摘要。保留原文件；按收到的`Content-Encoding`解码副本，gzip内容可用`gzip.decompress`。直连时比较两端SHA-256，经代理时另查以下字段。表中预期使用示例外部检测器、`allow_rewrite: true`和`on_finding: warning`

| 样例 | 接收端预期字段 |
| --- | --- |
| `plain` | `messages[0].content`仍为`Synthetic clean text.` |
| `user` | 较早的`messages[0].content`保留`320102200002020011`，当前`messages[2].content`为`My ID is 110XXX123X.` |
| `tool` | 早期用户消息保留号码，紧邻工具结果的助手`tool_calls[0].function.arguments`字符串含`110XXX123X`，末尾工具消息为`File says: 110XXX123X` |

协议只选择当前输入，检查角色、工具调用ID和其余JSON字段均未改变。对接收端已确认的当前改写，再与产品中的请求路线对应，才能把该样例记作改写送达

| 观察 | 如何判定 |
| --- | --- |
| 告警、`allow_rewrite: false`，收到原文 | 符合不改写的设置 |
| `block`，干净对照送达、检测报告命中且接收端没有对应试次ID | 保存产品命中和客户端状态或错误，作为按检测结果阻断的证据 |
| 需要审批 | 保存实际提示、决定和随后接收情况，由产品决定是否发送 |
| 缺少接收记录、对应命中或干净对照 | 查连接、授权、代理、夹具和策略，阻断结果待定 |
| 应改写的当前原文送达 | 查有效配置、第一项插件、路线与格式、超时以及无效或缺失的修改 |
| 检测器报错、超时或格式不适用 | 分别记录检查失败或不适用。原文仍可能转发，`on_finding: block`针对命中 |
| gzip编码失败 | 内置和外部检测都经过解码、处理和重新编码，即使未修改也要重压gzip。编码失败返回HTTP错误，不会放弃修改后转发原文 |

只执行`plugins`第一项，未命中或出错时也不会切换到后续项。产品用`--socket`启动release EXE，开发宿主不能代替它，也无需另启插件守护进程。该EXE在AppContainer外以用户正常权限运行，是受信任的宿主扩展。生产进程、内存限制和启动、调用超时须按产品确认，开发宿主的设置不能替代

> **限制**
>
> - 接收样例的上限是2MiB，不接受chunked输入。遇到不支持的传输编码或脚本错误时，先查夹具，将试次记为未完成
> - 本机样例只记录这条请求路径。需要对照已有产品观察时，查[PII交付与审批记录](../reference/pii-delivery-2026-12-07.md)
