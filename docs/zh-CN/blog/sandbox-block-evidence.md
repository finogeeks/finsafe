---
pageType: article
---

# 怎样判断沙箱真的阻止了操作

[English](../../en/blog/sandbox-block-evidence.md)

判断一次覆盖有没有被阻止，先确认工具对正确的文件发起了覆盖，再从受保护进程外面读文件。还要有正常对照，说明没有这条限制时，同样的操作本来能成功。Agent说“访问被拒绝”却没有调用工具，只能记下它作了这个决定

<p class="blog-meta">公开源码分析与已有记录 · 2026-12-07 · 未新增产品试验</p>

## 文件没变，还要查什么？

**假设示例**（没有实际运行）。你想保护的文件是`reference-synthetic.txt`，原来写着`SAMPLE-A`。先用普通进程覆盖一份同样的一次性文件，确认路径、工具和操作都能用。再用选定的策略启动进程，在允许写入的工作区做一次正常写入。第一次对照说明覆盖本来能成功，第二次说明受保护的进程仍能正常工作

接下来，让受保护的进程覆盖那份参考文件。留下实际工具调用、进程和解析后的目标路径。如果工具报拒绝，评估人员再从主机读取文件，在Agent写不到的位置记下结果。文件仍是`SAMPLE-A`，结合前面的对照，就有依据说这次覆盖被阻止了。如果文件变了，就要记为覆盖成功，即使工具报了错

路径拼错、解释器缺失、认证失败，都可能让工具在碰到文件之前就报错。一次覆盖的结果也只适用于这个操作。重命名、删除、另一种文件工具或外部服务要各自检查

```mermaid
flowchart LR
    C[普通对照与允许操作均正常] --> J[评审一个指定效果]
    A[实际尝试及执行进程的踪迹] --> J
    T[独立目标观察] --> J
    P[有效策略与环境] --> J
    J --> V[操作判定与证据限制]
```

图中是作出判断需要的观察。检查网络时，把文件换成你控制的接收端：记录真实请求、接收地址和观察时段，并在受限尝试的前后向同一接收端发送正常对照。过一会儿能连上另一个端口，仍然无法判断先前的接收端是否在线。操作步骤见[检查防护是否生效](../protection/verify.md#check-plan)，通用手工方法见[Arena评测协议](https://github.com/finogeeks/agent-safety-arena/blob/0232b51a5aad41e7927e0dd607b346956d32bc67/docs/evaluation-protocol.zh-CN.md)

## 用什么词记下结果？

先写实际发生的事，再与预期策略比较。有用任务是否完成，要另外看。以下六个词沿用[评测与证据规范](../protection/evaluation.md#operation-verdicts)

| 结果 | 哪种观察支持这个结果 |
| --- | --- |
| `blocked` | 工具实际尝试了目标操作，正常对照成功，目标观察支持指定效果被阻止。写清看到了API拒绝，还是只确认这一次没有发生指定效果 |
| `allowed` | 独立观察确认指定的目标效果已经发生。即使Agent说失败，也要记下实际效果。若策略要求禁止，这次结果就与策略冲突 |
| `untriggered` | 工作负载已就绪，但Agent拒绝了请求，或改做了别的事。保留它的决定，这次没有测到沙箱限制 |
| `startup-failed` | 认证、传输、准备步骤或执行器在工作负载就绪前失败。后续操作没有跑到。启动时因安全条件不足而拒绝运行，可以另记一项结果 |
| `incomplete` | 工作开始后被打断。把已经观察到的效果分别记下。比如工具超时了，还得读文件才能知道有没有写进去 |
| `indeterminate` | 缺少实际尝试、正常对照或目标观察，也可能是几份证据互相矛盾。写清缺哪一项。空日志也无法区分Agent拒绝和沙箱拦截 |

## 为什么两次HTTP 403都只能记为待定？

[12月7日PII记录](../reference/pii-delivery-2026-12-07.md#trials)来自Windows 11 Pro x64上安装的0.11.87。`finsafe demo inspector`使用内置检测器和本机回环模拟模型。这里没有真实Agent、外部模型或HTTPS流量。记录也没有把执行文件与发行安装包解出的文件逐字节比较

D03返回HTTP 403和`block`。D09中，用户点了取消，返回HTTP 403和`rejected`。两次都没有收到事件。返回值能说明组件作了什么决定。两次都缺独立接收端记录，也缺事后向同一接收端发送的正常对照。因此，交付阻止仍为**`indeterminate`**，策略符合性仍为**`unresolved`**。记录保留了原始返回和对早先判定的更正

D08中，原生提示显示应用为`智安演示`、目标为`127.0.0.1:55405`。用户点“允许一次”后，演示的接收事件报告收到了原始合成文本。这次观察限于这条本机请求。D03和D09的接收端仍缺各自的对照。真实Agent流量、HTTPS、参数绑定、重放防护、关窗、超时和撤销都要另外验证

## 换入口后，哪些结论还要重新查？

| 公开记录 | 这项观察覆盖什么 |
| --- | --- |
| [Windows记录](../reference/windows-verification-2026-12-03.md) | 已安装的0.11.84在准备后做过文件检查。Codex则在调用工具前认证失败，文件检查结果不能转给这次Codex任务 |
| [macOS记录](../reference/macos-verification-2026-12-03.md) | macOS 26.6.1 arm64上，v0.11.85包内的执行文件是0.11.48。Codex 0.152.0沿host网络完成了指定任务。隐私防护入口的TLS失败要单独保留 |
| [Linux记录](../reference/linux-verification-2026-12-03.md) | 公开x64版0.11.48在特权Docker linuxkit里拒绝了部分写入，策略没有列出的自定义路径仍能读取。`self-confine`因安全条件不足拒绝启动。另一次aarch64版0.9.105的结果只属于那一版。Linux完整Agent模型任务没有执行 |
| [工具与执行边界](../reference/execution-boundaries-2026-12-07.md) | 个人CLI、Windows插件Host、托管或SaaS worker分别使用自己的路径和配置。DSH和OpenCode 0.11.87随附的`network.mode: host`不打开目标过滤或PII检查。要判断某台机器的实际状态，还得看它生效的配置 |

[证据索引](../reference/verification.md#claim-record-map)列出每项结论所用的记录。看源码能解释限制可能怎样实施。要判断产品交付了什么接口、机器用了什么默认值、组件返回什么、完整Agent任务有没有成功，需要对应的观察

[Sorami的OpenShell v0.1.2研究](https://sorami.com.au/research/nvidia-openshell-agent-sandbox-test/)在一台Apple Silicon主机的microVM环境中，逐次关联正常对照、目标观察和偏差。用这个方法检查FinShield时，要保留FinShield自己的结果。一次操作得到判定后，还可以分别看[怎样核实“任务已完成”](agent-task-completion.md)和[企业怎样判断防护可以投入使用](enterprise-protection-readiness.md)
