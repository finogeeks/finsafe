---
pageType: task
---

<a id="在macos和linux上让一条策略生效"></a>

# Agent CLI 策略生效：macOS 与 Linux 的重启检查

[English](../../en/protection/configuration-macos-linux.md)

让 Agent CLI 策略生效，先修改下一次 `finsafe --policy` 启动所选的 wrapper YAML，再启动新进程。对比启动时的 `digest=` 与实际文件读写结果。

`finsafe prepare`只用于Windows。这里没有准备、生成和热加载的命令：保存文件不会改变已经在跑的进程。哪些进程会用上新设置，见[修改设置并生效](configuration.md#activation-scope)

## 开始前

- 策略里写`program_mode: short-lived`时用`run`，写`interactive`时用`self-confine`。一种模式的结果，不能当成另一种模式的结果
- 从策略允许写入的工作目录启动。工作目录不在策略里时，macOS上`getcwd`返回`Operation not permitted`
- 要比的是启动时打印的`digest=`。文件在不在、YAML文件的哈希，都不是运行时的摘要
- Linux上，把`finsafe-helper`、`finsafe-supervisor`、`finsafe-landlock-shim`和主程序放在一起，并按所用的配方准备好bubblewrap、namespace、Landlock、seccomp和cgroup
- 公开的Linux包是x86_64。不要把macOS上Seatbelt的结果当成Linux的结果

## 步骤

**1 用可写的策略启动一次**

把自己的目标目录写进`filesystem.read_write_paths`，用下面两条命令里和策略模式对应的那一条启动。记下打印出来的`digest=`，确认程序能写这个目录

```sh
finsafe --policy /path/to/wrapper.yaml run -- <program>
finsafe --policy /path/to/wrapper.yaml self-confine -- <program>
```

**2 改成只读并保存**

只把目标路径从`read_write_paths`移到`read_only_paths`，保存文件。这时还在跑的那个进程仍按旧策略工作，仍能写这个目录

**3 用同一个文件重新启动**

再启动一次，对比新的`digest=`，然后读一次、写一次这个目录

## 应该看到什么

下面是2026-12-03在公开[v0.11.85](https://github.com/finogeeks/finsafe/releases/tag/v0.11.85)包里的`finsafe 0.11.48`上测到的结果。完整的摘要值、主机和包的哈希在[macOS记录](../reference/macos-verification-2026-12-03.md#配置生效)和[Linux记录](../reference/linux-verification-2026-12-03.md#配置生效)

| 操作 | macOS | Linux（公开x64包，Docker linuxkit） |
| --- | --- | --- |
| 保存之后，旧进程再写目标 | 写入成功 | 写入成功 |
| 新的`run`写目标 | 被拒绝，报`Operation not permitted`。目标仍可读，工作区仍可写，`digest=`变了 | 被拒绝，报`Read-only file system`。目标仍可读，工作区仍可写，`digest=`变了 |
| 新的`self-confine`写目标 | 被拒绝，报`Operation not permitted`，读取仍成功 | 每次都在启动时失败关闭：wrapper退出码3，`landlock policy was only partially enforced` |
| 读一个策略没有列出的已有文件 | 读取失败，报`Operation not permitted` | **读取成功**。这个客户机没有Landlock，这不算拒绝读取生效 |
| 用一份写坏的YAML启动 | 程序没有启动：wrapper退出码2，`YAML syntax error: did not find expected ',' or ']'`，没有子进程文件。换回上一份有效的策略后恢复 | 相同 |

“策略没有列出”指所选策略里没有这条路径，不是这个文件没人用。在macOS上把它的父目录列成只读之后，同一个文件可以读

macOS上还用已登录的Codex CLI 0.152.0做了同一次变更：`finsafe --policy`的host-network `run`包住`codex exec`，可写策略下Agent写入了目标，换成只读策略重新启动后，Agent的`cat`成功，写入报`Operation not permitted`，`digest=`和直接用shell启动的两次一致。那次调用用了Codex文档里的`--dangerously-bypass-approvals-and-sandbox`，让工具在FinShield的边界里执行，不用Codex自带的沙箱。这个标志不是FinShield的设置，不要用它来关掉Agent的确认

这条个人CLI路径上，没有出现系统或FinShield的授权提示，也没有出现请求或内容的审批界面。Linux上的这组测试没有用Agent CLI

Linux上启动时报`Device or resource busy`，是调用它的shell还留在根cgroup里。这是启动失败，不是文件或网络被拒绝，处理办法见[Linux文件检查](file-access-linux.md)

> **限制**
>
> - 保存文件不会重新加载已经在跑的进程。要新的`run`，或macOS上新的`self-confine`
> - 这份公开的linux-x64客户机没有Landlock和seccomp：策略没有列出的文件仍可读，`self-confine`失败关闭
> - YAML解析失败时，不要用`allow_fallback: true`来启动。见[应用失败后怎样处理](configuration.md#应用失败后怎样处理)
