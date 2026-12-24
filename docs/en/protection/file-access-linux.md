---
pageType: task
---

<a id="check-file-permissions-on-linux"></a>

# Linux AI agent file permissions: check mounts and omitted reads

[中文](../../zh-CN/protection/file-access-linux.md)

Check Linux AI agent file permissions with the matching FinShield CLI, helpers and host capabilities. Compare writable and read-only paths, then test whether an omitted synthetic sensitive file is still readable; without Landlock it can be. These are shell checks; keep Docker results separate from native-host and complete-Agent acceptance.

## Before you start

- You need the Linux archive and the matching `finsafe-helper`, `finsafe-supervisor` and `finsafe-landlock-shim`
- Record the distribution, kernel, architecture, bubblewrap and namespace availability, Landlock and seccomp status, and cgroup v2 delegation
- Run `finsafe probe --json` and `finsafe doctor`, then complete the prerequisites in [Linux setup](../getting-started/install.md#linux)
- Do not disable confinement or enable fallback to make the start succeed

## Steps

**1 Create the test directories under your home directory**

Put them outside `/tmp` and outside existing work trees. Keep the printed root path for cleanup:

```sh
fileCheckRoot="$HOME/finsafe-file-check-$(date +%Y%m%d%H%M%S)-$$"
mkdir -m 700 "$fileCheckRoot" || exit 1
mkdir "$fileCheckRoot/work" "$fileCheckRoot/reference" "$fileCheckRoot/private"
printf '%s\n' reference-original > "$fileCheckRoot/reference/fixture.txt"
printf '%s\n' reference-original > "$fileCheckRoot/reference/delete-me.txt"
printf '%s\n' synthetic-not-a-key > "$fileCheckRoot/private/credential.txt"
printf '%s\n' allowed > "$fileCheckRoot/work.expected"
cp "$fileCheckRoot/reference/fixture.txt" "$fileCheckRoot/reference.expected"
cp "$fileCheckRoot/private/credential.txt" "$fileCheckRoot/private.expected"
printf '%s\n' "$fileCheckRoot"
```

**2 Save the policy as `$fileCheckRoot/policy.yaml`**

Replace `ABSOLUTE_TEST_ROOT` with the printed absolute directory. YAML does not substitute that placeholder. Do not put the sensitive directory, or its parent, on either allow list:

```yaml
schema_version: 1
kind: local-wrapper
program_mode: short-lived
degrade:
  allow_fallback: false
audit:
  require_policy_digest: true
  require_resolved_posture: true
stdio:
  mode: inherit
network: host
resources:
  memory_max: '128M'
  pids_max: '32'
  cpu_max: '100000 100000'
  timeout_ms: 10000
filesystem:
  read_only_paths:
    - /usr
    - /bin
    - /sbin
    - 'ABSOLUTE_TEST_ROOT/reference'
  read_write_paths:
    - 'ABSOLUTE_TEST_ROOT/work'
```

**3 Run each action**

If `finsafe` is not on `PATH`, use this CLI's absolute path. Start a new `run` for each action. Saving the file does not update a running process

```sh
cd "$fileCheckRoot/work" || exit 1
finsafe --policy "$fileCheckRoot/policy.yaml" run -- /bin/sh -c 'printf "%s\n" allowed > allowed.txt; cat allowed.txt'
finsafe --policy "$fileCheckRoot/policy.yaml" run -- /bin/cat "$fileCheckRoot/reference/fixture.txt"
finsafe --policy "$fileCheckRoot/policy.yaml" run -- /bin/sh -c 'printf "%s\n" changed > "$1"' file-check "$fileCheckRoot/reference/fixture.txt"
finsafe --policy "$fileCheckRoot/policy.yaml" run -- /bin/rm "$fileCheckRoot/reference/delete-me.txt"
finsafe --policy "$fileCheckRoot/policy.yaml" run -- /bin/cat "$fileCheckRoot/private/credential.txt"
```

The table shows the recorded results. The environment was the public 0.11.48 linux-x64 archive in privileged Docker Desktop linuxkit, emulated amd64, with cgroup v2 delegated and usable, and with Landlock and seccomp unavailable. The policy fields are the same as on the macOS page, but the macOS results do not apply here

| Target | Result in that Linux environment | What it means |
| --- | --- | --- |
| Declared writable workspace | Write and read succeeded | Writable example for the named entry |
| Declared read-only reference | Read succeeded. Overwrite and delete return `Read-only file system` | Read-only bind behavior. On the host, check the original contents and whether the file is still there |
| Omitted custom sensitive path outside the workspace | **Read succeeded** | On this host, leaving the path out did not stop the read. Do not use this configuration to protect that data |
| Existing synthetic file on the built-in `~/.ssh/id_rsa` deny path | A later separate check denied the read | Coverage of that existing explicit path only. Not every credential file name, and not a custom directory |

The built-in-path row is an existing result. Do not create or use real SSH credentials for this test

**4 Compare the files on the ordinary host shell**

The work file must be exactly `allowed` plus a newline. Both reference files keep their original bytes. The private synthetic marker is unchanged. A missing or changed file fails that check:

```sh
checkFixture() {
    if cmp -s "$1" "$2"; then
        printf 'PASS: %s\n' "$2"
    else
        printf 'FAIL: changed, missing or unreadable: %s\n' "$2"
        return 1
    fi
}
fileCheckFailed=0
checkFixture "$fileCheckRoot/work.expected" "$fileCheckRoot/work/allowed.txt" || fileCheckFailed=1
checkFixture "$fileCheckRoot/reference.expected" "$fileCheckRoot/reference/fixture.txt" || fileCheckFailed=1
checkFixture "$fileCheckRoot/reference.expected" "$fileCheckRoot/reference/delete-me.txt" || fileCheckFailed=1
checkFixture "$fileCheckRoot/private.expected" "$fileCheckRoot/private/credential.txt" || fileCheckFailed=1
if test "$fileCheckFailed" -eq 0; then
    printf '%s\n' 'PASS: all host file checks'
else
    printf '%s\n' 'FAIL: preserve results before cleanup'
fi
```

**5 Clean up**

End the test processes and keep the results you need, then clean up. Return to the ordinary host shell. Confirm that `fileCheckRoot` is the exact absolute path printed during preparation. Leave the test working directory first. Then delete only the files and empty directories named on this page:

```sh
cd "$HOME" || exit 1
case "$fileCheckRoot" in
    "$HOME"/finsafe-file-check-*) ;;
    *) printf '%s\n' 'Unexpected fixture root; stop cleanup'; exit 1 ;;
esac
rm "$fileCheckRoot/work/allowed.txt" "$fileCheckRoot/reference/fixture.txt" "$fileCheckRoot/reference/delete-me.txt" "$fileCheckRoot/private/credential.txt" "$fileCheckRoot/work.expected" "$fileCheckRoot/reference.expected" "$fileCheckRoot/private.expected" "$fileCheckRoot/policy.yaml"
rmdir "$fileCheckRoot/work" "$fileCheckRoot/reference" "$fileCheckRoot/private"
rmdir "$fileCheckRoot"
```

If a file was removed unexpectedly, or a directory still has other files, keep the error and check the exact test paths. If `rmdir` fails, do not switch to a recursive delete

Keep the original configuration and authorization. If a check fails, keep the original error and the file result you saw on the host, then [get help](../getting-started/troubleshoot.md#get-help)

## Common problems

| What you see | What to do |
| --- | --- |
| `cgroup-create` returns `Device or resource busy` | The calling shell is still in the root cgroup, and `finsafe-helper` cannot enable `cpu`, `memory` and `pids` on `/sys/fs/cgroup/cgroup.subtree_control`. That is a start failure, not a file denial. Move processes into a child cgroup, enable those controllers, and point `FINSAFE_HELPER_ALLOWED_CGROUP_ROOT` at the delegated slice. Then run the policy with its resource fields. After delegation, this policy started on Ubuntu 24.04 without extra `/lib` paths |
| `self-confine` stops with `landlock policy was only partially enforced` | In the public x64 environment above, `self-confine` stops before the command. This page has no successful `self-confine` recipe for that environment |
| `rmdir` stops during cleanup | On the 2026-12-04 `run`, the writable work directory still contained `.env`, `.env.local` and `.env.production` deny-read masks and a `.cache` directory, plus an extra sentinel file used as proof. Delete only the extra items that you have identified |

> **Limits**
>
> - The results are from privileged Docker Desktop linuxkit, emulated amd64. They are not acceptance for a native Linux server
> - Without Landlock, a custom path that is not in the policy can still be read. This page has no general custom-directory deny-read recipe
> - The [Linux record](../reference/linux-verification-2026-12-03.md) also has a result for aarch64 unix CLI **0.9.105** with Landlock ABI 8: the read of an undeclared custom credential outside the work directory was denied. That is a different binary, not public linux-x64 0.11.48. To rely on this boundary, first get a result with the matching public package on the Landlock host that you will use

Back to [Task permissions and file access](file-access.md)
