import { useState } from 'react';
import type { BP } from './types'; import { Btn, Rb, Step, svgPoint, tap } from '../ui/kit'; import { t } from '../modules/LocalizationEngine'; import { beatSound, sfx } from '../ui/sound';
import { COLORS, readLayers, SEASON_SET } from '../logic/kasane'; import { balance, emptiness, Item } from '../logic/compose'; import { viewOf } from '../logic/arrange';
import { GardenView, GROUND, INK, Ink, InkCanvas, InkDefs, RIN, Rin, RinCanvas, Sleeves, TeaRoom } from '../art/things'; import { OBJ, ObjArt, SeasonGarden, ShopBack, SIGN_AT, Taiko as Drum } from '../art/scenes'; import { SHOP_IDS, SHOPS } from '../logic/shops'; import { reduced } from '../modules/AccessibilitySettings';
const Finish = ({ act, hint, off }: any) => <Btn kind="main" id="finish" disabled={off} hl={hint?.t === 'done'} onClick={() => act({ t: 'done' })}>{t('b.finish')}</Btn>;
/* かさね */
export function Kasane({ s, act, hint, done }: BP) {
  const full = s.colors.every(Boolean), pal = SEASON_SET[s.season ?? 'haru'];
  return <>{!s.season ? <><p className="ask"><Rb s={t('b.seasonAsk')} /></p><div className="choices">{Object.keys(SEASON_SET).map((k) => <Btn key={k} hl={hint?.v === k} onClick={() => act({ t: 'season', v: k })}><span className="dots">{SEASON_SET[k].slice(1, 5).map((c) => <i key={c} style={{ background: COLORS[c] }} />)}</span><Rb s={t('b.season.' + k)} /></Btn>)}</div></> : <>
    <svg viewBox="20 8 330 300" className="stage light"><Sleeves colors={s.colors} /></svg>
    <div className="layers" role="group" aria-label={t('b.layers')}>{s.colors.map((c: string | null, i: number) => <button type="button" key={i} aria-pressed={s.cur === i} disabled={done} className={s.cur === i ? 'on' : ''} style={{ background: c ? COLORS[c] : undefined }} aria-label={t('b.layerN', { n: i + 1 }) + (c ? t('b.col.' + c) : '')} onClick={() => act({ t: 'color', i, c: c ?? pal[0] })} />)}</div>
    {full && <p className="obs" aria-live="polite"><Rb s={t('b.read.' + readLayers(s.colors))} /></p>}
    {!done && <><p className="ask"><Rb s={t('b.layerAsk', { n: s.cur + 1 })} /></p><div className="palette">{pal.map((c) => <button type="button" key={c} className={hint?.c === c ? 'hl' : ''} onClick={() => act({ t: 'color', i: s.cur, c })}><i style={{ background: COLORS[c] }} /><span><Rb s={t('b.col.' + c)} /></span></button>)}</div><Finish act={act} hint={hint} off={!full} /></>}</>}</>;
}
/* 自由制作 */
export function Compose({ s, act, hint, done, kind }: BP & { kind: 'ink' | 'rin' }) {
  const ink = kind === 'ink', K = ink ? INK : RIN; const [pick, setPick] = useState<string | null>(K[0]), [sel, setSel] = useState<number | null>(null), [fold, setFold] = useState(false); const it: Item | undefined = s.items.find((i: Item) => i.id === sel);
  const W = ink ? 300 : 400, H = ink ? 380 : 240;
  const at = (e: any) => { if (done) return; const [x, y] = svgPoint(e); if (it) act({ t: 'mv', id: it.id, x, y }); else if (pick) { sfx.tap(); act({ t: 'add', k: pick, x, y, tone: ink ? (pick === 'mountain' ? 0 : 2) : 1 }); } };
  const nudge = (dx: number, dy: number) => it && act({ t: 'mv', id: it.id, x: Math.max(0.03, Math.min(0.97, it.x + dx)), y: Math.max(0.03, Math.min(0.97, it.y + dy)) });
  return <><svg viewBox={`0 0 ${W} ${H}`} className={'stage canvas ' + (ink ? 'tall' : '')} onClick={at} role="img" aria-label={t('b.canvas', { n: s.items.length })}>{ink ? <InkCanvas s={s} id="bd" sel={sel ?? undefined} /> : <RinCanvas s={s} fold={fold} sel={sel ?? undefined} />}
    {!done && s.items.map((i: Item) => <circle key={i.id} cx={i.x * W} cy={i.y * H} r={[26, 34, 48][i.z]} fill="transparent" {...tap(t('b.art.' + i.k), () => { setSel(sel === i.id ? null : i.id); })} />)}{hint?.t === 'add' && <circle cx={hint.x * W} cy={hint.y * H} r="34" fill="var(--gold)" opacity=".5" pointerEvents="none" />}</svg>
    {!done && <><p className="obs" aria-live="polite"><Rb s={ink ? t('b.empty', { n: Math.round(emptiness(s.items) * 10), a: s.items.length, b: s.max }) + (s.items.length > 1 ? t(Math.abs(balance(s.items) - 0.5) > 0.12 ? 'b.lean' : 'b.even') : '') : t('b.count', { a: s.items.length, b: s.max })} /></p>
      {it ? <div className="editor"><p className="ask"><Rb s={t('b.editing', { n: t('b.art.' + it.k) })} /></p><div className="choices small"><Btn disabled={it.z >= 2} onClick={() => act({ t: 'set', id: it.id, z: it.z + 1 })}>{t('b.bigger')}</Btn><Btn disabled={it.z <= 0} onClick={() => act({ t: 'set', id: it.id, z: it.z - 1 })}>{t('b.smaller')}</Btn><Btn onClick={() => act({ t: 'set', id: it.id, tone: (it.tone + 1) % 3 })}><Rb s={t(ink ? 'b.tone' : 'b.hue')} /></Btn><Btn onClick={() => act({ t: 'set', id: it.id, flip: !it.flip })}><Rb s={t('b.flip')} /></Btn>{!ink && <Btn onClick={() => act({ t: 'repeat', id: it.id })}>{t('b.repeat')}</Btn>}<Btn onClick={() => { act({ t: 'del', id: it.id }); setSel(null); }}><Rb s={t('b.erase')} /></Btn></div>
        <div className="arrows" role="group" aria-label={t('b.moveIt')}>{[['←', -0.06, 0, 'left'], ['↑', 0, -0.06, 'up'], ['↓', 0, 0.06, 'down'], ['→', 0.06, 0, 'right']].map(([a, x, y, n]: any) => <button type="button" key={n} className="btn line sq" aria-label={t('b.dir.' + n)} onClick={() => nudge(x, y)}>{a}</button>)}</div><Btn kind="main" onClick={() => setSel(null)}>{t('b.ok')}</Btn></div>
        : <><div className="palette art">{K.map((k) => <button type="button" key={k} aria-pressed={pick === k} className={`${pick === k ? 'on' : ''} ${hint?.k === k ? 'hl' : ''}`} onClick={() => setPick(k)}><svg viewBox={ink ? '-92 -62 184 124' : k === 'stream' ? '-115 -60 230 120' : '-66 -64 132 128'}>{ink ? <><InkDefs id={'p' + k} /><Ink k={k} id={'p' + k} /></> : <><rect x="-130" y="-70" width="260" height="140" fill={GROUND[s.ground] || GROUND.gold} /><Rin k={k} /></>}</svg><span><Rb s={t('b.art.' + k)} /></span></button>)}</div>
          <div className="choices small">{ink ? <Btn on={s.mist} onClick={() => act({ t: 'mist' })}><Rb s={t('b.mist')} /></Btn> : <><Btn on={fold} onClick={() => setFold(!fold)}><Rb s={t('b.fold')} /></Btn>{Object.keys(GROUND).map((g) => <Btn key={g} on={s.ground === g} onClick={() => act({ t: 'ground', v: g })}><i className="sw" style={{ background: GROUND[g] }} /><Rb s={t('b.ground.' + g)} /></Btn>)}</>}</div>
          <Finish act={act} hint={hint} off={s.items.length < s.min} /></>}</>}</>;
}
/* 借景・茶席 */
const OPT: Record<string, number> = { seat: 3, hedge: 5, pillar: 4, stone: 4, ground: 4, tree: 3, guest: 4, kake: 4, hana: 4, wan: 4, kashi: 4, tana: 3 };
export function Arrange({ s, act, hint, done, kind }: BP & { kind: 'garden' | 'tea' }) {
  const v = viewOf(s.v); const need = kind === 'garden' ? 2 : s.keys.length;
  return <><svg viewBox="0 0 360 300" className="stage">{kind === 'garden' ? <GardenView v={s.v} /> : <TeaRoom v={s.v} />}</svg>
    {!done && <><p className="obs" aria-live="polite"><Rb s={kind === 'garden' ? t(v.linked ? 'b.view.linked' : v.town ? 'b.view.town' : 'b.view.nohill') : t('b.tea.' + (s.v.hana === 1 ? 'mitate' : s.v.wan === 0 ? 'quiet' : 'warm'))} /></p>
      {kind === 'garden' ? s.keys.map((k: string) => <Step key={k} name={t('b.g.' + k)} value={t(`b.g.${k}.${s.v[k]}`)} hl={hint?.k === k} onMinus={s.v[k] > 0 ? () => act({ t: 'set', k, v: s.v[k] - 1 }) : undefined} onPlus={s.v[k] < OPT[k] - 1 ? () => act({ t: 'set', k, v: s.v[k] + 1 }) : undefined} />)
        : s.keys.map((k: string) => <fieldset key={k} className="opt"><legend><Rb s={t('b.t.' + k)} /></legend><div className="choices small">{Array.from({ length: OPT[k] }, (_, i) => <Btn key={i} on={s.touched.includes(k) && s.v[k] === i} hl={hint?.k === k && hint.v === i} onClick={() => act({ t: 'set', k, v: i })}><Rb s={t(`b.t.${k}.${i}`)} /></Btn>)}</div></fieldset>)}
      <Finish act={act} hint={hint} off={s.touched.length < need} /></>}</>;
}
/* 七十二候 */
export function Season({ s, act, hint, done }: BP) {
  const k = s.targets[s.i]; const S = ['ice', 'peach', 'firefly', 'lotus', 'swallow', 'kiku', 'suisen', 'bear'];
  return <>{!done && <div className="letter"><p className="ko"><Rb s={t('b.ko.' + S[k])} /></p>{s.explain && <p><Rb s={t('b.koex.' + S[k])} /></p>}<small>{t('b.clueN', { a: s.i + 1, b: s.targets.length })}</small></div>}
    <svg viewBox="0 0 360 320" className="stage"><SeasonGarden t={s.t} />{s.found.includes(s.t) && <circle cx={SIGN_AT[s.t][0]} cy={SIGN_AT[s.t][1]} r={SIGN_AT[s.t][2]} fill="none" stroke="#fff" strokeWidth="4" strokeDasharray="6 7" />}{hint?.t === 'tap' && <circle cx={SIGN_AT[s.t][0]} cy={SIGN_AT[s.t][1]} r={SIGN_AT[s.t][2] + 6} fill="none" stroke="#f0b429" strokeWidth="8" />}{!done && <circle cx={SIGN_AT[s.t][0]} cy={SIGN_AT[s.t][1]} r={SIGN_AT[s.t][2] + 6} fill="transparent" {...tap(t('b.sign.' + S[s.t]), () => act({ t: 'tap', k: s.t }))} />}</svg>
    <div className="wheel" aria-live="polite"><b><Rb s={t('b.when.' + s.t)} /></b><div>{S.map((_, i) => <i key={i} className={i === s.t ? 'on' : ''} />)}</div></div>
    {!done && <div className="choices two"><Btn hl={hint?.t === 'turn' && hint.d < 0} onClick={() => { sfx.tap(); act({ t: 'turn', d: -1 }); }}>{t('b.prevSeason')}</Btn><Btn hl={hint?.t === 'turn' && hint.d > 0} onClick={() => { sfx.tap(); act({ t: 'turn', d: 1 }); }}>{t('b.nextSeason')}</Btn></div>}</>;
}
/* 商店街 */
export function Shops({ s, act, hint, done }: BP) {
  const o = s.ask[s.i];
  return <>{!done && <div className="letter"><p><Rb s={t('b.riddle.' + o)} /></p>{s.where && <p className="small"><Rb s={t('b.whereIs.' + SHOP_IDS.find((k) => SHOPS[k].includes(o)))} /></p>}<small>{t('b.clueN', { a: s.i + 1, b: s.ask.length })}</small></div>}
    <div className="tabs" role="group" aria-label={t('b.shops')}>{SHOP_IDS.map((k) => <Btn key={k} on={s.shop === k} hl={hint?.shop === k} onClick={() => { sfx.tap(); act({ t: 'go', shop: k }); }}><Rb s={t('b.shop.' + k)} /></Btn>)}</div>
    <svg viewBox="0 0 360 300" className="stage"><ShopBack shop={s.shop} />{SHOPS[s.shop].map((q) => <g key={q} transform={`translate(${OBJ[q][0]} ${OBJ[q][1]})`}>{hint?.o === q && <rect x={-OBJ[q][2] / 2 - 4} y={-OBJ[q][3] / 2 - 4} width={OBJ[q][2] + 8} height={OBJ[q][3] + 8} rx="8" fill="#fff6c9" stroke="#d8432a" strokeWidth="5" />}{s.look === q && <rect x={-OBJ[q][2] / 2 - 4} y={-OBJ[q][3] / 2 - 4} width={OBJ[q][2] + 8} height={OBJ[q][3] + 8} rx="8" fill="#fff" fillOpacity=".6" />}<ObjArt o={q} /><rect x={-Math.max(OBJ[q][2], 60) / 2} y={-Math.max(OBJ[q][3], 60) / 2} width={Math.max(OBJ[q][2], 60)} height={Math.max(OBJ[q][3], 60)} fill="transparent" {...tap(t('b.obj.' + q), () => act({ t: 'tap', o: q }))} /></g>)}</svg>
    {s.look && <div className="here"><b><Rb s={t('b.obj.' + s.look)} /></b><p><Rb s={t('b.about.' + s.look)} /></p></div>}</>;
}
/* 太鼓 */
export function Taiko({ s, act, hint, done }: BP) {
  const [at, setAt] = useState(-1), [hit, setHit] = useState(''); const p: string[] = s.phrases[Math.min(s.round, s.phrases.length - 1)];
  const hear = () => { const d = reduced() ? 620 : 540; p.forEach((b, i) => setTimeout(() => { setAt(i); beatSound(b); setHit(b + i); }, i * d + 100)); setTimeout(() => { setAt(-1); setHit(''); act({ t: 'hear' }); }, p.length * d + 200); };
  const show = !s.hide || at >= 0 || done;
  return <><svg viewBox="-150 -72 300 140" className="stage"><rect x="-150" y="-72" width="300" height="140" fill="#1d2c4f" /><path d="M-150-62Q-75-34 0-58T150-62" stroke="#f7edd0" strokeWidth="2" fill="none" />{[-120, -72, -26, 26, 72, 120].map((x, i) => <g key={x} transform={`translate(${x} ${[-44, -36, -44, -46, -38, -46][i]})`}><rect x="-9" y="-3" width="18" height="24" rx="7" fill={i % 2 ? '#f7edd0' : '#d8432a'} /><path d="M-6-4H6M-6 22H6" stroke="#22252a" strokeWidth="3" /></g>)}<g transform="translate(0 14)scale(1.02)"><g className={hit ? 'hit' : ''} key={hit}><Drum hit={hit} /></g></g></svg>
    <div className="beats" aria-label={t('b.phrase')}>{p.map((b, i) => { const got = i < s.input.length || done; return <span key={i} className={`beat ${b} ${got ? 'got' : ''} ${at === i ? 'now' : ''}`}>{show || got ? t('b.beat.' + b) : '・'}</span>; })}</div>
    {!done && <><p className="ask"><Rb s={t(s.heard ? 'b.yourTurn' : 'b.listenAsk', { a: s.round + 1, b: s.phrases.length })} /></p><Btn hl={hint?.t === 'hear'} disabled={at >= 0} onClick={hear}>{t(s.heard ? 'b.model2' : 'b.model')}</Btn>
      <div className="drums">{['don', 'ka', 'doko'].map((b) => <button type="button" key={b} disabled={at >= 0} className={`btn ${b === 'don' ? 'main' : 'line'} ${hint?.b === b ? 'hl' : ''}`} onClick={() => { beatSound(b); setHit(b + Date.now()); act({ t: 'beat', b }); }}>{t('b.beat.' + b)}<small>{t('b.beatx.' + b)}</small></button>)}</div></>}{done && <Btn onClick={() => { let k = 0; s.phrases.forEach((q: string[]) => { q.forEach((b) => { beatSound(b, k); k += 0.42; }); k += 0.25; }); }}>{t('b.playAll')}</Btn>}</>;
}
