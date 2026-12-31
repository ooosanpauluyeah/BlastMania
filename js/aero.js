// Frutiger Aero: a glossy flat with aquariums, blue sky behind the windows and soap bubbles. Also three heroes: Aero, the dolphin and the bee
const bands = (g, cols, x, y, w, h) => cols.forEach((c, i) => { const a = Math.round(i * h / cols.length), b = Math.round((i + 1) * h / cols.length); px(g, c, x, y + a, w, b - a); });
const AEROC = ['#c9f5ff', '#8fe3ff', '#55c8f8', '#2fabec', '#1f95dd', '#24a5c8', '#3cc191', '#66d850', '#8bee3e', '#7bdc30', '#59bb22'], AFISH = ['#ff8a2b', '#ff5a7a', '#ffd02e', '#b45cff'];
function heroX(g, kind, dir, fr, Y, X, sp, C) { // body of a new hero; the face is drawn later like everybody else's
  const [m, sh, li] = C, up = fr === 1 || fr === 3 || fr === 'w1' ? 1 : 0, row = (i, c, a, b) => px(g, c, X + a, Y + i, b - a + 1, 1);
  if (kind === 'bee') { const w = '#dff7ff', k = '#9fd8f0'; if (dir === 1) { px(g, k, 2, Y - 3 - up, 6, 5); px(g, w, 3, Y - 3 - up, 4, 4); } else { px(g, k, 1, Y - 3 - up, 5, 6); px(g, k, 12, Y - 3 - up, 5, 6); px(g, w, 2, Y - 3 - up, 3, 4); px(g, w, 13, Y - 3 - up, 3, 4); } }
  if (kind === 'dolph') { if (dir === 1) { px(g, sh, 5, Y - 3, 3, 4); px(g, sh, 4, Y - 3, 2, 2); px(g, sh, 1, 15, 4, 2); px(g, sh, 1, 13 + up, 2, 2); } else { px(g, sh, 8, Y - 3, 2, 4); px(g, sh, 7, Y - 1, 4, 2); } }
  sp.forEach(([a, b], i) => {
    if (kind === 'aero') { row(i, AEROC[i], a, b); px(g, i < 6 ? '#1b7fcb' : '#3f9e2a', X + b, Y + i, 1, 1); if (i > 0 && i < 4) row(i, i === 1 ? '#ffffff' : i === 2 ? '#e4faff' : '#a9e8ff', a + 2, b - 3); return; }
    row(i, m, a, b); px(g, sh, X + b - 1, Y + i, 2, 1); if (i > 8) row(i, sh, a, b); if (i > 0 && i < 5) px(g, li, X + a + 1, Y + i, i < 3 ? 3 : 1, 1);
  });
  if (kind === 'aero') { px(g, '#d8ff8a', 5, Y + 9, 6, 1); px(g, '#2f9e34', 8, Y - 2, 2, 2); px(g, '#7be03a', 9, Y - 4, 5, 2); px(g, '#7be03a', 10, Y - 3, 3, 2); px(g, '#d8ff8a', 10, Y - 4, 2, 1); px(g, '#4cc24a', 5, Y - 3, 3, 2); }
  if (kind === 'dolph') {
    if (dir === 2) { px(g, '#eefaff', 5, Y + 7, 8, 4); px(g, '#eefaff', 4, Y + 8, 10, 2); px(g, '#b9e2fb', 6, Y + 6, 6, 2); }
    if (dir === 1) { px(g, '#eefaff', 9, Y + 8, 6, 2); px(g, '#eefaff', 8, Y + 9, 5, 2); px(g, '#b9e2fb', 14, Y + 6, 3, 2); px(g, '#eefaff', 13, Y + 8, 3, 1); }
    if (!dir) { px(g, sh, 8, Y + 1, 2, 6); px(g, sh, 5, 17, 3, 2); px(g, sh, 10, 17, 3, 2); px(g, sh, 8, 15, 2, 3); }
  }
  if (kind === 'bee') {
    const S = '#3a2c28'; if (dir === 0) for (const i of [2, 5, 8]) row(i, S, sp[i][0], sp[i][1]); else if (dir === 1) { px(g, S, 3, Y + 2, 2, 8); px(g, S, 6, Y + 1, 1, 9); } else { row(10, S, sp[10][0], sp[10][1]); px(g, S, 2, Y + 4, 1, 4); px(g, S, 15, Y + 4, 1, 4); px(g, S, 7, Y, 4, 1); }
    for (const [a, b] of dir === 1 ? [[9, 11], [12, 14]] : [[6, 5], [11, 12]]) { px(g, S, a, Y - 2, 1, 2); px(g, S, b, Y - 4, 1, 2); px(g, '#ff8a2b', b, Y - 4, 1, 1); }
    px(g, '#ffd02e', 5, 15, 8, 5); px(g, S, 5, 16, 8, 1); px(g, S, 5, 18, 8, 1);
  }
}
ARTILE.aero = (g, k, v) => {
  const P = PP(g);
  if (k === H) {
    if (v % 7 < 4) { P(INK, [2, 8, 12, 8], [0, 1, 16, 8], [3, 0, 10, 2]); P('#3cc24a', [1, 2, 14, 6], [4, 1, 8, 7]); P('#b6f56e', [2, 3, 3, 2], [7, 1, 3, 2], [11, 3, 3, 1]); P('#1d8a3c', [1, 7, 14, 1], [5, 4, 1, 3], [10, 4, 1, 3]); P('#ffffff', [3, 9, 10, 6]); P('#bfe6f5', [11, 9, 2, 6], [3, 13, 10, 2]); P('#7fd8f7', [4, 10, 1, 3]); }
    else { P(INK, [3, 0, 10, 16], [1, 12, 14, 4]); P('#2aa8e0', [4, 1, 8, 12]); P('#7fe0ff', [4, 1, 3, 12]); P('#e6fbff', [5, 2, 1, 9]); P('#1478b8', [11, 1, 1, 12]); P('#fff', [8, 3, 2, 2], [9, 8, 2, 2], [7, 6, 1, 1], [10, 11, 1, 1]); P('#eef6fb', [2, 13, 12, 2]); P('#a9c8dc', [2, 14, 12, 1]); P('#8dff3a', [7, 13, 2, 1]); }
    return 1;
  }
  if (k !== S) return 0; const t = v % 4;
  if (t === 0) { const c = AFISH[v ? 2 : 0]; P(INK, [0, 2, 16, 14]); P('#e8f4fa', [1, 3, 14, 2]); P('#48c6f2', [1, 5, 14, 7]); P('#c4f4ff', [1, 5, 14, 1], [2, 6, 1, 5]); P('#1b8fd0', [1, 11, 14, 1]); P('#ffe6a0', [1, 12, 14, 2]); P('#6f98b8', [1, 14, 14, 1]); P(c, [5, 7, 4, 3], [4, 7, 1, 1], [4, 9, 1, 1]); P(INK, [8, 8, 1, 1]); P('#3cc24a', [12, 8, 1, 4], [10, 10, 1, 2]); P('#fff', [10, 6, 1, 1], [11, 8, 1, 1]); }
  if (t === 1) { const [m, l, d] = v > 3 ? ['#ff9a2b', '#ffd98a', '#d1600f'] : ['#6fd62c', '#c9ff7a', '#3a9a1a']; P(INK, [1, 4, 14, 12], [3, 2, 10, 14], [0, 7, 16, 7]); P(m, [1, 7, 14, 6], [3, 4, 10, 11], [2, 5, 12, 9], [4, 3, 8, 2]); P(l, [4, 4, 7, 2], [3, 6, 3, 2]); P('#fff', [5, 4, 4, 1], [3, 7, 1, 1]); P(d, [2, 12, 12, 2], [4, 14, 8, 1], [13, 8, 1, 4]); }
  if (t === 2) { P(INK, [0, 1, 16, 11], [5, 11, 6, 3], [3, 13, 10, 3]); P('#f4fbff', [1, 2, 14, 9]); P('#4db8ff', [2, 3, 12, 4]); P('#bfe8ff', [2, 3, 12, 1]); P('#fff', [9, 4, 3, 1], [8, 5, 5, 1], [1, 2, 1, 1]); P('#6fd62c', [2, 7, 12, 3], [4, 6, 4, 1]); P('#3a9a1a', [2, 9, 12, 1], [9, 7, 3, 1]); P('#d5e6f0', [6, 12, 4, 2], [4, 14, 8, 1]); }
  if (t === 3) { P(INK, [2, 1, 12, 12], [1, 3, 14, 8], [4, 12, 8, 4]); P('#dff6ff', [3, 2, 10, 10], [2, 4, 12, 6]); P('#8fd0ea', [12, 5, 2, 5], [4, 11, 8, 1]); P('#2fabec', [4, 6, 8, 4], [5, 5, 6, 6]); P('#8fe3ff', [5, 6, 5, 1]); P('#fff', [4, 3, 4, 1], [3, 4, 1, 3]); P('#9fb8cc', [5, 14, 6, 1], [7, 12, 2, 2]); }
  return 1;
};
const PUDA = () => memo('puda', 16, 16, g => { const P = PP(g); P('#7fdcf8', [2, 3, 12, 10], [1, 5, 14, 6], [4, 2, 8, 12]); P('#c4f4ff', [3, 4, 7, 2], [2, 6, 2, 3]); P('#fff', [4, 4, 4, 1], [10, 9, 2, 1], [6, 11, 1, 1]); P('#3fb4e4', [4, 13, 8, 1], [12, 10, 2, 2], [13, 7, 1, 3]); });
const BUBA = r => memo('bub' + r, r * 2 + 2, r * 2 + 2, g => { const c = r + .5; for (let y = 0; y < r * 2 + 2; y++) for (let x = 0; x < r * 2 + 2; x++) { const d = Math.hypot(x - c, y - c); if (d < r + .3) px(g, d > r - .8 ? 'rgba(255,255,255,.85)' : y > c + r * .3 ? 'rgba(150,255,190,.3)' : 'rgba(170,235,255,.28)', x, y); } px(g, '#fff', Math.max(1, r - (r >> 1)), Math.max(1, r - (r >> 1)), Math.max(1, r >> 1), Math.max(1, r >> 2)); });
const DOLFA = f => memo('dolf' + f, 78, 30, g => { // leaps over the flat and drops presents
  const mid = x => 15 - Math.sin(x / 66 * Math.PI) * 5 + (f ? Math.sin(x / 11) * .8 : 0), th = x => x < 46 ? 1.6 + 7.4 * Math.sin(Math.min(1, x / 40) * Math.PI / 2) : x < 60 ? 9 - (x - 46) * .28 : Math.max(1.6, 5 - (x - 60) * .42);
  for (let x = 4; x < 71; x++) { const c = mid(x), h = th(x), a = Math.round(c - h), b = Math.round(c + h); px(g, '#2b7fd0', x, a, 1, b - a + 1); px(g, '#5cb0f2', x, a + 2, 1, Math.max(1, b - a - 3)); if (x > 14) px(g, '#f0fbff', x, Math.round(c + h * .35), 1, Math.max(1, b - Math.round(c + h * .35) + 1)); if (x > 12 && x < 54) px(g, '#a9dcff', x, a + 2, 1, 1); }
  const P = PP(g), u = f ? 3 : 0; P('#2b7fd0', [0, 9 + u, 5, 3], [2, 11 + u, 5, 3], [0, 17 - u, 5, 3], [2, 15 - u, 5, 3]); P('#1f66b4', [30, 0, 4, 3], [32, 2, 6, 3], [31, 1, 4, 3]); P('#2b7fd0', [40, 21, 4, 4], [38, 23, 4, 4], [36, 25, 4, 3]); P(INK, [57, 10, 2, 3], [62, 14, 7, 1], [60, 13, 2, 1]); P('#fff', [57, 10, 1, 1]); outline(g, 78, 30);
});
const AWIN = (w, h, n) => memo('awin' + w + '_' + h + '_' + n, w, h, g => { // a window: gradient sky, clouds, very green hills
  px(g, INK, 0, 0, w, h); px(g, '#f7fcff', 1, 1, w - 2, h - 2); px(g, '#c4dfec', 1, h - 3, w - 2, 2); bands(g, ['#2f9cf0', '#4db4fa', '#74c9ff', '#a2ddff', '#d0f1ff'], 3, 3, w - 6, h - 7); g.save(); g.beginPath(); g.rect(3, 3, w - 6, h - 7); g.clip();
  px(g, '#fffbe0', 6, 6, 4, 4); for (let i = 0; i < 2 + h / 40; i++) { const x = (hash(n + i, 3) % w) - 4, y = 8 + i * 13; px(g, '#fff', x, y, 12, 3); px(g, '#fff', x + 3, y - 2, 6, 2); px(g, '#e2f5ff', x + 1, y + 3, 10, 1); }
  for (let x = 0; x < w; x++) { const a = h - 12 + rd(Math.sin((x + n * 9) / w * 5) * 4), b = h - 8 + rd(Math.sin((x + n * 5) / w * 7 + 2) * 2); px(g, '#8fe04a', x, a, 1, h); px(g, '#c9ff7a', x, a, 1, 1); px(g, '#4fb52e', x, b, 1, h); }
  g.globalAlpha = .3; for (let i = 0; i < w + h; i++) if (i % 22 < 5) for (let y = 0; y < h; y++) px(g, '#fff', i - y, y, 1, 1); g.restore(); px(g, '#f7fcff', (w >> 1) - 1, 3, 2, h - 6);
});
const ATUBE = h => memo('atub' + h, 34, h, g => { // floor to ceiling aquarium
  px(g, INK, 0, 0, 34, h); px(g, '#f4fbff', 1, 1, 32, 7); px(g, '#b9d8e8', 1, 6, 32, 2); px(g, '#8dff3a', 14, 3, 6, 1); bands(g, ['#a9f0ff', '#74dcfb', '#48c2f2', '#2aa3e2', '#1b86cc'], 2, 8, 30, h - 20); px(g, 'rgba(255,255,255,.55)', 5, 9, 3, h - 22); px(g, 'rgba(255,255,255,.3)', 10, 9, 1, h - 22);
  px(g, '#ffe6a0', 2, h - 15, 30, 4); px(g, '#f4fbff', 1, h - 11, 32, 10); px(g, '#b9d8e8', 1, h - 4, 32, 3); for (let i = 0; i < 4; i++) for (let y = 0; y < 10 + i * 5 % 13; y++) px(g, y % 3 ? '#3cc24a' : '#8fe04a', 6 + i * 7 + (y >> 2 & 1), h - 16 - y, 2, 1);
  for (let i = 0; i < h / 20 - 1; i++) { const x = 8 + hash(i, h) % 14, y = 14 + i * 17, c = AFISH[i % 4], d = i & 1; px(g, c, x, y, 7, 4); px(g, c, d ? x + 7 : x - 2, y - 1, 2, 2); px(g, c, d ? x + 7 : x - 2, y + 3, 2, 2); px(g, '#fff', x + 2, y, 1, 4); px(g, INK, d ? x + 1 : x + 5, y + 1); px(g, '#fff', 25, y + 5, 2, 2); px(g, '#fff', 23, y + 11, 1, 1); }
});
const APALM = n => memo('apal' + n, 38, 52, g => { const P = PP(g); for (const [a, b] of [[-1, 0], [1, 0], [-.7, -1], [.7, -1], [0, -1.3]]) for (let i = 0; i < 17; i++) { const x = rd(18 + a * i), y = rd(22 + b * i * .8 + i * i * .035); px(g, i % 4 < 2 ? '#4cc24a' : '#8fe04a', x, y, 3, 3); px(g, '#1d8a3c', x, y + 3, 2, 2); } P('#8a5a3c', [18, 22, 3, 14]); P('#ffffff', [9, 34, 20, 15]); P('#d3eefa', [24, 34, 5, 15], [9, 45, 20, 4]); P('#8fe3ff', [11, 36, 2, 8]); P('#6fd62c', [9, 39, 20, 2]); outline(g, 38, 52); });
const ADESK = n => memo('ades' + n, 38, 52, g => { const P = PP(g); P('#f4fbff', [2, 4, 30, 21]); bands(g, ['#2f9cf0', '#6cc6ff', '#c4eeff'], 4, 6, 26, 11); P('#7fdc3a', [4, 16, 26, 6], [8, 14, 9, 2]); P('#4fb52e', [4, 20, 26, 2]); P('#fff', [19, 8, 7, 2], [21, 7, 3, 1]); P('#c4dfec', [14, 25, 6, 4], [10, 28, 14, 2]); P('#8dff3a', [27, 23, 2, 1]); P('#dff6ff', [1, 30, 36, 6]); P('#8fd0ea', [1, 34, 36, 2]); P('#ffffff', [3, 36, 6, 13], [29, 36, 6, 13]); P('#b9d8e8', [7, 36, 2, 13], [33, 36, 2, 13]); P(['#ff9a2b', '#6fd62c', '#ff5a7a'][n % 3], [13, 38, 12, 11]); P('rgba(255,255,255,.6)', [14, 39, 7, 2]); outline(g, 38, 52); });
const ASOFA = n => memo('asof' + n, 52, 32, g => { const P = PP(g), [m, l, d] = [['#6fd62c', '#c9ff7a', '#3a9a1a'], ['#2fabec', '#a9e8ff', '#1b74b8'], ['#ff9a2b', '#ffd98a', '#d1600f']][n % 3]; P('#f7fcff', [2, 3, 48, 24], [4, 1, 44, 28]); P('#c4dfec', [2, 24, 48, 4]); P(m, [6, 5, 19, 10], [27, 5, 19, 10]); P(l, [7, 6, 14, 2], [28, 6, 14, 2]); P(d, [6, 14, 19, 1], [27, 14, 19, 1]); P(m, [6, 17, 40, 7]); P(l, [7, 17, 36, 2]); P(d, [6, 23, 40, 1]); P('#fff', [8, 6, 6, 1], [29, 6, 6, 1]); P('#9fb8cc', [6, 28, 3, 3], [43, 28, 3, 3]); outline(g, 52, 32); });
function bakeAero(g, W, HH, ox, oy, pw, ph) { // everything around the arena: the flat itself
  const h = ph - 106, side = (x, i) => { px(g, 'rgba(30,110,160,.2)', x - 5, oy + 22 + (i & 1) * 12, 6, h); g.drawImage(i & 1 ? AWIN(34, h, i) : ATUBE(h), x, oy + 16 + (i & 1) * 12); const y = oy + ph - 66; px(g, 'rgba(30,110,160,.2)', x - 4, y + 44, 40, 10); g.drawImage(i & 1 ? ADESK(i) : APALM(0), x - 2, y); };
  for (let i = 0; ox - 48 - i * 52 > -40; i++) side(ox - 48 - i * 52, i); for (let i = 0; ox + pw + 14 + i * 52 < W; i++) side(ox + pw + 14 + i * 52, i);
  if (oy + ph + 4 < HH) for (let x = ox % 60 - 60, i = 0; x < W; x += 60, i++) for (let y = oy + ph + 30, j = 0; y < HH; y += 62, j++) if ((i + j) % 3 === 2) g.drawImage(APALM(0), x + 6, y - 14); else { px(g, 'rgba(30,110,160,.2)', x - 3, y + 24, 52, 10); g.drawImage(ASOFA(i + j), x, y); }
  if (oy > 50) for (let x = ox % 60 - 60, i = 0; x < W; x += 60, i++) for (let y = oy - 66; y > -50; y -= 60) g.drawImage(AWIN(56, 46, i % 7), x, y);
}
function wallAero(g, ox, oy) { // glass panel above, little lamps and plants on the sides
  bands(g, ['#ffffff', '#c9f5ff', '#8fe3ff', '#4cc3f7', '#2fabec', '#1f95dd'], ox, oy, GW * TS, 13); px(g, '#8dff3a', ox, oy + 12, GW * TS, 1); px(g, '#ffffff', ox, oy + 13, GW * TS, 1);
  for (let i = 0; i < GW * 2; i++) { const r = 1 + hash(i, 5) % 3; px(g, 'rgba(255,255,255,.6)', ox + 3 + i * 8, oy + 3 + hash(i, 9) % 6, r, r); }
  for (let y = 1; y < GH; y++) for (const x of [0, GW - 1]) { const X = ox + x * 16, Y = oy + y * 16; if ((y + x) & 1) { px(g, INK, X + 3, Y + 1, 10, 13); bands(g, ['#c9f5ff', '#55c8f8', '#1f95dd'], X + 4, Y + 2, 8, 11); px(g, '#fff', X + 5, Y + 3, 2, 5); px(g, '#8dff3a', X + 9, Y + 11, 2, 1); } else { px(g, INK, X + 3, Y + 1, 10, 13); px(g, '#4cc24a', X + 4, Y + 2, 8, 6); px(g, '#b6f56e', X + 5, Y + 2, 3, 2); px(g, '#fff', X + 4, Y + 8, 8, 5); px(g, '#c4dfec', X + 4, Y + 11, 8, 2); } }
  for (let x = 1; x < GW - 1; x++) { const X = ox + x * 16, Y = oy + (GH - 1) * 16; px(g, INK, X + 1, Y + 3, 14, 9); bands(g, ['#e9fcff', '#8fe3ff', '#2fabec'], X + 2, Y + 4, 12, 7); px(g, '#fff', X + 3 + x * 5 % 7, Y + 6, 2, 2); px(g, x & 1 ? '#8dff3a' : '#ffffff', X + 11, Y + 8, 2, 1); }
}
Object.assign(Game.prototype, {
  splash(x, y, k = 'ice') { this.emit(k === 'ice' ? 'splash' : 'goo', x, y); for (const [X, Y] of [[x, y], ...[0, 1, 2, 3].map(d => [x + DX[d], y + DY[d]])]) if (this.inside(X, Y) && !this.at(X, Y) && this.belt(X, Y) < 0 && (!this.gdAt(X, Y) || this.gdAt(X, Y).w)) this.addToy(X, Y, k).w = 9; }, // a burst aquarium makes the floor wet for a while
  aeroStep(dt) { let dry = 0; for (const q of this.gd) if (q.w && (q.w -= dt) <= 0) { q.w = -1; dry = 1; } if (dry) this.gd = this.gd.filter(q => !(q.w < 0)); }
});
function bubbles(g, t) { for (let i = 0; i < 22; i++) { const h = hash(i * 7, i + 11), r = [2, 3, 3, 5, 7][h % 5], y = V.h + 20 - (h * 5 + t * (9 + h % 17)) % (V.h + 50), x = ((h * 13 + Math.sin(t * .9 + i) * 10) % V.w + V.w) % V.w; if (y > 24) g.drawImage(BUBA(r), x | 0, y | 0); } }
THEX.aero = g => { g.drawImage(tile('aero', S, 0), 0, 23); g.drawImage(tile('aero', S, 3), 16, 23); g.drawImage(tile('aero', S, 2), 48, 23); g.drawImage(BUBA(5), 32, 12); g.drawImage(BUBA(3), 38, 2); };
