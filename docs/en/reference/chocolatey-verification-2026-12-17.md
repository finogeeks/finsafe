---
pageType: record
---

# AI sandbox installation: Chocolatey install and uninstall verification

<a id="chocolatey-installation-verification"></a>

FinShield 0.12.3 on Windows x64; recorded December 17, 2026.

[简体中文](../../zh-CN/reference/chocolatey-verification-2026-12-17.md)

These AI sandbox installation results cover the approved `finshield` package’s successful install from the public Chocolatey feed and uninstall on a clean, disposable GitHub-hosted Windows runner. This is the post-approval verification requested in [#217](https://github.com/finogeeks/finsafe/issues/217). Protection activation, desktop preparation and reboot behavior were outside the run.

## Approval and earlier evidence

The public package API reported `IsApproved=true`, `PackageStatus=Approved`, `PackageTestResultStatus=Passing` and `PackageValidationResultStatus=Passing`. Its `PackageApprovedDate` was `2026-12-15T12:41:19.96`.

- [Package page](https://community.chocolatey.org/packages/finshield/0.12.3).
- [Publication run](https://github.com/finogeeks/finsafe/actions/runs/49492170279): local-package installation, upgrade from 0.12.2, uninstall and submission passed.
- [Chocolatey verifier log](https://gist.github.com/choco-bot/4632cd7d8d7155ca9fb59a789eac0674): community-feed installation and uninstall passed on Windows Server 2019 before approval.

## Post-approval run

[Acceptance run](https://github.com/finogeeks/finsafe/actions/runs/50012395289), job `Chocolatey community`, artifact `chocolatey-community`:

| Field | Recorded value |
| --- | --- |
| Tested source commit | `3841896f3c0bb2e45b9fe02579b190d6eac13619` |
| Host | `windows-2025`, Windows build `10.0.26100.0`, x64 |
| Chocolatey | `2.7.5` |
| Approval checked at | `2026-12-17T08:40:30.8745768Z` |
| Package source | `https://community.chocolatey.org/api/v2/` |
| Installed CLI | `finsafe 0.12.3` |
| Authenticode signature | `Valid` |

The run did not build a local package. It ran:

```powershell
choco install finshield --source=https://community.chocolatey.org/api/v2/ -y
```

Actual output included:

```text
Downloading package from source 'https://community.chocolatey.org/api/v2/'
 The install of finshield was successful.
Chocolatey installed 1/1 packages.
```

Installation exited with code `0` in 22.47 seconds. Assertions found exactly one product registration, the expected installed version, a valid CLI signature and exactly one machine PATH entry.

The runner executed the installed `finsafe.exe version`, which printed `finsafe 0.12.3`. It then ran:

```powershell
choco uninstall finshield -y --no-progress --execution-timeout=180 --use-package-exit-codes
```

Uninstall exited with code `0` in 10.47 seconds. Product registration, CLI/service/uninstaller binaries, machine PATH entry, product services and Chocolatey package state were absent. The JSON report ended with `result=passed` and `remainingInstallations=[]`.

## Scope and repeatability

The test covers silent installation and uninstall before protection activation. It does not exercise the desktop preparation flow, active protection or reboot behavior. It checks the CLI at its registered installation path and the machine PATH value; opening a new interactive shell remains outside the hosted test.

To repeat the community check, run [Chocolatey package acceptance](https://github.com/finogeeks/finsafe/actions/workflows/chocolatey-acceptance.yml) with `community=true` and `publish=false`. This mode verifies the version named by the package definition against the public feed; it never submits a package. Normal local-candidate installation and upgrade tests remain the prerequisite for publication.

User instructions: [Install FinShield](../getting-started/install.md#chocolatey).
