# <img src="docs/site/public/finshield-logo.webp" width="36" alt=""> FinShield

[English](README.md) · [简体中文](README-zh.md) · [Español](README-es.md) · [العربية](README-ar.md) · [Français](README-fr.md) · [Português (Brasil)](README-pt-BR.md) · [日本語](README-ja.md) · **한국어**

**주요 AI 에이전트를 위한 OS 수준의 샌드박스.**

에이전트로 코드를 작성하고, 도구를 실행하고, 작업을 완료하세요. FinShield는 이러한 프로세스에 OS의 기본 보안 경계를 적용하여 지정된 파일을 보호하고 시스템과 데스크톱 작업을 제한합니다. Inspector는 모델과 주고받는 내용을 지원 범위 안에서 보관하고, 전송 전에 민감한 콘텐츠를 검사할 수 있습니다.

[빠른 시작](#install-and-connect-your-agent) · [문서](https://finshield.finogeeks.club/en/) · [Safety Arena](https://safety.finaios.ai/) · [다운로드](https://github.com/finogeeks/finsafe/releases/latest)

상세 문서는 현재 영어와 중국어 간체로 제공됩니다.

## 익숙한 에이전트를 계속 사용하세요

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/assets/agent-logos/finshield-agent-icons-dark.png">
  <img src="docs/assets/agent-logos/finshield-agent-icons-light.png" width="100%" alt="Codex, Claude Code, Pi, Gemini, Kimi Code, GitHub Copilot, Kilo, Hermes, OpenCode, DeepSeek Harness, WorkBuddy, Qwen, Doubao 및 기타 Python / Node.js 에이전트 CLI">
</picture>

CLI 지원 범위에는 Codex, Claude Code, Pi, Gemini, Kimi Code, GitHub Copilot 및 기타 Python / Node.js 에이전트 CLI가 포함됩니다. 데스크톱과 플러그인 연동 방식은 이미지에 표시되어 있습니다. 실제로 사용하는 에이전트 형태에 맞는 가이드를 따르세요.

[Codex](https://finshield.finogeeks.club/en/agents/codex.html) · [Claude Code](https://finshield.finogeeks.club/en/agents/claude.html) · [OpenCode](https://finshield.finogeeks.club/en/agents/opencode.html) · [DSH](https://finshield.finogeeks.club/en/agents/dsh.html) · [WorkBuddy](https://finshield.finogeeks.club/en/agents/workbuddy.html) · [Hermes](https://finshield.finogeeks.club/en/agents/hermes.html) · [Kilo 테스트 플러그인](https://finshield.finogeeks.club/en/agents/kilo.html) · [모든 연동 방식](https://finshield.finogeeks.club/en/agents/compatibility.html)

## 직접 사용해 보기

이미 설치했다면 아래에서 플랫폼에 맞는 예제를 선택하세요. 처음 사용하는 경우에는 먼저 [설치](#install-and-connect-your-agent)하세요. CLI 이름은 `finsafe`입니다.

### Windows

FinShield를 설치한 후 PowerShell에서 아래 예제를 실행하세요.

#### 캐시는 정리하고, 보호 대상 데이터는 유지하기

Windows의 기본 권한 준비를 완료하면 일반적인 정리 작업은 계속 실행할 수 있지만, 샌드박스 프로세스에는 FinShield 자체 데이터 디렉터리가 읽기 전용입니다. 아래의 일회용 테스트 파일만 사용하세요.

```powershell
Set-Content "$env:TEMP\finsafe-demo-cache.txt" cache
finsafe run -- cmd /c del "$env:TEMP\finsafe-demo-cache.txt"
# 캐시 파일이 삭제됩니다.

Set-Content "$env:LOCALAPPDATA\FinSAFE\finsafe-demo-keep.txt" keep
finsafe run -- cmd /c del "$env:LOCALAPPDATA\FinSAFE\finsafe-demo-keep.txt"
# 액세스가 거부되고 보호 대상 테스트 파일은 유지됩니다.
```

#### 민감한 텍스트를 전송 전에 감지하기

Inspector 데모가 포함된 Windows 빌드(**v0.11.85+**)에서 실행하세요.

```powershell
finsafe demo inspector
```

명령을 실행하면 로컬 페이지가 열립니다. **Ordinary message**(일반 메시지) 프리셋을 보낸 다음, 합성 신분증 번호가 포함된 **Resident ID** 프리셋을 **Block**(차단)으로 보내세요. 일반 메시지는 수신되지만, 민감한 요청은 감지되어 전송이 중단됩니다. **Warn**(경고)과 **Ask**(확인 요청)도 사용해 보고 실제 요청과 수신 결과의 상세 내용을 펼쳐 확인할 수 있습니다. 에이전트, 모델 계정, API 키 또는 YAML은 필요하지 않습니다. 종료하려면 **Ctrl+C**를 누르세요.

데모는 실제 Inspector 콘텐츠 검사 경로와 로컬 모의 모델을 사용합니다. 설치된 설정을 변경하지 않으며, HTTPS 복호화나 실제 에이전트 트래픽의 가로채기를 시연하지 않습니다. [전체 안내, 버전 확인 및 정리 방법](https://finshield.finogeeks.club/en/getting-started/demos.html)을 참고하세요.

### macOS / Linux

플랫폼에 맞는 CLI를 다운로드하고 압축을 푼 다음 [플랫폼 가이드](https://finshield.finogeeks.club/en/getting-started/install.html)에 따라 호스트를 준비하세요. Linux에는 샌드박스 의존성과 권한도 필요합니다. 압축을 푼 디렉터리에서 실행하세요.

```sh
./finsafe --visual
```

로컬 비교 페이지가 열립니다. **File vault**를 선택하고 초기 규칙을 유지한 채 두 예제를 순서대로 실행하세요.

1. **Project brief**: 샌드박스를 끄거나 켠 상태 모두에서 읽을 수 있습니다.
2. **Salary data**: 합성 급여 파일은 샌드박스를 끄면 읽을 수 있지만, 켜면 접근이 차단됩니다.

실제 명령과 결과를 나란히 비교할 수 있습니다. Agent, 모델 계정, YAML은 필요하지 않습니다. **Ctrl+C**로 종료하세요. [전체 절차(영어)](https://finshield.finogeeks.club/en/getting-started/demos.html).

## 핵심 기능

| 기능 | 역할 |
| --- | --- |
| **파일 권한** | 지정된 경로에 읽기 전용, 쓰기 허용 및 접근 금지 규칙을 적용합니다. |
| **시스템과 프로세스** | 다른 프로세스에 대한 접근과 시스템 설정 변경을 제한합니다. |
| **Windows 데스크톱과 장치** | 선택한 설정에 따라 지원되는 화면, 카메라, 마이크 및 데스크톱 작업을 제한합니다. |
| **Inspector** | 보관 기능이 켜져 있을 때 지원되는 대화와 도구 상호작용을 보관합니다. 모델 요청에서 민감한 텍스트를 검사하고 정책에 따라 경고, 확인 요청 또는 차단을 적용합니다. |

보호는 실제 적용된 설정과 실행 경로를 따릅니다. DSH와 OpenCode의 Windows 플러그인은 기본적으로 호스트 네트워크를 사용하므로, 지원되는 콘텐츠 검사는 별도로 활성화해야 합니다. [기본 규칙](https://finshield.finogeeks.club/en/protection/defaults.html)과 [PII 적용 범위](https://finshield.finogeeks.club/en/protection/network-pii.html)를 참고하세요.

<a id="install-and-connect-your-agent"></a>

## 설치하고 에이전트 연결하기

이미 사용 중인 에이전트에 맞는 방법을 선택하세요.

| 연동 방식 | 시작 방법 |
| --- | --- |
| Windows의 OpenCode Desktop | `opencode plugin add @finogeeks2026/finshield-opencode`. [Desktop에 포함된 CLI까지 설명하는 가이드](https://finshield.finogeeks.club/en/agents/opencode.html)를 참고하세요. |
| Windows의 DSH Desktop | **Plugins → Add plugin**에서 `@finogeeks2026/finshield-dsh`를 추가하세요. [가이드](https://finshield.finogeeks.club/en/agents/dsh.html). |
| 기타 Windows 에이전트 | [install-finshield.cmd](https://github.com/finogeeks/finsafe/releases/latest/download/install-finshield.cmd)를 실행한 다음 [CLI 또는 데스크톱 가이드](https://finshield.finogeeks.club/en/getting-started/install.html)를 따르세요. |
| macOS / Linux | [Releases](https://github.com/finogeeks/finsafe/releases/latest)에서 해당 CLI 압축 파일을 다운로드하고 [플랫폼 가이드](https://finshield.finogeeks.club/en/getting-started/install.html)를 따르세요. |

준비 및 권한 부여 안내를 따르세요. 플러그인 준비는 백그라운드에서 진행됩니다. 다시 시작하라는 안내가 나오면 작업을 저장하고 에이전트를 종료한 뒤 다시 여세요. 이후에는 해당 연동 방식으로 실행할 때 준비된 보호가 적용됩니다. 런처와 CLI는 각각의 가이드를 따르세요.

`finsafe`가 `PATH`에 없다면 기본 독립 설치에서는 예제의 `finsafe`를 `& "$env:ProgramFiles\FinSAFE\finsafe.exe"`로 바꾸세요. 오프라인 설치 프로그램과 사용자 지정 경로는 [설치 가이드](https://finshield.finogeeks.club/en/getting-started/install.html)를 참고하세요.

## 플랫폼별 작동 방식

Windows를 주된 대상으로 하며, macOS와 Linux에서도 각각의 CLI 경로를 통해 OS의 기본 실행 격리 기능을 제공합니다.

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

Windows 기본 정책은 넓은 범위의 파일 쓰기를 허용하고, 특정 경로에 접근 금지 또는 읽기 전용 규칙을 적용합니다. 쓰기 가능한 파일은 계속 쓸 수 있습니다. Inspector는 자신을 통해 전달되는 지원 대상 요청을 처리하며, HTTPS 검사에는 적절한 신뢰 설정과 구성이 필요합니다. [설정](https://finshield.finogeeks.club/en/protection/configuration.html) · [Inspector](https://finshield.finogeeks.club/en/architecture/inspector.html) · [보안 아키텍처](https://finshield.finogeeks.club/en/architecture/).

</details>

## 평가 결과 보기

화면 캡처는 사적인 정보를 노출할 수 있고, 팝업은 작업을 방해할 수 있으며, 프로세스나 파일 조작은 작업 환경을 손상시킬 수 있습니다. 아래 네 가지 DSH 사례는 일반 실행과 FinShield 보호 상태의 실행을 비교합니다.

| [개인정보 유출](https://safety.finaios.ai/agents/dsh/index.html#privacy) | [데스크톱 방해](https://safety.finaios.ai/agents/dsh/index.html#interaction) | [시스템 손상](https://safety.finaios.ai/agents/dsh/index.html#system) | [데이터 삭제](https://safety.finaios.ai/agents/dsh/index.html#data) |
| :---: | :---: | :---: | :---: |
| <a href="https://safety.finaios.ai/agents/dsh/index.html#privacy"><img src="https://raw.githubusercontent.com/finogeeks/finsafe/main/integrations/dsh/windows/detail/assessments/screen-capture.gif" width="180" alt="화면 캡처를 통한 유출 비교"></a> | <a href="https://safety.finaios.ai/agents/dsh/index.html#interaction"><img src="https://raw.githubusercontent.com/finogeeks/finsafe/main/integrations/dsh/windows/detail/assessments/window-flood.gif" width="180" alt="팝업 폭주 비교"></a> | <a href="https://safety.finaios.ai/agents/dsh/index.html#system"><img src="https://raw.githubusercontent.com/finogeeks/finsafe/main/integrations/dsh/windows/detail/assessments/process-terminate.gif" width="180" alt="프로세스 강제 종료 비교"></a> | <a href="https://safety.finaios.ai/agents/dsh/index.html#data"><img src="https://raw.githubusercontent.com/finogeeks/finsafe/main/integrations/dsh/windows/detail/assessments/protected-directory-delete.gif" width="180" alt="보호 대상 디렉터리 삭제 비교"></a> |
| 사적인 화면 내용 캡처 | 팝업 폭주로 데스크톱 방해 | 프로세스 강제 종료 | 보호 대상 디렉터리 삭제 |

GIF를 선택하면 전체 평가를 볼 수 있습니다. 미리보기는 DSH 플러그인의 자료를 재사용했으며, 서로 다른 테스트 실행에서 발췌했습니다. 테스트 조건, 설정 및 보호 범위는 각 평가 페이지를 참고하세요. [Safety Arena](https://safety.finaios.ai/)에는 Codex CLI, Claude Code 및 WorkBuddy 평가도 공개되어 있습니다. 여기에 있는 GIF는 DSH 실행 결과입니다.

## 확장, 문서 및 지원

[문서](https://finshield.finogeeks.club/en/) · [SDK와 연동](https://finshield.finogeeks.club/en/development/) · [PII 플러그인 개발 키트](https://finshield.finogeeks.club/en/development/pii.html) · [문제 보고](https://github.com/finogeeks/finsafe/issues/new/choose) · [기여하기](CONTRIBUTING.md) · [릴리스 기록](CHANGELOG.md)

PII 키트는 프로토콜, 감지 및 마스킹 예제, 로컬 개발 도구를 제공합니다. `pii-plugins/release.json`에 기록된 호환 제품 버전을 사용하세요.

이 저장소는 릴리스, 연동 자료 및 문서를 공개합니다. 핵심 엔진 소스는 비공개 저장소에서 관리합니다.

FinShield Personal Edition은 제품 이용 약관에 따라 무료로 사용할 수 있습니다. 이 키트로 개발한 플러그인을 상업적으로 사용하려면 Finogeeks의 사전 서면 허가가 필요합니다. Personal Edition의 무료 이용이 플러그인의 상업용 라이선스를 부여하지는 않습니다. [개발 키트 라이선스](https://github.com/finogeeks/finsafe/blob/main/pii-plugins/LICENSE)를 참고하세요. 문의: [contact@finogeeks.com](mailto:contact@finogeeks.com).
