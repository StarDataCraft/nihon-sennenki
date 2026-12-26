import { Component, useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Nav, Toast } from './screens/shell'; import { useProgress, useSettings } from './ui/kit'; import { progress } from './modules/SaveAndRestore'; import { LEVELS } from './modules/CulturalContentRegistry'; import { REGIONS, PREFS } from './modules/RegionalCultureAtlas'; import { scene } from './modules/MemoryAlbum'; import { artStyle } from './modules/JapaneseArtStyleRegistry'; import { t } from './modules/LocalizationEngine';
import { LevelScreen } from './screens/LevelScreen'; import { About, EraPage, History, Home as Kyukan, Prefecture, Region, Regions, StylePage, Styles, Today, Welcome, Words } from './screens/places'; import { ItemPage, Museum, ShowEdit, ShowPage, Shows } from './screens/museum'; import { Album, Family, MemoryPage, Saijiki, Theme, Write } from './screens/saijiki'; import { Prefs } from './screens/Prefs'; import { DailyBowl, Guest, Home, Letter, Shelf, Vessel } from './kiln/Kiln';
const hash = () => { try { return decodeURIComponent(location.hash.slice(1)); } catch { return ''; } };
/** 前の画面がないときに戻る先 */
const PARENT: Record<string, string> = { history: 'kyukan', regions: 'kyukan', museum: 'kyukan', saijiki: 'kyukan', today: 'kyukan', words: 'kyukan', styles: 'kyukan', utsuwa: 'tana', level: 'history', era: 'history', region: 'regions', pref: 'regions', item: 'museum', shows: 'museum', show: 'shows', showedit: 'shows', theme: 'saijiki', write: 'saijiki', memory: 'album', style: 'styles' };
function view(r: string): ReactNode {
  const i = r.indexOf('-'), k = i < 0 ? r : r.slice(0, i), a = i < 0 ? '' : r.slice(i + 1);
  switch (k) {
    case 'level': return LEVELS.some((l) => l.id === a) ? <LevelScreen id={a} key={a} /> : <Home />; case 'history': return <History />; case 'era': return Number(a) >= 1 && Number(a) <= 10 ? <EraPage id={Number(a)} key={a} /> : <History />;
    case 'regions': return <Regions />; case 'region': return a in REGIONS ? <Region id={a} key={a} /> : <Regions />; case 'pref': return PREFS.some((p) => p.id === a) ? <Prefecture id={a} key={a} /> : <Regions />;
    case 'museum': return <Museum />; case 'item': return LEVELS.some((l) => l.id === a) ? <ItemPage id={a} key={a} /> : <Museum />; case 'shows': return <Shows />; case 'show': return <ShowPage id={a} key={a} />; case 'showedit': return <ShowEdit id={a} key={a} />;
    case 'guest': return <Guest />; case 'letter': return <Letter />; case 'daily': return <DailyBowl />; case 'tana': return <Shelf />; case 'utsuwa': return <Vessel id={a} key={a} />; case 'kyukan': return <Kyukan />;
    case 'saijiki': return <Saijiki />; case 'theme': return scene(a) ? <Theme id={a} key={a} /> : <Saijiki />; case 'write': return a ? <Write arg={a} key={a} /> : <Saijiki />; case 'album': return <Album />; case 'memory': return <MemoryPage id={a} key={a} />; case 'family': return <Family />;
    case 'today': return <Today />; case 'words': return <Words />; case 'styles': return <Styles />; case 'style': return artStyle(a) ? <StylePage id={a} key={a} /> : <Styles />; case 'prefs': return <Prefs />; case 'about': return <About />; default: return <Home />;
  }
}
class Guard extends Component<{ children: ReactNode; k: string }, { e: boolean }> { state = { e: false }; static getDerivedStateFromError() { return { e: true }; } componentDidUpdate(p: any) { if (p.k !== this.props.k && this.state.e) this.setState({ e: false }); } render() { return this.state.e ? <div className="page" data-era="0"><main><h1>{t('er.t')}</h1><p>{t('er.x')}</p><button type="button" className="btn main" onClick={() => { location.hash = ''; this.setState({ e: false }); }}>{t('s.home')}</button></main></div> : this.props.children; } }
export function App() {
  useSettings(); useProgress(); const [r, setR] = useState(hash), stack = useRef<string[]>([]);
  useEffect(() => { const f = () => setR(hash()); addEventListener('hashchange', f); return () => removeEventListener('hashchange', f); }, []);
  const go = useCallback((x: string) => { setR((o) => { if (x === '') stack.current = []; else if (o !== x) stack.current.push(o); return x; }); try { location.hash = x; } catch { /* 画面だけ切り替える */ } }, []);
  const back = useCallback(() => { const prev = stack.current.pop(), k = hash().split('-')[0] || r.split('-')[0], x = prev ?? PARENT[k] ?? ''; setR(x); try { location.hash = x; } catch { /* 同上 */ } }, [r]);
  const nav = useMemo(() => ({ go, back, route: r }), [go, back, r]);
  return <Nav.Provider value={nav}><Guard k={r}>{progress().started || r ? view(r) : <Welcome />}</Guard><Toast /></Nav.Provider>;
}
