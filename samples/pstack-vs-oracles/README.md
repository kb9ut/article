# pstack vs TanStack Oracles サンプル

記事 `articles/pstack-vs-tanstack-oracles.md` 用。

- `src/lru.ts` … バグ 2 つ入りの LRU キャッシュ（スタート地点）
- `solutions/lru.fixed.ts` … 修正済み（Oracles で直した結果）
- `tests/lru.test.ts` … 例ベースのテスト（バグがあっても全部通る）
- `tests/lru.oracle.property.test.ts` … オラクル
- `logs/` … 2026-12-10 に v0.0.5 で実行した出力（2026-12-13 に v0.0.7 で再実行し、結果は同じ）

## Oracles 側の再現

```bash
npm install
npx vitest run          # 5 failed になる（バグ検出）
cp solutions/lru.fixed.ts src/lru.ts
npx vitest run          # 12 passed
npm run gaps            # 19 mutants, 19 killed, 0 gaps
git checkout src/lru.ts # スタート地点に戻す
```

