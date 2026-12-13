/**
 * LRU キャッシュのオラクル。
 *
 * Law（約束）: どんな操作列でも、各 get の戻り値と、各操作後のキーの並び（古い順）は
 * 「配列で素朴に書いた LRU」と一致する。
 */
import fc from 'fast-check'
import { differs, oracleProperty, pass } from '@tanstack/oracles'
import type { Observation } from '@tanstack/oracles'
import { LRUCache } from '../src/lru.ts'

type Op = { kind: 'put'; key: string; value: number } | { kind: 'get'; key: string }
type History = { capacity: number; ops: Op[] }

const key = fc.constantFrom('a', 'b', 'c', 'd')
const op: fc.Arbitrary<Op> = fc.oneof(
  fc.record({ kind: fc.constant('put' as const), key, value: fc.integer({ min: 0, max: 3 }) }),
  fc.record({ kind: fc.constant('get' as const), key }),
)
const history = fc.record({
  capacity: fc.integer({ min: 1, max: 3 }),
  ops: fc.array(op, { maxLength: 12 }),
})

// 独立モデル: 配列 [key, value][] を古い順に持つだけの素朴な LRU
function model({ capacity, ops }: History) {
  let entries: Array<[string, number]> = []
  const steps: Array<{ got?: number; keys: string[] }> = []
  for (const o of ops) {
    const i = entries.findIndex(([k]) => k === o.key)
    if (o.kind === 'get') {
      const got = i >= 0 ? entries[i][1] : undefined
      if (i >= 0) entries = [...entries.filter((_, j) => j !== i), entries[i]]
      steps.push({ got, keys: entries.map(([k]) => k) })
    } else {
      if (i >= 0) entries = entries.filter((_, j) => j !== i)
      else if (entries.length >= capacity) entries = entries.slice(1)
      entries = [...entries, [o.key, o.value]]
      steps.push({ keys: entries.map(([k]) => k) })
    }
  }
  return steps
}

oracleProperty({
  id: 'sample.lru.matches-model',
  law: {
    statement:
      'どんな操作列でも、各 get の戻り値と各操作後のキー順（古い順）は素朴な配列 LRU と一致する',
    authority: 'src/lru.ts のドキュメントコメント（get で最近使った扱い / 満杯なら最古を 1 つ追い出す）',
    limits: 'キーは 4 種、容量 1〜3、操作は最大 12 回。並行アクセスは扱わない',
  },
  owns: ['src/lru.ts'],
  histories: {
    arbitrary: history,
    runs: 200,
    fixedSeeds: [1, 2],
    fixed: [
      {
        name: '値 0 を get しても最近使った扱いになる',
        history: {
          capacity: 2,
          ops: [
            { kind: 'put', key: 'a', value: 0 },
            { kind: 'put', key: 'b', value: 1 },
            { kind: 'get', key: 'a' },
            { kind: 'put', key: 'c', value: 2 },
          ],
        },
      },
    ],
  },
  model: (h: History) => model(h),
  driver: (h: History, observe) => {
    const c = new LRUCache<string, number>(h.capacity)
    // 本番コードが投げた例外も「観測」として記録する（gap: crashed を閉じるため）
    const keys = () => {
      try {
        return c.keys()
      } catch (e) {
        return { threw: String(e) }
      }
    }
    h.ops.forEach((o, i) => {
      if (o.kind === 'get') observe(`step${i}`, { got: c.get(o.key), keys: keys() })
      else {
        c.put(o.key, o.value)
        observe(`step${i}`, { keys: keys() })
      }
    })
  },
  check: (h, trace: ReadonlyArray<Observation>, expected) => {
    for (let i = 0; i < h.ops.length; i++) {
      const seen = trace.find((o) => o.checkpoint === `step${i}`)?.value
      const v = differs(`step${i}`, 'matches-model', seen, expected[i])
      if (v) return v
    }
    return pass
  },
  calibrations: [
    {
      name: 'キー順を逆にした壊れたトレースを拒否できる',
      law: 'matches-model',
      history: { fixed: '値 0 を get しても最近使った扱いになる' },
      corrupt: (trace) =>
        trace.map((o) => ({ ...o, value: { ...(o.value as object), keys: [...(o.value as { keys: string[] }).keys].reverse() } })),
    },
  ],
})
