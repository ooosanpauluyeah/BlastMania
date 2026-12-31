// Extra drawing for version 2: landing zones, falling blocks, shoppers, reactions, transitions
const EMO = [ // 9x9 faces: laugh, anger, love, fear
  ['.yyyyyyy.', 'yyyyyyyyy', 'yykyyykyy', 'ykykykyky', 'yyyyyyyyy', 'ykkkkkkky', 'yywwwwwyy', 'yyyrrryyy', '.yyyyyyy.'],
  ['.rrrrrrr.', 'rkrrrrrkr', 'rrkrrrkrr', 'rrkkrkkrr', 'rrrrrrrrr', 'rrrkkkrrr', 'rrkrrrkrr', 'rrrrrrrrr', '.rrrrrrr.'],
  ['.........', '.rr...rr.', 'rwrr.rrrr', 'rwrrrrrrr', 'rrrrrrrrr', '.rrrrrrr.', '..rrrrr..', '...rrr...', '....r....'],
  ['.ccccccc.', 'ccccccccc', 'cwwcccwwc', 'cwkcccwkc', 'ccccccccc', 'ccckkkccc', 'cckwwwkcc', 'ccckkkccc', '.ccccccc.']];
const emoArt = k => memo('emo' + k, 15, 18, g => {
  px(g, INK, 1, 0, 13, 15); px(g, INK, 0, 1, 15, 13); px(g, '#fff', 1, 1, 13, 13); px(g, INK, 5, 14, 5, 2); px(g, '#fff', 6, 13, 3, 2); px(g, INK, 6, 15, 3, 1); px(g, INK, 7, 16, 1, 1);
  const C = { y: '#ffd02e', k: INK, w: '#ffffff', r: '#ff3d5e', c: '#6fd3ff' }; EMO[k].forEach((r, y) => [...r].forEach((c, x) => C[c] && px(g, C[c], 3 + x, 3 + y)));
});
// moving hazard stripes, one 16x16 tile per phase
const hazard = (f, hot) => memo('hz' + f + hot, 16, 16, g => { for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) px(g, (x + y + f) % 16 < 8 ? (hot ? '#ff2447' : '#ffc21f') : INK, x, y); });
const inSet = c => { const s = new Set(c.map(([x, y]) => x + ',' + y)); return (x, y) => s.has(x + ',' + y); };
function contour(g, c, o, w, col) { // one line around the whole figure, o pixels outside of it
  const has = inSet(c); g.fillStyle = col;
  for (const [x, y] of c) {
    const X = x * 16, Y = y * 16, l = has(x - 1, y), r = has(x + 1, y), u = has(x, y - 1), d = has(x, y + 1), a = l ? 0 : o, b = r ? 0 : o, t = u ? 0 : o, e = d ? 0 : o;
    if (!u) g.fillRect(X - a, Y - o, 16 + a + b, w); if (!d) g.fillRect(X - a, Y + 16 + o - w, 16 + a + b, w);
    if (!l) g.fillRect(X - o, Y - t, w, 16 + t + e); if (!r) g.fillRect(X + 16 + o - w, Y - t, w, 16 + t + e);
    // inner corners
    for (const [i, j] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) if (has(x + i, y) && has(x, y + j) && !has(x + i, y + j) && o) g.fillRect(i < 0 ? X - o : X + 16 + o - w, j < 0 ? Y - o : Y + 16 + o - w, w, w);
  }
}
function zone(g, c, q, t) { // where a block will land: wide shadow, stripes, a frame closing in
  const has = inSet(c), hot = q > .62, blink = hot && (t * (6 + q * 10) | 0) & 1, sh = 'rgba(20,14,62,' + (.26 + q * .2).toFixed(2) + ')', f = (t * 14 | 0) % 16;
  for (const [x, y] of c) { const X = x * 16, Y = y * 16; px(g, sh, X, Y, 16, 16); if (!has(x, y - 1)) px(g, sh, X, Y - 4, 16, 4); if (!has(x, y + 1)) px(g, sh, X, Y + 16, 16, 5); if (!has(x - 1, y)) px(g, sh, X - 5, Y, 5, 16); if (!has(x + 1, y)) px(g, sh, X + 16, Y, 4, 16); }
  g.globalAlpha = .3 + q * .35; for (const [x, y] of c) g.drawImage(hazard(f, hot ? 1 : 0), x * 16, y * 16); g.globalAlpha = 1;
  contour(g, c, 1, 3, INK); contour(g, c, 0, 1, blink ? '#ffffff' : hot ? '#ff2447' : '#ffd02e');
  const o = rd((1 - q) * 13); if (o > 1) contour(g, c, o + 1, 1, hot ? '#ff2447' : '#ffffff');
}
function fallZones(G, g, t) {
  for (const p of G.pc) zone(g, p.c, Math.min(1, p.t / p.T), t);
  for (const p of G.tet) { // the whole lane is dangerous, the resting place most of all
    const n = G.landing(p), Y = G.tetPos(p), c = p.c.map(([x, y]) => [x + p.x, y + p.y + n]).filter(q => q[1] > 0), low = {}, col = TETC[p.k][0];
    for (const [x, y] of c) low[x] = Math.min(low[x] || 99, y);
    for (const x in low) { const a = Math.max(16, rd(Y * 16)), b = low[x] * 16; if (b > a) { px(g, 'rgba(20,14,62,.15)', +x * 16, a, 16, b - a); for (let y = a + (t * 30 | 0) % 24; y < b - 6; y += 24) { px(g, col, +x * 16 + 5, y, 2, 2); px(g, col, +x * 16 + 7, y + 2, 2, 2); px(g, col, +x * 16 + 9, y, 2, 2); } } }
    zone(g, c, Math.max(0, Math.min(1, 1 - (p.y + n - Y) / 7)), t);
  }
}
function zonesOver(G, g, t) { // crates and shelves must not hide the landing zone
  for (const p of G.pc) {
    if (!p.c.some(([x, y]) => G.at(x, y))) continue; const q = Math.min(1, p.t / p.T), hot = q > .62;
    g.globalAlpha = .34 + q * .3; for (const [x, y] of p.c) if (G.at(x, y)) g.drawImage(hazard((t * 14 | 0) % 16, hot ? 1 : 0), x * 16, y * 16); g.globalAlpha = 1;
    contour(g, p.c, 1, 3, INK); contour(g, p.c, 0, 1, hot && (t * (6 + q * 10) | 0) & 1 ? '#ffffff' : hot ? '#ff2447' : '#ffd02e');
  }
}
const inZone = (G, a) => G.pc.some(p => p.c.some(([x, y]) => abs(x - a.x) < .6 && abs(y - a.y) < .6)) || G.tet.some(p => p.c.some(([x, y]) => { const d = a.y - (y + G.tetPos(p)); return abs(x + p.x - a.x) < .6 && d > -.4 && d < 2.6; }));
function blocks(G, g, ex) { // the figures themselves, always above everything else in the arena
  const top = V.oy + 80; // enough to start completely above the screen
  for (const p of G.pc) {
    if (G.ar === 'cave' && p.c.length === 1) { const q = Math.min(1, (p.t + ex) / p.T), [x, y] = p.c[0], z = rd((1 - Math.pow(Math.max(0, (q - .4) / .6), 2)) * (y * 16 + 6)), sh = q < .75 ? (V.t * 20 | 0) & 1 : 0; g.drawImage(ICICA(), x * 16 + 1 + sh, y * 16 - 12 - z); continue; } // shakes under the ceiling, then drops
    const q = Math.min(1, (p.t + ex * G.fallRate()) / p.T), low = Math.max(...p.c.map(c => c[1])), z = rd((1 - Math.pow(q, 1.35)) * (low * 16 + top)), has = inSet(p.c);
    for (const [x, y] of p.c) if (!has(x, y + 1)) { g.globalAlpha = .16; px(g, INK, x * 16 + 2, y * 16 + 16 - z, 12, z); g.globalAlpha = 1; } // light line down to the landing spot
    for (const [x, y] of [...p.c].sort((a, b) => a[1] - b[1])) { const Y = y * 16 - z; if (!has(x, y + 1)) px(g, p.soft ? '#7d4420' : '#2c3862', x * 16, Y + 16, 16, 4), px(g, INK, x * 16, Y + 20, 16, 1); g.drawImage(tile(p.soft ? T : D), x * 16, Y); }
  }
  for (const p of G.tet) {
    let y0 = G.tetPos(p) + (G.landing(p) || p.m < tetStep(p) / 2 ? ex * G.sp / tetStep(p) : 0); const u = Math.max(0, (1 - y0) / (1.5 - TET_TOP)); y0 -= u * u * (V.oy / 16 + 1.5); const Y0 = rd(y0 * 16), has = inSet(p.c);
    for (const [x, y] of p.c) { const X = (x + p.x) * 16, Y = y * 16 + Y0; if (!has(x, y + 1)) px(g, 'rgba(20,14,62,.38)', X, Y + 16, 16, 6); g.drawImage(tile(T, p.k), X, Y - 2); if (!has(x, y + 1)) px(g, '#7d4420', X, Y + 14, 16, 2); }
  }
}
// shoppers stroll between the shelves on wide screens and jump when something blows up
function shoppers(G, g, dt) {
  const L = []; for (let i = 0; V.ox - 66 - i * 52 > -18; i++) { L.push(V.ox - 66 - i * 52); L.push(V.ox + GW * 16 + 48 + i * 52); }
  if (!V.shop || V.shop.w !== V.w + SZ) { V.shop = { w: V.w + SZ, l: L.map((x, i) => ({ x, y: 40 + hash(i, 7) % (GH * 16 - 48), d: i & 1 ? 2 : 0, k: SKINS[(i * 3 + 1) % SKINS.length].k, w: 0, cart: i % 3 === 0 })) }; }
  const a = V.oy + 6, b = V.oy + GH * 16 - 12;
  for (const s of V.shop.l) {
    if (V.scare > 0) s.w = Math.max(s.w, .5 + hash(s.x, 3) % 5 / 10); if (s.w > 0) s.w -= dt; else { s.y += (s.d ? 1 : -1) * 17 * dt; if (hash(s.y | 0, s.x) % 331 === 0) s.w = 1.2; }
    if (s.y > GH * 16 - 18) s.d = 0; if (s.y < 0) s.d = 2; const hop = V.scare > 0 ? rd(abs(Math.sin(V.t * 16 + s.x)) * 5) : 0, Y = rd(Math.max(a, Math.min(b, V.oy + s.y)));
    px(g, 'rgba(40,70,150,.28)', s.x + 3, Y + 21, 12, 3); if (s.cart && !s.d) g.drawImage(CARTA(), s.x, Y - 6); g.drawImage(hero(s.k, V.scare > 0 ? 2 : s.d, s.w > 0 ? 0 : (V.t * 6 + s.x | 0) % 4), s.x, Y - hop); if (s.cart && s.d) g.drawImage(CARTA(), s.x, Y + 12);
    if (V.scare > 0) { px(g, INK, s.x + 7, Y - hop - 9, 4, 8); px(g, '#ffd02e', s.x + 8, Y - hop - 8, 2, 4); px(g, '#ffd02e', s.x + 8, Y - hop - 3, 2, 1); }
  }
  if (V.scare > 0) V.scare -= dt;
}
function names(G, g) { // who is who, while the round starts
  if (!V.names || G.demo || G.t > 2.2) return; const hum = G.a.filter(a => !a.bot && a.hp > 0); if (hum.length < 2) return;
  for (const a of hum) { const r = V.names[a.slot]; if (!r) continue; const im = text(r.n, SEATN[a.slot % 10]), x = Math.max(2 - Math.min(0, V.ox), Math.min(Math.min(GW * 16, V.w - V.ox) - 2 - im.width, rd(a.rx * 16 + 8 - im.width / 2))); g.drawImage(im, x, rd(a.ry * 16) + (a.ry < 3 ? 17 : -22)); }
}
function iris(g, dt) { // blocky circle opening on a new round
  if (!(V.iris > 0)) return; V.iris -= dt; if (V.calm) return; const q = 1 - V.iris / .55, R = q * Math.hypot(V.w, V.h) * .62, cx = V.hx + V.hw / 2, cy = V.hy + V.hh / 2;
  for (let y = 0; y < V.h; y += 8) for (let x = 0; x < V.w; x += 8) if (Math.hypot(x + 4 - cx, y + 4 - cy) > R) px(g, ((x + y) >> 3) & 1 ? INK : '#2b2966', x, y, 8, 8);
}
