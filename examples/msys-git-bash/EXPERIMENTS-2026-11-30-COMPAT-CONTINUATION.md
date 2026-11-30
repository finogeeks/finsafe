# 兼容MSYS运行时续测：FinShield的Bash与Hermes入口通过

用户在普通进程Python调用Bash的证据缺口记录后要求继续。本轮没有重试该项，先完成剩余的Node.js调用Bash与本地Git流程，再进入FinShield。沿用同一Git副本、兼容DLL与原测试脚本。

普通进程剩余两项均通过；FinShield18项通过，第19项Node.js调用Bash的输出与退出码正常，但没有采到完整Bash映像路径，验证证据不足，按约定停止。FinShield下的本地Git流程未执行。

## 条件保持一致

开始前核对上一轮完整冻结输入，全部一致；为本轮新建独立的结果目录、选择清单和输入指纹。代码、运行器、案例、探针、运行时副本、既有FinShield配置及权限保持不变。结束时`scripts_unchanged`为`true`。

固定条件：公开FinShield 0.11.72；Hermes管理的Git 2.56.1+1包的独立副本；MSYS兼容DLL的SHA-256为`0ccbad23f894636d1644704396e943b8e3fa95c40680007fb4ef28a514b18b49`；Hermes仍调用发行源码中的真实`LocalEnvironment._run_bash`，不调用模型。来源与首次准备见[兼容运行时实验记录](EXPERIMENTS-2026-11-30-COMPAT-RUNTIME.md)。

## FinShield：Bash启动、Hermes与18项执行路径通过

原版系统Git在旧组的`bash --version`阶段就报MSYS命名对象创建错误。本组固定的兼容运行时在FinShield下正常返回：

```text
GNU bash, version 5.3.15(2)-release (x86_64-pc-cygwin)
```

Hermes真实Shell入口也取得预期输出、独立文件和工作目录记录，退出码0，耗时约3.31秒：

```text
AGENT-PIPELINE-OK
PYTHON_FROM_AGENT_OK
MSYS_AGENT_OK
```

观察到的Bash映像路径与固定副本一致，`appcontainer`为`true`，包SID为：

```text
S-1-15-2-1291590494-4267413818-2205834959-890725965-40883075-3127308094-3401968582
```

其余通过案例包括外部命令、子Shell、命令替换、管道、重定向、后台任务、嵌套Bash、环境变量、预期非零退出、条件执行、中文路径、工作目录、Bash调用Python／Node.js及Python调用Bash。18项均满足各自预期，并取得固定Bash映像路径与AC身份观察。不能将这些组件结果写成完整模型任务或WorkBuddy桌面版验收。

## 停止位置：Node.js调用Bash，功能输出正常但路径证据不足

使用原`interop.mjs`由Node.js启动固定Bash。stdout为：

```text
INTEROP_OK
```

退出码0，未超时，耗时约0.203秒，输出流已关闭。FinShield日志记录`fallback_used=false`及完成退出0；未出现MSYS初始化错误。

进程采样取得：

```json
{
  "image_name": "bash.exe",
  "appcontainer": true,
  "appcontainer_sid": "S-1-15-2-1291590494-4267413818-2205834959-890725965-40883075-3127308094-3401968582",
  "image_path": null
}
```

运行器要求核对完整映像路径，因此判定条件未满足：

```text
fixed Git Bash executable not observed
```

保留原始`status: fail`，同时明确分类为映像路径证据不足，而不是输出、退出状态或AC身份失败。短生命周期与采样时序可能有关，未追加排查、延时、重试或修改采样代码。

## 兼容运行时组累计状态

下表合并本轮与上一轮的独立记录，不将证据不足或未执行项计为通过。

|案例|普通进程|FinShield|
|---|---|---|
|CodeBuddy实际CLI入口|按用户要求跳过|跳过|
|Hermes真实Shell执行实现|通过|通过|
|Bash版本／启动|通过|通过|
|内建printf|通过|通过|
|外部命令|通过|通过|
|子Shell|通过|通过|
|命令替换|通过|通过|
|管道|通过|通过|
|重定向／EOF／stderr|通过|通过|
|后台任务与wait|通过|通过|
|嵌套Bash|通过|通过|
|环境变量传递|通过|通过|
|预期非零退出|通过（退出7）|通过（退出7）|
|条件执行|通过|通过|
|空格与中文路径|通过|通过|
|工作目录|通过|通过|
|Bash调用Python|通过|通过|
|Bash调用Node.js|通过|通过|
|Python调用Bash|输出及退出码正常；映像路径证据不足|通过|
|Node.js调用Bash|通过|输出及退出码正常、采到AC身份；映像路径证据不足|
|本地Git初始化／提交／克隆／fetch|通过|未执行|

普通进程累计19项通过、1项证据不足；FinShield18项通过、1项证据不足、1项未执行。此前系统Git 2.51原版组的原生AC、MXC和FinShield结果继续单列；两组Git版本不同，不作只替换DLL的单变量结论。

## 本地证据

本轮目录：`results/lab-20261129/workspace/compat-cont-20261130/`。

- `campaign.json`：按后端选择案例，记录跳过已停止项目与继续原因。
- `freeze.json`：完整输入指纹。
- `report.json`：普通进程2项通过，FinShield18项通过及1项证据不足。
- `STOP.json`：FinShield的`node.bash`停止原因。
- `captures/finshield/agent.hermes-shell/`：Hermes输出、文件验证与AC身份记录。
- `captures/finshield/node.bash/`：原始输出、映像路径缺失与停止结果。

Git副本继续使用上一轮的`compat-msys-20261130/tools/Git/`，没有重复复制或替换DLL。系统Git、真实Hermes安装、产品代码、测试脚本、既有配置与权限均保持原样。
