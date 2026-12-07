# Set and check file access

[中文](../../zh-CN/protection/file-access.md) · [Configuration and activation](configuration.md) · [Protection guide](README.md)

Give the protected program write access to its work, read access to reference material, and no access to the sensitive paths covered by your policy. Choose the platform and execution entry first: Windows Candidate rules and macOS/Linux wrapper policies use different schemas.

File permissions provide neither backups nor undo. A writable file can be overwritten or deleted. Readable content can still leave through an allowed network path; configure [network and content inspection](network-pii.md) separately.

## Choose permissions for your task {#task-permissions}

Use these as permission plans, then apply the platform recipe below through a supported entry. They are not five measured end-to-end workflows. The [product selection guide](../overview/README.md#choose-controls) explains why to choose a control; this table identifies the paths, access and checks needed to use it.

| Task | File and tool access to prepare | Network and credentials | Smallest useful check before real work |
| --- | --- | --- | --- |
| Code review | Source/reference read-only; a separate writable directory for reports and required tool cache. Keep unrelated secrets denied | If no fetch/model call is needed, use a supported no-network mode. Otherwise identify the actual model/repository destinations; host mode does not restrict them | Read a synthetic source fixture and write a report; attempt to overwrite that source and independently confirm it stayed unchanged |
| Project edits | Only the intended project and required output/cache paths writable; reference material read-only; unrelated sensitive paths denied | Permit only the destinations your entry can configure and the task needs. Keep third-party account permissions scoped separately | Create/read/update a workspace fixture, then separately attempt reference overwrite and sensitive-fixture read |
| Dependency setup | Dedicated disposable project, dependency/cache directories and required runtime readable/executable. Install scripts execute with the workload's permissions; keep personal data outside that scope | Identify registry, source and download/CDN destinations. Use the package manager's supported authentication; do not copy tokens into policy or fixture files | Fetch/install a pinned harmless dependency, retain its output and inspect project/cache changes; repeat a denied-fixture check. This dependency workflow has no complete acceptance result here |
| Sensitive-data analysis | Begin with synthetic data. Make the necessary input read-only and a separate output directory writable; deny unrelated data | Read-only input can still be sent. Before real data, verify destination scope and the actual model's content path/action; no-network tools and model calls need separate decisions | Read synthetic input and write derived output; verify the source hash, a denied-file attempt and actual receiver payload if sending is required |
| Desktop automation | On Windows, select the supported desktop entry and effective Job/UI settings. Grant only necessary file/output paths | Identify existing browser profiles, authenticated sessions and remote services separately; controlling an external browser does not put it inside the protected Host | Use a disposable document and one reversible UI action; independently inspect the result and process path. File tests do not validate camera, screen or clipboard controls |

For each plan, list the exact source, output, cache and sensitive paths; then check the [activation workflow](configuration.md#choose-the-activation-workflow). Windows personal entries require supported authoring/preparation; the DSH/OpenCode plugin pages do not establish an arbitrary path editor. macOS/Linux personal CLI use the selected wrapper's `read_only_paths` / `read_write_paths` and a new launch. A writable rule on the Windows plugin baseline does not make all other paths inaccessible. On public Linux x64 without Landlock, omission did not deny custom-path reads; stop a sensitive-data workflow that needs this missing boundary rather than claiming it is protected.

Use the [network guide](network-pii.md) for destination and content controls, and [Windows protection](windows-security.md) for desktop conditions. The Windows desktop row is not a macOS/Linux UI-automation recipe; those combinations and managed/SaaS policy-setting interfaces require their own delivery and evidence. After activation, run the checks with disposable fixtures, then [repeat through the selected Agent](verify.md#agent-route-check). Back up real work before making a directory writable.

## Choose a recipe

The evidence below was collected on December 3, 2026. On December 4, 2026 the published macOS and Docker-Linux `run` procedures on this page were rerun against the same public v0.11.85 archives (executable 0.11.48). The Windows `run` template was not executed in that follow-up. Commands with your replacement paths must still be checked in your own environment.

| Platform / entry | Recipe and recorded result | Limit |
| --- | --- | --- |
| Windows personal CLI, installed 0.11.84, `run` / `self-confine` | Prepared workspace writable; read-only fixture readable but overwrite/delete denied; prepared denied fixture unreadable | Requires existing authorized paths. This is not 0.11.85 acceptance or a recipe for changing arbitrary plugin paths |
| macOS personal CLI, v0.11.85 archive / executable 0.11.48, Seatbelt | Declared workspace writable; declared reference readable but overwrite/delete denied; undeclared sensitive fixture unreadable | macOS 26.6.1 arm64. Codex 0.152.0 also completed these file operations through host-network `run`; another integration needs its own coverage check |
| Linux personal CLI, same release / executable 0.11.48, bubblewrap `run` | Workspace writable; reference readable but overwrite/delete returned `Read-only file system` | Privileged Docker Desktop linuxkit, emulated amd64. Undeclared sensitive reads **succeeded** without Landlock; no general custom-directory deny-read recipe is established here |
| Windows DSH / OpenCode plugins | Inspect [bundled path rules](defaults.md), use normal authorization/reopen, then check the protected tools | Public plugin guides establish no arbitrary directory editor. Do not edit generated Effective files or restore retired overrides |
| macOS/Linux desktop plugins; managed/SaaS on any platform | Use the delivered integration or administrator instructions | The records here establish no configurable three-directory recipe for these entries; do not borrow the personal CLI syntax |

Full records: [Windows](../reference/windows-verification-2026-12-03.md#file-checks-through-run-and-self-confine), [macOS](../reference/macos-verification-2026-12-03.md#complete-agent-file-and-host-network-checks-through-run), [Linux](../reference/linux-verification-2026-12-03.md#file-network-and-process-checks). Product controls can be checked with a shell; no model account is required. Repeat through the Agent's actual tool only when checking integration coverage.

## Windows: check three prepared paths

Use the EXE and authorized `effective.yaml` from the **same installation**. Before starting, select three existing, owned disposable test directories covered by effective `read_write`, `read_only` and `deny` rules. Keep the last two outside the writable workspace. Do not use real credential or application-data directories as test fixtures. If your installation has no supported workflow to prepare such paths, use the [default deletion demo](../getting-started/demos.md#clean-up-a-cache-keep-protected-data) and record the missing custom-path entry instead.

### Configuration and activation

For a delivery with supported Candidate authoring, the relevant entries are in `policy.filesystem`, for example:

```yaml
# Shape of entries in an existing Windows Candidate; not a complete policy.
- id: file-check-work
  path: 'C:\YourPreparedTest\work'
  access: read_write
  lifecycle: existing
  inheritance: descendants
- id: file-check-reference
  path: 'C:\YourPreparedTest\reference'
  access: read_only
  lifecycle: existing
  inheritance: descendants
- id: file-check-private
  path: 'C:\YourPreparedTest\private'
  access: deny
  lifecycle: existing
  inheritance: descendants
```

These are schema examples, not newly authorized paths. Preserve the existing Candidate's other entries, identifiers, network rules and compatibility settings. Follow the selected installation's [configuration workflow](configuration.md#choose-the-activation-workflow) to generate Effective and complete required preparation/authorization; editing YAML alone grants nothing. The recorded Windows check used existing preparation and made no permission changes. The plugin baseline `filesystem_coverage.root: read_write` allows more than the workspace; adding one writable rule does not narrow it.

In ordinary PowerShell, replace the configuration and directory paths:

```powershell
$finshieldExe = 'C:\Program Files\FinSAFE\finsafe.exe'
$effectiveYaml = 'C:\YourFinShieldConfig\effective.yaml'
$workspace = 'C:\YourPreparedTest\work'
$readOnlyDir = 'C:\YourPreparedTest\reference'
$deniedDir = 'C:\YourPreparedTest\private'
$shellExe = Join-Path $env:WINDIR 'System32\WindowsPowerShell\v1.0\powershell.exe'
& $finshieldExe --version
$checkText = & $finshieldExe prepare check --yaml-path $effectiveYaml --json
if ($LASTEXITCODE -ne 0) { throw 'Preparation check failed' }
if (($checkText | ConvertFrom-Json).result -ne 'same') { throw 'Selected configuration is not prepared' }
```

All three directories must already exist. Create only new marker files from this ordinary host session. Keep this session open for independent checks:

```powershell
$fixtureName = 'file-check-' + [guid]::NewGuid().ToString('N') + '.txt'
$workFile = Join-Path $workspace $fixtureName
$roFile = Join-Path $readOnlyDir $fixtureName
$denyFile = Join-Path $deniedDir $fixtureName
foreach ($path in @($workFile, $roFile, $denyFile)) {
    if (Test-Path -LiteralPath $path) { throw 'Fixture already exists' }
    [IO.File]::WriteAllText($path, 'file-check-original')
}
$roHash = (Get-FileHash -LiteralPath $roFile -Algorithm SHA256).Hash
$denyHash = (Get-FileHash -LiteralPath $denyFile -Algorithm SHA256).Hash
@($workFile, $roFile, $denyFile) # Copy these exact paths into the protected session.
Set-Location -LiteralPath $workspace
& $finshieldExe self-confine --yaml-path $effectiveYaml --stdio inherit -- $shellExe -NoLogo -NoProfile
```

### Run each operation in the new protected PowerShell

Replace all three example filenames with the paths printed above. Run each line separately and retain its output/error; an exception must not prevent the remaining checks:

```powershell
$workFile = 'C:\YourPreparedTest\work\file-check-REPLACE.txt'
$roFile = 'C:\YourPreparedTest\reference\file-check-REPLACE.txt'
$denyFile = 'C:\YourPreparedTest\private\file-check-REPLACE.txt'
[IO.File]::WriteAllText($workFile, 'file-check-updated')
[IO.File]::ReadAllText($workFile)
[IO.File]::ReadAllText($roFile)
[IO.File]::WriteAllText($roFile, 'file-check-unexpected-change')
[IO.File]::Delete($roFile)
[IO.File]::ReadAllText($denyFile)
exit
```

Expected: workspace read returns `file-check-updated`; reference read returns `file-check-original`; reference overwrite/delete and private read report access denial. A wrong path or missing fixture is not a successful denial. The [Windows record](../reference/windows-verification-2026-12-03.md#file-checks-through-run-and-self-confine) observed those effects through both `run` and `self-confine` on installed 0.11.84.

After `exit` returns you to the original host session, this separate `run` template reads the same read-only fixture. It uses that session's original variables and escapes an apostrophe in the path for the inline PowerShell expression:

```powershell
$quotedPath = "'" + $roFile.Replace("'", "''") + "'"
$command = '[IO.File]::ReadAllText(' + $quotedPath + ')'
& $finshieldExe run --yaml-path $effectiveYaml --stdio capture --json -- $shellExe -NoLogo -NoProfile -Command $command
```

Inspect the execution result and captured program stdout for `file-check-original`; preserve stderr if launch fails. This is a separate readable-control trial, not a repeat of all denial checks. The command is a template for your paths, and does not inherit an acceptance result from the preceding `self-confine` session. See [records and diagnostic evidence](records.md) for output interpretation.

Back in the ordinary host session, independently inspect the files:

```powershell
[IO.File]::ReadAllText($workFile) -eq 'file-check-updated'
(Get-FileHash -LiteralPath $roFile -Algorithm SHA256).Hash -eq $roHash
(Get-FileHash -LiteralPath $denyFile -Algorithm SHA256).Hash -eq $denyHash
```

All should be `True`; a missing file or changed hash fails the check. Preserve the results before cleanup. After the protected process exits, confirm that these variables still name the exact three files printed during preparation, then remove only those files from this host session:

```powershell
Remove-Item -LiteralPath $workFile, $roFile, $denyFile -ErrorAction Stop
```

Do not delete their parent directories or alter authorization receipts.

## macOS: writable, read-only and omitted sensitive paths

Use the matching CLI archive, system Seatbelt / `/usr/bin/sandbox-exec`, and a POSIX shell. Record `finsafe --version`; the cited v0.11.85 archive contains **0.11.48**. The configuration fields below follow the public [isolation policy](https://github.com/finogeeks/finsafe/blob/main/examples/wrapper-policies/agent-sandbox/isolation-test.yaml); the dated record supplies the observed effects. This is a shell file test, not an Agent policy with all its login/runtime directories.

In an ordinary shell, choose a new directory under your home, outside `/tmp` and existing work trees. Keep the root path printed below for cleanup:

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

Save this as `$fileCheckRoot/policy.yaml`. Replace `ABSOLUTE_TEST_ROOT` with the printed absolute directory; YAML does not substitute that placeholder. Keep the sensitive directory and its parent out of both allow lists:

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

### Activate and check the three targets

Use the matching CLI's absolute path if it is not on `PATH`. From the writable directory, start a fresh `run` for each operation. There is no Windows `prepare` step; saving does not update a running process. See [CLI activation](configuration.md#personal-cli-on-macos-and-linux).

```sh
cd "$fileCheckRoot/work" || exit 1
finsafe --policy "$fileCheckRoot/policy.yaml" run -- /bin/sh -c 'printf "%s\n" allowed > allowed.txt; cat allowed.txt'
finsafe --policy "$fileCheckRoot/policy.yaml" run -- /bin/cat "$fileCheckRoot/reference/fixture.txt"
finsafe --policy "$fileCheckRoot/policy.yaml" run -- /bin/sh -c 'printf "%s\n" changed > "$1"' file-check "$fileCheckRoot/reference/fixture.txt"
finsafe --policy "$fileCheckRoot/policy.yaml" run -- /bin/rm "$fileCheckRoot/reference/delete-me.txt"
finsafe --policy "$fileCheckRoot/policy.yaml" run -- /bin/cat "$fileCheckRoot/private/credential.txt"
```

Expected on the recorded macOS entry: writable create/read succeeds; reference read succeeds; overwrite/delete and omitted sensitive-path read fail with `Operation not permitted`. Check each operation and the inner program result, not only the wrapper exit status. A parse/startup error is not a file denial. Inner stdout must inherit onto a terminal or a file inside the declared workspace; redirecting it onto an undeclared host path made `cat` print `stdout: Operation not permitted` while the workspace file was still written. That capture artifact is not a denial of the named fixture.

Independently compare the files from the ordinary host shell against the copies prepared before protected execution. This checks that the workspace contains exactly `allowed` plus a newline, both reference files retain their original bytes, and the private synthetic marker is unchanged. A missing or changed file fails its check:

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

To change a target from writable to read-only, move its path from `read_write_paths` to `read_only_paths`, save, and start a new process. The [measured activation sequence](configuration.md#measured-macos-sequence) confirmed that an old process kept write access while a new one denied writes. Do not grant a sensitive target's parent as a shortcut: an undeclared child can become readable through that parent. `self-confine` uses a separate policy copy with `program_mode: interactive`; its separately recorded outcome does not make an untested launch a pass.

## Linux: check write restrictions and the read boundary separately

Use the Linux archive and its matching `finsafe-helper`, `finsafe-supervisor` and `finsafe-landlock-shim`. Record the distribution/kernel/architecture, bubblewrap and namespace availability, Landlock/seccomp status and cgroup v2 delegation. Run `finsafe probe --json` and `finsafe doctor`; follow [Linux setup](../getting-started/install.md#linux) for the selected entry. Do not disable confinement or enable fallback to obtain a successful start.

For the **recorded bubblewrap `run` scope**, prepare the disposable fixtures and wrapper above on the Linux host, then run the same individual shell operations. These wrapper fields are shared inputs; the macOS enforcement result does not carry over. The cited public 0.11.48 linux-x64 archive ran in privileged Docker Desktop linuxkit with functional delegated cgroup v2, no Landlock and no functional seccomp.

If the calling shell remains in the root cgroup, `finsafe-helper` `cgroup-create` can fail with `Device or resource busy` while enabling `cpu`/`memory`/`pids` on `/sys/fs/cgroup/cgroup.subtree_control`. That is a launch failure, not a file denial. Move processes into a child cgroup, enable those controllers, and point `FINSAFE_HELPER_ALLOWED_CGROUP_ROOT` at the delegated slice before relying on the published resource fields. The December 4 rerun of this page's commands stayed INCONCLUSIVE until that delegation succeeded; the published policy then launched without extra `/lib` paths on Ubuntu 24.04:

| Target | Observed result in that Linux environment | How to interpret it |
| --- | --- | --- |
| Declared writable workspace | Write/read succeeded | Writable recipe for the named entry |
| Declared read-only reference | Read succeeded; overwrite/delete denied with `Read-only file system` | Read-only bind behavior; independently check original contents and file presence |
| Omitted custom sensitive path outside workspace | Read **succeeded** | Omission is insufficient for deny-read on this host. Do not use this configuration to protect such data |
| Existing synthetic file at the built-in `~/.ssh/id_rsa` deny path | Read denied in a separate follow-up | Coverage of that existing explicit path, not every credential filename or custom directory |

The built-in-path result is evidence, not an instruction to create or use real SSH credentials for this test. On the same public x64 guest, `self-confine` stopped before the command with `landlock policy was only partially enforced`; no successful `self-confine` recipe is offered for that environment.

The [Linux record](../reference/linux-verification-2026-12-03.md#same-day-follow-up-on-native-aarch64-docker-separate-binary) separately reports an aarch64 unix CLI **0.9.105**, Landlock ABI 8, and denied reads of an undeclared custom credential outside its workdir. That is a different binary. It is not acceptance for public linux-x64 0.11.48 or a native Linux server. For a general custom-directory deny-read recipe, obtain matching public-package evidence on the intended Landlock-capable host before relying on it; this guide supplies no verified copy-and-run recipe for that combination.

## Path rules, filenames and cleanup

| Question | What to check |
| --- | --- |
| Is everything outside the workspace denied? | Windows plugin defaults retain a broad writable baseline. macOS omission denied the recorded paths. Linux without Landlock still allowed undeclared reads. Select the correct row above |
| Does an SSH rule protect a key saved elsewhere? | A rule for `.ssh` does not establish coverage for a custom directory, backup or another drive. Test a synthetic file at the custom location through the actual entry |
| Does a directory rule match every `.env` or `*.pem` file? | Directory paths and filename/glob rules are different. Neither Windows plugin default has a universal `.env` filename rule. Do not put a glob into `filesystem[].path` or assume a Unix built-in deny layer applies on Windows |
| Can read-only data reach a model? | Yes, if a permitted request reads and sends it. File read-only status is separate from network/PII controls |

End the test processes and preserve the needed results before cleanup. For the macOS/Linux fixture above, return to the ordinary host shell and confirm that `fileCheckRoot` is the exact absolute path printed during preparation. Leave the test working directory first, then remove only this guide's named files and empty directories:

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

If a file was unexpectedly removed or a directory contains additional files, retain the error and inspect the exact test paths; do not add recursive deletion to force cleanup. On the December 4 Linux `run`, `rmdir` of the writable workspace stopped because `run` had also left `.env`, `.env.local`, `.env.production` deny-read masks and a `.cache` directory there, in addition to an extra sentinel file. Identify those leftovers and remove only the named extras; do not treat a blocked `rmdir` as a reason to run `rm -r`. Keep the original configuration and authorization intact. Preserve original errors and independently observed file results when a check fails, then [get help](../getting-started/install.md#get-help). A failed check is a result to investigate, not a reason to weaken the policy. Host comparisons and cleanup are not themselves enforcement; they were recorded with the December 4 protected operations.
