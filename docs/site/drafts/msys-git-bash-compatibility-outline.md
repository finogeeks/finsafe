# GitBash与Windows沙箱兼容：文章大纲与实验计划

[中文正文草稿](msys-git-bash-compatibility.md)

2026-11-30状态：选定案例已完成普通进程、原生AC、MXC、FinShield四环境主矩阵，共264次调用。将四种Python通道展开后，共69个检查项、276个结果位。普通进程69/69通过，原生AC6/69通过；MXC本轮没有通过项，主要结果为超时，通道探针未返回四种通道结果；FinShield当前69/69项均已验证通过，Bash版本查询采用用户要求的最新单次复测结果，历史异常日志保留。没有修改产品代码或现有测试脚本。

详见[完整记录、报错与条件](../../../examples/msys-git-bash/EXPERIMENTS-2026-11-30-FOUR-ENVIRONMENTS.md)及[逐项CSV](../../../examples/msys-git-bash/RESULTS-2026-11-30-FOUR-ENVIRONMENTS.csv)。CodeBuddy已经使用用户授权的DSH模型密钥完成真实Bash工具任务；Hermes、AgentScope、DSH及OpenCode的所选组件入口也已全部尝试。Git版本控制流程按用户要求排除，WorkBuddy桌面版未测试。

原生AC、MXC与普通进程使用原版MSYS DLL；FinShield使用同版本Git包及已发布兼容DLL。MXC多项未取得目标执行结果或完整身份观察，正文应区分SDK启动、Agent入口和具体机制的失败阶段，不把所有超时写成函数本身报错。FinShield的Bash版本查询最新单次复测通过，已更新当前汇总；首轮并行采集异常作为历史记录保留，不列为当前兼容性失败。

早期遇错停止的各组保留在[首轮记录](../../../examples/msys-git-bash/EXPERIMENTS-2026-11-29.md)、[基线与原生AC](../../../examples/msys-git-bash/EXPERIMENTS-2026-11-29-NO-CODEBUDDY.md)、[MXC](../../../examples/msys-git-bash/EXPERIMENTS-2026-11-29-MXC.md)、[FinShield](../../../examples/msys-git-bash/EXPERIMENTS-2026-11-29-FINSHIELD.md)、[兼容运行时](../../../examples/msys-git-bash/EXPERIMENTS-2026-11-30-COMPAT-RUNTIME.md)及[兼容运行时续测](../../../examples/msys-git-bash/EXPERIMENTS-2026-11-30-COMPAT-CONTINUATION.md)。旧结果不拼接成当前轮次通过结论。

拟题：《WorkBuddy、Hermes都在用的GitBash，怎样在Windows沙箱中正常运行？》

## 1、Windows有cmd和PowerShell，Agent为什么还要用GitBash？

从WorkBuddy、Hermes默认使用GitBash执行Shell命令讲起，再介绍Windows上常见的Shell环境：cmd、PowerShell、GitBash及WSL中的Bash。

说明GitBash的实际价值：复用Bash脚本与Unix工具、减少跨平台工具适配、在Windows本机调用Git、Python和Node.js。Hermes官方明确说明其终端工具通过GitBash执行命令，以跨过POSIX与Windows之间的差异。

本轮允许使用CodeBuddy CLI作为WorkBuddy相关执行链的替代实验入口。CodeBuddy结果只归属于被测CodeBuddy版本，不能写成WorkBuddy桌面版已经通过。

## 2、GitBash背后的MSYS，为什么会遇到AC兼容问题？

承接[上一篇文章](../../zh-CN/blog/appcontainer-child-processes.md)，简短介绍AC权限边界与MSYS运行时承担的路径转换、共享状态、进程创建、信号及通信工作。

沿运行时源码解释初始化阶段的Windows对象目录，区分对象名称空间与磁盘目录。关联已记录的`NtCreateDirectoryObject(\BaseNamedObjects\msys-…): 0xC0000022`错误，不将它误写为普通文件路径错误。

## 3、从最简单的Bash命令开始，原生AC卡在哪里？

每个代表案例交代代码做什么、预期结果、实测输出、退出状态和失败阶段。

- 启动：查看版本、内建printf。
- 创建进程：外部命令、子Shell、命令替换。
- 组合执行：管道、输入输出重定向、后台任务及等待退出。
- 跨运行时：Python／Node.js调用Bash，Bash调用Python／Node.js。
- 使用条件：工作目录、空格及中文路径、环境变量、输出与预期非零退出。

## 4、微软MXC解决了这些问题吗？

使用相同脚本、运行时和预期条件比较MXC。概述同时交代通过与未通过项，再展开代表性错误。

结合公开问题介绍官方发行版和社区兼容方案，区分修改运行时、外置兼容层、替换Shell等不同路线。本轮首先测试官方MXC，不自行加入第三方兼容组件。

## 5、FinShield下，同样的GitBash工具链能否正常工作？

使用固定的公开FinShield发行文件、原有GitBash与测试脚本，展示调用代码、输出和对照结果，不展开内部兼容实现。

CodeBuddy CLI和Hermes为主案例，优先覆盖真实Shell工具调用；CodeBuddy不等同于WorkBuddy桌面验收。DSH与OpenCode仅在主案例完成且无问题时补充。

功能成功、AC身份观察和资源访问边界分别记录；不能用后端名称或Agent自报成功替代证据。

## 6、对照结果：默认工具链能运行，权限边界也要保留

汇总普通进程基线、原生AC、MXC和FinShield结果，完整呈现成功、失败、超时及未执行项。结合Safety的隐私、交互、系统和数据防护说明保留权限边界的意义。

正文只保留结果概述、代表代码与报错；完整矩阵、版本、配置、哈希、源码索引和日志摘录放在独立实验记录页。

## 本轮执行约束

1. 先准备脚本、依赖与成功条件，再保存文件SHA-256清单；正式测试开始后不再编辑脚本、产品代码或既有FinShield配置。
2. 固定GitBash／MSYS DLL、Python、Node.js、CodeBuddy、Hermes、MXC及FinShield版本与路径；不通过PATH混用发行文件。
3. 普通进程基线先运行；之后进入原生AC、MXC与FinShield对照。每项保存命令、原始输出、退出或超时状态、身份观察与配置指纹。
4. 按用户后续要求，独立编排逐项调用原有脚本，保留失败与超时并完成其余选定项；不修改代码和成功判据。准备条件变化另建实验组，旧结果不覆盖。
5. 原始证据仅保存在Git忽略的实验目录，不能将账号信息、服务令牌、个人配置或下载的运行时提交到仓库。

## 公开资料

- [Hermes Windows Shell执行说明](https://hermes-agent.nousresearch.com/docs/user-guide/windows-native#how-hermes-runs-shell-commands-on-windows)
- [Git for Windows](https://gitforwindows.org/)
- [MSYS运行时共享对象初始化源码](https://github.com/git-for-windows/msys2-runtime/blob/main/winsup/cygwin/mm/shared.cc)
- [MXC MSYS兼容问题及社区讨论](https://github.com/microsoft/mxc/issues/1061)
- [Safety评测](https://safety.finaios.ai/)
