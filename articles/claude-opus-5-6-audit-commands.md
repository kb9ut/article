---
title: "Opus 5.6 で話題の prompt-audit や harness-audit は全部やるべきか"
emoji: "🧹"
type: "tech"
topics: ["claudecode", "claude", "anthropic", "ai", "llm"]
published: false
---

## きっかけ

Opus 5.6 が出て、X で次のようなコマンドの実行を勧める投稿をよく見かけます。

- `/doctor prompt-audit`
- `/claude-api migrate`
- `/claude-api prompt-audit`
- `/claude-api harness-audit`

https://x.com/ClaudeDevs/status/2135116570699657491

4 つとも必要なのか、それぞれ何をしているのかを調べました。

※2026 年 12 月 23 日時点の情報です。公式ドキュメントと、Claude Code v2.1.357 に同梱されているスキルの中身を読んで書いています。実行結果の検証はしていません

## 結論: 4 つ全部はいらない

| 使い方 | 実行するもの |
| --- | --- |
| Claude Code を使うだけ | `/doctor prompt-audit` |
| Claude API を呼ぶアプリがあり、モデルを上げる | `/claude-api migrate` |
| Claude API を呼ぶアプリがあり、プロンプトだけ見直す | `/claude-api prompt-audit` |
| エージェントのループを自作している | 上に加えて `/claude-api harness-audit` |

- 2 つの `prompt-audit` は**中身が同じ**で、見る範囲が違うだけ
- `migrate` の手順には、最後に `prompt-audit` と同じ点検が含まれている
- `/claude-api` の 3 つは API を使う開発者向け。Claude Code を使うだけなら関係ない

## それぞれ何をしているか

| コマンド | 見るもの | ファイルの変更 |
| --- | --- | --- |
| `/doctor prompt-audit` | `CLAUDE.md`、`AGENTS.md`、スキルなど | 提案まで |
| `/claude-api migrate` | API を呼ぶコード | 範囲を確認してから書き換える |
| `/claude-api prompt-audit` | アプリのプロンプト、ツールの説明文など | 提案まで |
| `/claude-api harness-audit` | エージェントを動かすコード | 提案まで |

### `/doctor prompt-audit`

Claude Code の設定から、古くなった指示や矛盾した指示を探します。[^memory]

- 対象は `CLAUDE.md`、`CLAUDE.local.md`、`AGENTS.md` と、`.claude/` と `~/.claude/` にあるルール、スキル、コマンド、サブエージェント、出力スタイル
- `/doctor prompt-audit .claude/skills/deploy` のように、対象を絞ることもできる
- 存在しないファイルやコマンドへの参照も見つける
- v2.1.354 からは、保存されたメモリも対象になり、文章を読みにくくする文体ルールも見つける[^changelog]

`/doctor` 単体は、インストール状態や使っていない拡張などを調べる別の機能です。[^skills]

実体は `/claude-api` スキルの `prompt-audit` で、`/doctor` 側は対象範囲と基準のモデルを指定して呼び出しています。
基準になるのは**そのとき動いているモデル**なので、Opus 5.6 向けに整理するなら Opus 5.6 に切り替えてから実行します。

### `/claude-api prompt-audit`

同じ点検を、作業ディレクトリにあるプロンプト全体に対して行います。
システムプロンプト、ツールの説明文、リクエストを組み立てるコードに加えて、リポジトリ内の `CLAUDE.md` やスキルも対象です。
`~/.claude/` は、指定しない限り見ません。

指摘されるのは、例えば次のような指示です。

| 古い書き方 | 今のモデルでの問題 | 直し方 |
| --- | --- | --- |
| `CRITICAL: You MUST use this tool when...` | 強調が効きすぎて、不要な場面でも使う | `Use this tool when...` |
| 「ステップバイステップで考えて」 | モデルがもともと考えるので冗長 | 消して、深さは effort で調整 |
| 「回答前にもう一度確認して」 | 確認が二重になり、コストが増える | 消して、結果を比べる |
| 「文法を犠牲にしてでも簡潔に」 | Opus 5.6 は文字どおり従い、読みにくくなる | 消す |

### `/claude-api migrate`

API を呼ぶコードを新しいモデル向けに書き換えます。
モデル ID の置換だけでなく、新しいモデルでエラーになる書き方も直します。

例えば Opus 5.5 から 5.6 では、次のような変更があります。

- 構造化出力がスキーマに合わないと、`stop_reason: "schema_enforcement_failed"` で止まることがある
- 過去のやり取りを書き換えて thinking ブロックを送り返すと、どのアカウントでも既定で 400 エラーになる
- 30 日間のデータ保持が必要になる

### `/claude-api harness-audit`

ハーネス（モデルの周りでエージェントを動かすコード）から、古いモデルのための回避策を探します。
プロンプトの文章は対象外で、そちらは `prompt-audit` の担当です。

- 編集前に必ずファイルを読ませる制限
- 毎回呼ばせる TODO ツールや think ツール
- 1 ステップごとに別のモデルがレビューする仕組み
- 古いモデルに合わせたターン数の上限

## 面白かったところ

### 短くするためのコマンドではない

スキルには、消す基準と同じくらい詳しく「消してはいけないもの」が書かれています。

- 書いた人しか知らない背景や理由は残す
- 長いことを理由に消さない
- 問題がなければ何も変えない
- 足りない説明は、逆に**足す**ことを提案する

判断の軸は「モデルがもう知っていることか」です。

### git の履歴から、指示の理由をたどる

`git blame` などで「どのモデルの、どんな失敗を防ぐために書かれたのか」を調べます。
もう使っていないモデルのための指示なら、削除の候補になります。

### harness-audit は、数値を勝手に決めない

effort やターン数の上限などは、一部の例外を除いて新しい値を提案せず、「測って決める」項目として報告します。

### 古い指示にはコストがかかる

Anthropic は、サポート窓口を模したベンチマークで、余計な指示や仕組みを足したときのコストを測っています。[^unhobbling]

| 足したもの | 1 件あたりのコスト |
| --- | --- |
| すべてのツール呼び出しを別のモデルがレビュー | 約 89% 増 |
| 調べものを必ずサブエージェントに任せる | 約 55% 増 |
| 返金などの後に注文を再確認させる | 約 23% 増 |
| 「特に慎重に」と書く | 約 11% 増 |

小規模な実験で、Opus 5.6 で測ったという記載もないので、自分の環境で同じだけ減るとは限りません。

## 「xhigh にして実行し、high に戻す」は必要か

次の手順も広まっています。

1. effort を xhigh にする
2. `/doctor prompt-audit` を実行する
3. スキルと `CLAUDE.md` / `AGENTS.md` を整理する
4. effort を high に戻す

調べた範囲では、監査を xhigh で行うよう勧める公式の記述は見つかりませんでした。
深く調べさせたいなら試してもよいですが、必須ではなさそうです。

気をつけたいのは最後の「high に戻す」です。

- Opus 5.6 の**デフォルトは medium** で、公式も medium から始めることを勧めている[^effort][^opus56]
- `/effort high` と入力すると、以後のデフォルトとして保存される
- 一時的に変えるだけなら、`/effort` のスライダーで `s` を押すと、そのセッションだけに適用される
- 保存した設定を消してデフォルトに戻すなら `/effort auto`

## 実行するときの注意

- Opus 5.6 は Claude Code v2.1.354 で追加されたので、先に `claude update` する
- 監査の 3 つは、レポートと差分を出すところまで。頼まない限りファイルは変わらない
- 提案の効果は測られていない。まとめて適用せず、1 つずつ試す
- `~/.claude/` の変更は、すべてのプロジェクトに影響する

[^memory]: [How Claude remembers your project - Claude Code Docs](https://code.claude.com/docs/en/memory#audit-your-instruction-files)
[^skills]: [Extend Claude with skills - Claude Code Docs](https://code.claude.com/docs/en/skills)
[^changelog]: [Changelog - Claude Code Docs](https://code.claude.com/docs/en/changelog)
[^unhobbling]: [Unhobbling agent harnesses - claude.dev Blog](https://claude.dev/blog/unhobbling-agent-harnesses/)
[^effort]: [Model configuration - Claude Code Docs](https://code.claude.com/docs/en/model-config)
[^opus56]: [Getting the most out of Opus 5.6 - claude.dev Blog](https://claude.dev/blog/getting-the-most-out-of-opus-5-6/)
