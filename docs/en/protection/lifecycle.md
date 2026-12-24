---
pageType: capability
---

<a id="stop-update-and-uninstall"></a>

# Uninstall an Agent plugin: FinShield cleanup

[中文](../../zh-CN/protection/lifecycle.md)

Uninstall an Agent plugin through its host’s supported removal flow. For FinShield’s Windows DSH and OpenCode integrations, plugin removal leaves native components, configuration and authorization. Stopping work, revoking access and cleaning files need separate checks.

A new chat may connect to the process that was already running. A directory that remains only shows that the files remain. The state in process memory cannot be restored

## Stop, disable, revoke, delete and uninstall {#stop-disable-revoke-delete-and-uninstall}

| Action | What it changes | What may remain afterwards |
| --- | --- | --- |
| Stop the task | Ends the selected run. Check the actual process and its children to confirm that. See [End a task and check its child processes](lifecycle-stop.md) | Files, credentials, configuration and authorization may remain. The next protected start may still be permitted |
| Disable an integration | Use the host's own control to change whether later starts include protection | DSH must exit and open again. A running protected Host stays confined. Other integrations follow their own disable contracts. Disabling does not revoke an account credential |
| Revoke FinShield authorization | Revoke that authorization through the workflow this installation supports | Files and external credentials remain. Later protected starts need preparation and authorization again, as required. Check separately whether existing processes have ended |
| Delete an Agent session or workspace | Deletes the state that Agent selected, or the files you delete yourself | Whether the process ended, Windows authorization, other copies and backups, and logs are separate from this deletion. Read that Agent's deletion scope first |
| Remove a plugin | Remove the host registration or package through the plugin manager | Under the DSH and OpenCode contracts, the native runtime, configuration and authorization remain. Another native entry may continue to start if it is still installed and prepared |
| Uninstall the native runtime | Use this installation's own uninstaller. See [Update and uninstall](#update-and-uninstall) | DSH native removal revokes the selected user and security-domain ID. It leaves the Effective configuration, files of other users, and DSH accounts and sessions. Every party that shares this ID is affected. Another integration is not necessarily under this contract |
| Revoke a third-party token, or sign out | Change access at the credential issuer or at the Agent account | Stopping FinShield or deleting a local session does not revoke a copied token or cancel a remote task that was already accepted. Use the issuer's supported entry and check the actual result |

For an archive-installed CLI on macOS or Linux, end protected tasks before you replace or delete extracted programs and helper files. After you delete the program directory, check separately whether configuration, certificates, model data, records and credentials were removed

This page has no universal FinShield managed or SaaS cancel command, and no universal revoke command. Some services provide **cancel pending**. Without that service's own contract and records, do not treat it as able to end a running task

## What remains after a run ends {#what-remains-after-a-run-ends}

| State | In these local entries | Do not conclude from this |
| --- | --- | --- |
| Files in the workspace | Files already written remain, under ordinary storage and file permissions. After a task fails, check output that was only partly written | A task exit automatically runs a Git reset, backup, rollback, expiry or deletion. None of these happen |
| Agent conversation and session | Keeping and reopening the session belongs to that Agent and its version. A Codex client can connect to a server that is already running | Reopening a chat starts a new FinShield execution process, or creates a memory checkpoint |
| Process memory | The public entries have no general FinShield pause, resume or memory-snapshot interface | Because the directory remains, or because the Agent has its own resume feature, the memory of any process can be restored |
| Configuration and Windows preparation | Saved configuration and prepared permissions have their own lifecycle. While the installation and preparation remain, a new task continues to use them | Task exit revokes authorization, or saving a new policy changes an old process that is already running. See [Change and apply settings](configuration.md#choose-the-activation-workflow) |
| Logs and retained content | How long content is kept is unrelated to whether the task finished. The Windows PII example keeps the original text when retention is enabled | After redacted delivery, task exit or plugin removal, the local original text has already been erased. See [Retention and sharing of records](records-retention.md) and [Inspector retention](../architecture/inspector.md#retention-and-forwarding-are-separate) |

These local entries have no shared session TTL, and they do not reclaim workspace directories automatically. You decide how long to keep your files and how to back them up. Session actions use the Agent's own entry. The scope of existing records is in the [evidence index](../reference/verification.md). A timeout test only shows that the time limit took effect. It does not show that the disk was cleaned

## Keep or export work before cleanup

In a Git worktree you own, ordinary `git status` and `git diff` can show changes to tracked files. Check untracked files separately. These are Git operations, not a FinShield snapshot or an automatic export

The public local entries have no general workspace diff, export, session archive or rollback interface. If the Agent or application has a documented export, follow its instructions. You can also copy the output files you need before you delete

Keep a separate backup of important files. When a task exits, do not reset the repository, and do not recursively delete a parent directory. When you report a problem, keep this information: the version, the entry, the configuration scope, the exit or termination result, the recorded process identity, the file results you checked separately, and the redacted original error. Do not attach credentials or private conversations

## Update and uninstall {#update-and-uninstall}

For DSH plugin updates, disablement and removal on Windows or macOS, see the [plugin guide](https://finshield.finogeeks.club/en/agents/dsh.html#documentation-and-support).

Before you stop a task or remove a component, read [How each entry starts and exits](lifecycle-stop.md#choose-the-execution-entry). Separate four things: process exit, retained files, plugin disablement and authorization revocation

When you install a new Windows EXE, follow the wizard for applications that are running, then check the authorization scope and the startup state. Uninstall from Windows Settings → Apps → Installed apps. The entry name is FinShield. Older versions use the name FinSafe

Release-specific update checks and usage-statistics behavior are documented in the [release history](https://github.com/finogeeks/finsafe/releases). Installers download from GitHub or from a CDN.

For an archive-installed CLI on macOS or Linux, end protected tasks before you replace the old directory with the full set of files from the same version. Removing the command-line program is a different operation from cleaning configuration, models, certificates and records. When you clean that data, follow the instructions for this version. Do not directly delete files that are still in use

## Where the other subjects are

<a id="worktree-metadata"></a>
<a id="choose-the-execution-entry"></a>
<a id="exit-timeout-and-interruption-have-different-results"></a>
<a id="finish-a-task-and-inspect-its-children"></a>
<a id="parallel-work-needs-explicit-boundaries"></a>

The sections below used to be on this page. Each one now has its own page

| What you want to know | Page |
| --- | --- |
| How each entry starts, and how it exits normally | [How each entry starts and exits](lifecycle-stop.md#choose-the-execution-entry) |
| How a timeout differs from an interruption, and how to check child processes after the task ends | [End a task and check its child processes](lifecycle-stop.md#exit-timeout-and-interruption-have-different-results) |
| What to decide before two tasks run at the same time | [Parallel tasks and Git worktrees](lifecycle-parallel.md) |
| Which metadata a Git worktree shares with the main repository | [Git worktrees share repository metadata](lifecycle-parallel.md#worktree-metadata) |
