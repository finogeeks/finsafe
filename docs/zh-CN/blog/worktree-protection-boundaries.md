# 独立 worktree 能保护主仓库吗？

[English](../../en/blog/worktree-protection-boundaries.md) · [技术博客](README.md)

**Git linked worktree 将检出的文件和暂存状态分开，但不会施加保护主仓库的权限。** 多个 worktree 共享仓库元数据。保护范围取决于实际 Agent、工具和服务能够读写什么，其中也包括共享元数据。

<p class="blog-meta">公开源码分析与已有记录 · 2026-12-07 · 未新增产品试验</p>

## 第二个工作目录仍属于同一个仓库

Git 的 [worktree 手册](https://git-scm.com/docs/git-worktree)说明，一个仓库可以关联多个检出目录，每个目录有自己的 `HEAD` 和 index。linked worktree 中的 `.git` 文件指向其管理目录，该目录再关联公共仓库目录。下图是**概念布局**，不是采集自新建测试仓库的结果。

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

[仓库布局手册](https://git-scm.com/docs/gitrepository-layout)说明，在适用时 objects、refs、配置和 hooks 使用 `$GIT_COMMON_DIR` 中的对应位置。移动检出目录不会改变这些文件的操作系统权限。主工作目录也仍是普通文件路径；有权写入它的进程可以直接访问，不受当前工作目录位置限制。

| 状态 | linked worktree 之间的关系 | 对 Agent 任务的影响 |
| --- | --- | --- |
| 检出文件、index、`HEAD` | 检出目录及暂存状态分开 | 常规编辑可以不替换主检出目录的文件或 index |
| Objects | 共享对象库 | 提交和历史使用同一存储；分开目录不会产生独立的对象操作权限 |
| 分支、标签 refs 和 `refs/stash` | 通常共享；`refs/bisect`、`refs/worktree`、`refs/rewritten` 是各 worktree 独立的例外 | ref 或 stash 变化可能影响另一检出目录解析或取回的内容 |
| 仓库 `config` | 默认共享 | 仓库级修改可能影响另一 worktree 后续执行的命令 |
| Hooks | 默认使用公共 hooks 目录；配置可以改变位置 | 已启用的 hook 可在另一用户操作触发时运行 |

refs 与配置的区别见 Git 的[共享规则](https://git-scm.com/docs/git-worktree#_refs)。[Hooks 布局](https://git-scm.com/docs/gitrepository-layout)及 [`core.hooksPath`](https://git-scm.com/docs/git-config#Documentation/git-config.txt-corehooksPath)说明 Git 去哪里查找 hook。示例 hooks 默认未启用；这里讨论的是有权安装已启用 hook 或修改选择路径配置的写入者。

## 共享设置的影响可以晚于 Agent 的工作

**假设示例：** Agent 在 `task-copy` 工作，并有权写公共仓库配置。它将合成的作者邮箱改为 `agent@example.invalid`。随后从主检出目录提交时，可能使用该共享值。分开的检出文件无法阻止这种影响，因为被修改的是公共配置。本篇没有执行这个示例。

Hook 还涉及不同的触发时点：如果写入者能够安装已启用 hook 或重定向 hooks 路径，就能为后续 Git 操作选择要执行的代码。后续操作可能运行在 Agent 原来的进程边界之外。删除任务检出目录或停止 Agent，本身不会撤销公共配置修改。这是依据 Git 配置和 hook 机制的推论，不是新复现的 FinShield 逃逸。

[#130 引用的 Fletch 原文](https://fletch.sh/blog/git-worktrees-vs-clones-for-ai-agents/)提出了共享状态问题。作者的演示和耗时测量属于其环境。本篇依据 Git 官方手册解释机制，不复现演示、不将其基准当作 FinShield 结果，也不采用通用的 clone 推荐。

## 组织代码的设置不会撤销写入权限

Git 提供 `extensions.worktreeConfig` 与 `git config --worktree` 保存各 worktree 的配置。它们选择设置存在哪里，不能阻止权限充分的进程写公共配置。同样，独立分支名和 Git 通常拒绝重复检出已使用分支的规则有助于协调工作，但不会成为操作系统访问控制。参见 [worktree 配置](https://git-scm.com/docs/git-worktree#_configuration_file)。

独立 clone 可以分开 refs、config、hooks，文件系统权限仍然重要。Git 的 [clone 手册](https://git-scm.com/docs/git-clone)还区分本地硬链接、`--no-hardlinks` 与 `--shared` 借用对象库。使用备用对象库时可能仍依赖源仓库。“另一个目录”与“独立可写元数据”是不同属性；两者本身都不能证明 Agent 无法访问原路径或外部 Git 服务。

对于编码任务，需要决定允许执行者修改哪些检出文件、refs、配置与 hook 位置。限制公共目录也会影响正常 Git 工作，因为正常操作可能需要写 index、锁、对象或 ref。可用的边界应当在约束不需要的操作时，保留预期工作能力。实际策略由既有[文件访问指南](../protection/file-access.md)及[接入入口](../agents/README.md)维护，本篇不另建 worktree 配置流程。

## FinShield 跨 worktree 隔离仍未验证

[#127 审阅](../reference/execution-boundaries-2026-12-07.md#worktree-evidence)明确保留 Windows、macOS、Linux 跨 worktree 元数据隔离**未验证**的状态。[规范生命周期页面](../protection/lifecycle.md#worktree-metadata)维护这一结论。源码机制和独立工作目录都不能补上缺失的强制执行结果。

| 现有材料 | 能支持的范围 | Worktree 限制 |
| --- | --- | --- |
| Windows 插件 0.11.87 [随包默认值](../protection/defaults.md) | 较广的 `read_write` 基线及具体例外；运行策略还需准备及授权 | 不承诺默认仅工作区可访问或公共元数据隔离 |
| FinShield 0.11.72 [AppContainer](appcontainer-child-processes.md) 与 [Git Bash](msys-git-bash-compatibility.md) | 各自配置下的子进程、运行时及指定 Agent 入口记录 | 没有两个 worktree 之间公共 ref/config 访问的成对记录 |
| 公开归档 0.11.85 / 可执行文件 0.11.48 的 [macOS](../reference/macos-verification-2026-12-03.md) 与 [Linux](../reference/linux-verification-2026-12-03.md) | 指定文件夹具和策略；Linux Docker x64 没有 Landlock，未声明读取仍成功 | 文件夹具不是共享元数据夹具，不能证明跨 worktree 强制隔离 |

本篇没有新增仓库演示或隔离试验。可以用 worktree 组织并行编辑；权限则依赖所选执行策略及其证据。[插件覆盖](plugin-operation-coverage.md)与[内置沙箱](built-in-sandbox-boundaries.md)两篇文章解释执行者和工具路径为何仍然重要。[文件与内容保护](file-permissions-and-content-inspection.md)讨论可访问仓库中的数据离开本机这一独立问题。
