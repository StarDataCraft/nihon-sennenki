import { LEVELS, Level } from './CulturalContentRegistry'; import { era } from './JapanHistoryAtlas'; import type { Exhibition, Progress } from './SaveAndRestore'; import { plain } from './LocalizationEngine';
/** 千年館の収蔵と企画展。並べ方に正解はない */
export type Axis = 'era' | 'reg' | 'mat' | 'th' | 'kind';
export const collected = (p: Progress) => LEVELS.filter((l) => p.done[l.id]);
export function keysOf(l: Level, a: Axis): string[] { return a === 'era' ? [era(l.era).t] : a === 'reg' ? [l.r.reg] : a === 'mat' ? [l.r.mat] : a === 'kind' ? [l.r.kind] : l.r.th; }
export function group(items: Level[], a: Axis): [string, Level[]][] { const m = new Map<string, Level[]>(); for (const l of items) for (const k of keysOf(l, a)) m.set(k, [...(m.get(k) || []), l]); return [...m]; }
export const makeShow = (title: string, note: string, items: string[], id = 'x' + Date.now().toString(36)): Exhibition => ({ id, title: title.trim(), note: note.trim(), items, at: Date.now() });
export const upsert = (shows: Exhibition[], s: Exhibition) => (shows.some((x) => x.id === s.id) ? shows.map((x) => (x.id === s.id ? s : x)) : [...shows, s]);
export const move = (items: string[], i: number, d: number) => { const j = i + d; if (j < 0 || j >= items.length) return items; const a = items.slice(); [a[i], a[j]] = [a[j], a[i]]; return a; };
export const itemName = (l: Level) => plain(l.r.n);
