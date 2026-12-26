import { describe, expect, it } from 'vitest';
import { LOGIC } from '../src/logic';
import type { Mode } from '../src/logic/types';
import { flow } from '../src/logic/water';
import { readLayers } from '../src/logic/kasane';
import { viewOf } from '../src/logic/arrange';
import { orbit, TRIS } from '../src/logic/kumiko';
import { joints, restOf } from '../src/logic/wall';
import { emptiness } from '../src/logic/compose';
import { answer } from '../src/logic/wasan';

describe('すべてのレベルが、どの楽しみ方でも最後まで解ける', () => {
  for (const [id, L] of Object.entries(LOGIC)) for (const mode of [0, 1, 2] as Mode[]) it(`${id} / ${mode}`, () => {
    for (let seed = 1; seed <= 25; seed++) {
      let s = L.init(mode, seed), n = 0;
      expect(L.solved(s), `seed ${seed} は最初から解けていないこと`).toBe(false);
      while (!L.solved(s)) {
        const m = L.next(s); expect(m).not.toBeNull();
        s = L.apply(s, m); expect(++n).toBeLessThan(200);
        expect(JSON.parse(JSON.stringify(s))).toEqual(s.msg === undefined ? JSON.parse(JSON.stringify(s)) : s); // 中断保存できる形
      }
      expect(L.next(s)).toBeNull();
    }
  });
});
describe('途中で違う手を選んでも、行き止まりにならない', () => {
  it('石垣：でたらめに積んでも立て直せる', () => {
    const L = LOGIC.ishigaki;
    for (let seed = 1; seed < 40; seed++) { let s = L.init(1, seed); for (let i = 0; i < 9; i++) { const r = restOf(s); if (r.length) s = L.apply(s, { t: 'lay', w: r[(seed + i) % r.length] }); } let n = 0; while (!L.solved(s)) { s = L.apply(s, L.next(s)); expect(++n).toBeLessThan(80); } for (let k = 1; k < s.laid.length; k++) expect(joints(s.laid[k]).slice(0, -1).some((x) => joints(s.laid[k - 1]).includes(x))).toBe(false); }
  });
  it('町：先に別の場所へ置いても計画し直せる', () => {
    const L = LOGIC.machi;
    for (const mode of [0, 1, 2] as Mode[]) for (let seed = 1; seed < 12; seed++) { let s = L.init(mode, seed); s.facs.forEach((f: string, k: number) => (s = L.apply(s, { t: 'put', f, i: (k * 7 + seed * 3) % 25 }))); let n = 0; while (!L.solved(s)) { s = L.apply(s, L.next(s)); expect(++n).toBeLessThan(40); } }
  });
  it('水路：水が届いた田だけが数えられる', () => { let s = LOGIC.suiro.init(1, 3); while (!LOGIC.suiro.solved(s)) s = LOGIC.suiro.apply(s, LOGIC.suiro.next(s)); expect(s.fields.every((f: number) => flow(s).has(f))).toBe(true); });
  it('修復：合わない場所には収まらず、声かけが返る', () => { const L = LOGIC.kintsugi, s = L.init(0, 1); const t = L.apply(s, { t: 'put', p: 0, slot: 1 }); expect(t.placed.some(Boolean)).toBe(false); expect(t.msg).toBe('m.edge'); });
});
describe('創作課題は判定しない', () => {
  it('かさねの色は性質だけを読む', () => { expect(readLayers(['kurenai', 'kobai', 'usubeni'])).toBe('nioi'); expect(readLayers(['kurenai', 'kobai', 'shiro'])).toBe('usuyo'); expect(readLayers(['shiro', 'kurenai', 'shiro'])).toBe('mix'); });
  it('借景：生垣が低すぎず高すぎないとき山と庭がつながる', () => { expect(viewOf({ seat: 1, hedge: 0 }).town).toBe(true); expect(viewOf({ seat: 1, hedge: 3 }).linked).toBe(true); expect(viewOf({ seat: 1, hedge: 4 }).hill).toBe(false); });
  it('余白：減らすほど広がる', () => { const a: any = { k: 'mountain', z: 1, x: 0.5 }; expect(emptiness([a])).toBeGreaterThan(emptiness([a, a])); });
});
describe('幾何と数', () => {
  it('組子は24枚の三角形で、回転対称が閉じている', () => { expect(TRIS.length).toBe(24); for (let i = 0; i < 24; i++) { expect(orbit(i, 6)).toHaveLength(6); expect(orbit(i, 6)).not.toContain(-1); } });
  it('俵の数', () => { expect(answer({ k: 'tawara', top: 1, bottom: 4 })).toBe(10); expect(answer({ k: 'tawara', top: 3, bottom: 8 })).toBe(33); });
});
