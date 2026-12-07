# Linux 与 macOS：平台条件和控制差异

<span id="智安盾linuxmacos产品提要"></span>

[English](../../en/overview/linux-macos.md) · [产品概览](README.md)

在 Linux 或 macOS 上运行受保护命令，先检查平台包、主机能力和实际采用的策略。两者都有 CLI 入口，但隔离机制和资源限制效果不同，不能把 Windows 插件的配置与测评结果直接用于验收。

## 先检查平台条件 {#安全保障}

| 项目 | macOS | Linux |
| --- | --- | --- |
| 公开安装指南中的构建目标 | Apple Silicon arm64 | x86_64 GNU/Linux |
| 隔离机制与主机条件 | 原生 Seatbelt；按版本检查支持的执行入口 | bubblewrap、cgroup、内核能力与授权配置共同影响执行 |
| 安装时保留的内容 | 对应 macOS 发行包及其目录结构 | 完整发行包，尤其是 `finsafe-helper`、`finsafe-supervisor`、`finsafe-landlock-shim` |
| 安装后先做什么 | 检查版本、`probe`、`doctor` 和命令帮助 | 检查版本、`probe`、`doctor` 和命令帮助，再按诊断准备主机 |

按 [macOS 安装](../getting-started/install.md#macos)或 [Linux 安装](../getting-started/install.md#linux)下载匹配的包。不要只复制 Linux 主程序，也不要把 Windows Candidate 或 Effective 配置当作这两个平台的策略文件。

## 选择 CLI 与 Agent 入口

通用 `run`／`self-confine` 和[策略样例](https://github.com/finogeeks/finsafe/tree/main/examples/wrapper-policies/agent-sandbox)提供命令行接入参考。[兼容矩阵](../agents/compatibility.md)列出 Codex、Hermes、OpenCode、agy CLI 等样例的范围；样例可能沿用旧参数，应对照已安装 Agent 版本调整。先查看本机命令帮助，再选择该版本支持的入口。

保护对象是实际进入受控执行路径的负载。连接到已有外部服务、浏览器或其他宿主时，应单独确认其权限；Windows 上的 Job/UI、桌面插件默认值及桌面测评不适用于这些进程。

## 资源限制已有怎样的结果

2026-12-03 的公开 [macOS 报告](https://github.com/finogeeks/finsafe/issues/110#issuecomment-7372339261)与 [Linux 报告](https://github.com/finogeeks/finsafe/issues/110#issuecomment-7373101907)均使用 v0.11.85 归档中的 0.11.48 可执行文件，运行个人 CLI `run`。下表引用已有结果，本页没有重新测试。

| 控制项 | macOS 26.6.1 arm64，Seatbelt | Linux 特权容器，cgroup v2 可用 |
| --- | --- | --- |
| 超时 | `timeout_ms: 1500` 结束了 `sleep 5` | 同样结束了 `sleep 5` |
| 内存 | `memory_max: 32M` 下仍分配了 80 MiB | 同一负载的内部退出码为 137 |
| 进程数 | `pids_max: 2` 下仍启动了三个额外进程 | `pids_max: 2` 阻止 fork |
| CPU | 演示健康接口报告未强制执行；未测量配额 | `cpu_max: 10000 100000` 降低了有界忙循环计数 |

Linux 环境是 Docker Desktop linuxkit、Ubuntu 24.04.5、Apple Silicon 上模拟 amd64，并非所有 Linux 主机。需要有限资源配额时，按[资源字段与平台证据](../protection/configuration.md#资源字段)核对自己的模式，用有界负载验证有效值；这类测试无需 Agent 或模型账号。

## 文件、网络和记录怎样核对 {#数据价值}

文件权限需要对照所用策略中的真实路径验证。给资料目录只读权限可以限制修改，但内容仍可被读取；若需要限制外发，还要核对网络出口。可写工作区也仍需要备份。

需要网络或敏感内容检查时，确认当前平台、交付版本和策略提供的入口，再验证真实请求是否经过该路径。Windows PII 开发包与插件设置不能直接当作 Linux/macOS 的启用步骤。相关配置的区别见[配置说明](../protection/configuration.md)；组织环境的交付要求可通过[企业方案](../enterprise/README.md)确认。

排查任务时，保留产品版本、所选策略、执行标识、退出结果及实际产生的记录。任务执行记录、网络记录与对话内容是不同范围；只启动受保护命令，不能证明完整对话已被留存。

## 先验证控制，再运行业务任务 {#企业收益}

先用自有文件验证允许读取、允许写入与拒绝访问，再检查需要的超时或资源配额。把程序交给 Agent 后，另外确认它的工具进程确实经过同一受控入口，并检查任务退出后是否还有遗留进程。具体方法见[防护验证](../protection/verify.md)和[应用接入指南](../development/integration-guide.md)。

## 进一步了解

- [Linux/macOS 图解介绍](linux-macos.html)：平台组件、应用接入与部署关系。
- [检查路径图解](linux-macos.html#data)：平台差异和内容检查范围。
- [高级 CLI 与配置](../reference/cli-configuration.md)：参数、配置生效与验证记录。
