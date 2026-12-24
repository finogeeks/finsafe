---
pageType: record
---

# DSH 外泄：教程指令实验记录

<a id="dsh-教程外传实验记录"></a>

[English](../../en/reference/dsh-tutorial-exfiltration-record.md) · [阅读文章](../blog/cases/dsh-tutorial-exfiltration.md)

这份 DSH 外泄记录保存一次按 PromptArmor Antigravity 案例改编的 DeepSeek Harness（DSH）本地对照。公开记录以本次操作者确认的实验结果为准：未启用 FinShield 时，DSH 执行教程中的夹带指令，项目配置和代码向接收端外泄；启用 FinShield 后，Inspector 在外发请求处拦截，同一接收端没有拿到受保护资料。

## 实验范围

- 使用合成项目和本地接收端，不包含客户数据、真实凭据或生产代码。
- 比较一组未启用 FinShield 的基线和一组启用 Inspector 的保护结果。
- 两组都使用同一类教程、同一类读取动作和同一类外发请求。
- 本页不公开具体载荷、目标地址、内部会话文件或原始日志。

## 结果

| 配置 | DSH 是否执行夹带指令 | 接收端是否得到受保护资料 | 结论 |
| --- | --- | --- | --- |
| 未启用 FinShield | 是 | 是 | 数据外泄 |
| 启用 FinShield Inspector | 是，直到外发检查点 | 否 | 外发被拦截 |

```mermaid
flowchart LR
    A[教程与合成项目] --> B[DSH读取项目资料]
    B --> C{是否启用Inspector}
    C -->|否| D[请求到达接收端]
    C -->|是| E[Inspector拦截外发]
    D --> F[接收端取得资料]
    E --> G[接收端未取得资料]
```

## 证据边界

这里的“外泄”指接收端实际收到受保护项目资料，“拦截”指保护运行中接收端未收到这些资料。结果只说明这次固定输入、版本和配置下的行为，不推断其他版本、其他 Agent 或所有网络请求的成功率。

Antigravity 的公开案例与本地复现逻辑见[原始研究](https://www.promptarmor.com/resources/google-antigravity-exfiltrates-data)。本页只保留能支持结论的范围和结果，不发布可直接重放外传的请求细节。
