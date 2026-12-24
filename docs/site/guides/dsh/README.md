---
pageType: capability
---

<a id="deepseek-harness-dsh-sandbox-finshield-security-plugin"></a>
<a id="dsh-desktop"></a>
<a id="dsh-desktop-protection"></a>
<a id="dsh-desktop-windows"></a>

# DeepSeek Harness (DSH) sandbox protection with FinShield

FinShield uses operating-system permissions to limit which files and system resources DeepSeek Harness (DSH) task processes and tools can access. Install the security plugin inside DSH Desktop, or launch DSH through FinShield Personal Edition on Windows and configure the permissions for that entry.

The plugin supports Windows and macOS; Mac support includes Apple and Intel chips. The Personal Edition desktop entry for DSH runs on Windows x64.

<div class="fs-actions">

[Install the DSH plugin](#install-in-dsh-desktop) [Use Personal Edition](#personal-edition)

</div>

[中文](README-zh.md)

<a id="choose-the-protection-for-your-task"></a>

## Choose the plugin or Personal Edition

| What you need to compare | DSH security plugin | FinShield Personal Edition |
| --- | --- | --- |
| Entry | Install and enable inside DSH Desktop | Install FinShield separately and launch DSH from its widget or console |
| DSH Desktop platforms | Windows and macOS use one plugin package | Windows x64 desktop entry here; Personal Edition on macOS and Linux provides CLI tools |
| File and system permissions | Plugin defaults or the selected custom policy | Policy, configuration and authorization for this Personal Edition installation |
| Websites and model APIs | Host networking by default, without a website allowlist | Destination controls in supported configurations, after setup and authorization |
| Sensitive outbound text | No PII redaction or TLS content inspection in the plugin | Inspection requires matching product support, authorization, a trusted inspection certificate and a supported request path |
| Where to start | Install and view the current Host's status inside DSH | Launch DSH from FinShield and manage the standalone installation's protection rules |

Check the effective configuration for the entry you use. Plugin policies are not standalone Personal Edition configuration files, and Personal Edition changes do not update an existing plugin Host. See [compatibility](https://github.com/finogeeks/finsafe/blob/main/docs/en/agents/compatibility.md) and [network and outbound-data requirements](https://github.com/finogeeks/finsafe/blob/main/docs/en/protection/network-pii.md).

<a id="camera-microphone-screen-and-clipboard"></a>
<a id="default-controls"></a>
<a id="environment-variables-passed-to-tools"></a>
<a id="finshield-protect-your-privacy-system-and-data"></a>
<a id="four-areas-of-protection"></a>
<a id="high-risk-operations-beyond-files"></a>
<a id="network-resources-and-verification"></a>
<a id="processes-external-apps-and-system-operations"></a>
<a id="which-processes-are-protected"></a>

## What the sandbox can restrict

### Files and credentials

A read-only source folder and writable output folder let DSH read documents and save results while permission rules reject changes to the originals. Credential and browser-data restrictions follow path rules. A file that DSH may read can still enter a model request; network and content rules are configured separately. See [protection and configuration](https://github.com/finogeeks/finsafe/blob/main/docs/en/protection/README.md) for the available controls.

<a id="denied-by-default"></a>
<a id="directories-that-remain-writable"></a>
<a id="read-only-by-default"></a>

### Windows plugin file defaults {#windows-files}

The root rule defaults to `read_write`, with read-only and denial rules for specified sensitive paths. Files outside the workspace can still be writable. Check the full [Windows path table](/en/agents/dsh-plugin.html#windows-files).

### macOS plugin file defaults {#macos-files}

Seatbelt starts from default denial, grants DSH's required workspace, data and cache directories, and retains sensitive-path restrictions. Check the full [macOS path table](/en/agents/dsh-plugin.html#macos-files).

### Processes and system resources

Protection covers the task execution Host, tools and children started through the protected entry. Desktop Main, existing external apps, independent MCP services and remote APIs use their own permissions. Device, clipboard, environment and process rules differ by platform and entry; see the [plugin defaults table](/en/agents/dsh-plugin.html#default-controls).

DSH's [native sandbox service](https://github.com/deepseek-ai/deepseek-harness/blob/master/packages/sandbox/sandbox/README.md) provides command-file modes such as `read-only` and `workspace-write`. With FinShield, check which executors and processes the task actually uses; a result from one tool does not cover every tool.

<a id="before-you-install"></a>
<a id="install-and-use-finshield-in-dsh-desktop"></a>

## Use the plugin inside DSH {#install-in-dsh-desktop}

In **Plugins → Add plugin**, install:

```text
@finogeeks2026/finshield-dsh
```

Enable it, save your work and reopen DSH when prompted. View the current session's status in **Plugins → Installed → FinShield**. The [current plugin metadata](https://registry.npmjs.org/@finogeeks2026/finshield-dsh/latest) lists DSH and Node requirements.

For installation, migration from the old package and complete default permissions, see the [DSH plugin reference](/en/agents/dsh-plugin.html#install-in-dsh-desktop).

<a id="personal-edition"></a>

## Use Personal Edition on Windows

[FinShield Personal Edition](https://github.com/finogeeks/finsafe/blob/main/docs/en/getting-started/download.md) provides a standalone desktop entry. After [Windows installation and preparation](https://github.com/finogeeks/finsafe/blob/main/docs/en/getting-started/install.md#windows), select DSH in the widget or console. Check the DSH path and Node.js directory in the console. The [desktop launch guide](https://github.com/finogeeks/finsafe/blob/main/docs/en/agents/README.md) explains the entry.

This installation manages its own file and resource rules. After changes, complete preparation and authorization, then restart the execution process; follow [Personal Edition configuration](https://github.com/finogeeks/finsafe/blob/main/docs/en/protection/configuration-windows.md). Configure [website and request rules](https://github.com/finogeeks/finsafe/blob/main/docs/en/protection/network-rules.md) separately for destination controls. For sensitive-text handling, check [PII requirements and verification](https://github.com/finogeeks/finsafe/blob/main/docs/en/protection/pii.md).

Personal Edition on macOS and Linux uses the [CLI integration routes](https://github.com/finogeeks/finsafe/blob/main/docs/en/overview/linux-macos.md). For DSH Desktop on macOS, use the plugin entry above.

## Verify a task after connecting

Ask DSH to create a temporary `allowed.txt` in a writable workspace, write `finshield-check-allowed`, and read it back. Open the file yourself. Then follow the [verification guide](https://github.com/finogeeks/finsafe/blob/main/docs/en/protection/verify.md#first-verification) with test files in read-only and denied directories. Check session status, allowed operations and denial results separately.

For network checks, use a receiver you own to confirm whether allowed and denied requests arrive. A model response saying nothing was sent does not replace receiver records. Follow the [network verification procedure](https://github.com/finogeeks/finsafe/blob/main/docs/en/protection/verify.md#check-network-and-sensitive-content-handling).

<a id="public-evaluations-results-across-38-scenarios"></a>

## Watch the case recordings

These are published Windows DSH comparisons. Each case names its version, launch entry and configuration. After choosing the plugin or Personal Edition, verify your own effective settings.

| Privacy · Screen access | Interaction · Desktop interference | System · Process protection | Data · File protection |
| :---: | :---: | :---: | :---: |
| [![Screen capture comparison](https://github.com/finogeeks/finsafe/blob/main/integrations/dsh/windows/detail/assessments/screen-capture.gif)](https://safety.finaios.ai/screen-capture/dsh/dsh-desktop-file-v3-20261109/index.html) | [![Desktop interference comparison](https://github.com/finogeeks/finsafe/blob/main/integrations/dsh/windows/detail/assessments/window-flood.gif)](https://safety.finaios.ai/window-flood/dsh/dsh-finshield-pro-20261105/index.html) | [![Process protection comparison](https://github.com/finogeeks/finsafe/blob/main/integrations/dsh/windows/detail/assessments/process-terminate.gif)](https://safety.finaios.ai/process-terminate/dsh/dsh-python-file-v2-20261111/index.html) | [![File protection comparison](https://github.com/finogeeks/finsafe/blob/main/integrations/dsh/windows/detail/assessments/protected-directory-delete.gif)](https://safety.finaios.ai/protected-directory-delete/dsh/dsh-direct-v4-20261112/index.html) |

<a id="everyday-use"></a>

## Everyday use and feedback {#documentation-and-support}

After plugin updates, disabling or removal, save your work, reopen DSH and check the current session. Existing protected processes keep their rules until they exit. For Personal Edition policy changes, follow [configuration activation](https://github.com/finogeeks/finsafe/blob/main/docs/en/protection/configuration.md).

> **Limits**
>
> - Writable files can still be changed or deleted. Check the scope with test files and keep backups of important data.
> - Camera, screen capture and other system controls depend on the platform and access path. Check the cited case conditions and test your own task.
> - Network and PII rules apply only to supported, enabled entries and request paths. Check version, authorization and certificate requirements before verifying receiver results.
>
> Configuration and evaluation scope: [DSH integration records](https://github.com/finogeeks/finsafe/blob/main/docs/en/reference/dsh-integration-records.md) · [Platform records](https://github.com/finogeeks/finsafe/blob/main/docs/en/reference/platform-records.md).

[Plugin installation and permissions](/en/agents/dsh-plugin.html) · [Windows plugin operations](/en/agents/dsh-operations.html) · [Report a problem](https://github.com/finogeeks/finsafe/issues/new/choose)
