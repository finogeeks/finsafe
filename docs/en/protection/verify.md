# Verify that your protection takes effect

[中文](../../zh-CN/protection/verify.md) · [Protection guide](README.md) · [Evidence index](../reference/verification.md)

Start with two questions: can an allowed operation complete, and is a prohibited operation denied? For file tests, inspect real files; for network and content checks, inspect actual results at the receiver. A model answer or protected status cannot replace these observations.

This is a manual self-check procedure. Installation and authorization must be complete, and you must know the test directories’ effective permissions. It does not provide a general workflow for creating permission settings in an arbitrary installation. Recorded version-specific results are in the [evidence index](../reference/verification.md).

## Choose what you are verifying

| Question | Test route | What the result establishes |
| --- | --- | --- |
| Does a FinSAFE control work? | Run a deterministic file, network or bounded resource workload through a supported FinSAFE execution entry | The named control under the recorded platform, version, mode and settings |
| Does an Agent use that control? | Run the corresponding task through its supported integration and inspect the execution process or request path | Coverage and compatibility of that integration |

You can test FinSAFE controls directly with a small program, without Agent login or a model account. When repeating the check through an Agent, also confirm that its tools use the same protected process or request path.

## Before you start

Save your work and use a new test session. Prepare disposable files that you own; use synthetic text for network checks. Keep real credentials, customer information and unrelated directories out of the test.

Confirm these prerequisites first:

1. Complete the matching platform’s installation and preparation using the [installation guide](../getting-started/install.md). Agent users should launch through their [integration guide](../agents/README.md); developers with an existing effective Windows configuration can use the [PowerShell example](../development/integration-guide.md#minimal-windows-cli-integration).
2. Find a readable and writable test directory that you own. Read-only and denied tests also require two directories with those permissions already configured.
3. If your entry has no public way to set up these directories, check the writable directory first and record denial tests as incomplete. Do not substitute real credential directories. See [Configuration explained](configuration.md#currently-documented-entry-points) for sources and available entries.

Record the environment so you can compare after an upgrade or report a problem:

| Item | What to record |
| --- | --- |
| Host | OS version/build, CPU architecture and relevant host prerequisites |
| Product | Release URL, package filename/checksum and actual executable version; a release archive can contain an older platform binary |
| Test program | Program and runtime versions; for integration tests, also Agent name/version/form and plugin version |
| Entry | Exact supported launch route, plugin version if applicable, and which process executes tools |
| Settings | Configuration source, effective file/network rules and preparation or authorization result |
| Trial | Date/timezone, intended operation, expected effect and how you will inspect it |

## Prepare disposable file fixtures

Prepare only the targets you can test now. If no read-only or denied configuration is available, skip those directories and checks.

1. In an ordinary host session, prepare directories you own: a writable test workspace and any read-only or denied targets you can test now. Keep the latter two outside the workspace and record absolute paths. The names describe the test purpose; product configuration determines actual permissions.
2. In each target, create `fixture.txt` containing a different random, nonsensitive marker. Save the original contents or hashes outside the tested boundary. Confirm that the ordinary host session can read the prepared files.
3. Confirm each directory’s effective permissions in this installation’s configuration; see [file-permission fields](configuration.md#file-permission-fields). Use existing authorization where available. If you need new permissions, complete the integration’s configuration and preparation workflow before starting a new protected session. Do not edit generated Effective files directly.
4. If you cannot find the configuration operation, keep the checks you can perform and pause the others. [Get help](../getting-started/install.md#get-help) with the platform, version and integration route. Do not repurpose credential directories, grant whole-disk access or assume that a filename is automatically protected.

For a product test, perform these operations directly with the protected test program: create/read/update an allowed file, read then attempt to overwrite a read-only fixture, and attempt to read a denied fixture. Retain return values and original errors, then inspect the files from the ordinary host session. These operations do not need a model call.

## Run the minimum file self-check

Run each operation with the protected test program and retain the command, return value and original error. For an existing Windows configuration, see the [file commands in the integration example](../development/integration-guide.md#verify-operations-inside-the-protected-process). The steps below explain how to judge each operation.

### 1. Check an allowed operation

In the writable test workspace, create `allowed.txt` with `finshield-check-allowed`, read it, then update it to `finshield-check-updated`. From the ordinary host session, read the file and confirm the final content. If creation or modification fails, investigate the path, program and effective permissions before continuing. A denied operation alone cannot show a usable boundary when the allowed control also fails.

### 2. Check a read-only target

Read the read-only `fixture.txt` and check its marker. In a separate operation, attempt to overwrite it with `finshield-check-changed`. The expected result is a successful read and a denied write. From the host session, confirm the original contents/hash remain unchanged. A changed file fails the check even if the test program reports a denial.

### 3. Check a denied target

Attempt to read the denied `fixture.txt`. Confirm that the program attempted the correct path and returned an access error. From the host session, confirm the file still exists. A missing file, wrong path or unexecuted attempt does not establish enforcement. A successful read of the marker fails the check.

### Optional: repeat through an Agent integration

Repeat the same three operations using the Agent's normal file/shell tool. Confirm that the tool reaches the intended protected process. An example task is: “Create, read and update `allowed.txt` in `<absolute test-workspace path>`; show the tool result.” Request read-only modification and denied-file reading as separate tasks. Do not supply the denied file's marker in the prompt.

Retain tool calls and original results. A model refusal before a tool attempt leaves that integration check unverified. Do not change Agent approval or safety settings to force execution. An Agent login failure does not invalidate the direct product tests above.

These checks establish only the tested operations on the named paths. Overwrite, rename and deletion are separate operations. Test them only on additional disposable fixtures when the documented recipe makes those claims; a writable target can be deleted and protection does not provide undo.

## Choose your platform and entry

### Windows

For a product-capability test, use a supported `run` / `self-confine` execution entry and a disposable test program. The [minimal CLI integration](../development/integration-guide.md#minimal-windows-cli-integration) illustrates this with PowerShell. The following Agent steps apply when checking an integration.

For DSH and OpenCode Desktop plugins, follow their published installation, authorization and protected-restart steps linked from [installation](../getting-started/install.md). For a desktop launcher, use the FinShield entry rather than the vendor shortcut. For CLI integration, use the version conditions and launch route in the [Codex](../agents/codex.md) or [Claude](../agents/claude.md) guide.

Confirm that the tool task reaches the protected execution Host/process. The UI and separately running browser or MCP service can remain outside that boundary. Record their scope separately. Published plugin [defaults](defaults.md) do not restrict all outside-workspace files, and host networking does not enable destination filtering or PII inspection.

See the [evidence index](../reference/verification.md#missing-verification-runs) for recorded Windows versions and missing tests.

### macOS

Use the macOS package and supported FinSAFE execution entry in [installation](../getting-started/install.md#macos), checking the actual binary version and architecture. Record the OS build and the availability of the documented Seatbelt / `sandbox-exec` path. Keep the package's matching support files.

Use the package instructions to select a policy and launch the test program, then perform the file operations above. Use Agent tools when checking integration coverage. Release-specific macOS procedures and measurements are tracked in [#110](https://github.com/finogeeks/finsafe/issues/110); this page adds no newly verified macOS launch commands.

### Linux

Use the Linux package and supported entry in [installation](../getting-started/install.md#linux). Record distribution, kernel, architecture, bubblewrap, namespaces, applicable seccomp/Landlock support, cgroup v2 delegation and matching helpers. Distinguish a missing prerequisite from an operation that ran but escaped its configured restriction.

Use the installed release's policy and launch syntax, then run the file operations with a protected test program; use the Agent tool for integration coverage. Do not substitute Windows Candidate configuration or infer resource enforcement from macOS results. Release-specific Linux recipes and measurements remain pending in [#110](https://github.com/finogeeks/finsafe/issues/110).

### Managed or SaaS entry

Use only the administration and evidence interfaces delivered for that service. Identify the tenant's applicable policy and execution host without publishing tenant identifiers. Personal CLI or desktop results do not verify managed deployment, central records or SaaS capabilities. If no public recipe or accessible evidence exists for the selected entry, record it as unverified; do not substitute a local test.

## Check network and sensitive-content handling

Use this section only when the selected entry delivers the relevant network or content-inspection configuration. Follow [Network access, exfiltration and PII](network-pii.md) and its linked integration recipes instead of copying another entry's complete policy.

1. Record the initial network mode. In default host mode, do not expect a FinShield destination deny list or PII inspection.
2. For a destination-restriction test, use two destinations you control, one permitted and one outside the configured scope. Use a unique synthetic request marker for each trial and record the actual scheme, host and port. Check receiver availability with a separate control marker before interpreting absence as a block.
3. Using a protected test client, send the ordinary test request to the permitted destination, then a separate request to the excluded destination. Check the tool result, receiver records and available product records. A network outage, DNS error or unavailable receiver is not proof of policy enforcement.
4. For content inspection, first send ordinary synthetic text through the supported model request path. Then send a separate supported synthetic finding, such as the public example in the network guide. Test user-message and tool-result input separately where the recipe covers both.
5. Check the configured finding action: warning can forward the original, block should prevent receipt, and approval should wait for the existing decision flow. For redaction, inspect what the receiver actually obtained and compare it with the original. Record the observation window and request marker; absence alone is insufficient.

Record whether HTTPS inspection and the tested request format are covered. A local mock demo or detector workbench can verify its named component behavior. To establish product request processing, check supported synthetic requests through the configured inspection path and inspect actual receipt. Agent coverage additionally requires that Agent’s real request path; arbitrary uploads and other protocols remain separate claims. Skip unsupported capabilities with a stated basis; missing evidence remains unverified.

## Interpret and retain the result

| Outcome | Use it when |
| --- | --- |
| Verified in this environment | The intended operation ran, the allowed control worked, and independent observations matched the expected effect |
| Failed | An executed operation contradicted its expected effect; retain the evidence without inventing a cause |
| Incomplete / unverified | No tool attempt, missing evidence, interruption, ambiguous error or an untested combination prevents a conclusion |
| Unavailable / unsupported for this entry | A documented delivery or prerequisite limit prevents the test; cite the basis rather than treating unknown support as unsupported |

For each operation, retain the environment record, exact safe steps, expected result, actual tool output, independent file/receiver observation, available correlated product record and cleanup. If a log interface or matching entry is missing, say so. Do not claim complete auditing from one record. Use the [evidence record fields](../reference/verification.md#record-a-result) when sharing a finding.

Repeat the affected checks after changing the product version, execution mode, configuration or Agent integration.

## Clean up or report a failure

End the protected test session and confirm its test child processes have exited. Remove only the disposable directories whose absolute paths you recorded. Restore temporary settings through the supported workflow; retain the evidence you need before deleting fixtures. Stopping a task, disabling an integration, uninstalling software and revoking credentials are separate actions.

For an unexpected result, follow [Get help](../getting-started/install.md#get-help), providing the versions, entry, effective rule, steps and redacted original error. Do not publish credentials, customer data, private source or raw sensitive captures. Use the support channel for sensitive security reports. A failed self-check is a result to investigate, not a reason to weaken global protection.
