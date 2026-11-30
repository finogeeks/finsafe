# MSYS／GitBash对照实验续测：FinShield

用户要求保留MXC问题并继续FinShield。本轮只运行FinShield，CodeBuddy继续跳过，不重试原生AC或MXC。FinShield首项`bash --version`在MSYS初始化阶段失败，立即停止。没有执行FinShield下的Hermes或其余19项案例。

## 固定条件

沿用公开FinShield 0.11.72的固定CLI与运行时、Git for Windows 2.51.0.windows.1、既有有效配置与授权。开始前核对首轮4129项输入指纹一致；通过临时Python调用复用原`run.py`的`execute`函数，不修改测试脚本。新一轮配置与结果放入独立目录，保留之前各轮原始记录。

实际启动参数中的关键部分为：

```text
finsafe.exe run --yaml-path C:/ProgramData/FinSAFE/config/effective.yaml --stdio pipe-inherit -- "C:/Program Files/Git/usr/bin/bash.exe" --version
```

没有调整权限、重新授权、变更既有配置、替换MSYS运行时或进行失败后重试。正式运行后，报告中的`scripts_unchanged`为`true`。

## 实测结果：Bash启动失败

stdout为空，没有预期的`GNU bash`版本输出。stderr中的实际错误为：

```text
      0 [main] bash (37348) C:\Program Files\Git\usr\bin\bash.exe: *** fatal error - NtCreateDirectoryObject(\BaseNamedObjects\msys-2.0S5-1888ae32e00d56aa): 0xC0000022
finsafe: completed exit_code=Some(-1073741502) timed_out=false reason=completed
```

外层退出码为3221225794，与日志中的有符号值-1073741502对应，十六进制为`0xC0000142`。耗时约0.42秒，没有超时，输出流已关闭。

进程观察确认固定目录中的实际Bash进程处于AC中：

```json
{
  "image_path": "C:\\Program Files\\Git\\usr\\bin\\bash.exe",
  "appcontainer": true,
  "appcontainer_sid": "S-1-15-2-1291590494-4267413818-2205834959-890725965-40883075-3127308094-3401968582"
}
```

FinShield日志同时显示`backend=Appcontainer`与`fallback_used=false`。本次MSYS对象目录创建错误与原生AC记录相同，发生在业务Shell命令之前。该固定版本与配置下，最小Bash启动尚未通过，不能写成FinShield已经解决了GitBash兼容问题。

原始stderr还包含`filesystem_delegation_denied`警告：调用用户对`\\?\C:\`不具备所要求的读写访问。本轮仅保留该警告，不据此认定其与MSYS命名对象错误之间的因果关系，也没有进行进一步排查或修复。

## 各轮结果汇总

|案例|普通进程|原生AC|MXC|FinShield|
|---|---|---|---|---|
|CodeBuddy实际CLI入口|按用户要求跳过|跳过|跳过|跳过|
|Hermes真实Shell执行实现|通过|未执行|未执行|未执行|
|Bash版本／启动|通过|MSYS命名对象初始化失败|后端不可用，Bash未启动|MSYS命名对象初始化失败|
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

上述普通进程结果来自[基线与原生AC续测](EXPERIMENTS-2026-11-29-NO-CODEBUDDY.md)，MXC结果来自[MXC续测](EXPERIMENTS-2026-11-29-MXC.md)。未执行项不计通过，也不写成已证实失败。Hermes验证范围是固定发行源码的真实Shell执行组件，不包含模型任务。

## 本地证据

本轮目录为`results/lab-20261129/workspace/continuation-finshield-20261129/`，由Git忽略：

- `campaign.json`、`freeze.json`：固定路径、选择、参数与输入指纹。
- `report.json`、`STOP.json`：FinShield首项失败、身份观察与输入未变化的核验。
- `captures/finshield/bash.version/`：原始stdout、stderr及逐项结果。

停止状态已保留。本轮没有修改产品代码、测试代码、测试脚本、既有配置、运行时或权限。
