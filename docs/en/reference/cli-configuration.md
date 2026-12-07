# Advanced CLI and configuration

[中文](../../zh-CN/reference/cli-configuration.md) · [Reference](README.md) · [Configuration effects](../protection/configuration.md)

This page collects common Windows entries for launching with effective configuration, setting Job/UI options and configuring PII. To run a command from the beginning, start with the [Windows configuration and CLI steps](../development/integration-guide.md#minimal-windows-cli-integration). For Agent plugin installation, use the [integration guides](../agents/README.md).

See [platform conditions](../overview/linux-macos.md) and [installation](../getting-started/install.md) for Linux / macOS policy and runtime requirements. Use the selected version’s main help to check available options.

## Classify an option before using it

Launch options, configuration fields and application arguments belong in different places. For example, `--yaml-path` selects the effective configuration, file rules belong in that configuration, and arguments after `--` go to the launched program. The table below follows this order.

For an entry documented as a test release, use the stated version. Fields in old documents or source code may not be current interfaces. See [Configuration explained](../protection/configuration.md#currently-documented-entry-points) for configuration sources and available operations.

## Identify the command, version and configuration target

Select the actual standalone EXE, record its version, then read the main help:

```powershell
$finshieldExe = Join-Path $env:ProgramFiles 'FinSAFE\finsafe.exe'
& $finshieldExe --version
& $finshieldExe help
```

In 0.11.84, `config --help`, `prepare --help` and `self-confine --help` return an argument error. Use `help` above and read its `CONFIG OPTIONS`, `PREPARE` and `RUN OPTIONS` sections. Check the actual help again for a newer version.

With several installations, plugins or configurations, use the actual EXE’s full path to avoid a different PATH version. `--yaml-path` requires the `effective.yaml` prepared by that installation; do not select it by filename alone. See the [example prerequisites](../development/integration-guide.md#minimal-windows-cli-integration) for the paths you need.

| Entry or option | Purpose and position | Defaults and activation boundary |
| --- | --- | --- |
| `config materialize --candidate <path> --output <path> --on-conflict replace` | Generate an explicit Effective output from the selected Candidate | Replaces the output file; does not grant Windows permissions. Back up and review edits using the [configuration steps](../protection/configuration.md#edit-windows-candidate) |
| `prepare plan --yaml-path <path> --json` | View the permission plan for this configuration | Review targets and changes before authorization |
| `prepare apply --yaml-path <path> --json` | Apply preparation for this configuration | Changes permissions; see [preparation](../protection/configuration.md#prepare-windows-configuration) for same-account elevation and effects on generic AppContainer ACLs |
| `self-confine --yaml-path <path>` | Select a prepared effective configuration for this Windows execution | The example selects explicitly rather than relying on an installation default; file existence is not authorization |
| `prepare check --yaml-path <path> --json` | Query preparation for the selected configuration | Read JSON `result` and `differences`; the matching state is `same`. Exit code 0 does not mean a match. Grants no new authorization and does not alone prove a runtime restriction |
| `--stdio inherit` | After `run` or `self-confine`, select inherited input and output | Interactive examples select it explicitly; other modes/defaults depend on that command version; it changes no file/network permission |
| `--integration-id <id>` | After the execution subcommand, label record attribution | Selects no permissions, desktop defaults or Agent adaptation; changing a label adds no protection |
| `--` | Pass the remaining program and arguments to the launched command | Subsequent flags belong to that program; keep them out of the FinSAFE argument section |
| `--windows-ui-*`, `--windows-desktop` | Launch options on supported Windows execution entries | See the next section for values/defaults; these are not identically named Candidate fields |

See [minimal CLI integration](../development/integration-guide.md#minimal-windows-cli-integration) for a launch template and recoverable file tests. Use the respective [Agent guides](../agents/README.md) for Codex and Claude arguments.

## Desktop and Job UI options

[Windows system and desktop protection](../protection/windows-security.md#cli-ui-permissions) owns the value/default table for clipboard, UI-object isolation, desktop control, system settings, IME, injection and initial desktop placement.

For example, `--windows-ui-clipboard read` removes the clipboard read restriction while writes remain restricted. It does not mean “read only after a user click.” `--windows-ui-isolation desktop` and `--windows-desktop inherit` address different dimensions. Allowing a group changes its corresponding restriction; AppContainer and other object permissions still apply.

Record the default before adjusting it, then check both the operations you need to allow and those that must remain denied. These are CLI launch options; consult the relevant plugin guide for operations available in its settings page.

## How YAML fields relate to launch arguments

| Configuration surface | Primary explanation | Relationship to the CLI |
| --- | --- | --- |
| File coverage and path permissions | [File permission fields](../protection/configuration.md#file-permission-fields) | Execution consumes the selected effective configuration; launch alone grants no new file permissions |
| Network mode and destinations | [Network and PII fields](../protection/configuration.md#network-and-pii-fields) | Actual mode determines routing; successful launch proves no proxy or content inspection activation |
| PII, edits and retention | [Network, exfiltration and PII](../protection/network-pii.md) | Use a supported product path and example; independent plugin testing proves no Agent request coverage |
| Resources | [Resource fields](../protection/configuration.md#resource-fields) | Check platform enforcement and effective values; `max` is not a finite resource quota |
| UI and initial desktop | [Public CLI options](../protection/windows-security.md#cli-ui-permissions) | These are launch inputs, not fields to invent in YAML |

There is no universal rule that CLI arguments override YAML. Identify whether they affect the same property, entry and configuration target, then use that property's public contract. Do not exchange old wrapper YAML, Windows Candidate, Effective and legacy JSON based only on filenames.

## From saved configuration to active behavior

The public PII example saves desired settings (Candidate), generates the runtime configuration (Effective), then refreshes Inspector. Network-scope or TLS changes can also require authorization:

```mermaid
flowchart LR
    C[Save selected Candidate] --> M[Materialize matching Effective]
    M --> A[Authorize or refresh as the change requires]
    A --> V[Verify subsequent real operations]
```

The PII example script backs up and replaces the complete network configuration, then generates the effective configuration and refreshes Inspector. If it fails, identify the failed stage: saving, generation and refresh each need to succeed. Refresh affects subsequent requests; requests already in progress retain their settings. See the [redactor example](https://github.com/finogeeks/finsafe/blob/main/pii-plugins/examples/redactor/README.md) for full steps and recovery limits.

Do not manually edit generated `effective.yaml` in place of the configuration workflow. Do not replace a narrower destination scope with the example's broad endpoint settings.

## Keep verification records for advanced changes

Record product/platform versions, actual EXE, selected configuration, changed properties and before/after values, authorization/activation results, test inputs, original results and final state. Verify I/O, files, desktop and network separately. A single protected status proves no complete set of capabilities.

For an undocumented option, unknown configuration path or version conflict, [get help](../getting-started/install.md#get-help) with command help, actual versions and redacted errors. See [verification evidence](verification.md) for recorded version-specific tests.
