---
pageType: task
---

<a id="首次使用排错"></a>

# Agent 沙箱故障排查：从实际报错定位问题

[English](../../en/getting-started/troubleshoot.md)

<a id="troubleshoot"></a>

做 FinShield 的 Agent 沙箱故障排查，先定位安装、授权、Agent 登录、工具或网络中的失败环节。按对应现象检查；仍未解决时，保留原始错误并[获取帮助](#获取帮助)。

1. [命令找不到、版本不对或起不来](#command)
2. [授权反复弹出，或保存后没变化](#authorization)
3. [Agent登不上，或调不了模型](#login)
4. [证书或代理报错，包括`UnknownIssuer`](#certificate)
5. [Agent里的工具失败了（shell、Git、依赖或MCP）](#tool)
6. [网站打不开，或敏感原文发出去了](#website)
7. [更新后没变化，或起不来](#update)
8. [退出后进程、文件或授权还在](#exit)
9. [有报错，但没有拒绝记录](#no-record)

排错时记住三件事：

- 留着原来的报错、版本号和上一份能用的配置
- 一次只改一处，改完重新试
- 该成功的还是失败，或者该拦的没拦住，就停下来[获取帮助](#获取帮助)，不要靠放宽权限让它通过

## 命令找不到、版本不对或起不来 {#command}

- 确认安装包和你的系统、CPU架构对得上，整套文件都在
- Windows：看准备是否完成，见[Windows安装](install.md#windows)
- macOS、Linux：运行`./finsafe probe`和`./finsafe doctor`，留着输出，见[macOS安装](install.md#macos)、[Linux安装](install.md#linux)
- 程序启动之前helper、YAML或cgroup报错，是没启动成功，不是操作被拦

好了的标志：要运行的程序真的启动了

## 授权反复弹出，或保存后没变化 {#authorization}

- 先分清弹出来的是哪一种确认：[FinShield授权、Agent工具确认、内容审批](../protection/configuration.md#每次确认是在批准什么)是三件事
- 核对改的是不是正在用的那份配置和那个身份，再按[应用失败后怎样处理](../protection/configuration.md#应用失败后怎样处理)做
- 新开聊天或重新打开TUI，后面可能还是旧进程

好了的标志：新启动的受保护Host或server用上了你要的设置

## Agent登不上，或调不了模型 {#login}

- 先照Agent自己的文档，从普通入口登录、调一次模型
- 再从受保护入口试一次，两次的结果分开记，见[检查一次任务并处理失败](../agents/README.md#检查一次任务并处理失败)
- 只检查登录必需的账号状态路径。不要把凭据抄进测试文件，也不要放开整个主目录
- 还是不行，留着原报错和版本，去[获取帮助](#获取帮助)

## 证书或代理报错，包括`UnknownIssuer` {#certificate}

- 确认请求实际走的是哪条检查路径，对照这个入口的[TLS前提](../protection/network-pii.md#request-checks)
- 核对证书设置，以及客户端是否信任这张证书。不要关掉证书验证
- 文档里没有对应的修法时，留着原报错，去[获取帮助](#获取帮助)
- macOS快捷入口已有TLS失败的记录，这不是敏感内容被拦

好了的标志：证书验证开着，一条普通的测试请求能从这条路径通过

## Agent里的工具失败了（shell、Git、依赖或MCP） {#tool}

- 找出实际执行的是哪个工具程序，以及它用到的运行时、库、工作目录和缓存目录，见[找到实际执行工具的进程](../agents/README.md#找到实际执行工具的进程)
- 只通过受支持的设置放开必需的路径，敏感样本保持禁止访问
- 找得到工具、`--version`能跑、连得上外部daemon，都不算修好

好了的标志：允许的操作能做，该拦的仍然拦住

## 网站打不开，或敏感原文发出去了 {#website}

- 按[目标、TLS、检测、动作、脱敏](../protection/network-pii.md#request-checks)的顺序查
- 看接收端日志。测试前后各发一次普通请求做对照
- 分清是哪一种：host模式、策略拒绝、DNS或断网、检测器出错、策略允许原文转发
- 不该送达的原文到了，就是失败，把结果留下

## 更新后没变化，或起不来 {#update}

- 插件版本和原生程序版本分开看
- 按这个入口的更新步骤做，完整退出再打开，见[升级与卸载](../protection/lifecycle.md#升级与卸载)
- 不要混用其他版本的helper或配置。没有通用的降级办法

好了的标志：新进程报出你选的版本，首次检查和这项任务的检查都重做过

## 退出后进程、文件或授权还在 {#exit}

- 停止、禁用、撤销授权、卸载是四件事，各管各的，见[会话、停止与清理](../protection/lifecycle.md)
- 父进程退出，子进程不一定跟着退出，要单独检查这次任务的子进程。macOS、Linux用host网络时也一样
- 不要删还在用的程序
- 文件和第三方凭据另外处理

## 有报错，但没有拒绝记录 {#no-record}

- 把原来的输出存下来
- 另外检查文件或接收端的实际结果
- 按[理解记录及其缺口](../protection/records.md#理解记录及其缺口)看这个入口会漏记什么

记录是空的，或者写着`No classified sandbox denials found in the attestation`，仍以你看到的系统拒绝为准

## 获取帮助 {#获取帮助}

先到[记录与诊断](../protection/records.md)找这个平台的记录，摘一小段并脱敏。没有记录或记录是空的，也把原来的报错留着

到[GitHub Issues](https://github.com/finogeeks/finsafe/issues/new/choose)反馈，写上：

- 产品版本
- 操作系统和CPU架构
- Agent名称和版本（不是Agent就写被测程序的版本）
- 从哪个入口启动的
- 步骤、预期结果和实际结果
- 脱敏后的报错或日志

不要发真实的客户资料、密钥、会话令牌或完整的敏感对话。敏感的安全问题，走已有的Finogeeks支持渠道
