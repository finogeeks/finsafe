---
pageType: task
---

<a id="在macos或linux采集一次记录"></a>

# Agent CLI 日志：macOS 与 Linux 记录采集

[English](../../en/protection/records-collect-unix.md)

用自有临时文件采集 FinShield macOS 或 Linux 个人 CLI 一次 `run --json` 的原始输出，保留完整输出和 stderr，再把分类结果与实际文件结果对照。命令来自已有日期记录，路径或版本变化后要重新核对；Agent 工具覆盖需另查。

## 开始之前

- 用[文件访问检查](file-access.md)里你自己的临时资料。先在宿主上确认测试文件存在，里面有预期的合成标记
- 除了要被拒绝的操作，再运行一项允许的操作当对照
- 记下实际时间、时区、目标路径、所选的策略和入口
- 不要为了制造一次拒绝去读真实凭据，也不要改全局权限
- 采集目录建在测试边界以外，每次用新目录。里面的文件可能含有本机路径和程序输出，分享之前要检查

## 采集步骤

**1 选好wrapper和测试文件**

把`policy`和`fixture`设成这个版本已经检查过的wrapper和合成目标

两个平台的记录不一样。macOS记录里，Seatbelt策略拒绝了未声明的敏感文件。公共Linux x64的Docker宿主没有Landlock，未声明的自定义路径仍然读得到。所以在Linux上检查强制边界时，用已知会生效的测试，例如写入一个只读目标。读取成功了，就记成读取成功，不要写成拒绝

**2 采集`run`和`explain`**

从策略允许的工作目录启动。采集文件由普通宿主shell用重定向写入，不需要把采集目录授权给受保护的程序

```sh
cd '/absolute/path/to/permitted-workspace' || exit 1
policy='/absolute/path/to/checked-wrapper.yaml'
fixture='/absolute/path/to/owned/fixture.txt'
captureDir="$HOME/finsafe-records-$(date +%Y%m%d%H%M%S)-$$"
mkdir -m 700 "$captureDir" || exit 1
finsafe --version
finsafe --policy "$policy" run --json -- /bin/cat "$fixture" > "$captureDir/run.json" 2> "$captureDir/run.stderr.txt"
runExit=$?
printf 'wrapper_exit=%s\n' "$runExit"
cat "$captureDir/run.stderr.txt"
finsafe explain "$captureDir/run.json" > "$captureDir/explain.txt" 2> "$captureDir/explain.stderr.txt"
cat "$captureDir/explain.txt" "$captureDir/explain.stderr.txt"
```

留着完整的标准输出和stderr。标准输出不是有效的JSON时，保留原始采集文件，再去查启动或输出格式。不要为了让解析器接受，就删掉前面的行

**3 在Linux上单独采集一次写入拒绝**

先按[文件访问流程](file-access.md)选一个已经验证过的、你自己的只读测试文件。在宿主上记下它原来的内容或哈希，再单独采集一次覆盖

```sh
finsafe --policy "$policy" run --json -- /bin/sh -c 'printf "%s\n" record-check > "$1"' record-check "$fixture" > "$captureDir/write.json" 2> "$captureDir/write.stderr.txt"
finsafe explain "$captureDir/write.json"
cat "$captureDir/write.stderr.txt"
```

公共Linux 0.11.48的Docker记录里，覆盖只读文件返回`Read-only file system`，原始字节没有变。同时看`write.json`里内部程序的标准输出和stderr，wrapper可能把程序的错误留在那里。然后回到普通宿主，确认测试文件还在，内容或哈希没有变

在那台宿主上，未声明的自定义文件读取成功，这是另一项结果，不属于这次拒绝测试。细节见[Linux记录](../reference/linux-verification-2026-12-03.md#文件网络与进程检查)

**4 读分类结果**

macOS 0.11.48的记录里，实际操作返回`Operation not permitted`，audit却报告`No Seatbelt deny events detected in the kernel log`。macOS和Linux的记录里都出现过下面这句

```text
No classified sandbox denials found in the attestation
```

这句话的意思是分类器没有找到已分类的拒绝。它推翻不了操作系统的报错，也不说明操作被允许了

同样，`explain`读不了文件是诊断失败，不是对受保护操作的判定。把工具的错误和你单独核对的文件结果一起留着，见[macOS记录](../reference/macos-verification-2026-12-03.md#记录资源与生命周期)

字段怎么读，见[记录与诊断](records.md#理解记录及其缺口)。Windows的步骤见[在Windows采集一次记录](records-collect-windows.md)

## `--audit`在各平台的意思不同 {#audit}

只按和你的平台、版本一致的说明使用`--audit`

| 平台 | `--audit`做什么 |
| --- | --- |
| Windows | 已安装的帮助说它尝试采集文件拒绝 |
| macOS | 诊断采集 |
| Linux | 帮助说它是宽松的seccomp审计 |

它不是“日志变多、强制行为不变”的通用开关。不要随便把它加进强制效果的验收
