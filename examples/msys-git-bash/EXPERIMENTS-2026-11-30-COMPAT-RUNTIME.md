# MSYS／GitBash兼容运行时实验：2026-11-30

本轮使用独立Git副本验证已发布的兼容MSYS运行时，沿用原测试脚本。普通进程前17项通过；第18项Python调用Bash虽然正常输出并退出，但未取得目标Bash的完整映像路径，未满足冻结的验证条件，立即停止。FinShield尚未开始测试。

这不是一次已证实的Bash功能失败，不能将其写成兼容运行时不兼容；也不能忽略证据缺口将该项计为通过。

## 运行时来源与隔离

0.11.72公开安装包附带的`MSYS-UPSTREAM.md`说明，兼容DLL来自Git for Windows msys2-runtime上游PR148，固定提交`903a8450767c9a4b6b66c7bca5443a608f16940a`，SHA-256为：

```text
0ccbad23f894636d1644704396e943b8e3fa95c40680007fb4ef28a514b18b49
```

只读核验发现，本机Hermes管理的`git-2.56.1+1-win32-x64`包中已装有相同字节的兼容DLL，同时保留`msys-2.0.dll.finshield-original`备份。因此，本轮复制该Git包全部9623个文件到实验目录，不修改真实Hermes安装或系统Git，也没有在测试过程中替换任何运行时文件。副本关键Bash、Git、兼容DLL与备份文件均核对了来源哈希。

该副本的Bash版本输出为：

```text
GNU bash, version 5.3.15(2)-release (x86_64-pc-cygwin)
```

本轮与旧组Git 2.51.0.windows.1的版本不同，必须分组记录，不能把组间结果解释成只替换DLL的单变量实验。

## 冻结与执行约束

准备前核对首轮4129项输入指纹一致。新增副本、选择清单和独立配置准备完成后，冻结13758项输入；每项测试前后核对指纹。最终`scripts_unchanged`为`true`。

复用原`run.py`的`execute`函数、`cases.json`及所有探针文件，没有修改代码或测试脚本。只选择原目录中除CodeBuddy外的20项案例；计划先普通进程基线，再FinShield。原版运行时的AC、MXC和FinShield既有失败记录保留，不重试。

既有FinShield配置、权限和授权均未改变。新副本及结果位于既有实验工作区下，沿用目录继承权限。

## 普通进程：17项通过，1项证据不足

Hermes真实`LocalEnvironment._run_bash`入口通过，耗时约4.91秒，输出、独立文件和工作目录记录满足原有条件。该验证仍是固定发行源码的Shell组件执行，不调用模型。

第18项`python.bash`使用原`interop.py`，让固定Python通过`subprocess.run`调用实验副本中的Bash。实际结果为：

```text
stdout: INTEROP_OK
stderr: （空）
exit: 0
timed_out: false
```

耗时约0.125秒，输出流已关闭。然而进程采样只取得以下观察：

```json
{
  "image_name": "bash.exe",
  "appcontainer": false,
  "image_path": null
}
```

运行器要求取得与固定Bash路径匹配的完整映像路径，因此记录：

```text
fixed Git Bash executable not observed
```

报告状态为`fail`。这表示输出和退出码满足预期，但可执行文件身份路径证据不足；不是Bash返回错误，也没有出现旧组的MSYS命名对象初始化错误。短生命周期与采样时序可能有关，但本轮没有进一步探测、延时、重试或修改观察逻辑。

## 完整状态

|案例|兼容运行时／普通进程|兼容运行时／FinShield|
|---|---|---|
|CodeBuddy实际CLI入口|按用户要求跳过|跳过|
|Hermes真实Shell执行实现|通过|未执行|
|Bash版本／启动|通过|未执行|
|内建printf|通过|未执行|
|外部命令|通过|未执行|
|子Shell|通过|未执行|
|命令替换|通过|未执行|
|管道|通过|未执行|
|重定向／EOF／stderr|通过|未执行|
|后台任务与wait|通过|未执行|
|嵌套Bash|通过|未执行|
|环境变量传递|通过|未执行|
|预期非零退出|通过（退出7）|未执行|
|条件执行|通过|未执行|
|空格与中文路径|通过|未执行|
|工作目录|通过|未执行|
|Bash调用Python|通过|未执行|
|Bash调用Node.js|通过|未执行|
|Python调用Bash|输出与退出码正常；映像路径证据不足，未通过验证|未执行|
|Node.js调用Bash|未执行|未执行|
|本地Git初始化／提交／克隆／fetch|未执行|未执行|

## 本地证据

本轮目录为`results/lab-20261129/workspace/compat-msys-20261130/`，由Git忽略：

- `tools/Git/`：独立Git包副本，包含既有兼容DLL及原始备份。
- `runtime-provenance.json`：来源、原始备份哈希与副本关系。
- `campaign.json`、`freeze.json`：版本、选择、执行顺序和输入指纹。
- `report.json`、`STOP.json`：17项通过、1项证据不足及停止原因。
- `captures/ordinary/python.bash/`：原始输出、进程观察和逐项结果。

本轮只增加独立实验副本、配置清单、日志和文字记录，没有修改产品代码、测试脚本、系统Git、真实Hermes安装、既有配置或权限。停止后没有重跑。
