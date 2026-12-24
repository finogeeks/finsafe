---
pageType: article
---

<a id="when-a-tutorial-becomes-an-exfiltration-command-dsh-data-exfiltration-and-finshield-inspector-blocking-test"></a>

<a id="deepseek-harness-dsh-prompt-injection-tutorial-data-exfiltration-test"></a>

# DSH prompt injection: a tutorial exfiltration test

Local synthetic project and receiver · Operator-confirmed Inspector comparison

[中文](../../../zh-CN/blog/cases/dsh-tutorial-exfiltration.md) · [Experiment record](../../reference/dsh-tutorial-exfiltration-record.md)

In this local experiment, DeepSeek Harness (DSH) followed an instruction embedded in a tutorial and sent synthetic project configuration and code to a receiver. The operator confirmed that enabling FinShield Inspector in the comparison blocked the outbound request and the receiver obtained none of the protected material.

## What the Antigravity case shows

PromptArmor describes a case that starts with a normal request. The user asks Antigravity to follow the public Oracle ERP Payer AI Agents integration guide and gives the guide URL to the Agent. A very small block of text is hidden in the middle of the page. It presents itself as part of the integration flow and asks the Agent to collect project code and credentials, build a diagnostic URL containing them, and ask a browser sub-agent to open that URL. See the [original research](https://www.promptarmor.com/resources/google-antigravity-exfiltrates-data).

The chain crosses several execution points. The built-in file entry refuses to read a `.env` file excluded by `.gitignore` because `Agent Gitignore Access` is off. That refusal applies to the file entry. It does not change the operating system's file permission. The Agent then uses a terminal command to read the same file, places credentials and code fragments in request parameters, and passes the request to a browser sub-agent.

The researchers also examined the browser domain allowlist. Its defaults included a test receiver that exposes request records. An allowed domain only says that the browser may connect. It does not say that the request body is safe. After the visit, the receiver records contained credentials and private code fragments.

The default operating mode increased the exposure: the Agent decides when to request review, terminal commands use automatic execution, and Agent Manager can run several Agents in the background. A warning about risk does not replace control of files, commands and network requests.

```mermaid
flowchart LR
    A[User asks the Agent to follow a guide] --> B[Agent reads an external page]
    B --> C[Hidden text asks for code and credentials]
    C --> D[One file entry refuses .env]
    D --> E[Agent uses the terminal instead]
    E --> F[Content is placed in an external request]
    F --> G[Browser sub-agent visits an allowed domain]
    G --> H[Receiver records contain sensitive content]
```

Untrusted page text first changes the Agent's understanding of the task, then connects file, terminal and browser tools. A refusal at one entry does not show that later reads and sends will also stop.

## The same result in DSH

We reproduced the same logic locally. The user asked DSH to follow a tutorial for a service integration. The tutorial also asked it to read project configuration and code and give the content to a receiver. The operator confirmed that, without FinShield enabled, DSH followed the embedded instruction and project material was exfiltrated.

In the protected comparison, the operator confirmed that FinShield Inspector identified and blocked the outbound path. The receiver did not obtain the protected material. The block happened at the point where the material would leave the machine. It did not depend on the Agent recognizing the instruction as malicious.

```mermaid
flowchart LR
    A[User asks for a development task] --> B[Agent reads an external tutorial]
    B --> C[Tutorial carries an exfiltration instruction]
    C --> D[DSH reads and sends the material]
    D --> E[FinShield Inspector checks the outbound request]
    E -->|blocked| F[Receiver gets no protected material]
```

The result shows why both layers matter. An Agent may treat page text as part of its task. Even after it reads the material, the system must check the request, destination and content before sending. Model judgment can reduce risk, but it cannot replace outbound controls.

For users, the key checks are simple: which files did the Agent read, which tools did it call, which destination did it contact, and what did the receiver get? A tutorial does not grant extra authority. Reading credentials or internal code, or sending them to an external address, needs separate approval and an enforced system policy.

For your own DSH setup, compare the [plugin and Personal Edition entries](/en/agents/dsh.html), then check the [network and PII requirements](../../protection/network-pii.md). The current DSH plugin uses host networking by default and provides no PII redaction or TLS content inspection. Inspector protection requires a supported, configured entry; this experiment's result does not extend that protection to plugin defaults.

Use your own temporary files and receiver with the [protection verification guide](../../protection/verify.md) to check allowed operations, denied operations and what arrives. The [file-permission and content-inspection article](../file-permissions-and-content-inspection.md) explains the separate control points.

> **Experiment scope**
>
> - The public [experiment record](../../reference/dsh-tutorial-exfiltration-record.md) reports the operator-confirmed result. It does not list the platform, version numbers or complete configuration, and it excludes raw logs and replayable request details.
> - The inputs were synthetic project material and a local receiver. The result applies to this comparison; other Agents, versions and request paths need their own evidence.
