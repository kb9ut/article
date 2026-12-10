<!--
Zenn のスクラップは GitHub 連携（zenn-cli）では管理できないため、ここに下書きを置いている。
公開時は zenn.dev でスクラップを新規作成し、下の「---- コメント N ----」単位で 1 コメントずつ貼る。

調査メモ（公開前に消す）
- devecosystem.jetbrains.com と blog.jetbrains.com は作業環境から直接開けなかった
  → 数値は JetBrains 公式ブログの検索結果スニペットと二次報道から拾っている
- ⚠️ が付いた数値は、週末に原文を開いて必ず照合する
-->

# JetBrains の 2026 年調査を読む：CI/CD と開発エコシステムの流行り廃り

---- コメント 1 ----

## このスクラップについて

JetBrains が出している 2026 年の調査・記事を読んで、CI/CD まわりを中心に翻訳・要約していくメモ。

読むもの

- State of Developer Ecosystem 2026（年次の開発者調査）
  - https://devecosystem.jetbrains.com/
  - https://blog.jetbrains.com/research/2026/11/state-of-developer-ecosystem-2026/
- Best CI/CD Tools in 2026: Survey Data, Features, And Pricing（2026-03、TeamCity ブログ）
  - https://blog.jetbrains.com/teamcity/2026/03/best-ci-tools/
- 関連して見つけたもの
  - The State of CI/CD in 2026（2026-10）https://blog.jetbrains.com/teamcity/2026/10/state-of-cicd-2026-report/
  - AI in DevOps: Why Adoption Lags in CI/CD（2026-04）https://blog.jetbrains.com/teamcity/2026/04/ai-in-devops/
  - Best GitHub Actions Alternatives in 2026（2026-11）https://blog.jetbrains.com/teamcity/2026/11/github-actions-alternatives/

注意: TeamCity は JetBrains の製品なので、CI ツール比較記事はベンダーの記事として読む。

---- コメント 2 ----

## Developer Ecosystem 2026 の全体像

- 回答者: 28,945 人、198 の国と地域 ⚠️
- JetBrains ユーザーに偏らないよう、JetBrains ユーザーの回答比重を 10% 下げて補正している
  - → 過去年と単純比較できない数字がある

### 言語

- **Python が JavaScript を抜いて最も使われる言語に**（65%） ⚠️
- PostgreSQL が +9pt で 59%、MySQL は 54% で横ばい ⚠️
- 「Language Promise Index」（今後伸びそうな言語の指標）は TypeScript が首位、次いで Rust、Python ⚠️
  - TypeScript の利用は 2017 年から 3 倍以上

**解釈**: AI・データ系で Python が伸び続けた結果。Web の JS/TS は「TS に寄せる」流れがさらに進んでいる。

---- コメント 3 ----

## Developer Ecosystem 2026: AI・エージェント

- 雇用されている開発者の **半分以上が、タスクの 60% 超でエージェントを使っている** ⚠️
- 新しい AI ツールを今後 1 年で試す予定がないのは 23% だけ ⚠️
- 一方で負担も増えている ⚠️
  - 58%: AI のコードのレビューに使う時間が増えた
  - 42%: AI のコードの修正・書き直しに使う時間が増えた
  - 46%: AI のせいで「自分のコード」という所有感が減った
- 経験による違い ⚠️
  - 経験 1〜2 年の 60% が「AI の解の方が自分より良い」と答える
  - 経験 16 年以上だと 47%
  - シニアほど、プロンプトだけでなく「ガイドライン・仕様・検証の手段」をエージェントに渡している
- マネージャー: 51% の組織がトークン使用量を追っているが、それを有用な指標と思っているのは 30% ⚠️

**解釈**: 「書く」は AI に寄ったが、「レビュー」と「検証」が人間のボトルネックとして残った。シニアは“検証手段を渡す”方向で適応している。

---- コメント 4 ----

## Best CI/CD Tools in 2026（2026-03）の要点

原文は直接開けなかったので、見えた範囲のメモ。⚠️ 週末に原文で埋める。

- Jenkins は OSS の CI/CD として最も使われている。仕事で CI を使う開発者の 37% ⚠️
- 開発者ベースだと GitHub Actions（38%）と Jenkins（37%）がほぼ並び、GitLab CI（23%）、Azure DevOps（12%）が続く ⚠️
- JetBrains 自身が「調査によって Jenkins が 28% だったり 37% だったりする」「TeamCity も 9% と 4%」と、調査間の数字のズレを認めている ⚠️
  - → 「誰に聞いたか（開発者個人か組織か）」で順位が変わる
- 選び方は「ホスティング形態」と「エコシステム」で分ける
  - セルフホスト / ハイブリッド: TeamCity、Jenkins、GitLab self-managed、Azure DevOps Server
  - クラウドなら最近のツールはどれも大体いける。エコシステムとコストで選ぶ
- ユースケース別の表があり、ゲーム開発向けに TeamCity / GitHub Actions / GitLab CI/CD / Jenkins が並んでいる ⚠️

TODO: 原文のツール一覧（各ツールの強み・弱み）と価格表を翻訳して追記

---- コメント 5 ----

## State of CI/CD 2026（2026-10）: ツールシェア

組織単位で見た数字 ⚠️

| ツール | 2025 | 2026 |
| --- | --- | --- |
| GitHub Actions | 41% | **47%** |
| GitLab CI | - | 32%（微減） |
| Jenkins | - | 28%（微減） |
| Azure DevOps Server | - | 15% |
| TeamCity | 7% | 10% |

- 62% はツールを乗り換える予定なし ⚠️
- 25% の組織が CI/CD ツールを 2 つ以上、17% が 3 つ以上併用 ⚠️
- GitHub Actions を使う組織の中でも Jenkins 25%、GitLab CI 22.2%、TeamCity 7% が併用されている ⚠️

**流行り**: GitHub Actions の一強化が続く
**廃り**: Jenkins・GitLab CI はじわじわ減。ただし「1 つに統一」ではなく「併用」が普通

---- コメント 6 ----

## State of CI/CD 2026: クラウド回帰ではなく「セルフホスト回帰」

- DevOps をやっている開発者のうち CI/CD パイプラインを使っているのは 83.4% ⚠️
  - コンテナ化（+オーケストレーション）50%、IaC 39% より圧倒的に普及
- オンプレの CI/CD が 5 年で最高の約 31% ⚠️
- フルマネージドのクラウド CI は 2022 年のピークから 7pt 減 ⚠️
- 72.8% が「自分たちが管理するインフラ」でメインの CI/CD を動かしている。フルマネージドは 24.4% ⚠️

**解釈**: 「SaaS の CI に全部任せる」は頭打ち。コスト・ビルド時間・セキュリティ（サプライチェーン）・AI 用の大きなマシンなどの理由で、ランナーは自分で持つ流れ。GitHub Actions でも self-hosted runner が前提になりつつある、と読める。

---- コメント 7 ----

## State of CI/CD 2026: AI はパイプラインの「中」ではなく「周り」

- 約半数の組織が、何らかの CI/CD タスクに AI を使っている ⚠️
- しかし **ビルドやテストの中で AI のステップを動かしているのは 8% だけ** ⚠️
- エージェント的なインターフェース（MCP / エージェントスキル）経由で CI/CD を触っている組織が 1/4 超。CI/CD ツール組み込みの AI アシスタントを使うのは 10% ⚠️
- 使い道 ⚠️
  - マージ前の変更レビュー 34%
  - ビルド・テスト失敗の原因調査 24%
- 「AI の使い道・価値が見えない」は 2025 年の 60% → 2026 年は 27% に減少 ⚠️
- 一方で「AI が生成した変更でコードレビューが詰まる」「信頼性の評価が難しくなった」という声 ⚠️

**解釈**: パイプライン自体は決定的（deterministic）であってほしいので、AI は外側で「失敗ログを読む」「PR をレビューする」役に収まっている。Developer Ecosystem の「レビュー時間が増えた 58%」と同じ話が CI でも起きている。

---- コメント 8 ----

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

<!-- TODO: 原文確認後、⚠️ を外す。数字が違えば直す -->
