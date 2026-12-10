---
title: "pstack と TanStack Oracles を同じバグで比べる：エージェント時代の「振る舞い」を軸にした開発"
emoji: "🔮"
type: "tech"
topics: ["ai", "testing", "typescript", "cursor", "claudecode"]
published: false
---

<!--
下書きメモ（公開前に消す）
- Oracles 側は実際に動かした結果（samples/pstack-vs-oracles/logs/）を貼ってある（2026-12-10 実行）
- pstack 側は TODO: 週末に Cursor or Claude Code で実行して、出てきた成果物で差し替える
  - 手順は samples/pstack-vs-oracles/README.md
- 調べた版: pstack 0.15.51（cursor/plugins）、@tanstack/oracles 0.0.5
-->

## 前提

- 2026-12 時点の情報
- pstack: `cursor/plugins` リポジトリの `pstack`（v0.15.51）
- TanStack Oracles: `@tanstack/oracles`（v0.0.5、early preview）
- サンプル: わざとバグを 2 つ仕込んだ TypeScript の LRU キャッシュ

## TL;DR

- どちらも「コーディングエージェントに **振る舞い（behavior）を証明させる**」ための道具
  - ただし Gherkin（Given/When/Then）の古典的 BDD ではない。「実装ではなく、外から観測できる振る舞いを軸にする」という意味での広義の振る舞い駆動
- **pstack は「働き方（プロセス）」**、**Oracles は「検証の成果物（実行できる仕様）」**
  - pstack: エージェントに「再現 → 原因特定 → 修正 → 実物で検証 → PR」という手順と原則を守らせるスキル集
  - Oracles: 「守るべき法則（law）」と「素朴な独立モデル」を書き、生成した大量の操作列で本物の実装と突き合わせるテストフレームワーク
- 組み合わせられる。pstack の「検証」ステップの中身として Oracles を使う、が一番おいしそう

## そもそも何か

### pstack

- 作者: Lauren Tan（poteto）。React Compiler のコアチームで、Cursor のエンジニア
- Cursor 公式プラグインリポジトリ `cursor/plugins` の 1 プラグイン。Claude Code 用のアダプタもある
- 中身は **SKILL.md（Markdown のスキル）の束**。コードのライブラリではない
- キャッチコピーは「if you want to go fast, go deep first」
  - AI が大量の“slop（雑な）コード”を書く問題への回答として、**少なく、質の高いコード**を書かせる

### TanStack Oracles

- 作者: Kyle Mathews（TanStack DB の開発の中で生まれた）
- npm パッケージ `@tanstack/oracles` + gap 検出 CLI `oracle-gaps` + エージェント用スキル
- **Vitest と fast-check の上に乗ったテストフレームワーク**
- property-based testing / model-based testing / fuzzing / mutation testing を 1 つにまとめたもの
- 「決めたこと（法則）がそのまま次のエージェントのための“実行できる記憶”になる」という思想

## ベースとなるもの・共通点・違い

### ベース

| | pstack | TanStack Oracles |
| --- | --- | --- |
| 実体 | Markdown のスキル + サブエージェント定義 | TypeScript ライブラリ + CLI + スキル |
| 乗っているもの | Cursor（Claude Code はアダプタ経由） | Vitest + fast-check（エージェントは何でもよい） |
| 言語 | 言語非依存 | JS/TS が最も強い。他言語は移植中 |
| インストール | `/add-plugin pstack` | `pnpm add -D @tanstack/oracles` |
| 入口 | `/poteto-mode <やりたいこと>` | `oracles-explore` スキルを読ませるプロンプト |

### 共通するもの

- **対象はコーディングエージェント**。人間が全部書くことを想定していない
- **「動いた」の証拠を求める**
  - pstack: 原則 `prove-it-works`「コンパイルが通った、は証拠ではない。実物で確認する」
  - Oracles: 独立モデルとの比較で、実装の出力そのものを判定する
- **実装ではなく振る舞いをテストする**
  - pstack: 原則 `test-behavior-not-implementation`
  - Oracles: driver が「ユーザーから見える値」だけを `observe` する
- **バグはまず再現（失敗する証拠）を残してから直す**
  - pstack: bug-fix プレイブックで「失敗する再現を、修正より先に git 履歴に積む」
  - Oracles: 「バグはまずオラクルに入れ、修正はその後」
- **検証が一番のボトルネック**という問題意識

### 違うもの

| 観点 | pstack | TanStack Oracles |
| --- | --- | --- |
| 何を決めるか | エージェントの**手順と判断基準** | ソフトウェアの**約束（law）** |
| 主な成果物 | 小さく並んだコミット、PR、検証の証拠（ログ・動画・スクショ） | オラクルファイル（`*.oracle.property.test.ts`）、gap レポート |
| テストの書き方 | 例ベースでも何でもよい。安いなら TDD | 生成した入力・操作列 × 独立モデル |
| テスト自体の検証 | 複数モデルでレビュー（`/interrogate`） | ミューテーション（わざと壊したコードを検出できるか） |
| 対象範囲 | 機能追加・リファクタ・性能・PR 運用・夜間自動実行まで | 1 つの関数・機能・相互作用の正しさ |
| 計画 | 「最良の仕様はコード」。計画スキルはあえて持たない | 法則を人間が承認してから作る |

## 構成と動かし方

### pstack

```bash
# Cursor
/add-plugin pstack
/setup-pstack           # 役割ごとに使うモデルを選ぶ

# Claude Code
/plugin marketplace add cursor/plugins
/plugin install pstack@cursor-plugins
/pstack:setup-pstack
```

あとは `/poteto-mode` に「何をしたいか」を書くだけ。

```text
/poteto-mode この LRU キャッシュに不具合報告が来ている。repro first, then fix and verify.
```

`poteto-mode` はルーターで、依頼を 22 個のプレイブックのどれかに振り分け、その手順を TODO リストとしてそのまま開く。
バグ修正なら bug-fix プレイブックが選ばれる。

1. 自分で再現する（ユーザーに再現を頼まない）
2. 仮説を立てて二分探索で原因を絞る（推測しない、計測する）
3. 修正を計画し、実装はサブエージェントに委譲
4. 同じ面（surface）で検証。元の再現が通ること
5. 失敗する再現 → 修正 の順でコミットを積む（安いなら `/tdd`）
6. PR を開く

これを支える 24 の原則（`laziness-protocol`、`fix-root-causes`、`prove-it-works` など）を `poteto-mode` が最初に読み込む。

### TanStack Oracles

エージェントにこれを貼るのが公式の入口。

```text
Show me what oracle testing with @tanstack/oracles can find in this repository.

Download https://raw.githubusercontent.com/TanStack/oracles/main/packages/oracles/skills/oracles-explore/SKILL.md

Read it in full and follow it to explore this repository with Oracles.
```

エージェントは次のマイルストーンを順に目指す。

1. 実際のコードを probe（小さな実験）して発見を示す
2. オラクル案と法則（law）を提示し、**人間が承認**する
3. オラクルがコード上で動く
4. オラクルがバグを見つける（または gap を潰していくうちに設計上の問いが出る）

オラクル 1 つは、だいたいこの部品でできている。

| 部品 | 役割 |
| --- | --- |
| `law` | 約束の文章、根拠（authority）、限界（limits） |
| `owns` | このオラクルが責任を持つ本番コード |
| `histories` | 入力・操作列。生成（fast-check）/ 固定 / 列挙 |
| `model` | 期待値を「素朴なやり方」で計算する独立モデル |
| `driver` | 本物の実装を動かして `observe` する |
| `check` | 観測値とモデルを比べる |
| `calibrations` | わざと壊した結果をちゃんと拒否できるかの自己テスト |

## サンプルで動かしてみる

### お題: バグ入り LRU キャッシュ

```ts:src/lru.ts
export class LRUCache<K, V> {
  private map = new Map<K, V>()
  constructor(private readonly capacity: number) {}

  get(key: K): V | undefined {
    const value = this.map.get(key)
    if (!value) return undefined // BUG1: 0 や '' をミス扱い
    this.map.delete(key)
    this.map.set(key, value)
    return value
  }

  put(key: K, value: V): void {
    if (this.map.size >= this.capacity) { // BUG2: 既存キー更新でも追い出す
      const oldest = this.map.keys().next().value as K
      this.map.delete(oldest)
    }
    this.map.delete(key)
    this.map.set(key, value)
  }

  keys(): K[] {
    return [...this.map.keys()]
  }
}
```

例ベースのユニットテストを 3 本書いておく。**全部通る。**

```text
 Test Files  1 passed (1)
      Tests  3 passed (3)
```

### Oracles でやった場合（実行結果）

法則はこれ 1 つ。

> どんな操作列でも、各 `get` の戻り値と各操作後のキー順（古い順）は、配列で素朴に書いた LRU と一致する

```ts:tests/lru.oracle.property.test.ts（抜粋）
oracleProperty({
  id: 'sample.lru.matches-model',
  law: {
    statement: 'どんな操作列でも、各 get の戻り値と各操作後のキー順（古い順）は素朴な配列 LRU と一致する',
    authority: 'src/lru.ts のドキュメントコメント',
    limits: 'キーは 4 種、容量 1〜3、操作は最大 12 回。並行アクセスは扱わない',
  },
  owns: ['src/lru.ts'],
  histories: { arbitrary: history, runs: 200, fixedSeeds: [1, 2], fixed: [/* 回帰ケース */] },
  model: (h) => model(h),            // 配列 [key, value][] で素朴に LRU を再現
  driver: (h, observe) => { /* 本物の LRUCache を動かして毎ステップ observe */ },
  check: (h, trace, expected) => /* ステップごとに differs(...) */ pass,
  calibrations: [/* キー順を逆にした壊れたトレースを拒否できるか */],
})
```

#### 1 回目: BUG1 と BUG2 が両方見つかる

```text
 ❯ tests/lru.oracle.property.test.ts (9 tests | 5 failed)
     × fixed seed 1: generated
     × fixed seed 2: generated
     × random seed: generated
     × fixed history: 値 0 を get しても最近使った扱いになる
     × calibration: キー順を逆にした壊れたトレースを拒否できる
```

fast-check が反例を**最小まで縮めて**くれる。

```text
Counterexample: [{"capacity":1,"ops":[{"kind":"put","key":"b","value":0},{"kind":"get","key":"b"}]}]

- Expected
+ Received
  {
-   "got": 0,
+   "got": undefined,
    "keys": [ "b" ],
  }
```

「容量 1 で 0 を入れて取り出すと undefined」。BUG1 そのもの。

別のシードでは BUG2 も出ている。

```text
Counterexample: [{"capacity":2,"ops":[{"kind":"put","key":"a","value":0},{"kind":"put","key":"d","value":0},{"kind":"put","key":"d","value":0}]}]

  {
    "keys": [
-     "a",
      "d",
    ],
  }
```

「`d` を上書きしただけなのに `a` が消えた」。

失敗には `Replay: ORACLE_SEED=... vitest run -t ...` という再実行コマンドも付いてくるので、エージェントがそのまま再現できる。

:::message
calibration が落ちているのは「本番コードが壊れている状態では、壊れたトレースを拒否できるかの自己テストが成立しない」ため。本番が直ると通る。
:::

#### 2 回目・3 回目: 1 つずつ直す

```diff ts
-    if (!value) return undefined
+    if (!this.map.has(key)) return undefined
```

```text
Tests  3 failed | 9 passed (12)   ← BUG2 だけ残る
```

```diff ts
-    if (this.map.size >= this.capacity) {
+    if (!this.map.has(key) && this.map.size >= this.capacity) {
```

```text
Tests  12 passed (12)
```

#### 4 回目: gap チェック（テストのテスト）

全部通っても終わりではない。`oracle-gaps` が本番コードをわざと壊した「ミュータント」を作り、オラクルが気づけるかを確かめる。

```bash
npx oracle-gaps --package . --source src/lru.ts
```

```text
oracle-gaps: summary ...: 19 mutants, 18 killed, 1 gaps, 0 unowned (warnings).
oracle-gaps: gap crashed L32 lru.ts:M19 ` this.map.keys() ` → ` undefined `
```

`keys()` が例外を投げるように壊されたとき、オラクルは「判定」ではなく「クラッシュ」で落ちていた。
レポートの指示は「その例外を driver で観測として記録し、その入力の結果を決める法則を書け」。

driver で例外を観測値として記録するよう直して再実行。

```text
oracle-gaps: summary ...: 19 mutants, 19 killed, 0 gaps, 0 unowned (warnings).
```

ここまで、手元の実行時間は各回 1 秒前後。

### pstack でやった場合

<!-- TODO: 週末に実行して差し替え。以下はドキュメントから読み取れる「期待される流れ」 -->

同じ `src/lru.ts` に対して、こう依頼する。

```text
/poteto-mode LRUCache で「値 0 を入れると取れない」「満杯で上書きすると別のキーが消える」という報告が来た。repro first, then fix and verify.
```

ドキュメント上、期待される流れと成果物はこう。

1. bug-fix プレイブックが選ばれ、手順が TODO として開く
2. エージェント自身が再現スクリプト or テストで再現する
3. 原因の仮説を立てて潰す（BUG1: 値の真偽で判定、BUG2: 追い出し判定がキーの有無を見ていない）
4. 実装はサブエージェント（`poteto-agent`）に委譲
5. 失敗するテストのコミット → 修正のコミット、の順で積む
6. 返答に「何が壊れていたか / 根本原因 / 修正 / どう検証したか」と、**失敗 → 成功の出力をそのまま**貼る
7. PR を開く（Conventional Commits のタイトル、ブリーフィング形式の本文）

<!-- TODO: 実際の TODO リスト、コミット履歴、返答、所要時間、使われたモデルを貼る -->

### 成果物の違い

| | pstack | Oracles |
| --- | --- | --- |
| 最初に出てくるもの | TODO リスト（プレイブックの手順） | probe の結果と法則の提案 |
| テスト | 報告されたバグに対する回帰テスト（例ベース） | 法則 1 つ + 生成された数百の操作列 |
| 「報告されていないバグ」 | 原則上は追わない（最小の変更） | 生成された入力で勝手に見つかる |
| 終わりの判定 | 元の再現が通る + 証拠を提示 | 全テスト通過 + gap 0 |
| 残るもの | 整ったコミット履歴と PR | 次のエージェントが使えるオラクル |

<!-- TODO: 実行後、pstack 側の列を実測で埋め直す。特に「BUG を 1 つだけ報告したら、もう 1 つにも気づくか」を試すと差が出そう -->

## どう使い分けるか

- **pstack**: エージェントに「雑に直して終わり」をさせないための**作業規律**。対象を選ばない
- **Oracles**: 「この部分の正しさは絶対に崩したくない」という**コアロジック**に効く。キャッシュ、同期、パーサ、状態遷移など
- 組み合わせるなら
  - pstack の bug-fix / refactoring プレイブックの「検証」ステップでオラクルを回す
  - pstack の原則 `build-the-lever`（手でやらず、再実行できる道具を作る）の“道具”としてオラクルを置く

## まとめ

- どちらも「エージェントに振る舞いを証明させる」方向を向いている
- pstack は**プロセス**、Oracles は**実行できる仕様**
- 例ベースのテストが全部通っていたバグを、Oracles は最小反例つきで 2 つとも見つけ、さらにテスト側の穴まで示した

## 参考

- [cursor/plugins - pstack](https://github.com/cursor/plugins/tree/main/pstack)
- [pstack: the skills behind 10,000 agent runs](https://cursor.com/ja/lp-team/lauren)
- [A deep dive into pstack - flaviocopes](https://flaviocopes.com/pstack)
- [Introducing TanStack Oracles](https://tanstack.com/blog/introducing-tanstack-oracles)
- [TanStack Oracles Overview](https://tanstack.com/oracles/latest/docs/overview)
- [TanStack/oracles - GitHub](https://github.com/TanStack/oracles)
- [TanStack DB 1.0 RC1: Going All In on Oracles](https://tanstack.com/blog/tanstack-db-1.0-rc1-going-all-in-on-oracles)
