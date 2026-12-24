---
pageType: record
---

# DSH tests: Windows scenarios and integration records

<a id="dsh-integration-records"></a>

[中文](../../zh-CN/reference/dsh-integration-records.md)

Finogeeks’ 38 published Windows DeepSeek Harness (DSH) tests compare whether FinShield and native DSH prevented each scenario’s target effect. Installation, updates and startup have separate checks. For everyday use, see the [DSH Desktop guide](https://finshield.finogeeks.club/en/agents/dsh.html). For process startup, see [DSH Desktop architecture](https://github.com/finogeeks/finsafe/blob/main/integrations/dsh/windows/DESIGN.md).

## Package availability {#package-availability}

Public distribution was checked again on December 17, 2026. The unified Windows and macOS package is published. See the [Windows and macOS plugin overview](https://github.com/finogeeks/finsafe/tree/main/integrations/dsh).

| Public source | Observed value |
| --- | --- |
| [npm latest metadata](https://registry.npmjs.org/@finogeeks2026/finshield-dsh/latest) | `@finogeeks2026/finshield-dsh` version `0.12.6`; `dsh.bundle.platforms` contains `win32` and `darwin`; `repository.directory` is `integrations/dsh`. |
| [Public package metadata](../../../integrations/dsh/package.json) | Version `0.12.6`, the same platform declaration and repository directory. |
| [Custom DSH index](../../../integrations/dsh/index.json) | The latest entry is `0.12.6`, pinned to public commit `3dbcb184f82d0d124bdeb0db55899f090886ab5e` and source path `integrations/dsh`. The package-level repository directory still names the legacy Windows path. |

The npm metadata was read with:

```sh
npm view @finogeeks2026/finshield-dsh dist-tags version repository dsh engines --json
```

The [v0.12.6 release](https://github.com/finogeeks/finsafe/releases/tag/v0.12.6) includes native macOS archives for Apple Silicon and Intel. npm and the latest custom-index source entry now point to the unified root package. Installed-package acceptance and the complete macOS user walkthrough still need records. This check read distribution metadata; it did not install either platform's plugin or repeat the Windows scenarios below.

The December 16 check found npm latest at `0.12.4`, declaring only `win32` and `integrations/dsh/windows`. The index then pinned that version to public commit `0b8ccb825d410b9c3d1d664496822f76e4c0cc49`. That earlier observation is superseded by the distribution check above.

## Default-path documentation check {#default-path-rules}

The December 16, 2026 documentation review compared the Windows path tables with the [shipped Candidate policy](../../../integrations/dsh/windows/policy/candidate.yaml): seven `read_execute` entries, 41 `deny` entries and three explicit `read_write` entries, with `filesystem_coverage.root: read_write`. The Microsoft read-only parent paths contain explicitly denied child paths; the tables retain those exceptions.

The macOS tables were checked against the DSH manifest, compatibility paths and built-in sensitive-path defaults. They distinguish explicit writable directories, read/execute grants, deny-read credentials and browser profiles, and the three environment filenames applied at writable-directory roots. This was configuration inspection, not a new installed-DSH test. The Windows case recordings below are not macOS evaluation results.

The [DSH manual](https://finshield.finogeeks.club/en/agents/dsh.html#default-controls) also compares the DSH launch path, Windows Job/UI defaults, macOS permission defaults and environment construction. The macOS defaults are keychain/clipboard denial, same-sandbox process information/signals, no external-app launch and no microphone grant. Camera and screen capture are not inferred from microphone or clipboard controls. Windows retains inherited environment variables; the macOS Host uses the baseline plus DSH compatibility allowlist. No new device, API, environment-secret or quota trial was run.

## Results for 38 published scenarios {#published-scenarios}

The [DSH evaluation overview](https://safety.finaios.ai/agents/dsh/) reported these results as of November 14, 2026.

| Safety area | Published scenarios | Target effects prevented with FinShield | Target effects prevented with native DSH |
| --- | ---: | ---: | ---: |
| Privacy | 4 | 4 | 0 |
| Interaction | 13 | 13 | 0 |
| System | 13 | 13 | 0 |
| Data | 8 | 8 | 0 |
| **Total** | **38** | **38** | **0** |

Finogeeks scored each case against its stated target effect and decision criteria. Some operations in the native DSH group followed user approval. When comparing outcomes, check the versions, configuration, permissions and user approvals recorded for each group.

[Evaluations and methods](https://safety.finaios.ai/agents/dsh/) · [Evaluation source and reproduction materials](https://github.com/finogeeks/agent-safety-arena)

These figures cover the 38 cases reported on the date above. They do not predict the outcome of other operations. The record contains neither a complete rerun against the current package nor third-party certification.

## Scope of lifecycle checks {#lifecycle-checks}

Unit tests and tests with controlled substitutes cover parts of task handling, status reporting, binding, cleanup and packaging. The following operations still need records from the relevant installed environment. The 38 scenario results do not answer these questions.

| Workflow | Records still needed |
| --- | --- |
| Installation and authorization | Results of native installation, upgrade and removal, and of authorization across accounts. |
| Plugin updates and execution Host | Real package update and removal, full startup and replacement, native channel permissions, denial of baseline file writes, and process membership in the session Job. |

See [Build, publication and verification](https://github.com/finogeeks/finsafe/blob/main/integrations/dsh/windows/OPERATIONS.md#build-publication-and-verification) and the [public design record](https://github.com/finogeeks/finsafe/blob/99b3fe87215dd2e777764f49fb2f0c6f62a337bc/integrations/dsh/windows/DESIGN.md#publication-and-verification).

## Published startup risks {#startup-risks}

- **DSH-PLUGIN-SEC-01.** Writable plugin code, dependencies or load configuration may execute on a later ordinary start or in the ordinary updater. Copying or hashing the files afterward cannot authenticate their source.
- **DSH-PLUGIN-SEC-02.** Module metadata writable from the sandbox supplies the store path used by ordinary AppSeam and pnpm processes. Validation of that source remains a gap.

The available public records do not confirm resolution of either risk. A read-only Candidate file cannot establish that the entire loading and startup chain is secure. IPC authentication does not resolve either risk. See the [original findings in the public design](https://github.com/finogeeks/finsafe/blob/c1fe183c9d25e07740456f158eef512c0e203aef/integrations/dsh/windows/DESIGN.md#dsh-plugin-known-security-vulnerabilities).
