// Tiny dependency-free equity chart (SVG). Returns markup + a helper to place the hover marker.
export function equityChart(pts, base, w = 800, h = 240) {
  if (pts.length < 2) return { html: '<div class="empty small">Add closed trades to see your equity curve.</div>', pos: null };
  const pad = 10;
  const vals = pts.map((p) => p.bal).concat(base);
  const min = Math.min(...vals), max = Math.max(...vals);
  const span = max - min || 1;
  const X = (i) => pad + (i / (pts.length - 1)) * (w - pad * 2);
  const Y = (v) => pad + (1 - (v - min) / span) * (h - pad * 2);
  const line = pts.map((p, i) => `${i ? 'L' : 'M'}${X(i).toFixed(1)} ${Y(p.bal).toFixed(1)}`).join(' ');
  const area = `${line} L${X(pts.length - 1).toFixed(1)} ${h} L${X(0).toFixed(1)} ${h} Z`;
  const by = Y(base).toFixed(1);
  const html = `<div class="eq" id="eq">
    <svg viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" role="img" aria-label="Equity curve">
      <defs><linearGradient id="eqg" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="var(--accent)" stop-opacity=".30"/><stop offset="1" stop-color="var(--accent)" stop-opacity="0"/>
      </linearGradient></defs>
      <path d="${area}" fill="url(#eqg)"/>
      <line x1="0" x2="${w}" y1="${by}" y2="${by}" stroke="var(--muted)" stroke-opacity=".45" stroke-dasharray="4 5" vector-effect="non-scaling-stroke"/>
      <path d="${line}" fill="none" stroke="var(--accent)" stroke-width="2" stroke-linejoin="round" vector-effect="non-scaling-stroke"/>
    </svg>
    <div class="eq-cur" hidden></div><div class="eq-dot" hidden></div>
  </div>`;
  const pos = (i) => ({ x: (X(i) / w) * 100, y: (Y(pts[i].bal) / h) * 100 });
  return { html, pos };
}

// Donut (pie with a hole). segs: [{v, color}], main/sub = text in the middle.
export function donut(segs, main, sub) {
  const total = segs.reduce((a, s) => a + s.v, 0);
  const R = 54, C = 2 * Math.PI * R;
  const live = segs.filter((s) => s.v > 0);
  let off = 0, arcs = '';
  for (const s of live) {
    const len = (s.v / total) * C, gap = live.length > 1 ? 2 : 0, dash = Math.max(0, len - gap);
    arcs += `<circle cx="70" cy="70" r="${R}" fill="none" stroke="${s.color}" stroke-width="18" stroke-dasharray="${dash.toFixed(2)} ${(C - dash).toFixed(2)}" stroke-dashoffset="${(-off).toFixed(2)}" transform="rotate(-90 70 70)"/>`;
    off += len;
  }
  return `<svg class="donut" viewBox="0 0 140 140" role="img" aria-label="${main} ${sub}">
    <circle cx="70" cy="70" r="${R}" fill="none" stroke="var(--border)" stroke-width="18"/>${arcs}
    <text x="70" y="72" text-anchor="middle" class="dn-main">${main}</text>
    <text x="70" y="90" text-anchor="middle" class="dn-sub">${sub}</text></svg>`;
}

// Histogram of R-multiples. bins: [{label, n, neg}]
export function rHist(bins) {
  const w = 420, h = 170, left = 8, base = 134, top = 22;
  const max = Math.max(1, ...bins.map((b) => b.n));
  const bw = (w - left * 2) / bins.length;
  const bars = bins.map((b, i) => {
    const bh = (b.n / max) * (base - top), x = left + i * bw + 3;
    return `<rect x="${x.toFixed(1)}" y="${(base - bh).toFixed(1)}" width="${(bw - 6).toFixed(1)}" height="${Math.max(bh, b.n ? 2 : 0).toFixed(1)}" rx="3" fill="var(${b.neg ? '--loss' : '--win'})"/>` +
      (b.n ? `<text x="${(x + (bw - 6) / 2).toFixed(1)}" y="${(base - bh - 5).toFixed(1)}" text-anchor="middle" class="hist-n">${b.n}</text>` : '') +
      `<text x="${(x + (bw - 6) / 2).toFixed(1)}" y="${base + 16}" text-anchor="middle" class="hist-t">${b.label}</text>`;
  }).join('');
  return `<svg class="hist" viewBox="0 0 ${w} ${h}" role="img" aria-label="Distribution of R-multiples"><line x1="${left}" x2="${w - left}" y1="${base}" y2="${base}" stroke="var(--border)"/>${bars}</svg>`;
}
