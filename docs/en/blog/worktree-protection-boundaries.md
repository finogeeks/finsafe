# Does a separate worktree protect the main repository?

[中文](../../zh-CN/blog/worktree-protection-boundaries.md) · [Technical blog](README.md)

**A linked Git worktree separates checked-out files and staging state, but it does not impose permissions that protect the main repository.** Worktrees share repository metadata. Protection depends on what the actual Agent, tools and services can read or write, including that shared metadata.

<p class="blog-meta">Public-source analysis and existing records · 2026-12-07 · No new product trials</p>

## A second working directory still belongs to one repository

Git's [worktree manual](https://git-scm.com/docs/git-worktree) describes multiple checkouts attached to one repository. Each has its own `HEAD` and index. A linked worktree's `.git` file points to its administrative directory; that directory refers back to the common repository directory. The diagram is a **conceptual layout**, not a captured test repository.

```mermaid
flowchart LR
    A[Main working directory] --> G[Common Git directory]
    B[Agent linked working directory] --> P[Per-worktree administrative directory]
    P --> H[Own HEAD / index]
    P --> G
    G --> O[Shared objects]
    G --> R[Shared branch and tag refs / stash]
    G --> C[Shared config / default hooks]
```

The [repository-layout manual](https://git-scm.com/docs/gitrepository-layout) locates objects, refs, configuration and hooks under `$GIT_COMMON_DIR` when applicable. Moving a checkout does not change those files' OS permissions. The main working directory also remains an ordinary filesystem path; a process with permission to write it can address it directly, regardless of its current directory.

| State | Linked-worktree relationship | Consequence for an Agent task |
| --- | --- | --- |
| Checked-out files, index, `HEAD` | Separate checkout and staging state | Ordinary edits can proceed without replacing the main checkout's files or index |
| Objects | Shared object database | Commits/history use the same store; separate directories do not create separate object authority |
| Branch/tag refs and `refs/stash` | Generally shared; `refs/bisect`, `refs/worktree`, `refs/rewritten` are per-worktree exceptions | Ref or stash changes can affect what another checkout resolves or retrieves |
| Repository `config` | Shared by default | A repository-level change can affect later commands in another worktree |
| Hooks | Common hooks directory by default; location can be changed by configuration | An enabled hook can run when another user operation triggers it |

The refs/config distinctions come from Git's [sharing rules](https://git-scm.com/docs/git-worktree#_refs). The [hooks layout](https://git-scm.com/docs/gitrepository-layout) and [`core.hooksPath`](https://git-scm.com/docs/git-config#Documentation/git-config.txt-corehooksPath) describe where Git finds hooks. Sample hooks are disabled by default; the risk concerns a writer able to install an enabled hook or change the configuration that selects one.

## A shared setting can outlive the Agent's checkout

**Hypothetical example:** an Agent working in `task-copy` is allowed to write the common repository configuration. It changes a synthetic author email to `agent@example.invalid`. A later commit from the main checkout could pick up that shared value. Separate checked-out files do not prevent the effect because the changed object is common configuration. This example was not executed for this article.

A hook adds a different timing issue: if a writer can install an enabled hook or redirect the hooks path, code can be selected for a later Git operation. That operation may run outside the Agent's original process boundary. Deleting the task checkout or stopping the Agent would not by itself reverse a shared configuration change. This is an inference from Git's configuration and hook mechanisms, not a newly reproduced FinShield escape.

The [Fletch article referenced by #130](https://fletch.sh/blog/git-worktrees-vs-clones-for-ai-agents/) prompted the shared-state question. Its author's demonstrations and timing measurements belong to that environment. This article uses Git's official manuals for the mechanism and does not reproduce the demonstrations, borrow their benchmark as a FinShield result, or adopt a universal clone recommendation.

## Organization settings do not revoke write access

Git supports `extensions.worktreeConfig` and `git config --worktree` for worktree-specific configuration. They select where a setting lives; they do not stop a process with sufficient permissions from writing common configuration. Likewise, a separate branch name and Git's ordinary refusal to check out an already-used branch help coordinate work without becoming an OS access-control rule. See [worktree configuration](https://git-scm.com/docs/git-worktree#_configuration_file).

A separate clone can separate refs/config/hooks, but its filesystem permissions still matter. Git's [clone manual](https://git-scm.com/docs/git-clone) also distinguishes local hardlinks, `--no-hardlinks`, and `--shared` object borrowing. An alternate object store can retain a dependency on the source. “Another directory” and “independent writable metadata” are different properties; neither alone establishes that the Agent cannot access the original path or an external Git service.

For a coding task, decide which checkout, refs, configuration and hook locations the executor may change. Restricting the common directory also affects legitimate Git operations, which may need to write an index, lock, object or ref. A useful boundary must preserve the intended work while constraining the unwanted operation. The actual policy belongs in the existing [file-access guide](../protection/file-access.md) and [integration entry](../agents/README.md), rather than a second worktree setup recipe here.

## FinShield cross-worktree isolation remains unverified

The [#127 review](../reference/execution-boundaries-2026-12-07.md#worktree-evidence) explicitly leaves Windows, macOS and Linux cross-worktree metadata isolation **unverified**. The [canonical lifecycle page](../protection/lifecycle.md#worktree-metadata) owns that status. Neither a source mechanism nor an independent working directory supplies the missing enforcement result.

| Existing material | Supported scope | Worktree limit |
| --- | --- | --- |
| Windows plugin 0.11.87 [bundled defaults](../protection/defaults.md) | Broad `read_write` baseline plus named exceptions; running policy requires preparation/authorization | No default workspace-only or common-metadata isolation promise |
| [AppContainer](appcontainer-child-processes.md) and [Git Bash](msys-git-bash-compatibility.md), FinShield 0.11.72 | Recorded child/runtime and named Agent-entry behavior under their different configurations | Not paired common-ref/config access across two worktrees |
| [macOS](../reference/macos-verification-2026-12-03.md) and [Linux](../reference/linux-verification-2026-12-03.md), public archive 0.11.85 / executable 0.11.48 | Named file fixtures and policies; Linux Docker x64 still allowed undeclared reads without Landlock | File fixtures were not shared-metadata fixtures; they cannot establish cross-worktree enforcement |

No repository demonstration or isolation trial was added for this article. Use a worktree to organize parallel edits; rely on a selected, evidenced execution policy for permissions. The companion [plugin coverage](plugin-operation-coverage.md) and [built-in sandbox](built-in-sandbox-boundaries.md) articles explain why the executor and tool path still matter. [File and content protection](file-permissions-and-content-inspection.md) addresses the separate question of data leaving an accessible repository.
