---
pageType: reference
---

# Agent PII protocol: text segments, findings and edits

<a id="pii-protocol"></a>

[中文](protocol-zh.md)

<a id="plugin-protocol-v1"></a>

FinShield’s Agent PII protocol v1 sends text segments selected from the current input to a detector over a local named pipe. The detector returns findings and optional whole-segment replacements by segment ID. FinShield parses OpenAI Chat Completions and Anthropic Messages requests, maps segments back to their original fields and applies the forwarding policy.

~~~mermaid
flowchart LR
    A[Model API request] --> B[FinShield selects current input]
    B --> C[Plugin request]
    C --> D[Plugin findings and edits]
    D --> E[FinShield applies permitted edits to source fields]
~~~

## Request

Each frame on the local named pipe starts with a four-byte unsigned big-endian payload length, followed by that many bytes of UTF-8 JSON. The limit is 16 MiB. The SDK handles framing and echoes the version and request ID. The callback can receive several segments:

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

The standalone page sends one user text segment. A user message in a real request can have several text blocks. A tool-result request may include assistant text, reasoning text, tool argument strings and one or more tool results. Segment IDs are unique within the current request. Their values and order do not identify a conversation.

`role` retains the original message role, such as `user`, `assistant` or `tool`. The v1 payload omits `field_kind`, the tool name, `tool_call_id`, the conversation ID and the full model request. The assistant segment above is an argument string. Its role alone cannot identify the source field. Process the supplied text and return the corresponding segment ID.

## Current input and tools

For Chat Completions ending in a user message, the host selects the supported text fields of that message. For a request ending in tool messages, it selects the trailing tool results and the assistant message immediately before them, including supported reasoning text and argument strings. It skips earlier user and assistant history. For example:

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

This model request produces the two plugin segments above. The opening user instruction stays in the model request. The plugin sees only the assistant argument and tool result on this call.

Chat Completions tool results and argument strings support rewriting. The host also converts Anthropic Messages `tool_result` text into tool segments and can rewrite simple Messages current text. Complex Messages tool results and thinking content lack a supported rewrite mapping. Returning an edit for them fails validation.

A plugin can inspect only text present in an intercepted outbound model request. A local file read that was never sent is outside that path. The host does not decode or OCR images, binary attachments or opaque blocks.

## Response

The example redactor finds the number in segment `s1` and returns replacement text only for that segment:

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

`start` and `end` define a half-open range of UTF-8 bytes in the original segment. Each edit replaces a whole segment. Omitting an edit preserves its text. Several IDs in one segment produce several findings and one combined edit. Several segments can each have one edit. The host owns IDs, roles, order and the surrounding JSON.

| Result | Interpretation |
| --- | --- |
| Empty `findings` and `edits` | The check succeeded with no findings and no changes. |
| `output: null` | Processing failed. |
| Invalid version, request correlation, framing, byte range or segment reference | Protocol or validation error. |
| Valid edit | FinShield writes it back to its source field only when `allow_rewrite` is enabled and the finding policy permits forwarding. |

## What the pages test

The local developer page wraps input as one user segment, calls the plugin directly and displays findings and a rewrite preview. It neither exercises the model API parser nor sends the request to a model.

The [integration walkthrough](integration.md) supplies a standard-library receiver and synthetic Chat Completions requests. A direct control checks the fixture. The Windows product procedure uses a prepared explicit-proxy Effective configuration, public `self-confine` and the `HTTP_PROXY` provided to that child session. The procedure was checked against [v0.11.84 release source](https://github.com/finogeeks/finsafe/releases/tag/v0.11.84). The walkthrough contains no completed redaction or blocking trial. Read the bytes that reach the receiver to check current-input selection, field mapping and delivery. Check a real Agent on its own request path.

> **Limits** The [dated PII delivery record](/en/reference/pii-delivery-2026-12-07.html#trials) identifies local demo trials with receiver observations and trials where delivery is still indeterminate.
