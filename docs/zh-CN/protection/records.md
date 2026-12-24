---
pageType: capability
---

<a id="记录与诊断"></a>

# Agent 日志：FinShield 记录与诊断

[English](../../en/protection/records.md)

FinShield 的 Agent 日志与诊断记录只包含已启用来源上报的事件，并非每次操作的完整历史。空列表只说明本次查询没有返回事件；判断结果时，还要核对原始报错及实际文件、进程或接收端。

排查时先留住程序的原始结果，把原来的报错、版本和对应的操作放在一起看。模型拒绝执行、操作系统拒绝访问、策略分类出的拒绝、读日志失败，是四种不同的情况

版本、日期和哈希见[验证证据](../reference/verification.md)

## 按入口选择证据路径

| 平台与入口 | 从哪里开始 | 能看到什么，看不到什么 |
| --- | --- | --- |
| Windows个人CLI | 保存`run --json`的输出和stderr，留下这次安装打印的诊断日志位置，再核对实际的文件或进程结果。步骤见[在Windows采集一次记录](records-collect-windows.md) | 已安装的0.11.84给出了`windows_appcontainer`执行envelope。它的帮助说，默认的文件拒绝日志是尽力采集，不覆盖每一个API、子进程和操作，见[Windows系统与桌面防护](windows-security.md) |
| Windows桌面、DSH、OpenCode | 打开这个接入平时的状态页，留下它的反馈或诊断详情。DSH的[反馈链接](https://finshield.finogeeks.club/zh-CN/agents/dsh.html)会预先填好插件、版本和状态 | 状态页显示的是现在有没有保护，不是操作记录。这里不给**Protection history**（防护历史）菜单、按时间或应用筛选、事件详情这类界面路径，因为没有哪个版本的记录确认过它们 |
| Windows上已配置的Inspector | 用这次安装支持的请求和记录界面，再在你自己的接收端单独核对一次合成请求 | 要先满足[Inspector与留存条件](../architecture/inspector.md)。host网络插件的默认值不采集会话内容 |
| macOS个人CLI | 保存wrapper的`run --json`标准输出和stderr，再对采集到的envelope运行`explain`。步骤见[在macOS或Linux采集一次记录](records-collect-unix.md) | 0.11.48的Seatbelt记录里有backend、策略digest、超时和内部错误。audit和explain漏掉过一次实际的文件拒绝。现有记录没有确认过和Windows对等的历史界面，见[macOS记录](../reference/macos-verification-2026-12-03.md#记录资源与生命周期) |
| Linux个人CLI | 保存wrapper的`run --json`标准输出和stderr，以及相关的`probe --json`和`doctor`结果 | 公共0.11.48 linux-x64是在Docker linuxkit上测的，记录里有bubblewrap的backend和digest，`explain`没有分类出拒绝。这不是原生Linux的结果，也不是完整的Agent验收，见[Linux记录](../reference/linux-verification-2026-12-03.md#文件网络与进程检查) |
| macOS、Linux的桌面或插件 | 只用实际交付的接入说明里写明的证据界面 | 个人CLI的采集代替不了桌面日志页和会话历史，也管不到独立运行的浏览器和MCP服务 |
| 各平台托管、SaaS | 向部署管理员确认已经交付的执行记录、审计和导出、留存界面，以及需要的权限 | 个人版的路径和本机CLI文件只属于这一台安装。租户级审计权限和服务导出接口，按[企业交付范围](../enterprise/README.md)确认 |

不要照搬另一台安装的日志目录。插件、独立CLI和共用的Inspector，用的配置和身份可能各不相同。你这个进程打印出来的日志路径，比名字相像但属于别的实例的目录更有用

## 理解记录及其缺口

JSON怎样嵌套，随入口和版本变化。envelope是一次启动交回来的整包结果，digest是策略内容的摘要。把完整的envelope留着，不要假设每个入口都用同一套字段路径

| 字段或现象 | 用它回答什么 | 它回答不了什么 |
| --- | --- | --- |
| 时间、接入标记、目标 | 这条记录对不对得上这次合成操作 | 标记相同或时间接近，还不足以确定它属于哪个进程 |
| Backend、策略digest、fallback或degraded状态 | 这次启动报告了什么执行边界 | 文件还在，或保存的YAML哈希对得上，说的是磁盘上的文件。已经在跑的旧进程用的是什么策略，它回答不了 |
| wrapper和内部程序的退出状态、stdout、stderr | 程序有没有启动，返回了什么，原来的报错是什么 | 程序捕获错误以后，退出码仍可能是0。wrapper的退出状态不一定是内部程序的结果 |
| `timed_out`、`termination_reason` | 有没有报告超时或别的终止原因 | 测试里的子进程要单独检查。一个父进程的结果不是所有进程的状态 |
| 已分类的拒绝 | 哪个来源把哪一次尝试分类成了拒绝 | 被拒绝的操作不一定都会到达这个来源 |
| 允许的操作 | 对应的那次操作有没有真的成功 | 记录里可能没有逐条的操作事件，要核对文件或你自己的接收端 |
| 进程或应用归属未知 | 是不是缺少已知标记，或者对不上进程 | 归属未知就写未知。不要因为Agent开着，就把事件算到它头上 |
| 空列表，或来源读取失败 | 来源有没有打开、能不能访问，查的是不是这一台安装和这段时间 | 没有匹配事件，和来源打不开或读取失败，是两种情况。两种情况下，有风险的操作都可能发生过 |

文件工具还没执行，Agent就认证失败了，这时工具并没有被拒绝。转发之前出现的TLS错误是连接失败，不是核对过的PII拦截。先把尝试的操作、原来的报错和你单独核对的结果对上，再下结论

## 其他内容在哪里

<a id="采集一项合成操作"></a>
<a id="windows-个人-cli"></a>
<a id="macos-与-linux-个人-cli"></a>
<a id="留存删除与分享"></a>

| 想做什么 | 页面 |
| --- | --- |
| 在Windows个人CLI上采集一次记录 | [在Windows采集一次记录](records-collect-windows.md) |
| 在macOS或Linux个人CLI上采集一次记录 | [在macOS或Linux采集一次记录](records-collect-unix.md) |
| 了解记录的留存和删除，整理要分享的支持资料 | [记录的留存与分享](records-retention.md) |
