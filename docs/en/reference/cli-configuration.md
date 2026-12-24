---
pageType: reference
---

# Agent sandbox CLI: FinShield commands and options

<a id="cli-and-configuration-reference"></a>

[中文](../../zh-CN/reference/cli-configuration.md)

Use FinShield’s Agent sandbox CLI reference to look up Windows Personal Edition configuration and preparation commands, published Job/UI launch options and PII settings. To edit a rule, see [Change one rule on a Windows standalone install](../protection/configuration-windows.md). To find out when a saved change takes effect, see [Change and apply settings](../protection/configuration.md).

For Linux and macOS policy and runtime requirements, see [Linux and macOS prerequisites](../overview/linux-macos.md) and [Install FinShield](../getting-started/install.md). To find the supported way to connect your Agent, see [Compatibility](../agents/compatibility.md).

## Configuration commands and launch options {#identify-the-command-version-and-configuration-target}

Use the commands below to check the installed version and list its options with the top-level `help` command. To find which operations your entry supports, see [Change and apply settings](../protection/configuration.md#currently-documented-entry-points). When you find an option in `help`, follow the steps for your entry to check its requirements and confirm the result.

In 0.11.84, `config --help`, `prepare --help`, and `self-confine --help` return an argument error. `run --help` returns `unknown flag: --help`. These errors occur while the CLI parses the help arguments, before any sandbox operation runs.

In the top-level help, look under `CONFIG OPTIONS`, `PREPARE`, and `RUN OPTIONS`. For another version, check its own help.

If you have several installations, plugins, or configurations, use the full path to the executable you intend to run. Otherwise, PATH may select another version. For `--yaml-path`, use the `effective.yaml` prepared by that installation.

Files with the same name can belong to DSH, OpenCode, or the standalone personal edition. Check the installation before you select the file. For example paths, see [Windows CLI integration example](../development/integration-cli-example.md#prepare-and-start).

```powershell
$finshieldExe = Join-Path $env:ProgramFiles 'FinSAFE\finsafe.exe'
& $finshieldExe --version
& $finshieldExe help
```

Launch options, configuration fields, and the program's own arguments go in different places. At launch, `--yaml-path` selects the effective configuration for this run. Put file rules in that configuration.

The launched program receives its arguments after `--`. Neither `--stdio inherit` nor `--stdio capture` changes file or network permissions.

| Command or option | What it does | Platform | Where to find the steps |
| --- | --- | --- | --- |
| `config materialize --candidate <path> --output <path> --on-conflict replace` | This command generates the Effective file from the selected Candidate and replaces the specified output file. It grants no Windows permissions. | Windows | Back up the files first. See [Change one rule on a Windows standalone install](../protection/configuration-windows.md#edit-windows-candidate). |
| `prepare plan --yaml-path <path> --json` | This command shows the permission plan. Review the targets and changes before you authorize it. | Windows | [Finish preparation](../protection/configuration-windows.md#prepare-windows-configuration) |
| `prepare apply --yaml-path <path> --json` | This command applies the preparation plan and changes permissions. | Windows | For administrator access under the same account and effects on generic AppContainer ACLs, see [Finish preparation](../protection/configuration-windows.md#prepare-windows-configuration). |
| `self-confine --yaml-path <path>` | The path selects the effective configuration for this Windows run without relying on the installation default. The file can exist before authorization. Use `prepare check` to check its preparation state. | Windows | [Windows CLI integration example](../development/integration-cli-example.md#prepare-and-start) |
| `prepare check --yaml-path <path> --json` | This command checks preparation without changing permissions. Exit code 0 does not mean preparation matches. Check the JSON: preparation matches only if `result` is `same`. If `result` is `incomplete`, read `differences` and the original error. | Windows | For other results, see [Finish preparation](../protection/configuration-windows.md#prepare-windows-configuration). Then test actual permissions inside the protected process. See [Check that protection works](../protection/verify.md). |
| `--stdio inherit` | Add this option after `run` or `self-confine` to inherit input and output. Include it when following an interactive Agent example. | Windows | [Windows CLI integration example](../development/integration-cli-example.md#prepare-and-start) |
| `--stdio capture` | Add this option after `run` or `self-confine` to capture standard input and output instead of inheriting the terminal. The non-interactive `run --json` examples for Windows 0.11.84 use it to collect a JSON execution record. Omit it in an interactive Agent session. | Windows | [Collect a Windows record](../protection/records-collect-windows.md) |
| `--integration-id <id>` | Add this option after the execution subcommand to label the source of the run record. The label does not select permissions or desktop defaults, or adapt the program to a particular Agent. Changing it adds no protection. | Windows | [Windows CLI integration example](../development/integration-cli-example.md#prepare-and-start) |
| `--` | Put the program to launch and its arguments after this separator. Keep the program's own arguments out of the FinSAFE options. | Windows | [Windows CLI integration example](../development/integration-cli-example.md#prepare-and-start) |
| `--windows-ui-*`, `--windows-desktop` | Use these launch options on Windows entries that support them. Do not put them in the Candidate as fields with the same names. | Windows | [Set UI permissions with the CLI](../protection/windows-security.md#cli-ui-permissions) |

For a launch template and file tests you can undo afterward, see [Windows CLI integration example](../development/integration-cli-example.md#prepare-and-start). For Codex and Claude program arguments, follow the guide for your Agent in [Connect your Agent](../agents/README.md).

## Desktop and Job UI options

To look up values for the clipboard, UI-object isolation, desktop control, system settings, IME, injection, and the initial desktop, see [Set UI permissions with the CLI](../protection/windows-security.md#cli-ui-permissions).

`--windows-ui-clipboard read` removes the clipboard read restriction. Writes stay restricted. This option does not require a user click to allow a read. `--windows-ui-isolation desktop` controls UI isolation. A separate option, `--windows-desktop inherit`, selects the initial desktop.

Allowing a group of operations changes only that group's restriction. AppContainer and other object permissions still apply.

Record the default before you change it. Then test one allowed operation and one denied operation as described in [Check that protection works](../protection/verify.md). For settings available in a plugin, find its guide in [Connect your Agent](../agents/README.md).

## YAML fields and launch options

Use the table to find a field and check how it affects this launch.

| Setting | Where to look | How it affects this launch |
| --- | --- | --- |
| File coverage and path permissions | [File-permission fields](../protection/configuration-fields.md#file-permission-fields) | The launch command uses the selected effective configuration. It grants no new file permissions. |
| Network mode and destinations | [Network and PII fields](../protection/configuration-fields.md#network-and-pii-fields) | The effective mode determines where traffic goes. Even after a successful launch, check whether a real request uses the proxy and undergoes content inspection. See [Network, outbound data and PII](../protection/network-pii.md#request-checks). |
| PII, redaction, and retention | [Network, outbound data and PII](../protection/network-pii.md) | A standalone PII plugin test shows only the detector's output. To confirm inspection of an Agent request, check the actual request and the body that reached the receiver. See [Sensitive text (PII)](../protection/pii.md#verify-that-original-content-was-not-sent). |
| Resources | [Resource fields](../protection/configuration-fields.md#resource-fields) | Check whether the platform enforces the limit and which value takes effect. A value of `max` sets no finite quota. See [Defaults and unlimited values](../protection/resource-limits.md#defaults-and-unlimited-values). |
| UI and initial desktop | [Set UI permissions with the CLI](../protection/windows-security.md#cli-ui-permissions) | Supply these as launch options. Do not write them as YAML fields. |

A CLI option does not always override YAML. First check whether the option and the field affect the same setting for the same entry and configuration. Then follow the documented behavior for that setting.

## How saved configuration takes effect

Check the saved input, the generated or selected configuration, the prepared permissions, and the running process. Follow the steps for your entry in [Change and apply settings](../protection/configuration.md#choose-the-activation-workflow).

For the PII example, see [How saved configuration becomes effective](../protection/configuration-fields.md#how-saved-configuration-becomes-effective). It covers configuration generation, authorization, and the Inspector refresh. Other CLI or plugin workflows may use different steps.

Do not edit the generated `effective.yaml` by hand. See [Change one rule on a Windows standalone install](../protection/configuration-windows.md). If your endpoint range is already narrower than the example, keep your existing range. See [Network and PII fields](../protection/configuration-fields.md#network-and-pii-fields).

## What to record and check after a change

Record the product and platform versions, the executable you ran, and the selected configuration. Note which setting you changed, its old and new values, and the authorization or activation result. Keep the test input, the original result, and the final state.

Check input and output, files, desktop behavior, and network traffic separately. See [Check that protection works](../protection/verify.md).

For the records to keep in a formal evaluation, see [Evaluation and evidence](../protection/evaluation.md).

> **Limits**
>
> - For an entry documented as a test release, use the version named in its guide. Fields in older documentation or source code may no longer apply. If an option is undocumented, the configuration path is unclear, or the versions conflict, include the `help` output, the actual versions, and a redacted error when you [get help](../getting-started/troubleshoot.md#get-help).
> - Legacy wrapper YAML, Windows Candidate, Effective, and legacy JSON serve different purposes. Files with the same name are not interchangeable across these formats. Check the installation and format before using a file.
>
> For results from specific releases, see [Protection verification and performance evidence](verification.md).
