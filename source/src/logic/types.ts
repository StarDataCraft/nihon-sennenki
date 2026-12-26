/** すべてのレベルが従う共通の形。画面から独立しているので自動テストで解けることを確かめられる。 */
export type Mode = 0 | 1 | 2; // 0 ゆったり鑑賞 / 1 じっくり探究 / 2 奥深く挑戦
export interface Base {
  /** 直前の操作への短い声かけ（locales のキー） */
  msg?: string;
  /** 続けてうまくいかなかった回数。支援を申し出るためだけに使い、記録も採点もしない */
  miss: number;
}
export interface Logic<S extends Base, M> {
  init(mode: Mode, seed: number): S;
  apply(s: S, m: M): S;
  solved(s: S): boolean;
  /** 次の一手。ヒントの強調・実演・「一緒に確認」に使う */
  next(s: S): M | null;
}
export const ok = <S extends Base>(s: S, p: Partial<S>, msg?: string): S => ({ ...s, ...p, msg, miss: 0 });
export const soft = <S extends Base>(s: S, msg: string, p: Partial<S> = {}): S => ({ ...s, ...p, msg, miss: s.miss + 1 });
export function rng(seed: number) {
  let a = (seed * 2654435761 + 12345) >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export function shuffle<T>(a: T[], r: () => number): T[] {
  const b = a.slice();
  for (let i = b.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [b[i], b[j]] = [b[j], b[i]];
  }
  return b;
}
export const range = (n: number) => Array.from({ length: n }, (_, i) => i);
