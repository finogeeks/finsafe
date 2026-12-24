---
pageType: capability
---

<a id="敏感文本pii"></a>

# Agent PII 检测：命中后怎样处理

[English](../../en/protection/pii.md)

FinShield 从已截获的模型请求中选取当前文本，检测个人身份信息（PII）。命中后按配置告警、阻断或等待审批；脱敏还需要有效且获准的改写。检测失败或请求未经过检查时，原文仍可能发出。

## 先在本机看一遍

带演示入口的Windows版本（**v0.11.85**及以后）运行：

```powershell
finsafe demo inspector
```

浏览器会自动打开，终端显示本机地址。其他平台目前没有这条命令

**1** 先发普通消息预设，本机接收端收到

**2** 再选身份证号测试样例。默认是**阻止**：页面显示`cn.resident_id`命中，接收端没有收到请求

**3** 换成**告警**再发，原文发出去了

**4** 换成**询问**再发，弹出原生确认窗口，选了只允许这一次才发送

**5** 展开请求JSON，对照生成的请求和实际收到的内容。按Ctrl+C结束

页面能切换简体中文和英文，询问窗口沿用产品现有的语言。点选步骤见[动手体验](../getting-started/demos.md#敏感信息发送前先过-inspector)

这个演示不用Agent、模型账号、API Key、YAML、管理员授权或安装CA，也不改已安装的策略和共享配置。它复用已有的Inspector内容检查，用内置检测器和本机模拟模型，不增加保护模式。所以它不演示样例脱敏和HTTPS解密，不拦截任意应用，也不代表真实Agent从头到尾的流量

已有两份记录：

- [12月3日的Windows记录](../reference/windows-verification-2026-12-03.md#本机-inspector-组件)：Block模式下普通`Hello, FinShield.`到达了接收端，合成身份证号预设没有到达。Warn发出了原始样例。这是自有接收端上的内容对照，不是另一个主机名被拦住。操作员在发送Ask之前停了，所以没有审批和取消的结果
- [12月7日的演示观察](../reference/pii-delivery-2026-12-07.md#trials)：包括允许一次和取消。关闭窗口、超时、真实Agent的模型载荷、HTTPS和产品留存不在这份记录里

## 检测查什么

FinShield从已经截住的出站模型API请求里选出当前输入文本，再交给检测器。插件收不到整块硬盘，也不会因为这一次检查把更早的对话全部重扫

| 文字或数据 | 公开协议里的范围 |
| --- | --- |
| 当前用户消息里受支持的文本块 | 可以作为当前输入 |
| 当前工具结果，以及紧挨着的助手消息 | 可以包括工具返回的文字、受支持的推理和工具参数。具体模型协议另有限制 |
| 更早的对话 | 不会因为这次检查全部重扫 |
| 本地读过、但没有放进模型请求的文件 | 不在这个模型内容插件的观察里。文件能不能读，另看文件权限 |
| 图片、二进制附件、不透明块 | 这份公开文本协议不做解码，也不做OCR |
| 普通网页上传、自定义协议，或绕开检查路径的请求 | 不能从模型PII插件推出已经覆盖 |

HTTPS还要流量走支持的代理、证书信任有效、格式能解析。只装了证书、只开了一个字段，或只看到检查器进程，都还要核对这次请求确实进了检查。复杂的Anthropic Messages工具结果和thinking的改写映射还不支持。返回的修改会校验失败，这时没有脱敏。边界见[Inspector](../architecture/inspector.md#检测器实际收到什么)和[协议v1](https://github.com/finogeeks/finsafe/blob/main/pii-plugins/docs/protocol.md)

## PII命中后怎样处理 {#pii-命中后怎样处理}

`on_finding`属于当前选中的检测器条目

| 策略 | 命中以后 | 原文会不会发出去 |
| --- | --- | --- |
| `warning` | 记下告警，并允许发送 | 告警会把原文发出去。若同时有有效改写，核对实际替换结果 |
| `block` | 拒绝发送这次命中的请求 | 到你的接收端确认这次请求没到 |
| `approval_required` | 在现有的审批界面里等你决定 | 同意后，这一次会发出去。拒绝、取消或超时不发。不是以后所有请求都放行 |

检测成功并返回结果之后，按下图处理。检测器失败、超时，或这次检查用不上时，请求可能继续转发原文。`on_finding: block`只管命中之后。解析不了，或结果无效，也不能当成“检查过、没有命中”。失败处理见[Inspector](../architecture/inspector.md#怎样验证和定位失败)

```mermaid
flowchart TD
    A[选中的当前文本] --> B[内容检测]
    B --> C{是否命中}
    C -->|否| D[按现有转发策略继续]
    C -->|是| E{命中处理策略}
    E -->|warning| D
    E -->|block| F[阻断请求]
    E -->|approval_required| G[等待本次审批]
    G -->|同意| D
    G -->|拒绝 取消或超时| F
```

没有命中，只说明这次检测器没有报告。范围取决于检测器和类别。公开的文件和桌面测评成功率，不是PII准确率

## 检测和脱敏不一样

检测器报告命中时，正文还不一定改过。外部插件要脱敏，要有有效的替换文本，配置允许`allow_rewrite`，并且命中策略允许继续发送。`block`仍然阻断。有改写许可也绕不过阻断

公开身份证示例用格式正则，把合成值`11010119900101123X`改成`110XXX123X`。它不校验日期或校验码，也不检测15位号码。输入框可能仍显示原文。看实际转发的载荷。写法见[开发包](https://github.com/finogeeks/finsafe/blob/main/pii-plugins/README-zh.md)

目前只执行`plugins`的第一项。第一项没有命中，或第一项失败时，不会再试后面的条目。多条检测器不是串起来的多层防线。外部EXE在AppContainer外面运行，是受信任的扩展。安装它是另一次信任决定

## 怎样确认没有外发原文 {#怎样确认没有外发原文}

可重复的步骤从[PII接入验证](https://github.com/finogeeks/finsafe/blob/main/pii-plugins/docs/integration.md)开始：先测插件，再用Python接收端保存合成请求的正文和摘要。Windows用准备好的`mode: proxy`，在受保护终端里读代理地址，再跑发送脚本。直连对照留下原文。检查路径看接收结果。透明代理和HTTPS各自测。工作台地址不是产品入口

1. 记下Agent、FinShield版本、配置来源和接法。默认`host`插件不是已打开PII的测试
2. 确认目标、代理、TLS、有效配置和第一项检测器
3. 普通文本和合成敏感文本，用户消息和工具返回分开测。例如`user@example.com`和上面的身份证示例
4. 告警、阻断、审批、脱敏分开看接收端或受支持记录。没收到时，分清策略拒绝、网络失败和插件错误
5. 打开了原文留存，就要管本地记录谁能读。发出去的文本脱敏了，留下的原文还在

开发页只给出插件对这段文字的返回。真实Agent要看接收端。见[脱敏示例](https://github.com/finogeeks/finsafe/blob/main/pii-plugins/examples/redactor/README-zh.md)、[协议v1](https://github.com/finogeeks/finsafe/blob/main/pii-plugins/docs/protocol.md)、[DSH运行说明](https://github.com/finogeeks/finsafe/blob/main/integrations/dsh/windows/OPERATIONS-zh.md)

> **限制**
>
> - 告警会把原文发出去。阻止才拦住这次命中。询问要你同意这一次才发
> - 检测器失败、超时，或这次检查用不上时，原文仍可能发出去。`block`只管命中之后
> - 脱敏发出去，不会删掉已经留下的本地原文。本机演示不解密HTTPS，也不代替真实Agent
