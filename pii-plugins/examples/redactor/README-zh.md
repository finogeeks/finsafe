# 身份证脱敏插件接入 FinSAFE

[English](README.md)

示例把 `11010119900101123X` 改成 `110XXX123X`，保留前三位和后四位，中间使用 XXX。它只检查 18 位格式，不验证日期或校验码。使用合成号码测试。

个人版安装器包含插件宿主，示例 EXE、SDK 和开发工作台单独提供。所用 FinSAFE 构建必须支持外部 PII 插件。

## 构建和交付

在独立 `pii-plugins/` 目录执行：

```powershell
cargo build --release -p finsafe-pii-redactor --locked
```

交付包的三个核心文件是 `finsafe-pii-redactor.exe`、`network-policy.example.yaml`、`apply_network_policy.py`，另附本说明及 `README.md`。将它们放在固定宿主目录。FinSAFE 启动 EXE 并提供 IPC，不手动运行插件守护进程。

## 应用插件配置

使用支持外部 PII 的 FinSAFE 及已有、已准备的配置。先确认实际 EXE 和配置目录，`candidate.yaml` 与 `effective.yaml` 必须都存在。脚本完整替换网络配置，因此先在模板中保留更窄的目标范围和自定义内容设置。另存恢复副本：每次运行覆盖两个 `.bak` 文件。

在插件目录运行，先把下面两条路径替换为本次安装的真实位置：

```powershell
python -m pip install PyYAML
python .\apply_network_policy.py --finsafe "C:\YourFinSAFE\finsafe.exe" --config-dir "C:\YourFinSAFEConfig"
```

公开脚本接受这两个选项，并按自身目录解析第一项外部插件的相对 EXE 路径。它不发现活动配置、不授权、不安装证书，也不启动缺失的 Inspector。不要把模板应用到不相关的 Agent 插件实例。

## 完整替换网络配置

脚本的后备目录为 `C:\ProgramData\FinSAFE\config`，这不是活动目录查询。使用所选安装的实际目录，修改前保留两个原始文件。

脚本将 `candidate.yaml` 的 `policy.network` 替换为模板中的完整映射。`network:` 位于现有 `policy:` 下，多缩进两个空格；其他策略字段与文档内容保留。

```yaml
network:
  mode: proxy
  tls_terminate: true
  endpoints: ["*.*"]
  llm_content:
    retention: true
    max_body_bytes: 16777216
    plugins:
      - id: resident-id-mask
        detector: external
        on_finding: warning
        executable: finsafe-pii-redactor.exe
        timeout_ms: 2000
        allow_rewrite: true
```

`mode: proxy` 选择产品代理配置，仍需验证实际请求经过检查路径。HTTPS 另需 `tls_terminate: true`、证书信任及支持的格式；HTTP 不需要 TLS。`endpoints: ["*.*"]` 是模板中的宽泛目标范围，不是严格白名单，应保留现有更窄策略。模板还启用原文留存及 16 MiB 请求体上限。发送前脱敏不会删除本地留存原文。

**只执行 `plugins` 第一项。** 第二项即使存在也不会调用；第一项未命中或失败时同样不会转到第二项，后续项不会创建 worker 或启动 EXE。改用内置检测时，将第一项替换为：

```yaml
plugins:
  - id: builtin-pii
    detector: pii
    on_finding: warning
    categories: [global.email, cn.resident_id]
```

所选项包含 `id`、`detector`、`on_finding`。内置 PII 使用 `categories`；外部插件使用 `executable`、`timeout_ms`、`allow_rewrite`。脚本只解析第一项外部插件的相对 EXE 路径，绝对路径保留。`timeout_ms` 是启动／调用等待，不是模型请求总超时；`allow_rewrite` 允许应用有效文本修改。

内置与外部插件共用解码、处理、回填和编码流程。原请求为 gzip 时，不论是否改写，发送前仍压缩为 gzip。编码错误返回 HTTP 错误，不会丢弃修改后回退发送原文。命中时 `warning` 允许发送，`approval_required` 等待原有审批，`block` 或审批拒绝停止请求。

## 脚本怎样生效

脚本用 PyYAML 读取模板，仅替换 `candidate.policy.network`；先复制 Candidate／Effective 到 `.yaml.bak`，再保存 Candidate，调用 `config materialize --on-conflict replace` 生成 Effective，最后调用 `app tls-inspector --refresh`。

错误会直接上报并停止，不自动重试、回滚、授权或增加配置 API。保存后生成失败时，Candidate 已改变；应核对 Effective 与原始错误，不因文件存在就认为配置已生效。重试前保留备份。恢复旧设置时，通过原安装的生成／刷新流程恢复已保存配置。

网络权限不变时，只改 PII 保留 Windows 权限授权摘要。启用原先未开启的 TLS 检查或扩大目标范围可能需要按 FinSAFE 原有流程授权，脚本不处理授权。

只改 Candidate 不会更新运行中的 Inspector。生成步骤写入 Effective，刷新把内容设置应用到已有 Inspector。检查器未运行时，刷新报告该状态，不启动检查器；下次受支持的保护启动加载新配置。已经处理中的请求沿用旧设置。

## 验证受保护应用

按[公开验证演练](../../docs/integration.md)分别完成以下检查：

1. 在开发包根目录运行 `cargo test -p finsafe-pii-redactor --lib --locked`，再运行文档中的开发宿主命令。检查类别 `example.cn_resident_id`、修改与脱敏预览。工作台不验证产品转发。
2. 复制标准库接收端／客户端样例，运行直连对照。保留发送 JSON、接收原始正文、请求头、测试 ID 和 SHA-256。此步骤验证样例，合成原文应保持不变。
3. 激活已准备的 Windows Effective，确认 `policy.network.mode: proxy`、选定外部检测器及本地接收端地址的访问权限。按演练用公开 `self-confine` 启动 PowerShell，读取并校验该会话注入的 `HTTP_PROXY`，再从同一受保护会话发送三个样例。不猜固定端口，不替换成 host／透明模式。
4. 在已确认路径上测试干净文本、当前用户消息，以及包含紧邻助手参数的工具结果。`on_finding: warning`、`allow_rewrite: true` 时，当前 `11010119900101123X` 应以 `110XXX123X` 送达；当前输入检查保留较早历史。比较接收端字段，不比较编辑框或预览。
5. 路径通过后，在目标 Agent 中复测适用样例，记录版本和实际请求路径。组件成功不等于完整 Agent 验收。

显式 HTTP 流程已按 [v0.11.84](https://github.com/finogeeks/finsafe/releases/tag/v0.11.84) 的固定发布源核对，尚未在此完成脱敏／阻断全链路实测。应检查实际版本、准备结果、会话代理及接收载荷。没有代理注入或干净对照失败，表示该阶段未通过；HTTPS 和 Agent 验收仍需分别完成。

验证阻断时，应同时保留对应命中记录、客户端状态／错误，以及正常接收端没有该测试 ID 的证据；干净正向对照仍应送达。没有请求也可能是连接或样例失败。检测器错误／超时及不支持的格式属于失败或不适用，不是检测安全，原文仍可能转发。`on_finding: block` 不承诺所有失败都阻断。插件返回检测与修改，产品处理审批。

停用时移除 `plugins` 中该条目，再生成并刷新；若有其他条目，新的第一项成为生效插件。完整开发包提供[协议](../../docs/protocol.md)、SDK、工作台及样本。文档接收端用 Ctrl+C 停止；移除测试插件不代表可以删除共享证书、授权或留存状态。
