# MSYS／GitBash对照实验续测：MXC

用户在原生AC失败记录后要求继续。本轮跳过已记录的失败，沿原定后端顺序从MXC继续，未重试原生AC；CodeBuddy仍跳过。MXC首项`bash --version`在后端启动阶段失败，按“遇到问题就停”立即停止。FinShield未执行。

## 条件与结果

沿用官方`@microsoft/mxc-sdk`1.0.1、Git for Windows 2.51.0.windows.1及既有冻结测试脚本、权限和配置。开始前核对首轮4129项输入指纹一致。通过临时Python调用复用既有`run.py`的`execute`函数，选择MXC、FinShield两个后端和除CodeBuddy外的20项案例。新一轮结果保存在独立目录，不覆盖之前的证据。正式运行后`scripts_unchanged`为`true`。

目标命令：

```text
"C:/Program Files/Git/usr/bin/bash.exe" --version
```

MXC适配入口的完整stderr为：

```text
whoami: extra operand ‘/user’
Try 'whoami --help' for more information.
{"mxc_sdk_version":"1.0.1","launch_error":"BaseContainer is unavailable; DACL fallback requires write-DAC permission on 'C:/Program Files/nodejs', which the current user lacks (ERROR_ACCESS_DENIED (WRITE_DAC not granted)).","code":"backend_unavailable"}
```

stdout为空，未观察到目标Bash进程，没有输出`GNU bash`版本信息。适配入口退出码为3，耗时约0.27秒，未超时。报告中的`target_returncode: 3`沿用了外层适配入口退出码；由于没有取得Bash进程或MXC子进程结果，该数字不是Bash自身的退出码。

SDK明确报告BaseContainer不可用，DACL回退所需的Node.js目录`WRITE_DAC`权限不足。因此，本轮记录的是MXC后端启动阻塞，尚未进入MSYS初始化，不能把它写成与原生AC相同的MSYS命名对象错误。stderr还包含`whoami /user`相关错误，原样保留；本轮没有进一步排查或修改PATH。

没有提权、调整目录权限、缩减文件系统策略、改动脚本、安装兼容补丁或重试。

## 截至本轮的完整状态

|案例|普通进程|原生AC|MXC|FinShield|
|---|---|---|---|---|
|CodeBuddy实际CLI入口|按用户要求跳过|跳过|跳过|跳过|
|Hermes真实Shell执行实现|通过|未执行|未执行|未执行|
|Bash版本／启动|通过|MSYS命名对象初始化失败|后端不可用，Bash未启动|未执行|
|内建printf|通过|未执行|未执行|未执行|
|外部命令|通过|未执行|未执行|未执行|
|子Shell|通过|未执行|未执行|未执行|
|命令替换|通过|未执行|未执行|未执行|
|管道|通过|未执行|未执行|未执行|
|重定向／EOF／stderr|通过|未执行|未执行|未执行|
|后台任务与wait|通过|未执行|未执行|未执行|
|嵌套Bash|通过|未执行|未执行|未执行|
|环境变量传递|通过|未执行|未执行|未执行|
|预期非零退出|通过（退出7）|未执行|未执行|未执行|
|条件执行|通过|未执行|未执行|未执行|
|空格与中文路径|通过|未执行|未执行|未执行|
|工作目录|通过|未执行|未执行|未执行|
|Bash调用Python|通过|未执行|未执行|未执行|
|Bash调用Node.js|通过|未执行|未执行|未执行|
|Python调用Bash|通过|未执行|未执行|未执行|
|Node.js调用Bash|通过|未执行|未执行|未执行|
|本地Git初始化／提交／克隆／fetch|通过|未执行|未执行|未执行|

## 本地证据

`results/lab-20261129/workspace/continuation-mxc-finshield-20261129/`中保留：

- `campaign.json`与`freeze.json`：选择、执行顺序、固定参数与输入指纹。
- `report.json`与`STOP.json`：MXC首项失败、停止原因及输入未变化的核验。
- `captures/mxc/bash.version/`：原始stdout、stderr和逐项结果。

前轮证据见[基线与原生AC记录](EXPERIMENTS-2026-11-29-NO-CODEBUDDY.md)。本轮只新增MXC启动阻塞结果，未取得FinShield实验结果。
