---
title: "pstack と TanStack Oracles を比べてみた"
emoji: "🔮"
type: "tech"
topics: ["ai", "testing", "typescript", "cursor", "claudecode"]
published: false
---

## はじめに

コーディングエージェント向けのスキル集 pstack が流行っています。
次のような Zenn の記事で詳しく解説されています。

https://zenn.dev/canly/articles/ca6875cd79539f

https://zenn.dev/karamage/articles/5c3f8370b2b370

https://zenn.dev/jnst/articles/pstack-cursor-plugin

最近は TanStack Oracles というツールも出てきたので、pstack と比較する形で調べてみました。
Google Trends で調べたところ、2026 年 12 月 3 日から検索され始めていました。

※2026 年 12 月時点の pstack v0.15.51 と `@tanstack/oracles` v0.0.7（early preview）に基づきます

## TL;DR

- **pstack**: **どう作業するか**
  - エージェントの**働き方**を決める Markdown のスキル集。[^pstack] 開始のコマンドが `/poteto-mode` に集約されており、やりたいことに合った手順（プレイブック）を選んで進める
- **TanStack Oracles**: **何を守るか**を固定する
  - ソフトウェアが守るべき**ルール（law）**を実行できる形で書く。Vitest と fast-check（ランダムな入力を大量に作って試すライブラリ）ベースのテストツール。エージェント用のスキルも付く[^intro]
  - Oracles で書くテストは「オラクル」と呼ぶ。実装の結果が正しいかを判定する、答え合わせ役のこと
- 「証拠を出させる」「検査そのものを疑う」という考えは共通している
- 未検証ですが、互いに競合するものではないので、例えば pstack の検証ステップで TanStack Oracles を回す組み合わせもできそう

## 共通する考え

どちらも、言葉で頼むだけでなく、**実際に動かして確かめる**方向です。

| 考え | pstack | Oracles |
| --- | --- | --- |
| 「できました」を信じない | 実物を動かす<br>`prove-it-works`[^prove] | 本物のコードを動かす |
| 中身より結果を見る | 利用者目線でテスト<br>`test-behavior-not-implementation`[^behavior] | お手本の実装と比べる |
| テストも疑う | コードを壊して確認[^formal] | コードや結果を壊して確認 |
| 学びは仕組みにする | lint などに落とす<br>`encode-lessons-in-structure`[^lessons] | テストにして残す |

## 違う考え

一番大きな違いは、**人間の判断をどこに入れるか**だと思いました。
pstack は作業の進め方を先に決めておき、あとはエージェントに任せます。
Oracles は「何が正しいか」を一件ずつ人間が決め、それをエージェントに機械的に守らせます。

| 観点 | pstack | Oracles |
| --- | --- | --- |
| 固定するもの | 手順と判断基準 | 守るルール（law） |
| 仕様の置き場所 | コード<br>"the best spec is code"[^pstack] | ルールとお手本の実装 |
| 人間の役割 | 後から軌道修正[^human] | ルールを先に承認[^explore] |
| 対象 | 開発作業全般 | 特定の機能 |

## バグ修正で比べてみた

AI に LRU キャッシュ（満杯になると、最も長く使っていないデータを捨てる仕組み）にバグを 2 つ仕込んでもらいました。
例ベースのテストを 3 本書いても、すべて通る状態です。

```ts
get(key: K): V | undefined {
  const value = this.map.get(key)
  if (!value) return undefined // BUG1: 0 や '' をミス扱いする
  // ...
}

put(key: K, value: V): void {
  if (this.map.size >= this.capacity) { // BUG2: 既存キーの更新でも追い出す
    // ...
  }
  // ...
}
```

### pstack の手順

出発点は**報告されたバグ**です。
bug-fix プレイブックは次の流れです（手順書を読んだだけで、実行はしていません）。[^bugfix]

1. エージェント自身が再現する
2. 仮説を立てて、実行時の証拠で原因を絞る
3. 必要最小限の修正をする
4. 元の再現が通ることを確かめる
5. 失敗する再現、修正の順にコミットして PR を作る

### TanStack Oracles の手順

出発点は**ルール（law）**です。今回はこの 1 つだけを書きました。

> どんな操作列でも、`get` の戻り値とキーの順番は、配列で単純に書いた LRU と一致する

バグごとのテストケースを考えなくても、色々な順の操作を自動で試して小さな反例を出してくれます。

```text
Counterexample: [{"capacity":1,"ops":[{"kind":"put","key":"b","value":0},{"kind":"get","key":"b"}]}]
```

「容量 1 で `0` を入れて取り出すと失敗する」、つまり BUG1 です。
別のシードの反例からは BUG2 も見つかりました。
2 つ直すと全テストが通りました。
次に `oracle-gaps`（コードをわざと少し壊して、テストが気づくかを調べるコマンド）を実行すると、最初は 1 件の見逃しがありました。
例外も記録するようにオラクルを直すと、壊したコード 19 個をすべて検出できました。

なお、このテストは仕込んだバグを知っている状態で作っています。
知らないバグも見つけられることを示すものではなく、pstack との進め方の違いを見るための例です。

## pstack と比べた Oracles の特徴

- **答えを別に計算する**: 期待値を手で並べるのではなく、単純に作ったお手本が計算する。
  - 一方 pstack の形式検証スキルは、専用の検証ツールがない言語では、お手本を作らず本物のコードを試す方針[^formal]
- **再現が通っても終わりにしない**: TanStack Oracles の作者は "I no longer want agents stopping at a passing reproduction." (再現テストが通っただけで、エージェントに作業を止めてほしくない) と書いている[^db]
- **テストの穴を測る**: コードを壊しても気づけない箇所（gap）を洗い出し、作者は gap を放置しない方針です[^intro]
- **狭くて深い**: pstack のように作業全体は面倒を見ない。その代わり、キャッシュ、同期、状態遷移のようなロジックに向く

[^pstack]: [pstack README - cursor/plugins](https://github.com/cursor/plugins/tree/main/pstack)
[^intro]: [Introducing TanStack Oracles](https://tanstack.com/blog/introducing-tanstack-oracles)
[^prove]: [原則の本文](https://github.com/cursor/plugins/blob/main/pstack/skills/principle-prove-it-works/SKILL.md)
[^behavior]: [原則の本文](https://github.com/cursor/plugins/blob/main/pstack/skills/principle-test-behavior-not-implementation/SKILL.md)
[^lessons]: [原則の本文](https://github.com/cursor/plugins/blob/main/pstack/skills/principle-encode-lessons-in-structure/SKILL.md)
[^human]: 戻せる作業が対象。データ削除などの戻せない操作の前には止まる（[poteto-mode](https://github.com/cursor/plugins/blob/main/pstack/skills/poteto-mode/SKILL.md)）
[^formal]: [create-formal-verification-skill](https://github.com/cursor/plugins/blob/main/pstack/skills/create-formal-verification-skill/SKILL.md)
[^explore]: [oracles-explore スキル](https://github.com/TanStack/oracles/blob/main/packages/oracles/skills/oracles-explore/SKILL.md)
[^bugfix]: [bug-fix プレイブック](https://github.com/cursor/plugins/blob/main/pstack/skills/poteto-mode/playbooks/bug-fix.md)
[^db]: [TanStack DB 1.0 RC1: Going All In on Oracles](https://tanstack.com/blog/tanstack-db-1.0-rc1-going-all-in-on-oracles)
