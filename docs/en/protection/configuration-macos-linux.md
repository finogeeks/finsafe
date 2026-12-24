---
pageType: task
---

<a id="make-one-policy-active-on-macos-and-linux"></a>

# Apply AI agent CLI policy changes on macOS and Linux

[中文](../../zh-CN/protection/configuration-macos-linux.md)

To apply AI agent CLI policy changes on macOS or Linux, edit the wrapper YAML selected by `finsafe --policy` and start a new process. Compare `digest=` and actual file results.

`finsafe prepare` is for Windows only. There is no prepare, generate, or reload command here. Saving a file does not change a process that is already running. To check which processes use the new setting, see [Change and apply settings](configuration.md#activation-scope).

## Before you start

- When the policy says `program_mode: short-lived`, use `run`. When it says `interactive`, use `self-confine`. Do not treat the result of one mode as the result of the other mode
- Start from a working directory the policy allows you to write. When the working directory is not in the policy, `getcwd` on macOS returns `Operation not permitted`
- Compare the `digest=` printed at launch. Whether the file exists, and the hash of the YAML file, are not the runtime digest
- On Linux, keep `finsafe-helper`, `finsafe-supervisor`, and `finsafe-landlock-shim` beside the main program, and prepare bubblewrap, namespace, Landlock, seccomp, and cgroup for the recipe you use
- The public Linux package is x86_64. Do not treat a Seatbelt result from macOS as a Linux result

## Steps

**1 Start once with a writable policy**

Put your own target directory in `filesystem.read_write_paths`. Start with the command below that matches the policy mode. Record the printed `digest=`, and confirm that the program can write this directory

```sh
finsafe --policy /path/to/wrapper.yaml run -- <program>
finsafe --policy /path/to/wrapper.yaml self-confine -- <program>
```

**2 Change the path to read-only and save**

Move only the target path from `read_write_paths` to `read_only_paths`, and save the file. The process that is still running continues under the old policy, and it can still write this directory

**3 Start again with the same file**

Start once more, compare the new `digest=`, then read the directory once and write it once

## What you should see

The rows below are the results measured on 2026-12-03 with `finsafe 0.11.48` from the public [v0.11.85](https://github.com/finogeeks/finsafe/releases/tag/v0.11.85) package. The full digests, host details, and package hashes are in the [macOS record](../reference/macos-verification-2026-12-03.md#configuration-activation) and the [Linux record](../reference/linux-verification-2026-12-03.md#configuration-activation)

| Action | macOS | Linux (public x64 package, Docker linuxkit) |
| --- | --- | --- |
| After the save, the old process writes the target again | The write succeeded | The write succeeded |
| A new `run` writes the target | The write was denied with `Operation not permitted`. The target stayed readable, the workspace stayed writable, and `digest=` changed | The write was denied with `Read-only file system`. The target stayed readable, the workspace stayed writable, and `digest=` changed |
| A new `self-confine` writes the target | The write was denied with `Operation not permitted`, and the read still succeeded | Every attempt failed closed at startup: wrapper exit code 3, `landlock policy was only partially enforced` |
| Read an existing file that the policy does not list | The read failed with `Operation not permitted` | **The read succeeded.** This guest has no Landlock, so this is not a successful deny-read |
| Start with a broken YAML file | The program did not start: wrapper exit code 2, `YAML syntax error: did not find expected ',' or ']'`, and no child file. It recovered after you switched back to the previous valid policy | The same result |

"The policy does not list it" means the selected policy has no entry for this path. It does not mean the file is unused. On macOS, after you list the parent directory as read-only, the same file can be read

On macOS, the same change was also made with a signed-in Codex CLI 0.152.0. A host-network `run` of `finsafe --policy` wrapped `codex exec`. Under the writable policy the Agent wrote the target. After a restart with the read-only policy, the Agent's `cat` succeeded, the write was denied with `Operation not permitted`, and `digest=` matched the two launches that used the shell directly. That call used `--dangerously-bypass-approvals-and-sandbox` from the Codex documentation, so the tool ran inside the FinShield boundary and did not use the Codex sandbox. This flag is not a FinShield setting. Do not use it to turn off Agent confirmations

On this personal CLI path, no OS or FinShield authorization prompt appeared, and no request or content approval UI appeared. The Linux tests in this set did not use an Agent CLI

On Linux, a startup error `Device or resource busy` means the shell that called FinShield was still in the root cgroup. That is a launch failure, not a file or network denial. How to handle it is in [Linux file checks](file-access-linux.md)

> **Limits**
>
> - Saving a file does not reload a process that is already running. You need a new `run`, or a new `self-confine` on macOS
> - This public linux-x64 guest has no Landlock and no seccomp. A file the policy does not list can still be read, and `self-confine` fails closed
> - When YAML fails to parse, do not use `allow_fallback: true` to start. See [if application fails](configuration.md#if-application-fails)
