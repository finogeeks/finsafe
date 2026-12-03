# FinShield on Windows

[中文](../../zh-CN/overview/windows.md) · [Documentation](../README.md)

Start with the Agent you use and its launch route. Windows plugins, the FinShield desktop launcher and personal CLI integrations do not all use the same configuration. The [protection comparison](../protection/README.md#compare-protection-by-platform) lists defaults and limits; the [compatibility matrix](../agents/compatibility.md) identifies supported forms and recorded versions.

## Choose a Windows entry

| Entry | What applies |
| --- | --- |
| DSH / OpenCode Desktop plugins | The documented 0.11.85 bundled defaults cover the execution Host and controlled tool paths. Desktop Main and independent services remain outside that scope. Follow the [Agent guides](../agents/README.md). |
| Other desktop integrations | WorkBuddy and Hermes use their documented launcher entries. Check the Agent version and verification scope in the compatibility matrix; do not reuse plugin defaults by assumption. |
| Personal CLI | Codex CLI and Claude Code CLI have specific Windows launch and evaluation records. These do not establish support for their desktop or IDE forms. |
| Managed / SaaS deployment | Confirm the delivered interface, policy ownership and recording scope through [enterprise solutions](../enterprise/README.md). Personal settings do not establish tenant isolation or managed defaults. |

## What the plugin defaults do

DSH and OpenCode start from a writable file baseline and explicitly deny or restrict listed directories. Files outside the workspace are not all blocked. Custom credential locations need their own rules, and writable files can still be overwritten or deleted. Keep backups of important data. The [default guide](../protection/defaults.md) lists paths and compatibility exceptions.

Both plugins default to host networking. This does not enable a FinShield destination filter, HTTPS content inspection or PII redaction. Those need a supporting product entry, configuration and verification of the actual request path. See [network access and PII](../protection/network-pii.md).

AppContainer and effective Job/UI settings constrain system and desktop operations. They do not block every screen-capture method. Read the [Windows security guide](../protection/windows-security.md) before relying on a desktop boundary. The bundled timeout, memory and process-count fields use `max`; see [resource settings](../protection/configuration.md#resource-fields) for their scope.

## Records and stopping

A protected status identifies an execution boundary; it does not establish that conversations or every tool action are recorded. [Inspector](../architecture/inspector.md) describes supported request recording and its conditions. Verify the entry, enabled sources and retention settings before relying on a record. Enterprise retention and management belong to the agreed delivery scope.

Use the integration's supported stop, disable and uninstall operations. Stopping execution does not restore changed files or revoke third-party credentials. See [installation and cleanup](../getting-started/install.md).

## Check the result

Use the [allowed and denied file checks](../getting-started/install.md#verify-permission-scope) with disposable data. Record product and Agent versions, effective settings and actual results. A bundled configuration establishes a default; a dated test establishes behavior only for its named environment. The [evidence links](../agents/compatibility.md#evidence-and-updates) preserve that distinction.

The [Windows illustrated overview](windows.html) provides additional mechanism and deployment context. Use the current entry-specific guides above for defaults and operations.
