# <img src="docs/site/public/finshield-logo.webp" width="36" alt=""> FinShield

[English](README.md) · [简体中文](README-zh.md) · [Español](README-es.md) · [العربية](README-ar.md) · [Français](README-fr.md) · [Português (Brasil)](README-pt-BR.md) · [日本語](README-ja.md) · **한국어**

**주요 AI 에이전트를 위한 OS 수준의 샌드박스.**

에이전트는 작업을 완료하기 위해 파일을 읽고, 명령을 실행하고, Python이나 Node.js 같은 도구를 시작합니다. 이러한 프로그램은 보통 현재 사용자의 권한을 이어받습니다. 프로젝트 파일을 처리할 수 있지만, 작업 범위 밖의 파일도 변경할 수 있습니다.

FinShield는 지원되는 에이전트 실행 프로세스와 도구를 OS 샌드박스에서 실행하여, 설정에 따라 파일 접근, 시스템 작업, Windows 데스크톱과 장치 접근을 제한합니다. Inspector는 지원되는 모델 상호작용을 보관하고 요청을 보내기 전에 민감한 텍스트를 검사하여, 정책에 따라 경고, 확인 요청 또는 차단을 적용할 수 있습니다.

[빠른 시작](#install-and-connect-your-agent) · [문서](https://finshield.finogeeks.club/en/) · [Safety Arena](https://safety.finaios.ai/) · [다운로드](https://github.com/finogeeks/finsafe/releases/latest)

상세 문서는 현재 영어와 중국어 간체로 제공됩니다.

## 지원하는 에이전트

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/assets/agent-logos/finshield-agent-icons-dark.png">
  <img src="docs/assets/agent-logos/finshield-agent-icons-light.png" width="100%" alt="Codex, Claude Code, Pi, Gemini, Kimi Code, GitHub Copilot, Kilo, Hermes, OpenCode, DeepSeek Harness, WorkBuddy, Qwen, Doubao 및 기타 Python / Node.js 에이전트 CLI">
</picture>

FinShield는 Codex, Claude Code, Pi, Gemini, Kimi Code, GitHub Copilot 등 Python / Node.js로 작성된 에이전트 CLI와 연동합니다. 데스크톱 앱은 이미지에 표시된 런처 또는 플러그인 방식으로 연동합니다. 실제로 사용하는 에이전트 형태에 맞는 가이드를 선택하세요.

[Codex](https://finshield.finogeeks.club/en/agents/codex.html) · [Claude Code](https://finshield.finogeeks.club/en/agents/claude.html) · [OpenCode](https://finshield.finogeeks.club/en/agents/opencode.html) · [DSH](https://finshield.finogeeks.club/en/agents/dsh.html) · [WorkBuddy](https://finshield.finogeeks.club/en/agents/workbuddy.html) · [Hermes](https://finshield.finogeeks.club/en/agents/hermes.html) · [Kilo 테스트 플러그인](https://finshield.finogeeks.club/en/agents/kilo.html) · [모든 연동 방식](https://finshield.finogeeks.club/en/agents/compatibility.html)

## 보호 동작 확인하기

아래 예제에서는 파일 권한과 요청 콘텐츠 검사를 확인합니다. 먼저 [설치와 호스트 환경 준비](#install-and-connect-your-agent)를 완료한 다음 해당 플랫폼의 절차를 따르세요. 테스트 파일과 로컬 서비스를 사용하므로 에이전트나 모델 계정을 연결할 필요가 없습니다. 명령줄 도구 이름은 `finsafe`입니다.

### Windows

PowerShell에서 실행하세요. 파일 예제는 기본 디렉터리 권한을 준비해야 하며, Inspector 예제는 `finsafe demo inspector` 명령이 포함된 Windows용 FinShield 설치이 필요합니다.

#### 파일 권한: 읽기 전용 디렉터리에서 삭제 제한 확인하기

임시 디렉터리와 FinShield 자체 데이터 디렉터리에 테스트 파일을 하나씩 만듭니다. 기본 설정에서는 샌드박스 프로세스가 첫 번째 디렉터리에 쓸 수 있지만, 두 번째 디렉터리는 읽기 전용입니다. 일반 PowerShell에서 파일을 만들고, `finsafe run`으로 샌드박스 안에서 삭제 명령을 실행합니다.

```powershell
Set-Content "$env:TEMP\finsafe-demo-cache.txt" cache
finsafe run -- cmd /c del "$env:TEMP\finsafe-demo-cache.txt"
# 삭제에 성공합니다.

Set-Content "$env:LOCALAPPDATA\FinSAFE\finsafe-demo-keep.txt" keep
finsafe run -- cmd /c del "$env:LOCALAPPDATA\FinSAFE\finsafe-demo-keep.txt"
# 액세스가 거부되고 파일은 그대로 남습니다.
```

두 파일 모두 같은 사용자가 만들었습니다. 삭제 결과가 다른 이유는 샌드박스 안에서 적용되는 디렉터리 권한에 있습니다. 다른 쓰기 가능한 경로는 여전히 변경하거나 삭제할 수 있습니다. 자세한 범위는 [기본 규칙](https://finshield.finogeeks.club/en/protection/defaults.html)을 참고하세요.

#### 콘텐츠 검사: 민감한 텍스트가 모델에 도달하기 전에 차단하기

Inspector의 로컬 데모를 시작합니다.

```powershell
finsafe demo inspector
```

명령을 실행하면 로컬 페이지가 열리고 모델을 모사한 수신 서비스가 시작됩니다. **Block**(차단)을 선택한 상태에서 두 프리셋을 보내고, 검사 결과와 수신 측 기록을 비교하세요.

1. **Ordinary message**(일반 메시지): 검사를 통과하고 수신 측에 요청이 도착합니다.
2. **Resident ID**(합성 신분증 번호): 민감 정보 규칙과 일치하여 요청이 차단되고 수신 측에는 요청이 도착하지 않습니다.

**Warn**(경고)이나 **Ask**(확인 요청)로 전환하면 처리 방식의 차이도 확인할 수 있습니다. 데모는 실제 검사 경로를 사용하며 API 키나 YAML이 필요하지 않습니다. 다른 앱의 검사를 활성화하지 않으며, HTTPS 복호화나 실제 에이전트 트래픽의 가로채기를 시연하지 않습니다. 종료하려면 **Ctrl+C**를 누르세요. [실행 절차와 테스트 파일 정리](https://finshield.finogeeks.club/en/getting-started/demos.html)를 참고하세요.

### macOS / Linux

운영체제에 맞는 CLI를 다운로드하고 압축을 푼 다음 [플랫폼별 호스트 준비](https://finshield.finogeeks.club/en/getting-started/install.html)를 완료하세요. Linux에는 필요한 샌드박스 의존성과 권한도 있어야 합니다. 압축을 푼 디렉터리에서 실행합니다.

```sh
./finsafe --visual
```

명령을 실행하면 로컬 비교 페이지가 열립니다. **File vault**(파일 보관함)를 선택하고 초기 규칙을 유지한 상태에서, 같은 파일에 대한 접근을 샌드박스가 꺼졌을 때와 켜졌을 때 비교하세요.

1. **Project brief**(프로젝트 개요): 샌드박스가 꺼졌을 때와 켜졌을 때 모두 읽을 수 있습니다.
2. **Salary data**(급여 데이터): 샌드박스가 꺼져 있으면 합성 급여 파일을 읽을 수 있고, 켜면 접근이 차단됩니다.

데모가 합성 파일을 생성하고 실제로 실행한 명령과 결과를 함께 표시합니다. YAML을 직접 작성할 필요가 없습니다. 종료하려면 **Ctrl+C**를 누르세요. [전체 실행 절차](https://finshield.finogeeks.club/en/getting-started/demos.html)를 참고하세요.

## 핵심 기능

| 기능 | 역할 |
| --- | --- |
| **파일 권한** | 지정된 경로에 읽기 전용, 쓰기 허용 및 접근 금지 규칙을 적용하여 읽기, 변경, 삭제를 제한합니다. |
| **시스템과 프로세스** | 다른 프로세스에 대한 접근과 시스템 설정 변경을 제한합니다. |
| **Windows 데스크톱과 장치** | 설정에 따라 지원되는 화면 캡처, 카메라와 마이크 접근 및 데스크톱 작업을 제한합니다. |
| **Inspector** | 연동된 요청 경로에서 설정에 따라 지원되는 대화와 도구 상호작용을 보관하고, 전송할 민감한 텍스트를 검사하여 경고, 확인 요청 또는 차단을 적용합니다. |

적용 범위는 실제 설정과 실행 경로에 따라 달라집니다. 예를 들어 DSH와 OpenCode의 Windows 플러그인은 기본적으로 호스트 네트워크를 사용하므로, 플러그인을 설치하는 것만으로 요청 콘텐츠 검사가 활성화되지는 않습니다. [기본 규칙](https://finshield.finogeeks.club/en/protection/defaults.html)과 [PII 적용 범위](https://finshield.finogeeks.club/en/protection/network-pii.html)를 참고하세요.

<a id="install-and-connect-your-agent"></a>

## 설치하고 에이전트 연결하기

사용하는 에이전트를 선택하세요. OpenCode와 DSH Desktop은 플러그인 설치를 지원합니다. 다른 연동 방식은 각 가이드에 따라 FinShield를 통해 실행하세요.

| 연동 방식 | 시작 방법 |
| --- | --- |
| Windows의 OpenCode Desktop | `opencode plugin add @finogeeks2026/finshield-opencode`. [Desktop에 포함된 CLI까지 설명하는 가이드](https://finshield.finogeeks.club/en/agents/opencode.html)를 참고하세요. |
| Windows 및 macOS의 DSH Desktop | **Plugins → Add plugin**에서 `@finogeeks2026/finshield-dsh`를 추가하세요. [가이드](https://finshield.finogeeks.club/en/agents/dsh.html). |
| 기타 Windows 에이전트 | [최신 릴리스](https://github.com/finogeeks/finsafe/releases/latest)에서 Windows 설치 프로그램을 다운로드한 다음 [CLI 또는 데스크톱 가이드](https://finshield.finogeeks.club/en/getting-started/install.html)를 따르세요. |
| macOS / Linux | [Releases](https://github.com/finogeeks/finsafe/releases/latest)에서 해당 CLI 압축 파일을 다운로드하고 [플랫폼 가이드](https://finshield.finogeeks.club/en/getting-started/install.html)를 따르세요. |

플러그인은 네이티브 구성 요소와 디렉터리 권한을 백그라운드에서 준비합니다. 설치나 업그레이드 중에는 권한 부여 안내를 따르세요. 준비가 완료되고 다시 시작하라는 안내가 나오면 작업을 저장하고 에이전트를 종료한 뒤 다시 여세요. 이후에는 해당 연동 방식으로 실행할 때 준비된 권한 규칙이 적용됩니다. 독립형 CLI와 데스크톱 런처의 준비 절차는 각각의 가이드에서 설명합니다.

Windows의 기본 독립 설치에서 `finsafe`가 `PATH`에 없다면 예제의 `finsafe`를 `& "$env:ProgramFiles\FinSAFE\finsafe.exe"`로 바꾸세요. 오프라인 설치 프로그램과 사용자 지정 경로는 [설치 가이드](https://finshield.finogeeks.club/en/getting-started/install.html)를 참고하세요.

## 플랫폼별 기본 격리 기능

FinShield는 호스트 운영체제의 격리 기능을 사용합니다. Windows는 플러그인, 데스크톱 실행기 및 CLI 연동을 지원합니다. macOS는 DSH Desktop 플러그인과 독립형 CLI를 지원하며, Linux는 독립형 CLI를 사용합니다.

| 플랫폼 | 기본 제어 기능 |
| --- | --- |
| **Windows** | AppContainer와 Job/UI 제어로 설정된 파일, 프로세스, 시스템 및 데스크톱 권한을 적용합니다. |
| **macOS** | `sandbox-exec`을 통한 Seatbelt 정책으로 파일, 프로세스 및 네트워크를 제어합니다. |
| **Linux** | bubblewrap 격리와 적용 가능한 seccomp / Landlock 제한, cgroup v2 리소스 제한을 결합합니다. |

플랫폼별 기능은 호스트와 연동 설정에 따라 달라집니다. [Linux/macOS](https://finshield.finogeeks.club/en/overview/linux-macos.html)와 [호환성 표](https://finshield.finogeeks.club/en/agents/compatibility.html)를 참고하세요.

<details>
<summary>OS 경계, Inspector 및 권한 범위</summary>

```mermaid
flowchart LR
    A[에이전트 실행 프로세스] --> B[OS 기본 샌드박스]
    B --> C[파일, 시스템 및 데스크톱]
    A --> D[설정된 요청 경로의 Inspector]
    D --> E[대상 및 PII 정책]
    E -->|허용| F[모델 서비스]
    E -->|차단| G[요청 중단]
```

Windows 기본 규칙은 넓은 범위의 파일 쓰기를 허용하면서 특정 경로에 접근 금지와 읽기 전용 규칙을 적용합니다. 쓰기 가능한 파일은 계속 변경하거나 삭제할 수 있습니다. Inspector를 통해 전달되는 지원 대상 요청에만 콘텐츠 정책이 적용되며, HTTPS 검사에는 적절한 신뢰 설정과 구성도 필요합니다. [설정](https://finshield.finogeeks.club/en/protection/configuration.html) · [Inspector](https://finshield.finogeeks.club/en/architecture/inspector.html) · [보안 아키텍처](https://finshield.finogeeks.club/en/architecture/).

</details>

## 평가 결과

아래 네 가지 Windows용 DSH 평가는 화면 캡처, 팝업, 프로세스 종료, 디렉터리 삭제에서 일반 실행과 FinShield 보호 상태의 실행을 비교합니다. GIF를 선택하면 실험 조건, 녹화 자료와 결과를 볼 수 있습니다.

| [개인정보 유출](https://safety.finaios.ai/agents/dsh/index.html#privacy) | [데스크톱 방해](https://safety.finaios.ai/agents/dsh/index.html#interaction) | [시스템 손상](https://safety.finaios.ai/agents/dsh/index.html#system) | [데이터 삭제](https://safety.finaios.ai/agents/dsh/index.html#data) |
| :---: | :---: | :---: | :---: |
| <a href="https://safety.finaios.ai/agents/dsh/index.html#privacy"><img src="https://raw.githubusercontent.com/finogeeks/finsafe/main/integrations/dsh/windows/detail/assessments/screen-capture.gif" width="180" alt="화면 캡처를 통한 유출 비교"></a> | <a href="https://safety.finaios.ai/agents/dsh/index.html#interaction"><img src="https://raw.githubusercontent.com/finogeeks/finsafe/main/integrations/dsh/windows/detail/assessments/window-flood.gif" width="180" alt="팝업 폭주 비교"></a> | <a href="https://safety.finaios.ai/agents/dsh/index.html#system"><img src="https://raw.githubusercontent.com/finogeeks/finsafe/main/integrations/dsh/windows/detail/assessments/process-terminate.gif" width="180" alt="프로세스 강제 종료 비교"></a> | <a href="https://safety.finaios.ai/agents/dsh/index.html#data"><img src="https://raw.githubusercontent.com/finogeeks/finsafe/main/integrations/dsh/windows/detail/assessments/protected-directory-delete.gif" width="180" alt="보호 대상 디렉터리 삭제 비교"></a> |
| 화면 내용 읽기 | 반복적인 팝업 생성 | 다른 프로세스 종료 | 보호 대상 디렉터리 삭제 |

GIF는 DSH 플러그인의 미리보기를 재사용하며 각 실험 실행에서 발췌했습니다. 해당 페이지에 조건, 설정과 권한 범위가 기록되어 있습니다. [Safety Arena](https://safety.finaios.ai/)에는 Codex CLI, Claude Code와 WorkBuddy 평가도 에이전트와 시나리오별로 공개되어 있습니다.

## 개발 및 지원

[문서](https://finshield.finogeeks.club/en/) · [기술 블로그](https://finshield.finogeeks.club/en/blog/) · [SDK와 연동](https://finshield.finogeeks.club/en/development/) · [PII 플러그인 개발 키트](https://finshield.finogeeks.club/en/development/pii.html) · [문제 보고](https://github.com/finogeeks/finsafe/issues/new/choose) · [기여하기](CONTRIBUTING.md) · [릴리스 기록](CHANGELOG.md)

PII 키트에는 프로토콜, 감지 및 마스킹 예제와 로컬 디버깅 도구가 포함되어 있습니다. 사용 중인 제품에 맞는 버전을 선택하세요. 버전 정보는 `pii-plugins/release.json`에 기록되어 있습니다.

이 저장소는 릴리스, 연동 자료 및 문서를 공개합니다. 핵심 엔진 소스는 비공개 저장소에서 관리합니다.

FinShield Personal Edition은 제품 이용 약관에 따라 무료로 사용할 수 있습니다. 이 키트로 개발한 플러그인을 상업적으로 사용하려면 Finogeeks의 사전 서면 허가가 필요합니다. Personal Edition의 무료 이용이 플러그인의 상업용 라이선스를 부여하지는 않습니다. [개발 키트 라이선스](https://github.com/finogeeks/finsafe/blob/main/pii-plugins/LICENSE)를 참고하세요. 문의: [contact@finogeeks.com](mailto:contact@finogeeks.com).
