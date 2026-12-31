// Three more Frutiger Aero places: windy hills, an ocean and a water park. BAKE paints what is around the arena, WALL its frame, FLOOR the cells, SKY what moves on top
const BAKE = { aero: bakeAero }, WALL = { aero: wallAero }, FLOOR = {}, SKY = {};
const disc = (g, c, x, y, r) => { for (let i = -r; i <= r; i++) { const w = rd(Math.sqrt(r * r + r * .8 - i * i)) || 0; px(g, c, x - w, y + i, w * 2 + 1, 1); } };
const ball = (g, x, y, r, m, l, d) => { disc(g, d, x, y, r); disc(g, m, x - (r > 4 ? 1 : 0), y - 1, r - 1); if (r > 2) { px(g, l, x - (r >> 1) - 1, y - rd(r * .6), Math.max(2, r - 1), Math.max(1, r >> 2)); px(g, '#fff', x - (r >> 1), y - rd(r * .6), Math.max(1, r >> 2), 1); } };
function wallKit(g, ox, oy, top, line, side, low) { // the same frame for all of them: a glossy panel above, small things on three sides
  bands(g, top, ox, oy, GW * TS, 13); px(g, line, ox, oy + 12, GW * TS, 1); px(g, '#ffffff', ox, oy + 13, GW * TS, 1);
  for (let y = 1; y < GH; y++) for (const x of [0, GW - 1]) side(ox + x * 16, oy + y * 16, y + (x ? 1 : 0)); for (let x = 1; x < GW - 1; x++) low(ox + x * 16, oy + (GH - 1) * 16, x);
}
const sidesOf = (ox, pw, W, step, f) => { for (let i = 0; ox - step - i * step > -step; i++) f(ox - step - i * step + 4, i, 0); for (let i = 0; ox + pw + 14 + i * step < W; i++) f(ox + pw + 14 + i * step, i, 1); };
const below = (oy, ph, HH, ox, W, f) => { if (oy + ph + 4 < HH) for (let x = ox % 60 - 60, i = 0; x < W; x += 60, i++) for (let y = oy + ph + 30, j = 0; y < HH; y += 62, j++) f(x, y, i + j); };
// ---------- hills ----------
ARTILE.meadow = (g, k, v) => {
  const P = PP(g);
  if (k === H) {
    if (v % 7 < 5) { P(INK, [6, 11, 4, 5], [3, 0, 10, 13], [1, 2, 14, 9], [0, 4, 16, 5]); P('#8a5a3c', [7, 12, 2, 3]); P('#3cc24a', [3, 1, 10, 11], [1, 4, 14, 5], [2, 3, 12, 7]); P('#1d8a3c', [3, 10, 10, 2], [12, 5, 2, 5]); P('#8fe04a', [3, 2, 7, 4], [2, 4, 3, 3]); P('#e4ffc8', [4, 2, 4, 1], [3, 4, 1, 2]); }
    else { P(INK, [3, 3, 10, 13], [1, 12, 14, 4]); P('#ffffff', [4, 4, 7, 9], [2, 13, 12, 2]); P('#c4dfec', [11, 4, 1, 9], [2, 14, 12, 1]); P(INK, [2, 0, 12, 6]); P('#55c8f8', [3, 1, 10, 4]); P('#c9f5ff', [3, 1, 10, 1]); P('#8dff3a', [6, 8, 3, 2]); }
    return 1;
  }
  if (k !== S) return 0; const t = v % 4;
  if (t === 0) { const c = ['#ff5a7a', '#ffd02e'][v ? 1 : 0]; P(INK, [2, 8, 12, 8], [3, 0, 10, 9]); P('#ffffff', [3, 9, 10, 6]); P('#c4dfec', [11, 9, 2, 6], [3, 13, 10, 2]); P('#6fd62c', [3, 9, 10, 1], [7, 6, 2, 3]); P('#fff', [6, 1, 4, 6], [4, 2, 8, 4]); P(c, [6, 3, 4, 2], [7, 2, 2, 4]); }
  if (t === 1) { P(INK, [0, 3, 16, 10], [6, 12, 4, 4]); P('#1b74b8', [1, 4, 14, 8]); P('#55c8f8', [1, 4, 14, 1], [2, 5, 3, 2], [7, 5, 3, 2], [12, 5, 2, 2]); P('#c9f5ff', [5, 4, 1, 8], [10, 4, 1, 8], [1, 8, 14, 1]); P('#fff', [2, 5, 1, 1], [7, 5, 1, 1]); P('#9fb8cc', [7, 13, 2, 2]); }
  if (t === 2) { P(INK, [2, 1, 12, 13], [1, 3, 14, 9], [1, 12, 14, 4]); P('#d8f8ff', [3, 2, 10, 10], [2, 4, 12, 8]); P('#8a5a3c', [2, 11, 12, 1]); P('#4fb52e', [7, 6, 2, 5]); P('#7be03a', [4, 5, 4, 2], [8, 4, 4, 2]); P('#fff', [4, 3, 4, 1], [3, 4, 1, 4]); P('#2fabec', [2, 13, 12, 2]); P('#a9e8ff', [2, 13, 12, 1]); }
  if (t === 3) { const [m, l, d] = v > 3 ? ['#2fabec', '#a9e8ff', '#1b74b8'] : ['#ff9a2b', '#ffd98a', '#d1600f']; ball(g, 7, 7, 7, INK, INK, INK); ball(g, 7, 7, 6, m, l, d); P('#fff', [7, 1, 2, 12]); P(l, [3, 3, 3, 2]); P(INK, [4, 14, 8, 2]); }
  return 1;
};
const TURBY = [[.5, 88], [.72, 70]];
const turbAt = (i, r) => TURBY[(i + r) % 2];
BAKE.meadow = (g, W, HH, ox, oy, pw, ph) => {
  const hz0 = Math.max(24, oy + 14); bands(g, ['#2f9cf0', '#4db4fa', '#74c9ff', '#a2ddff', '#d0f1ff'], 0, 0, W, hz0 + 16);
  for (let i = 0; i < W / 40; i++) { const x = hash(i, 4) % W, y = 4 + hash(i, 8) % Math.max(8, hz0 - 14); px(g, '#fff', x, y, 26, 5); px(g, '#fff', x + 5, y - 3, 13, 3); px(g, '#e2f5ff', x + 2, y + 5, 21, 1); }
  for (let j = 0; hz0 + j * 30 < HH + 20; j++) for (let x = 0; x < W; x++) { const a = hz0 + j * 30 + rd(Math.sin(x / 37 + j * 2.1) * 6 + Math.sin(x / 15 + j) * 2); px(g, ['#8fe04a', '#7fd63c', '#9be858', '#86dc42'][j % 4], x, a, 1, HH); px(g, '#d3ff8e', x, a, 1, 2); px(g, '#66bd2c', x, a + 26, 1, 2); }
  for (let i = 0; i < W * HH / 260; i++) { const x = hash(i, 21) * 7 % W, y = hz0 + 12 + hash(i, 33) * 5 % Math.max(10, HH - hz0); if (i % 4) px(g, i % 3 ? '#5fb82a' : '#c9ff7a', x, y, 1, 3); else { px(g, '#fff', x - 1, y, 3, 1); px(g, '#fff', x, y - 1, 1, 3); px(g, '#ffd02e', x, y); } }
  sidesOf(ox, pw, W, 58, (x, i, r) => { const [q, h] = turbAt(i, r), T = x; if (!r) x -= 28; const y = oy + rd(ph * q) + 24; px(g, 'rgba(30,90,20,.25)', x + 6, y - 1, 22, 4); px(g, INK, x + 13, y - h - 1, 6, h + 2); px(g, '#fff', x + 14, y - h, 3, h); px(g, '#c4dfec', x + 17, y - h, 1, h); x = T; const Y = Math.min(HH - 30, y + 34); px(g, 'rgba(30,90,20,.25)', x, Y + 22, 30, 5); px(g, '#8a5a3c', x + 14, Y + 14, 4, 10); disc(g, INK, x + 16, Y + 4, 14); ball(g, x + 16, Y + 4, 13, '#4cc24a', '#b6f56e', '#1d8a3c'); });
  below(oy, ph, HH, ox, W, (x, y, n) => { if (n % 3 === 1) { px(g, INK, x, y, 46, 22); px(g, INK, x + 4, y - 2, 38, 26); bands(g, ['#8fe3ff', '#55c8f8', '#2fabec'], x + 1, y + 1, 44, 20); px(g, '#fff', x + 6, y + 4, 12, 1); px(g, '#fff', x + 24, y + 11, 9, 1); } else { px(g, 'rgba(30,90,20,.25)', x + 4, y + 26, 34, 5); px(g, '#8a5a3c', x + 20, y + 16, 4, 12); disc(g, INK, x + 22, y + 6, 15); ball(g, x + 22, y + 6, 14, n % 2 ? '#4cc24a' : '#7be03a', '#d8ff8a', '#1d8a3c'); } });
};
WALL.meadow = (g, ox, oy) => { wallKit(g, ox, oy, ['#2f9cf0', '#4db4fa', '#74c9ff', '#a2ddff', '#d0f1ff', '#8fe04a'], '#4fb52e',
  (X, Y, i) => { px(g, INK, X + 2, Y + 1, 12, 13); if (i & 1) { bands(g, ['#8fe04a', '#4cc24a', '#2f9e34'], X + 3, Y + 2, 10, 11); px(g, '#e4ffc8', X + 4, Y + 3, 4, 1); px(g, '#fff', X + 9, Y + 7, 2, 2); } else { px(g, '#fff', X + 3, Y + 2, 10, 11); px(g, ['#ff5a7a', '#ffd02e', '#b45cff'][i % 3], X + 5, Y + 4, 6, 5); px(g, '#fff', X + 7, Y + 6, 2, 2); px(g, '#6fd62c', X + 3, Y + 10, 10, 3); } },
  (X, Y, i) => { px(g, INK, X + 1, Y + 3, 14, 9); bands(g, ['#b6f56e', '#4cc24a', '#2f9e34'], X + 2, Y + 4, 12, 7); px(g, ['#fff', '#ffd02e', '#ff8ab0'][i % 3], X + 4 + i * 5 % 7, Y + 6, 2, 2); });
  for (let i = 0; i < GW; i += 2) { px(g, '#fff', ox + i * 16 + 3, oy + 4 + (i & 2), 10, 2); px(g, '#fff', ox + i * 16 + 5, oy + 3 + (i & 2), 5, 1); } };
FLOOR.meadow = (g, X, Y, x, y) => { for (let i = 0; i < 5; i++) { const q = hash(x * 11 + i, y * 5 + i * 7); px(g, i & 1 ? '#e4ffc8' : '#7ccb48', X + 1 + q % 13, Y + 2 + (q >> 4) % 11, 1, 2); } if (hash(x, y + 50) % 7 === 0) { px(g, '#fff', X + 5, Y + 7, 3, 1); px(g, '#fff', X + 6, Y + 6, 1, 3); px(g, '#ffd02e', X + 6, Y + 7); } };
SKY.meadow = (g, t) => { // windmill blades turn faster while the wind blows
  const fast = App.G && App.G.evk === 'wind'; V.mill = (V.mill || 0) + (fast ? .22 : .035); const pw = GW * 16, ph = GH * 16; if (V.ox > 26) sidesOf(V.ox, pw, V.w, 58, (x, i, r) => { const [q, h] = turbAt(i, r), X = x + (r ? 15 : -13), Y = V.oy + rd(ph * q) + 24 - h; for (let j = 0; j < 3; j++) { const a = V.mill + i + j * 2.0944, c = Math.cos(a), s = Math.sin(a); for (let l = 2; l < 25; l++) { px(g, '#9fc4d8', X + rd(c * l) + 1, Y + rd(s * l) + 1, 2, 2); px(g, '#fff', X + rd(c * l), Y + rd(s * l), 2, 2); } } px(g, INK, X - 2, Y - 2, 5, 5); px(g, '#8dff3a', X - 1, Y - 1, 3, 3); });
  for (let i = 0; i < 9; i++) { const h = hash(i * 7, i + 2), x = (h * 13 + t * (fast ? 90 : 14 + h % 9)) % (V.w + 20) - 10 | 0, y = 30 + (h * 5 + Math.sin(t * 2 + i) * 12) % (V.h - 40) | 0, u = (t * 8 + i | 0) & 1; const c = ['#ff8ab0', '#ffd02e', '#5cc8ff'][i % 3]; px(g, c, x - (u ? 3 : 2), y - 1, u ? 3 : 2, 3); px(g, c, x + 1, y - 1, u ? 3 : 2, 3); px(g, INK, x, y - 1, 1, 4); }
};
THEX.meadow = g => { g.drawImage(tile('meadow', S, 0), 0, 23); g.drawImage(tile('meadow', S, 1), 48, 23); g.drawImage(tile('meadow', S, 3), 24, 14); };
// ---------- ocean ----------
const MEDA = f => memo('meda' + f, 18, 20, g => { const P = PP(g); P('#ff8ae0', [4, 2, 10, 8], [3, 4, 12, 6], [6, 1, 6, 1]); P('#ffd0f5', [5, 3, 5, 2], [4, 5, 2, 2]); P('#c94bb0', [3, 9, 12, 1], [13, 5, 2, 4]); P('#ffa8ea', ...(f ? [[4, 10, 2, 6], [8, 10, 2, 8], [12, 10, 2, 5], [5, 15, 2, 2]] : [[4, 10, 2, 4], [8, 10, 2, 6], [12, 10, 2, 7], [11, 16, 2, 2]])); P(INK, [6, 6, 2, 2], [11, 6, 2, 2]); P('#fff', [5, 2, 3, 1]); outline(g, 18, 20); });
ARTILE.ocean = (g, k, v) => {
  const P = PP(g);
  if (k === H) { const [m, l, d] = [['#ff6f91', '#ffc0cf', '#c73a62'], ['#ff9a2b', '#ffd98a', '#c9600f'], ['#b45cff', '#deb0ff', '#7430b8']][v % 3];
    if (v % 7 < 5) { P(INK, [6, 5, 4, 11], [1, 2, 5, 9], [10, 0, 5, 10], [4, 8, 8, 5], [1, 13, 14, 3], [5, 1, 5, 6]); P(m, [7, 6, 2, 8], [2, 3, 3, 6], [11, 1, 3, 7], [5, 9, 6, 3], [6, 2, 3, 5]); P(l, [2, 3, 1, 4], [11, 1, 1, 5], [6, 2, 1, 4], [3, 3, 1, 1]); P(d, [5, 11, 6, 1], [8, 7, 1, 6]); P('#ffe6a0', [2, 14, 12, 1]); P('#fff', [4, 5, 1, 1], [13, 3, 1, 1]); }
    else { P(INK, [2, 0, 12, 16], [0, 11, 16, 5]); bands(g, ['#d6fbff', '#8fe3ff', '#2fabec', '#1b74b8'], 3, 1, 10, 11); P('#fff', [4, 2, 2, 8]); P('#f4fbff', [1, 12, 14, 3]); P('#a9c8dc', [1, 14, 14, 1]); P('#8dff3a', [7, 13, 2, 1]); } return 1; }
  if (k !== S) return 0; const t = v % 4;
  if (t === 0) { P(INK, [0, 3, 16, 13], [2, 1, 12, 4]); P('#a8622a', [1, 4, 14, 11], [3, 2, 10, 4]); P('#d99a5a', [3, 2, 10, 1], [1, 4, 14, 1]); P('#ffd02e', [3, 2, 2, 13], [11, 2, 2, 13], [6, 7, 4, 4]); P(INK, [1, 8, 5, 1], [10, 8, 5, 1], [7, 8, 2, 2]); P('#fff6a3', [3, 3, 1, 3], [6, 7, 2, 1]); }
  if (t === 1) { P(INK, [1, 1, 14, 6], [0, 8, 16, 7], [3, 0, 10, 2], [2, 6, 12, 4]); P('#ff9ecb', [2, 2, 12, 5], [4, 1, 8, 1]); P('#ffd6ea', [4, 1, 2, 5], [8, 1, 2, 5]); P('#c94b8a', [2, 6, 12, 1]); P('#ffd6ea', [1, 10, 14, 2]); P('#ff9ecb', [1, 12, 14, 2]); P('#fff', [6, 7, 4, 4], [7, 6, 2, 1]); P('#cfe6ff', [8, 9, 2, 2]); }
  if (t === 2) { P(INK, [0, 7, 16, 9], [2, 5, 12, 4]); P('#7f9fc4', [1, 8, 14, 7], [3, 6, 10, 3]); P('#b9d0ea', [3, 6, 8, 1], [1, 8, 4, 2]); P('#56749c', [1, 13, 14, 2]); P(INK, [6, 0, 4, 11], [2, 3, 12, 5], [3, 7, 10, 5]); P('#ff8a2b', [7, 1, 2, 9], [3, 4, 10, 3], [4, 7, 3, 4], [9, 7, 3, 4]); P('#ffc488', [7, 2, 1, 4], [4, 4, 3, 1]); }
  if (t === 3) { P(INK, [0, 1, 16, 15]); P('#ffc52e', [1, 2, 14, 13]); P('#fff09a', [1, 2, 14, 1], [1, 2, 1, 13]); P('#c98a10', [1, 14, 14, 1], [14, 3, 1, 12]); disc(g, INK, 7, 8, 5); disc(g, '#2fabec', 7, 8, 4); P('#a9e8ff', [5, 5, 4, 2]); P('#fff', [5, 5, 2, 1]); P('#1b74b8', [5, 11, 6, 1]); P('#8a5a0c', [2, 3, 1, 1], [13, 3, 1, 1], [2, 13, 1, 1], [13, 13, 1, 1]); }
  return 1;
};
const FISHA = (c, d) => memo('fsh' + c + d, 24, 16, g => { const q = AFISH[c], P = PP(g); P(q, [6, 3, 12, 9], [4, 5, 16, 5], [8, 1, 6, 2]); P(q, [0, 3, 4, 3], [0, 9, 4, 3], [2, 5, 3, 5]); P('#fff', [11, 3, 2, 9], [7, 4, 1, 7]); P(INK, [16, 5, 2, 3]); P('#fff', [16, 5, 1, 1], [9, 2, 4, 1]); outline(g, 24, 16); if (d) { const [c2, g2] = cv(24, 16); g2.translate(24, 0); g2.scale(-1, 1); g2.drawImage(g.canvas, 0, 0); g.clearRect(0, 0, 24, 16); g.drawImage(c2, 0, 0); } });
BAKE.ocean = (g, W, HH, ox, oy, pw, ph) => {
  bands(g, ['#7fe3ff', '#55cdf5', '#36b3ea', '#259cdc', '#1b86cc', '#1672b8', '#125fa3', '#0e4f8f'], 0, 0, W, HH); g.globalAlpha = .13; for (let i = 0; i < W / 46; i++) for (let y = 0; y < HH; y += 2) px(g, '#fff', i * 46 + (y >> 2) + hash(i, 2) % 20, y, 10 + (y >> 4), 2); g.globalAlpha = 1;
  const reef = (x, y, n) => { const [m, l, d] = [['#ff6f91', '#ffc0cf', '#c73a62'], ['#ff9a2b', '#ffd98a', '#c9600f'], ['#b45cff', '#deb0ff', '#7430b8'], ['#3cc24a', '#b6f56e', '#1d8a3c']][n % 4]; if (n % 4 === 3) { for (let i = 0; i < 5; i++) for (let q = 0; q < 34 + i * 7 % 15; q++) { px(g, q % 4 < 2 ? m : l, x + 5 + i * 6 + rd(Math.sin(q / 5 + i) * 2), y - q, 3, 1); } return; } for (const [a, b, h] of [[0, 6, 26], [9, 7, 40], [19, 6, 32], [28, 5, 20]]) { px(g, INK, x + a - 1, y - h - 1, b + 2, h + 1); px(g, m, x + a, y - h, b, h); px(g, l, x + a, y - h, 2, h - 4); px(g, d, x + a + b - 1, y - h + 2, 1, h - 2); for (let q = 4; q < h; q += 7) px(g, '#fff', x + a + 3, y - h + q, 1, 1); } };
  const sand = Math.min(HH - 14, oy + ph - 8); for (let x = 0; x < W; x++) { const a = sand + rd(Math.sin(x / 23) * 3 + Math.sin(x / 9)); px(g, '#ffe6a0', x, a, 1, HH); px(g, '#fff6d0', x, a, 1, 1); } for (let i = 0; i < W / 3; i++) px(g, '#e0bf72', hash(i, 5) * 3 % W, sand + 8 + hash(i, 9) % Math.max(8, HH - sand), 2, 1);
  sidesOf(ox, pw, W, 52, (x, i, r) => { reef(x, sand + 4, i * 2 + r); if (i % 2 === 0) { const y = oy + 40 + r * 24; disc(g, INK, x + 16, y + 15, 15); disc(g, '#ffc52e', x + 16, y + 15, 14); disc(g, '#2fabec', x + 16, y + 15, 9); px(g, '#a9e8ff', x + 10, y + 9, 8, 3); px(g, '#fff', x + 10, y + 9, 4, 1); } });
  below(oy, ph, HH, ox, W, (x, y, n) => reef(x, y + 34, n));
};
WALL.ocean = (g, ox, oy) => { wallKit(g, ox, oy, ['#d6fbff', '#8fe3ff', '#55c8f8', '#2fabec', '#1f95dd', '#1672b8'], '#ffc52e',
  (X, Y, i) => { disc(g, INK, X + 7, Y + 7, 7); disc(g, i & 1 ? '#ffc52e' : '#ffffff', X + 7, Y + 7, 6); disc(g, '#1f95dd', X + 7, Y + 7, 4); px(g, '#a9e8ff', X + 5, Y + 4, 4, 2); px(g, '#fff', X + 5, Y + 4, 2, 1); },
  (X, Y, i) => { px(g, INK, X + 1, Y + 3, 14, 9); px(g, '#ffe6a0', X + 2, Y + 4, 12, 7); px(g, '#e0bf72', X + 2, Y + 9, 12, 2); px(g, ['#ff6f91', '#ff9a2b', '#b45cff', '#fff'][i % 4], X + 4 + i * 5 % 6, Y + 5, 3, 3); });
  for (let i = 0; i < GW * 2; i++) { const r = 1 + hash(i, 5) % 3; px(g, 'rgba(255,255,255,.6)', ox + 3 + i * 8, oy + 3 + hash(i, 9) % 6, r, r); } };
FLOOR.ocean = (g, X, Y, x, y) => { const h = hash(x * 3, y * 7); px(g, 'rgba(255,255,255,.4)', X + 2 + h % 8, Y + 4, 4, 1); px(g, 'rgba(255,255,255,.4)', X + 4 + h % 7, Y + 10, 5, 1); if (h % 11 === 0) { px(g, '#ffe6a0', X + 5, Y + 6, 5, 4); px(g, '#e0bf72', X + 6, Y + 9, 4, 1); } };
SKY.ocean = (g, t) => { bubbles(g, t * 1.6); for (let i = 0; i < 6; i++) { const h = hash(i * 5, i + 7), d = i & 1, w = V.w + 60, x = (h * 17 + t * (14 + h % 13)) % w - 30, X = d ? V.w - x - 24 : x, y = 40 + (h * 9) % Math.max(20, V.h - 90) + rd(Math.sin(t * 1.4 + i) * 5); if (X + 24 < V.ox || X > V.ox + GW * 16 || y > V.oy + GH * 16) g.drawImage(FISHA(i % 4, d), X | 0, y | 0); } };
THEX.ocean = g => { g.drawImage(tile('ocean', S, 0), 0, 23); g.drawImage(tile('ocean', S, 1), 48, 23); g.drawImage(MEDA(0), 28, 10); };
// ---------- water park ----------
const BEACHB = (ar, f) => memo('bch' + ar + f, 18, 18, g => { const c = ar === 'candy' ? ['#ff5a9a', '#ffd02e', '#7be0c0'] : ['#ff4d6d', '#ffd02e', '#2fabec']; disc(g, '#fff', 8, 8, 7); for (let y = 1; y < 16; y++) for (let x = 1; x < 16; x++) if (Math.hypot(x - 8, y - 8) < 7.3) { const a = (Math.atan2(y - 8, x - 8) + (f ? .52 : 0) + 6.3) / 1.0472 | 0; if (a % 2) px(g, c[(a >> 1) % 3], x, y); } px(g, '#fff', 7, 7, 3, 3); px(g, 'rgba(255,255,255,.8)', 4, 3, 4, 2); px(g, 'rgba(40,30,90,.2)', 5, 13, 7, 2); outline(g, 18, 18); });
ARTILE.pool = (g, k, v) => {
  const P = PP(g);
  if (k === H) { if (v % 7 < 4) { P(INK, [1, 0, 14, 16]); P('#e8faff', [2, 1, 12, 14]); for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) P(['#2fabec', '#8fe3ff', '#ffffff', '#1fd0c0'][(x * 3 + y * 5 + v) % 4], [2 + x * 3, 4 + y * 3, 2, 2]); P('#fff', [2, 1, 12, 2]); P('#9ccfe2', [13, 3, 1, 12], [2, 14, 12, 1]); }
    else { const c = ['#ff4d6d', '#ffd02e', '#3cc24a'][v % 3]; P(INK, [6, 8, 4, 8], [0, 3, 16, 6], [2, 1, 12, 3], [5, 0, 6, 2]); P(c, [1, 4, 14, 4], [3, 2, 10, 3], [6, 1, 4, 1]); P('#fff', [4, 2, 2, 6], [10, 2, 2, 6], [7, 1, 2, 7]); P('#c98246', [7, 9, 2, 6]); } return 1; }
  if (k !== S) return 0; const t = v % 4;
  if (t === 0) { const c = v ? '#ff4d6d' : '#ff9a2b'; for (const y of [9, 4]) { P(INK, [0, y, 16, 7], [2, y - 1, 12, 8]); P('#fff', [1, y + 1, 14, 4], [3, y, 10, 6]); P(c, [1, y + 1, 3, 4], [6, y, 4, 6], [12, y + 1, 3, 4]); } P(INK, [5, 5, 6, 3]); P('#2fabec', [6, 6, 4, 1]); P('rgba(255,255,255,.8)', [3, 4, 3, 1]); }
  if (t === 1) { P(INK, [0, 3, 16, 13], [4, 0, 8, 4]); P('#ffffff', [1, 4, 14, 4], [5, 1, 6, 1]); P('#2fabec', [1, 8, 14, 7]); P('#8fe3ff', [1, 8, 14, 1]); P('#1b74b8', [1, 13, 14, 2]); P('#c4dfec', [1, 7, 14, 1]); P('#fff', [6, 9, 4, 4]); P('#ff4d6d', [7, 9, 2, 4], [6, 10, 4, 2]); }
  if (t === 2) { P(INK, [1, 5, 14, 10], [5, 0, 9, 8], [0, 7, 3, 6]); P('#ffd02e', [2, 8, 12, 6], [6, 1, 7, 8], [1, 8, 2, 3]); P('#fff09a', [7, 1, 3, 2], [3, 8, 5, 1]); P('#d18c0c', [3, 13, 10, 1], [5, 10, 5, 1]); P('#ff8a2b', [12, 4, 3, 2]); P(INK, [10, 3, 2, 2]); P('#fff', [10, 3, 1, 1]); }
  if (t === 3) { for (const [y, c, l] of [[11, '#2fabec', '#a9e8ff'], [7, '#ffd02e', '#fff09a'], [3, '#ff6f91', '#ffc0cf']]) { P(INK, [0, y - 1, 16, 6]); P(c, [1, y, 14, 4]); P(l, [1, y, 14, 1], [1, y, 2, 4]); P('#fff', [11, y, 2, 4]); } }
  return 1;
};
const PARAS = n => memo('paras' + n, 46, 46, g => { const c = ['#ff4d6d', '#2fabec', '#ffd02e', '#3cc24a'][n % 4]; for (let y = 0; y < 46; y++) for (let x = 0; x < 46; x++) { const r = Math.hypot(x - 23, y - 23); if (r < 21 + Math.cos(Math.atan2(y - 23, x - 23) * 8) * .8) { const a = (Math.atan2(y - 23, x - 23) + 6.3) / .7854 | 0; px(g, a & 1 ? c : '#fff', x, y); if (r > 18.5) px(g, 'rgba(30,60,120,.18)', x, y); if (x - y < -14) px(g, 'rgba(30,60,120,.13)', x, y); } } px(g, INK, 21, 21, 4, 4); px(g, '#ffe23d', 22, 22, 2, 2); outline(g, 46, 46); });
const LOUNGE = n => memo('loun' + n, 26, 46, g => { const P = PP(g), c = ['#2fabec', '#ff6f91', '#6fd62c'][n % 3]; P('#fff', [2, 2, 22, 42]); P(c, [4, 4, 18, 38]); P('rgba(255,255,255,.55)', [7, 4, 3, 38], [15, 4, 3, 38]); P('#fff', [4, 15, 18, 1]); P('#ffe6a0', [6, 5, 14, 7]); P('#9fb8cc', [2, 42, 22, 2]); outline(g, 26, 46); });
BAKE.pool = (g, W, HH, ox, oy, pw, ph) => {
  const water = (x, y, w, h) => { px(g, INK, x - 3, y - 3, w + 6, h + 6); px(g, '#fff', x - 2, y - 2, w + 4, h + 4); px(g, '#b5dff0', x - 2, y + h, w + 4, 2); px(g, '#38c4f0', x, y, w, h); px(g, '#1f9fd6', x, y, w, 3); for (let i = 0; i < w * h / 50; i++) { const X = hash(i, x + 7) * 3 % Math.max(1, w - 6), Y = 5 + hash(i, y + 90) * 5 % Math.max(1, h - 6); px(g, i & 1 ? '#a9f0ff' : '#6fdcfa', x + X, y + Y, 5, 1); } };
  sidesOf(ox, pw, W, 56, (x, i, r) => { const y = oy + 18 + ((i + r) & 1) * 12, h = rd(ph * .5); water(x, y, 36, h); disc(g, INK, x + 16, y + h - 20, 10); disc(g, ['#ff4d6d', '#ffd02e'][i & 1], x + 16, y + h - 20, 9); disc(g, INK, x + 16, y + h - 20, 5); disc(g, '#38c4f0', x + 16, y + h - 20, 4); px(g, '#fff', x + 10, y + h - 27, 4, 2); px(g, 'rgba(150,100,40,.25)', x + 2, oy + ph - 56, 42, 46); if ((i + r) & 1) g.drawImage(APALM(0), x, oy + ph - 62); else { g.drawImage(LOUNGE(i), x + 12, oy + ph - 58); g.drawImage(PARAS(i + r), x - 8, oy + ph - 74); } });
  below(oy, ph, HH, ox, W, (x, y, n) => { if (n % 3 === 0) water(x, y, 44, 26); else if (n % 3 === 1) g.drawImage(PARAS(n), x, y - 12); else g.drawImage(APALM(0), x + 4, y - 16); });
  if (oy > 50) for (let x = ox % 60 - 60, i = 0; x < W; x += 60, i++) for (let y = oy - 60; y > -50; y -= 60) g.drawImage(PARAS(i), x, y);
};
WALL.pool = (g, ox, oy) => { wallKit(g, ox, oy, ['#ffffff', '#d6fbff', '#8fe3ff', '#38c4f0', '#1fb3e6', '#1f9fd6'], '#ffd02e',
  (X, Y, i) => { px(g, INK, X + 2, Y + 1, 12, 13); for (let y = 0; y < 4; y++) for (let x = 0; x < 3; x++) px(g, ['#2fabec', '#8fe3ff', '#ffffff', '#1fd0c0'][(x + y * 2 + i) % 4], X + 3 + x * 4 - (x ? 1 : 0), Y + 2 + y * 3, 3, 2); },
  (X, Y, i) => { px(g, INK, X + 1, Y + 3, 14, 9); px(g, '#fff', X + 2, Y + 4, 12, 7); px(g, ['#ff4d6d', '#ffd02e', '#2fabec', '#3cc24a'][i % 4], X + 2, Y + 4, 6, 7); px(g, 'rgba(255,255,255,.6)', X + 3, Y + 5, 10, 1); });
  for (let i = 0; i < GW * 4; i++) px(g, '#fff', ox + i * 4, oy + 7 + (i % 4 === 1 || i % 4 === 2 ? 1 : 0), 3, 1); };
SKY.pool = (g, t) => bubbles(g, t);
THEX.pool = g => { px(g, '#38c4f0', 32, 0, 14, 40); px(g, '#a9f0ff', 35, 5, 6, 1); px(g, '#a9f0ff', 38, 32, 5, 1); g.drawImage(tile('pool', S, 0), 0, 23); g.drawImage(tile('pool', S, 2), 48, 23); g.drawImage(BEACHB('pool', 0), 30, 10); };
function streams(G, g, t) { // moving water or chocolate, the arrows show where it carries you
  const [a, l, d, w] = G.ar === 'pool' ? ['#38c4f0', '#a9f0ff', '#1f9fd6', '#ffffff'] : ['#6b3820', '#a9683f', '#4a2616', '#f3d9b8'];
  for (let y = 1; y <= MY; y++) for (let x = 1; x <= MX; x++) { const b = G.belt(x, y); if (b < 0) continue; const X = x * 16, Y = y * 16, h = b & 1, on = (q, e) => G.belt(q, e) >= 0; px(g, a, X, Y, 16, 16); if (!on(x, y - 1)) px(g, d, X, Y, 16, 2); if (!on(x, y + 1)) px(g, d, X, Y + 14, 16, 2); if (!on(x - 1, y)) px(g, d, X, Y, 2, 16); if (!on(x + 1, y)) px(g, d, X + 14, Y, 2, 16);
    const o = (t * 24 | 0) % 16, s = b === 1 || b === 2 ? o : 15 - o; for (const [p, q] of [[4, 0], [10, 7]]) { const e = (s + q) % 16; h ? px(g, l, X + Math.min(e, 11), Y + p, 5, 1) : px(g, l, X + p, Y + Math.min(e, 11), 1, 5); }
    if ((x + y) % 2) { const m = [[7, 5], [8, 7], [7, 8], [5, 7]][b], dx = DX[b], dy = DY[b]; g.globalAlpha = .75; for (let i = 0; i < 3; i++) { const u = m[0] - dx * i * 1, z = m[1] - dy * i * 1; h ? (px(g, w, X + u, Y + 7 - i, 2, 1), px(g, w, X + u, Y + 8 + i, 2, 1)) : (px(g, w, X + 7 - i, Y + z, 1, 2), px(g, w, X + 8 + i, Y + z, 1, 2)); } g.globalAlpha = 1; } }
}
