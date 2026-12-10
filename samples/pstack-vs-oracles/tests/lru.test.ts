// よくある「例で書いた」ユニットテスト。これは全部通ってしまう。
import { describe, expect, it } from 'vitest'
import { LRUCache } from '../src/lru.ts'

describe('LRUCache', () => {
  it('入れた値を取り出せる', () => {
    const c = new LRUCache<string, number>(2)
    c.put('a', 1)
    expect(c.get('a')).toBe(1)
  })
  it('容量を超えたら最も古いものを追い出す', () => {
    const c = new LRUCache<string, number>(2)
    c.put('a', 1)
    c.put('b', 2)
    c.put('c', 3)
    expect(c.get('a')).toBeUndefined()
    expect(c.keys()).toEqual(['b', 'c'])
  })
  it('get すると最近使った扱いになる', () => {
    const c = new LRUCache<string, number>(2)
    c.put('a', 1)
    c.put('b', 2)
    c.get('a')
    c.put('c', 3)
    expect(c.keys()).toEqual(['a', 'c'])
  })
})
