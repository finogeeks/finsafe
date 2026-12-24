---
pageType: task
outline: false
---

<a id="finshield-for-deerflow"></a>

# DeerFlow local sandbox provider with FinShield

Use the `finshield-deerflow` Python provider to run DeerFlow file and command operations through the FinShield Personal Edition runtime on your own computer. DeerFlow supplies the Agent workflow, the adapter connects its sandbox interface, and the selected FinShield policy controls access to local resources.

FinShield ≥ 0.12.9 · Python ≥ 3.12 · DeerFlow ≥ 2.3.0-dev

[简体中文](https://github.com/finogeeks/finsafe/blob/main/integrations/deerflow/README-zh.md)

## Choose the local provider and platform

The [DeerFlow sandbox configuration](https://deerflow.tech/en/docs/application/configuration) selects the execution provider. This guide uses `FinShieldSandboxProvider` with a local runtime; it is a different deployment from a Docker or hosted sandbox. Install the Python adapter as well as FinShield, then use the matching configuration below.

| Platform | Local FinShield entry | Evidence and next step |
| --- | --- | --- |
| Windows x64 | Personal Edition installation and its prepared policy | Recorded real-model CLI file/artifact run; follow the Windows tab |
| macOS, Apple or Intel | Personal CLI and a local wrapper policy | Real-model CLI result recorded on Apple Silicon; the tutorial includes both processor paths |
| Linux x86_64 | Personal CLI plus required host sandbox support | Fixture/component checks exist; full real-model new-user CLI flow still needs verification |

Keep DeerFlow source, Python and configuration read-only where the policy requires it, and put task outputs in the separate writable data root. Writable outputs can still be changed or deleted. `network: host` is not a destination allowlist or proof of PII inspection. Compare the [configuration and recorded scope](https://finshield.finogeeks.club/en/reference/deerflow-integration-records.html) before relying on a platform result.

The existing platform steps end with a real file/artifact check: calculate 5050, save the report and CSV, and read them back. That file result does not verify every network, external-service or interactive-TUI path.

<GuidePlatforms>

<div id="guide-panel-windows" role="tabpanel" aria-labelledby="guide-tab-windows" tabindex="0" data-guide-platform="windows">

## 1. Install Git and uv

Install [Git](https://git-scm.com/install/windows) and [uv](https://docs.astral.sh/uv/getting-started/installation/) in PowerShell:

```powershell
winget install --id Git.Git -e --source winget
winget install --id astral-sh.uv -e --source winget
```

After installation, open a new PowerShell window and continue below.

## 2. Install FinShield

Download `finshield-<version>-x64-setup.exe` from the [latest release](https://github.com/finogeeks/finsafe/releases/latest) and install it. Select **开始准备** in the widget, confirm UAC, then check:

```powershell
& 'C:/Program Files/FinSAFE/finsafe.exe' --version
& 'C:/Program Files/FinSAFE/finsafe.exe' prepare check --yaml-path C:/ProgramData/FinSAFE/config/effective.yaml --json
```

Expect preparation `result: same`.

## 3. Install DeerFlow and the adapter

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

## 4. Configure

Open `config.yaml` and replace `models` and `sandbox`. Keep the other settings:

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

## 5. Run

Return to the same PowerShell window, enter your model key and run:

```powershell
$env:DEER_FLOW_PROJECT_ROOT = "$root/deer-flow"
$env:DEER_FLOW_CONFIG_PATH = "$root/deer-flow/config.yaml"
$env:DEER_FLOW_PYTHON = "$root/deer-flow/backend/.venv/Scripts/python.exe"
$env:DEER_FLOW_HOME = Join-Path $env:USERPROFILE 'Documents/FinShieldDeerFlow/local-data'
$modelKey = Read-Host 'DeepSeek API key' -AsSecureString
$env:DEEPSEEK_API_KEY = [System.Net.NetworkCredential]::new('', $modelKey).Password
uv run --no-sync --project backend deerflow --print 'This is Windows PowerShell. Write a Python script, run it with python and calculate the sum of 1 to 100. Save a report.md and result.csv under /mnt/user-data/outputs, read them back, and report the actual result.'
```

Expect `5050`. Open `users/default/threads/<thread-id>/user-data/outputs` under `DEER_FLOW_HOME` to find the report and CSV.

</div>

<div id="guide-panel-macos" role="tabpanel" aria-labelledby="guide-tab-macos" tabindex="0" data-guide-platform="macos">

The same commands work on Apple Silicon and Intel Macs; installation selects the matching build.

## 1. Install Git and uv

Open Terminal and enter `bash`. Install the [Git command-line tools](https://git-scm.com/install/mac):

```bash
xcode-select --install
```

Complete the installer dialog, then install [uv](https://docs.astral.sh/uv/getting-started/installation/) and Python:

```bash
curl -LsSf https://astral.sh/uv/install.sh | sh
export PATH="$HOME/.local/bin:$PATH"
uv python install 3.12
```

## 2. Install FinShield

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

Expect checksum `OK` and a version that meets the minimum above.

## 3. Install DeerFlow and the adapter

```bash
git clone https://github.com/bytedance/deer-flow.git "$HOME/deer-flow"
cd "$HOME/deer-flow"
make config
uv sync --locked --project backend --python 3.12
uv pip install --python backend/.venv/bin/python --index-url https://pypi.org/simple --upgrade "finshield-deerflow>=0.12.9"
backend/.venv/bin/python -c 'import sys; print(sys.base_prefix)'
```

Keep the printed Python base directory for the next step.

## 4. Configure

```bash
mkdir -p "$HOME/.config/finsafe/policies" "$HOME/.local/share/deerflow-finshield"
```

Save this as `~/.config/finsafe/policies/deerflow.yaml`. Replace `YOUR_USER` with your username and add the Python base directory from the previous step to `read_only_paths`:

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

Open DeerFlow's `config.yaml` and replace `models`, `sandbox` and `database`. Replace `YOUR_USER` with your username:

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

## 5. Run

From the DeerFlow directory:

```bash
export DEER_FLOW_PROJECT_ROOT="$HOME/deer-flow"
export DEER_FLOW_CONFIG_PATH="$HOME/deer-flow/config.yaml"
export DEER_FLOW_HOME="$HOME/.local/share/deerflow-finshield"
read -r -s -p 'DeepSeek API key: ' DEEPSEEK_API_KEY
export DEEPSEEK_API_KEY
printf '\n'
uv run --no-sync --project backend deerflow --print 'Run a Python script to calculate the sum of 1 to 100. Save a Markdown report and CSV to /mnt/user-data/outputs, read them back, and report the actual result.'
unset DEEPSEEK_API_KEY
```

Expect `5050`. Open `users/default/threads/<thread-id>/user-data/outputs` under `DEER_FLOW_HOME` to find the report and CSV.

</div>

<div id="guide-panel-linux" role="tabpanel" aria-labelledby="guide-tab-linux" tabindex="0" data-guide-platform="linux">

## 1. Install the tools

Run these commands in Bash on Debian or Ubuntu:

```bash
sudo apt-get install -y git curl bubblewrap zstd
curl -LsSf https://astral.sh/uv/install.sh | sh
export PATH="$HOME/.local/bin:$PATH"
uv python install 3.12
```

## 2. Install FinShield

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

Keep the extracted directory intact. Expect 0 errors from `doctor`.

The full DeerFlow configuration and real-model flow still need verification. [Test record](https://finshield.finogeeks.club/en/reference/deerflow-integration-records.html)

</div>

</GuidePlatforms>
