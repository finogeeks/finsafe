---
pageType: task
---

<a id="身份证脱敏插件接入-finsafe"></a>

# Agent 脱敏插件：身份证格式脱敏示例

<a id="脱敏插件示例"></a>

[English](README.md)

Windows个人版安装器包含这个Agent脱敏插件示例所需的宿主。示例EXE、SDK和工作台需单独取得，并使用支持外部PII插件的FinSAFE构建。下面将示例EXE配置为第一个检测器。用合成号码`11010119900101123X`测试时，预期发送的当前文本变为`110XXX123X`。号码按18位格式匹配，不校验日期或校验码

<a id="构建和交付"></a>

**1 构建示例EXE**

在独立开发包`pii-plugins/`目录运行：

```powershell
cargo build --release -p finsafe-pii-redactor --locked
```

把生成的`finsafe-pii-redactor.exe`与`network-policy.example.yaml`、`apply_network_policy.py`放在固定宿主目录，附上`README.md`和`README-zh.md`。FinSAFE会启动EXE并提供IPC，无需手动运行插件守护进程

<a id="完整替换网络配置"></a>

**2 核对整段网络配置**

先找到本次安装实际使用的程序与配置目录，确认已准备的`candidate.yaml`和`effective.yaml`均存在，将两份文件另存一套恢复副本。脚本默认目录`C:\ProgramData\FinSAFE\config`不会查询活动配置。不要把模板应用到无关的Agent插件实例

打开随包模板，把现有较窄的目标范围和自定义内容设置写回模板。脚本替换的是Candidate中**整个`policy.network`映射**，其余策略字段和文件内容保留。`network:`应比已有`policy:`多缩进两个空格：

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

`endpoints: ["*.*"]`范围很宽。模板启用代理、TLS终止、原文留存和16MiB正文上限。HTTPS还需要受信任的证书、支持的格式和实际经过Inspector的请求，普通HTTP无需TLS。发送前脱敏不会删除本地留存原文

只执行`plugins`第一项。第一项未命中或出错时也不会调用后续项，不为它们创建worker或启动EXE。若改用内置检测，将第一项替换为：

```yaml
plugins:
  - id: builtin-pii
    detector: pii
    on_finding: warning
    categories: [global.email, cn.resident_id]
```

每项有`id`、`detector`和`on_finding`。内置检测用`categories`，外部检测用`executable`、`timeout_ms`和`allow_rewrite`。超时针对插件启动和调用，有效改写还须允许应用到原字段。命中时`warning`允许发送，`approval_required`等待产品审批，`block`或拒绝审批停止该请求

<a id="应用插件配置"></a>

**3 应用模板**

在插件目录运行以下命令，先把两条示例路径换成本次安装的EXE和配置目录：

```powershell
python -m pip install PyYAML
python .\apply_network_policy.py --finsafe "C:\YourFinSAFE\finsafe.exe" --config-dir "C:\YourFinSAFEConfig"
```

脚本用PyYAML读取模板，将第一个外部插件的相对EXE路径按脚本目录解析，绝对路径保持原样。每次运行都覆盖Candidate与Effective的同名`.yaml.bak`，再写Candidate、调用`config materialize --on-conflict replace`生成Effective，最后调用`app tls-inspector --refresh`

<a id="脚本怎样生效"></a>

**4 确认Inspector采用新设置**

生成或刷新出错时脚本立即停止，没有自动重试或回滚。若在保存Candidate后生成失败，Candidate已被改写；保留原始错误和备份，核对Effective的目标与第一项插件，再决定是否重试。还原时按本安装的生成和刷新流程应用恢复副本

刷新只把内容配置交给已有Inspector；如果没有运行，刷新会报告状态，下一次受支持的保护启动才加载配置。正在处理的请求沿用旧设置。脚本不启动Inspector、不安装证书，也不授权。仅改PII且网络权限不变时，Windows权限授权摘要保持不变；启用TLS检查或扩大端点范围可能需要按原安装流程授权

<a id="验证受保护应用"></a>

**5 检查实际送达**

按[产品接入](../../docs/integration-zh.md)先运行`cargo test -p finsafe-pii-redactor --lib --locked`和开发宿主，查看`example.cn_resident_id`、修改与预览。然后用直连对照保存发送JSON、接收正文、请求头、测试ID和SHA-256。确认正常后，再用准备好的代理配置启动受保护PowerShell，校验该会话注入的`HTTP_PROXY`，向允许的本机接收端发送干净文本、当前用户消息和带前一条助手参数的工具结果

在允许改写的告警模式下，对照接收端各字段检查当前号码是否脱敏、较早历史是否保留。路径通过后才在目标Agent中复测，记录版本与实际请求路线。测试阻断时，保留对应命中、客户端状态或错误，确认干净对照送达且接收端没有命中试次的ID。测试后用Ctrl+C停止接收端；移除示例配置项，重新生成并刷新。若还有其他条目，新的第一项成为有效插件。保留共享证书、授权及留存状态

> **限制**
>
> - 检测失败、超时或格式不适用时，原文仍可能转发。内置和外部插件都要解码、回填并编码；原gzip请求即使没有修改也会重新压缩，编码失败返回HTTP错误，不会改发原文
> - 显式HTTP步骤依据[Windows v0.11.84发布](https://github.com/finogeeks/finsafe/releases/tag/v0.11.84)。缺少会话代理或干净对照失败时先查配置与连接。[PII交付与审批记录](../../../docs/zh-CN/reference/pii-delivery-2026-12-07.md)没有完成这一安装的端到端脱敏、阻断、HTTPS或真实Agent验收
