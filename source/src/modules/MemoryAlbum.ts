import mem from '../content/memory.json'; import { store, toDataUrl } from './SaveAndRestore';
/** わたしの歳時記。本人の言葉と、家族の補足を必ず分けて持つ。自動の要約や創作は行わない */
export interface Memory { id: string; theme: string; q: string; text: string; place: string; when: string; at: number; edited?: number; audio?: Blob; photo?: Blob; drawing?: string; family: { by: string; text: string; at: number }[] }
export const SCENES = mem.scenes as { id: string; t: string; sc?: number; q: string[] }[]; export const DECADES = mem.decades;
export const scene = (id: string) => SCENES.find((s) => s.id === id);
export const blank = (theme: string, q: string): Memory => ({ id: 'm' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), theme, q, text: '', place: '', when: '', at: Date.now(), family: [] });
export const hasContent = (m: Memory) => !!(m.text.trim() || m.audio || m.photo || m.drawing);
export const listMemories = async (): Promise<Memory[]> => (await store.all()).sort((a, b) => b.at - a.at);
export const saveMemory = (m: Memory) => store.put(m); export const removeMemory = (id: string) => store.del(id);
export const addFamily = (m: Memory, by: string, text: string): Memory => ({ ...m, family: [...m.family, { by: by.trim(), text: text.trim(), at: Date.now() }] });
export async function pack(ms: Memory[]) { return Promise.all(ms.map(async (m) => ({ ...m, audio: m.audio ? await toDataUrl(m.audio) : undefined, photo: m.photo ? await toDataUrl(m.photo) : undefined }))); }
const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);
/** 家族へ渡せる、読むだけの冊子（1つのHTMLファイル） */
export async function toBooklet(ms: Memory[], title: string, labels: { mine: string; family: string; audio: string }) {
  const p = await pack(ms); const day = (n: number) => new Date(n).toLocaleDateString('ja-JP');
  return `<!DOCTYPE html><html lang="ja"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(title)}</title><style>body{font:22px/1.9 "BIZ UDPGothic","Hiragino Sans","Yu Gothic",sans-serif;color:#22252a;background:#fbf9f3;max-width:34em;margin:0 auto;padding:24px}h1,h2{font-family:"Hiragino Mincho ProN","Yu Mincho",serif;line-height:1.4}article{border-top:2px solid #22252a;padding:24px 0}img{max-width:100%;border-radius:4px}audio{width:100%}.f{background:#e8eef0;padding:12px 18px;margin:12px 0}small{color:#555}</style><h1>${esc(title)}</h1>${p.map((m) => `<article><h2>${esc(scene(m.theme)?.t || '')}</h2><p><small>${[m.when, m.place, day(m.at)].filter(Boolean).map(esc).join('・')}</small></p><p><small>${esc(m.q)}</small></p>${m.text ? `<p><b>${esc(labels.mine)}</b><br>${esc(m.text).replace(/\n/g, '<br>')}</p>` : ''}${m.photo ? `<img src="${m.photo}" alt="">` : ''}${m.drawing ? `<img src="${esc(m.drawing)}" alt="">` : ''}${m.audio ? `<p>${esc(labels.audio)}</p><audio controls src="${m.audio}"></audio>` : ''}${m.family.map((f) => `<div class="f"><b>${esc(labels.family)}（${esc(f.by || '—')}）</b><br>${esc(f.text).replace(/\n/g, '<br>')}</div>`).join('')}</article>`).join('')}</html>`;
}
/** 録音は、同意があるときだけ始める */
export async function startRecording(consent: boolean): Promise<{ stop: () => Promise<Blob> }> {
  if (!consent) throw new Error('consent');
  if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') throw new Error('unsupported');
  const st = await navigator.mediaDevices.getUserMedia({ audio: true });
  const type = ['audio/mp4', 'audio/webm;codecs=opus', 'audio/webm'].find((x) => MediaRecorder.isTypeSupported?.(x)); const r = new MediaRecorder(st, type ? { mimeType: type } : undefined); const parts: Blob[] = [];
  r.ondataavailable = (e) => e.data.size && parts.push(e.data); r.start(1000);
  return { stop: () => new Promise((res) => { r.onstop = () => { st.getTracks().forEach((k) => k.stop()); res(new Blob(parts, { type: r.mimeType || 'audio/webm' })); }; r.stop(); }) };
}
/** 写真は端末の中で小さくしてから保存する */
export async function shrink(f: Blob, max = 1280): Promise<Blob> { const u = URL.createObjectURL(f); try { const im = await new Promise<HTMLImageElement>((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = u; }); const k = Math.min(1, max / Math.max(im.width, im.height)); const c = document.createElement('canvas'); c.width = Math.round(im.width * k); c.height = Math.round(im.height * k); c.getContext('2d')!.drawImage(im, 0, 0, c.width, c.height); return await new Promise((res) => c.toBlob((b) => res(b || f), 'image/jpeg', 0.85)); } finally { URL.revokeObjectURL(u); } }
