# MSYS／GitBash对照实验记录：2026-11-29

本轮在普通进程基线的第一项CodeBuddy入口遇到登录阻塞，立即停止。没有进行原生AC、MXC或FinShield的正式案例，也没有运行Hermes案例。本轮不能用于判断任何沙箱是否兼容GitBash。

## 冻结条件

先完成脚本与依赖准备，再冻结4129个输入文件的SHA-256。正式运行前后核验通过，报告中的`scripts_unchanged`为`true`。停止后未修改脚本、产品代码、运行时或配置，没有重试或自动登录。

|项目|固定版本或范围|
|---|---|
|系统|Windows 11 23H2，22631|
|CodeBuddy CLI|`@tencent-ai/codebuddy-code` 2.187.0|
|Hermes|公开源码标签v0.23.5的原始Shell执行实现；组件测试，不调用模型|
|Git for Windows|2.51.0.windows.1|
|MXC|官方`@microsoft/mxc-sdk` 1.0.1；无第三方兼容补丁|
|FinShield|公开0.11.72，复用既有有效配置与授权|
|Python探针|CPython 3.14.7|
|Node.js|24.22.1|

CodeBuddy仅作为用户指定的可脚本化替代入口，其结果不能归属于WorkBuddy桌面版。

## 首个问题：CodeBuddy尚未执行Bash

正式运行时间：北京时间2026-11-29 23:32。普通进程直接启动固定版本的CodeBuddy CLI，通过`-p`要求调用Bash工具执行合成实验脚本，并要求生成独立结果文件和工作目录记录。没有进入沙箱。

CLI返回以下错误：

```text
Authentication required. Please use /login command to sign in to your account
```

结构化结果中的关键字段为：

```json
{
  "type": "result",
  "subtype": "error_during_execution",
  "is_error": true,
  "errors": [
    "Authentication required. Please use /login command to sign in to your account"
  ]
}
```

外层进程退出码为0，stderr为空，但没有Bash工具调用，没有观察到目标Bash进程，也没有生成`agent-result.txt`或`agent-cwd.txt`。运行器因此判为失败，而非根据退出码计为通过。该案例耗时约3.16秒，未超时。

启动事件的工具列表出现`PowerShell`，没有`Bash`。这只是本次CLI的启动观测；由于认证已阻塞，尚未验证其Shell工具选择和GitBash调用路径，不将它写成WorkBuddy或Hermes的行为结论。

## 完整执行状态

“登录阻塞”表示案例已启动，但未进入目标Shell调用；“未执行”不计入通过或不兼容。

|案例|普通进程|原生AC|MXC|FinShield|
|---|---|---|---|---|
|CodeBuddy实际CLI／Bash工具入口|登录阻塞|未执行|未执行|未执行|
|Hermes真实Shell执行实现|未执行|未执行|未执行|未执行|
|Bash版本／启动|未执行|未执行|未执行|未执行|
|内建printf|未执行|未执行|未执行|未执行|
|外部命令|未执行|未执行|未执行|未执行|
|子Shell|未执行|未执行|未执行|未执行|
|命令替换|未执行|未执行|未执行|未执行|
|管道|未执行|未执行|未执行|未执行|
|重定向／EOF／stderr|未执行|未执行|未执行|未执行|
|后台任务与wait|未执行|未执行|未执行|未执行|
|嵌套Bash|未执行|未执行|未执行|未执行|
|环境变量传递|未执行|未执行|未执行|未执行|
|预期非零退出|未执行|未执行|未执行|未执行|
|条件执行|未执行|未执行|未执行|未执行|
|空格与中文路径|未执行|未执行|未执行|未执行|
|工作目录|未执行|未执行|未执行|未执行|
|Bash调用Python|未执行|未执行|未执行|未执行|
|Bash调用Node.js|未执行|未执行|未执行|未执行|
|Python调用Bash|未执行|未执行|未执行|未执行|
|Node.js调用Bash|未执行|未执行|未执行|未执行|
|本地Git初始化／提交／克隆／fetch|未执行|未执行|未执行|未执行|

## 本地证据

原始证据保留在忽略目录`results/lab-20261129/`中，不直接公开CLI会话信息：

- `freeze.json`：输入指纹。
- `campaign.json`：固定路径、版本、启动参数与测试顺序。
- `report.json`：逐项结果与输入未变化的核验结果。
- `STOP.json`：首个停止位置与失败条件。
- `captures/ordinary/agent.codebuddy-shell/`：原始stdout、stderr及该项结果。

停止状态保留。恢复测试前需先处理CodeBuddy认证，并核实该固定版本提供的Shell工具；本轮没有进行这些操作。
