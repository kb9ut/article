/**
 * 容量付き LRU キャッシュ。
 * - get したキーは「最近使った」扱いになる
 * - 容量を超えたら、最も長く使われていないキーを 1 つ追い出す
 *
 * わざと 2 つのバグを仕込んである（記事用）。
 */
export class LRUCache<K, V> {
  private map = new Map<K, V>()
  constructor(private readonly capacity: number) {}

  get(key: K): V | undefined {
    const value = this.map.get(key)
    // BUG1: 0 や '' のような falsy な値を「ミス」と扱ってしまう
    if (!value) return undefined
    this.map.delete(key)
    this.map.set(key, value)
    return value
  }

  put(key: K, value: V): void {
    // BUG2: 既存キーの更新でも、満杯なら先に追い出してしまう
    if (this.map.size >= this.capacity) {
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
