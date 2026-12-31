// The crew of IRIS (Vega Kiddo, Ray Shimizu, Adam Morgan) and their station EVE. Their pictures are in crew.js
const CREWEYE = { vega: [[5, 10], [11, 10], [11, 10]], ray: [[5, 9], [11, 9], [13, 9]], adam: [[4, 10], [10, 10], [12, 10]] }; // two eyes from the front, one from the side
function heroMan(g, kind, dir, fr, Y, win) { // a person: clothes over the usual body, then the head; other faces are painted over the calm one
  const C = CREW[kind], P = PP(g), side = dir === 1, back = dir === 0, o = Y - 5, s = C.c.s, shut = fr === 'x' || fr === 'b' || win;
  if (kind === 'vega') { P('#f3f6fc', [5, 15, 8, 5]); P('#c3cbdd', [5, 19, 8, 1]); P('#22b9ea', ...(side ? [[8, 17, 2, 1], [8, 16, 1, 3]] : [[5, 17, 1, 2], [12, 17, 1, 2]])); if (dir === 2) P('#8f9bb3', [9, 16, 1, 3]); if (back) P('#c3cbdd', [8, 16, 2, 3]); }
  if (kind === 'ray') { P('#343649', [5, 15, 8, 5]); P('#1f202c', [5, 19, 8, 1]); P('#ee1f3f', side ? [8, 16, 1, 3] : [5, 17, 8, 1]); }
  if (kind === 'adam') { P('#ffd91f', [5, 15, 8, 5]); P('#e8622a', side || back ? [5, 15, 4, 5] : [9, 15, 4, 5]); P('#fff', [5, 19, 8, 1]); }
  C[side ? 's' : back ? 'b' : 'f'].split('|').forEach((r, y) => { for (let x = 0; x < 18; x++) if (r[x] !== '.') px(g, C.c[r[x]], x, y + o); });
  if (back) return; const E = CREWEYE[kind], q = side ? [E[2]] : [E[0], E[1]];
  q.forEach(([x, y0], i) => {
    const y = y0 + o, l = side || i ? 0 : 1; if (!shut) { if (kind === 'adam') px(g, '#fff', x, y); return; }
    P(s, [x, y, 2, 3]); if (kind === 'ray') P('#fff', [x, y + 1, 2, 2]); if (kind === 'vega') P(s, [l ? x - 1 : x + 2, y, 1, 1]);
    if (fr === 'b') P(INK, [x, y + 1, 2, 1]); else if (win) P(INK, [x, y, 2, 1], [x - 1, y + 1], [x + 2, y + 1]); else P(INK, [x + 1 - l, y], [x + l, y + 1], [x + 1 - l, y + 2]);
  });
  const m = { vega: [7, 13, 4], ray: [8, 13, 2], adam: [6, 13, 4] }[kind]; if (win && !side && kind !== 'adam') { P(INK, [m[0], m[1] + o, m[2], 1]); P('#ff4d6d', [8, 14 + o, 2, 1]); }
}
// ---------- station EVE ----------
const PLANETA = r => memo('plan' + r, r * 2 + 28, r * 2 + 4, g => { const cx = r + 13, cy = r + 1; for (let y = -r; y <= r; y++) { const w = rd(Math.sqrt(r * r - y * y)); for (let x = -w; x <= w; x++) { const b = Math.sin(y / r * 7 + Math.sin(x / r * 2.4) * .8), sh = x * .7 + y * .7; px(g, sh > r * .62 ? '#123a78' : b > .45 ? '#6fe3f5' : b > -.3 ? '#2a93d8' : '#1d6bb8', cx + x, cy + y); } } px(g, 'rgba(255,255,255,.7)', cx - rd(r * .5), cy - rd(r * .65), rd(r * .4), 2); });
const SOLARA = memoH => memo('solar' + memoH, 40, memoH, g => { const P = PP(g); P('#c9d4e6', [18, 0, 4, memoH]); P('#8393ae', [21, 0, 1, memoH]); for (let y = 3; y + 24 < memoH; y += 28) for (const x of [1, 23]) { P('#f3f6fc', [x, y, 16, 24]); P('#1a3f94', [x + 1, y + 1, 14, 22]); for (let i = 0; i < 4; i++) for (let j = 0; j < 5; j++) P((i + j) % 3 ? '#2a62c8' : '#4f93ee', [x + 2 + i * 3, y + 2 + j * 4, 2, 3]); } outline(g, 40, memoH); });
const PODA = n => memo('poda' + n, 40, 54, g => { const P = PP(g); P('#f3f6fc', [5, 3, 30, 46], [3, 7, 34, 38], [9, 1, 22, 50]); P('#c3cee0', [31, 6, 5, 40], [6, 44, 30, 4]); P('#22b9ea', [3, 34, 34, 3]); P('#8f9bb3', [12, 50, 16, 3], [12, 40, 5, 2], [20, 40, 5, 2]); disc(g, INK, 19, 18, 11); disc(g, n % 3 === 1 ? '#ffe9a0' : '#173a7c', 19, 18, 9); if (n % 3 !== 1) { P('#6fe3f5', [13, 12, 6, 2], [12, 14, 3, 2]); P('#fff', [24, 21, 1, 1], [21, 14, 1, 1]); } else { P('#ffcf4a', [11, 23, 17, 3]); g.save(); g.beginPath(); g.rect(10, 9, 19, 17); g.clip(); g.drawImage(hero(['vega', 'ray', 'adam'][n % 9 / 3 | 0], 2, 0), 10, 9); g.restore(); } P('#ff3d5e', [30, 10, 3, 3]); outline(g, 40, 54); });
const SHUTA = f => memo('shut' + f, 78, 30, g => { const P = PP(g); P('#f3f6fc', [16, 9, 42, 13], [20, 7, 34, 17], [56, 11, 9, 10], [64, 13, 5, 7]); P('#c3cee0', [18, 20, 40, 3], [58, 19, 8, 2]); P('#22b9ea', [16, 16, 48, 2]); P('#173a7c', [54, 10, 9, 5]); P('#8fe6ff', [55, 10, 4, 2]); P('#dfe7f3', [14, 2, 10, 6], [12, 0, 7, 4]); P('#ff3d5e', [12, 0, 7, 2], [30, 24, 14, 3]); P('#8f9bb3', [12, 11, 5, 9]); P(f ? '#ffe23d' : '#8fe6ff', [f ? 2 : 5, 13, f ? 10 : 7, 5]); P('#fff', [8, 14, 4, 3]); P(INK, [27, 11, 1, 4], [28, 11, 2, 1], [28, 13, 1, 1], [28, 14, 2, 1], [32, 11, 1, 3], [34, 11, 1, 3], [33, 14, 1, 1], [37, 11, 1, 4], [38, 11, 2, 1], [38, 13, 1, 1], [38, 14, 2, 1]); outline(g, 78, 30); });
const ASTROA = k => memo('astro' + k, 26, 30, g => { g.drawImage(hero(k, 2, 0), 4, 4); disc(g, 'rgba(150,230,255,.14)', 12, 13, 11); for (let i = 0; i < 40; i++) px(g, '#dff7ff', rd(12 + Math.cos(i * .157) * 11.4), rd(13 + Math.sin(i * .157) * 11.4)); px(g, '#fff', 5, 6, 3, 2); px(g, '#fff', 4, 8, 2, 3); });
BAKE.station = (g, W, HH, ox, oy, pw, ph) => {
  bands(g, ['#090d2c', '#0c1238', '#101844', '#151f54', '#1a2763'], 0, 0, W, HH);
  for (let i = 0; i < W * HH / 420; i++) { const h = hash(i, 17), x = h * 7 % W, y = (h >> 5) * 3 % HH; px(g, ['#ffffff', '#8fe6ff', '#7f8fd8', '#ffd9a0'][i % 4], x, y); if (i % 23 === 0) { px(g, '#fff', x - 1, y, 3, 1); px(g, '#fff', x, y - 1, 1, 3); } }
  g.drawImage(PLANETA(46), ox + pw + 4, oy + ph - 104); g.drawImage(PLANETA(20), ox - 124, oy + ph - 72);
  sidesOf(ox, pw, W, 56, (x, i, r) => { const up = (i + r) & 1; px(g, '#8393ae', x - 10, oy + (ph >> 1) - 3, 66, 6); px(g, '#dfe7f3', x - 10, oy + (ph >> 1) - 3, 66, 2); for (let q = 0; q < 66; q += 6) px(g, '#566488', x - 10 + q, oy + (ph >> 1) - 1, 1, 4); if (up) { g.drawImage(SOLARA(88), x, oy + 6); } else { g.drawImage(PODA(i * 3 + r * 3 + 1), x, oy + 16); g.drawImage(PODA(i + r * 2), x, oy + ph - 76); } });
  below(oy, ph, HH, ox, W, (x, y, n) => { if (n % 2) g.drawImage(PODA(n), x, y - 10); else g.drawImage(SOLARA(60), x, y - 8); });
  if (oy > 50) for (let x = ox % 60 - 60, i = 0; x < W; x += 60, i++) for (let y = oy - 62; y > -50; y -= 62) if (i % 2) g.drawImage(PODA(i), x, y); else g.drawImage(SOLARA(60), x, y - 2);
};
WALL.station = (g, ox, oy) => { wallKit(g, ox, oy, ['#ffffff', '#f3f6fc', '#e2e9f4', '#cdd8e8', '#b7c5da'], '#22b9ea',
  (X, Y, i) => { px(g, INK, X + 2, Y + 1, 12, 13); px(g, '#f3f6fc', X + 3, Y + 2, 10, 11); px(g, '#b7c5da', X + 3, Y + 11, 10, 2); if (i % 3) { px(g, '#173a7c', X + 5, Y + 4, 6, 6); px(g, '#8fe6ff', X + 5, Y + 4, 3, 1); px(g, '#fff', X + 9, Y + 7); } else { px(g, '#22b9ea', X + 5, Y + 4, 6, 2); px(g, '#ff3d5e', X + 5, Y + 8, 2, 2); px(g, '#6fe06a', X + 9, Y + 8, 2, 2); } },
  (X, Y, i) => { px(g, INK, X + 1, Y + 3, 14, 9); px(g, '#e2e9f4', X + 2, Y + 4, 12, 7); px(g, '#fff', X + 2, Y + 4, 12, 1); if (i % 2) for (let q = 0; q < 4; q++) px(g, '#8f9bb3', X + 3 + q * 3, Y + 6, 2, 4); else { px(g, '#22b9ea', X + 4, Y + 6, 8, 3); px(g, '#c8f6ff', X + 4, Y + 6, 5, 1); } });
  const im = text('СТАНЦИЯ EVE', '#5ce4ff'), x = ox + (GW * 16 - im.width >> 1); px(g, INK, x - 5, oy, im.width + 9, 13); px(g, '#22b9ea', x - 4, oy + 11, im.width + 7, 1); g.drawImage(im, x, oy); for (const X of [ox + 20, ox + GW * 16 - 26]) { px(g, INK, X - 1, oy + 3, 8, 6); px(g, '#ff3d5e', X, oy + 4, 6, 4); px(g, '#ffb3c0', X, oy + 4, 3, 1); } };
FLOOR.station = (g, X, Y, x, y) => { const h = hash(x * 5, y * 3); for (const [a, b] of [[2, 2], [13, 2], [2, 13], [13, 13]]) px(g, '#a3b4cd', X + a, Y + b); if (h % 7 === 0) { for (let i = 0; i < 4; i++) px(g, '#a3b4cd', X + 4, Y + 4 + i * 2, 8, 1); } if (h % 9 === 1) { px(g, '#22b9ea', X + 4, Y + 7, 8, 2); px(g, '#b9f4ff', X + 4, Y + 7, 5, 1); } if (h % 13 === 2) { px(g, '#ff8a9c', X + 5, Y + 5, 6, 1); px(g, '#ff8a9c', X + 5, Y + 5, 1, 6); } };
SKY.station = (g, t) => { // the crew and lost groceries drift outside, now and then a star falls
  const out = (x, y, w, h) => x + w < V.ox || x > V.ox + GW * 16 || y > V.oy + GH * 16 || y + h < V.oy;
  for (let i = 0; i < 6; i++) { const h = hash(i * 7, i + 5), w = V.w + 60, x = ((h * 13 + t * (5 + h % 6) * (i & 1 ? 1 : -1)) % w + w) % w - 30 | 0, y = 34 + (h * 11) % Math.max(20, V.h - 76) + rd(Math.sin(t * .8 + i * 2) * 6); if (!out(x, y, 26, 30)) continue; if (i < 3) g.drawImage(ASTROA(['vega', 'ray', 'adam'][i]), x, y); else g.drawImage(i === 3 ? tile(S, 0) : item('fruit', i), x, y); }
  const q = t % 5; if (q < .5) { const n = t / 5 | 0, x = hash(n, 3) % V.w, y = 24 + hash(n, 8) % 60; for (let i = 0; i < 9; i++) { const X = rd(x + q * 220 - i * 3), Y = rd(y + q * 90 - i * 1.2); if (out(X, Y, 1, 1)) px(g, i < 3 ? '#fff' : '#8fe6ff', X, Y, 2, 1); } }
};
THEX.station = g => { g.drawImage(tile(S, 0), 0, 23); g.drawImage(tile(S, 1), 48, 23); g.drawImage(hero('vega', 2, 0), 27, 12); };
function zeroG(G, g, t, dt) { // dust rises while there is no gravity
  if (G.evOn('zero') && dt > 0) for (let i = 0; i < 2; i++) V.parts.push({ x: 16 + rnd(MX * 16), y: 24 + rnd(MY * 16), vx: rnds(8), vy: -18 - rnd(20), c: ['#8fe6ff', '#ffffff', '#22b9ea'][rnd(3)], t: .9, s: 1 + rnd(2), gr: -8 });
}
