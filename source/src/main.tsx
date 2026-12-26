import { StrictMode } from 'react'; import { createRoot } from 'react-dom/client'; import { App } from './App'; import { applySettings } from './modules/AccessibilitySettings'; import { initNarration } from './modules/NarrationEngine'; import './styles.css';
declare const __SW__: boolean;
applySettings(); initNarration();
createRoot(document.getElementById('root')!).render(<StrictMode><App /></StrictMode>);
if (__SW__ && 'serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) addEventListener('load', () => { navigator.serviceWorker.register('./sw.js').catch(() => {}); });
