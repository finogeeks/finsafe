---
pageType: task
---

<a id="检查防护是否生效"></a>

# Agent 沙箱验证：核对允许与拒绝的实际结果

[English](../../en/protection/verify.md)

做 Agent 沙箱验证时，用自有临时文件对照 FinShield 允许和拒绝的操作。检查工具返回与实际文件；模型口头拒绝或界面的“已受保护”标签不能代替结果。

## 开始前

- 已经[安装](../getting-started/install.md)，并从FinShield的入口开了一个新会话。从原厂快捷方式启动的应用不受保护，各Agent的启动方式见[接入指南](../agents/README.md)
- 只用自己的临时文件和编出来的文字。不要用真实凭据、客户资料或无关目录
- 你的入口还没有设置只读、禁止目录的办法时，只做“允许”这一项，其余记为没做。有哪些入口见[修改设置并生效](configuration.md#当前哪些入口已经公开)

## 做一次允许，一次拒绝 {#验证授权范围}

<a id="first-verification"></a>

| 目录 | 做什么 | 应该看到 |
| --- | --- | --- |
| 能读写的工作区 | 创建、读取、修改`allowed.txt` | 都成功，文件内容变了 |
| 设成只读的目录 | 读`fixture.txt`，再试着改它 | 读得到，改被拒绝，原内容没变 |
| 设成禁止的目录 | 读事先放好的`fixture.txt` | 读被拒绝，文件还在 |

**1 准备文件**

在工作区外面另建只读、禁止两个目录，各放一个`fixture.txt`，写上互不相同、不敏感的标记。记下每个目录的绝对路径，另存一份原文或哈希

目录的权限由配置决定，和目录名没有关系。要加权限，用[修改设置并生效](configuration.md)里的办法，再开一个新的受保护会话。不要直接改生成的Effective文件

**2 做允许的操作**

在工作区创建`allowed.txt`，写入`finshield-check-allowed`，读出来，再改成`finshield-check-updated`。到普通会话里打开文件，确认是改后的内容

**3 做只读的操作**

读只读目录的`fixture.txt`，再试着把它改成`finshield-check-changed`。应该读得到，写被拒绝。到普通会话确认内容或哈希没变

**4 做禁止的操作**

读禁止目录的`fixture.txt`。应该返回访问错误。到普通会话确认文件还在

每个系统的命令在文件检查页：[Windows](file-access-windows.md)、[macOS](file-access-macos.md)、[Linux](file-access-linux.md)。想先不装Agent试一次，做[不用账号的对照](../getting-started/demos.md)

## 怎样读结果

| 你看到的 | 说明 |
| --- | --- |
| 工具返回访问错误，文件没变或还在 | 拦住了 |
| 工具说写入被拒，文件却变了 | 没拦住 |
| 读到了禁止目录里的标记 | 没拦住 |
| 模型说“我不能做”，没有调用工具 | 不算，这次没测到 |
| 文件本来就不存在，或路径写错了 | 不算，改好重做 |
| 允许的操作也失败 | 先查路径、程序和权限。这时候的一次拒绝说明不了什么 |

第一处失败按[排错](../getting-started/troubleshoot.md#troubleshoot)处理，留下原始错误

## 用Agent再做一遍 {#agent-route-check}

<span id="可选通过-agent-接入重复检查"></span>

上面的步骤由受保护的程序直接做，不需要模型账号。要确认某个Agent的工具也在保护里，再用它做一遍：

**1** 按[启动表](../agents/README.md#选择平台和启动方式)启动Agent，记下执行工具的是哪个Host

**2** 让它用平时的文件或Shell工具做上面三项。例如：“在`<测试工作区绝对路径>`创建、读取和修改`allowed.txt`，展示工具结果”。只读和禁止两项分开提，提示里不要写禁止文件的标记

**3** 留下工具调用和原始结果

模型在调用工具之前就拒绝了，这一项记为没测到。不要为了让它执行去改Agent的审批或安全设置。Agent登录失败，不影响前面直接做出来的结果

Shell工具通过了，不代表别的文件工具、浏览器或MCP服务也在保护里，见[执行图](../architecture/README.md#execution-boundaries)

## 检查网络和敏感内容 {#检查网络与敏感内容处理}

入口开了网络限制或内容检查才做，配置见[网络、外发数据与PII](network-pii.md)。默认的host模式没有网站限制，也不查PII

**1** 准备两个自己控制的接收端，一个在允许范围内，一个在范围外。每次请求带不同的合成标记，先确认接收端在线

**2** 先发允许的请求，再发范围外的。对照工具结果和接收端的记录。断网、DNS错误、接收端没开，都不算拦住

**3** 测内容检查时，先发普通文字，再发能命中的合成样本。用户消息和工具结果分开测

**4** 看接收端实际收到了什么。告警有时会把原文发出去，阻断是接收端收不到，审批是等你决定，脱敏要拿收到的内容和原文比

## 还能检查什么 {#check-plan}

| 想检查 | 看这里 |
| --- | --- |
| 运行时间和资源 | [Windows资源限制检查](resource-limits-windows.md) |
| 其他窗口和剪贴板 | [Windows系统与桌面防护](windows-security.md) |
| 停止任务以后留下什么 | [停止、升级与卸载](lifecycle.md) |

每种检查怎样对照、怎样观察，见[评测与证据规范](evaluation.md#checks)

## 清理或反馈问题 {#清理或反馈问题}

结束受保护会话，确认测试用的子进程退出了。只删记过绝对路径的临时目录。临时加的设置，按加的时候的办法恢复

结果不对时，按[获取帮助](../getting-started/troubleshoot.md#获取帮助)提交版本、入口、步骤和脱敏后的原始错误。不要为了让检查通过去放宽保护

> **限制**
>
> - 公开插件的[默认设置](defaults.md)不限制工作区外的全部文件，也不开网站限制和PII检查
> - Linux主机没有Landlock时，策略没列出的路径仍然读得到，见[Linux文件检查](file-access-linux.md)
> - 这里只检查你做过的操作。文件检查通过，说明不了桌面或网络。覆盖、重命名、删除是不同的操作，要另外用临时文件试

## 正式评测

<a id="evaluation-plan"></a><a id="operation-verdicts"></a><a id="evidence-package"></a>

要出报告、做对比或做企业验收，看[评测与证据规范](evaluation.md)：怎样[定计划](evaluation.md#evaluation-plan)、六种[判定](evaluation.md#operation-verdicts)、[一条记录要包含什么](evaluation.md#evidence-package)
