import { Break, fracture, R, Seam } from './fracture'; import { bowl, path, SEAM, Spec } from './paint';
/** 直した器を、記録（種と選択）だけから描き直す */
export function drawFinished(cv: HTMLCanvasElement, s: Spec, size: number, bare = false, b: Break = fracture(s.n, s.seed)) {
  cv.width = cv.height = size; const g = cv.getContext('2d')!, k = size / (R * 2 + 24); g.translate(size / 2, size / 2); g.scale(k, k); const t = bowl(s.look, s.seed, k), w = t.width / k;
  g.fillStyle = 'rgba(30,18,10,.22)'; g.beginPath(); g.ellipse(3, 6, R + 3, R + 3, 0, 0, 7); g.fill(); const hole = s.hole != null ? b.shards[s.hole] : null;
  g.save(); if (hole && s.fill !== undefined) { g.beginPath(); g.arc(0, 0, R + 6, 0, 7); hole.poly.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.clip('evenodd'); } g.drawImage(t, -w / 2, -w / 2, w, w); g.restore();
  if (hole && s.fill === 'patch' && s.mate) { const m = bowl(s.mate.look, s.mate.seed, k); g.save(); path(g, hole.poly); g.clip(); g.drawImage(m, -w / 2, -w / 2, w, w); g.restore(); }
  if (hole && s.fill === 'urushi') { g.save(); path(g, hole.poly); g.clip(); const a = g.createLinearGradient(-R, -R, R, R); a.addColorStop(0, '#2a1712'); a.addColorStop(0.5, '#5a2a1e'); a.addColorStop(1, '#1f100c'); g.fillStyle = a; g.fillRect(-R, -R, R * 2, R * 2); g.restore(); }
  if (!bare) seams(g, b.seams, s.seam);
}
export function seams(g: CanvasRenderingContext2D, L: Seam[], seam: string, w = 5) { const [c, d] = SEAM[seam]; g.lineJoin = 'round'; g.lineCap = 'round'; for (const [col, lw, o] of [[d, w + 1.8, 0.7], [c, w, 0], ['rgba(255,255,255,.55)', w * 0.24, -1]] as [string, number, number][]) { g.strokeStyle = col; g.lineWidth = lw; for (const s of L) { path(g, s.line.map(([x, y]) => [x + o * 0.6, y + o]), false); g.stroke(); } } }
