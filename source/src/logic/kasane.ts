import { Base, Logic, Mode, ok } from './types';
/** 襲の色目：正解のない配色。かさなりの性質だけを言葉にして返す */
export const COLORS: Record<string, string> = { shiro: '#fbf8f0', usubeni: '#f3c4c6', kobai: '#dc6a86', kurenai: '#c02840', suo: '#8b2f45', yamabuki: '#eeb12f', kihada: '#f4dc72', kuchiba: '#c57f36', moegi: '#9dbb4c', aoni: '#4f8a5b', fukamidori: '#255a45', asagi: '#6bb3bd', hanada: '#33709c', kikyo: '#5b56a0', fuji: '#a892cc', murasaki: '#6e3d82' };
export const SEASON_SET: Record<string, string[]> = {
  haru: ['shiro', 'usubeni', 'kobai', 'kurenai', 'moegi', 'fuji', 'yamabuki', 'aoni'], natsu: ['shiro', 'moegi', 'aoni', 'asagi', 'hanada', 'fuji', 'usubeni', 'kihada'],
  aki: ['kihada', 'yamabuki', 'kuchiba', 'kurenai', 'suo', 'aoni', 'kikyo', 'shiro'], fuyu: ['shiro', 'usubeni', 'kobai', 'suo', 'fukamidori', 'murasaki', 'hanada', 'aoni'], iwai: ['kurenai', 'kobai', 'shiro', 'fukamidori', 'moegi', 'murasaki', 'yamabuki', 'suo'] };
export interface KasaneState extends Base { season: string | null; colors: (string | null)[]; cur: number; done: boolean; layers: number }
export type KasaneMove = { t: 'season'; v: string } | { t: 'color'; i: number; c: string } | { t: 'done' };
const lum = (h: string) => { const n = parseInt(h.slice(1), 16); return (((n >> 16) & 255) * 0.3 + ((n >> 8) & 255) * 0.59 + (n & 255) * 0.11) / 255; };
/** 外側→内側の明るさの動きを読む */
export function readLayers(c: string[]): 'same' | 'nioi' | 'nioiUp' | 'usuyo' | 'mix' {
  if (new Set(c).size === 1) return 'same';
  const L = c.map((k) => lum(COLORS[k])), d = L.slice(1).map((v, i) => v - L[i]);
  if (c[c.length - 1] === 'shiro' && c.filter((k) => k !== 'shiro').length >= 2 && d.every((v) => v >= -0.02)) return 'usuyo';
  if (d.every((v) => v >= -0.02)) return 'nioi';
  if (d.every((v) => v <= 0.02)) return 'nioiUp';
  return 'mix';
}
const EX: Record<string, string[]> = { haru: ['kurenai', 'kobai', 'usubeni', 'shiro', 'shiro'], natsu: ['hanada', 'asagi', 'moegi', 'kihada', 'shiro'], aki: ['suo', 'kurenai', 'kuchiba', 'yamabuki', 'kihada'], fuyu: ['fukamidori', 'aoni', 'kobai', 'usubeni', 'shiro'], iwai: ['murasaki', 'kurenai', 'kobai', 'yamabuki', 'shiro'] };
export const kasane: Logic<KasaneState, KasaneMove> = {
  init: (mode: Mode) => { const n = [3, 5, 5][mode]; return { miss: 0, season: null, colors: Array(n).fill(null), cur: 0, done: false, layers: n }; },
  apply(s, m) {
    if (m.t === 'season') return ok(s, { season: m.v });
    if (m.t === 'color') { const colors = s.colors.slice(); colors[m.i] = m.c; const e = colors.findIndex((x) => !x); return ok(s, { colors, cur: e < 0 ? m.i : e }); }
    return s.season && s.colors.every(Boolean) ? ok(s, { done: true }) : s;
  },
  solved: (s) => s.done,
  next(s) {
    if (s.done) return null;
    if (!s.season) return { t: 'season', v: 'haru' };
    const i = s.colors.findIndex((x) => !x);
    return i >= 0 ? { t: 'color', i, c: EX[s.season][i] } : { t: 'done' };
  },
};
