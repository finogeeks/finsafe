---
pageType: article
---

<a id="独立-worktree-能保护主仓库吗"></a>

<a id="独立worktree能保护主仓库吗"></a>

# Agent worktree 隔离：主仓库真的受保护了吗？

[English](../../en/blog/worktree-protection-boundaries.md)

<p class="blog-meta">公开源码分析与已有记录 · 2026-12-07 · 未新增产品试验</p>

Agent worktree 隔离为各检出目录分开文件、HEAD 和暂存区；对象和多数引用仍然共享，仓库配置及 hooks 默认也共享。在相同身份和生效策略下，切换 worktree 不会撤销进程对主工作目录的写权限。既要查检出文件，也要查共享 Git 数据的权限；现有 FinShield 记录还没有跨 worktree 元数据隔离的成对测试。

<a id="第二个工作目录仍属于同一个仓库"></a>

## 哪些是自己的，哪些是共用的？

按Git的[worktree手册](https://git-scm.com/docs/git-worktree)，一个仓库可以有多个检出目录。每个目录有自己的`HEAD`和index（暂存区）。linked worktree里的`.git`是一个文件，指向这份worktree的管理目录；管理目录再指向公共仓库目录。两个检出目录最终都指向同一个公共Git目录

```mermaid
flowchart LR
    A[主工作目录] --> G[公共 Git 目录]
    B[Agent 的 linked 工作目录] --> P[该 worktree 的管理目录]
    P --> H[自己的 HEAD / index]
    P --> G
    G --> O[共享 objects]
    G --> R[共享分支与标签 refs / stash]
    G --> C[共享 config / 默认 hooks]
```

[仓库布局手册](https://git-scm.com/docs/gitrepository-layout)列出了Git在哪些情况下从`$GIT_COMMON_DIR`读取对象、引用、配置和hooks。移动检出目录不会改变这些位置的读写权限

| 数据 | worktree怎样使用它 |
| --- | --- |
| 检出文件、index、`HEAD` | 每个worktree各有一份。正常编辑和暂存可以在自己的检出目录里完成，不需要替换主目录的文件或index |
| Objects（对象） | 提交和历史使用同一个对象库。两个检出目录访问的是同一份存储 |
| 分支、标签和`refs/stash` | 通常共享。修改后，另一份检出目录解析到的引用或取回的stash可能变化。`refs/bisect`、`refs/worktree`、`refs/rewritten`是各worktree独立的例外。见[引用共享规则](https://git-scm.com/docs/git-worktree#_refs) |
| 仓库`config` | 默认共享。修改仓库级配置，可能影响从另一个worktree运行的命令 |
| Hooks（由Git操作触发的程序） | 默认使用公共hooks目录，配置可以改变路径。样例hook默认没有启用。保护范围要包括实际启用的hook及决定其位置的配置，见[hooks目录](https://git-scm.com/docs/gitrepository-layout)和[`core.hooksPath`](https://git-scm.com/docs/git-config#Documentation/git-config.txt-corehooksPath) |

<a id="共享设置的影响可以晚于-agent-的工作"></a>

## 为什么任务结束以后，另一份检出仍可能受影响？

**假设示例**：Agent在`task-copy`里工作，而且有权改公共仓库配置。如果它把合成的作者邮箱改为`agent@example.invalid`，以后从主检出目录提交时，Git可能读到这个值。即使停止Agent、删掉任务的检出目录，公共配置里的值也还在

hooks同样可能在以后的Git操作中生效。执行那次操作的进程可能属于另一个用户，也可能在原Agent进程的边界外。因此，除了看检出文件，还要核对谁能改公共配置、启用的hooks和Git用来选择hooks的配置。这里根据Git机制解释权限范围，没有把它当作FinShield逃逸的实测结果

[Fletch关于worktree和clone的文章](https://fletch.sh/blog/git-worktrees-vs-clones-for-ai-agents/)用演示和耗时测量讨论共享状态。数值属于作者自己的环境。选择worktree还是clone，要看任务是否需要共享数据，以及谁有权写入

<a id="组织代码的设置不会撤销写入权限"></a>

## 分开配置以后，还要查哪些权限？

`extensions.worktreeConfig`和`git config --worktree`可以把某项配置保存在当前worktree。能写公共配置的进程仍然有这个权限。各自使用分支、Git通常拒绝在两个目录同时检出同一分支，也是在协调开发工作。实际的文件权限还要单独设置。见[worktree配置](https://git-scm.com/docs/git-worktree#_configuration_file)

单独clone可以分开refs、config和hooks。对象存储则要看clone方式：[Git clone手册](https://git-scm.com/docs/git-clone)区分了本地硬链接、`--no-hardlinks`和用`--shared`借用对象库。使用备用对象库时，新clone可能仍依赖源仓库。就算两份元数据完全分开，原仓库路径和外部Git服务仍按各自的权限控制访问

给编码任务定权限时，先列出执行者需要改哪些检出文件、refs、配置和hook位置。正常Git操作可能要写index、锁、对象或ref，限制公共目录也可能让正常工作失败。例如，如果任务要暂存修改，又要求主检出目录保持只读，就要分别检查任务目录里能否暂存，以及尝试编辑主目录里的测试文件后，它是否保持原样。选择策略见[文件访问](../protection/file-access.md)和[接入你的Agent](../agents/README.md)

<a id="finshield-跨-worktree-隔离仍未验证"></a>

## FinShield已有记录测到了哪里？

[执行边界记录](../reference/execution-boundaries-2026-12-07.md#worktree-evidence)没有在Windows、macOS或Linux上对两个worktree的共享元数据做过成对检查。跨worktree元数据隔离仍未验证。怎样检查并行任务的范围，见[并行任务与Git worktree](../protection/lifecycle-parallel.md#worktree-metadata)。停止任务、撤销权限和清理的区别见[停止、升级与卸载](../protection/lifecycle.md)

| 记录 | 适用范围 |
| --- | --- |
| [Windows插件默认防护](../protection/defaults.md) | 0.11.87随附的`read_write`基线可写范围较广，另有指定路径的例外。实际运行前还要准备和授权。不能从这份默认值推断只有工作区能写，或公共元数据已隔离 |
| [AppContainer](appcontainer-child-processes.md)和[Git Bash](msys-git-bash-compatibility.md) | FinShield 0.11.72在各自配置下记录了子进程、运行时和指定Agent入口。这里没有两份worktree之间访问公共ref或config的成对结果 |
| [macOS](../reference/macos-verification-2026-12-03.md)和[Linux](../reference/linux-verification-2026-12-03.md) | 公开v0.11.85归档里的执行文件是0.11.48。记录检查了特定文件和策略。Linux Docker x64环境没有Landlock，受测的未声明目录和合成凭据文件仍能读取。那些测试文件没有覆盖共享Git元数据 |

用worktree组织并行编辑时，要把执行者和所用策略一并查清，见[装了插件后哪些操作受保护](plugin-operation-coverage.md)和[已有内置沙箱还需要什么保护](built-in-sandbox-boundaries.md)。仓库数据能否被发送出去，要沿另一条路径看，见[文件权限与内容检查](file-permissions-and-content-inspection.md)
