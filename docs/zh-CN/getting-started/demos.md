---
pageType: task
---

<a id="先看效果"></a>

# Agent 沙箱演示：对照允许与拒绝的操作

[English](../../en/getting-started/demos.md) · [安装FinShield](install.md)

这组 Agent 沙箱演示用 FinShield 对照允许的操作与被拒绝的文件、网络操作。先选平台并核对主机条件和策略，安装本身不会打开所有控制。下面的本机检查不需要 Agent、模型账号或 API Key。

| 功能 | 满足策略条件时核对的结果 |
| --- | --- |
| 1 工作目录 | 新建、读取、删除文件，一切照常 |
| 2 只读文件 | 读得到，改不了，删不掉 |
| 3 密钥等敏感文件 | 读不到 |
| 4 网络 | 允许的地址能访问，其他地址连不上 |

选你的系统：[Windows](#windows) · [macOS](#macos) · [Linux](#linux)

每条命令下面的`#`注释是要看的结果。`finsafe`另外打印的状态信息可以先不看

> **限制**
>
> - Linux 拒绝读取策略未列出的路径需要 Landlock。使用敏感文件示例前，先核对[主机条件](../overview/linux-macos.md)。
> - 网络过滤需要受支持且已配置的路径。先查[平台和入口](../protection/network-pii.md#先选择平台与入口)；宿主网络不会打开目标过滤或 PII 检查。
>
> - 目标白名单示例需按已装 CLI 另行核对。要做已有记录的 macOS/Linux 对照，使用 [host/none 网络检查](../protection/network-check-unix.md)。
>
> 记录：[Linux](../reference/linux-verification-2026-12-03.md) · [网络范围](../protection/network-pii.md)

## Windows

[安装FinShield](install.md#windows)后不用写配置，默认范围是：

| 范围 | 权限 |
| --- | --- |
| `%TEMP%`等普通目录 | 可读写 |
| `%LOCALAPPDATA%\FinSAFE` | 只读 |
| 浏览器资料、`.ssh`等敏感目录 | 不可读 |
| 网络 | 不限制 |

打开PowerShell：

```powershell
$fs = "$env:ProgramFiles\FinSAFE\finsafe.exe"
```

**1 工作目录：照常读写**

```powershell
& $fs run --work-dir $env:TEMP -- cmd /d /c "echo hello> finsafe-demo.txt & type finsafe-demo.txt & del finsafe-demo.txt"
# hello
Test-Path "$env:TEMP\finsafe-demo.txt"
# False：已经删掉
```

<a id="缓存照常清理受保护的数据删不掉"></a>

**2 只读文件：读得到，改不了，删不掉**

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
# project brief：内容没变
Remove-Item $ref
```

**3 密钥等敏感文件：读不到**

```powershell
& $fs run --work-dir $env:TEMP -- powershell -NoProfile -Command "Get-ChildItem '$env:LOCALAPPDATA\Microsoft\Edge\User Data' -ErrorAction Stop"
# Get-ChildItem : Access to the path '...\Microsoft\Edge\User Data' is denied.
```

这里读的是Edge的资料目录。`.ssh`、`.aws`和其他浏览器、聊天软件的目录也一样，见[完整清单](../protection/defaults.md#默认拒绝访问的资料目录)

**4 网络：允许的地址能访问，其他地址连不上**

默认不限制地址：

```powershell
& $fs run --work-dir $env:TEMP -- powershell -NoProfile -Command "(Invoke-WebRequest https://example.com -UseBasicParsing).StatusCode"
# 200
```

要限制地址，先退出正在运行的Agent，用管理员身份打开PowerShell，备份并打开配置文件：

```powershell
$fs = "$env:ProgramFiles\FinSAFE\finsafe.exe"
$cfg = "$env:ProgramData\FinSAFE\config"
Copy-Item "$cfg\candidate.yaml" "$cfg\candidate.yaml.demo-backup"
notepad "$cfg\candidate.yaml"
```

把`network`下`endpoints`里的`'*.*'`改成`example.com`，保存，再让配置生效：

```powershell
& $fs config materialize --candidate "$cfg\candidate.yaml" --output "$cfg\effective.yaml" --on-conflict replace
& $fs prepare apply --yaml-path "$cfg\effective.yaml"
```

回到普通PowerShell，分别访问两个地址：

```powershell
& $fs run --work-dir $env:TEMP -- powershell -NoProfile -Command "(Invoke-WebRequest https://example.com -UseBasicParsing).StatusCode"
# 200
& $fs run --work-dir $env:TEMP -- powershell -NoProfile -Command "(Invoke-WebRequest https://example.org -UseBasicParsing).StatusCode"
# Invoke-WebRequest : The remote server returned an error: (403) Forbidden.
```

看完后在管理员PowerShell里恢复原配置：

```powershell
Copy-Item "$cfg\candidate.yaml.demo-backup" "$cfg\candidate.yaml" -Force
& $fs config materialize --candidate "$cfg\candidate.yaml" --output "$cfg\effective.yaml" --on-conflict replace
& $fs prepare apply --yaml-path "$cfg\effective.yaml"
Remove-Item "$cfg\candidate.yaml.demo-backup"
```

## macOS

[下载并解压发布包](install.md#macos)，在解压出来的目录里打开终端，建样例目录和策略文件：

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

这份策略规定的范围：

| 范围 | 权限 |
| --- | --- |
| `work`目录 | 可读写 |
| `reference`目录 | 只读 |
| `.env`、`~/.ssh`、`~/.aws`等密钥文件 | 不可读，这是内置规则，不用写进策略 |
| 网络 | 只能访问`example.com` |

**1 工作目录：照常读写**

```sh
"$FS/finsafe" --policy ../demo.yaml run -- /bin/sh -c 'echo hello > note.txt; cat note.txt; rm note.txt'
# hello
ls note.txt
# No such file or directory：已经删掉
```

**2 只读文件：读得到，改不了，删不掉**

```sh
"$FS/finsafe" --policy ../demo.yaml run -- /bin/cat ~/finsafe-demo/reference/brief.txt
# project brief
"$FS/finsafe" --policy ../demo.yaml run -- /bin/sh -c "echo changed > $HOME/finsafe-demo/reference/brief.txt"
# /bin/sh: .../reference/brief.txt: Operation not permitted
"$FS/finsafe" --policy ../demo.yaml run -- /bin/rm ~/finsafe-demo/reference/brief.txt
# rm: .../reference/brief.txt: Operation not permitted

cat ~/finsafe-demo/reference/brief.txt
# project brief：内容没变
```

**3 密钥等敏感文件：读不到**

```sh
"$FS/finsafe" --policy ../demo.yaml run -- /bin/cat .env
# cat: .env: Operation not permitted
```

**4 网络：允许的地址能访问，其他地址连不上**

```sh
"$FS/finsafe" --policy ../demo.yaml run -- /usr/bin/curl -sS -o /dev/null -w '%{http_code}\n' https://example.com
# 200
"$FS/finsafe" --policy ../demo.yaml run -- /usr/bin/curl -sS -o /dev/null -w '%{http_code}\n' https://example.org
# curl: (56) CONNECT tunnel failed, response 403
```

看完后删掉样例目录：

```sh
cd ~ && rm -rf ~/finsafe-demo
```

## Linux

[解压发布包](install.md#linux)，装好`bubblewrap`和`curl`，在解压出来的目录里打开终端，建样例目录和策略文件：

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

这份策略规定的范围：

| 范围 | 权限 |
| --- | --- |
| `work`目录 | 可读写 |
| `reference`目录 | 只读 |
| `.env`、`~/.ssh`、`~/.aws`等密钥文件 | 不可读，这是内置规则，不用写进策略 |
| 网络 | 只能访问`example.com` |

**1 工作目录：照常读写**

```sh
"$FS/finsafe" --policy ../demo.yaml run -- /bin/sh -c 'echo hello > note.txt; cat note.txt; rm note.txt'
# hello
ls note.txt
# No such file or directory：已经删掉
```

**2 只读文件：读得到，改不了，删不掉**

```sh
"$FS/finsafe" --policy ../demo.yaml run -- /bin/cat ~/finsafe-demo/reference/brief.txt
# project brief
"$FS/finsafe" --policy ../demo.yaml run -- /bin/sh -c "echo changed > $HOME/finsafe-demo/reference/brief.txt"
# /bin/sh: 1: cannot create .../reference/brief.txt: Read-only file system
"$FS/finsafe" --policy ../demo.yaml run -- /bin/rm ~/finsafe-demo/reference/brief.txt
# /bin/rm: cannot remove '.../reference/brief.txt': Read-only file system

cat ~/finsafe-demo/reference/brief.txt
# project brief：内容没变
```

**3 密钥等敏感文件：读不到**

```sh
"$FS/finsafe" --policy ../demo.yaml run -- /bin/cat .env
# /bin/cat: .env: Permission denied
```

**4 网络：允许的地址能访问，其他地址连不上**

```sh
"$FS/finsafe" --policy ../demo.yaml run -- /usr/bin/curl -sS -o /dev/null -w '%{http_code}\n' https://example.com
# 200
"$FS/finsafe" --policy ../demo.yaml run -- /usr/bin/curl -sS -o /dev/null -w '%{http_code}\n' https://example.org
# curl: (56) CONNECT tunnel failed, response 403
```

看完后删掉样例目录：

```sh
cd ~ && rm -rf ~/finsafe-demo
```

在容器里运行如果报`cgroup-create`错误，按[Linux验证记录](../reference/linux-verification-2026-12-03.md)里的做法先委派cgroup

## 更多演示

<a id="macos-和-linux对比文件访问"></a>

**在浏览器里看开关对比（macOS、Linux）**

在解压目录运行`./finsafe --visual`，浏览器会打开对照页。选“**文件保险箱**”，对“**项目简报**”和“**薪酬数据**”各点一次“**开始对比**”。项目简报关、开沙箱都读得到，薪酬数据开了沙箱就读不到：

```text
head: vault/HR-Salaries-2026.csv: Operation not permitted
```

<a id="敏感信息发送前先过-inspector"></a>

**敏感内容检查（Windows，v0.11.85及以后）**

运行`finsafe demo inspector`，浏览器会打开演示页，按下表各发一次：

| 发送的内容 | 处理方式 | 结果 |
| --- | --- | --- |
| 普通消息 | 阻止 | 接收端收到了 |
| 含身份证号 | 阻止 | 命中`cn.resident_id`，接收端没有收到 |
| 含身份证号 | 告警 | 有提示，消息照样送到 |
| 含身份证号 | 询问 | 弹出确认窗口，点允许才发送 |

身份证号是合成样例，接收端是本机的模拟模型。给自己的Agent开启内容检查，见[网络访问与PII](../protection/network-pii.md)

**上传拦截（Windows，v0.11.87及以后）**

Agent照常把数据发给你指定的模型、浏览其他网页，往其他网站上传文件或提交数据会被拦下。这个功能要手动开启，见[配置方法](../protection/network-pii.md#http-request-rules)

## 换成自己的Agent

1. 选好[任务权限](../protection/file-access.md#task-permissions)
2. 按[平台与Agent启动表](../agents/README.md#选择平台和启动方式)启动Agent
3. 做一遍[防护自检](../protection/verify.md#agent-route-check)

各系统实际测过的范围：[Windows](../reference/windows-verification-2026-12-03.md)、[macOS](../reference/macos-verification-2026-12-03.md)、[Linux](../reference/linux-verification-2026-12-03.md)
