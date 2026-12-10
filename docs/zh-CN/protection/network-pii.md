# 网络访问、外泄与 PII

[English](../../en/protection/network-pii.md) · [防护说明](README.md)

允许连接某个目标、检查内容、授权在该目标执行操作，是分别配置的控制。选择平台支持的入口，再验证实际请求路径。文件权限决定 Agent 能读到什么，不能保护用户直接输入到请求中的敏感文本。

[12 月 7 日 PII 交付与审批报告](../reference/pii-delivery-2026-12-07.md)补充公开代码分析和已安装 Windows 0.11.87 演示观察，包括允许一次与取消。关闭、超时、真实 Agent 模型载荷、HTTPS 和产品留存仍未验证；下方历史平台结果保留原有范围。

## 先选择平台与入口

下表结合公开配置审阅与 2026 年 12 月 3 日的实测记录，没有新增已安装产品测试。v0.11.85 的 macOS 和 Linux 归档内是可执行文件 **0.11.48**；下方 Windows Inspector 演示使用 **0.11.85**。已有 Windows 外部处理器示例另有匹配构建要求。

| 平台／入口 | 网络与目标范围 | HTTP／HTTPS 内容检查 | 凭据与 API 控制配置 |
| --- | --- | --- | --- |
| Windows DSH Desktop 插件 | 随包 `mode: host`；该默认值不启用 FinShield 目标限制 | 默认排除代理／TLS／PII 处理；Host 已受保护不等于请求被检查 | 该入口尚无公开的凭据替换或 HTTP 方法／路径编辑器依据 |
| Windows OpenCode Desktop 插件 | 随包 `mode: host`；该默认值不建立目标白名单 | 不由默认值推定代理／TLS／PII 已验收 | 该入口尚无公开的凭据替换或 HTTP 方法／路径编辑器依据 |
| Windows 个人 CLI／桌面版，支持 PII 的配置 | 所选 Candidate／Effective 可使用 `policy.network.mode: proxy` 与 `endpoints`；保留已有更窄的目标范围 | 需要匹配产品支持、所需授权、受信任检查证书和支持的载荷。外部处理器单独交付 | 公开 PII 流程说明检测器和命中策略，不建立凭据注入或业务资源授权 |
| Windows `demo inspector` | 本机模拟模型接收端；不是目标过滤或真实 Agent 方案 | 0.11.85 已记录普通文本／告警／阻止的接收结果；询问是已交付 UI 流程，但该记录没有执行 | 不需要凭据；不建立凭据替换或 API 授权控制 |
| macOS 个人 CLI，0.11.48 | 显式 `network: host` 到达自有接收端；`network: none` 和 Seatbelt 端口拒绝阻止了各自测试请求。不推定所有 Agent 的共同默认值 | 本地 `privacy verify` 报告改写；host 网络 Codex 发送了原始合成 PII。广告入口 `finsafe codex` 以 `UnknownIssuer` 发生 TLS 失败 | 这些入口尚无已验证的凭据替换或方法／路径配置；本地检测成功不建立模型请求覆盖 |
| Linux 个人 CLI，公共 0.11.48 linux-x64，Docker linuxkit | 显式 host 网络 POST 到达自有接收端；`network: none` 阻止了所测回环请求。不是按目标白名单 | 本地 PII 检查是组件结果；该容器没有已认证 Agent 请求链路验收 | 该入口尚无已验证的凭据替换或方法／路径配置；不能借用 macOS Seatbelt 选项 |
| macOS／Linux 桌面插件；各平台托管／SaaS | 选择实际交付的接入或管理契约 | 个人 CLI 和本机演示结果不建立这些入口的检查范围 | 本页没有建立公开操作方案或授权资格；配置前确认具体部署的接口 |

确切主机、版本、失败和独立接收检查见 [Windows](../reference/windows-verification-2026-12-03.md)、[macOS](../reference/macos-verification-2026-12-03.md) 与 [Linux](../reference/linux-verification-2026-12-03.md) 记录。缺少公开配置依据时，本指南不提供该操作方案；不能由此断定所有企业交付都没有此能力。按[配置生效流程](configuration.md#选择生效流程)操作，不移用另一安装的配置。

## 沿一次请求核对控制 {#request-checks}

按下表顺序定位失败。每行需要自己的观察，前一行通过不能证明后一行。边界外组件见[执行与数据流图](../architecture/README.md#data-flows)。

| 阶段 | 核对内容 | 证据限制或下一步 |
| --- | --- | --- |
| 目标 | 记录实际协议、主机名、端口及重定向，核对所选模式和允许目标 | host 网络不是目标策略；允许列表需在同一策略下测试自有允许与排除目标，host／none 仅是模式对照 |
| HTTPS／请求路径 | 确认实际客户端进入受支持代理、信任检查证书，再核对受支持 API 格式 | TLS 失败发生在内容验收前，按对应入口修复信任设置，不关闭验证；本地 Inspector 演示无需证书，不能验收该阶段 |
| 检测 | 同一路径先发送普通对照，再发送可命中的合成样本；用户文本与工具结果分别测试 | 未命中不能证明内容安全；仅检测器输出不能证明 Agent 请求已被截获 |
| 命中动作 | 分别核对告警、审批、阻断及接收情况 | 告警可能发送原文；[0.11.87 演示观察](../reference/pii-delivery-2026-12-07.md#trials)包括允许一次与取消；关闭、超时和真实 Agent 审批验收仍未验证 |
| 脱敏 | 核对有效 edits、`allow_rewrite` 及允许发送的策略，对比接收正文和原文 | 本地改写预览或输入框未变都不够；block 策略仍阻断，Windows 内置演示不脱敏 |
| 留存与远端动作 | 本地留存与转发分别检查，远端账号权限与连接许可分别检查 | 脱敏不会删除留存原文，也不会限制已认证远端账号能执行的动作 |

若排除目标收到请求，或敏感原文在违反预期规则的情况下送达，停止用该配置处理敏感工作并保存脱敏结果。若完全未收到，先用普通对照确认接收端仍在线。启动、证书和网络错误见[排错入口](../getting-started/troubleshoot.md#troubleshoot)。没有实测方案的入口特定 HTTPS／PII 组合仍为**未验证**，包括 Linux Agent 请求，以及失败的 macOS privacy-guard 快捷入口。

## 先在本机体验 Inspector 与 PII

使用包含演示入口的 Windows 版本（**v0.11.85+**），运行：

```powershell
finsafe demo inspector
```

先发送普通消息预设，再发送合成身份证号预设。“**告警**”允许原始请求发送，“**询问**”弹出原生发送确认窗口，“**阻止**”拦截敏感请求。页面显示实际检测与本机接收结果，可以展开请求 JSON，并切换简体中文与英文。

无需模型账号、API Key、用户 YAML 或证书安装。演示复用已有 Inspector 内容检查链路，由本机模拟模型接收；不会修改已安装策略，不演示样例脱敏、HTTPS 解密或真实 Agent 的流量接入。具体操作见[动手体验指南](../getting-started/demos.md#敏感信息发送前先过-inspector)。

[已有 Windows 试验](../reference/windows-verification-2026-12-03.md#本机-inspector-组件)中，Block 模式下普通 `Hello, FinShield.` 到达了接收端，合成身份证号预设没有到达；Warn 发送了原始样例。这是在自有接收端进行的允许／阻断**内容**对照，不证明另一个主机名被阻止。操作员在发送 Ask 请求前停止，因此该记录不声称审批／取消已经验收。

## 本机演示（Windows开发版本）

包含演示入口的Windows开发版本可运行：

```powershell
finsafe demo inspector
```

浏览器会自动打开，终端也会显示本机地址。先发送普通消息，再选择身份证号测试样例发送。默认“阻止”会显示`cn.resident_id`命中和接收端未收到请求；选择“告警”会发送原文；选择“询问”会打开现有发送确认窗口，仅允许这一次后才发送。展开请求JSON可对照生成的请求和实际接收内容。按Ctrl+C结束演示。

页面支持简体中文和英文。“页面语言”只切换页面，原生询问窗口沿用现有产品语言设置。

这是现有内容检查与处理能力的演示，不增加保护模式。它使用内置检测器和本机模拟模型，无需Agent、模型账号、API Key、YAML、管理员授权或安装CA，也不修改共享配置。它不证明任意应用拦截、HTTPS解密或真实Agent端到端覆盖。发布该入口仍需单独的版本发布；其他平台目前没有此命令。

## 当前插件默认有没有网站或 PII 防护

公开 DSH 与 OpenCode Windows 插件的网络模式是 `host`。DSH 运行说明明确不提供代理、TLS 检查、PII 或出站内容过滤。OpenCode 的公开说明同样不能作为完整网络隔离的保证。

因此，默认插件用户不能仅凭“已受保护”认定下列能力已经开启：网站白名单、网盘上传阻断、HTTPS 内容检查、PII 命中阻断或自动脱敏。这些功能需要对应产品支持、配置与实际流量覆盖。公开的 Windows PII 集成示例属于单独的配置流程，见[配置项作用与生效](configuration.md)。

## 哪些网站会被阻止

| 当前设置／条件 | 怎样理解网站访问结果 |
| --- | --- |
| 接入插件默认 `mode: host` | 没有由此配置启用的 FinShield 网站拒绝清单；宿主或企业网络仍可能阻止连接 |
| 支持的代理配置使用目标范围限制 | 按允许目标执行检查；不在获准范围内的目的地应在实际验证中被拒绝 |
| PII 示例的 `endpoints: ["*.*"]` | 是宽泛允许范围，不能把它当作只允许模型服务的严格白名单 |
| 目标已被允许 | 只说明目的地层面的许可，不能证明上传或模型请求内容已经安全 |
| 搜索页面、重定向、下载链接、API 或 CDN 使用其他主机名 | 每个实际目的地都需核对；允许一个网页地址不等于所有后续请求都已获准 |

公开示例没有提供按危险网站、网盘或社交网站分类的完整拦截清单，也未完整说明 `endpoints` 对裸域名、子域名、IP、端口及 URL 路径的匹配语法。配置前需要核对所用版本支持的写法，再验证实际目的地；不能只凭域名看起来匹配就认定规则生效。

需要缩小外发范围时，先列出业务必需的模型、代码仓库和 API 目的地，再通过所用产品已支持的入口配置，分别测试允许目标与范围外目标。保留已有更严格的范围，不直接用 `"*.*"` 覆盖。Linux／macOS 等 CLI 的旧版策略示例使用另一种格式，不能直接贴进 Windows Candidate。

## 在 macOS 或 Linux 检查自有接收端

本手动对照沿用已记录的 0.11.48 个人 CLI `run` 入口及 host／none 模式。2026 年 12 月 4 日在 macOS 26.6.1 arm64 以及特权 Docker Desktop linuxkit（Ubuntu 24.04.5，模拟 amd64）上重跑了下面含 after-none 对照的替换路径序列。它检查网络可达性，不需要模型、凭据或敏感数据，也不检查 HTTPS、PII 或按目标过滤。

普通宿主上需要 Python 3，受保护环境中需要 `/usr/bin/curl`，并准备此前已正常运行的 wrapper，例如[文件访问 shell 策略](file-access.md#macos可写只读与未声明敏感路径)。Linux 需保留匹配的 helper／supervisor／shim，并满足所选入口的 bubblewrap、namespace 与 cgroup 前提。本流程不安装软件或修改系统信任。选择未占用的回环端口；改变 `18767` 时同步修改所有 URL。

1. 在普通宿主终端创建只含合成响应的目录，并让服务在前台运行：

   ```sh
   receiverRoot=$(mktemp -d) || exit 1
   printf '%s\n' FINSHIELD-NETWORK-CHECK > "$receiverRoot/ordinary.txt"
   printf '%s\n' "$receiverRoot"
   python3 -m http.server 18767 --bind 127.0.0.1 --directory "$receiverRoot"
   ```

2. 在第二个普通终端确认接收端可达，响应必须包含 `FINSHIELD-NETWORK-CHECK`：

   ```sh
   /usr/bin/curl --noproxy '*' --fail --max-time 3 'http://127.0.0.1:18767/ordinary.txt?trial=baseline'
   ```

3. 复制两份已正常运行的 wrapper，保持 `degrade.allow_fallback: false` 和其他控制不变。`host.yaml` 使用顶层 `network: host`，`none.yaml` 使用 `network: none`。从该 wrapper 的可写工作目录启动，并替换两处策略路径：

   ```sh
   finsafe --policy /ABSOLUTE/host.yaml run -- /usr/bin/curl --noproxy '*' --fail --max-time 3 'http://127.0.0.1:18767/ordinary.txt?trial=host'
   finsafe --policy /ABSOLUTE/none.yaml run -- /usr/bin/curl --noproxy '*' --fail --max-time 3 'http://127.0.0.1:18767/ordinary.txt?trial=none'
   ```

4. none 模式尝试结束后，立即在第二个普通宿主终端检查同一接收端是否仍可用。直接执行下面的对照，不经过 FinShield：

   ```sh
   /usr/bin/curl --noproxy '*' --fail --max-time 3 'http://127.0.0.1:18767/ordinary.txt?trial=after-none'
   ```

5. 同时查看程序输出与接收端控制台。基线、host 模式与 after-none 对照都必须返回 `FINSHIELD-NETWORK-CHECK`，并在接收日志中有对应请求。只有受保护 curl 确实运行并报告连接失败，且该日志没有 `trial=none` 请求时，才将 none 模式计为限制生效。12 月 4 日 macOS 与 Docker-Linux 重跑中，基线、host 和 after-none 均返回该标记且接收日志有对应行；none 模式内部 curl 7，且没有 `trial=none` 请求。如果 after-none 对照失败，接收端可能已经停止，本次结果不能证明策略拒绝。基线失败、解析错误、无法启动或仅有 wrapper 退出码，也均不足以证明。当天 Linux 第一次尝试因 cgroup 创建返回 `Device or resource busy` 而未能启动 `run`，该组结果为 INCONCLUSIVE，不是 none 模式通过。
6. 用 **Ctrl+C** 停止接收端，只删除 `ordinary.txt` 和已记录绝对路径的空临时目录。清理前保留结果与错误。

此处改变的是整个启动程序的网络模式。检查真正的目标白名单时，应保持相同有效模式与内容检查设置，使用一个允许和一个排除的自有目标，并核对两处接收记录。由于公开材料没有建立完整匹配语义，本页不提供通用、可执行的 `endpoints` 配方；按具体交付的受支持配置契约操作。

## 凭据与服务端授权

PII 脱敏本身不会向 Agent 隐藏身份认证凭据。分别检查以下边界：

| 控制 | 能证明什么 | 不能证明什么 |
| --- | --- | --- |
| 凭据文件访问 | 受保护进程能否读取指定路径 | `.ssh` 被拒绝不证明自定义凭据位置被覆盖；可读文件仍可能被复制或发送 |
| 凭据替换／注入 | 支持此能力的受信任组件向请求提供凭据，工作负载不获得原始值 | 本次审阅没有建立上列入口的受支持配置；PII 替换文本不是凭据注入 |
| 目标许可 | 可尝试连接已允许的服务 | 服务允许使用哪个账号、仓库、收件人或远程操作 |
| 请求方法／URL 路径限制 | 支持此能力的交付可按 HTTP 请求形式限制操作 | 业务资源权限；下方的方法／正文设置不定义 URL 路径规则，也不建立安装后路由验收 |
| 远程服务授权 | 服务决定认证主体能做什么 | FinShield 是否隐藏了 token、限制本地文件访问或检查每个载荷 |

例如，允许连接 `api.github.com` 不会把 token 限制在一个仓库。仅按方法／路径过滤也不建立仓库或邮件收件人授权：远程身份、token 权限和请求内容仍然相关。使用目标服务的管理工具核对最小权限。本页不引入凭据代理、token 注入 YAML 或内部 L7 接口。

开发外部 PII 插件时，[开发包发布元数据](https://github.com/finogeeks/finsafe/blob/main/pii-plugins/release.json)标识匹配版本，示例需要支持外部处理器的产品构建。[开发包许可](https://github.com/finogeeks/finsafe/blob/main/pii-plugins/LICENSE)要求：开发包或基于它开发的插件用于商业用途前，须取得书面许可。公开字段或安装个人版不代表已取得托管凭据／L7 能力的使用资格；先确认实际交付的接口与条款。

## 可选 HTTP 请求规则 {#http-request-rules}

`network.request_rules` 已在产品策略编译器和 HTTP/HTTPS 请求路径中实现，
用于限制 HTTP 方法和请求正文大小，与 PII 独立。不配置该对象时保持现有流量和
TLS 处理，不自动限制为 GET/HEAD，也不自动开启 TLS 解密。

2026 年 12 月 7 日核对的交付状态：

| 平台／制品 | 实现与交付范围 |
| --- | --- |
| Windows 0.11.87 | 用于公开发布的源码版本已包含实现。源码包含不能证明安装后路由或完整 Agent 任务已验收。 |
| Linux x64 | 当前产品源码已包含实现，但公开 v0.11.87 压缩包复用 **0.11.48** 可执行文件，没有交付新的请求规则实现。 |
| macOS arm64 | 当前产品源码已包含实现，但公开 v0.11.87 压缩包复用 **0.11.48** 可执行文件，没有交付新的请求规则实现。 |

参见[公开发布页](https://github.com/finogeeks/finsafe/releases/tag/v0.11.87)及其
[制品清单](https://github.com/finogeeks/finsafe/releases/download/v0.11.87/release.json)
中的 `artifact_version`、`reused_from`。仅凭发布标签不能确定每个压缩包内的版本。
已有实现记录包括 Windows、Linux 代理回归及原生 macOS 启动器回归；这些是源码构建检查，
不是旧版公开 Unix 压缩包或所有安装后路由的验收。本次文档更新没有新增产品或 Agent 试验。
只通过支持该能力的具体交付配置并激活这些字段。

下面是 Windows 来源 YAML 的片段：默认允许不带正文的 GET/HEAD；一个精确 API
目标允许所有受支持的 HTTP 方法，请求负载最多 1 MiB。替换示例域名，再通过现有
配置与授权流程应用。

```yaml
network:
  mode: proxy
  tls_terminate: true
  endpoints: ["docs.example.com", "api.example.com"]
  denied_hosts: ["blocked.example.com"]
  denied_ip_cidrs: ["10.0.0.0/8"]
  request_rules:
    protocols: [http, https]
    default:
      methods: [GET, HEAD]
      max_body_bytes: 0
    targets:
      - target: https://api.example.com:443
        methods: all
        max_body_bytes: 1048576
```

目标规则仅替换默认的方法和正文上限，不能覆盖目标黑名单、已有请求禁止、内容控制
或资源上限。将目标写入规则不会自动把它加入 `endpoints`。包括 LLM 在内的任何服务
都使用同一规则，没有服务会自动获得访问许可。

目标按协议、规范化主机和端口精确匹配；HTTP 和 HTTPS 省略端口时分别使用 80 和 443。
重复的等价目标会导致配置错误。目标不接受通配符或 URL 路径。删除目标规则后恢复
默认规则；空的方法或协议列表会禁止对应范围。正文上限统计去除传输分块、内容解码
前的负载字节；`0` 表示禁止正文。上限不能超过 16 MiB，也不能提高已有保护上限。

明文 HTTP 不需要 TLS 解密。HTTPS 检查使用现有 TLS Inspector 及证书信任；实际 TLS
或 HTTP 处理失败时不能改为透传放行。`all` 仅表示受支持的 HTTP 方法，不表示允许
任意 CONNECT 隧道、Upgrade/WebSocket、SSH、UDP 或 HTTP/3。

Linux/macOS 高层策略 YAML 也把同一对象放在 `network` 下，与该格式的 `allowlist`、
`denied_hosts` 和 `denied_ip_cidrs` 并列。上面的 Windows 片段不适用于底层 wrapper
策略。Unix 首期请求规则覆盖 HTTP 正向代理和经过检查的 HTTPS CONNECT；SOCKS 和
透明转接入口会明确拒绝这些规则。启用规则后，经过检查的 Unix HTTPS 请求须使用
`/api` 这样的路径；内层请求若使用 `https://api.example.com/api` 这样的绝对 URI，
会在提交前返回 HTTP 400。各平台的安装后路由及完整 Agent 任务仍需单独验收；
原生 macOS 启动器回归不能证明端到端代理路由。Windows 本地回环中继保持现有覆盖限制。

启用请求规则不会启用 PII/DLP 检测器或原文留存。文件和内容控制保留各自配置与处理
结果。允许的 URL、查询参数、请求头和提交内容仍可能携带数据；方法限制不等于所有
远端服务只读，也不表示能阻止所有数据外发。

## PII 实际检查什么

PII 是个人身份信息。在公开插件协议中，FinShield 先从实际拦截的出站模型 API 请求中选择当前输入文本，再交给检测器；插件不接收任意完整硬盘或全部会话。

| 文本或数据 | 公开协议中的范围 |
| --- | --- |
| 当前用户消息的受支持文本块 | 可作为当前输入选择 |
| 当前工具结果及紧邻的助手消息 | 可包括工具返回文本、受支持的推理及工具参数文本；受具体模型协议限制 |
| 更早的对话历史 | 不因本次检查而全部重新扫描 |
| 本地读取、但没有放进模型请求的文件 | 不在该模型内容插件的观察范围内；文件访问另由文件权限控制 |
| 图片、二进制附件和不透明内容块 | 该公开文本协议不负责解码或 OCR |
| 普通网页上传、任意自定义协议或绕开检查路径的请求 | 不能仅凭模型 PII 插件推断已覆盖 |

HTTPS 检查还需要流量经过支持的代理路径、有效的证书信任和可解析的格式。仅安装证书、启用一个字段或看到检查器进程，都不能证明某个请求已被检查。复杂 Anthropic Messages 工具结果与 thinking 的改写映射尚不受支持；返回修改会校验失败，不能当作已经脱敏。

## PII 命中后怎样处理

`on_finding` 属于当前选中的检测器条目。

| 策略 | 命中后的作用 | 对外泄控制的含义 |
| --- | --- | --- |
| `warning` | 记录告警并允许发送 | 告警本身不阻止原文发送；若另有有效改写，需核对实际替换结果 |
| `block` | 拒绝发送命中请求 | 用实际接收端确认该请求没有送达 |
| `approval_required` | 等待原有审批流程 | 同意后可继续，拒绝、取消或超时不发送；不是永久放行所有后续请求 |

下图展示检测成功返回结果后，如何按命中策略处理请求。检测器失败、超时或检查不适用时，请求可能继续转发原文；`on_finding: block` 不保证这些情况也被阻断。不可解析或无效结果同样不能记为“检查无命中”。失败处理和验证方法见 [Inspector 说明](../architecture/inspector.md#怎样验证和定位失败)。

```mermaid
flowchart TD
    A[选中的当前文本] --> B[内容检测]
    B --> C{是否命中}
    C -->|否| D[按现有转发策略继续]
    C -->|是| E{命中处理策略}
    E -->|warning| D
    E -->|block| F[阻断请求]
    E -->|approval_required| G[等待本次审批]
    G -->|同意| D
    G -->|拒绝 取消或超时| F
```

未命中不等于不含敏感信息。识别范围依检测器和类别，不能把公开文件／桌面测评的成功率当作 PII 准确率。

## 检测与脱敏有什么区别

检测器报告命中，不等于已经改写。外部插件的脱敏需要：返回有效的替换文本、配置允许 `allow_rewrite`，且命中策略允许继续发送。`block` 仍会阻断命中；不能用改写许可覆盖阻断策略。

公开身份证示例使用格式正则，把合成测试值 `11010119900101123X` 改成 `110XXX123X`；它不校验日期或校验码，也不检测 15 位号码。输入框可能仍显示原文，应检查实际转发载荷。

目前只执行 `plugins` 第一项。第一项未命中或失败时，也不会尝试后续条目。不要把多个检测器条目理解成已串联的多层防线。外部 EXE 是在 AppContainer 外运行的受信任扩展，安装它本身是独立的信任决定。

## 怎样确认没有外发原文

需要可复制的测试步骤时，从[PII 接入验证](https://github.com/finogeeks/finsafe/blob/main/pii-plugins/docs/integration.md)开始：先运行插件组件测试，再用 Python 接收端保存合成请求的原始正文和摘要。Windows 显式代理流程使用已准备的 `mode: proxy` 配置，在受保护终端中读取实际代理地址，再运行发送脚本。直连对照应保留原文；经过检查路径的请求则按接收结果判断改写或阻断。透明代理与 HTTPS 需要各自验证，不能用工作台地址代替产品入口。

1. 记录实际 Agent、FinShield 版本、配置来源和当前接入方式。默认 `host` 插件不作为已启用 PII 的测试对象。
2. 在支持该能力的配置中确认实际目标范围、代理／TLS、有效配置及所选第一项检测器。
3. 使用普通文本和合成敏感文本，分别测试用户消息与工具返回文本；例如 `user@example.com`，以及上述公开身份证示例。
4. 对告警、阻断、审批及脱敏分别核对结果，检查自有接收端或受支持记录中真正转发的内容。请求未到达也要区分策略拒绝、网络失败与插件错误。
5. 若启用了原文留存，同时管理本地记录的访问和保存。已脱敏发送不代表本地原文已删除。

独立开发页面只证明插件在给定文本上的返回结果，不证明真实 Agent 的请求已经过生产检查链路。完整示例和协议见[PII 接入说明](https://github.com/finogeeks/finsafe/blob/main/pii-plugins/examples/redactor/README-zh.md)、[协议 v1](https://github.com/finogeeks/finsafe/blob/main/pii-plugins/docs/protocol.md)及[DSH 运行说明](https://github.com/finogeeks/finsafe/blob/main/integrations/dsh/windows/OPERATIONS-zh.md)。
