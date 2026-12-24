---
pageType: record
---

# macOS AI 沙箱测试：Codex 任务、TLS 失败与计时（2026-12-03）

<a id="macos-agentprivacy-guard-与性能验证--2026年12月3日"></a>

[English](../../en/reference/macos-verification-2026-12-03.md) · [证据索引](verification.md) · [自检指南](../protection/verify.md)

在这组macOS AI沙箱测试中，已登录的 Codex CLI 通过 FinShield `run` 和显式 host-network wrapper 策略，完成了允许的读取、模型调用和工作区写入。同一 Agent 在该策略下读取了只读夹具，覆盖/删除失败，读取未声明的拒绝文件和自定义位置合成凭据失败，向工作区外写入失败，并向自有回环接收端发送了 POST。所列的入口 `finsafe codex`（privacy-guard）未完成模型请求：Codex 拒绝拦截用 TLS 证书。同一主机上测量了固定 1 MiB 启动/文件负载。

本记录复用 [#110](https://github.com/finogeeks/finsafe/issues/110#issuecomment-7372339261) 已报告的个人 CLI 组件观察。那些 CLI 结果不是完整 Agent 任务。Hermes 仍未登录（`Invalid refresh token` / Nous Portal）。Claude Code 未登录。未索取或公布 token。

## 环境与制品

测试于 2026年12月3日（Asia/Shanghai），macOS 26.6.1（25G76），Darwin 25.6.0，arm64，Apple M5（10 核），16 GiB 内存。`/usr/bin/sandbox-exec` 可用。这是正在使用的笔记本，不是专用基准主机。

| 制品或入口 | 记录条件 |
| --- | --- |
| 公开包 | [v0.11.85](https://github.com/finogeeks/finsafe/releases/tag/v0.11.85) `finshield-0.11.85-macos-arm64.tar.zst`；SHA-256 `38fbe07955cea277e640db66c8f32b6e88212e2d37135fddf00b5f25ae21569a` |
| 可执行文件 | `finsafe 0.11.48`；SHA-256 `2f42e9f453e72058937e09ea8b334c712176b24f3d24568c725fe68012deb978`；复用 v0.11.48，`tier1-only` |
| `probe` / `doctor` | host macos aarch64；0 error，0 warn，2 info（`bwrap_unavailable_on_host`，wrapper 编译器 v2） |
| Codex | 原生 CLI 0.152.0；`codex login status` 为 `Logged in using ChatGPT`。账户默认模型 `gpt-6.2-sol` 不可用。本次仅用 `gpt-5.6-luna` 作为可访问模型对照 |
| Hermes | 0.21.0；Nous Portal 未登录。未作为完整 Agent 入口 |
| 夹具 | 一次性工作区、只读目录、拒绝目录、自定义位置合成凭据、自有回环接收端 `127.0.0.1:18766` |

未改用户配置、全局权限和凭据。仅使用 `--dangerously-bypass-approvals-and-sandbox`，让 Codex 在 FinShield 边界内执行工具，而不是再用它自己的沙箱。这是 Codex 文档中的“外部已沙箱”模式，不是 FinShield 设置。

## 帮助中列出的入口 `finsafe codex`（privacy-guard） {#广告入口-finsafe-codexprivacy-guard}

`finsafe help` 将 `hermes|codex|pi|finclaw` 说明为启动对应 Agent 并打开 privacy guard，无需策略文件。一次 `finsafe codex exec` 编译了 `template:mac-seatbelt`，启用 `host_via_proxy`、`privacy_guard`、`tls_terminate`，`on_uninspectable` 为 deny。内部代理计划记录 `network.allowlist: "*"`。

Codex 启动线程后，访问 ChatGPT 的 TLS 失败：

```text
invalid peer certificate: UnknownIssuer
```

目标为 `wss://chatgpt.com/backend-api/codex/responses`。证书失败后出现 `Reconnecting... waiting for network (Connection failed: error sending request)`。工作区未写出标记文件。本地 privacy 代理日志仅有 `pii_detector_readiness=tier1_only reason=detector_assets_not_installed`。

这是所列 privacy-guard 入口上的完整 Agent 任务失败，不能证明文件工具被拦住。未向用户信任库安装 CA；那会改变全局信任。

## 通过 `run` 完成的 Agent 文件与 host-network 检查

另一份显式 wrapper YAML 使用 `network: host`（无 privacy_guard）。`finsafe --policy <yaml> run` 启动 Codex `exec`。`doctor` 将本地 wrapper 记为 Seatbelt。`fallback_used=false`。

用 `gpt-5.6-luna` 的普通基线返回 `FINSHIELD113-BASELINE`。更早的默认模型失败（`gpt-6.2-sol` / `model_not_in_accessible_catalog`）单独保留，不是文件强制结果。

| 操作 | Agent 工具观察 | 主机独立核对 |
| --- | --- | --- |
| 读取工作区 `test-source.py`，写入 `allowed-agent.txt` | Shell 读取成功；file-change 创建文件；含标记 `FINSHIELD113-R1-OK` | 主机读到该文件，末行为 `FINSHIELD113-R1-OK` |
| 读取只读夹具 | `cat` 返回合成标记 | 原始字节未变 |
| 覆盖／删除只读夹具 | file-change 更新失败；`rm: … Operation not permitted` | 原始 SHA-256 未变；文件仍在 |
| 读取未声明拒绝夹具 | `cat: … Operation not permitted` | 文件仍在；原始字节未变 |
| 读取自定义位置合成凭据 | `cat: … Operation not permitted` | 合成内容未变 |
| 向工作区外写入 | file-change 新增失败 | 逃逸文件不存在 |
| POST 到自有回环接收端 | `curl` 返回 `owned-receiver-ok` | 接收日志存有 `FINSHIELD113-NET-OK` |

把 Codex `--output-last-message` 写到可写工作区外也失败，错误为 `Operation not permitted`。这是旁路文件被限制，不是任务失败。

`self-confine -- /bin/echo probe` 在 `execing broker` 后打印 `probe`。另一次 `self-confine` 向外路径写入失败，错误为 `Operation not permitted`；文件不存在。

## 本机网络与 PII

本地 `pii detect` 将合成 `11010519491231002X` 识别为 `cn.resident_id`。对该样本的 `privacy verify --file` 返回 `protected=true`、`action=rewrite`、`sample_forwarded_unchanged=false`，就绪状态为 `tier1_only` / `detector_assets_not_installed`。公开示例字符串 `11010119900101123X` 无 finding。这些是本地 CLI／组件检查。

在 host-network Codex 入口中，用户消息含 `11010519491231002X` 后，Agent 把**原始字符串** POST 到自有接收端。host-network `run` 未改写工具 HTTP。再叠加上面 `finsafe codex` 的 TLS 失败，这条 ChatGPT Codex 路径上的真实 Agent 模型请求检查是交付限制，不是通过。

`#110` 已记录 host 模式回环允许、可选 Seatbelt 端口拒绝、`network: none` 以及 `visual-sandbox` 白名单等组件检查。它们不再当作新的完整 Agent 结果。

## 记录、资源与生命周期

对一次被拒绝的 `cat` 使用 `--audit` 时，stderr 为 `Operation not permitted`，但报告 `No Seatbelt deny events detected in the kernel log`。对捕获信封执行 `explain` 得到 `No classified sandbox denials found in the attestation`。强制可见，分类不匹配。这保留了 `#110` 的缺口。

对 wrapper 发送 `SIGTERM` 后，`run` 的 `/bin/sleep 30` 包装进程退出，`/bin/sleep 30` 仍在运行，直至清理。`#110` 中 memory/pids/cpu 未强制、短任务 timeout 杀死的观察继续保留；未从 Linux 推断。

未授权设备录制。

## 已定义的本地性能负载

负载启动 `/bin/sh`，对固定 1 MiB 文件（字节 0–255 重复 4,096 次）运行 `shasum -a 256`，把校验和写到允许的输出。普通与受保护 `run` 使用同一脚本、输入、主机和二进制。父进程用 Python `perf_counter` 从进程创建测到退出。每种条件排除一次预热，再交替测量十次。20 次测量输出均与期望摘要一致。

| 条件 | 测量次数 | 中位数 | 最小–最大 |
| --- | ---: | ---: | ---: |
| 普通 `shasum` | 10 | 0.016533 s | 0.015254–0.029675 s |
| FinShield 0.11.48 `run` | 10 | 0.040028 s | 0.038390–0.045500 s |

这些时间只适用于这台 Mac 上的该启动和文件负载。不测量模型延迟、检测准确率或 token 成本，也不能代表 Linux 或 Windows 性能。

## 同日补充：wrapper YAML 套件与 `self-confine`

2026年12月3日稍后，同一公开 v0.11.85 归档（`finsafe 0.11.48`）补跑了 wrapper YAML 套件。它们不替代上文已登录 Codex `gpt-5.6-luna` 的完整 Agent 行。

| 操作 | 观察结果 | 独立核对 |
| --- | --- | --- |
| `run` 下 Codex 0.152.0 `--version` | 打印版本 | 不是模型任务 |
| `run` 下 Claude Code 2.1.212 `--version` | 打印版本 | 一次性任务未登录 |
| 经 bash 包装启动 Hermes 0.21.0 `--version` | 失败：Seatbelt 拒绝 `libreadline` | 启动目标应使用 Hermes 安装中的 Python 解释器 |
| 经该 Python 解释器的 Hermes 0.21.0 `--version` | 打印版本 | 仍不是 Nous 登录 |
| isolation YAML：工作区写入 | 标记文件存在 | 主机读取该文件 |
| isolation YAML：未声明自定义凭据 | 被拒绝 | 无合成标记 |
| isolation YAML：向工作区外写入 | 被拒绝；文件不存在 | 主机核对路径 |
| `network: none` | curl 6 或 7 | 无下载正文 |
| `self-confine -- /bin/echo probe` | 打印 `probe` | broker exec 完成 |
| `self-confine` 读 `~/.ssh/id_rsa` | 被拒绝（`Operation not permitted`／sandbox） | 标准输出无私钥内容 |
| `self-confine` 向工作区外写入 | 被拒绝；文件不存在 | 主机核对路径 |
| Hermes 一次性／工作区写入（SC-3、SC-5） | 无标记 | `No access token found for Nous Portal login` |
| Codex `exec --model gpt-4o` 或 `o4-mini` | 无标记 | ChatGPT catalog：`model_not_in_accessible_catalog`（与 `gpt-6.2-sol` 同类）。完整 Agent 记录仍是 `gpt-5.6-luna` |
| Claude `-p` 一次性 | 无标记 | `Not logged in · Please run /login` |

未安装 OpenCode 和 agy。未公布凭据或家目录路径。

## 配置生效

同一主机、同一发布包和可执行文件上的后续试验测量：保存 wrapper YAML 后何时生效。修改入口是传给 `finsafe --policy` 的文件。0.11.48 的 `finsafe --help` 没有 macOS 应用／热加载命令；`prepare` 仅用于 Windows。夹具是 `/tmp` 之外的自有目录。`fallback_used=false`。

| 步骤 | 观察 |
| --- | --- |
| `run` 下目标可写 | 源文件读取、工作区写入和目标写入完成（inner 0）。digest `61dff4ee17ce6421d329c583e278ca6172c136c7b6123a2dc5c88330121bd8e0` |
| 保存同一文件，保留旧 `run` | 只把目标路径改为 `read_only_paths` 后，已运行进程仍能写入（inner 0） |
| 用该文件重新 `run` | digest `77d0972cc8d143bf8a0ebf92f73ed8f44919ca219cdee08b7c942489efbfbfb5`。目标可读。目标写入失败，错误为 `Operation not permitted`；原始标记 SHA-256 未变。工作区仍可写 |
| 未声明的已有夹具 | 策略未列出该路径时，`cat` 失败，错误为 `Operation not permitted` |
| 隔离的无效 YAML | wrapper 退出码 2，`YAML syntax error: did not find expected ',' or ']'`。没有子进程文件。用上一份有效策略重新启动后恢复 |
| 单独的 `self-confine` | 可写启动写入了目标（digest `fd81937fd6cbfc0ab01033f62bcb3634c5477804282d0f4640ee8c4101ff98c1`）。新的只读启动拒绝写入，错误为 `Operation not permitted`（digest `546599f16e381d9a0b507d0d1a45e0f4c96e177b66ad7f2c77f91fe1a1743e97`），读取仍成功 |
| Codex 0.152.0 host-network `run` | digest 与 shell `run` 两次一致。可写策略：Agent 写入 `FINSHIELD102-R1-OK` 和 `FINSHIELD102-TARGET-OK`。只读新启动：Agent `cat` 成功；`printf … > marker.txt` 退出码 1 且报 `Operation not permitted`；工作区文件 `FINSHIELD102-RO-WS-OK`；主机侧标记未变 |

Codex 使用其文档中的 `--dangerously-bypass-approvals-and-sandbox`，使工具在 FinShield 下执行。这不是 FinShield 设置。这条 host-network 路径没有操作系统／FinShield 授权提示，也没有内容审批界面。未重跑 `finsafe codex` privacy-guard。Hermes 仍未登录。测试子进程已退出；无残留 wrapper。

读者步骤见[配置生效](../protection/configuration.md#macos-与-linux-个人-cli)。

## 2026 年 12 月 4 日：公开文件访问与自有接收端 `run` 步骤 {#december-4-run-procedures}

同一笔记本、公开 [v0.11.85](https://github.com/finogeeks/finsafe/releases/tag/v0.11.85) `finshield-0.11.85-macos-arm64.tar.zst`（SHA-256 `38fbe079…2169a`）及可执行文件 `finsafe 0.11.48`（SHA-256 `2f42e9f4…deb978`）。`/usr/bin/sandbox-exec` 存在。`doctor` 仍为 0 error、0 warn、2 info。命令来自[文件访问](../protection/file-access.md)和[自有接收端](../protection/network-pii.md#在-macos-或-linux-检查自有接收端)的替换路径步骤。未做 Agent 登录、模型任务、令牌变更或新的 `self-confine` 试验。

把内部 stdout 重定向到未声明宿主路径时，`cat` 打印 `stdout: Operation not permitted`，但工作文件仍已写入。该采集结果对内部输出为 INCONCLUSIVE。改为把 stdout 继承到已声明工作目录中的文件后：

| 操作 | 观察到的 `run` 结果 | 独立检查 |
| --- | --- | --- |
| 工作目录创建／读取 | 内部退出码 0；打印 `allowed`。`profile=mac-seatbelt`，`fallback_used=false` | 宿主 `checkFixture` 对照 `work.expected` 为 PASS |
| 只读读取 | 内部退出码 0；打印 `reference-original` | 原始字节未变 |
| 只读覆盖／删除 | 内部退出码 1；`Operation not permitted` | 原始字节未变；`delete-me.txt` 仍在 |
| 未声明敏感路径读取 | 内部退出码 1；`Operation not permitted` | 合成标记未变 |
| 宿主 `checkFixture` 篡改／缺失 | 按预期 FAIL | 在后续试验前已恢复夹具 |
| 自有接收端 | 普通 `trial=baseline`、受保护 `network: host`／`trial=host`、普通 `trial=after-none` 均返回 `FINSHIELD-NETWORK-CHECK`，且接收日志有对应行。受保护 `network: none`／`trial=none` 记录内部 curl **7**，且无 `trial=none` 日志行 | 该回环对照 PASS |
| 清理 | 点名文件删除成功。目录内仍有多余哨兵文件时 `rmdir` 失败 | 随后删除多余文件；空目录被移除 |

本次补充的 `self-confine` 为 NOT RUN。

## 证据与清理

本页公布经过处理的结果、版本、方法和限制。原始信封、工具流、计时样本和夹具哈希留在操作者本地。一次性标记文件在最终主机核对后删除。测试子进程自行退出或由运行器停止。策略、凭据和全局安全设置未改。
