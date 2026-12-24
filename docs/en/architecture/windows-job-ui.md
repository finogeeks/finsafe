---
pageType: capability
---

# Agent clipboard restrictions: Windows Job UI controls

<a id="windows-desktop-interaction-and-job-ui"></a>

[中文](../../zh-CN/architecture/windows-job-ui.md)

FinShield uses Windows Job UI to control Agent clipboard reads and writes separately from file permissions. An Agent in AppContainer can be allowed to write a report while being unable to read the clipboard or change mouse settings. These settings apply to `run` and `self-confine` entries with grouped UI options; check your installed version’s command help.

<a id="how-job-objects-relate-to-ui-restrictions"></a>

## Which processes share restrictions?

A Windows Job Object groups processes and can carry lifecycle, resource and UI restrictions. Once you know which Job contains the process, check which UI restrictions the Job actually enables. A desktop plugin may explicitly request compatibility settings for input methods or window sharing. Check its configuration for effective permissions.

<a id="what-each-restriction-addresses"></a>

## What each group restricts

| Group | Effect on the process |
| --- | --- |
| Clipboard | Reading and writing the clipboard are separate restrictions. They apply to the process without asking for permission on each click. |
| External USER handles | Restricts use of USER objects owned outside the Job, affecting corresponding window messages and hooks. Files, processes and pipes use other handles. |
| Global atoms | Restricts information exchange through the Windows global atom table. Check other forms of interprocess communication separately. |
| Desktop and session | Restricts corresponding desktop creation, switching and session exit. A separate launch option selects the initial desktop. |
| System parameters and display | Restricts changes to the corresponding system parameters and display configuration. Other settings, registry keys and device interfaces have their own access requirements. |
| Input methods and injection | Restricts the corresponding operations on supported Windows builds. Keyboard reading, synthetic input and injection have other paths. |

Whether a particular API call succeeds also depends on AppContainer, the object's access control list (ACL) and Windows integrity boundaries. See [Microsoft's Job UI documentation](https://learn.microsoft.com/en-us/windows/win32/api/winnt/ns-winnt-jobobject_basic_ui_restrictions).

<a id="how-defaults-and-compatibility-work-together"></a>

## How to allow the operations a GUI needs

On these CLI entries, omitting UI options enables the restrictions supported by the host. Change only the group the application needs. `--windows-desktop` selects the initial desktop separately and defaults to `isolated`.

| Option | What changes at launch |
| --- | --- |
| `--windows-ui-clipboard read` | Removes the clipboard read restriction and keeps the write restriction. |
| `--windows-ui-isolation desktop` | Allows the corresponding USER objects and atom table to be shared. Initial desktop placement stays the same. |
| `--windows-desktop inherit` | Places the process on the inherited desktop. Other UI restrictions still follow their configuration. |
| `allow` for one group | Removes that group's Job UI restriction. Access denied by AppContainer, UIPI or an object ACL remains denied. |

For window sharing, copy and paste or input method support, the integration should pass the required options explicitly and say which operations they allow. See the [CLI UI permissions](../protection/windows-security.md#cli-ui-permissions) for all supported values.

<a id="how-windows-versions-affect-the-result"></a>

## How the Windows build affects launch

FinShield enables the input-method restriction starting with Windows build `22621` and the injection-related restriction starting with `26100`. Explicitly requesting the corresponding `deny` on an unsupported host returns a launch error. Keep the original error. A launch with weaker settings would give a different result.

```mermaid
flowchart LR
    A[Receive launch options] --> B[Resolve each group and its default]
    B --> C[Check Windows support]
    C --> D[Apply effective Job UI restrictions]
    D --> E[Start protected process]
```

UI settings take effect when FinShield creates a new Job. A nested call inside a protected run inherits the outer Job's settings. Even stricter inner options cannot reconfigure it. When comparing machines, record the Windows build, requested options and effective restrictions. Numeric masks alone can hide host differences.

<a id="how-to-verify-actual-interaction"></a>

## Checking clipboard and external window access

Use a disposable program and a test window you own. Record the FinShield and test-program versions, Windows version and build, and execution entry. If the output includes `windows_job_ui_limits`, keep it alongside the options and operation results.

| Operation | Where to check the result |
| --- | --- |
| Read the clipboard | Write distinctive synthetic text from the host. Read it from the protected process. Keep the API return value and the actual text received. |
| Write the clipboard | Write different text from the protected process. Read it independently from the host to distinguish write permission from read permission. |
| Operate an external window | Perform the specific operation on your own host window. Record the API return value and observe its effect at the window. |
| Check Agent compatibility | Test input, copy and paste, ordinary work and exit with the final Agent version. Record that version. A standalone program checks only the operations it performs. |

If nothing visible happens, confirm that the program ran, received the correct input and had its dependencies. The file-denial journal does not cover all Job UI operations. Keep the actual return value. See [permission verification](../protection/verify.md#verify-permission-scope) and the [compatibility matrix](../agents/compatibility.md).

<a id="which-conclusions-need-separate-proof"></a>

## What about screen reads?

> **Limits**
>
> The current Job UI mask does not block same-desktop screen reads through `GetDC(NULL)`. Starting on a private desktop also leaves open questions about other desktop, thread, input and interprocess communication paths. See [Windows system and desktop protection](../protection/windows-security.md) and the [platform records](../reference/platform-records.md) for the conditions of each operation.
