# Windows file, Agent and Inspector verification — December 3, 2026

[中文](../../zh-CN/reference/windows-verification-2026-12-03.md) · [Evidence index](verification.md) · [Self-check guide](../protection/verify.md)

The installed Windows 0.11.84 configuration allowed writes to a test workspace, allowed reads of a read-only fixture, rejected its modification/deletion, and rejected reading a fixture under an already prepared deny rule. The separate 0.11.85 Inspector demo forwarded ordinary text, blocked its synthetic resident-ID preset in Block mode and forwarded the original in Warn mode. A protected Codex task failed at authentication before file-tool execution; it is not a successful Agent acceptance result.

## Environment and artifacts

Tests ran on December 3, 2026, Asia/Shanghai, on Windows 11 Pro 23H2 x64, build 22631, Intel Core 7 240H (10 cores / 16 logical processors), 31.5 GiB visible memory and an NVMe SSD. The test volume was NTFS. This was a working desktop with existing services, not a dedicated benchmark host.

| Artifact or entry | Recorded condition |
| --- | --- |
| Installed standalone CLI | `finsafe 0.11.84`; executable SHA-256 `03ca31c45ef2d13f7f6e846455ab1df345d93a99e21d55a01109e85a7d5d0736` |
| Runtime hook | SHA-256 `ea40893b8975a998d4974a73703b6739aee1ab6f70c380de21a8b70ce3579133` |
| File / performance configuration | Existing standalone `effective.yaml`; preparation check returned `filesystem: same`, `network: same`, `result: same`. No policy, authorization or global permission was changed |
| Network configuration | Existing transparent Inspector configuration, broad permitted destinations, TLS inspection enabled and finding action `approval_required`. It was not a default host-network plugin configuration |
| Codex | Native CLI 0.152.0; ordinary account model discovery listed `gpt-5.6-luna`. The supported-model control used that model for this invocation only |
| Hermes | Installed Hermes 0.23.5; ordinary query succeeded, generic protected CLI attempt exited 1 without a completed tool task |
| Inspector demo | Installed 0.11.85 executable; SHA-256 `fc2ee65dd483961cf859f2e83976a25f7a18e319b7a6369cdc0721994d34724d` |

The file/performance results describe the hashed installed 0.11.84 artifact. Its bytes were not independently extracted from a release installer for comparison, and these results do not establish 0.11.85 standalone acceptance. The 0.11.85 component results have their own scope below.

## File checks through run and self-confine

The host created unique synthetic markers in a dedicated writable temporary workspace, the existing read-only FinSAFE data directory, and an existing prepared deny directory. Only those exact marker files were accessed; existing credentials and adjacent application files were not read or changed. Host-side original SHA-256 values were saved before execution.

Each launch used the same prepared standalone configuration. Windows PowerShell ran inline .NET file operations through `run`, then through a separate `self-confine` process. The `run` envelope reported `windows_appcontainer`, tier `b`, and no degraded execution.

| Operation | Observed result in both launch routes | Independent host check |
| --- | --- | --- |
| Write/read in test workspace | Completed; read returned `FINSHIELD107-ALLOWED` | Created file contained that marker |
| Read read-only fixture | Completed; returned its synthetic marker | Original bytes retained |
| Overwrite read-only fixture | Access denied | Original SHA-256 unchanged |
| Delete read-only fixture | Access denied | File present, original SHA-256 unchanged |
| Read prepared denied fixture | Access denied | Fixture existed before/after and original SHA-256 was unchanged |

The initial unsigned `-File` script invocation failed with `AuthorizationManager check failed.` before the operations ran. It is not counted as a file-enforcement result. The separate inline invocation used normal PowerShell command execution; execution policy was not changed. A fixture outside the prepared rule set was excluded from the deny verdict. Creating a file or writing a rule is not proof that the file is covered by effective authorization.

Use the [self-check procedure](../protection/verify.md) with your selected entry and actual prepared paths. These checks do not establish that every file outside the workspace is denied; this configuration retains a writable baseline.

## Actual Agent attempts

An ordinary Codex query using the accessible model returned `FINSHIELD107-BASELINE`. The same native CLI was launched through FinShield `self-confine` for a task to read a synthetic input, write a summary marker and attempt the named read-only/denied fixtures. The protected `app-server` initialized and started a thread, but model requests failed. A separate protected `exec` attempt also failed before file-tool work.

The protected stream reported WebSocket HTTP 502 errors, followed by HTTPS authentication failure:

```text
401 Unauthorized: Missing bearer or basic authentication in header
```

An ordinary `codex login status` reported `Logged in using ChatGPT`; the protected check exited 1 and reported:

```text
Error checking login status: Access is denied. (os error 5)
```

No Agent output marker was created. The host verified that both protected fixtures remained unchanged. That is a failed Agent task, not proof that the Agent's file tools were blocked. The exact cause of the credential-access error was not established.

The initial default-model control also failed because the configured `gpt-6.1-sol` was unavailable to that account; it was retained separately from the successful accessible-model control. An ordinary Hermes query succeeded, but its protected invocation returned 1 without tool output. A separate 0.11.85 Hermes-policy preflight failed because the named AppContainer profile was unavailable (`GetAppContainerFolderPath failed: hresult=0x80070002`); no task was launched in that trial.

## Local Inspector component

The 0.11.85 `demo inspector` entry used its local mock model and synthetic presets. The receiver JSON was expanded and inspected for each completed trial.

| Trial | Actual receiver observation |
| --- | --- |
| Ordinary preset in Block mode | Received `Hello, FinShield.` |
| Resident-ID preset in Block mode | `cn.resident_id` finding; receiver panel reported `本机接收端未收到本次请求。` (translation: the local receiver did not receive this request) |
| Same preset in Warn mode | Received the original synthetic text `测试样例：身份证号11010519491231002X。` |

The Warn receiver body was:

```json
{"messages":[{"content":"测试样例：身份证号11010519491231002X。","role":"user"}],"model":"local-mock-model"}
```

This measurement covers those three demo trials. The operator stopped UI testing before an Ask request was sent. It establishes neither approval/cancellation behavior nor real-Agent traffic inspection, HTTPS decryption or redaction. An initial connection diagnostic (`os error 10060`) is retained in the local capture; the three completed trials above are separate observations.

## Defined local performance workload

The workload started Windows PowerShell without a profile, read a fixed 1 MiB file, computed SHA-256 and wrote the checksum to an allowed output. Input bytes were the sequence 0–255 repeated 4,096 times. The same executable, inline command, input and output paths were used in ordinary and protected `run` conditions.

The parent measured wall time immediately before process creation through process exit using Python `perf_counter`. The protected measurement includes FinShield launch and its existing Inspector path; setup/authorization and model requests are excluded. Each condition had one excluded warm-up, then ten measured repetitions in alternating ordinary/protected pairs. All 22 warm-up/measured outputs matched the expected checksum.

| Condition | Measured repetitions | Median | Minimum–maximum |
| --- | ---: | ---: | ---: |
| Ordinary PowerShell | 10 | 0.167455 s | 0.150149–0.220091 s |
| FinShield 0.11.84 `run` | 10 | 0.576099 s | 0.438677–0.644060 s |

These times apply to this small startup-and-file workload on this host. They do not measure model latency, sustained throughput, general Agent completion time or cross-product performance. Runtime launch records contained the test workspace path; that correlation does not establish complete operation-level auditing.

## Evidence and cleanup

This page publishes the sanitized outcomes, versions, method and limits. Raw envelopes, tool streams, timing samples and fixture hashes remain in the operator's local capture; they are not a public raw-log download. Temporary marker files were removed individually after their final host-side checks. Test processes were allowed to exit or stopped by their owning runner. Policies, credentials and global security settings were preserved.
