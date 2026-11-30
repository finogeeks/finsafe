# CodeBuddy真实Bash工具调用：普通进程与FinShield均通过

2026-11-30，使用固定CodeBuddy CLI 2.187.0、原有`agent.codebuddy-shell`案例和兼容MSYS运行时，普通进程与FinShield两组均完成一次真实Bash工具调用，独立结果文件、工作目录、退出状态及目标进程身份验证通过。没有修改产品代码、测试运行器、案例或探针脚本。

## 认证与实验配置

此前CodeBuddy因缺少认证尚未执行目标任务。本次先尝试官方交互登录；用户随后明确授权使用DSH已有模型密钥。最终成功组采用该DeepSeek API密钥直接认证模型服务，不将浏览器操作写成已经验证成功的CodeBuddy账号登录。

使用现有DSH凭据中的`DEEPSEEK_API_KEY`，只读请求DeepSeek官方模型列表成功。随后固定模型ID为`deepseek-flash`。密钥仅在实验进程环境中使用，没有写入新配置、实验日志或本记录。该服务模型ID固定，服务端模型修订版本未固定。

首个模型接入准备组将地址设为`https://api.deepseek.com/anthropic`，但该固定CodeBuddy版本实际请求`/chat/completions`，组合出的地址返回HTTP 404，尚未发生模型Bash工具调用。该组独立保留，不计作GitBash兼容性失败。核对官方示例和实际请求路由后，新建独立配置组，使用`https://api.deepseek.com`；没有修改旧组配置或代码。

本机用户CodeBuddy配置显式选择PowerShell。成功组通过官方支持的`CODEBUDDY_CONFIG_DIR`指向独立实验配置目录，选择GitBash，不改用户原有Shell偏好。配置中只存非秘密值：

```text
CODEBUDDY_BASE_URL=https://api.deepseek.com
CODEBUDDY_MODEL=deepseek-flash
CODEBUDDY_CODE_SHELL=bash
CODEBUDDY_CODE_GIT_BASH_PATH=<独立Git副本>/usr/bin/bash.exe
CODEBUDDY_DISABLE_SHELL_SNAPSHOT=1
DISABLE_AUTOUPDATER=1
```

成功组的命令仍由原`run.py`的`command_for`和`execute`生成、执行与验证。原CLI参数限制工具为Bash，关闭额外MCP和会话持久化；模型收到的原提示要求只执行一次固定实验脚本，禁止改文件、读其他资料、安装软件、重试或修复。新增内容只有独立配置和结果记录。

## 版本与运行时

|项目|固定条件|
|---|---|
|CodeBuddy CLI|`@tencent-ai/codebuddy-code`2.187.0|
|模型服务|DeepSeek官方API，`deepseek-flash`|
|模型认证|用户授权复用既有DSH密钥；密钥不记录|
|Git包|Hermes管理的Git 2.56.1+1的独立副本|
|MSYS运行时|上游固定提交903a845构建的已发布兼容DLL|
|MSYS DLL SHA-256|`0ccbad23f894636d1644704396e943b8e3fa95c40680007fb4ef28a514b18b49`|
|FinShield|公开0.11.72，既有有效配置与授权|
|Python工具|固定CPython 3.14.7|
|Node.js|24.22.1|

副本来源及准备见[兼容运行时记录](EXPERIMENTS-2026-11-30-COMPAT-RUNTIME.md)。本轮没有修改真实Hermes安装、系统Git、Node权限或FinShield配置。

## 执行代码与真实工具结果

两组都由模型发起且只发起一次`Bash`调用，其`command`与原提示指定命令一致。下面仅将机器上的实验根路径替换为`D:/lab`：

```text
bash --noprofile --norc D:/lab/msys-git-bash/agent-shell.sh
```

原脚本执行管道与重定向、读取文件内容检查管道结果、从Bash启动Python、记录工作目录、写入成功标记，再读回结果。结构化工具结果的实际文本均为：

```text
Stdout: AGENT-PIPELINE-OK
PYTHON_FROM_AGENT_OK
MSYS_AGENT_OK

Stderr: (empty)
Exit Code: 0
Signal: (none)
```

两组的`agent-result.txt`内容均为：

```text
AGENT-PIPELINE-OK
PYTHON_FROM_AGENT_OK
MSYS_AGENT_OK
```

`agent-cwd.txt`与各自实验工作目录一致。结构化工具结果均为`is_error=false`，CLI最终结果均为`subtype=success`、`is_error=false`。没有只凭模型自然语言回复计为通过。

## 对照结果

|验证项|普通进程|FinShield|
|---|---|---|
|真实Bash工具调用|1次|1次|
|固定命令与探针|一致|一致|
|工具退出码／CLI退出码|0／0|0／0|
|管道、文件与Python输出|符合预期|符合预期|
|独立结果文件|符合预期|符合预期|
|工作目录|符合预期|符合预期|
|固定Git副本的Bash映像路径|取得|取得|
|已取得完整路径的Bash身份|非AC|AC|
|案例耗时|约12.61秒|约10.16秒|
|结果|通过|通过|

FinShield组观察到的Bash包SID为既有测试身份，报告对固定映像路径的身份条件核验通过。本轮的两个案例均未超时，输出流正常关闭。

验证范围为固定CLI、模型配置及合成脚本中的执行路径，不代表WorkBuddy桌面版经过测试，也不外推到所有CodeBuddy功能、终端交互或任意Agent任务。CodeBuddy结果与Hermes真实Shell执行组件的结果分别记录。

## 文件冻结、密钥与本地证据

成功组执行前核对先前冻结输入一致，新增模型和Shell配置在执行前冻结；两项结束后的`scripts_unchanged`均为`true`。复核结构化输出确认两组都只有一次Bash工具调用，没有其他工具调用。

对成功组本地文件进行现有密钥值检查，没有发现该密钥的明文值。原始CLI输出包含模型推理及会话元数据，仍保留在忽略目录，不直接公开。

成功组：`results/lab-20261129/workspace/codebuddy-dsh-openai-20261130/`。

- `campaign.json`、`freeze.json`：固定版本、启动参数、非秘密环境变量与输入指纹。
- `codebuddy-config/settings.json`：独立实验Shell及模型设置，不含密钥。
- `report.json`：普通进程与FinShield均通过。
- `captures/<backend>/agent.codebuddy-shell/`：原始stdout、stderr、工具调用与身份观察。
- `workspace/<backend>/agent.codebuddy-shell/`：独立结果文件和工作目录文件。

此前HTTP 404接入准备组单独保留在`results/lab-20261129/workspace/codebuddy-dsh-model-20261130/`。交互登录尝试工作区为`results/codebuddy-login-20261130/`。没有覆盖之前的未认证结果或将多个准备阶段拼成一次成功运行。

## 配置来源

- [CodeBuddy环境变量及DeepSeek接入示例](https://www.codebuddy.ai/docs/cli/env-vars)
- [CodeBuddy模型配置说明](https://www.codebuddy.ai/docs/cli/models)
- [CodeBuddy工具参考](https://www.codebuddy.ai/docs/cli/tools-reference)
