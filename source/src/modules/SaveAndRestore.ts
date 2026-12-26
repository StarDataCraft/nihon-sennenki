import type { Mode } from '../logic/types';
/** 進み具合は LocalStorage、記憶と作品は IndexedDB。どちらも端末の中だけに置く */
export interface Progress {
  v: 1; started: boolean; done: Record<string, { n: number; at: number; mode: Mode }>;
  resume: Record<string, any>; works: Record<string, { state: any; at: number }>;
  activity: Record<string, { mode: Mode | null; log: { hint: number; miss: number }[] }>;
  shows: Exhibition[]; seen: string[]; visits: string[];
  /** 工房：進行中の修理・客の記録・直した器の棚 */
  kiln: Record<string, any>; shelf: Mended[];
}
export interface Exhibition { id: string; title: string; note: string; items: string[]; at: number }
export interface Mended { id: string; at: number; kind: 'guest' | 'daily'; level: 0 | 1 | 2; spec: any; words?: string }
export const emptyProgress = (): Progress => ({ v: 1, started: false, done: {}, resume: {}, works: {}, activity: {}, shows: [], seen: [], visits: [], kiln: {}, shelf: [] });
const KEY = 'sennenki.progress';
let memoryOnly: Record<string, string> = {};
export const ls = {
  get(k: string) { try { return localStorage.getItem(k); } catch { return memoryOnly[k] ?? null; } },
  set(k: string, v: string) { try { localStorage.setItem(k, v); return true; } catch { memoryOnly[k] = v; return false; } },
  del(k: string) { try { localStorage.removeItem(k); } catch { delete memoryOnly[k]; } },
};
/** この端末に保存できるか（一部のアプリ内ブラウザではできない） */
export function canPersist() { try { localStorage.setItem('sennenki.t', '1'); localStorage.removeItem('sennenki.t'); return true; } catch { return false; } }
export function migrate(raw: any): Progress { const e = emptyProgress(); if (!raw || typeof raw !== 'object') return e; const o: any = { ...e }; for (const k of Object.keys(e) as (keyof Progress)[]) if (raw[k] !== undefined && typeof raw[k] === typeof e[k] && Array.isArray(raw[k]) === Array.isArray(e[k])) o[k] = raw[k]; o.v = 1; return o; }
let cur: Progress | null = null; const subs = new Set<() => void>();
export function progress(): Progress { if (!cur) { try { cur = migrate(JSON.parse(ls.get(KEY) || 'null')); } catch { cur = emptyProgress(); } } return cur; }
export function update(f: (p: Progress) => Partial<Progress>) { const p = progress(); cur = { ...p, ...f(p) }; ls.set(KEY, JSON.stringify(cur)); subs.forEach((s) => s()); }
export const subscribe = (f: () => void) => { subs.add(f); return () => { subs.delete(f); }; };
export const resetProgress = () => { cur = emptyProgress(); ls.set(KEY, JSON.stringify(cur)); subs.forEach((s) => s()); };

/* ---------- IndexedDB ---------- */
let mem: Record<string, any> | null = null;
function open(): Promise<IDBDatabase | null> {
  return new Promise((res) => {
    if (mem) return res(null);
    try { const r = indexedDB.open('sennenki', 1); r.onupgradeneeded = () => r.result.createObjectStore('memories', { keyPath: 'id' }); r.onsuccess = () => res(r.result); r.onerror = () => { mem = mem || {}; res(null); }; r.onblocked = () => { mem = mem || {}; res(null); }; } catch { mem = mem || {}; res(null); }
  });
}
const tx = async <T>(mode: IDBTransactionMode, f: (s: IDBObjectStore) => IDBRequest<T>): Promise<T | undefined> => { const db = await open(); if (!db) return undefined; return new Promise((res, rej) => { const q = f(db.transaction('memories', mode).objectStore('memories')); q.onsuccess = () => { res(q.result); db.close(); }; q.onerror = () => { rej(q.error); db.close(); }; }); };
export const store = {
  async all(): Promise<any[]> { const r = await tx('readonly', (s) => s.getAll()); return r ?? Object.values(mem || {}); },
  async put(o: any) { await tx('readwrite', (s) => s.put(o)); if (mem) mem[o.id] = o; },
  async del(id: string) { await tx('readwrite', (s) => s.delete(id) as any); if (mem) delete mem[id]; },
  async persistent() { await open(); return !mem; },
};
/* ---------- 書き出し・読み込み ---------- */
export const toDataUrl = (b: Blob) => new Promise<string>((res, rej) => { const r = new FileReader(); r.onload = () => res(String(r.result)); r.onerror = () => rej(r.error); r.readAsDataURL(b); });
export function fromDataUrl(u: string): Blob { const m = u.match(/^data:([^,]*?)(;base64)?,(.*)$/s); if (!m) throw new Error('data'); const bin = m[2] ? atob(m[3]) : decodeURIComponent(m[3]); const a = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) a[i] = bin.charCodeAt(i); return new Blob([a], { type: m[1] || 'application/octet-stream' }); }
export async function exportAll(memories: any[]): Promise<string> { return JSON.stringify({ app: 'nihon-sennenki', v: 1, at: new Date().toISOString(), progress: progress(), settings: ls.get('sennenki.settings'), memories }); }
export function readBackup(text: string) { const o = JSON.parse(text); if (o?.app !== 'nihon-sennenki') throw new Error('format'); return { progress: migrate(o.progress), settings: typeof o.settings === 'string' ? o.settings : null, memories: Array.isArray(o.memories) ? o.memories : [] }; }
/** ファイルとして渡す。渡し方は環境により異なるため、結果を返して画面で知らせる */
export async function saveFile(name: string, text: string, type: string): Promise<'ok' | 'copy' | 'fail'> {
  const c = (window as any).claude;
  if (c?.use) { try { const d = await Promise.race([c.use('downloads'), new Promise((r) => setTimeout(() => r(null), 4000))]); if (d) { await (d as any).save({ filename: name, data: text }); return 'ok'; } } catch { /* 次の方法へ */ } return 'copy'; }
  try { const u = URL.createObjectURL(new Blob([text], { type })); const a = document.createElement('a'); a.href = u; a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 30000); return 'ok'; } catch { return 'fail'; }
}
