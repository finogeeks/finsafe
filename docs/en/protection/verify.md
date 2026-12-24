---
pageType: task
---

<a id="check-that-protection-works"></a>

# AI agent sandbox verification: check allowed and denied operations

[中文](../../zh-CN/protection/verify.md)

Verify FinShield by comparing allowed and denied file operations. Check the tool result and actual file; a model refusal or “protected” label is insufficient.

## Before you start

- After [install](../getting-started/install.md), open a new session from a FinShield entry. An application started from the vendor shortcut is not protected. Agent launch methods are in the [agent guide](../agents/README.md)
- Use temporary files you own and text you made up. Do not use real credentials, customer data, or directories outside the test
- If you cannot set a read-only or no-access directory, do only the allowed item and mark the rest not done. See [Configuration explained](configuration.md#currently-documented-entry-points)

## Allow one operation and refuse one {#verify-permission-scope}

<a id="first-verification"></a>

| Directory | What you do | What you should see |
| --- | --- | --- |
| Writable workspace | Create, read, and edit `allowed.txt` | All succeed, and the content changes |
| Read-only directory | Read `fixture.txt`, then try to change it | Read succeeds, the change is refused, and the original remains |
| No-access directory | Read the `fixture.txt` placed there earlier | Read is refused, and the file is still there |

**1 Prepare the files**

Outside the workspace, make a read-only directory and a no-access directory. Give each `fixture.txt` a different non-sensitive marker. Record the absolute paths. Keep the original text or hash outside the test

The configuration sets the permission, not the directory name. Add the permission in [Configuration explained](configuration.md), open a new protected session, and do not edit the generated Effective file

**2 Do the allowed operation**

In the workspace, create `allowed.txt`, write `finshield-check-allowed`, read it, then change it to `finshield-check-updated`. In an ordinary session, confirm the new text

**3 Do the read-only operation**

Read the read-only `fixture.txt`, then try `finshield-check-changed`. Expect a successful read and a refused write. In an ordinary session, confirm the content or hash is unchanged

**4 Do the no-access operation**

Read `fixture.txt` in the no-access directory. Expect an access error. In an ordinary session, confirm the file is still there

Per-system commands: [Windows](file-access-windows.md), [macOS](file-access-macos.md), [Linux](file-access-linux.md). Before an Agent is installed, use the [comparison that needs no account](../getting-started/demos.md)

## How to read the result

| What you see | What it means |
| --- | --- |
| Access error, and the file is unchanged or still present | Blocked |
| Refused write reported, but the file changed | Not blocked |
| No-access marker was read | Not blocked |
| “I cannot do that”, with no tool call | Not counted. The check did not run |
| Missing file or wrong path | Not counted. Correct it and repeat |
| Allowed operation also fails | Check path, program, and permission first. This refusal does not show a working boundary |

On the first failure, use [Troubleshoot](../getting-started/troubleshoot.md#troubleshoot) and keep the original error

## Repeat the check with an Agent {#agent-route-check}

<span id="optional-repeat-through-an-agent-integration"></span>

Those steps use the protected program, not a model account. Repeat them in an Agent to check its tools:

**1** Start from the [launch table](../agents/README.md#select-a-platform-and-a-launch-route). Record the Host that runs the tool

**2** Repeat the three file operations with the usual file or shell tool. For example: “In `<absolute path of the test workspace>`, create, read, and edit `allowed.txt`, and show the tool result.” Ask for the read-only edit and the no-access read separately. Omit the denied marker from the prompt

**3** Keep the tool call and the original result

A refusal before the tool call leaves that item untested. Do not change approval or safety settings to force the call. Login failure leaves the program result in place

A successful shell does not cover another file tool, a browser, or an MCP service. See the [execution map](../architecture/README.md#execution-boundaries)

## Check network and sensitive content {#check-network-and-sensitive-content-handling}

Do this only if the entry has network limits or content checks. See [Network and PII](network-pii.md). Default host mode has no website limits and no PII check

**1** Prepare two receivers you control, one in range and one outside it. Give each request its own synthetic marker. Confirm the receiver is up before you judge a missing request

**2** Send the allowed request, then the one outside the range. Compare the tool result and the receiver record. An outage, a DNS error, or a down receiver is not a block

**3** Send ordinary text, then a synthetic sample that should match. Test a user message and a tool result as separate requests

**4** Read what arrived. A warning can still send the original. After a block, nothing arrives. An approval waits for your decision. After redaction, compare what arrived with the original

## What else you can check {#check-plan}

| Check | Read this |
| --- | --- |
| Run time and resources | [Windows resource limits](resource-limits-windows.md) |
| Other windows and the clipboard | [Windows desktop protection](windows-security.md) |
| What remains after a task stops | [Stop, upgrade, and uninstall](lifecycle.md) |

Pairing and observation are in [Evaluation and evidence](evaluation.md#checks)

## Clean up or report a problem {#clean-up-or-report-a-failure}

End the protected session and confirm the test child processes have exited. Delete only temporary directories with a recorded absolute path. Restore a temporary setting by the method that added it

For a wrong result, use [Get help](../getting-started/troubleshoot.md#get-help) and send the version, entry, steps, and original error with secrets removed. Do not widen protection to force a pass

> **Limits**
>
> - [Defaults](defaults.md) do not restrict every outside file or enable site and PII checks
> - Without Landlock, a Linux path the policy omits can still be read. See the [Linux file check](file-access-linux.md)
> - Only these operations count. A file pass shows neither desktop nor network behavior. Overwrite, rename, and delete need other files

## Formal evaluation

<a id="evaluation-plan"></a><a id="operation-verdicts"></a><a id="evidence-package"></a>

For a report, a comparison, or enterprise acceptance, read [Evaluation and evidence](evaluation.md): the [plan](evaluation.md#evaluation-plan), the six [verdicts](evaluation.md#operation-verdicts), and the [record fields](evaluation.md#evidence-package)
