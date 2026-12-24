---
pageType: capability
---

<a id="parallel-tasks-and-git-worktrees"></a>

# Parallel agent tasks: shared resources and worktrees

[中文](../../zh-CN/protection/lifecycle-parallel.md)

Before running parallel Agent tasks with FinShield, check shared files, authorization, state, ports and services. Separate working directories do not create separate sandbox identities; Git worktrees also share objects, refs and configuration. Verify isolation for the particular resource before relying on it.

## Parallel tasks need a clear boundary {#parallel-work-needs-explicit-boundaries}

| Shared resource | What to decide before the tasks run together |
| --- | --- |
| Files and worktrees | Give each task suitable paths and file rules. A Git worktree separates only the working directory. It does not create a different sandbox identity, and it does not deny access to another path that is already allowed |
| Windows authorization and security domain | DSH operations state this: when two runtime directories use the same user and security-domain ID, they share authorization, and revoking that ID affects both. When the IDs differ, authorization is independent. Do not rename an ID to create isolation for the moment. Use a supported deployment flow |
| Agent state, dependencies and caches | Check whether both tasks can read and write the same state. Separate project directories do not separate a shared account, cache, plugin, build daemon or MCP service |
| Ports and external services | Give each server a local port that is not already in use. Connect each client to the protected server it should use. For a browser, MCP service or database that runs on its own, check separately whether the rules cover it |
| Resource quotas | Confirm that a configured limit applies to the task's Job or cgroup, not to each folder. A local process limit is not a tenant concurrency limit, and it is not a spending budget. See [resource scope](resource-limits.md) |

The public records have not checked every parallel combination, cross-session dependency isolation, or managed tenant boundary. When you rely on isolation between tasks, first check the particular shared resource with data you can discard

## Git worktrees share repository metadata {#worktree-metadata}

Separating only the working directories does not create an isolation boundary. Git's [worktree manual](https://git-scm.com/docs/git-worktree#_details) says that a linked checkout's `.git` file points at its own administrative directory, and `commondir` then points at the shared repository. `HEAD` and the index are separate per worktree. Objects and most refs are shared. Repository configuration is shared by default. `extensions.worktreeConfig` can add settings that belong to one worktree. The [repository layout](https://git-scm.com/docs/gitrepository-layout) also lists the common hooks and the object store

```mermaid
flowchart LR
    A[Worktree A: files and .git pointer] --> PA[Administrative directory A: HEAD and index]
    B[Worktree B: files and .git pointer] --> PB[Administrative directory B: HEAD and index]
    PA --> C[Common repository: objects, shared refs, config and hooks]
    PB --> C
```

If a task can reach the common repository, an allowed Git operation may affect shared refs or configuration, even when ordinary files in the other checkout are outside the workspace that is allowed for writing. This follows from Git's layout. It is not an observed FinShield escape

File rules must cover the resolved metadata paths and each checkout directory. A limit on the common directory may also block normal Git work. Per-worktree configuration and `git worktree lock` are not operating-system access control

The [AppContainer, Git Bash and platform records](../reference/execution-boundaries-2026-12-07.md#worktree-evidence) contain no paired worktree-metadata test under FinShield. Those records only describe the process and file results they name. So on Windows, macOS and Linux, cross-worktree metadata isolation is **not verified**, and the same is true of shared-identity plugin defaults

To show later that this isolation works, a dedicated test is required:

- Prepare one disposable repository and two worktrees
- Record the resolved Git directories and the common directory, the actual process identity and the effective policy
- Use harmless shared refs and configuration as the test data
- Show both things: ordinary Git work can complete, and a metadata operation that should be rejected is rejected
- Check the result from the host side, and keep failed results as well

A separate clone can remove this linked-worktree metadata layout. Credentials, services and operating-system permissions do not become separate because of that
