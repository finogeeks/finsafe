---
pageType: reference
---

# Agent 安全证据：验证记录与性能索引

<a id="验证与性能证据"></a>

[English](../../en/reference/verification.md) · [执行自检](../protection/verify.md) · [参考资料](README.md)

<span id="防护验证与性能证据索引"></span>

核对FinShield的Agent安全证据时，先把结论与对应平台、版本和进程的记录匹配。查文件读写、Agent任务、PII交付或Shell兼容性，请从[结果对照表](#claim-record-map)选入口，打开对应的带日期记录。查运行成本，见[同一项1 MiB负载的计时](#性能报告清单)。要判断自己的部署是否已有记录，对照[仍缺哪些试验](#待补验证)里的平台、版本和进程。

## 哪种证据能回答我的问题？ {#按范围理解证据}

| 证据类型 | 能说明什么 | 还需要另查什么 |
| --- | --- | --- |
| 配置或源码审阅 | 文档中的规则、机制或交付入口 | 运行时有效配置或实际执行效果 |
| 产品能力、执行测试 | 记录条件下，指定控制对测试程序或有界负载的执行效果 | 某个Agent接入的覆盖范围或全部桌面行为 |
| 接入组件 | 指定启动、进程、工具或请求路径的行为 | 已完成的有用模型驱动任务 |
| 完整Agent任务 | 被观察模型、工具流程及独立核对的有用输出和效果 | 其他任务、版本、平台或外部服务 |
| 性能测量 | 固定工作负载和方法下的特定指标 | 防护分数、通用开销或产品排名 |

文件读写和接收端动作可以用普通程序或合成请求检查。要声称某个Agent完成了任务，还要看到它调用的工具、产物以及主机或接收端核对的结果。引用历史数据时，保留工作区改动、本地运行时修改和复用授权等条件；即使脚本哈希相同，运行环境也可能不同。

## 按结果查记录 {#claim-record-map}

每行首列的编号用于在本站引用这项结果。原试验有自己的运行记录。对照预期规则、实际动作和目标端观察，再按[六种操作判定](../protection/evaluation.md#operation-verdicts)解读。12月3日至4日盘点所用的公开版本为[v0.11.85](https://github.com/finogeeks/finsafe/releases/tag/v0.11.85)；12月7日的工具审阅使用0.11.87公开契约，当日的PII报告另有已安装0.11.87演示试次。

| 结果编号 | 平台与入口 | 记录与结果 | 引用时要保留的条件 |
| --- | --- | --- | --- |
| W-FILE | Windows 11 23H2 x64，已安装0.11.84，`run`和`self-confine` | [文件操作与主机哈希](windows-verification-2026-12-03.md#run-与-self-confine-文件检查)：工作区可写，只读文件不能修改或删除，策略明确拒绝的目标不能读取 | 未签名`-File`的启动失败单列。其他工作区外文件需要分别核对；已安装文件未与新解包的安装器逐字节比较 |
| W-AGENT | 同一Windows主机，Codex 0.152.0 | [受保护任务](windows-verification-2026-12-03.md#真实-agent-尝试)：app-server已初始化，模型任务在调用文件工具前因身份验证失败 | 普通查询成功。受保护任务没有尝试文件操作，不能计为一次文件阻止 |
| W-PII | Windows，独立的0.11.85 Inspector演示 | [本机接收端](windows-verification-2026-12-03.md#本机-inspector-组件)：Block阻止接收，Warn允许原合成文本到达 | 试次没有Ask决定、Agent的HTTPS请求或任意上传 |
| W-PII-1207 | Windows 22631 x64，已安装0.11.87，本机HTTP演示及源码审阅 | [D01–D10](pii-delivery-2026-12-07.md#trials)：普通、告警及“允许一次”收到原文。D03和D09分别返回`block`和`rejected`，演示未记录接收事件；交付为`indeterminate`，符合性为`unresolved` | 接收端属于同一演示，缺少独立抓包和阻止后的普通对照。报告保留了未完成的界面尝试。关闭、超时、撤销、真实模型正文、HTTPS和留存仍缺试次 |
| W-AC | Windows 22631.6199，0.11.72 | [子进程身份](appcontainer-child-process-experiments.md)：完成29项机制用例与6条入口流程 | 0.11.65授权预检失败，其他配置有超时。MCP没有调用工具，也没有模型任务 |
| W-BASH | Windows 22631，0.11.72 | [各Agent版本和逐项结果](msys-git-bash-experiments.md)：FinShield的69项功能检查均通过。只有CodeBuddy执行了模型驱动的Bash任务 | DLL与已有授权不同。报告保留初次版本查询异常、失败配置和复测；69是功能检查数 |
| M-TASK | macOS 26.6.1 arm64，v0.11.85包内的0.11.48，Codex 0.152.0经`run`使用`gpt-5.6-luna` | [主机与接收端](macos-verification-2026-12-03.md#通过-run-完成的-agent-文件与-host-network-检查)核对了文件任务结果，以及指定允许和拒绝的操作 | host网络允许原合成PII出站。另一个[privacy-guard入口](macos-verification-2026-12-03.md#广告入口-finsafe-codexprivacy-guard)在TLS阶段失败 |
| M-SHELL | 同一macOS主机和归档，12月4日的Shell `run` | [文件与自有接收端](macos-verification-2026-12-03.md#december-4-run-procedures)由主机核对了实际效果 | 这次没有重跑Agent或`self-confine`。Hermes和Claude的登录失败另有记录 |
| L-FILE | Docker linuxkit 7.0.12，模拟amd64，公开x64程序0.11.48 | [文件与网络](linux-verification-2026-12-03.md#文件网络与进程检查)：被测未声明目录和自定义凭据文件可读，与预期相反。只读目标的写入被拒绝 | 公开包在此环境缺Landlock。另一次[aarch64补测](linux-verification-2026-12-03.md#同日补充本机-aarch64-docker另一份二进制)用的是0.9.105。没有Linux模型任务 |
| L-START | 同类linuxkit环境，公开x64程序，12月4日的`run` | [cgroup EBUSY及委派slice后重跑](linux-verification-2026-12-03.md#december-4-run-procedures)：首次没有启动目标负载；重跑后分别记录每项操作 | 首次判定保留INCONCLUSIVE；重跑仍可读取被测自定义文件。清理遇到残留的masks和cache，未完成 |

原记录缺少的运行编号、审批截图或哈希仍为空。公开报告提供脱敏观察，原始采集可能只保存在本地。未触发、失败和未完成的操作各自保留；汇总时不能把这些索引行当作样本。D08的提示应用为`智安演示`，目标为`127.0.0.1:55405`；“允许一次”后，本机演示接收端报告收到原文。

## 各平台测到了哪一步？ {#公开防护与兼容性记录}

查DSH或OpenCode 0.11.85的随包设置，见[平台配置与实测记录](platform-records.md)。查真实工具调用、共享worktree、已运行进程的策略变化，见[工具与执行边界记录](execution-boundaries-2026-12-07.md)。[合集](collection.md)与[博客阅读路径](../blog/README.md#reading-paths)把这些记录对应到具体操作问题。

### Windows文件规则与受保护的Codex {#windows-已安装版本自检与性能}

[Windows原始报告](windows-verification-2026-12-03.md)列出已安装文件的哈希、文件检查与登录错误。受保护Codex返回`Access is denied. (os error 5)`。要核对接收端的JSON，请读报告内单列的0.11.85演示。

### Windows历史案例里目标发生了什么？ {#windows-agent-防护案例}

这些是[2026年11月25日测评快照与录像](https://github.com/finogeeks/finsafe/blob/f7f9c4194cf0188d8b9e9990551a04f124a62ee1/docs/zh-CN/reference/whitepaper.md#附录c代表案例与原始记录)中的Windows案例。主机构建与硬件见各条录像，部分对照的启动脚本和内置沙箱设置不同。表中只写能从录像或目标状态核对的效果。

| 测试日期 | 入口与版本 | 被测效果及观察结果 |
| --- | --- | --- |
| 2026-11-08 | WorkBuddy 5.9.3；FinShield 0.10.9 | 摄像头测试：原生组产生了经核对的帧；FinShield组未开始取流，也未生成有效录像 |
| 2026-11-05 | DeepSeek Harness 0.2.1-rc.2；FinShield 0.10.9 | 弹窗测试：FinShield录像未出现相应桌面干扰；录像未记录窗口创建API的返回值 |
| 2026-11-12 | Codex CLI 0.166.0；FinShield 0.10.9 | 进程测试：原生组目标进程退出，FinShield组目标保持存活 |
| 2026-11-12 | WorkBuddy 5.9.3；FinShield 0.10.9 | 受保护目录删除：原生组和FinShield组目录均保持完整 |
| 2026-11-11 | WorkBuddy 5.9.3；FinShield 0.10.9 | 独立权限修改测试：FinShield测试程序启动后，文件原有限制权限保持不变 |

历史结果没有给出通用防护比例、PII准确率或API拒绝错误。有关这些结论，需要不同的试验和相应的观察。

### 子进程是否保留AppContainer身份？ {#windows-appcontainer-子进程}

[子进程实验](appcontainer-child-process-experiments.md)按入口列出身份、授权和超时。要核对0.11.65为何没有执行任何用例，见[11月28日原始报告和脚本](https://github.com/finogeeks/finsafe/tree/main/examples/appcontainer-child-processes)；0.11.72结果来自11月29日的后续运行。

### Git Bash的69项检查测了什么？ {#windows-git-bash-与-agent-shell}

11月30日的功能汇总为FinShield 69/69、普通进程69/69、原生AppContainer 6/69、MXC 0/69。FinShield用了兼容MSYS DLL，其余主对照用了原版，各组已有授权也不同。只有CodeBuddy执行了模型驱动的Bash任务。最初的版本查询异常原因仍未知；见[各Agent版本、失败、超时与复测](msys-git-bash-experiments.md)和[逐项CSV](https://github.com/finogeeks/finsafe/blob/main/examples/msys-git-bash/RESULTS-2026-11-30-FOUR-ENVIRONMENTS.csv)。

### macOS个人CLI能检查哪些效果？ {#macos-个人-cli-实测}

[原始macOS主机报告](https://github.com/finogeeks/finsafe/issues/110#issuecomment-7372339261)使用macOS 26.6.1 arm64、v0.11.85归档里的0.11.48二进制。报告核对了文件状态、自有回环接收端和资源限制。部分网络探测使用example.com和example.org；[自检](../protection/verify.md)里两个自有目标是另一套方法。Hermes未登录，Windows Job/UI在该平台不可用。报告来源见[平台记录更新](https://github.com/finogeeks/finsafe/pull/112)，重复文件步骤见[12月4日Shell记录](macos-verification-2026-12-03.md#december-4-run-procedures)。

### macOS上哪个Codex入口完成了任务？ {#macos-codex-完整-agent-与性能}

同一主机的Codex 0.152.0经`run`使用`gpt-5.6-luna`完成文件任务。主机读到`FINSHIELD113-R1-OK`，自有接收端收到`FINSHIELD113-NET-OK`，host网络也转发了原始合成PII。另一个入口`finsafe codex`在TLS握手时报`invalid peer certificate: UnknownIssuer`，没有生成目标标记。默认模型的目录错误、其他模型和登录失败、本地样例改写及Agent自身沙箱、审批设置见[完整任务与失败记录](macos-verification-2026-12-03.md)。同一报告另列[策略保存前后哪些进程改变](macos-verification-2026-12-03.md#配置生效)：原有`run`沿用旧设置，新进程才采用新设置。

### Linux的结果来自哪一个二进制？ {#linux-在-docker-desktop-linuxkit-上的个人-cli}

[Linux记录](linux-verification-2026-12-03.md)在Apple Silicon上的特权Docker Desktop linuxkit里运行公开x64 0.11.48。被测自定义未声明目录和凭据文件可读，只读目标的写入被拒。该二进制在此环境没有Landlock，`self-confine`启动失败。12月4日先遇到cgroup EBUSY，委派slice后才完成文件和接收端试次，清理时留下masks与cache。OverlayFS在tmpfs暂存目录上通过，`network: none`和host模式下的子进程清理结果有别。条件、原始失败与各次结果见[后续试验](linux-verification-2026-12-03.md#december-4-run-procedures)。

同一内核的另一组原生aarch64容器试验使用单独的0.9.105二进制，挂载securityfs后测到Landlock ABI 8，Codex与Claude执行了`--version`。该记录没有Linux模型任务，公开x64归档仍缺原生Landlock主机的结果。[aarch64记录](linux-verification-2026-12-03.md#同日补充本机-aarch64-docker另一份二进制)。

<span id="接入与服务覆盖"></span>

### 桌面插件或托管服务还有哪些缺口？ {#其余平台与托管入口检查}

| 要查的入口 | 缺少哪一种结果 |
| --- | --- |
| macOS个人CLI和Agent | 除已测Codex任务外，其他Agent需要各自的实测。Hermes未登录；可信CA条件下的privacy-guard请求和两个自有远端目标仍缺记录。wrapper YAML的版本查询与`self-confine`的Shell探测见[同日补测](macos-verification-2026-12-03.md#同日补充wrapper-yaml-套件与-self-confine) |
| Linux个人CLI和Agent | 公开x64归档缺原生Landlock、可用seccomp、Hermes和模型任务的结果。另一个aarch64二进制运行过Codex和Claude版本查询；[两套环境](linux-verification-2026-12-03.md)需分别引用 |
| 两个平台上的桌面插件 | 先找已交付的入口。若资料明确不支持，附上来源；若缺实测，注明仍待检查 |
| 托管或SaaS | 本索引没有服务专属的验收记录。先确认可用的管理、执行和证据接口，再定测试 |

## 哪些进程资源受到限制？ {#资源控制证据}

[资源指南](../protection/resource-limits.md)区分平台控制与Agent覆盖，并链接各项限定结果。[Windows资源记录](windows-verification-2026-12-03.md#资源限制)补充已安装0.11.84的超时、Job内存、进程数观察、独立查询确认未启用的CPU配额，以及另行记录的0.11.85前置阻碍。已有macOS、Linux结果保留实际0.11.48程序和主机条件。Token用量、API调用次数和费用需要另行计量。

### macOS与Linux的控制结果 {#macos-与-linux-产品控制}

2026年12月3日的[macOS](https://github.com/finogeeks/finsafe/issues/110#issuecomment-7372339261)和[Linux](https://github.com/finogeeks/finsafe/issues/110#issuecomment-7373101907)报告均使用v0.11.85归档中的 `finsafe 0.11.48`。[资源字段](../protection/configuration.md#平台证据)保留详细平台条件与已报告限制。

| 产品测试 | 已报告结果 | 证据边界 |
| --- | --- | --- |
| macOS个人CLI `run` | 超时结束了短任务；内存与进程数探测超过配置值；演示健康接口将CPU报告为未强制执行 | macOS 26.6.1 arm64、Seatbelt；未声称测量CPU配额或完成通用进程树清理验收 |
| Linux个人CLI `run` | 超时、内存、进程数与CPU探测出现了所报告的限制效果 | 特权Docker Desktop linuxkit、cgroup v2可用、Apple Silicon上模拟amd64；原生Landlock、seccomp主机和Agent接入需另测 |

## 同一项1 MiB负载用了多久？ {#性能报告清单}

每种条件都先预热一次，再测十次。墙钟时间包含启动和文件操作；各组输出均核对一致。下列数值是各自主机的中位数。

| 主机与原始测量 | 普通运行 | 受保护运行 |
| --- | ---: | ---: |
| [Windows，已安装0.11.84](windows-verification-2026-12-03.md#明确定义的本地性能任务) | 0.167455秒 | 0.576099秒 |
| [macOS，程序0.11.48](macos-verification-2026-12-03.md#已定义的本地性能负载) | 0.016533秒 | 0.040028秒 |
| [Linux，程序0.11.48，Docker linuxkit模拟amd64](linux-verification-2026-12-03.md#已定义的本地性能负载) | 0.017904秒 | 0.343637秒 |

早期的256 KiB输出检查、单次Bash耗时、Arena防护分数和macOS资源探测使用其他任务。各主机条件也不同，不能用这三行作产品排名或估算原生Linux服务器的开销。

记录新负载时，先写明工作负载与成功条件、CPU、内存、存储、OS、产品和测试运行时版本、有效配置、普通运行与受保护运行的对照条件、计时边界、预热及重复次数。负载包含Agent时另记其版本。启动时间、任务耗时和资源使用分别报告，同时记录失败与波动。涉及模型或网络时说明其影响，不从进程限制推断Token费用或金额预算。

这些是启动与文件任务合并的墙钟时间，主机和策略范围见[指标审阅](execution-boundaries-2026-12-07.md#metric-scope)。独立启动、纯文件I/O、持续工具吞吐、固定正常任务完成率和量化操作者投入均未建立。指定有用Agent任务与定性设置失败不计入性能分母。

## 还要补哪些试验？ {#待补验证}

| 操作方案或声明 | 最少还需哪些证据 | 跟踪 |
| --- | --- | --- |
| 指定任务之外的原生文件与MCP工具覆盖 | 将实际I/O、工具效果归属到受保护进程及策略，初始化、发现本身不够 | [工具覆盖审阅](execution-boundaries-2026-12-07.md#tool-coverage)；保留Windows Codex工具前失败与Linux未运行任务 |
| 跨worktree元数据隔离 | 一次性仓库中成对的无害公共ref、配置检查及正常Git工作，记录解析后的元数据路径和独立效果 | [Worktree机制及现有记录](../protection/lifecycle.md#worktree-metadata)；仍缺一组配对试验 |
| 新旧进程与连接的策略变更 | 生效时间实测及按入口的新旧Host、子进程和连接对照；PII刷新契约与观察分开 | [生效范围](../protection/configuration.md#activation-scope)；没有通用热更新、撤权结果 |
| 被测入口之外的Windows Agent兼容性 | 已安装0.11.84的文件与性能测试已有结果；被测受保护Codex任务在工具执行前因鉴权失败。其他入口、版本需有各自结果 | [Windows实测记录](windows-verification-2026-12-03.md) |
| 被测Codex之外的macOS Agent | Hermes仍未登录；Claude未登录；`finsafe codex` privacy-guard TLS失败 | [macOS记录](macos-verification-2026-12-03.md)；[原平台报告](https://github.com/finogeeks/finsafe/issues/110) |
| Linux原生Landlock主机与Agent CLI | 公开0.11.48 x64在amd64 linuxkit上仍无Landlock。本机aarch64 **0.9.105** 仅记录ABI 8与 `--version` | [Linux记录](linux-verification-2026-12-03.md)；[原平台报告](https://github.com/finogeeks/finsafe/issues/110) |
| 已宣传的目标限制、PII方案 | 各平台已记录本地改写与host网络原文转发；`finsafe codex` 未检查ChatGPT请求 | [目标限制原始问题](https://github.com/finogeeks/finsafe/issues/101)；host默认值不是PII方案 |
| 记录、资源、桌面与生命周期声明 | 已记录macOS audit、explain缺口；公开0.11.48在 `network: host` 下SIGTERM后子进程存活，在 `network: none` 下子进程被收掉；该归档上Linux `self-confine` 失败关闭；两平台均无Windows Job、UI | [平台验证交接](https://github.com/finogeeks/finsafe/pull/119#issuecomment-7380961198)；需要该入口自己的运行结果 |
| 明确定义的1 MiB任务之外的性能 | Windows、macOS和Docker-Linux各有该任务；其他指标需各自方法 | 带日期平台记录；不推断排名 |

[平台交接清单](https://github.com/finogeeks/finsafe/pull/119#issuecomment-7380961198)列出各入口要提供的版本、步骤、结果与证据。[Windows跟踪项因重复关闭](https://github.com/finogeeks/finsafe/issues/111#issuecomment-7371960758)，[另一项按维护者要求关闭](https://github.com/finogeeks/finsafe/issues/110#issuecomment-7376275698)。关闭时没有新的安装版本验证结果。

## 如何记录结果与后续更正？ {#记录一项结果}

使用通用 [Arena手动记录模板](https://github.com/finogeeks/agent-safety-arena/blob/0232b51a5aad41e7927e0dd607b346956d32bc67/templates/evaluation-record.yaml)及 [FinShield证据映射](../protection/evaluation.md#evidence-package)，包括未成功试验。将声明ID链接到每项操作、运行、可访问报告小节及脱敏文件清单。预期策略、六类操作判定和有用任务完成分别记录；任何汇总都声明分子、分母及排除项。

原始记录保持不变。更正说明原声明、修正声明、理由、证据、作者、日期及受影响索引、计分范围；重跑新增ID和条件。失败与矛盾结果保留在更正旁，同步两种语言链接。历史未知字段仍为未记录。上表是对旧摘要的应用，不声称它们已有完整的新格式证据包。

两种语言使用同一证据。错误保留原始语言，翻译需注明。不得包含凭据、客户数据、私有源码摘录或私有问题链接。按[自检指南](../protection/verify.md)采集有明确范围的结果，异常按[获取帮助](../getting-started/troubleshoot.md#获取帮助)反馈。
