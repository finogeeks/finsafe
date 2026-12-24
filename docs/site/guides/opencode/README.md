---
pageType: capability
---

<a id="connect-opencode-desktop-windows"></a>
<a id="do-i-need-wsl-to-sandbox-opencode-desktop"></a>
<a id="finshield-for-opencode-desktop"></a>
<a id="opencode-desktop"></a>

# OpenCode Desktop sandbox protection on Windows with FinShield

FinShield can run the OpenCode Desktop execution Host in a native Windows sandbox, restricting file and system access while the desktop Main window stays outside. Choose the security plugin or the Personal Edition desktop launch entry; this page covers local Desktop protection without requiring WSL.

Windows x64 · OpenCode Desktop V2; check the [supported version and entry](https://github.com/finogeeks/finsafe/blob/main/docs/en/agents/compatibility.md).

<div class="fs-actions">

[Install the plugin](#plugin) [Use Personal Edition](#personal-edition)

</div>

[中文](README-zh.md)

## Choose plugin or Personal Edition

| Compare | Security plugin | Personal Edition |
| --- | --- | --- |
| Install and start | Install inside Desktop with its bundled CLI; native components are prepared by the plugin | Install and prepare FinShield separately, then select OpenCode in its console or widget |
| File policy | The plugin installation's default or selected policy | The standalone installation's prepared policy and authorization |
| Websites and model APIs | Host network by default; no website filter or PII redaction | Configure supported destination/content controls separately, with required authorization and inspection conditions |
| Protection state | Check the current Host in **Settings → FinShield** after exit/reopen | Check the Host started through the selected secure launch entry |

Plugin configuration and a standalone Personal Edition installation are different targets. Match your file, network and content rules to the entry you actually start. OpenCode's [native permission rules](https://opencode.ai/docs/permissions/) also govern tool actions; this page explains the FinShield OS-resource boundary, not cloud-hosted OpenCode CLI templates.

<a id="before-you-start"></a>
<a id="does-file-protection-also-block-network-uploads-or-redact-model-requests"></a>
<a id="protecting-private-files-on-windows"></a>
<a id="published-protection-examples"></a>
<a id="scope-and-license"></a>
<a id="what-the-defaults-block"></a>
<a id="which-ssh-keys-and-browser-folders-are-protected-by-default"></a>

## Which files and processes are protected

The plugin denies listed credential and browser folders, including SSH/AWS paths and Chrome/Edge profiles. Other paths can remain readable or writable: this is not workspace-only protection, and there is no general `.env` filename rule. See the [complete plugin defaults](https://github.com/finogeeks/finsafe/blob/main/docs/en/protection/defaults.md).

The Host and tools started through its protected entry use the effective resource permissions. Desktop Main, existing external applications and independent services use their own authority. A writable task file can still be changed or deleted. File restrictions do not automatically block uploads or inspect model requests; check [network and PII requirements](https://github.com/finogeeks/finsafe/blob/main/docs/en/protection/network-pii.md).

<a id="install-without-the-cli"></a>
<a id="startup"></a>
<a id="steps"></a>
<a id="the-plugin-is-installed-but-protection-is-not-active"></a>
<a id="what-happens-on-first-launch"></a>

## Install and prepare the plugin {#plugin}

Use the bundled Desktop CLI as described in the [installation guide](/en/agents/opencode-plugin.html). If the matching OpenCode V2 CLI is already available in your terminal, the existing install command is:

```sh
opencode plugin add @finogeeks2026/finshield-opencode
```

No separate CLI installation or PATH change is required. Reopen Desktop, finish preparation and Windows authorization in **Settings → FinShield**, then exit and reopen again. Read the current Host's protection state. See the detailed [CLI paths](/en/agents/opencode-plugin.html#steps), [configuration-file alternative](/en/agents/opencode-plugin.html#install-without-the-cli), updates and error handling.

<a id="personal-edition"></a>

## Launch through Personal Edition

[Install the Windows Personal Edition client](https://github.com/finogeeks/finsafe/blob/main/docs/en/getting-started/install.md#windows) and finish preparation. Select the detected OpenCode Desktop in the console or widget, use the secure launch entry and check the Host state. The [desktop integration guide](https://github.com/finogeeks/finsafe/blob/main/docs/en/agents/README.md) describes this entry.

For read-only inputs and writable task outputs, use [standalone configuration](https://github.com/finogeeks/finsafe/blob/main/docs/en/protection/configuration-windows.md). After policy changes, prepare and authorize that installation again, then restart the execution Host. For destination or sensitive-text controls, follow the supported [network](https://github.com/finogeeks/finsafe/blob/main/docs/en/protection/network-rules.md) and [PII](https://github.com/finogeeks/finsafe/blob/main/docs/en/protection/pii.md) paths.

<a id="check-once"></a>
<a id="verify"></a>

## Verify one allowed and one denied operation

Use a read-write test workspace. Ask OpenCode to create `finshield-demo.txt`, write test text and read it back; open it yourself to check the content. Then use owned files in read-only and denied directories for the [protection self-check](https://github.com/finogeeks/finsafe/blob/main/docs/en/protection/verify.md). Keep process status, successful operations and actual denials separate.

<a id="build-and-package"></a>
<a id="development-and-maintenance-reference"></a>
<a id="get-help"></a>
<a id="maintainer-notes"></a>
<a id="troubleshooting"></a>
<a id="update"></a>
<a id="update-and-removal"></a>

## Updates, evidence and help

Save work before an update or restart. A running Host stays confined after the plugin is disabled or removed, until that process exits. Native removal is a separate action; see [plugin updates and removal](/en/agents/opencode-plugin.html#update-and-removal).

The published [DSH evaluations](https://safety.finaios.ai/agents/dsh/) use a different Agent and are not OpenCode test results. Existing OpenCode acceptance gaps, native-version authorization, model/MCP/network scenarios and recovery limits remain in the [plugin guide](/en/agents/opencode-plugin.html#troubleshooting).

> **Limits**
>
> - These entries target Windows OpenCode Desktop; CLI, IDE and other-platform integrations need their own [compatibility check](https://github.com/finogeeks/finsafe/blob/main/docs/en/agents/compatibility.md).
> - Writable paths remain writable. Use temporary files and keep backups before relying on a rule.
> - Model, MCP, network and recovery acceptance is incomplete. Verify the actual path you need and report sanitized errors.

[Plugin installation and verification](/en/agents/opencode-plugin.html) · [Download Personal Edition](https://github.com/finogeeks/finsafe/blob/main/docs/en/getting-started/download.md) · [Report a problem](https://github.com/finogeeks/finsafe/issues/new/choose)
