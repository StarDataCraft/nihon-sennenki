import ja from '../locales/ja.json';
/** 表示文字列の管理。他の言語は同じ形のJSONを register するだけで足せる */
type Dict = Record<string, string>;
const dicts: Record<string, Dict> = { ja: ja as Dict };
let lang = 'ja';
export const register = (code: string, d: Dict) => { dicts[code] = d; };
export const setLang = (code: string) => { if (dicts[code]) lang = code; };
export const languages = () => Object.keys(dicts);
export function t(key: string, v?: Record<string, string | number>): string {
  let s = dicts[lang][key] ?? dicts.ja[key] ?? key;
  if (v) for (const k in v) s = s.split('$' + k).join(String(v[k]));
  return s;
}
export const has = (key: string) => key in dicts.ja;
/** ふりがな記法 {漢字|かな} を、表示用・読み上げ用に分ける */
const RB = /\{([^|{}]+)\|([^|{}]+)\}/g;
export type Seg = string | [string, string];
export function parse(s: string): Seg[] { const out: Seg[] = []; let i = 0; s.replace(RB, (m, a, b, at) => { if (at > i) out.push(s.slice(i, at)); out.push([a, b]); i = at + m.length; return m; }); if (i < s.length) out.push(s.slice(i)); return out; }
export const plain = (s: string) => s.replace(RB, '$1');
export const reading = (s: string) => s.replace(RB, '$2');
