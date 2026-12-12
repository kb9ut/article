/**
 * 容量付き LRU キャッシュ。
 * - get したキーは「最近使った」扱いになる
 * - 容量を超えたら、最も長く使われていないキーを 1 つ追い出す
 */
export class LRUCache<K, V> {
  private map = new Map<K, V>()
  constructor(private readonly capacity: number) {}

  get(key: K): V | undefined {
    const value = this.map.get(key)
    if (!this.map.has(key)) return undefined // FIX1: 値ではなくキーの有無で判定
    this.map.delete(key)
    this.map.set(key, value as V)
    return value
  }

  put(key: K, value: V): void {
    if (!this.map.has(key) && this.map.size >= this.capacity) { // FIX2: 新規キーのときだけ追い出す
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
