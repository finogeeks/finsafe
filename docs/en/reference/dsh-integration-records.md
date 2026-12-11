---
pageType: record
---

# DSH integration records

[中文](../../zh-CN/reference/dsh-integration-records.md)

These records cover published scenarios for the Windows DSH integration and the checks still needed for installation, updates and startup. For everyday use, see the [DSH Desktop guide](../agents/dsh.md). For components and startup, see [DSH Desktop architecture](../architecture/dsh.md).

## Results for 38 published scenarios {#published-scenarios}

The [DSH evaluation overview](https://safety.finaios.ai/agents/dsh/) reported these results as of November 14, 2026.

| Safety area | Published scenarios | Target effects prevented with FinShield | Target effects prevented with native DSH |
| --- | ---: | ---: | ---: |
| Privacy | 4 | 4 | 0 |
| Interaction | 13 | 13 | 0 |
| System | 13 | 13 | 0 |
| Data | 8 | 8 | 0 |
| **Total** | **38** | **38** | **0** |

Each case defines the target effect and the criteria for counting it as prevented. Finogeeks published the evaluations. Some native DSH operations followed user approval. The case records describe differences in configuration, version and permissions between the two groups. The results cover the published scenarios. They neither certify the product independently nor document a complete rerun against the current package. Other operations fall outside their scope.

[Evaluations and methods](https://safety.finaios.ai/agents/dsh/) · [Evaluation source and reproduction materials](https://github.com/finogeeks/agent-safety-arena)

The figures use the reporting date from the original tutorial. For each result, check the version, configuration, user approval and decision criteria in the linked case.

## Scope of lifecycle checks {#lifecycle-checks}

The 38 scenario results cannot substitute for the lifecycle checks below.

| Available evidence | Checks that still need records from the relevant environment |
| --- | --- |
| Unit tests and controlled substitutes cover parts of task handling, status reporting, binding, cleanup and packaging. | Native installation, upgrade and removal, and authorization across accounts. |
| The published DSH evaluations describe each case’s target effect and outcome. | Actual package update and removal, full startup and replacement, native channel permissions, denial of writes to baseline files, and session Job relationships. |

See [Build, publication and verification](https://github.com/finogeeks/finsafe/blob/main/integrations/dsh/windows/OPERATIONS.md#build-publication-and-verification) and the [public design record](https://github.com/finogeeks/finsafe/blob/99b3fe87215dd2e777764f49fb2f0c6f62a337bc/integrations/dsh/windows/DESIGN.md#publication-and-verification).

## Published startup risks {#startup-risks}

- **DSH-PLUGIN-SEC-01.** Writable plugin code, dependencies or load configuration may execute on a later ordinary start or in the ordinary updater. Copying or hashing the files afterward cannot authenticate their source.
- **DSH-PLUGIN-SEC-02.** Module metadata writable from the sandbox supplies the store path used by ordinary AppSeam and pnpm processes. Validation of that source remains a gap.

The available public records do not confirm resolution of either risk. A read-only Candidate file cannot establish that the entire loading and startup chain is secure. IPC authentication does not resolve either risk. See the [original findings in the public design](https://github.com/finogeeks/finsafe/blob/c1fe183c9d25e07740456f158eef512c0e203aef/integrations/dsh/windows/DESIGN.md#dsh-plugin-known-security-vulnerabilities).
