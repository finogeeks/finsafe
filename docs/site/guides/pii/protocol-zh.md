---
pageType: reference
---

# Agent PII 协议：文本片段、命中与改写

<a id="插件协议"></a>

[English](https://github.com/finogeeks/finsafe/blob/main/pii-plugins/docs/protocol.md)

<a id="插件协议-v1"></a>

FinShield的Agent PII协议v1通过本地命名管道把当前输入的文本片段交给检测器；检测器按片段ID返回命中和可选的整段替换文本。FinShield负责解析OpenAI Chat Completions与Anthropic Messages请求，保留片段与原始字段的对应关系，并按策略决定是否转发。

~~~mermaid
flowchart LR
    A[模型 API 请求] --> B[FinShield 选择当前输入]
    B --> C[插件请求]
    C --> D[插件检测结果与修改]
    D --> E[FinShield 将允许的修改应用到原始字段]
~~~

## 请求

本地命名管道的每帧以4字节无符号大端整数声明载荷长度，后接相同字节数的UTF-8 JSON，上限16 MiB。SDK处理分帧，回传版本号与请求ID。回调收到的片段可以有多个：

~~~json
{
  "schema_version": 1,
  "request_id": "request-123",
  "segments": [
    {"id": "s0", "role": "assistant", "text": "{\"path\":\"customer.txt\"}"},
    {"id": "s1", "role": "tool", "text": "File says: 11010119900101123X"}
  ]
}
~~~

独立页面发送一个用户文本片段。实际请求中的一条用户消息可以有多个文本块。工具结果请求还可能包含助手文本、推理文本、工具参数字符串和一个或多个工具结果。片段ID仅在当前请求内唯一，不能将其值或顺序当作会话ID

`role`保留原消息角色，如`user`、`assistant`或`tool`。协议v1不给插件`field_kind`、工具名、`tool_call_id`、会话ID或完整模型请求。上例的助手片段是参数字符串；仅凭角色无法定位原字段。插件只需处理收到的文本，返回相应的片段ID

## 当前输入与工具

对Chat Completions，末条为用户消息时，宿主选择这条消息里支持的文本字段。末尾为工具消息时，宿主选择末尾连续的工具结果及紧邻的前一条助手消息，包括其中支持的推理文本和参数字符串。更早的用户与助手历史不参与本次检查。例如：

~~~json
{
  "model": "local-test",
  "messages": [
    {"role": "user", "content": "Read customer.txt"},
    {
      "role": "assistant",
      "tool_calls": [{
        "id": "read-1",
        "type": "function",
        "function": {"name": "read_file", "arguments": "{\"path\":\"customer.txt\"}"}
      }]
    },
    {"role": "tool", "tool_call_id": "read-1", "content": "File says: 11010119900101123X"}
  ]
}
~~~

这条模型请求会生成上面的两个插件片段。开头的用户指令仍在模型请求里，插件在这次调用中只看到助手参数和工具结果

Chat Completions的工具结果和参数字符串可以改写。Anthropic Messages的`tool_result`文本也会转换为工具片段，简单的Messages当前文本支持改写。复杂Messages工具结果及思考内容尚无可用的改写映射，对它们返回修改会导致校验失败

插件只能检查被截获的出站模型请求里已有的文本。本地读取但未发送的文件不在其中。图片、二进制附件及不透明内容块不会解码或做OCR

## 响应

脱敏示例在片段`s1`中找到号码，只返回该片段的替换文本：

~~~json
{
  "schema_version": 1,
  "request_id": "request-123",
  "output": {
    "findings": [{
      "segment_id": "s1",
      "category": "example.cn_resident_id",
      "start": 11,
      "end": 29,
      "confidence": 1.0
    }],
    "edits": [{"segment_id": "s1", "text": "File says: 110XXX123X"}]
  }
}
~~~

`start`和`end`是原始片段中UTF-8字节的半开区间。每条修改替换整个片段。省略修改就保留原文。同一片段内有多个号码时，返回多条命中和一条合并后的修改。多个片段可以各有一条修改。ID、角色、顺序与外围JSON仍由宿主管理

| 结果 | 宿主如何解释 |
| --- | --- |
| `findings`和`edits`都为空 | 检查成功，无命中，无修改 |
| `output: null` | 处理失败 |
| 版本、请求ID、分帧、字节区间或片段引用无效 | 协议或校验错误 |
| 返回有效修改 | 只有`allow_rewrite`开启且命中策略允许转发，FinShield才将修改回填到原字段 |

## 页面验证范围

本地开发者页面把输入文本当作一条用户消息，直接调用插件，显示命中和改写预览。页面没有经过模型API解析器，也没有把请求发给模型

[集成演练](integration-zh.md)提供标准库接收端和合成Chat Completions请求，先用直连对照核对样例，再用准备好的显式代理Effective配置、公开的`self-confine`及子会话的`HTTP_PROXY`检查Windows产品路径。步骤按[v0.11.84发布源码](https://github.com/finogeeks/finsafe/releases/tag/v0.11.84)核对，演练本身没有报告已完成的脱敏或阻止试验。核对送达时，请读接收端实际收到的字节，检查当前输入选取和字段回填。实际Agent的请求还需在其自身入口检查

> **限制**　[带日期的PII交付记录](/zh-CN/reference/pii-delivery-2026-12-07.html#trials)列出了有接收端观察的本机演示试次，以及仍无法判断交付的试次
