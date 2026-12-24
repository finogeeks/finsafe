---
pageType: article
---

<a id="does-a-separate-worktree-protect-the-main-repository"></a>

<a id="worktrees-and-the-main-repository"></a>

# AI agent worktree isolation: what Git still shares

[中文](../../zh-CN/blog/worktree-protection-boundaries.md)

<p class="blog-meta">Public-source analysis and existing records · 2026-12-07 · No new product trials</p>

AI agent worktree isolation separates each checkout’s files, HEAD and staging index while sharing repository objects and most refs. Repository configuration and hooks are shared by default. Under the same identity and effective policy, moving to a worktree does not revoke write access to the main checkout. Check permissions on both checkout files and shared Git data; the existing FinShield records contain no paired cross-worktree metadata isolation test.

<a id="a-second-working-directory-still-belongs-to-one-repository"></a>

## What belongs to one worktree, and what is shared?

Git's [worktree manual](https://git-scm.com/docs/git-worktree) describes how one repository can contain multiple checkouts. Each has its own `HEAD` and index, where Git stages changes. In a linked worktree, `.git` is a file pointing to that worktree's administrative directory. The administrative directory refers back to the common repository directory. Both checkouts lead back to the same common Git directory.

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

The [repository layout manual](https://git-scm.com/docs/gitrepository-layout) describes when Git reads objects, references, configuration, and hooks from `$GIT_COMMON_DIR`. Moving a checkout does not change the permissions on those locations.

| Data | How the worktrees use it |
| --- | --- |
| Checked-out files, index, and `HEAD` | Each worktree has its own. Normal edits and staging can proceed in one checkout without replacing the main checkout's files or index. |
| Objects | Commits and history use a shared object database. Both checkouts access the same store. |
| Branches, tags, and `refs/stash` | These are generally shared. A change can affect which ref the other checkout resolves or which stash it retrieves. The per-worktree exceptions are `refs/bisect`, `refs/worktree`, and `refs/rewritten`. See Git's [ref sharing rules](https://git-scm.com/docs/git-worktree#_refs). |
| Repository `config` | It is shared by default. Repository-level changes can affect commands run in another worktree. |
| Hooks, the programs triggered by Git operations | The hooks directory is shared by default, and configuration can select a different path. Sample hooks are disabled by default. Include enabled hooks and the configuration that selects their location when checking permissions. See [Hooks in the repository layout](https://git-scm.com/docs/gitrepository-layout) and [`core.hooksPath`](https://git-scm.com/docs/git-config#Documentation/git-config.txt-corehooksPath). |

<a id="a-shared-setting-can-outlive-the-agents-checkout"></a>

## Why can another checkout be affected after the task ends?

**Hypothetical example.** An Agent working in `task-copy` has permission to change the common repository configuration. If it sets a synthetic author email to `agent@example.invalid`, a later commit from the main checkout could pick up that value. Stopping the Agent and deleting the task checkout would leave the value in the common configuration.

Hooks can also take effect in a later Git operation. The process that runs that operation may belong to another user or sit outside the original Agent's process boundary. Alongside the checked-out files, review who can write to the shared configuration, the enabled hooks, and the configuration that selects them. This follows from Git's behavior. The example supplies no experimental result about a FinShield escape.

[Fletch's article about worktrees and clones](https://fletch.sh/blog/git-worktrees-vs-clones-for-ai-agents/) uses demonstrations and timing measurements to explore shared state. Its numbers describe the author's environment. The choice between a worktree and a clone depends on what the task needs to share and who may write it.

<a id="organization-settings-do-not-revoke-write-access"></a>

## Which permissions still matter after you separate configuration?

With `extensions.worktreeConfig` and `git config --worktree`, a setting can live in an individual worktree. A process with permission to write the common configuration retains that permission. Separate branch names and Git's usual refusal to check out the same branch twice also help coordinate development. File permissions are a separate control. See [Worktree configuration](https://git-scm.com/docs/git-worktree#_configuration_file).

A separate clone can separate refs, configuration, and hooks. Object storage depends on how the clone was made. The [Git clone manual](https://git-scm.com/docs/git-clone) distinguishes local hardlinks, `--no-hardlinks`, and object borrowing with `--shared`. A clone using an alternate object store may still depend on the source repository. Even with entirely separate metadata, the original repository path and any remote Git service each have their own access controls.

For a coding task, identify which checked-out files, refs, configuration, and hook locations the executor needs to modify. Normal Git operations may have to write an index, lock, object, or ref. Restricting the common directory can break normal work as well. For example, suppose the task must stage changes while the main checkout stays read-only. Check both that staging works in the task checkout and that a test file in the main checkout stays unchanged after an attempted edit. To choose the policy, see [File access](../protection/file-access.md) and [Connect your Agent](../agents/README.md).

<a id="finshield-cross-worktree-isolation-remains-unverified"></a>

## What has FinShield tested?

The [execution boundary record](../reference/execution-boundaries-2026-12-07.md#worktree-evidence) contains no paired check of access to shared metadata from two worktrees on Windows, macOS, or Linux. Cross-worktree metadata isolation remains unverified. For parallel task scope, see [Parallel tasks and Git worktrees](../protection/lifecycle-parallel.md#worktree-metadata). For the differences between stopping a task, revoking access, and cleaning up, see [Stop, update and uninstall](../protection/lifecycle.md).

| Record | Scope |
| --- | --- |
| [Windows plugin defaults](../protection/defaults.md) | The `read_write` baseline bundled with 0.11.87 is broad, with named exceptions. Runtime permissions need preparation and authorization. The defaults do not establish a workspace-only writable scope or isolation of shared metadata. |
| [AppContainer](appcontainer-child-processes.md) and [Git Bash](msys-git-bash-compatibility.md) | FinShield 0.11.72 records child processes, runtimes, and named Agent entries under their respective configurations. There were no paired checks of common refs or configuration from two worktrees. |
| [macOS](../reference/macos-verification-2026-12-03.md) and [Linux](../reference/linux-verification-2026-12-03.md) | The public v0.11.85 archives contained executable 0.11.48. These records covered particular files and policies. The Linux Docker x64 environment lacked Landlock. The tested undeclared directory and synthetic credential file remained readable. The test files did not cover shared Git metadata. |

When organizing parallel edits with worktrees, check both the executor and its policy. See [What a plugin protects](plugin-operation-coverage.md) and [With a built-in sandbox](built-in-sandbox-boundaries.md). Whether data from an accessible repository can leave the machine depends on the request path. See [File permissions and content inspection](file-permissions-and-content-inspection.md).
