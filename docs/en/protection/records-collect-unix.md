---
pageType: task
---

<a id="collect-a-macos-or-linux-record"></a>

# Agent CLI logs: capture records on macOS and Linux

[中文](../../zh-CN/protection/records-collect-unix.md)

Collect one FinShield personal-CLI `run --json` result on macOS or Linux with a temporary file you own. Keep complete output and stderr, then compare classification with the actual file result. The commands come from dated records; check results for your paths and version. Agent tool coverage needs a separate check.

## Before you start

- Use your own temporary material from the [file-access checks](file-access.md). On the host, first confirm that the test file exists and that it contains the synthetic marker you expect
- As well as the operation that should be denied, run one allowed operation as a control
- Write down the actual time, the time zone, the target path, the policy you selected and the entry
- Do not read real credentials in order to create a denial, and do not change global permissions in order to create a denial
- Create the capture directory outside the tested boundary, and use a new directory each time. Files in that directory may contain local paths and program output. Check the files before you share them

## Collection steps

**1 Select the wrapper and the test file**

Set `policy` and `fixture` to the wrapper and the synthetic target that this version has already checked

The records of the two platforms are not the same. In the macOS record, the Seatbelt policy denied an undeclared sensitive file. The public Linux x64 Docker host has no Landlock, so an undeclared custom path was still readable there. When you check an enforced boundary on Linux, use a test that you already know takes effect, for example a write to a read-only target. When a read succeeds, record that read as a success. Do not record it as a denial

**2 Collect `run` and `explain`**

Start from a working directory that the policy allows. The ordinary host shell writes the capture files by redirection, and you do not need to grant the capture directory to the protected program

```sh
cd '/absolute/path/to/permitted-workspace' || exit 1
policy='/absolute/path/to/checked-wrapper.yaml'
fixture='/absolute/path/to/owned/fixture.txt'
captureDir="$HOME/finsafe-records-$(date +%Y%m%d%H%M%S)-$$"
mkdir -m 700 "$captureDir" || exit 1
finsafe --version
finsafe --policy "$policy" run --json -- /bin/cat "$fixture" > "$captureDir/run.json" 2> "$captureDir/run.stderr.txt"
runExit=$?
printf 'wrapper_exit=%s\n' "$runExit"
cat "$captureDir/run.stderr.txt"
finsafe explain "$captureDir/run.json" > "$captureDir/explain.txt" 2> "$captureDir/explain.stderr.txt"
cat "$captureDir/explain.txt" "$captureDir/explain.stderr.txt"
```

Keep the complete stdout and stderr. When the stdout is not valid JSON, keep the original capture file and then check the launch or the output format. Do not delete earlier lines so that a parser will accept the file

**3 Collect one write denial on Linux**

First use the [file-access procedure](file-access.md) and select a read-only test file that you own and that you have already verified. On the host, record the original contents or the original hash, and then collect one overwrite on its own

```sh
finsafe --policy "$policy" run --json -- /bin/sh -c 'printf "%s\n" record-check > "$1"' record-check "$fixture" > "$captureDir/write.json" 2> "$captureDir/write.stderr.txt"
finsafe explain "$captureDir/write.json"
cat "$captureDir/write.stderr.txt"
```

In the public Linux 0.11.48 Docker record, an overwrite of a read-only file returned `Read-only file system`, and the original bytes did not change. Also read the stdout and stderr of the inner program in `write.json`, because the wrapper may keep the program error there. Then go back to the ordinary host and confirm that the test file is still present and that its contents or its hash did not change

On that host, a successful read of an undeclared custom file is a separate result. It is not part of this denial test. The details are in the [Linux record](../reference/linux-verification-2026-12-03.md#file-network-and-process-checks)

**4 Read the classification result**

In the macOS 0.11.48 record, the operation returned `Operation not permitted`, while audit reported `No Seatbelt deny events detected in the kernel log`. The following sentence appears in both the macOS record and the Linux record

```text
No classified sandbox denials found in the attestation
```

That sentence means the classifier found no classified denial. The sentence does not overturn the operating-system error, and the sentence does not mean that the operation was allowed

In the same way, when `explain` cannot read a file, that failure is a diagnostic failure. It is not a decision about the protected operation. Keep the tool error together with the file result that you checked separately. See the [macOS record](../reference/macos-verification-2026-12-03.md#records-resources-and-lifecycle)

For how to read the fields, see [Records and diagnostics](records.md#interpret-the-record-and-its-omissions). For the Windows steps, see [Collect a Windows record](records-collect-windows.md)

## `--audit` means something different on each platform {#audit}

Use `--audit` only in the way that the instructions for your platform and your version describe

| Platform | What `--audit` does |
| --- | --- |
| Windows | The installed help says that it tries to collect file denials |
| macOS | It collects diagnostics |
| Linux | The help says that it is permissive seccomp auditing |

It is not a general switch that means "more logs, while enforcement stays the same". Do not add it to an acceptance run of the enforcement effect without a reason
