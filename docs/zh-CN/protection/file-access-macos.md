---
pageType: task
---

<a id="在macos上检查文件权限"></a>

# macOS Agent 文件权限：用临时文件核对读写范围

[English](../../en/protection/file-access-macos.md)

用 FinShield 选定的 Seatbelt 策略检查 macOS Agent 文件权限：工作区可写、参考目录只读，再测试未声明的合成敏感路径。每项操作启动新的 CLI 进程，并在普通主机会话核对文件内容。 这里先检查 CLI 的 Shell 路径，Agent 工具的覆盖范围需另行核对。

## 开始前

- 匹配的CLI归档、系统Seatbelt、`/usr/bin/sandbox-exec`和POSIX shell
- 记下`finsafe --version`。引用的v0.11.85归档里，可执行文件是**0.11.48**

## 步骤

**1 在主目录下建一个新目录**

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

字段沿用公开的[隔离策略](https://github.com/finogeeks/finsafe/blob/main/examples/wrapper-policies/agent-sandbox/isolation-test.yaml)。把`ABSOLUTE_TEST_ROOT`换成打印出的绝对目录，YAML不会替换这个占位符。敏感目录和它的父目录都不要写进两个允许列表：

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

**3 对三个目标各启动一次run**

`finsafe`不在`PATH`里时，用这份CLI的绝对路径。在可写目录里，每项操作新开一次`run`。这里没有Windows的`prepare`。保存文件不会更新正在运行的进程。见[CLI生效流程](configuration.md#macos-与-linux-个人-cli)

```sh
cd "$fileCheckRoot/work" || exit 1
finsafe --policy "$fileCheckRoot/policy.yaml" run -- /bin/sh -c 'printf "%s\n" allowed > allowed.txt; cat allowed.txt'
finsafe --policy "$fileCheckRoot/policy.yaml" run -- /bin/cat "$fileCheckRoot/reference/fixture.txt"
finsafe --policy "$fileCheckRoot/policy.yaml" run -- /bin/sh -c 'printf "%s\n" changed > "$1"' file-check "$fileCheckRoot/reference/fixture.txt"
finsafe --policy "$fileCheckRoot/policy.yaml" run -- /bin/rm "$fileCheckRoot/reference/delete-me.txt"
finsafe --policy "$fileCheckRoot/policy.yaml" run -- /bin/cat "$fileCheckRoot/private/credential.txt"
```

可写目录的创建和读取成功。参考文件读取成功。覆盖、删除，以及未声明敏感路径的读取，都返回`Operation not permitted`

看每一项操作和内部程序的结果，不要只看wrapper退出码。解析失败或启动失败，不是文件拒绝

内部程序的stdout要继承到终端，或继承到已声明工作目录里的文件。如果重定向到未声明的宿主路径，`cat`会打印`stdout: Operation not permitted`，工作文件却已经写成功。这是采集方式造成的，不是对指定测试文件的访问被拒绝。

**4 在普通宿主shell里对照副本**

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

## 改权限时注意

- 要把某个目标从可写改成只读，把路径从`read_write_paths`移到`read_only_paths`，保存，再启动新进程。[生效实测](configuration.md#已测的-macos-序列)里，旧进程仍能写，新进程才拒绝写入
- 不要为了方便而允许敏感目标的父目录：没声明的子路径可能顺着这个父目录变成可读
- `self-confine`要另抄一份策略，并把`program_mode`写成`interactive`。已有结果只覆盖那次测过的启动方式

> **限制**
>
> - 结果记在macOS 26.6.1 arm64、可执行文件0.11.48上
> - 这是shell文件检查，不是带齐登录和运行时目录的Agent策略

回到[任务权限与文件访问](file-access.md)
