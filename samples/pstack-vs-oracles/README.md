# pstack vs TanStack Oracles サンプル

記事 `articles/pstack-vs-tanstack-oracles.md` 用。

- `src/lru.ts` … バグ 2 つ入りの LRU キャッシュ（スタート地点）
- `solutions/lru.fixed.ts` … 修正済み（Oracles で直した結果）
- `tests/lru.test.ts` … 例ベースのテスト（バグがあっても全部通る）
- `tests/lru.oracle.property.test.ts` … オラクル
- `logs/` … 2026-12-10 に実行したときの出力

## Oracles 側の再現

```bash
npm install
npx vitest run          # 5 failed になる（バグ検出）
cp solutions/lru.fixed.ts src/lru.ts
npx vitest run          # 12 passed
npm run gaps            # 19 mutants, 19 killed, 0 gaps
git checkout src/lru.ts # スタート地点に戻す
```

## 週末にやること: pstack 側

1. このディレクトリだけを別リポジトリとしてコピーし、`git init` してバグ入り状態でコミット
   - オラクルのテストは pstack に見せないため `tests/lru.oracle.property.test.ts` を消しておく
2. Cursor なら `/add-plugin pstack` → `/setup-pstack`
   Claude Code なら `/plugin marketplace add cursor/plugins` → `/plugin install pstack@cursor-plugins` → `/pstack:setup-pstack`
3. 実験 A（2 つとも報告）
   ```text
   /poteto-mode LRUCache で「値 0 を入れると取れない」「満杯で上書きすると別のキーが消える」という報告が来た。repro first, then fix and verify.
   ```
4. 実験 B（1 つだけ報告。もう 1 つに気づくか）
   ```text
   /poteto-mode LRUCache で「値 0 を入れると取れない」という報告が来た。repro first, then fix and verify.
   ```
5. 記録するもの
   - 選ばれたプレイブック名と TODO リスト
   - `git log --oneline`（失敗テスト → 修正の順になっているか）
   - 最後の返答（root cause / fix / 検証の証拠）
   - 所要時間、使われたモデル
   - 終わったあとにオラクル（`tests/lru.oracle.property.test.ts`）を戻して `npx vitest run` → 取りこぼしがあるか
