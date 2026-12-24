---
pageType: record
---

# Linux AI 沙箱测试：Docker CLI 结果与限制（2026-12-03）

<a id="linux-个人-cli-验证--2026年12月3日"></a>

[English](../../en/reference/linux-verification-2026-12-03.md) · [证据索引](verification.md) · [自检指南](../protection/verify.md)

这组Linux AI沙箱测试在Mac上的privileged Docker Desktop中测量FinShield个人CLI `run`，不是带Landlock的原生Linux服务器。工作区外的绑定挂载写入被拒绝。未声明目录和自定义位置合成凭据的**读取成功**。`self-confine` 因 Landlock 只部分生效而 fail-closed。客户机中没有已登录的 Linux Agent CLI。同一客户机上测量了固定 1 MiB 启动/文件负载。这些数字含 Apple Silicon 上的 linux/amd64 模拟，不能当作原生 x86_64 开销引用。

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

客户机未安装 Linux 版 Codex、Hermes、Claude、OpenCode 或 agy。Mac 上的 Codex 0.152.0 是 Mach-O，不能在此运行。所列的入口 `finsafe codex` 在客户机 fail-closed：`landlock policy was only partially enforced`。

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

## 同日补充：公开 linux-x64 归档

2026年12月3日稍后，同一公开 v0.11.85 linux-x64 归档（`finsafe 0.11.48`）再次在特权 Docker Desktop、内核 7.0.12-linuxkit、`--platform linux/amd64` 下重跑。这些行修正操作探测，**不**给该客户机补上 Landlock。

| 操作 | 观察结果 | 独立核对 |
| --- | --- | --- |
| Overlay helper 叠在 Docker overlay2 上 | 最初 `overlay_functional: no` | 不能在 overlay2 上再叠一层 overlay |
| Overlay helper 且 `TMPDIR` 在 tmpfs 上 | `overlay_functional: yes`；helper 报告 overlay mounted | 暂存目录是 tmpfs，不是 overlay2 |
| 内置 deny-read `~/.ssh/id_rsa`（文件不存在） | 该路径未进入 deny-read 层 | 必须先创建合成文件，后续拒绝检查才有效 |
| 内置 deny-read 已存在的 `~/.ssh/id_rsa` | 读取被拒（`Permission denied`） | 标准输出无合成标记 |
| 工作目录**内**的未声明自定义凭据 | 读取成功 | 该路径在已声明工作树内，不是区外拒绝 |
| 向 `network: host` 的 `run` wrapper 发 SIGTERM | 子进程仍在运行 | 宿主网络不会强制 `--die-with-parent` |
| 向 `network: none` 的 `run` wrapper 发 SIGTERM | wrapper 与子进程均退出 | `network: none` 使用 `--unshare-net` 和 `--die-with-parent` |
| `self-confine`／Landlock／`seccomp_functional` | 仍 fail-closed 或 `probe` 为 no | 挂上 `securityfs` 后，**amd64** 公开二进制仍报告无 Landlock |

该 amd64 客户机里 `apt-get` 和 Claude Linux 安装脚本在 qemu-user 下卡住后被停止。这不是 Agent 通过或失败。

## 同日补充：本机 aarch64 Docker（另一份二进制）

公开 linux-x64 包是 x86_64。同一 linuxkit 内核上，接着使用 **本机 aarch64** 特权容器（`finsafe-unix-linux-test:dev`，Ubuntu 24.04，`seccomp=unconfined`，`cgroupns=private`）。执行 `mount -t securityfs securityfs /sys/kernel/security` 后，`/sys/kernel/security/lsm` 含 `landlock`。带 `LANDLOCK_CREATE_RULESET_VERSION` 的 `landlock_create_ruleset` 返回 ABI **8**。

该容器中的 CLI 是 unix 工作区调试二进制 **`finsafe 0.9.105`**，以及配套 helper、supervisor、landlock-shim。**不是公开 0.11.48 linux-x64 归档。** 不要把这些 Landlock 行套到公开 x64 包上。

| 操作 | 观察结果 | 独立核对 |
| --- | --- | --- |
| `probe` | `landlock: yes (ABI v8)`；`overlay_functional: yes`；`cgroup_functional: yes`；`seccomp_functional: no` | Overlay 使用 tmpfs 暂存；cgroup slice 已委派 |
| 工作区写入；工作区外写入 | 允许写入；区外写入被拒 | 标记文件存在／不存在 |
| 内置 `~/.ssh/id_rsa` deny-read | 被拒绝 | 无合成标记 |
| 工作目录**内**的未声明自定义凭据 | 读取成功 | 夹具错误：文件在工作目录下 |
| 工作目录**外**的未声明自定义凭据 | 读取被拒；landlock shim `fully_enforced: true` | 无合成标记 |
| `network: none` | curl 6 或 7 | 无下载正文 |
| `self-confine -- /bin/echo probe` | 打印 `probe` | broker exec 完成 |
| `self-confine` 读 `~/.ssh/id_rsa` | 被拒绝 | 无合成标记 |
| `self-confine` 向工作区外写入 | 被拒绝；文件不存在 | 主机核对路径 |
| `run` 下 Codex CLI `--version` | 打印 `codex-cli 0.173.0` | 客户机 npm 安装，不是 Mac 二进制 |
| `run` 下 Claude Code `--version` | 打印 `2.1.335 (Claude Code)` | 客户机安装程序；不是完整 Agent |
| Hermes CLI | 未启动 | 上游无 `v0.21.0` 标签；客户机缺少 `python3-venv` |
| Codex／Claude／Hermes 一次性 LLM | 无标记 | 客户机没有 Agent 登录。Claude 在策略未声明可写 `/tmp` 时还遇到 `EROFS` |

即使 Landlock ABI 8 可用，linuxkit 上 `seccomp_functional` 仍为 no。该容器仍是 Docker Desktop，不是原生 Linux 服务器。

## 配置生效

**公开 0.11.48 linux-x64** 客户机、同一发布包和可执行文件上的后续试验测量：保存 wrapper YAML 后何时生效。修改入口是传给 `finsafe --policy` 的文件。`prepare` 仅用于 Windows。`finsafe-helper`、`finsafe-supervisor` 和 `finsafe-landlock-shim` 与主程序放在一起。完成文档中的 cgroup 委派后 `cgroup_functional` 为 true。Landlock 仍不可用。`fully_enforced` 仍为 `false`。`fallback_used=false`。该生效序列未使用 Agent CLI。

| 步骤 | 观察 |
| --- | --- |
| `run` 下目标可写 | 源文件读取、工作区写入和目标写入完成（inner 0）。digest `c905699d83f545078147652c7b8e4b4a7e028d391b25ee054e57d5b5f7031478`。配置为 `linux-desktop-isolated` |
| 保存同一文件，保留旧 `run` | 只把目标路径改为 `read_only_paths` 后，已运行进程仍能写入（inner 0） |
| 用该文件重新 `run` | digest `703495d0cc95240016df171f488bd9f87392daed8f57e3a90791b34d227deb6e`。目标可读。目标写入失败，错误为 `Read-only file system`（inner 2）；原始标记 SHA-256 未变。工作区仍可写 |
| 未声明的已有夹具 | **读取成功**（`FINSHIELD102-DENY-ok`，inner 0）。不能当作 deny-read 通过 |
| 隔离的无效 YAML | wrapper 退出码 2，`YAML syntax error: did not find expected ',' or ']'`。没有子进程文件。用上一份有效策略重新启动后恢复 |
| `self-confine` | 每次启动都 fail-closed：wrapper 退出码 3，`landlock policy was only partially enforced`。broker 命令未运行 |

读者步骤见[配置生效](../protection/configuration.md#macos-与-linux-个人-cli)。该公开 x64 客户机上 Landlock／seccomp 仍不可用，`self-confine` 失败关闭。本机 aarch64 **0.9.105** 的 Landlock ABI 8 另行记录，不是本包。

## 2026 年 12 月 4 日：公开文件访问与自有接收端 `run` 步骤 {#december-4-run-procedures}

同一台外层 Mac、Docker Desktop 29.7.2、特权 `--cgroupns private` `--security-opt seccomp=unconfined` `--platform linux/amd64`、Ubuntu 24.04.5、内核 **7.0.12-linuxkit**、公开 [v0.11.85](https://github.com/finogeeks/finsafe/releases/tag/v0.11.85) `finshield-0.11.85-linux-x64.tar.zst`（SHA-256 `496aa373…f90e`），内含 `finsafe 0.11.48` 及匹配的 helper、supervisor、landlock-shim。命令来自[文件访问](../protection/file-access.md)和[自有接收端](../protection/network-pii.md#在-macos-或-linux-检查自有接收端)的替换路径步骤。未做 Agent 登录、模型任务或 `self-confine`。这仍是 Mac 上的 Docker，不是带 Landlock 的原生主机。

第一次启动时调用 shell 仍在根 cgroup。每次 `run` 都以 wrapper 退出码 3 失败：`cgroup-create: enable controllers ["memory", "pids", "cpu"] in /sys/fs/cgroup/cgroup.subtree_control: Device or resource busy`。普通基线与 after-none curl 仍返回 `FINSHIELD-NETWORK-CHECK`；受保护的 host／none 尝试未启动。该组结果为 INCONCLUSIVE，不是策略拒绝通过。该次 `probe`：bubblewrap 0.9.0 就绪，`cgroup_functional: true`，无 Landlock，`seccomp_functional: false`，`overlay_functional: false`。

把进程迁到 `/sys/fs/cgroup/init`，在根和 `/sys/fs/cgroup/finsafe.slice` 上启用 `cpu memory pids`，并将 `FINSAFE_HELPER_ALLOWED_CGROUP_ROOT` 指向该 slice 后，**公开**策略无需额外 `/lib` 路径即可启动。`doctor` 仍警告 `helper_cgroup_probe_failed`、`helper_overlay_probe_failed` 和 `landlock_unavailable`；`run` 仍创建了 `/sys/fs/cgroup/finsafe.slice/wrapper-*`。Landlock 仍为 `fully_enforced: false`。Profile `linux-desktop-isolated`，`fallback_used=false`。

| 操作 | 观察到的 `run` 结果 | 独立检查 |
| --- | --- | --- |
| 工作目录创建／读取 | 内部退出码 0；打印 `allowed` | 宿主 `checkFixture` PASS |
| 只读读取 | 内部退出码 0；打印 `reference-original` | 原始字节未变 |
| 只读覆盖 | 内部退出码 2；`Read-only file system` | 原始字节未变 |
| 只读删除 | 内部退出码 1；`Read-only file system` | 文件仍在 |
| 未声明自定义敏感路径读取 | **读取成功**（`synthetic-not-a-key`，内部退出码 0） | 保留无 Landlock 限制；不是 deny-read 通过 |
| 宿主 `checkFixture` 篡改／缺失 | 按预期 FAIL | 已恢复夹具 |
| 自有接收端 | 普通基线、受保护 `network: host` 与普通 after-none 均返回 `FINSHIELD-NETWORK-CHECK`，且接收日志有对应行。受保护 `network: none` 内部 curl **7**，无 `trial=none` 日志行 | cgroup 委派后该回环对照 PASS |
| 清理 | 点名文件删除成功。`run` 还留下 `.env`、`.env.local`、`.env.production` 拒读掩码和 `.cache`，加上多余哨兵文件，因此工作目录 `rmdir` 停止 | 已检查多余文件；未增加递归删除 |

本次补充的 `self-confine` 为 NOT RUN。公开 linux-x64 的 Landlock 与 Linux Agent LLM 任务仍未执行。

## 证据与清理

此处公开经过处理的分类、错误和方法。客户机原始日志留在本地。补充测试容器使用 `docker run --rm`。未公布凭据、家目录路径或私有跟踪链接。公开 linux-x64 归档在 amd64 linuxkit 上仍无 Landlock。本机 aarch64 的 Landlock 行只适用于点名的 **0.9.105** unix CLI。完整 Linux Agent LLM 任务仍未执行。
