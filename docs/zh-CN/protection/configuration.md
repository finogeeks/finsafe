---
pageType: capability
---

<a id="修改设置并生效"></a>

# Agent 沙箱配置生效：从保存到新进程

[English](../../en/protection/configuration.md)

Agent 沙箱配置生效，需要完成所选 FinShield 入口的准备或策略选择步骤，再重新启动执行工具的进程。保存文件不会更新旧进程；用一次真实操作确认新规则。

DSH插件、OpenCode插件、Windows PII示例、macOS和Linux的CLI各有各的配置，不能互相替代

## 选你的入口 {#选择生效流程}

<a id="当前哪些入口已经公开"></a>

| 入口 | 在哪里改 | 改完要做什么 |
| --- | --- | --- |
| Windows独立安装（个人版桌面、CLI） | 这份安装的控制台，或它的Candidate文件。见[Windows步骤](configuration-windows.md) | 生成配置，完成准备和授权，结束旧的Agent进程，再从受保护的入口启动 |
| DSH插件，仅Windows | DSH里的FinShield页 | 按提示完成安装和授权，退出重开，再看新会话的保护状态 |
| OpenCode插件，仅Windows | **Settings > FinShield** | 按提示完成准备和授权，保存工作，退出重开。新的执行Host要显示受保护 |
| Windows外部PII示例 | 匹配版本的脱敏示例，加上所选安装的Candidate | 生成配置，完成网络和TLS授权，再刷新Inspector。见[PII示例的生效顺序](configuration-fields.md#保存之后怎样生效) |
| macOS、Linux个人CLI | 下一次`finsafe --policy`要用的wrapper YAML。见[macOS和Linux步骤](configuration-macos-linux.md) | 重新`run`或`self-confine`。这里没有`prepare`、`materialize`和热加载 |
| 托管、SaaS | 这次部署交付的管理员策略和接口 | 按这次部署的说明做。个人版或插件的结果不能用来验收它 |

Windows上，`candidate.yaml`保存你想要的设置，`effective.yaml`是生成出来给运行时用的。不要直接改Effective。个人版和各个插件的目录不同，先确认这次启动选中的是哪一份。目录见[各入口的配置位置](configuration-fields.md#已公开的入口)

你的入口没有公开的修改步骤时，去[获取帮助](../getting-started/troubleshoot.md#获取帮助)。不要试旧参数，也不要改生成的文件

## 设置走到了哪一步 {#每个状态能证明什么}

| 状态 | 说明什么 | 还要看什么 |
| --- | --- | --- |
| 已保存 | 想要的设置存下了。Windows上这份文件叫Candidate | 后面的生成或应用仍可能失败 |
| 已生成或已选中 | Windows生成了Effective，或macOS、Linux的启动选中了策略文件 | 文件在，不等于准备好了，也看不出旧进程加载的是哪一份 |
| 已准备 | 授权和准备做完了 | 哪个进程带着它启动。权限变了要重新准备 |
| 已看到结果 | Agent的真实操作出现了预期的文件或网络结果 | 只覆盖这次的操作、入口和版本 |

Windows的`prepare check`比较准备状态和所选的Effective。`result`是`same`才算对上，退出码0只说明查询跑完了。`result`和`differences`的读法见[CLI参考](../reference/cli-configuration.md#确认命令版本与配置目标)。目前没有一条命令能查出正在运行的Agent用的是哪一版策略

## 哪些进程会用上新设置 {#activation-scope}

保存不会改变已经在跑的进程。要重启的是执行工具的那个进程，也就是Host、服务端或CLI进程。只重开界面或新建聊天不够，新界面可能还连着旧的服务端

- **macOS、Linux个人CLI：** 保存之后，旧的`run`仍按旧策略写文件。新的`run`才用新策略，macOS上新的`self-confine`也可以
- **Windows控制台、插件和文件设置：** 生成配置、完成准备和授权之后，按指南退出重开，或重启受保护的服务端
- **Windows外部PII：** `app tls-inspector --refresh`之后，后续请求用新的内容设置，正在处理的请求保留原设置
- **已有的连接和远端任务：** 刷新成功，不说明旧连接已经关闭，也不说明远端任务已经停止。要让它们改变，按入口重连或重启

每一项的依据和还没测过的部分，见[已有进程、新进程与连接](configuration-fields.md#已有进程与连接)

## 确认设置已经变了 {#确认一项设置已改变}

用一个临时的测试会话。重启执行工具的进程，让Agent做一次允许的操作，再做一次受这条规则影响的操作，然后按[检查防护是否生效](verify.md#验证授权范围)看文件或接收端。模型只是口头拒绝、没有调用工具，这一项不算测过。要留下记录时，按[五步核对清单](configuration-fields.md#confirm-steps)做

## 弹出的确认各自批准什么 {#每次确认是在批准什么}

系统或FinShield的授权、Agent自己的工具确认、PII命中后的请求审批，是三个分开的决定，互相不能代替。沙箱配置好以后，Agent仍会按自己的规则再问。不要为了看设置生效而关掉Agent的确认。逐项对照见[每次确认批准什么](configuration-fields.md#每次确认批准什么)

## 应用失败后怎样处理 {#应用失败后怎样处理}

| 你看到的 | 怎么处理 |
| --- | --- |
| 保存或生成失败 | 留下原始错误，启动前先确认失败在哪一步。PII脚本存了Candidate、生成失败时，Effective仍是原内容。修正原因后重跑，或恢复对应的备份 |
| 还没准备，或准备结果不同 | 回到这次安装的授权入口，核对预期范围。Effective文件在还不够。不要为了通过检查而授权整个磁盘 |
| Inspector刷新失败，或报告未运行 | 保存和生成可能已经各自成功。“未运行”不会启动Inspector，也不说明已经授权。完成准备后正常从受保护入口启动 |
| 设置已保存，旧会话没变 | 核对选中的安装和进程，再重启、退出重开或刷新Inspector。反复保存或新开聊天不会让它生效 |
| Agent又来确认，或macOS、Linux启动失败 | Agent的确认照常处理。启动失败时留下策略路径和诊断，补上平台要求的前置条件。这里没有放宽约束的退路 |
| macOS、Linux的wrapper YAML解析失败 | 程序不会启动。修正这份文件，或用上一份有效的策略重新启动。不要用`allow_fallback: true`来启动。当时的报错见[macOS和Linux步骤](configuration-macos-linux.md) |

说不清怎么恢复时，带上脱敏后的版本、路径、各步结果和报错去[获取帮助](../getting-started/troubleshoot.md#获取帮助)

## 步骤和字段在哪里

<a id="windows-cli-configuration"></a><a id="edit-windows-candidate"></a><a id="prepare-windows-configuration"></a><a id="macos-与-linux-个人-cli"></a><a id="已测的-macos-序列"></a><a id="文件权限字段"></a><a id="网络与-pii-字段"></a><a id="资源字段"></a><a id="平台证据"></a><a id="保存之后怎样生效"></a>

| 你要找的 | 现在在这里 |
| --- | --- |
| Windows独立安装：找到配置、给测试目录加规则、完成准备并查询结果 | [Windows步骤](configuration-windows.md) |
| macOS和Linux个人CLI怎样生效，以及12月3日实测的结果 | [macOS和Linux步骤](configuration-macos-linux.md) |
| 各个字段的含义、各平台的资源记录、PII示例保存之后的顺序、版本说明和[一条历史提示](configuration-fields.md#版本与历史提示) | [配置字段与生效对照](configuration-fields.md) |

> **限制**
>
> - 2026-12-03的生效实测只做了macOS个人CLI、Codex host-network和Linux Docker里的`run`。Windows插件、Windows PII、托管、SaaS和公开linux-x64的Landlock没有在这次重测
> - 没有通用的热更新，也没有立刻撤销已在运行任务权限的结果
