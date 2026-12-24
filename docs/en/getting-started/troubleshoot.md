---
pageType: task
---

<a id="troubleshoot-first-use"></a>

# AI agent sandbox troubleshooting: find the failing step

[中文](../../zh-CN/getting-started/troubleshoot.md)

<a id="troubleshoot"></a>

Find the failing step in FinShield: installation, authorization, Agent login, tools or network access. Follow its checks and [get help](#get-help) if the problem remains.

1. [Command not found, wrong version, or no start](#command)
2. [Repeated authorization prompt, or a saved setting has no effect](#authorization)
3. [Agent login or model call fails](#login)
4. [Certificate or proxy error, including `UnknownIssuer`](#certificate)
5. [A tool in the Agent fails (shell, Git, dependencies, MCP)](#tool)
6. [Website not reachable, or sensitive text was sent](#website)
7. [No change or no start after an update](#update)
8. [Processes, files or authorization remain after exit](#exit)
9. [Error, but no denial record](#no-record)

Three rules:

- Keep the original error, the version numbers and the last configuration that worked
- Change one thing at a time, then try again
- If a permitted operation still fails, or a blocked operation succeeds, stop and [get help](#get-help). Do not widen permissions to make it pass

## Command not found, wrong version, or no start {#command}

- Check that the package is for your system and CPU architecture, with all its files
- Windows: check that preparation is complete ([Windows installation](install.md#windows))
- macOS, Linux: run `./finsafe probe` and `./finsafe doctor` and keep the output ([macOS](install.md#macos), [Linux](install.md#linux))
- A helper, YAML or cgroup error before the program starts is a failed start, not a blocked operation

Fixed when your program starts

## Repeated authorization prompt, or a saved setting has no effect {#authorization}

- Find which prompt you see. [FinShield authorization, an Agent tool confirmation and content approval](../protection/configuration.md#which-approval-am-i-giving) are three different things
- Check that you changed the configuration and identity in use. Then follow [If application fails](../protection/configuration.md#if-application-fails)
- A new chat or a reopened TUI can still use the old process

Fixed when a new protected Host or server uses your settings

## Agent login or model call fails {#login}

- First log in and call the model through the ordinary entry, as the Agent's documentation shows
- Then try the protected entry. Record the two results separately. See [Check a task and recover from a failure](../agents/README.md#check-a-task-and-recover-from-a-failure)
- Check only the account-state paths that login needs. Do not copy credentials into a test file or open the full home directory
- If it still fails, keep the original error and the versions, and go to [Get help](#get-help)

## Certificate or proxy error, including `UnknownIssuer` {#certificate}

- Find the inspection path that the request uses. Compare it with the [TLS prerequisites](../protection/network-pii.md#request-checks) of that entry
- Check the certificate settings and that the client trusts the certificate. Do not turn off certificate verification
- If the documentation gives no repair, keep the original error and go to [Get help](#get-help)
- The macOS shortcut entry has a recorded TLS failure. That failure is not a block of sensitive text

Fixed when certificate verification is on and an ordinary test request passes on that path

## A tool in the Agent fails (shell, Git, dependencies, MCP) {#tool}

- Find the tool program that runs, and its runtime, libraries, work folder and cache folder. See [Locate the tools that actually execute](../agents/README.md#locate-the-tools-that-actually-execute)
- Open only the necessary paths, through a supported setting. Keep the sensitive samples denied
- It is not fixed if you can only find the tool, run `--version`, or connect to an external daemon

Fixed when the permitted operation works and the blocked operation is still blocked

## Website not reachable, or sensitive text was sent {#website}

- Check in this sequence: [destination, TLS, detection, action, redaction](../protection/network-pii.md#request-checks)
- Read the receiver log. Send an ordinary request before and after the test for comparison
- Find which case it is: host mode, policy denial, DNS or no network, a detector error, or a policy that permits the original text
- If original text arrived when it must not, that is a failure. Keep the result

## No change or no start after an update {#update}

- Check the plugin version and the native program version separately
- Follow the update steps of that entry. Exit fully, then open it again. See [Update and uninstall](../protection/lifecycle.md#update-and-uninstall)
- Do not mix a helper or a configuration from a different version. There is no general downgrade procedure

Fixed when the new process reports your selected version and you repeated the first-use and task checks

## Processes, files or authorization remain after exit {#exit}

- Stop, disable, revoke and uninstall are four different operations. See [Sessions and cleanup](../protection/lifecycle.md)
- A child process can continue after the parent exits, also with host networking on macOS and Linux. Check this task's child processes separately
- Do not delete a program that is still in use
- Handle files and third-party credentials separately

## Error, but no denial record {#no-record}

- Save the original output
- Check the actual result in the file or at the receiver separately
- See [Interpret the record and its omissions](../protection/records.md#interpret-the-record-and-its-omissions) for what this entry does not record

If the record is empty, or shows `No classified sandbox denials found in the attestation`, the operating-system denial that you saw is still valid

## Get help {#get-help}

Find the record for your platform in [Records and diagnostics](../protection/records.md) and take a short redacted excerpt. With no record or an empty record, keep the original error

Report in [GitHub Issues](https://github.com/finogeeks/finsafe/issues/new/choose). Include:

- Product version
- Operating system and CPU architecture
- Agent name and version (or the version of the tested program)
- The entry that you started it from
- Steps, expected result and actual result
- Redacted error text or log

Do not send real customer data, keys, session tokens or a full sensitive conversation. For a sensitive security problem, use your existing Finogeeks support channel
