/** 盤面に渡すもの。状態はすべてロジック側にあり、盤面は表示と操作だけを受け持つ */
export interface BP<S = any, M = any> { s: S; act: (m: M) => void; hint: M | null; mode: number; done: boolean; say: (key: string) => void }
