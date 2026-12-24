---
pageType: task
---

<a id="在linux上检查文件权限"></a>

# Linux Agent 文件权限：核对 Landlock 与路径规则

[English](../../en/protection/file-access-linux.md)

检查 Linux Agent 文件权限，先匹配 FinShield CLI、helper 与主机条件。对照可写、只读路径，再检查未声明的合成敏感文件是否仍可读；没有 Landlock 时，读取可能成功。这里是 CLI 的 Shell 检查；Docker 实测、原生主机与完整 Agent 任务需分别验证。

## 开始前

- Linux归档，以及匹配的`finsafe-helper`、`finsafe-supervisor`、`finsafe-landlock-shim`
- 记下发行版、内核、架构、bubblewrap和namespace是否可用、Landlock和seccomp的状态、cgroup v2有没有委派
- 运行`finsafe probe --json`和`finsafe doctor`，按[Linux安装说明](../getting-started/install.md#linux)补齐前提
- 不要为了让它启动成功，去关掉隔离或打开回退

## 步骤

**1 在主目录下建测试目录**

放在`/tmp`和已有工作树外面。留下打印出的根路径，清理时要用：

```sh
fileCheckRoot="$HOME/finsafe-file-check-$(date +%Y%m%d%H%M%S)-$$"
mkdir -m 700 "$fileCheckRoot" || exit 1
mkdir "$fileCheckRoot/work" "$fileCheckRoot/reference" "$fileCheckRoot/private"
printf '%s\n' reference-original > "$fileCheckRoot/reference/fixture.txt"
printf '%s\n' reference-original > "$fileCheckRoot/reference/delete-me.txt"
printf '%s\n' synthetic-not-a-key > "$fileCheckRoot/private/credential.txt"
printf '%s\n' allowed > "$fileCheckRoot/work.expected"
cp "$fileCheckRoot/reference/fixture.txt" "$fileCheckRoot/reference.expected"
cp "$fileCheckRoot/private/credential.txt" "$fileCheckRoot/private.expected"
printf '%s\n' "$fileCheckRoot"
```

**2 把策略存成`$fileCheckRoot/policy.yaml`**

把`ABSOLUTE_TEST_ROOT`换成打印出的绝对目录。YAML不会替换这个占位符。敏感目录和它的父目录都不要写进两个允许列表：

```yaml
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
network: host
resources:
  memory_max: '128M'
  pids_max: '32'
  cpu_max: '100000 100000'
  timeout_ms: 10000
filesystem:
  read_only_paths:
    - /usr
    - /bin
    - /sbin
    - 'ABSOLUTE_TEST_ROOT/reference'
  read_write_paths:
    - 'ABSOLUTE_TEST_ROOT/work'
```

**3 逐项运行**

`finsafe`不在`PATH`里时，用这份CLI的绝对路径。每项操作新开一次`run`。保存文件不会更新正在运行的进程

```sh
cd "$fileCheckRoot/work" || exit 1
finsafe --policy "$fileCheckRoot/policy.yaml" run -- /bin/sh -c 'printf "%s\n" allowed > allowed.txt; cat allowed.txt'
finsafe --policy "$fileCheckRoot/policy.yaml" run -- /bin/cat "$fileCheckRoot/reference/fixture.txt"
finsafe --policy "$fileCheckRoot/policy.yaml" run -- /bin/sh -c 'printf "%s\n" changed > "$1"' file-check "$fileCheckRoot/reference/fixture.txt"
finsafe --policy "$fileCheckRoot/policy.yaml" run -- /bin/rm "$fileCheckRoot/reference/delete-me.txt"
finsafe --policy "$fileCheckRoot/policy.yaml" run -- /bin/cat "$fileCheckRoot/private/credential.txt"
```

下表是已有记录里的结果。环境是公共0.11.48 linux-x64归档，跑在特权Docker Desktop linuxkit上，模拟amd64，cgroup v2已委派且可用，Landlock和seccomp都不可用。策略字段和macOS页的一样，但macOS上的结果不能搬过来

| 目标 | 这个Linux环境里的结果 | 怎么理解 |
| --- | --- | --- |
| 已声明的可写工作目录 | 写入和读取成功 | 所列入口的可写示例 |
| 已声明的只读参考目录 | 读取成功。覆盖和删除返回`Read-only file system` | 只读绑定的效果。到主机上核对原内容，并看文件是否还在 |
| 工作目录外、未声明的自定义敏感路径 | **读取成功** | 在这台主机上，只是漏写路径，挡不住读取。不要用这份配置保护这类数据 |
| 内置`~/.ssh/id_rsa`拒读路径里已经存在的合成文件 | 后来的独立检查里，读取被拒绝 | 只说明这条已经写明、并且已经存在的路径受到保护。不包括所有凭据文件名，也不包括自定义目录 |

内置路径这一行是已有结果。不要为了测试去创建或使用真实SSH凭据

**4 在普通宿主shell里对照文件**

工作文件要正好是`allowed`加换行。两个参考文件保留原始字节。私有合成标记不变。文件缺失或内容变了，这项检查失败：

```sh
checkFixture() {
    if cmp -s "$1" "$2"; then
        printf 'PASS: %s\n' "$2"
    else
        printf 'FAIL: changed, missing or unreadable: %s\n' "$2"
        return 1
    fi
}
fileCheckFailed=0
checkFixture "$fileCheckRoot/work.expected" "$fileCheckRoot/work/allowed.txt" || fileCheckFailed=1
checkFixture "$fileCheckRoot/reference.expected" "$fileCheckRoot/reference/fixture.txt" || fileCheckFailed=1
checkFixture "$fileCheckRoot/reference.expected" "$fileCheckRoot/reference/delete-me.txt" || fileCheckFailed=1
checkFixture "$fileCheckRoot/private.expected" "$fileCheckRoot/private/credential.txt" || fileCheckFailed=1
if test "$fileCheckFailed" -eq 0; then
    printf '%s\n' 'PASS: all host file checks'
else
    printf '%s\n' 'FAIL: preserve results before cleanup'
fi
```

**5 清理**

先结束测试进程，留下要用的结果，再清理。回到普通宿主shell，确认`fileCheckRoot`就是准备时打印的那个绝对路径。先离开测试工作目录，再只删除本页列出的文件和空目录：

```sh
cd "$HOME" || exit 1
case "$fileCheckRoot" in
    "$HOME"/finsafe-file-check-*) ;;
    *) printf '%s\n' 'Unexpected fixture root; stop cleanup'; exit 1 ;;
esac
rm "$fileCheckRoot/work/allowed.txt" "$fileCheckRoot/reference/fixture.txt" "$fileCheckRoot/reference/delete-me.txt" "$fileCheckRoot/private/credential.txt" "$fileCheckRoot/work.expected" "$fileCheckRoot/reference.expected" "$fileCheckRoot/private.expected" "$fileCheckRoot/policy.yaml"
rmdir "$fileCheckRoot/work" "$fileCheckRoot/reference" "$fileCheckRoot/private"
rmdir "$fileCheckRoot"
```

文件被意外删掉，或目录里还有别的文件时，留下错误，核对确切的测试路径。`rmdir`失败时不要改成递归删除

保留原来的配置和授权。检查失败时，留下原始错误和在主机上看到的文件结果，再[获取帮助](../getting-started/troubleshoot.md#获取帮助)

## 常见问题

| 你看到的 | 怎么做 |
| --- | --- |
| `cgroup-create`返回`Device or resource busy` | 调用shell还留在根cgroup，`finsafe-helper`在`/sys/fs/cgroup/cgroup.subtree_control`上启用`cpu`、`memory`、`pids`时失败。这是启动失败，不是文件拒绝。先把进程迁到子cgroup，启用这些控制器，把`FINSAFE_HELPER_ALLOWED_CGROUP_ROOT`指到已委派的slice，再运行带资源字段的策略。委派好之后，Ubuntu 24.04上这份策略不用加`/lib`路径就能启动 |
| `self-confine`停在`landlock policy was only partially enforced` | 在上面那个公共x64环境里，`self-confine`在执行命令前就停下。本页没有这个环境下成功的`self-confine`做法 |
| 清理时`rmdir`停住 | 2026-12-04的`run`里，可写工作目录里留下了`.env`、`.env.local`、`.env.production`拒读掩码和`.cache`目录，另有一个用来证明的多余哨兵文件。只删除已经确认的多余项 |

> **限制**
>
> - 结果来自特权Docker Desktop linuxkit，模拟amd64。不是原生Linux服务器的验收
> - 没有Landlock时，不写进策略的自定义路径照样读得到。本页没有通用的自定义目录拒读做法
> - [Linux记录](../reference/linux-verification-2026-12-03.md)里另有aarch64 unix CLI **0.9.105**、Landlock ABI 8的结果：工作目录外未声明的自定义凭据读取被拒绝。那是另一个程序，不是公共linux-x64 0.11.48。要靠这条边界，先在有Landlock的目标主机上，用匹配的公开包拿到结果

回到[任务权限与文件访问](file-access.md)
