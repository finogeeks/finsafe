---
pageType: capability
---

<a id="并行任务与git-worktree"></a>

# Agent 并行任务：共享资源与 worktree

[English](../../en/protection/lifecycle-parallel.md)

运行 FinShield 保护的 Agent 并行任务前，先核对共享文件、授权、状态、端口与服务。工作目录分开不会产生独立的沙箱身份；Git worktree 仍共用对象、引用和配置。需要依赖任务隔离时，先用可丢弃的数据核对具体资源。

## 并行任务需要明确边界 {#并行任务需要明确边界}

| 共享资源 | 并行运行之前要确定什么 |
| --- | --- |
| 文件和worktree | 给每个任务选合适的路径和文件规则。Git worktree分开的只是工作目录。它不会产生不同的沙箱身份，也不会拒绝访问另一条已经允许的路径 |
| Windows授权和安全域 | DSH运行说明写明：两份运行时目录用同一个用户和安全域ID时，授权是共用的，撤销这个ID会影响两边。ID不同时，授权各自独立。不要靠改ID的名字临时做出隔离，要用支持的部署流程 |
| Agent状态、依赖和缓存 | 检查两个任务是不是都能读写同一份状态。项目目录分开，共用的账号、缓存、插件、构建守护进程和MCP服务并没有分开 |
| 端口和外部服务 | 不同的服务器各用一个没被占用的本地端口，每个客户端连到它要连的那台受保护服务器。独立运行的浏览器、MCP或数据库服务，要单独检查规则有没有覆盖到 |
| 资源配额 | 确认配置里的限制作用在任务的Job或cgroup上，而不是作用在每个文件夹上。本地的进程限制不是租户并发限制，也不是费用预算，见[资源范围](resource-limits.md) |

公开记录没有检查过所有的并行组合、跨会话的依赖隔离和托管租户边界。要依赖任务之间的隔离时，先用可以丢弃的数据检查具体的共享资源

## Git worktree共享仓库元数据 {#worktree-metadata}

只把工作目录分开，建立不了隔离边界。Git的[worktree手册](https://git-scm.com/docs/git-worktree#_details)说明，关联检出的`.git`文件指向各自的管理目录，`commondir`再指向共享仓库。`HEAD`和index按worktree分开，objects和大部分refs是共享的。仓库配置默认共享，`extensions.worktreeConfig`能增加worktree专用的设置。[仓库布局说明](https://git-scm.com/docs/gitrepository-layout)还列出了公共hooks和对象存储

```mermaid
flowchart LR
    A[Worktree A：文件与 .git 指针] --> PA[管理目录 A：HEAD 与 index]
    B[Worktree B：文件与 .git 指针] --> PB[管理目录 B：HEAD 与 index]
    PA --> C[公共仓库：objects、共享 refs、config 与 hooks]
    PB --> C
```

任务如果能访问公共仓库，获准的Git操作可能影响共享的refs或配置，即使另一个检出里的普通文件不在允许写入的工作区里。这是Git布局带来的影响，不是已经观察到的FinShield逃逸

文件规则要覆盖解析后的元数据路径，也要覆盖每个检出目录。限制公共目录也可能挡住正常的Git操作。worktree专用配置和`git worktree lock`都不是操作系统的访问控制

[AppContainer、Git Bash与平台记录](../reference/execution-boundaries-2026-12-07.md#worktree-evidence)里，没有在FinShield下成对做的worktree元数据测试。这些记录只说明各自写明的进程和文件结果。所以在Windows、macOS和Linux上，跨worktree的元数据隔离都**未验证**，共用身份的插件默认配置也一样

以后要说明这种隔离有效，需要一次专门的测试：

- 准备一个一次性仓库和两个worktree
- 记下解析后的Git目录和公共目录、实际的进程身份和有效策略
- 用无害的共享ref和配置做测试数据
- 两件事都要看到：正常的Git工作能完成，应该被拒绝的元数据操作确实被拒绝
- 从主机一侧检查结果，失败的结果也留下

改用独立clone能去掉这种关联worktree的元数据结构。但凭据、服务和操作系统权限不会因此分开
