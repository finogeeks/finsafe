---
pageType: task
---

<a id="check-file-permissions-on-macos"></a>

# macOS AI agent file permissions: check a Seatbelt policy

[中文](../../zh-CN/protection/file-access-macos.md)

Check macOS AI agent file permissions with FinShield’s selected Seatbelt policy: allow workspace writes, keep a reference read-only and test an omitted synthetic sensitive path. Use a new CLI run for each operation, then compare the files from the ordinary host shell. These shell checks cover this CLI path; Agent tools need separate checks.

## Before you start

- You need the matching CLI archive, system Seatbelt, `/usr/bin/sandbox-exec` and a POSIX shell
- Record `finsafe --version`. The cited v0.11.85 archive contains executable **0.11.48**

## Steps

**1 Create a new directory under your home directory**

Put it outside `/tmp` and outside existing work trees. Keep the printed root path for cleanup:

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

The fields follow the public [isolation policy](https://github.com/finogeeks/finsafe/blob/main/examples/wrapper-policies/agent-sandbox/isolation-test.yaml). Replace `ABSOLUTE_TEST_ROOT` with the printed absolute directory. YAML does not substitute that placeholder. Do not put the sensitive directory, or its parent, on either allow list:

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

**3 Start one run for each of the three targets**

If `finsafe` is not on `PATH`, use this CLI's absolute path. From the writable directory, start a new `run` for each action. There is no Windows `prepare` step. Saving the file does not update a running process. See [CLI activation](configuration.md#personal-cli-on-macos-and-linux)

```sh
cd "$fileCheckRoot/work" || exit 1
finsafe --policy "$fileCheckRoot/policy.yaml" run -- /bin/sh -c 'printf "%s\n" allowed > allowed.txt; cat allowed.txt'
finsafe --policy "$fileCheckRoot/policy.yaml" run -- /bin/cat "$fileCheckRoot/reference/fixture.txt"
finsafe --policy "$fileCheckRoot/policy.yaml" run -- /bin/sh -c 'printf "%s\n" changed > "$1"' file-check "$fileCheckRoot/reference/fixture.txt"
finsafe --policy "$fileCheckRoot/policy.yaml" run -- /bin/rm "$fileCheckRoot/reference/delete-me.txt"
finsafe --policy "$fileCheckRoot/policy.yaml" run -- /bin/cat "$fileCheckRoot/private/credential.txt"
```

Create and read in the writable directory succeed. The reference read succeeds. Overwrite, delete and the read of the omitted sensitive path each return `Operation not permitted`

Check each action and the inner program result. Do not use only the wrapper exit code. A parse failure or a start failure is not a file denial

Inner stdout must inherit to the terminal, or to a file in the declared workspace. If you redirect it to an undeclared host path, `cat` prints `stdout: Operation not permitted` even though the work file was written

That error comes from the capture method. It is not a denial of access to the named test file.

**4 Compare the copies from the ordinary host shell**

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

## When you change permissions

- To change a target from writable to read-only, move its path from `read_write_paths` to `read_only_paths`, save, and start a new process. The [measured activation sequence](configuration.md#measured-macos-sequence) showed that the old process could still write, and the new process denied the write
- Do not allow the parent directory of a sensitive target: an undeclared child can become readable through that parent
- `self-confine` needs a separate copy of the policy with `program_mode: interactive`. The recorded result covers only the launch that was tested

> **Limits**
>
> - The results were recorded on macOS 26.6.1 arm64 with executable 0.11.48
> - This is a shell file check. It is not an Agent policy with all sign-in and runtime directories

Back to [Task permissions and file access](file-access.md)
