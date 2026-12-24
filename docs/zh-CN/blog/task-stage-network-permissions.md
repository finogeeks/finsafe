---
pageType: article
---

<a id="依赖准备和任务执行需要相同的网络权限吗"></a>

<a id="依赖准备和任务执行的网络权限"></a>

# Agent 网络隔离：准备和执行需要哪些权限？

[English](../../en/blog/task-stage-network-permissions.md)

<p class="blog-meta">公开源码分析与已有记录 · 2026-12-07 · 未新增产品试验</p>

Agent 网络隔离要先列清每个阶段的联网目标、操作和所需凭据。下载依赖需要访问软件包来源；执行时，任务用到模型、MCP 或业务 API，才需要保留对应访问，本地任务则可能离线运行。在 FinShield 中，新策略从哪里生效取决于所用入口：要核对下一次启动的进程或后续请求，也要检查哪些工作还在沿用旧权限。

<a id="先分清需求再选择策略"></a>

## 生成一份报告，哪里需要联网？

**假设示例。** 一个任务用固定依赖和本地合成数据生成报告。把下载、运行和发布分开看，每次连接才有明确用途

| 阶段 | 可能需要什么 | 哪些权限值得单独决定 |
| --- | --- | --- |
| 下载依赖 | 软件包仓库、源码仓库、镜像和实际存放制品的目标，私有来源还可能需要下载凭据 | 同一域名可能托管不同发布者的内容。允许连到它，仍要检查制品完整性、请求方法和路径 |
| 安装或构建 | 本地缓存、编译器，以及确实需要下载的构建材料 | 安装脚本也能运行代码。给这个阶段的网络和凭据可能被脚本使用 |
| 本地执行 | 输入、输出和已经准备好的依赖 | 可以考虑离线。依赖如果到这一步才下载资源、检查许可证或取远端数据，任务就可能失败 |
| 调用模型或服务 | 模型端点、获准的MCP或业务API，以及对应的认证 | 模型和工具请求可能共用同一个进程的网络权限 |
| 发布报告 | 获准的服务、资源、操作和账号 | 发布会产生远端效果，需要单独授权。下载包的凭据未必适合发布 |

npm的安装过程可以运行`install`和`prepare`脚本，具体要看包和包管理器。准备任务需要的制品时，检查可写共享缓存会留下什么。执行阶段用不到下载凭据，就别再传入。离线仍会执行已经交付的代码。[npm脚本](https://docs.npmjs.com/cli/v11/using-npm/scripts/)

Kudelski的比较分别评估平台、文件系统、网络控制粒度、秘密和动态变更，范围不含沙箱逃逸审计。选型时可以沿用这些问题；实际任务还要查目标网站和服务账号分别允许什么。[评估范围](https://kudelskisecurity.com/research/sandboxing-coding-agents) · [网站限制与信息披露](website-restrictions-and-disclosure.md)

<a id="阶段边界需要对应的激活边界"></a>

## 在哪里换策略？

如果FinShield入口在启动时选策略，一种做法是为准备和执行分别启动环境。准备结束后，检查要交接的制品，结束准备进程，再用执行策略启动新Host。这样可能要多花启动时间、搬移状态。沿用较宽的策略较省事，但执行阶段仍可能访问准备时的目标

```mermaid
flowchart LR
    D[明确准备阶段需求] --> P[选择受支持的准备策略并启动]
    P --> O[已准备制品及留存状态]
    O --> R[审查交接并结束准备执行]
    R --> N[在新 Host 或启动中激活受支持的执行策略]
    N --> T[任务仅使用必需目标]
    O -. 不会自动擦除 .-> C[缓存文件凭据及远端工作]
```

图中是设计建议，要先确认所选平台能提供相应控制。Cloudflare演示过在依赖准备结束时更换出站处理程序。FinShield有没有类似的动态接口，各入口要单独查。现有记录没有给出统一开关、即时撤权或两种做法的时间和安全性对比。[Cloudflare参考设计](https://blog.cloudflare.com/sandbox-auth/) · [修改设置并生效](../protection/configuration.md) · [策略责任和恢复](../enterprise/governance.md#policy-lifecycle)

<a id="各受支持入口如何激活"></a>

## 按入口找生效点

| 平台和入口 | 变更何时生效，已有记录测了什么 |
| --- | --- |
| Windows个人CLI和桌面入口 | 在选中的安装实例里按流程改配置、生成Effective，按需准备权限或授权。文件规则或启动选项改变后，启动新的受保护进程。Codex TUI重连可能仍连到旧`app-server`。[Windows独立安装的改法](../protection/configuration-windows.md) |
| Windows的DSH和OpenCode插件 | 按插件要求完成安装或更新授权，退出后重新打开，检查新Host。公开的0.11.87插件默认`network.mode: host`，不会启用目标过滤或Inspector。公开契约没有确认任意策略编辑入口，也没有成对的旧、新网络测量 |
| Windows外部PII集成 | 公开脚本保存Candidate、生成Effective并请求Inspector刷新。后续请求读取新内容设置，已经在处理的请求保留原设置。权限或TLS变更需要授权时，仍走相应流程。刷新不会替换操作系统的限制；脚本也没有测传播耗时。[脚本说明](https://github.com/finogeeks/finsafe/blob/75667ff/pii-plugins/examples/redactor/README.md#what-the-script-applies) |
| macOS个人CLI | 下次`run`或`self-confine`读取wrapper YAML并编译Seatbelt策略。macOS 26.6.1 arm64上的v0.11.85包（可执行文件0.11.48）测到旧`run`仍能写，新启动拒绝了同一写入。网络探针和Codex 0.152.0的host联网任务是分开运行的。[macOS记录](../reference/macos-verification-2026-12-03.md) |
| Linux个人CLI | 下一次受支持的`run`按wrapper YAML和宿主能力建立限制。特权Docker linuxkit里的公开x64版本0.11.48也测到了旧、新进程的写入差异。该环境缺少Landlock和seccomp，未声明路径可能仍能读，`self-confine`未能启动受限任务。另一个环境的0.9.105结果不能用来确认这个包。[Linux记录](../reference/linux-verification-2026-12-03.md) |
| 托管版和SaaS | 先查该交付支持的分发、worker激活和回滚接口。个人版和插件的记录没有覆盖机群传播或管理菜单 |

上述入口来自[12月7日的公开快照](https://github.com/finogeeks/finsafe/tree/75667ff)和[激活记录](../reference/execution-boundaries-2026-12-07.md#activation-evidence)。macOS和Linux的文件写入试验测的是文件规则；host和none的网络探针各用了单独的启动。这些结果没有测运行中切换网络的效果，也没有给出跨平台的默认策略。[检查macOS或Linux网络](../protection/network-check-unix.md) · [网站和请求规则](../protection/network-rules.md)

<a id="已有工作存在四种不同生命周期"></a>

## 哪些工作可能沿用旧权限？

| 对象 | 切换阶段时怎么判断 |
| --- | --- |
| 已有Host | 查它启动时选择的策略。磁盘上有新文件，还要核对是否已启动使用新规则的进程 |
| 旧Host启动的子进程 | PID是新的，仍需确认它继承了什么。现有记录没有确定这类子进程如何选策略 |
| 已建立的连接 | 缺少同一条TCP、keep-alive、WebSocket或HTTP MCP连接在变更前后的对照。单看Inspector对后续请求的设置，无法判断旧连接是否关闭或受限 |
| 远端已接收的任务 | 在接收服务查任务状态和账号权限。本地进程已经停止或收紧联网时，可能还要到远端取消任务、处理已有结果或撤销凭据 |

Windows 0.11.87的本机PII演示D08只观察到一条挂起请求获准发送。任意参数绑定、重放防护、后续撤销和阶段切换都没有在这里测试。D03和D09的交付判定为`indeterminate`，符合性为`unresolved`。[12月7日请求记录](../reference/pii-delivery-2026-12-07.md#trials)

交接时写清保留哪些制品和凭据、结束哪个进程、下一阶段从哪里启动、失败时谁来恢复。按[停止、升级与卸载](../protection/lifecycle.md)检查残留，再按[检查防护是否生效](../protection/verify.md)核对实际操作。涉及服务账号或额外发布动作时，也要核对[Agent的凭据放在哪里](agent-credential-custody.md)和[批准脚本时批准了什么](script-approval.md)。[数据流](../architecture/README.md#data-flows) · [企业试点](../enterprise/README.md#pilot-plan)
