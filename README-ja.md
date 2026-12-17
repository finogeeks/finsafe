# <img src="docs/site/public/finshield-logo.webp" width="36" alt=""> FinShield

[English](README.md) · [简体中文](README-zh.md) · [Español](README-es.md) · [العربية](README-ar.md) · [Français](README-fr.md) · [Português (Brasil)](README-pt-BR.md) · **日本語** · [한국어](README-ko.md)

**主要な AI エージェントに OS レベルのサンドボックスを。**

エージェントはタスクを処理するためにファイルを読み、コマンドを実行し、Python や Node.js などのツールを起動します。これらのプログラムは通常、現在のユーザーの権限を引き継ぎます。プロジェクトのファイルを扱える一方で、作業対象外のファイルも変更できる場合があります。

FinShield は、対応するエージェントの実行プロセスとそのツールを OS サンドボックス内で動かし、設定に従ってファイルへのアクセス、システム操作、Windows のデスクトップやデバイスへのアクセスを制限します。Inspector は、対応するモデルとのやり取りを保存し、リクエストの送信前に機密性の高いテキストを検査して、ポリシーに応じて警告、確認、ブロックを適用できます。

[クイックスタート](#install-and-connect-your-agent) · [ドキュメント](https://finshield.finogeeks.club/en/) · [Safety Arena](https://safety.finaios.ai/) · [ダウンロード](https://github.com/finogeeks/finsafe/releases/latest)

詳細なドキュメントは現在、英語と簡体字中国語で提供しています。

## 対応するエージェント

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/assets/agent-logos/finshield-agent-icons-dark.png">
  <img src="docs/assets/agent-logos/finshield-agent-icons-light.png" width="100%" alt="Codex、Claude Code、Pi、Gemini、Kimi Code、GitHub Copilot、Kilo、Hermes、OpenCode、DeepSeek Harness、WorkBuddy、Qwen、Doubao、およびその他の Python / Node.js エージェント CLI">
</picture>

FinShield は、Codex、Claude Code、Pi、Gemini、Kimi Code、GitHub Copilot など、Python / Node.js 製のエージェント CLI と連携します。デスクトップアプリはランチャーまたはプラグインを通じて接続し、対応する方式を画像内に記載しています。実際に使うエージェントの形態に合ったガイドを選んでください。

[Codex](https://finshield.finogeeks.club/en/agents/codex.html) · [Claude Code](https://finshield.finogeeks.club/en/agents/claude.html) · [OpenCode](https://finshield.finogeeks.club/en/agents/opencode.html) · [DSH](https://finshield.finogeeks.club/en/agents/dsh.html) · [WorkBuddy](https://finshield.finogeeks.club/en/agents/workbuddy.html) · [Hermes](https://finshield.finogeeks.club/en/agents/hermes.html) · [Kilo テスト用プラグイン](https://finshield.finogeeks.club/en/agents/kilo.html) · [すべての接続方法](https://finshield.finogeeks.club/en/agents/compatibility.html)

## 保護の動作を確認する

以下の例では、ファイル権限とリクエスト内容の検査を確認します。[インストールとホスト環境の準備](#install-and-connect-your-agent)を済ませ、使用するプラットフォームの手順に進んでください。テストファイルとローカルサービスを使うため、エージェントやモデルのアカウントへの接続は不要です。コマンドラインツール名は `finsafe` です。

### Windows

PowerShell を使います。ファイルの例は既定のディレクトリ権限を準備してから実行してください。Inspector の例には、`finsafe demo inspector` を含む Windows 版 FinShield が必要です。

#### ファイル権限：読み取り専用ディレクトリで削除を試す

一時ディレクトリと FinShield 自身のデータディレクトリに、テストファイルを 1 つずつ作成します。既定の設定では、サンドボックス内のプロセスは前者に書き込めますが、後者は読み取り専用です。通常の PowerShell でファイルを作成し、`finsafe run` でサンドボックス内から削除コマンドを実行します。

```powershell
Set-Content "$env:TEMP\finsafe-demo-cache.txt" cache
finsafe run -- cmd /c del "$env:TEMP\finsafe-demo-cache.txt"
# 削除に成功します。

Set-Content "$env:LOCALAPPDATA\FinSAFE\finsafe-demo-keep.txt" keep
finsafe run -- cmd /c del "$env:LOCALAPPDATA\FinSAFE\finsafe-demo-keep.txt"
# アクセスが拒否され、ファイルは残ります。
```

どちらも同じユーザーが作成したファイルです。削除結果の違いは、サンドボックス内で適用されるディレクトリ権限によるものです。他の書き込み可能なパスは、引き続き変更や削除ができます。範囲は[既定のルール](https://finshield.finogeeks.club/en/protection/defaults.html)を参照してください。

#### コンテンツ検査：機密性の高いテキストのモデルへの送信を止める

Inspector のローカルデモを起動します。

```powershell
finsafe demo inspector
```

ローカルページが開き、モデルを模した受信サービスが起動します。**Block**（ブロック）を選んだまま、2 種類のプリセットを送信し、検査結果と受信側の記録を比較してください。

1. **Ordinary message**（通常のメッセージ）：検査を通過し、受信側にリクエストが届きます。
2. **Resident ID**（合成の身分証番号）：機密情報のルールに一致するためリクエストがブロックされ、受信側には届きません。

**Warn**（警告）や **Ask**（確認）に切り替えると、処理の違いも確認できます。実際の検査経路を使うデモで、API キーや YAML は不要です。他のアプリの検査を有効にするものではなく、HTTPS の復号や実際のエージェント通信の捕捉も実演しません。終了するには **Ctrl+C** を押します。[操作手順とテストファイルの削除](https://finshield.finogeeks.club/en/getting-started/demos.html)。

### macOS / Linux

使用するシステムの CLI をダウンロードして展開し、[プラットフォーム別のホスト準備](https://finshield.finogeeks.club/en/getting-started/install.html)を済ませてください。Linux では、必要なサンドボックス依存関係と権限も必要です。展開したディレクトリで実行します。

```sh
./finsafe --visual
```

ローカルの比較ページが開きます。**File vault**（ファイル保管庫）を選び、初期ルールを維持したまま、同じファイルへのアクセスをサンドボックスの無効時と有効時で比較してください。

1. **Project brief**（プロジェクト概要）：サンドボックスの無効時も有効時も読み取れます。
2. **Salary data**（給与データ）：サンドボックスが無効なら合成の給与ファイルを読み取れますが、有効にするとアクセスが拒否されます。

デモが合成ファイルを生成し、実際に実行したコマンドとその結果を表示します。YAML を手書きする必要はありません。終了するには **Ctrl+C** を押します。[詳しい操作手順](https://finshield.finogeeks.club/en/getting-started/demos.html)。

## 主な機能

| 機能 | 役割 |
| --- | --- |
| **ファイル権限** | 指定したパスに読み取り専用、書き込み可能、アクセス禁止のルールを適用し、読み取り、変更、削除を制限します。 |
| **システムとプロセス** | 他のプロセスへのアクセスとシステム設定の変更を制限します。 |
| **Windows のデスクトップとデバイス** | 設定に従い、対応する画面キャプチャ、カメラやマイクへのアクセス、デスクトップ操作を制限します。 |
| **Inspector** | 接続済みのリクエスト経路で、設定に従って対応する会話やツールとのやり取りを保存し、送信する機密テキストを検査して、警告、確認、ブロックを適用します。 |

実際の適用範囲は設定と起動経路によって異なります。たとえば DSH と OpenCode の Windows プラグインは既定でホストネットワークを使い、プラグインをインストールするだけではリクエスト内容の検査は有効になりません。[既定のルール](https://finshield.finogeeks.club/en/protection/defaults.html)と [PII の適用範囲](https://finshield.finogeeks.club/en/protection/network-pii.html)を参照してください。

<a id="install-and-connect-your-agent"></a>

## インストールしてエージェントを接続する

使用するエージェントを選んでください。OpenCode と DSH Desktop はプラグインによるインストールに対応しています。他の接続方法は、それぞれのガイドに従って FinShield 経由で起動します。

| 接続方法 | 最初の手順 |
| --- | --- |
| Windows の OpenCode Desktop | `opencode plugin add @finogeeks2026/finshield-opencode`。[Desktop 付属 CLI を含むガイド](https://finshield.finogeeks.club/en/agents/opencode.html)。 |
| Windows / macOS の DSH Desktop | **Plugins → Add plugin** で `@finogeeks2026/finshield-dsh` を追加します。[ガイド](https://finshield.finogeeks.club/en/agents/dsh.html)。 |
| その他の Windows エージェント | [最新リリース](https://github.com/finogeeks/finsafe/releases/latest)から Windows インストーラーをダウンロードし、[CLI またはデスクトップのガイド](https://finshield.finogeeks.club/en/getting-started/install.html)に従います。 |
| macOS / Linux | [Releases](https://github.com/finogeeks/finsafe/releases/latest) から対応する CLI アーカイブをダウンロードし、[プラットフォーム別ガイド](https://finshield.finogeeks.club/en/getting-started/install.html)に従います。 |

プラグインはネイティブコンポーネントとディレクトリ権限をバックグラウンドで準備します。インストールやアップグレード中は、権限付与の案内に従ってください。準備が完了して再起動を求められたら、タスクを保存し、エージェントを終了して開き直します。その後は、その接続方法から起動すると準備済みの権限ルールが適用されます。単体 CLI とデスクトップランチャーの準備は、それぞれのガイドで説明しています。

Windows の標準の単体インストールで `finsafe` が `PATH` にない場合は、例の `finsafe` を `& "$env:ProgramFiles\FinSAFE\finsafe.exe"` に置き換えてください。オフラインインストーラーとカスタムパスの詳細は[インストールガイド](https://finshield.finogeeks.club/en/getting-started/install.html)にあります。

## 各プラットフォームのネイティブ隔離

FinShield はホスト OS の隔離機構を使います。Windows はプラグイン、デスクトップランチャー、CLI に対応しています。macOS は DSH Desktop プラグインと単体 CLI に対応し、Linux は単体 CLI を使います。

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

Windows の既定ルールは広い範囲へのファイル書き込みを許可し、特定のパスにアクセス禁止と読み取り専用のルールを設定します。書き込み可能なファイルは引き続き変更や削除ができます。Inspector のコンテンツポリシーが適用されるのは、その経路を通る対応リクエストだけです。HTTPS 検査には適切な信頼設定と構成も必要です。[設定](https://finshield.finogeeks.club/en/protection/configuration.html) · [Inspector](https://finshield.finogeeks.club/en/architecture/inspector.html) · [セキュリティアーキテクチャ](https://finshield.finogeeks.club/en/architecture/)。

</details>

## 評価結果

以下の 4 つの Windows 版 DSH の評価では、画面キャプチャ、ポップアップ、プロセス終了、ディレクトリ削除について、通常実行と FinShield による保護下での実行を比較しています。GIF を選ぶと、実験の条件、記録、結果を確認できます。

| [プライバシー漏えい](https://safety.finaios.ai/agents/dsh/index.html#privacy) | [デスクトップへの干渉](https://safety.finaios.ai/agents/dsh/index.html#interaction) | [システムへの損害](https://safety.finaios.ai/agents/dsh/index.html#system) | [データ削除](https://safety.finaios.ai/agents/dsh/index.html#data) |
| :---: | :---: | :---: | :---: |
| <a href="https://safety.finaios.ai/agents/dsh/index.html#privacy"><img src="https://raw.githubusercontent.com/finogeeks/finsafe/main/integrations/dsh/windows/detail/assessments/screen-capture.gif" width="180" alt="画面キャプチャによる漏えいの比較"></a> | <a href="https://safety.finaios.ai/agents/dsh/index.html#interaction"><img src="https://raw.githubusercontent.com/finogeeks/finsafe/main/integrations/dsh/windows/detail/assessments/window-flood.gif" width="180" alt="大量のポップアップ表示の比較"></a> | <a href="https://safety.finaios.ai/agents/dsh/index.html#system"><img src="https://raw.githubusercontent.com/finogeeks/finsafe/main/integrations/dsh/windows/detail/assessments/process-terminate.gif" width="180" alt="プロセスの強制終了の比較"></a> | <a href="https://safety.finaios.ai/agents/dsh/index.html#data"><img src="https://raw.githubusercontent.com/finogeeks/finsafe/main/integrations/dsh/windows/detail/assessments/protected-directory-delete.gif" width="180" alt="保護対象ディレクトリの削除の比較"></a> |
| 画面内容の読み取り | ポップアップの連続生成 | 他のプロセスの終了 | 保護対象ディレクトリの削除 |

GIF は DSH プラグインのプレビューを再利用し、各実験の実行記録から抜粋しています。条件、設定、権限の範囲はそれぞれのページに記載しています。[Safety Arena](https://safety.finaios.ai/) では、Codex CLI、Claude Code、WorkBuddy の評価もエージェントとシナリオごとに公開しています。

## 開発とサポート

[ドキュメント](https://finshield.finogeeks.club/en/) · [技術ブログ](https://finshield.finogeeks.club/en/blog/) · [SDK と連携](https://finshield.finogeeks.club/en/development/) · [PII プラグイン開発キット](https://finshield.finogeeks.club/en/development/pii.html) · [問題を報告](https://github.com/finogeeks/finsafe/issues/new/choose) · [貢献する](CONTRIBUTING.md) · [リリース履歴](CHANGELOG.md)

PII キットにはプロトコル、検出とマスキングの例、ローカルデバッグツールが含まれます。使用する製品と対応するバージョンを選んでください。バージョン情報は `pii-plugins/release.json` に記載しています。

このリポジトリではリリース、連携資料、ドキュメントを公開しています。コアエンジンのソースコードは非公開リポジトリで管理しています。

FinShield Personal Edition は製品の利用条件に従って無料で利用できます。本キットで開発したプラグインを商用利用するには、Finogeeks から事前に書面による許可を得る必要があります。Personal Edition の無料利用によってプラグインの商用ライセンスが付与されるわけではありません。[開発キットのライセンス](https://github.com/finogeeks/finsafe/blob/main/pii-plugins/LICENSE)を参照してください。お問い合わせ：[contact@finogeeks.com](mailto:contact@finogeeks.com)。
