---
title: "JetBrainsの2026年調査を読む：CI/CDと開発エコシステムの流行り廃り"
emoji: "📊"
type: "tech"
topics: ["cicd", "githubactions", "jenkins", "devops", "jetbrains"]
published: false
---

<!--
調査メモ（公開前に消す）
- 2026-12-12 に原文（下の 4 本 + devecosystem.jetbrains.com/artificial-intelligence）を Chrome で開いて数値を照合済み
- 「AI in DevOps: Why Adoption Lags in CI/CD（2026-04）」は未読。本文の数値には使っていない
-->

## この記事について

JetBrains が出している 2026 年の調査・記事を読んで、CI/CD まわりを中心に翻訳・要約したもの。

元にした調査・記事

- State of Developer Ecosystem 2026（年次の開発者調査）
  - https://devecosystem.jetbrains.com/
  - https://blog.jetbrains.com/research/2026/11/state-of-developer-ecosystem-2026/
- Best CI/CD Tools in 2026: Survey Data, Features, And Pricing（2026-03 公開、2026-12 に 2026 年調査のデータで更新、TeamCity ブログ）
  - https://blog.jetbrains.com/teamcity/2026/03/best-ci-tools/
- 関連して見つけたもの
  - The State of CI/CD in 2026（2026-10）https://blog.jetbrains.com/teamcity/2026/10/state-of-cicd-2026-report/
  - AI in DevOps: Why Adoption Lags in CI/CD（2026-04）https://blog.jetbrains.com/teamcity/2026/04/ai-in-devops/
  - Best GitHub Actions Alternatives in 2026（2026-11）https://blog.jetbrains.com/teamcity/2026/11/github-actions-alternatives/

注意: TeamCity は JetBrains の製品なので、CI ツール比較記事はベンダーの記事として読む。

## Developer Ecosystem 2026 の全体像

- 回答者: 28,945 人、198 の国と地域（調査期間は 2026 年 5〜7 月）
- JetBrains ユーザーに偏らないよう、JetBrains ユーザーの回答比重を 10% 下げて補正している
  - → 過去年と単純比較できない数字がある

### 言語

- **Python が JavaScript を抜いて、初めて最も使われる言語に**（65%）
- PostgreSQL が +9pt で 59%、MySQL は 54% で横ばい
- 「Language Promise Index」（今後伸びそうな言語の指標）は TypeScript が首位、次いで Rust、Python
  - TypeScript の利用は 2017 年から 3 倍以上

**解釈**: AI・データ系で Python が伸び続けた結果。Web の JS/TS は「TS に寄せる」流れがさらに進んでいる。

## Developer Ecosystem 2026: AI・エージェント

- 雇用されている開発者の **半分以上が、タスクの 60% 超でエージェントを使っている**
- 新しい AI ツールを今後 1 年で試す予定がないのは 23% だけ
- 一方で負担も増えている（AI を仕事で日常的に使う開発者が挙げた摩擦）
  - 58%: AI が生成したコードなどのレビューに使う時間が増えた
  - 42%: AI が生成したコードなどの修正・書き直しに使う時間が増えた
  - 46%: コードへの所有感が減った
- 経験による違い
  - 経験 1〜2 年の 60% が「AI の解の方が自分より（やや・かなり）良い」と答える
  - 経験 16 年以上だと 47%
  - シニアほど、プロンプトだけでなく「ガイドライン・仕様・検証の手段」をエージェントに渡している
- マネージャー: 51% の組織がトークン使用量を追っているが、それを有用な指標と思っているのは 30%
  - 逆に「正味の時間短縮」は 39% が有用と考えるが、追っているのは 28%

**解釈**: 「書く」は AI に寄ったが、「レビュー」と「検証」が人間のボトルネックとして残った。シニアは“検証手段を渡す”方向で適応している。

## Best CI/CD Tools in 2026 の要点

- 結論は「コードが GitHub なら GitHub Actions、GitLab なら GitLab CI/CD から始める」。セルフホスト・ハイブリッドや複雑なパイプラインが要るなら Jenkins、TeamCity、GitLab self-managed、Azure Pipelines、Buildkite を見る
- 仕事で CI を使う開発者ベースだと GitHub Actions（38%）と Jenkins（37%）がほぼ並び、GitLab CI（23%）、Azure DevOps（12%）が続く
  - 2025 年は Jenkins 42%、GitHub Actions 40% で Jenkins が上だった。Jenkins が約 5pt 減り、GitHub Actions はほぼ横ばい
- 会社の規模で首位が入れ替わる
  - 従業員 50 人以下は GitHub Actions が明確に上（2〜10 人で 55% 対 22%）
  - 1,000 人超は Jenkins が上（1,001〜5,000 人で 48% 対 32%）
- 個人プロジェクトでは GitHub Actions が 56%（前年 48%）と大きく先行
- ゲーム開発向けには GitHub Actions、GitLab CI/CD、Jenkins、Unity Build Automation、Epic Horde、TeamCity が挙がっている

主なツールの比較（原文の早見表から抜粋。価格は 2026-11-26 時点の定価）

| ツール | 向いている用途 | 無料枠 / 最低価格 | 主なトレードオフ |
| --- | --- | --- | --- |
| GitHub Actions | コードが GitHub にあるチーム | 無料プランで月 2,000 分、Team は $4/ユーザー/月 | GitHub に縛られる |
| GitLab CI/CD | 1 つの DevSecOps 基盤にまとめたいチーム | 無料で 400 分、Premium は $29/ユーザー/月 | GitLab をコード置き場にしていると最も活きる |
| Jenkins | 最大限の自由度とカスタムワークフロー | 無料（インフラと保守は自前） | プラグインとアップグレードの保守 |
| Azure Pipelines | Microsoft / Azure 中心の組織 | ホスト型ジョブ 1 つ（月 1,800 分）無料、追加は $40/月 | Microsoft エコシステム内で最も強い |
| TeamCity | 複雑なビルドチェーン、ハイブリッド構成 | オンプレは 3 エージェントまで無料、Cloud は €15/コミッター/月〜 | 高度な機能には学習コスト |
| CircleCI | 並列ビルドを任せたいクラウドネイティブなチーム | 月 30,000 クレジット無料、Performance は $15/月〜 | クレジット制なので監視が要る |
| Buildkite | 自前の計算資源で大きなビルドを回す | 5 ユーザーまで無料、Pro は $30/アクティブユーザー/月 | エージェントの運用・スケールは自分持ち |
| Bitbucket Pipelines | Bitbucket Cloud と Jira のチーム | 月 50 分無料、Standard は $3.65/ユーザー/月 | Bitbucket Cloud 専用 |

注意: TeamCity の会社の記事なので、TeamCity の位置付けは割り引いて読む（原文もランク付けはしないと明記している）。

## State of CI/CD 2026（2026-10）: ツールシェア

組織単位で見た数字（CI/CD Tools Adoption Survey、598 回答）

| ツール | 2025 | 2026 |
| --- | --- | --- |
| GitHub Actions | 41% | **47%** |
| GitLab CI | 34% | 32% |
| Jenkins | 31% | 28% |
| Azure DevOps Server | 14% | 15% |
| TeamCity | 7% | 10% |

- 62% はツールを乗り換える予定なし。乗り換えを考える理由はスケール時のコスト 24%、保守の手間 23%、ツールの集約 22%、設定の複雑さ 21%
- CI/CD ツールが 2 つの組織は 25%（2025 年は 33%）、3 つ以上は 17%（同 12%）
  - 2 つは移行途中の過渡期、3 つ以上は部署・顧客・買収などによる構造的なもの、という見立て
- 別記事（Best GitHub Actions Alternatives in 2026）では、GitHub Actions を使う組織の 63% が別の CI/CD ツールも動かしている。併用先は Jenkins 25.0%、GitLab CI 22.2%、Azure DevOps 13.9%、TeamCity 7.0%（n=388）
- 開発者個人に聞く Developer Ecosystem では Jenkins が 37%、TeamCity が 4%。組織に聞くこの調査（28%、10%）とはズレる、と JetBrains 自身が注記している
  - → 「誰に聞いたか（開発者個人か組織か）」で順位が変わる

**流行り**: GitHub Actions の一強化が続く
**廃り**: Jenkins・GitLab CI はじわじわ減。ただし「1 つに統一」ではなく「併用」が普通

## State of CI/CD 2026: クラウド回帰ではなく「セルフホスト回帰」

- DevOps をやっている開発者のうち CI/CD パイプラインを使っているのは 83.4%
  - コンテナ化（+オーケストレーション）50%、IaC 39% より圧倒的に普及
  - 伸びたのは「AI を使った運用」だけで、7% → 14% に倍増
- オンプレの CI/CD が 5 年で最高の 30.5%
- フルマネージドのクラウド CI は 2022 年のピークから 7pt 減
- 72.8% が「自分たちが管理するインフラ」でメインの CI/CD を動かしている（オンプレ 30.5% + 自前管理のクラウドインスタンス 42.3%）。フルマネージドは 24.4%

**解釈**: 「SaaS の CI に全部任せる」は頭打ち。コスト・ビルド時間・セキュリティ（サプライチェーン）・AI 用の大きなマシンなどの理由で、ランナーは自分で持つ流れ。GitHub Actions でも self-hosted runner が前提になりつつある、と読める。

## State of CI/CD 2026: AI はパイプラインの「中」ではなく「周り」

- 48.8% の組織が、何らかの CI/CD タスクに AI を使っている
- しかし **ビルドやテストの中で AI のステップを動かしているのは 8% だけ**
  - ビルドを止められる AI の品質・セキュリティチェックは 15%。「実行役」より「拒否権」を先に渡している
- MCP サーバーかエージェントスキル経由で CI/CD を触っている組織が 28%。CI/CD ツール組み込みの AI アシスタントを使うのは 10%
- 使い道
  - マージ前の変更レビュー 34%
  - ビルド・テスト失敗の原因調査 24%
  - パイプラインで動くテストの作成・修正 23%
- CI/CD に AI を使っていない組織のうち、「使い道・価値が見えない」は 2025 年の 60% → 2026 年は 27% に減少
- AI を使っている組織の悩みは、AI の変更が多すぎてレビューが詰まる 36%、AI の変更の信頼性を判断しにくい 35%。「AI のコードでビルドが壊れる」は 20% にとどまる

**解釈**: パイプライン自体は決定的（deterministic）であってほしいので、AI は外側で「失敗ログを読む」「PR をレビューする」役に収まっている。Developer Ecosystem の「レビュー時間が増えた 58%」と同じ話が CI でも起きている。

## まとめ: 2026 年の流行り廃り（CI/CD 視点）

流行り

- GitHub Actions（組織の 47%）
- セルフホスト / 自前インフラでの CI 実行
- エージェント（MCP など）から CI を操作する
- AI による「失敗の調査」と「マージ前レビュー」

廃り（というより停滞）

- Jenkins・GitLab CI の緩やかな減少
- フルマネージド CI への全面依存
- CI ツールに組み込まれた AI アシスタント（使われているのは 1 割）

自分の感想

- 書くのは速くなったが、**検証とレビューが詰まる**のが 2026 年の共通テーマ
- CI は「AI が書いたコードを止める最後の決定的な関門」としての役割が強くなりそう
