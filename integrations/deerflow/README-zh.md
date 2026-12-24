---
pageType: task
outline: false
---

<a id="deerflow-接入-finshield"></a>

# DeerFlow 本地沙箱与文件隔离：接入 FinShield

通过 `finshield-deerflow` Python provider，让 DeerFlow 的文件与命令操作在本机 FinShield 个人版运行时中执行。DeerFlow 负责 Agent 任务，适配器连接沙箱接口，具体能访问哪些本地资源由所选 FinShield 策略决定。

FinShield ≥ 0.12.9 · Python ≥ 3.12 · DeerFlow ≥ 2.3.0-dev

[English](https://github.com/finogeeks/finsafe/blob/main/integrations/deerflow/README.md)

## 先选本地沙箱和平台入口

DeerFlow 在[沙箱配置](https://github.com/bytedance/deer-flow/blob/main/config.example.yaml)中选择执行 provider。本页使用 `FinShieldSandboxProvider` 与本地运行时，和 Docker、云端沙箱是不同部署方式；Python 适配器与 FinShield 都要安装，再使用下方对应平台的配置。

| 平台 | 本地 FinShield 入口 | 记录与下一步 |
| --- | --- | --- |
| Windows x64 | 个人版独立安装及准备好的策略 | 已有真实模型 CLI 文件与产物记录；使用 Windows 页签 |
| macOS，Apple 或 Intel | 个人版 CLI 与本地 wrapper 策略 | Apple 芯片上已有真实模型 CLI 结果；教程包含两种处理器的安装路径 |
| Linux x86_64 | 个人版 CLI，以及主机需要的沙箱支持 | 已有 fixture/组件检查；真实模型的新用户 CLI 完整流程仍待补验 |

按策略把 DeerFlow 源码、Python 和配置保留为只读，把任务输出放到独立的可写数据目录。可写产物仍可修改或删除。`network: host` 不提供网站白名单，也不能用来判断请求已经做了 PII 检查。平台条件和结果见[配置与验证记录](https://finshield.finogeeks.club/zh-CN/reference/deerflow-integration-records.html)。

下方原有步骤用真实文件与产物核对结果：计算 5050、保存报告和 CSV，再读取检查。这个文件结果不代替网络、外部服务或交互 TUI 的单独验证。

<GuidePlatforms>

<div id="guide-panel-windows" role="tabpanel" aria-labelledby="guide-tab-windows" tabindex="0" data-guide-platform="windows">

## 1. 安装 Git 和 uv

在 PowerShell 安装 [Git](https://git-scm.com/install/windows) 和 [uv](https://docs.astral.sh/uv/getting-started/installation/)：

```powershell
winget install --id Git.Git -e --source winget
winget install --id astral-sh.uv -e --source winget
```

安装完成后，重新打开 PowerShell，继续下面的步骤。

## 2. 安装 FinShield

从[最新版本](https://github.com/finogeeks/finsafe/releases/latest)下载 `finshield-<版本>-x64-setup.exe` 并安装。在悬浮窗选择“开始准备”，确认 UAC，然后检查：

```powershell
& 'C:/Program Files/FinSAFE/finsafe.exe' --version
& 'C:/Program Files/FinSAFE/finsafe.exe' prepare check --yaml-path C:/ProgramData/FinSAFE/config/effective.yaml --json
```

准备检查的 `result` 应为 `same`。

## 3. 安装 DeerFlow 和适配器

```powershell
$root = Join-Path $env:LOCALAPPDATA 'FinSAFE\development\deerflow'
New-Item -ItemType Directory -Force -Path $root | Out-Null
uv python install 3.12 --install-dir "$root/python" --no-bin --no-registry
$python = (Get-ChildItem "$root/python/cpython-3.12*-windows-x86_64-none/python.exe" | Select-Object -First 1).FullName
git clone --depth 1 https://github.com/bytedance/deer-flow.git "$root/deer-flow"
Set-Location "$root/deer-flow"
uv sync --locked --project backend --python $python
uv pip install --python backend/.venv/Scripts/python.exe --index-url https://pypi.org/simple --upgrade "finshield-deerflow>=0.12.9"
& $python scripts/configure.py
```

## 4. 配置

打开 `config.yaml`，替换 `models` 和 `sandbox`，保留其余配置：

```yaml
models:
  - name: deepseek-v4
    use: deerflow.models.patched_deepseek:PatchedChatDeepSeek
    model: deepseek-v4-pro
    api_key: $DEEPSEEK_API_KEY
    timeout: 600.0
    max_retries: 2
    max_tokens: 8192
    supports_thinking: true
    supports_vision: false
    when_thinking_enabled:
      extra_body:
        thinking: {type: enabled}
    when_thinking_disabled:
      extra_body:
        thinking: {type: disabled}
sandbox:
  use: finshield_deerflow.provider:FinShieldSandboxProvider
  executable: C:/Program Files/FinSAFE/finsafe.exe
  effective: C:/ProgramData/FinSAFE/config/effective.yaml
  python: $DEER_FLOW_PYTHON
  shell: C:/Windows/System32/WindowsPowerShell/v1.0/powershell.exe
  request_timeout: 30
  bash_command_timeout: 600
```

## 5. 运行

回到刚才的 PowerShell 窗口，输入模型 key 并运行：

```powershell
$env:DEER_FLOW_PROJECT_ROOT = "$root/deer-flow"
$env:DEER_FLOW_CONFIG_PATH = "$root/deer-flow/config.yaml"
$env:DEER_FLOW_PYTHON = "$root/deer-flow/backend/.venv/Scripts/python.exe"
$env:DEER_FLOW_HOME = Join-Path $env:USERPROFILE 'Documents/FinShieldDeerFlow/local-data'
$modelKey = Read-Host 'DeepSeek API key' -AsSecureString
$env:DEEPSEEK_API_KEY = [System.Net.NetworkCredential]::new('', $modelKey).Password
uv run --no-sync --project backend deerflow --print '当前是 Windows PowerShell。请写 Python 脚本，用 python 实际运行，计算 1 到 100 的和。把 report.md 和 result.csv 保存到 /mnt/user-data/outputs，读取核对，再报告实际结果。'
```

结果应为 `5050`。在 `DEER_FLOW_HOME` 下打开 `users/default/threads/<会话ID>/user-data/outputs`，可以看到报告和 CSV。

</div>

<div id="guide-panel-macos" role="tabpanel" aria-labelledby="guide-tab-macos" tabindex="0" data-guide-platform="macos">

Apple 芯片和 Intel Mac 使用同一组命令，安装时自动选择对应版本。

## 1. 安装 Git 和 uv

打开终端，输入 `bash`。安装 [Git 命令行工具](https://git-scm.com/install/mac)：

```bash
xcode-select --install
```

完成弹窗中的安装，再安装 [uv](https://docs.astral.sh/uv/getting-started/installation/) 和 Python：

```bash
curl -LsSf https://astral.sh/uv/install.sh | sh
export PATH="$HOME/.local/bin:$PATH"
uv python install 3.12
```

## 2. 安装 FinShield

```bash
mkdir -p "$HOME/Downloads/finshield"
cd "$HOME/Downloads/finshield"
release_url=https://github.com/finogeeks/finsafe/releases/latest/download
curl -fL --max-time 120 -o SHA256SUMS "$release_url/SHA256SUMS"
arch=$(uname -m)
case "$arch" in
  arm64) target=aarch64-apple-darwin ;;
  x86_64) target=x86_64-apple-darwin ;;
esac
cli_archive=$(tr -d '\r' < SHA256SUMS | awk -v suffix="-$target.tar.zst" 'index($2, "finsafe-v") == 1 && substr($2, length($2) - length(suffix) + 1) == suffix {print $2; exit}')
curl -fL --max-time 120 -o "$cli_archive" "$release_url/$cli_archive"
tr -d '\r' < SHA256SUMS | awk -v name="$cli_archive" '$2 == name {print}' | shasum -a 256 -c -
tar -xf "$cli_archive"
mkdir -p "$HOME/.local/bin"
install -m 755 "${cli_archive%.tar.zst}/finsafe" "$HOME/.local/bin/finsafe"
"$HOME/.local/bin/finsafe" version
```

校验应为 `OK`，版本应符合上面的最低要求。

## 3. 安装 DeerFlow 和适配器

```bash
git clone https://github.com/bytedance/deer-flow.git "$HOME/deer-flow"
cd "$HOME/deer-flow"
make config
uv sync --locked --project backend --python 3.12
uv pip install --python backend/.venv/bin/python --index-url https://pypi.org/simple --upgrade "finshield-deerflow>=0.12.9"
backend/.venv/bin/python -c 'import sys; print(sys.base_prefix)'
```

记下输出的 Python 基础目录，下一步要用。

## 4. 配置

```bash
mkdir -p "$HOME/.config/finsafe/policies" "$HOME/.local/share/deerflow-finshield"
```

把以下内容保存到 `~/.config/finsafe/policies/deerflow.yaml`。将 `YOUR_USER` 换成用户名，把上一步的 Python 基础目录加到 `read_only_paths`：

```yaml
schema_version: 1
kind: local-wrapper
program_mode: short-lived
degrade:
  allow_fallback: false
audit:
  require_policy_digest: true
  require_resolved_posture: true
network: host
resources:
  memory_max: 2G
  pids_max: '256'
  cpu_max: '100000 100000'
filesystem:
  read_only_paths:
    - /opt/homebrew
    - /usr/local
    - /Users/YOUR_USER/deer-flow
  read_write_paths:
    - /Users/YOUR_USER/.local/share/deerflow-finshield
  skip_default_deny_read: false
environment:
  passthrough: []
```

打开 DeerFlow 的 `config.yaml`，替换 `models`、`sandbox` 和 `database`。将 `YOUR_USER` 换成用户名：

```yaml
models:
  - name: deepseek-v4-pro
    use: deerflow.models.patched_deepseek:PatchedChatDeepSeek
    model: deepseek-v4-pro
    api_key: $DEEPSEEK_API_KEY
    api_base: https://api.deepseek.com
    supports_thinking: true
    when_thinking_disabled:
      extra_body:
        thinking: {type: disabled}
sandbox:
  use: finshield_deerflow.provider:FinShieldSandboxProvider
  executable: /Users/YOUR_USER/.local/bin/finsafe
  effective: /Users/YOUR_USER/.config/finsafe/policies/deerflow.yaml
  python: /Users/YOUR_USER/deer-flow/backend/.venv/bin/python
  shell: /bin/bash
database:
  backend: sqlite
  sqlite_dir: /Users/YOUR_USER/.local/share/deerflow-finshield/data
```

## 5. 运行

在 DeerFlow 目录执行：

```bash
export DEER_FLOW_PROJECT_ROOT="$HOME/deer-flow"
export DEER_FLOW_CONFIG_PATH="$HOME/deer-flow/config.yaml"
export DEER_FLOW_HOME="$HOME/.local/share/deerflow-finshield"
read -r -s -p 'DeepSeek API key: ' DEEPSEEK_API_KEY
export DEEPSEEK_API_KEY
printf '\n'
uv run --no-sync --project backend deerflow --print '请实际运行 Python 脚本计算 1 到 100 的和，把 Markdown 报告和 CSV 保存到 /mnt/user-data/outputs，读取核对，再报告实际结果。'
unset DEEPSEEK_API_KEY
```

结果应为 `5050`。在 `DEER_FLOW_HOME` 下打开 `users/default/threads/<会话ID>/user-data/outputs`，可以看到报告和 CSV。

</div>

<div id="guide-panel-linux" role="tabpanel" aria-labelledby="guide-tab-linux" tabindex="0" data-guide-platform="linux">

## 1. 安装工具

以下命令用于 Debian / Ubuntu，在 Bash 中执行：

```bash
sudo apt-get install -y git curl bubblewrap zstd
curl -LsSf https://astral.sh/uv/install.sh | sh
export PATH="$HOME/.local/bin:$PATH"
uv python install 3.12
```

## 2. 安装 FinShield

```bash
mkdir -p "$HOME/Downloads/finshield"
cd "$HOME/Downloads/finshield"
release_url=https://github.com/finogeeks/finsafe/releases/latest/download
curl -fL --max-time 120 -o SHA256SUMS "$release_url/SHA256SUMS"
tr -d '\r' < SHA256SUMS | awk '$2 ~ /linux-x64[.]tar[.]zst$/ {print}' > SHA256SUMS.linux
cli_archive=$(awk '{print $2}' SHA256SUMS.linux)
curl -fL --max-time 120 -o "$cli_archive" "$release_url/$cli_archive"
sha256sum -c SHA256SUMS.linux
tar -xf "$cli_archive"
cd finsafe-*/
./finsafe --version
./finsafe probe
./finsafe doctor
```

保留解压后的整个目录。`doctor` 应显示 0 个 error。

DeerFlow 的完整配置与真实模型流程待补验。[验证记录](https://finshield.finogeeks.club/zh-CN/reference/deerflow-integration-records.html)

</div>

</GuidePlatforms>
