---
pageType: capability
---

<a id="windows-system-and-desktop-protection"></a>

# Agent desktop permissions on Windows

[中文](../../zh-CN/protection/windows-security.md)

FinShield uses Windows permission checks and Job/UI rules to constrain supported Agent processes, including direct API calls from Python, Node.js or an EXE. File, clipboard and window permissions are separate controls; some same-desktop screen reads remain possible.

It applies to the Windows AppContainer execution path. The effect depends on FinSAFE, Windows, the integration and the real launch configuration. The options and defaults here are CLI values. They are not settings in the DSH or OpenCode plugin pages, or the values of every plugin. For desktop Main, ordinary updaters and other host processes, see [Protected processes](defaults.md#which-processes-are-protected)

## Where the permission check happens

```mermaid
flowchart LR
    A[Protected Agent or tool process] --> B[Call Windows API]
    B --> C[Windows checks token, object access and effective limits]
    C --> D[Return permitted result or access error]
```

The AppContainer token, Capability SIDs, object ACLs, the integrity level and Job limits decide the operation. Another language, or a direct Win32 or Native call, does not add permission. FinShield keeps no per-API list of interceptions and records

File rules, Job/UI limits, network control and PII checks have separate scopes. Permission to read a file does not allow other process operations. A file limit does not stop text that was read from leaving over the network

## What Job/UI limits cover

A Job groups controlled processes and can carry resource, lifecycle and UI limits. Job/UI is the desktop-interaction limit, not a CPU or memory quota

| Restriction | What it limits | What it leaves out |
| --- | --- | --- |
| Clipboard read and write | Clipboard read and clipboard write are limited separately | If you allow one direction, the other stays limited. There is no "real user click" rule |
| External USER objects | USER handles owned outside the Job, with related windows and hooks | It covers only USER handles. File, pipe and process handles have their own checks |
| Global atom table | Sharing through the system global atom table | Other IPC is not affected |
| Desktop and session control | Desktop creation, desktop switch, logoff and session exit | The initial desktop is a separate option |
| System parameters and display settings | Matching parameter and display changes | Other registry writes and setting interfaces are outside this limit |
| IME and injection | The matching Job/UI limits on supported Windows versions | Other methods of input reading, synthetic input and injection exist. Check the operation and Windows version |
| Resources and lifecycle | Applicable process count, memory, run time and task-end behavior | Check these separately. Several public-plugin resource fields are `max`, with no finite quota |

Microsoft documents the [basic Job/UI restrictions](https://learn.microsoft.com/en-us/windows/win32/api/winnt/ns-winnt-jobobject_basic_ui_restrictions). Effective limits also depend on launch options and Windows support. Job membership alone does not show them

## Set UI permissions with the CLI {#cli-ui-permissions}

Windows `finsafe run` and `self-confine` use groups when the build has these options. Do not enter a raw bitmask. Check `finsafe help` on the installed executable first. Subcommand `--help` differs by version. On installed Windows 0.11.84, `run --help` returns `unknown flag: --help`. These are launch arguments, not plugin Candidate YAML fields

| Option | Values | CLI behavior when omitted |
| --- | --- | --- |
| `--windows-ui-clipboard` | `none`, `read`, `write`, `all` | `none`: restrict both directions |
| `--windows-ui-isolation` | `container`, `handles`, `atoms`, `desktop` | `container`: restrict external USER objects and global-atom sharing |
| `--windows-ui-desktop-control` | `deny`, `allow` | `deny` |
| `--windows-ui-system-settings` | `none`, `parameters`, `display`, `all` | `none`: restrict corresponding parameter and display changes |
| `--windows-ui-ime` | `deny`, `allow` | `deny`, subject to Windows support |
| `--windows-ui-injection` | `deny`, `allow` | `deny`, subject to Windows support |
| `--windows-desktop` | `isolated`, `inherit` | `isolated`: initial private-desktop placement |

`clipboard=read` removes only the read limit and leaves write limited. `write` does the reverse. `isolation=desktop` selects UI-object sharing and is separate from `--windows-desktop inherit`

Allowing one group removes only that Job/UI limit. Other groups, AppContainer, UIPI and object ACLs still apply

A GUI integration can use other launch arguments for windows, copy and paste, or compatibility. Check its real configuration. The CLI clipboard default does not show that every desktop plugin disables the clipboard

## When code calls a system API directly

The API names show which resource a call uses. FinShield has no switch for each API

| Operation and API | What decides | What it leaves out |
| --- | --- | --- |
| Open, read and write files: `CreateFileW` and related calls | Path permissions, file ACLs, AppContainer checks and integrity rules | There is no blanket denial of files outside the workspace, and no backup or undo |
| Read and change the registry: `RegOpenKeyExW`, `RegSetValueExW` | Key ACL, token and requested right, judged per key | There is no public arbitrary-registry editor. Not every read or write is denied |
| End a process, write process memory and duplicate a handle: `OpenProcess`, `TerminateProcess`, `WriteProcessMemory`, `DuplicateHandle` | Security descriptor, requested rights, token and integrity | A running target does not show an API denial. Child processes and other users' processes differ in access |
| Window messages, hooks and desktop operations | Job/UI, UIPI, desktop access and window access | This row does not stop every method of desktop read or input |
| Camera, microphone and other devices | Device access, capabilities, system privacy and the broker path | This row does not turn off every device. Also check third-party brokers and the host process |
| Named pipes, shared memory, events and COM | ACLs, namespace, AppContainer identity, capabilities and service authorization | The USER-handle limit leaves other IPC available. Allowed communication can still succeed |
| Sockets, HTTP and model requests | Network mode, system network policy, and a separate content check of the real request | Default `network.mode: host` has no destination allow list and does not block PII |

See the Microsoft [AppContainer isolation overview](https://learn.microsoft.com/en-us/windows/win32/secauthz/appcontainer-isolation). Public cases for process termination, memory changes, handle duplication and the registry, with version scope, are in the [mechanisms and evaluation archive](https://github.com/finogeeks/finsafe/blob/f7f9c4194cf0188d8b9e9990551a04f124a62ee1/docs/en/reference/whitepaper.md)

## Check it yourself

| What you check | What you record |
| --- | --- |
| Current process | The FinSAFE, test-program and Windows versions. For an integration, also the Agent, protected entry, execution process and child-process scope |
| Job/UI | The effective limits. Test clipboard read and write separately, and test an owned host window with the protected process |
| Files and registry | On an owned directory and key: an allowed case, a denied case, the data read, the final change and the original error |
| Cross-process access | On a disposable target you own: the requested rights, API return and error code, then target survival and any memory change |
| Network and PII | Synthetic text, an owned receiver, the sent payload and the action after a finding |

Use only owned, restorable test objects. Do not use business processes, credentials or customer data. A verbal refusal, a failed start, a missing dependency or a missing log does not show a system block. See [Installation checks](verify.md#verify-permission-scope)

> **Limits**
>
> - AppContainer or Job/UI alone does not give complete screen-capture prevention. The current Job/UI mask does not stop same-desktop `GetDC(NULL)` screen reads. One tested capture path does not cover other graphics, recording and broker paths
> - An initial private desktop is not complete desktop isolation. Also check desktop access, related threads and child processes. `inherit` changes desktop sharing
> - There is no complete per-API denial audit. Job/UI, registry and other denials can be missing from the log. Windows file-denial logs include only connected events and attributable processes. No log does not mean the call was allowed or that no attempt occurred
> - Each compatibility allowance changes only its own boundary. One protected status does not describe every capability. Clipboard or UI-object sharing changes only that limit, and host networking does not remove file protection
> - A result for one Agent, one Windows build or one API path fits only that case. Check other integrations and versions separately
