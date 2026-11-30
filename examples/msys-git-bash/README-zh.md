# MSYS／GitBash沙箱对照实验

[中文正文](../../docs/zh-CN/blog/msys-git-bash-compatibility.md) · [English article](../../docs/en/blog/msys-git-bash-compatibility.md) · [文章大纲](../../docs/site/drafts/msys-git-bash-compatibility-outline.md) · [四环境完整记录](EXPERIMENTS-2026-11-30-FOUR-ENVIRONMENTS.md) · [逐项CSV](RESULTS-2026-11-30-FOUR-ENVIRONMENTS.csv)

当前结果：普通进程69/69、原生AC6/69、MXC0/69；FinShield69/69项均已验证通过，Bash版本项采用最新单次复测。完整汇总和CSV已同步，原始历史日志保留。

比较普通进程、原生AppContainer、微软MXC和FinShield中的同一组GitBash调用。主Agent入口为CodeBuddy CLI和Hermes。CodeBuddy用于替代WorkBuddy相关工具链的实验入口，不代表WorkBuddy桌面版已通过。

先准备所有脚本、固定依赖与成功条件，再保存SHA-256清单。正式运行期间不得修改脚本、运行时、启动配置或既有FinShield配置。失败、超时和证据不足都保留原始结果；改变准备条件时必须另建独立实验组，不覆盖旧组。

所有实验文件、下载内容与原始日志保存在本目录忽略的`results/`中。原始日志可能包含本地路径和CLI会话信息，不应直接公开。实验只操作声明的合成目录和仓库，不读取真实SSH密钥或业务文件。

案例目录有21项。按用户后续要求，排除`git.local-workflow`，保留20项MSYS与Agent Shell案例；另补测原有九个Agent组件入口、30项Python／Node.js机制案例、六项诊断及一次包含四种通道的Python诊断。每个环境共66次调用、69条结果，四个环境共264次调用、276条结果。CodeBuddy、Hermes、AgentScope、DSH及OpenCode的验证范围分别记录；不包含WorkBuddy桌面版验收。

CodeBuddy通过正式CLI的`-p`调用，限制为Bash工具和三轮执行，可能按用户已有账号配置调用模型。Hermes调用固定公开发行版本的真实`LocalEnvironment._run_bash`实现，不调用模型。这两种验证范围分别记录，不相互替代，也不自动登录或改动账号配置。

```powershell
python examples/msys-git-bash/run.py freeze --config examples/msys-git-bash/results/lab-20261129/campaign.json
python examples/msys-git-bash/run.py run --config examples/msys-git-bash/results/lab-20261129/campaign.json
```

`freeze`只保存输入指纹，不执行案例。上述原有`run`命令仍按最初约定在首个问题处停止；没有为后续测评修改它。2026-11-30完整测评按用户新要求，由独立编排逐项调用原有`execute`及其他脚本的CLI，保留失败并继续后续案例；各组与各阶段均核对冻结指纹。已有结果目录不覆盖重跑。

## 成功条件

- 命令退出码与预期一致，要求的stdout／stderr标记存在，文件内容正确。
- 原生AC、MXC和FinShield的实际目标进程必须观察到AC身份；无法查询身份时不计通过。
- CodeBuddy必须出现真实Bash工具调用、成功工具结果和独立可核对的结果文件，不能只凭模型回复算通过。
- Hermes必须调用发行版本的真实Shell执行实现，取得子进程输出并正常退出；与完整模型任务分开记录。
- CodeBuddy只允许对合成实验脚本使用Bash工具，限制轮次和总时长，禁止自动更新及额外MCP服务。
- 超时、启动失败、功能失败及身份观察不足分别保留；不把尚未进入目标机制的失败写成该机制已实测报错。Git包版本一致，原版与兼容MSYS DLL的差异单独披露。
