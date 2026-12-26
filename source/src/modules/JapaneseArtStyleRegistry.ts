import styles from '../content/styles.json'; import { CATALOG, LEVELS } from './CulturalContentRegistry';
/** 日本美術・工芸のスタイル。「和風」と一括りにせず、時代・地域・材料・技法ごとに登録する */
export interface ArtStyle { id: string; n: string; cat: string; era: string; reg: string; mat: string; tech: string; col: string[]; comp: string; pat: string; bg: string; play: string; ng: string; src: string[] }
const reg = new Map<string, ArtStyle>((styles as ArtStyle[]).map((s) => [s.id, s]));
export const REQUIRED: (keyof ArtStyle)[] = ['id', 'n', 'cat', 'era', 'reg', 'mat', 'tech', 'col', 'comp', 'pat', 'bg', 'play', 'ng', 'src'];
export function validate(s: any): string[] { return REQUIRED.filter((k) => s[k] === undefined || s[k] === ''); }
export function registerStyle(s: ArtStyle) { const e = validate(s); if (e.length) throw new Error('style: ' + e.join(',')); reg.set(s.id, s); }
export const artStyle = (id: string) => reg.get(id)!; export const allStyles = () => [...reg.values()];
export const CATEGORIES = Object.entries(CATALOG.styles).map(([id, c]) => ({ id, name: c.name }));
export const stylesIn = (cat: string) => allStyles().filter((s) => s.cat === cat);
export const plannedIn = (cat: string) => { const have = new Set(stylesIn(cat).map((s) => s.n)); return CATALOG.styles[cat].items.filter((n) => !have.has(n)); };
export const levelsUsing = (id: string) => LEVELS.filter((l) => l.st.includes(id));
