---
pageType: record
---

# DeerFlow tests: Windows and macOS integration records

<a id="deerflow-integration-record"></a>

[简体中文](../../zh-CN/reference/deerflow-integration-records.md)

DeerFlow tests under FinShield 0.12.9 completed real-model local CLI tasks on Windows and macOS, with retrieved artifacts matching the stored bytes. The December 20, 2026 runs used the published PyPI adapter and official DeerFlow code. Windows reused existing Personal preparation; Linux real-model installation and interactive TUI acceptance remain unverified.

## Published package

[finshield-deerflow 0.12.9](https://pypi.org/project/finshield-deerflow/0.12.9/)
was published through PyPI Trusted Publishing. Its version follows the unified
FinShield release version.

- [Public source](https://github.com/finogeeks/finsafe/tree/fb8281227c088b6bdaa91c8b8d1301e89a0b641d/integrations/deerflow).
- [Successful publication workflow](https://github.com/finogeeks/finsafe/actions/runs/50573504241).
- PyPI wheel SHA-256: `832d56065614d09062d13ab47196402db563f315fb257dd65776356a91db3213`.
- Requires Python 3.12+ and the DeerFlow 2.3 development API.

## Real-model local CLI runs, 2026-12-20

Both platforms used unmodified official DeerFlow at
`b5677bd17128dcce5531a1cc521345af9a27a7e9`, new Python environments, the actual
PyPI adapter 0.12.9 and public FinShield 0.12.9. The official embedded CLI
called the real DeepSeek API. No web account or web services were used.

| Platform and entry | Actual result |
| --- | --- |
| Windows x64, Python 3.12.14, `deerflow --json` | The protected-directory tutorial layout completed in 52.765 s, exit 0. The model wrote/ran Python, read files and generated Markdown/CSV containing 5050. Both artifacts matched between the official client and native bounded download. |
| macOS 26.6.1 arm64, Python 3.12.13, `deerflow --json` | 49.635 s, exit 0, empty stderr. Revenue 5000, cost 2700, profit 2300 and sum 5050 matched checks. The official client retrieved three artifacts with matching stored bytes. |

Windows attested `windows_appcontainer` and `degraded_execution=false`.
Owned canary writes inside the source/configuration root and the standalone
Python installation were denied; their contents remained unchanged. Source,
Python, venv and operator configuration were under the Personal policy's
read/execute FinSAFE directory, separate from task-writable data.

macOS supplementary native reads attested Seatbelt `enforce`, no fallback
and no degradation. The normal user policy retained Personal protections,
read-only source/Python paths and a separate writable DeerFlow data root.
Its file hash stayed
`be2cb06d0e8c8cff1cd1c4dbcd18c8587e2879d37b6e7ea56f404397bc097f22`.
A fresh native archive download matched public `SHA256SUMS`.

The CLI and task processes exited. Model keys were supplied in process
environment, excluded from the repository and redacted in captured output.
Temporary credential-receiving material on the Mac was removed.

## Earlier checks and evidence limits

An earlier Windows real-model CSV task completed in 58.257 s, exit 0,
and a launcher summation returned 5050. That exploratory installation used a
different directory layout. The published tutorial uses the separately
checked protected-directory layout above.

Windows reused existing Personal preparation after upgrading from 0.12.6.
Candidate and Effective hashes did not change. This does not establish a
clean-OS installation or first-preparation result. One model response called
its environment Linux; actual native evidence identified Windows.

The earlier native baseline was official DeerFlow
`324c90a578429c51a684521891d6a7b2ddd2f7f0`. macOS and Linux fixture checks used
fixed model responses and the public Actions adapter artifact 0.12.9.
They covered file operations, uploads/deletion, artifacts, bounded output and
timeouts. Their artifact wheel is separate from the actual PyPI wheel above.
Linux's real-model new-user CLI installation has not been run.

## User steps and remaining acceptance

- [Local CLI tutorial](https://finshield.finogeeks.club/en/agents/deerflow.html).
- Interactive TUI and arbitrary Windows Bash compatibility need separate checks.
- First-time human reader acceptance of the revised public tutorials is pending.
