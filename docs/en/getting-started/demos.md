---
pageType: task
---

<a id="see-the-results"></a>

# AI agent sandbox demo: compare allowed and denied operations

[中文](../../zh-CN/getting-started/demos.md) · [Install FinShield](install.md)

Use FinShield to compare permitted operations with denied file and network operations on your computer. Choose your platform and check its host requirements and policy first; installation alone does not enable every control. No Agent, model account or API key is needed for these local checks.

| Function | Result to check with the required policy |
| --- | --- |
| 1 Work folder | You create, read and delete files as usual |
| 2 Read-only file | You can read it. You cannot change or delete it |
| 3 Keys and other sensitive files | You cannot read them |
| 4 Network | A permitted address is reachable. Other addresses are not |

Select your system: [Windows](#windows) · [macOS](#macos) · [Linux](#linux)

The `#` comment below each command is the result to look for. You can ignore the status lines that `finsafe` also prints

> **Limits**
>
> - On Linux, omitted-path read denial needs Landlock. Check [host prerequisites](../overview/linux-macos.md) before relying on the sensitive-file example.
> - Network filtering needs a supported, configured route. Check [platform and entry](../protection/network-pii.md#choose-the-platform-and-entry); host mode leaves filtering and PII inspection off.
>
> - The destination-allowlist examples need verification on your installed CLI. For a recorded macOS/Linux comparison, use the [host/none network check](../protection/network-check-unix.md).
>
> Records: [Linux](../reference/linux-verification-2026-12-03.md) · [Network scope](../protection/network-pii.md)

## Windows

After you [install FinShield](install.md#windows), no configuration is needed. The default scope is:

| Scope | Permission |
| --- | --- |
| Ordinary folders such as `%TEMP%` | Read and write |
| `%LOCALAPPDATA%\FinSAFE` | Read only |
| Sensitive folders such as browser profiles and `.ssh` | No access |
| Network | No limit |

Open PowerShell:

```powershell
$fs = "$env:ProgramFiles\FinSAFE\finsafe.exe"
```

**1 Work folder: read and write as usual**

```powershell
& $fs run --work-dir $env:TEMP -- cmd /d /c "echo hello> finsafe-demo.txt & type finsafe-demo.txt & del finsafe-demo.txt"
# hello
Test-Path "$env:TEMP\finsafe-demo.txt"
# False: the file is deleted
```

<a id="clean-up-a-cache-keep-protected-data"></a>

**2 Read-only file: readable, cannot be changed or deleted**

```powershell
$ref = "$env:LOCALAPPDATA\FinSAFE\finsafe-demo.txt"
Set-Content $ref 'project brief'

& $fs run --work-dir $env:TEMP -- cmd /d /c type $ref
# project brief
& $fs run --work-dir $env:TEMP -- powershell -NoProfile -Command "Set-Content '$ref' changed"
# Set-Content : Access to the path '...\FinSAFE\finsafe-demo.txt' is denied.
& $fs run --work-dir $env:TEMP -- cmd /d /c del $ref
# Access is denied.

Get-Content $ref
# project brief: the file did not change
Remove-Item $ref
```

**3 Keys and other sensitive files: not readable**

```powershell
& $fs run --work-dir $env:TEMP -- powershell -NoProfile -Command "Get-ChildItem '$env:LOCALAPPDATA\Microsoft\Edge\User Data' -ErrorAction Stop"
# Get-ChildItem : Access to the path '...\Microsoft\Edge\User Data' is denied.
```

This step reads the Edge profile folder. `.ssh`, `.aws` and the folders of other browsers and chat applications give the same result. See the [full list](../protection/defaults.md#data-directories-denied-by-default)

**4 Network: a permitted address is reachable, other addresses are not**

The default does not limit addresses:

```powershell
& $fs run --work-dir $env:TEMP -- powershell -NoProfile -Command "(Invoke-WebRequest https://example.com -UseBasicParsing).StatusCode"
# 200
```

To limit addresses, close the Agents that are running. Open PowerShell as an administrator, then back up and open the configuration file:

```powershell
$fs = "$env:ProgramFiles\FinSAFE\finsafe.exe"
$cfg = "$env:ProgramData\FinSAFE\config"
Copy-Item "$cfg\candidate.yaml" "$cfg\candidate.yaml.demo-backup"
notepad "$cfg\candidate.yaml"
```

In `endpoints` below `network`, change `'*.*'` to `example.com` and save the file. Then apply the configuration:

```powershell
& $fs config materialize --candidate "$cfg\candidate.yaml" --output "$cfg\effective.yaml" --on-conflict replace
& $fs prepare apply --yaml-path "$cfg\effective.yaml"
```

Go back to the ordinary PowerShell and connect to two addresses:

```powershell
& $fs run --work-dir $env:TEMP -- powershell -NoProfile -Command "(Invoke-WebRequest https://example.com -UseBasicParsing).StatusCode"
# 200
& $fs run --work-dir $env:TEMP -- powershell -NoProfile -Command "(Invoke-WebRequest https://example.org -UseBasicParsing).StatusCode"
# Invoke-WebRequest : The remote server returned an error: (403) Forbidden.
```

When you finish, restore the configuration in the administrator PowerShell:

```powershell
Copy-Item "$cfg\candidate.yaml.demo-backup" "$cfg\candidate.yaml" -Force
& $fs config materialize --candidate "$cfg\candidate.yaml" --output "$cfg\effective.yaml" --on-conflict replace
& $fs prepare apply --yaml-path "$cfg\effective.yaml"
Remove-Item "$cfg\candidate.yaml.demo-backup"
```

## macOS

[Download and extract the release archive](install.md#macos). Open a terminal in the extracted folder, then create the sample folders and the policy file:

```sh
FS="$PWD"
mkdir -p ~/finsafe-demo/work ~/finsafe-demo/reference
echo 'project brief' > ~/finsafe-demo/reference/brief.txt
echo 'API_KEY=demo-not-a-real-key' > ~/finsafe-demo/work/.env
cat > ~/finsafe-demo/demo.yaml <<EOF
schema_version: 1
kind: local-wrapper
program_mode: short-lived
degrade:
  allow_fallback: false
audit:
  require_policy_digest: true
  require_resolved_posture: true
stdio:
  mode: inherit
network: !allowlist
  domains:
    - example.com
start_internal_proxy: true
resources:
  memory_max: '256M'
  pids_max: '64'
  cpu_max: '100000 100000'
  timeout_ms: 30000
filesystem:
  read_only_paths:
    - /usr
    - /bin
    - /sbin
    - /etc/ssl
    - $FS
    - $HOME/finsafe-demo/reference
  read_write_paths:
    - $HOME/finsafe-demo/work
EOF
cd ~/finsafe-demo/work
```

This policy sets the following scope:

| Scope | Permission |
| --- | --- |
| The `work` folder | Read and write |
| The `reference` folder | Read only |
| Key files such as `.env`, `~/.ssh` and `~/.aws` | No access. These rules are built in, and you do not write them in the policy |
| Network | `example.com` only |

**1 Work folder: read and write as usual**

```sh
"$FS/finsafe" --policy ../demo.yaml run -- /bin/sh -c 'echo hello > note.txt; cat note.txt; rm note.txt'
# hello
ls note.txt
# No such file or directory: the file is deleted
```

**2 Read-only file: readable, cannot be changed or deleted**

```sh
"$FS/finsafe" --policy ../demo.yaml run -- /bin/cat ~/finsafe-demo/reference/brief.txt
# project brief
"$FS/finsafe" --policy ../demo.yaml run -- /bin/sh -c "echo changed > $HOME/finsafe-demo/reference/brief.txt"
# /bin/sh: .../reference/brief.txt: Operation not permitted
"$FS/finsafe" --policy ../demo.yaml run -- /bin/rm ~/finsafe-demo/reference/brief.txt
# rm: .../reference/brief.txt: Operation not permitted

cat ~/finsafe-demo/reference/brief.txt
# project brief: the file did not change
```

**3 Keys and other sensitive files: not readable**

```sh
"$FS/finsafe" --policy ../demo.yaml run -- /bin/cat .env
# cat: .env: Operation not permitted
```

**4 Network: a permitted address is reachable, other addresses are not**

```sh
"$FS/finsafe" --policy ../demo.yaml run -- /usr/bin/curl -sS -o /dev/null -w '%{http_code}\n' https://example.com
# 200
"$FS/finsafe" --policy ../demo.yaml run -- /usr/bin/curl -sS -o /dev/null -w '%{http_code}\n' https://example.org
# curl: (56) CONNECT tunnel failed, response 403
```

When you finish, delete the sample folders:

```sh
cd ~ && rm -rf ~/finsafe-demo
```

## Linux

[Extract the release archive](install.md#linux) and install `bubblewrap` and `curl`. Open a terminal in the extracted folder, then create the sample folders and the policy file:

```sh
FS="$PWD"
mkdir -p ~/finsafe-demo/work ~/finsafe-demo/reference
echo 'project brief' > ~/finsafe-demo/reference/brief.txt
echo 'API_KEY=demo-not-a-real-key' > ~/finsafe-demo/work/.env
cat > ~/finsafe-demo/demo.yaml <<EOF
schema_version: 1
kind: local-wrapper
program_mode: short-lived
degrade:
  allow_fallback: false
audit:
  require_policy_digest: true
  require_resolved_posture: true
stdio:
  mode: inherit
network: !allowlist
  domains:
    - example.com
start_internal_proxy: true
resources:
  memory_max: '256M'
  pids_max: '64'
  cpu_max: '100000 100000'
  timeout_ms: 30000
filesystem:
  read_only_paths:
    - /usr
    - /bin
    - /sbin
    - /etc/ssl
    - $FS
    - $HOME/finsafe-demo/reference
  read_write_paths:
    - $HOME/finsafe-demo/work
EOF
cd ~/finsafe-demo/work
```

This policy sets the following scope:

| Scope | Permission |
| --- | --- |
| The `work` folder | Read and write |
| The `reference` folder | Read only |
| Key files such as `.env`, `~/.ssh` and `~/.aws` | No access. These rules are built in, and you do not write them in the policy |
| Network | `example.com` only |

**1 Work folder: read and write as usual**

```sh
"$FS/finsafe" --policy ../demo.yaml run -- /bin/sh -c 'echo hello > note.txt; cat note.txt; rm note.txt'
# hello
ls note.txt
# No such file or directory: the file is deleted
```

**2 Read-only file: readable, cannot be changed or deleted**

```sh
"$FS/finsafe" --policy ../demo.yaml run -- /bin/cat ~/finsafe-demo/reference/brief.txt
# project brief
"$FS/finsafe" --policy ../demo.yaml run -- /bin/sh -c "echo changed > $HOME/finsafe-demo/reference/brief.txt"
# /bin/sh: 1: cannot create .../reference/brief.txt: Read-only file system
"$FS/finsafe" --policy ../demo.yaml run -- /bin/rm ~/finsafe-demo/reference/brief.txt
# /bin/rm: cannot remove '.../reference/brief.txt': Read-only file system

cat ~/finsafe-demo/reference/brief.txt
# project brief: the file did not change
```

**3 Keys and other sensitive files: not readable**

```sh
"$FS/finsafe" --policy ../demo.yaml run -- /bin/cat .env
# /bin/cat: .env: Permission denied
```

**4 Network: a permitted address is reachable, other addresses are not**

```sh
"$FS/finsafe" --policy ../demo.yaml run -- /usr/bin/curl -sS -o /dev/null -w '%{http_code}\n' https://example.com
# 200
"$FS/finsafe" --policy ../demo.yaml run -- /usr/bin/curl -sS -o /dev/null -w '%{http_code}\n' https://example.org
# curl: (56) CONNECT tunnel failed, response 403
```

When you finish, delete the sample folders:

```sh
cd ~ && rm -rf ~/finsafe-demo
```

If a run in a container shows a `cgroup-create` error, delegate the cgroup first. The [Linux verification record](../reference/linux-verification-2026-12-03.md) shows the procedure

## More demonstrations

<a id="macos-and-linux-compare-file-access"></a>

**Compare sandbox off and on in the browser (macOS, Linux)**

Run `./finsafe --visual` in the extracted folder. The browser opens the comparison page. Select **File vault**, then select **Run comparison** for **Project brief** and for **Salary data**. The project brief is readable with the sandbox off and on. The salary data is not readable with the sandbox on:

```text
head: vault/HR-Salaries-2026.csv: Operation not permitted
```

<a id="catch-sensitive-text-before-it-is-sent"></a>

**Sensitive content inspection (Windows, v0.11.85 and later)**

Run `finsafe demo inspector`. The browser opens the demonstration page. Send each message in the table:

| Message | Mode | Result |
| --- | --- | --- |
| Ordinary message | Block | The receiver gets it |
| With a resident ID number | Block | The page shows the finding `cn.resident_id`, and the receiver gets nothing |
| With a resident ID number | Warn | You see a warning, and the message arrives |
| With a resident ID number | Ask | A confirmation window opens, and the message is sent only after you allow it |

The resident ID number is a synthetic sample, and the receiver is a mock model on your computer. To turn on content inspection for your own Agent, see [network access and PII](../protection/network-pii.md)

**Upload blocking (Windows, v0.11.87 and later)**

The Agent sends data to the model that you specify and browses other websites as usual. An upload or a data submission to another website is stopped. You must turn this function on. See the [configuration procedure](../protection/network-pii.md#http-request-rules)

## Continue with your own Agent

1. Select the [task permissions](../protection/file-access.md#task-permissions)
2. Start the Agent from the [platform and Agent launch table](../agents/README.md#select-a-platform-and-a-launch-route)
3. Do the [protection self-check](../protection/verify.md#agent-route-check)

What was tested on each system: [Windows](../reference/windows-verification-2026-12-03.md), [macOS](../reference/macos-verification-2026-12-03.md), [Linux](../reference/linux-verification-2026-12-03.md)
