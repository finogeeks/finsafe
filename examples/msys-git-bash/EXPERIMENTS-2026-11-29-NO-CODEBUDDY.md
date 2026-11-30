# MSYS／GitBash对照实验续测：跳过CodeBuddy

用户指定跳过CodeBuddy后，继续运行Hermes与基础案例。普通进程基线20项全部通过；原生AC的首项`bash --version`失败，立即停止。MXC、FinShield及原生AC的后续案例均未执行，不计通过或失败。

本轮沿用[首轮记录](EXPERIMENTS-2026-11-29.md)固定的版本、运行时、授权及测试脚本。CodeBuddy认证问题未处理，也未重试CodeBuddy。

## 执行与冻结方式

执行前核对首轮4129项输入指纹，全部一致。通过临时Python调用复用既有`run.py`的`execute`函数，只选择目录中除CodeBuddy外的20项案例；没有修改运行器、案例目录或任何测试脚本。

新一轮使用既有实验工作区下的独立目录，保存选择清单、新一轮配置、指纹、报告与停止标记。上一轮配置、报告和停止标记全部保留。没有重新授权，也没有修改既有FinShield配置。每项执行前后核对新一轮输入指纹，最终`scripts_unchanged`为`true`。

测试顺序为普通进程、原生AC、MXC、FinShield。普通进程先测Hermes；每个沙箱后端先测最小的`bash --version`。任意一项失败即终止整个运行，不自动切换后端继续。

## 普通进程：20／20通过

Hermes调用固定发行源码中的真实`LocalEnvironment._run_bash`，执行合成脚本，依次完成管道与文件重定向、调用Python、记录工作目录并输出成功标记。实际输出为：

```text
AGENT-PIPELINE-OK
PYTHON_FROM_AGENT_OK
MSYS_AGENT_OK
```

退出码为0，独立结果文件与工作目录记录均符合预期，也观察到了固定Git安装目录中的Bash进程。Hermes入口耗时约14.44秒。本项是实际Shell执行组件验证，没有模型调用，不代表完整Agent任务或WorkBuddy桌面版测试。

其余19项基础案例全部符合各自的输出、文件、目录与退出码条件。其中预期非零退出案例返回7，按预期计为通过；本地Git流程只操作合成仓库，不连接外部远程服务。

## 原生AC：最小Bash启动失败

目标命令为：

```text
"C:/Program Files/Git/usr/bin/bash.exe" --version
```

实际stderr为：

```text
      0 [main] bash (41108) C:\Program Files\Git\usr\bin\bash.exe: *** fatal error - NtCreateDirectoryObject(\BaseNamedObjects\msys-2.0S5-1888ae32e00d56aa): 0xC0000022
```

没有输出预期的`GNU bash`版本信息。启动器记录的退出码为4294967295（`0xFFFFFFFF`），耗时约0.75秒，没有超时。进程观察确认了：

```json
{
  "image_path": "C:\\Program Files\\Git\\usr\\bin\\bash.exe",
  "appcontainer": true
}
```

错误定位在MSYS初始化阶段：创建`\BaseNamedObjects`下的命名对象目录被拒绝，尚未执行任何业务Shell命令。该对象目录属于Windows对象管理器名称空间，并非磁盘上的普通文件夹。本轮只确认这一启动错误，没有修改对象权限或尝试兼容修复。

## 完整结果

|案例|普通进程|原生AC|MXC|FinShield|
|---|---|---|---|---|
|CodeBuddy实际CLI入口|按用户要求跳过|跳过|跳过|跳过|
|Hermes真实Shell执行实现|通过|未执行|未执行|未执行|
|Bash版本／启动|通过|失败：MSYS命名对象初始化被拒绝|未执行|未执行|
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

本轮目录为`results/lab-20261129/workspace/continuation-no-codebuddy-20261129/`，由Git忽略：

- `campaign.json`：版本、选中与跳过案例、启动参数及选择原因。
- `freeze.json`：本轮输入SHA-256。
- `report.json`：20项普通进程通过、1项原生AC失败及身份观察。
- `STOP.json`：原生AC的`bash.version`失败与输入未变化的核验结果。
- `captures/ordinary/agent.hermes-shell/`：Hermes原始输出与结果。
- `captures/native-ac/bash.version/`：原生AC原始错误与结果。

本轮没有修改产品代码、运行器、测试脚本、运行时、全局配置或权限，也没有失败后重跑。完整三方对照尚未完成。
