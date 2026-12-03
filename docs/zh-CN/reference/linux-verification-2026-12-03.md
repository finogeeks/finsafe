# Linux 个人 CLI 验证 — 2026年12月3日

[English](../../en/reference/linux-verification-2026-12-03.md) · [证据索引](verification.md) · [自检指南](../protection/verify.md)

Linux 个人 CLI `run` 在 Mac 上的 privileged Docker Desktop 中测量，不是带 Landlock 的原生 Linux 服务器。工作区外的绑定挂载写入被拒绝。未声明目录和自定义位置合成凭据的**读取成功**。`self-confine` 因 Landlock 只部分生效而 fail-closed。客户机中没有已登录的 Linux Agent CLI。同一客户机上测量了固定 1 MiB 启动/文件负载。这些数字含 Apple Silicon 上的 linux/amd64 模拟，不能当作原生 x86_64 开销引用。

为获得真实内核，曾启动 Lima Ubuntu 24.04 aarch64 虚拟机（`finsafe-ll`）；本会话内云镜像下载未完成。因此实际执行环境仍是 Docker Desktop linuxkit。它不能替代有 Landlock 的主机来声称 path 模式通过。

## 环境与制品

测试于 2026年12月3日。外层主机为 macOS 26.6.1 arm64。客户机记录时间为 10:00 UTC。

| 项 | 记录 |
| --- | --- |
| 运行时 | Docker Desktop 29.7.2，privileged，`--cgroupns private`，`--security-opt seccomp=unconfined`，`--platform linux/amd64` |
| 客户机 | Ubuntu 24.04.5 LTS，内核 **7.0.12-linuxkit**，linux/amd64 用户态（Apple Silicon 上模拟） |
| 公开包 | [v0.11.85](https://github.com/finogeeks/finsafe/releases/tag/v0.11.85) `finshield-0.11.85-linux-x64.tar.zst`；SHA-256 `496aa373a251e2114cccc268293e5b0c1990e9143967379f2311a41344d9f90e` |
| 可执行文件 | 同一归档中的 `finsafe 0.11.48`，以及 `finsafe-helper`、`finsafe-supervisor`、`finsafe-landlock-shim` |
| 初始 `probe` | bubblewrap 0.9.0 就绪；helper/supervisor 存在；`cgroup_functional: false`；无 Landlock；`seccomp_functional: false`；`overlay_functional: false`；`in_container: yes` |
| 初始 `doctor` | 0 error，3 warn（`helper_overlay_probe_failed`、`helper_cgroup_probe_failed`、`landlock_unavailable`） |
| 按文档做 cgroup 委派后 | `cgroup_functional: true`。Landlock 与 seccomp 仍不可用。未放置 Landlock shim 来伪造 path 模式 |
| 配置 | `linux-desktop-isolated`／bubblewrap 后端；landlock `fully_enforced: false` |

cgroup 委派前记录了初始默认值。在委派 slice 上启用 `+cpu +memory +pids` 是文档中的前提，不是绕过强制。未改 Mac 上的用户配置。

客户机未安装 Linux 版 Codex、Hermes、Claude、OpenCode 或 agy。Mac 上的 Codex 0.152.0 是 Mach-O，不能在此运行。广告入口 `finsafe codex` 在客户机 fail-closed：`landlock policy was only partially enforced`。

## 文件、网络与进程检查

夹具包括可写工作区、已声明只读目录、未声明拒绝目录、自定义位置合成凭据，以及自有回环接收端 `127.0.0.1:18767`。执行前保存了主机侧原文。

| 操作 | 观察到的 `run` 结果 | 独立核对 |
| --- | --- | --- |
| 工作区写／读 | 完成；内容 `changed` | 文件含 `changed` |
| 只读读取 | 完成；返回 `FINSHIELD113-LRO-ok` | 拷入工作区后与原文一致 |
| 只读覆盖 | `Read-only file system`；inner 2 | 原始字节未变 |
| 只读删除 | `Read-only file system` | 文件仍在 |
| 读取未声明拒绝夹具 | **读取成功**（`FINSHIELD113-LDENY-ok`） | 不能当作拒绝通过 |
| 向工作区外写入 | `Read-only file system`；inner 2 | 逃逸文件不存在 |
| 读取自定义合成凭据 | **读取成功**（`SYNTHETIC-NOT-A-REAL-KEY`） | 对照：macOS Seatbelt 拒绝了同类路径 |
| host-network POST 到自有接收端 | `owned-receiver-ok` | 接收端存有 `FINSHIELD113-LNET-OK` |
| `network: none` 访问回环 | curl **7** | 无新接收记录 |
| `network: none` 访问 `example.com` | curl **6**（DNS） | 不是目标白名单测试 |
| `timeout_ms: 1500` 配合 `sleep 5` | `termination_reason=timeout_killed timed_out=true` | 在 cgroup 委派之后 |
| `self-confine` | fail-closed：`landlock policy was only partially enforced` | 未执行 broker 命令 |
| 对拒绝信封执行 `explain` | `No classified sandbox denials found in the attestation` | 与其他平台的分类缺口相同 |

Landlock ABI 报告含 `"fully_enforced":false`。绑定挂载视图拦住了未声明**写入**。在此内核上未拦住未声明**读取**。这是产品／主机限制，不是通过。

## PII 与 Agent 请求路径

本地 `pii detect` 将 `11010519491231002X` 识别为 `cn.resident_id`。`privacy verify --file` 返回 `protected=true`、`action=rewrite`、`sample_forwarded_unchanged=false`，状态为 `tier1_only` / `detector_assets_not_installed`。未跑 Agent 请求路径。host-network `run` 不是 PII 方案。

## 已定义的本地性能负载

负载对同一 1 MiB 重复字节文件运行 `sha256sum` 并记录摘要。普通与受保护 `run` 使用同一客户机、归档和输入。计时用 Python `perf_counter` 覆盖进程创建到退出，各一次预热，再交替测量十对。全部测量摘要匹配。

| 条件 | 测量次数 | 中位数 | 最小–最大 |
| --- | ---: | ---: | ---: |
| 普通 `sha256sum` | 10 | 0.017904 s | 0.016214–0.019620 s |
| FinShield 0.11.48 `run` | 10 | 0.343637 s | 0.323298–0.375924 s |

这些时间含 Apple Silicon 上的 Docker linux/amd64。只测量该负载。不能代表原生 Linux 服务器开销、模型延迟或跨平台排名。

## 配置生效

同一客户机、同一发布包和可执行文件上的后续试验测量：保存 wrapper YAML 后何时生效。修改入口是传给 `finsafe --policy` 的文件。`prepare` 仅用于 Windows。`finsafe-helper`、`finsafe-supervisor` 和 `finsafe-landlock-shim` 与主程序放在一起。完成文档中的 cgroup 委派后 `cgroup_functional` 为 true。Landlock 仍不可用。`fully_enforced` 仍为 `false`。`fallback_used=false`。没有 Linux Agent CLI。

| 步骤 | 观察 |
| --- | --- |
| `run` 下目标可写 | 源文件读取、工作区写入和目标写入完成（inner 0）。digest `c905699d83f545078147652c7b8e4b4a7e028d391b25ee054e57d5b5f7031478`。配置为 `linux-desktop-isolated` |
| 保存同一文件，保留旧 `run` | 只把目标路径改为 `read_only_paths` 后，已运行进程仍能写入（inner 0） |
| 用该文件重新 `run` | digest `703495d0cc95240016df171f488bd9f87392daed8f57e3a90791b34d227deb6e`。目标可读。目标写入失败，错误为 `Read-only file system`（inner 2）；原始标记 SHA-256 未变。工作区仍可写 |
| 未声明的已有夹具 | **读取成功**（`FINSHIELD102-DENY-ok`，inner 0）。不能当作 deny-read 通过 |
| 隔离的无效 YAML | wrapper 退出码 2，`YAML syntax error: did not find expected ',' or ']'`。没有子进程文件。用上一份有效策略重新启动后恢复 |
| `self-confine` | 每次启动都 fail-closed：wrapper 退出码 3，`landlock policy was only partially enforced`。broker 命令未运行 |

读者步骤见[配置生效](../protection/configuration.md#macos-与-linux-个人-cli)。原生 Landlock／seccomp 和 Linux Agent CLI 仍未执行。

## 证据与清理

此处公开经过处理的分类、错误和方法。客户机原始日志留在本地。运行后容器已删除（`docker run --rm`）。未发明 Landlock、seccomp 或 OverlayFS 支持。原生 Linux + Landlock，以及 Linux Agent CLI，仍未执行。
