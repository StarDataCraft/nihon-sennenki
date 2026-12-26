import levels from '../content/levels.json'; import sources from '../content/sources.json'; import concepts from '../content/concepts.json'; import waka from '../content/waka.json'; import catalog from '../content/catalog.json';
export type NoteKind = 'fact' | 'theory' | 'legend' | 'fiction';
export interface Level { id: string; era: number; eng: string; t: string; sub: string; lead: string; goal: string; how: string; h: string[]; d: { t: string; x: string }; n: { k: NoteKind; x: string; s: string[] }[]; r: { n: string; kind: string; reg: string; mat: string; th: string[] }; st: string[]; ae: string[]; q: string; free?: boolean }
export const LEVELS = levels as Level[];
export const level = (id: string) => LEVELS.find((l) => l.id === id)!;
export const SRC = sources as Record<string, { t: string; o: string; u: string }>;
export const CONCEPTS = concepts.bi; export const CHI = concepts.chi; export const WAKA = waka;
/** 収録予定の項目名（まだ遊べない・説明が未完成のもの） */
export const CATALOG = catalog as { styles: Record<string, { name: string; items: string[] }>; topics: Record<string, string[]>; galleries: Record<string, string[]> };
export const themesOf = (l: Level) => l.r.th;
