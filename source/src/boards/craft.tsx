import { useMemo, useState } from 'react';
import type { BP } from './types'; import { Btn, L, Rb, tap, Step } from '../ui/kit'; import { t } from '../modules/LocalizationEngine'; import { sfx } from '../ui/sound';
import { gridShards, radialShards } from '../art/shards'; import { Plate, Pot, POT_D, PrintArt, PrintLayer, PLATE_COL, SKY, TowerPart, towerY, KumikoArt, LIGHT, Leaf } from '../art/things'; import { trayOf } from '../logic/tower'; import { curRow, restOf } from '../logic/wall'; import { TRIS, orbit } from '../logic/kumiko';

/* 修復 */
export function Restore({ s, act, hint, kind }: BP & { kind: 'pot' | 'plate' }) {
  const W = 300, H = kind === 'pot' ? 340 : 300, Art = kind === 'pot' ? Pot : Plate;
  const sh = useMemo(() => (kind === 'pot' ? gridShards(s.n, W, H, s.seed) : radialShards(s.n, W, H, s.seed)), [s.n, s.seed, kind]);
  const [sel, setSel] = useState<number | null>(null); const cur = sel != null && !s.placed[sel] ? sel : null; const all = s.placed.every(Boolean); const id = kind + s.seed;
  const hp = hint?.p; const seams: Record<string, string> = { gold: '#e3b94e', silver: '#d3d7da', red: '#b5341f', quiet: '#8a7a5a' };
  return <><svg viewBox={`-6 -6 ${W + 12} ${H + 12}`} className="stage tall"><defs>{sh.map((q, i) => <clipPath key={i} id={`${id}c${i}`}><path d={q.d} /></clipPath>)}{kind === 'pot' && <clipPath id={id + 'o'}><path d={POT_D} /></clipPath>}</defs>
    <g opacity={all ? 0 : 0.13}><Art /></g>
    {sh.map((q, i) => s.placed[i] ? <g key={i} clipPath={`url(#${id}c${i})`}><Art /></g> : null)}
    {!all && <g clipPath={kind === 'pot' ? `url(#${id}o)` : undefined}>{sh.map((q, i) => !s.placed[i] && <path key={i} d={q.d} fill={hint?.t === 'put' && hint.slot === i ? 'var(--gold)' : 'var(--paper)'} fillOpacity={hint?.t === 'put' && hint.slot === i ? 0.55 : 0.02} stroke="var(--ink)" strokeWidth="2.4" strokeDasharray="7 6" {...tap(t('b.slot', { n: i + 1 }), () => (cur == null ? document.dispatchEvent(new CustomEvent('say', { detail: t('b.pickFirst') })) : act({ t: 'put', p: cur, slot: i })))} />)}</g>}
    {kind === 'plate' && all && <g clipPath={undefined}>{sh.map((q, i) => <path key={i} d={q.d} fill="none" stroke={s.seam ? '#5a4014' : '#6b5a3c'} strokeWidth={s.seam ? 8 : 2} strokeLinejoin="round" />)}{s.seam && sh.map((q, i) => <path key={i} d={q.d} fill="none" stroke={seams[s.seam]} strokeWidth="5" strokeLinejoin="round" className="draw" pathLength={1} />)}<circle cx="150" cy="150" r="149" fill="none" stroke="var(--paper)" strokeWidth="10" /></g>}</svg>
    {!all && <><div className="tray" role="group" aria-label={t('b.pieces')}>{s.tray.filter((i: number) => !s.placed[i]).map((i: number) => { const b = sh[i].box, m = Math.max(b[2], b[3]) + 14; return <button type="button" key={i} aria-pressed={cur === i} aria-label={t('b.piece', { n: i + 1 })} className={`piece ${cur === i ? 'on' : ''} ${hp === i ? 'hl' : ''}`} onClick={() => { sfx.tap(); setSel(i); }}><svg viewBox={`${sh[i].c[0] - m / 2} ${sh[i].c[1] - m / 2} ${m} ${m}`}><g transform={`rotate(${s.rot[i] * 90} ${sh[i].c[0]} ${sh[i].c[1]})`}><g clipPath={`url(#${id}c${i})`}><Art /></g></g></svg></button>; })}</div>
      {s.rot.some((r: number, i: number) => r && !s.placed[i]) || (kind === 'pot' && s.n > 4) ? <Btn kind="line" hl={hint?.t === 'rot'} disabled={cur == null} onClick={() => act({ t: 'rot', p: cur })}>{t('b.turn')}</Btn> : null}</>}
    {s.needSeam && all && <div className="choices">{['gold', 'silver', 'red', 'quiet'].map((v) => <Btn key={v} on={s.seam === v} hl={hint?.v === v} onClick={() => act({ t: 'seam', v })}><i className="sw" style={{ background: seams[v] }} /><T1 k={'b.seam.' + v} /></Btn>)}</div>}</>;
}
const T1 = ({ k }: { k: string }) => <Rb s={t(k)} />;

/* 塔 */
export function Tower({ s, act, hint, done }: BP) {
  const { out, h } = towerY(s.parts, s.built), tray = trayOf(s); const [sway, setSway] = useState(0); const full = s.floors === 3 ? 185 : 265;
  return <><svg viewBox={`-120 ${-full - 10} 240 ${full + 26}`} className="stage"><path d="M-120 0h240v16h-240z" fill="var(--soft)" /><path d="M-120 0h240" stroke="var(--ink)" strokeWidth="2" />
    {out.map((o, i) => { const lv = Number(o.p.split('-')[1] ?? (o.p === 'finial' ? s.floors : 0)); return <g key={o.p} transform={`translate(0 ${-o.y})`}><g className={sway && o.p !== 'base' ? 'sway' : i === out.length - 1 ? 'drop' : ''} key={sway} style={{ animationDelay: `${lv * 0.09}s`, ['--sx' as any]: `${(lv % 2 ? -1 : 1) * (2 + lv)}px` }}><TowerPart p={o.p} floors={s.floors} /></g></g>; })}
    {!done && <path d={`M-100 ${-h}H100`} stroke="var(--accent)" strokeWidth="1.6" strokeDasharray="5 6" />}</svg>
    {done ? <Btn kind="line" onClick={() => setSway((x) => x + 1)}>{t('b.sway')}</Btn> : <div className="choices parts">{tray.map((p) => { const [k, i] = p.split('-'); return <Btn key={p} hl={hint?.part === p} onClick={() => act({ t: 'add', part: p })}><svg viewBox={k === 'pillar' ? '-40 -154 80 158' : k === 'finial' ? '-50 -48 100 52' : '-94 -32 188 40'} className="mini"><TowerPart p={p} floors={s.floors} /></svg><span><Rb s={t('b.part.' + k) + (i !== undefined ? t('b.floor', { n: Number(i) + 1 }) : '')} /></span></Btn>; })}</div>}</>;
}

/* 石垣 */
const STONE = ['#8f8c82', '#a5a297', '#7f7b72', '#98948a', '#b0aca0'];
export function Wall({ s, act, hint, done }: BP) {
  const r = curRow(s), rest = restOf(s), u = 300 / s.W, R = s.trays.length, h = Math.min(46, 200 / R), top = done ? 90 : 16;
  return <><svg viewBox={`0 0 340 ${top + R * h + 20}`} className="stage"><path d={`M0 ${top + R * h}h340v20H0z`} fill="var(--soft)" />{done && <g transform={`translate(170 ${top + 2})`}><path d="M-72 0V-34H72V0z" fill="#f6efdd" stroke="#22282c" strokeWidth="2" /><path d="M-92-30q20-4 28-20H64q8 16 28 20z" fill="#22282c" /><path d="M-46-50v-14h92v14z" fill="#f6efdd" stroke="#22282c" strokeWidth="2" /><path d="M-66-62q16-4 22-20H44q6 16 22 20z" fill="#22282c" /><path d="M-50 0v-14h12v14M-8 0v-14h12v14M34 0v-14h12v14" fill="#22282c" /></g>}
    {s.trays.map((_: any, k: number) => { const y = top + (R - 1 - k) * h; let x = 20; const off = (R - k) * 0; return <g key={k} transform={`translate(${off} 0)`}>{k >= s.laid.length || (s.laid[k].length === 0 && k > r) ? null : <rect x="20" y={y} width="300" height={h} fill="none" stroke="var(--ink)" strokeOpacity=".3" strokeDasharray="5 5" />}{s.laid[k].map((w: number, i: number) => { const e = <g key={i}><path d={`M${x + 5} ${y + 1.5}h${w * u - 11}q5 1 5 6l-1 ${h - 14}q0 5-5 5h-${w * u - 12}q-5-1-5-6l1-${h - 14}q0-5 5-5z`} fill={STONE[(i * 2 + k * 3 + w) % 5]} stroke="#3c3b38" strokeWidth="2.4" /><path d={`M${x + 12} ${y + 9}q${w * u * 0.3}-4 ${w * u * 0.5} 0`} stroke="#fff" strokeOpacity=".35" strokeWidth="3" fill="none" strokeLinecap="round" /></g>; x += w * u; return e; })}</g>; })}
    {!done && r > 0 && <g stroke="var(--accent)" strokeWidth="2.6" strokeDasharray="4 5">{s.laid[r - 1].reduce((a: number[], w: number) => [...a, (a[a.length - 1] || 0) + w], []).filter((x: number) => x < s.W).map((x: number) => <path key={x} d={`M${20 + x * u} ${top + (R - 1 - r) * h}v${h}`} opacity={s.crack === x ? 1 : 0.35} strokeWidth={s.crack === x ? 6 : 2.6} />)}</g>}</svg>
    {!done && <><div className="choices">{[...new Set(rest)].sort().map((w: any) => <Btn key={w} hl={hint?.w === w} label={t('b.stoneN', { n: w, c: rest.filter((q: number) => q === w).length })} onClick={() => act({ t: 'lay', w })}><i className="stone" style={{ width: w * 1.15 + 'em' }} />{t('b.times', { n: rest.filter((q: number) => q === w).length })}</Btn>)}</div><Btn kind="quiet" hl={hint?.t === 'back'} disabled={!s.laid[0].length} onClick={() => act({ t: 'back' })}>{t('b.takeOff')}</Btn></>}</>;
}

/* 版画 */
export function Print({ s, act, hint }: BP) {
  const p = s.plates[s.sel], U = 5, all = s.plates.every((q: any) => q.printed), done = s.plates.filter((q: any) => q.printed).map((q: any) => q.id);
  const Mk = ({ dx = 0, dy = 0, c }: any) => <g transform={`translate(${dx} ${dy})`} stroke={c} strokeWidth="4" fill="none"><path d="M268 330v18h-22M60 348h34" /></g>;
  return <><svg viewBox="-26 -22 312 392" className="stage tall print"><rect x="-6" y="-6" width="274" height="354" fill="#f4ecd8" stroke="var(--ink)" strokeWidth="1.6" /><g><PrintArt plates={done} sky={s.sky} /></g>{!all && !p.printed && <g transform={`translate(${p.dx * U} ${p.dy * U})`} opacity=".72"><PrintLayer id={p.id} /></g>}{!all && <><Mk c="#1b2230" />{!p.printed && <Mk dx={p.dx * U} dy={p.dy * U} c={PLATE_COL[p.id] === '#1b2230' ? '#b5341f' : PLATE_COL[p.id]} />}</>}</svg>
    {!all ? <><div className="choices small">{s.plates.map((q: any, i: number) => <Btn key={q.id} on={i === s.sel} hl={hint?.t === 'sel' && hint.i === i} disabled={q.printed} onClick={() => act({ t: 'sel', i })}><i className="sw" style={{ background: PLATE_COL[q.id] }} /><Rb s={t('b.plate.' + q.id) + (q.printed ? t('b.printedMark') : '')} /></Btn>)}</div>
      <div className="pad" role="group" aria-label={t('b.movePlate')}>{[[0, -1, '↑', 'up'], [-1, 0, '←', 'left'], [1, 0, '→', 'right'], [0, 1, '↓', 'down']].map(([dx, dy, a, n]: any) => <button type="button" key={n} className={`btn line ${n} ${hint?.t === 'nudge' && hint.dx === dx && hint.dy === dy ? 'hl' : ''}`} aria-label={t('b.dir.' + n)} onClick={() => act({ t: 'nudge', dx, dy })}>{a}</button>)}<button type="button" className={`btn main center ${hint?.t === 'print' ? 'hl' : ''}`} onClick={() => act({ t: 'print' })}><Rb s={t('b.print')} /></button></div></>
      : <><p className="ask"><Rb s={t('b.skyAsk')} /></p><div className="choices">{Object.keys(SKY).map((k) => <Btn key={k} on={s.sky === k} hl={hint?.v === k} onClick={() => act({ t: 'sky', v: k })}><i className="sw" style={{ background: `linear-gradient(${SKY[k][0]},${SKY[k][1]})` }} /><Rb s={t('b.sky.' + k)} /></Btn>)}</div></>}</>;
}

/* 組子 */
export function Kumiko({ s, act, hint, done }: BP) {
  const [k, setK] = useState<string>(s.tray[0]); const full = s.cells.every(Boolean); const hk = hint?.t === 'fill' ? hint : null;
  const shape = (n: string) => n === 'kaku' ? <path d="M-.1 .05H.95V.8M.15 .05V.8H.95" fill="none" /> : n === 'hisi45' ? <path d="M0 .4L.4 0L.8 .4L.4 .8ZM.4 0V.8" fill="none" /> : <g transform={`translate(${-TRIS[0].p[0][0]} ${-TRIS[0].p[0][1]})`}><path d={'M' + TRIS[0].p.map((a) => a.join(' ')).join('L') + 'Z'} fill="none" strokeOpacity=".35" /><Leaf k={n} i={0} /></g>;
  return <><svg viewBox="-2.12 -1.86 4.24 3.72" className="stage dark"><KumikoArt cells={s.cells} light={s.light} gid="kb">{TRIS.map((q, i) => <path key={i} d={'M' + q.p.map((a) => a.join(' ')).join('L') + 'Z'} fill={hk && orbit(hk.i, s.sym).includes(i) ? '#fff' : '#2a1a08'} fillOpacity={hk && orbit(hk.i, s.sym).includes(i) ? 0.55 : s.cells[i] ? 0 : 0.42} {...tap(t('b.tri', { n: i + 1 }), () => act({ t: 'fill', i, k }))} />)}</KumikoArt></svg>
    {!done && <><div className="choices small">{s.tray.map((n: string) => <Btn key={n} on={k === n} hl={hk?.k === n && k !== n} onClick={() => setK(n)}><svg viewBox="-.12 -.12 1.24 1.14" className="leafi" stroke="currentColor" strokeWidth=".07" strokeLinecap="round">{shape(n)}</svg><Rb s={L('b.leaf.' + n)} /></Btn>)}</div>
    <Step name={t('b.sym')} value={t('b.symN', { n: s.sym })} onMinus={s.sym > 1 ? () => act({ t: 'sym', v: { 6: 3, 3: 2, 2: 1 }[s.sym as 6] }) : undefined} onPlus={s.sym < 6 ? () => act({ t: 'sym', v: { 1: 2, 2: 3, 3: 6 }[s.sym as 1] }) : undefined} /></>}
    {full && <div className="choices small">{Object.keys(LIGHT).map((v) => <Btn key={v} on={s.light === v} onClick={() => act({ t: 'light', v })}><i className="sw" style={{ background: LIGHT[v][1] }} /><Rb s={t('b.light.' + v)} /></Btn>)}</div>}
    {!done && <Btn kind="main" id="finish" disabled={!full} hl={hint?.t === 'done'} onClick={() => act({ t: 'done' })}>{t('b.finish')}</Btn>}</>;
}
