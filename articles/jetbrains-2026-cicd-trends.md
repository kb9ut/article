---
title: "JetBrainsの2026年調査を読む"
emoji: "📊"
type: "tech"
topics: ["cicd", "githubactions", "jenkins", "devops", "jetbrains"]
published: false
---

## この記事について

JetBrains が出している 2026 年の調査を読み、CI/CD まわりを中心に要約してみました。

- State of Developer Ecosystem 2026
  - https://devecosystem.jetbrains.com/
  - https://blog.jetbrains.com/research/2026/11/state-of-developer-ecosystem-2026/
- The State of CI/CD in 2026
  - https://blog.jetbrains.com/teamcity/2026/10/state-of-cicd-2026-report/
- Best CI/CD Tools in 2026
  - https://blog.jetbrains.com/teamcity/2026/03/best-ci-tools/
- Best GitHub Actions Alternatives in 2026
  - https://blog.jetbrains.com/teamcity/2026/11/github-actions-alternatives/

CI/CD の 3 本は TeamCity（JetBrains の製品）のブログ記事なので、ベンダーの記事として読んでいます。

## 言語

- **Python が JavaScript を抜いて、初めて最も使われる言語に**（65%）
- PostgreSQL が 59%、MySQL は 54% で横ばい
- Language Promise Index（今後伸びそうな言語の指標）は TypeScript、Rust、Python の順番
- TypeScript の利用は 2017 年から 3 倍以上

## AI

- 雇用されている開発者の **半分以上が、タスクの 60% 超でエージェントを使っている**
- 増えた負担
  - 58%: AI が生成したコードなどのレビューに使う時間が増えた
  - 42%: AI が生成したコードなどの修正に使う時間が増えた
  - 46%: コードへの所有感が減った
- 経験による違い
  - 経験 1〜2 年の 60% が「AI の方が自分より良い」と答えた
  - 経験 16 年以上だと 47%
  - シニアほど、プロンプトだけでなく「ガイドライン・仕様・検証の手段」をエージェントに渡している
- マネージャー: 51% の組織がトークン使用量を計測しているが、それを有用な指標と思っているのは 30%

## Best CI/CD Tools in 2026

- 結論は「GitHub なら GitHub Actions、GitLab なら GitLab CI/CD から始める」
  - セルフホスト・複雑なパイプラインが必要なら Jenkins、TeamCity、GitLab self-managed、Azure Pipelines、Buildkite を
- 仕事で CI を使う開発者では、GitHub Actions（38%）と Jenkins（37%）が同じくらい、GitLab CI（23%）、Azure DevOps（12%）と続く
  - 2025 年は Jenkins 42%、GitHub Actions 40% で Jenkins が上だった
- 会社の規模で首位が変わる。50 人以下は GitHub Actions が上、1,000 人超は Jenkins が上
- 個人プロジェクトだと GitHub Actions が大きく先行
- 組織単位では、CI/CD ツールが 2 つの組織は 25%、3 つ以上は 17%
- 別記事（Best GitHub Actions Alternatives in 2026）では、GitHub Actions を使う組織の 63% が別の CI/CD ツールも動かしている
  - 併用先は Jenkins 25.0%、GitLab CI 22.2%、Azure DevOps 13.9%、TeamCity 7.0%

## State of CI/CD 2026: セルフホスト回帰

- オンプレの CI/CD が 5 年で最高の 30.5%
- フルマネージドのクラウド CI は 2022 年のピークから 7pt 減
- 72.8% がセルフホストでメインの CI/CD を動かしている

## State of CI/CD 2026: AI はパイプラインの外で使われている

- 48.8% の組織が、何らかの CI/CD タスクに AI を使っている
- しかし **ビルドやテストの中で AI を利用したステップを動かしているのは 8%**
  - ビルドを止められる AI の品質・セキュリティチェックは 15%。「実行役」より「拒否権」を先に渡している
- MCP サーバーかエージェントスキル経由で CI/CD を触っている組織が 28%
- CI/CD ツール組み込みの AI アシスタントを使うのは 10%
- 使い道
  - 34%: マージ前の変更レビュー
  - 24%: ビルド・テスト失敗の原因調査
  - 23%: パイプラインで動くテストの作成・修正
- AI を使っている組織の悩み
  - 36%: AI の変更が多すぎてレビューが詰まる
  - 35%: AI の変更の信頼性が判断しにくい
  - 20%: AI のコードでビルドが壊れる
