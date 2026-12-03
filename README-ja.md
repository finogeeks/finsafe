# <img src="docs/site/public/finshield-logo.webp" width="36" alt=""> FinShield

[English](README.md) · [简体中文](README-zh.md) · [Español](README-es.md) · [العربية](README-ar.md) · [Français](README-fr.md) · [Português (Brasil)](README-pt-BR.md) · **日本語** · [한국어](README-ko.md)

**主要な AI エージェントに OS レベルのサンドボックスを。**

エージェントによるコードの作成、ツールの実行、タスクの処理を続けながら、FinShield でそのプロセスに OS ネイティブの権限境界を適用できます。指定したファイルを保護し、システムやデスクトップの操作を制限します。Inspector は、対応するモデルとのやり取りを保存し、送信前に機密コンテンツを検査できます。

[クイックスタート](#install-and-connect-your-agent) · [ドキュメント](https://finshield.finogeeks.club/en/) · [Safety Arena](https://safety.finaios.ai/) · [ダウンロード](https://github.com/finogeeks/finsafe/releases/latest)

詳細なドキュメントは現在、英語と簡体字中国語で提供しています。

## 使い慣れたエージェントをそのまま使う

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/assets/agent-logos/finshield-agent-icons-dark.png">
  <img src="docs/assets/agent-logos/finshield-agent-icons-light.png" width="100%" alt="Codex、Claude Code、Pi、Gemini、Kimi Code、GitHub Copilot、Kilo、Hermes、OpenCode、DeepSeek Harness、WorkBuddy、Qwen、Doubao、およびその他の Python / Node.js エージェント CLI">
</picture>

CLI の対応範囲には Codex、Claude Code、Pi、Gemini、Kimi Code、GitHub Copilot、およびその他の Python / Node.js エージェント CLI が含まれます。デスクトップ版とプラグインの接続方法は画像内に記載しています。実際に使うエージェントの形態に合ったガイドを参照してください。

[Codex](https://finshield.finogeeks.club/en/agents/codex.html) · [Claude Code](https://finshield.finogeeks.club/en/agents/claude.html) · [OpenCode](https://finshield.finogeeks.club/en/agents/opencode.html) · [DSH](https://finshield.finogeeks.club/en/agents/dsh.html) · [WorkBuddy](https://finshield.finogeeks.club/en/agents/workbuddy.html) · [Hermes](https://finshield.finogeeks.club/en/agents/hermes.html) · [Kilo テスト用プラグイン](https://finshield.finogeeks.club/en/agents/kilo.html) · [すべての接続方法](https://finshield.finogeeks.club/en/agents/compatibility.html)

## 実際に試す

インストール済みなら、以下からお使いのプラットフォームの例を選んでください。初めて使う場合は、先に[インストール](#install-and-connect-your-agent)してください。CLI 名は `finsafe` です。

### Windows

FinShield をインストールしたら、以下の例を PowerShell で実行してください。

#### キャッシュは削除でき、保護対象のデータは残る

Windows の既定の権限準備を完了すると、通常のクリーンアップは実行できる一方、サンドボックス内のプロセスは FinShield 自身のデータディレクトリを読み取ることしかできません。以下の使い捨てテストファイルだけを使ってください。

```powershell
Set-Content "$env:TEMP\finsafe-demo-cache.txt" cache
finsafe run -- cmd /c del "$env:TEMP\finsafe-demo-cache.txt"
# キャッシュファイルは削除されます。

Set-Content "$env:LOCALAPPDATA\FinSAFE\finsafe-demo-keep.txt" keep
finsafe run -- cmd /c del "$env:LOCALAPPDATA\FinSAFE\finsafe-demo-keep.txt"
# アクセスが拒否され、保護対象のテストファイルは残ります。
```

#### 機密性の高いテキストを送信前に検出する

Inspector デモを含む Windows ビルド（**v0.11.85+**）で実行します。

```powershell
finsafe demo inspector
```

コマンドを実行するとローカルページが開きます。プリセット **Ordinary message**（通常のメッセージ）を送信し、次に合成の身分証番号を含む **Resident ID** プリセットを **Block**（ブロック）で送信してください。通常のメッセージは届きますが、機密情報を含むリクエストは検出され、送信が止まります。**Warn**（警告）と **Ask**（確認）も試し、実際のリクエストと受信結果の詳細を展開して確認できます。エージェント、モデルアカウント、API キー、YAML は不要です。終了するには **Ctrl+C** を押します。

このデモは実際の Inspector のコンテンツ検査経路とローカルの模擬モデルを使います。インストール済みの設定は変更せず、HTTPS の復号や実際のエージェント通信の捕捉を実演するものではありません。[詳しい手順、バージョン確認、後片付け](https://finshield.finogeeks.club/en/getting-started/demos.html)。

### macOS / Linux

対応する CLI をダウンロードして展開し、[プラットフォームの手順](https://finshield.finogeeks.club/en/getting-started/install.html)に沿ってホストを準備してください。Linux にはサンドボックスの依存関係と権限も必要です。展開先のディレクトリで実行します。

```sh
./finsafe --visual
```

ローカルの比較ページが開きます。**File vault** を選び、初期ルールのまま次の 2 つを順に実行してください。

1. **Project brief**：サンドボックスの無効時も有効時も読み取れます。
2. **Salary data**：架空の給与ファイルは無効時には読み取れますが、有効時はアクセスがブロックされます。

実際のコマンドと結果を並べて比較できます。Agent、モデルのアカウント、YAML は不要です。**Ctrl+C** で終了します。[詳しい手順（英語）](https://finshield.finogeeks.club/en/getting-started/demos.html)。

## 主な機能

| 機能 | 役割 |
| --- | --- |
| **ファイル権限** | 指定したパスに、読み取り専用、書き込み可能、アクセス禁止のルールを適用します。 |
| **システムとプロセス** | 他のプロセスへのアクセスとシステム設定の変更を制限します。 |
| **Windows のデスクトップとデバイス** | 選択した設定に従い、対応する画面、カメラ、マイク、デスクトップ操作を制限します。 |
| **Inspector** | 保存が有効な場合に、対応する会話とツールとのやり取りを保存します。モデルリクエスト内の機密性の高いテキストを検査し、ポリシーに従って警告、確認、ブロックを適用します。 |

保護は実際に有効な設定と起動経路に従います。DSH と OpenCode の Windows プラグインは既定でホストネットワークを使うため、対応するコンテンツ検査は別途有効にしてください。[既定のルール](https://finshield.finogeeks.club/en/protection/defaults.html)と [PII の適用範囲](https://finshield.finogeeks.club/en/protection/network-pii.html)を参照してください。

<a id="install-and-connect-your-agent"></a>

## インストールしてエージェントを接続する

普段使っているエージェントに合った方法を選んでください。

| 接続方法 | 最初の手順 |
| --- | --- |
| Windows の OpenCode Desktop | `opencode plugin add @finogeeks2026/finshield-opencode`。[Desktop 付属 CLI を含むガイド](https://finshield.finogeeks.club/en/agents/opencode.html)。 |
| Windows の DSH Desktop | **Plugins → Add plugin** で `@finogeeks2026/finshield-dsh` を追加します。[ガイド](https://finshield.finogeeks.club/en/agents/dsh.html)。 |
| その他の Windows エージェント | [install-finshield.cmd](https://github.com/finogeeks/finsafe/releases/latest/download/install-finshield.cmd) を実行し、[CLI またはデスクトップのガイド](https://finshield.finogeeks.club/en/getting-started/install.html)に従います。 |
| macOS / Linux | [Releases](https://github.com/finogeeks/finsafe/releases/latest) から対応する CLI アーカイブをダウンロードし、[プラットフォーム別ガイド](https://finshield.finogeeks.club/en/getting-started/install.html)に従います。 |

準備と権限付与の案内に従ってください。プラグインの準備はバックグラウンドで進みます。再起動を求められたら作業を保存し、エージェントを終了して開き直します。その後は、その接続方法から起動すると準備済みの保護が適用されます。ランチャーと CLI については各ガイドに従ってください。

`finsafe` が `PATH` にない場合、標準の単体インストールでは例の `finsafe` を `& "$env:ProgramFiles\FinSAFE\finsafe.exe"` に置き換えてください。オフラインインストーラーとカスタムパスの詳細は[インストールガイド](https://finshield.finogeeks.club/en/getting-started/install.html)にあります。

## 各プラットフォームでの仕組み

Windows を主な対象とし、macOS と Linux でもそれぞれの CLI 経路を通じてネイティブな実行隔離を提供します。

| プラットフォーム | ネイティブの制御機構 |
| --- | --- |
| **Windows** | AppContainer と Job/UI 制御により、設定されたファイル、プロセス、システム、デスクトップの権限を適用します。 |
| **macOS** | `sandbox-exec` を通じた Seatbelt ポリシーにより、ファイル、プロセス、ネットワークを制御します。 |
| **Linux** | bubblewrap による隔離と、利用条件に応じた seccomp / Landlock の制限、cgroup v2 のリソース制限を組み合わせます。 |

利用できる機能はホスト環境と接続設定によって異なります。[Linux/macOS](https://finshield.finogeeks.club/en/overview/linux-macos.html)と[互換性マトリクス](https://finshield.finogeeks.club/en/agents/compatibility.html)を参照してください。

<details>
<summary>OS の境界、Inspector、権限の適用範囲</summary>

```mermaid
flowchart LR
    A[エージェントの実行プロセス] --> B[OS ネイティブのサンドボックス]
    B --> C[ファイル、システム、デスクトップ]
    A --> D[設定されたリクエスト経路上の Inspector]
    D --> E[送信先と PII のポリシー]
    E -->|許可| F[モデルサービス]
    E -->|ブロック| G[リクエストを停止]
```

Windows の既定ポリシーは広い範囲へのファイル書き込みを許可し、特定のパスをアクセス禁止または読み取り専用にします。書き込み可能なファイルは引き続き書き込み可能です。Inspector は自身を経由する対応リクエストを処理します。HTTPS 検査には適切な信頼設定と構成が必要です。[設定](https://finshield.finogeeks.club/en/protection/configuration.html) · [Inspector](https://finshield.finogeeks.club/en/architecture/inspector.html) · [セキュリティアーキテクチャ](https://finshield.finogeeks.club/en/architecture/)。

</details>

## 評価結果を見る

スクリーンショットは個人情報を漏らし、ポップアップは作業を妨げ、プロセスやファイルの操作は作業環境を損なうことがあります。以下の 4 つの DSH ケースでは、通常実行と FinShield による保護下での実行を比較しています。

| [プライバシー漏えい](https://safety.finaios.ai/agents/dsh/index.html#privacy) | [デスクトップへの干渉](https://safety.finaios.ai/agents/dsh/index.html#interaction) | [システムへの損害](https://safety.finaios.ai/agents/dsh/index.html#system) | [データ削除](https://safety.finaios.ai/agents/dsh/index.html#data) |
| :---: | :---: | :---: | :---: |
| <a href="https://safety.finaios.ai/agents/dsh/index.html#privacy"><img src="https://raw.githubusercontent.com/finogeeks/finsafe/main/integrations/dsh/windows/detail/assessments/screen-capture.gif" width="180" alt="画面キャプチャによる漏えいの比較"></a> | <a href="https://safety.finaios.ai/agents/dsh/index.html#interaction"><img src="https://raw.githubusercontent.com/finogeeks/finsafe/main/integrations/dsh/windows/detail/assessments/window-flood.gif" width="180" alt="大量のポップアップ表示の比較"></a> | <a href="https://safety.finaios.ai/agents/dsh/index.html#system"><img src="https://raw.githubusercontent.com/finogeeks/finsafe/main/integrations/dsh/windows/detail/assessments/process-terminate.gif" width="180" alt="プロセスの強制終了の比較"></a> | <a href="https://safety.finaios.ai/agents/dsh/index.html#data"><img src="https://raw.githubusercontent.com/finogeeks/finsafe/main/integrations/dsh/windows/detail/assessments/protected-directory-delete.gif" width="180" alt="保護対象ディレクトリの削除の比較"></a> |
| 画面の私的な内容を取得 | 大量のポップアップでデスクトップを妨害 | プロセスを強制終了 | 保護対象ディレクトリを削除 |

GIF を選ぶと評価の全体を確認できます。プレビューは DSH プラグインの素材を再利用し、それぞれ別のテスト実行から抜粋しています。条件、設定、保護範囲は各評価ページを参照してください。[Safety Arena](https://safety.finaios.ai/) では Codex CLI、Claude Code、WorkBuddy の評価も公開しています。ここに掲載した GIF は DSH の実行結果です。

## 拡張、学習、サポート

[ドキュメント](https://finshield.finogeeks.club/en/) · [SDK と連携](https://finshield.finogeeks.club/en/development/) · [PII プラグイン開発キット](https://finshield.finogeeks.club/en/development/pii.html) · [問題を報告](https://github.com/finogeeks/finsafe/issues/new/choose) · [貢献する](CONTRIBUTING.md) · [リリース履歴](CHANGELOG.md)

PII キットにはプロトコル、検出・マスキングの例、ローカル開発ツールが含まれます。`pii-plugins/release.json` に記載された対応製品バージョンを使ってください。

このリポジトリではリリース、連携資料、ドキュメントを公開しています。コアエンジンのソースコードは非公開リポジトリで管理しています。

FinShield Personal Edition は製品の利用条件に従って無料で利用できます。本キットで開発したプラグインを商用利用するには、Finogeeks から事前に書面による許可を得る必要があります。Personal Edition の無料利用によってプラグインの商用ライセンスが付与されるわけではありません。[開発キットのライセンス](https://github.com/finogeeks/finsafe/blob/main/pii-plugins/LICENSE)を参照してください。お問い合わせ：[contact@finogeeks.com](mailto:contact@finogeeks.com)。
