// Effects for version 3: gadgets, events, snow, ranks and the extra parts of the HUD
function fx3(G, f, x, y) {
  const P = (o) => V.parts.push(o); fxPets(G, f, x, y); fx4(G, f, x, y);
  if (f.k === 'leap') { const [a, b] = String(f.c).split(',').map(Number); for (let i = 0; i < 9; i++) { const q = i / 8; P({ x: x + (a * 16 + 8 - x) * q, y: y + (b * 16 + 8 - y) * q - Math.sin(q * Math.PI) * 18, vx: 0, vy: 0, c: i & 1 ? '#fff' : '#ffd02e', t: .2 + q * .2, s: 3, gr: 0 }); } }
  if (f.k === 'spring') burst(x, y, 10, ['#ff4d6d', '#ffd02e', '#fff'], 60, .4, .6);
  if (f.k === 'zap') { const [a, b] = String(f.c).split(',').map(Number), n = Math.max(1, abs(a - f.x) + abs(b - f.y)) * 4; for (let i = 0; i <= n; i++) P({ x: x + (a * 16 + 8 - x) * i / n, y: y + (b * 16 + 8 - y) * i / n, vx: 0, vy: 0, c: i & 1 ? '#fff' : '#5cf2ff', t: .16, s: 2, gr: 0 }); burst(a * 16 + 8, b * 16 + 8, 10, ['#5cf2ff', '#fff'], 70, .3); }
  if (f.k === 'mirror') burst(x, y, 12, ['#fff', '#8df3ff'], 80, .3, .3);
  if (f.k === 'stick') burst(x, y, 10, ['#a4d82e', '#ecffa0'], 50, .4);
  if (f.k === 'puff') smoke(x, y, 22, 60);
  if (f.k === 'foam') burst(x, y, 40, ['#fff', '#dff6ff', '#7fdcff'], 110, .7, .3);
  if (f.k === 'cluck') burst(x, y, 20, ['#fff', '#fff', '#ffe23d'], 60, .9, .25);
  if (f.k === 'santa') V.santa = { d: +f.x, y: +f.y, t: 0 };
  if (f.k === 'goal') { V.shake = 7; V.flash = .1; V.scare = 1.4; for (let i = 0; i < 90; i++) P({ conf: 1, x: rnd(240), y: -rnd(90), vx: rnds(24), vy: 60 + rnd(60), t: 2.2, c: PROD[rnd(7)], q: rnd(9) }); }
  if (f.k === 'rank' && +f.x === App.me) { V.rank = { r: +f.y, t: 0 }; V.zoom = .2; if (f.y > 2) V.shake = Math.max(V.shake, 4); }
}
function floor3(G, g, t) {
  if (G.party) for (let y = 1; y <= MY; y++) for (let x = 1; x <= MX; x++) { g.globalAlpha = .3; px(g, LITE[hash(x + (t * 5 | 0), y) % 5], x * 16, y * 16, 16, 16); g.globalAlpha = 1; }
  if (G.evOn('slip')) for (let y = 1; y <= MY; y++) for (let x = 1; x <= MX; x++) { px(g, 'rgba(140,225,255,.42)', x * 16, y * 16, 16, 16); if ((x * 3 + y * 5 + (t * 6 | 0)) % 17 === 0) { px(g, '#fff', x * 16 + 7, y * 16 + 4, 1, 5); px(g, '#fff', x * 16 + 5, y * 16 + 6, 5, 1); } }
  for (const q of G.gd) {
    const X = q.x * 16, Y = q.y * 16; if (q.k === 'ice' || q.k === 'glue' || q.k === 'fan') g.drawImage(q.k === 'ice' && (look(G) !== G.ar || G.ar === 'aero') ? PUDA() : q.k === 'glue' && q.o < 0 && (G.ar === 'candy' || G.ar === 'choc') ? GOOA(G.ar) : GDA(q.k, q.k === 'fan' ? q.d : 0, q.k === 'fan' ? (t * 14 | 0) & 1 : 0), X, Y); if (q.k === 'spring' || q.k === 'btn') g.drawImage(GDA(q.k, 0, q.cd > 0 ? 1 : 0), X, Y);
    if (q.k === 'fan') for (const [x, y] of G.fanCells(q)) { const o = (t * 40 + x * 5 + y * 7) % 16 | 0, h = q.d & 1, s = q.d === 1 || q.d === 2 ? o : 15 - o; g.globalAlpha = .75; for (const j of [3, 8, 12]) px(g, j === 8 ? '#5cf2ff' : '#fff', x * 16 + (h ? (s + j * 3) % 13 : j), y * 16 + (h ? j : (s + j * 3) % 13), h ? 4 : 1, h ? 1 : 4); g.globalAlpha = 1; }
  }
  for (const b of G.b) if ((b.z || 0) > 1.5) { const X = rd(b.rx * 16), Y = rd(b.ry * 16), o = (t * 10 | 0) & 1; contour(g, [[rd(b.x), rd(b.y)]], 0, 2, o ? '#ff2447' : '#ffd02e'); px(g, INK, X + 5, Y + 5, 6, 6); px(g, '#ff2447', X + 6, Y + 6, 4, 4); }
}
function sorted3(G, L, g, t) {
  for (const q of G.gd) if (q.k === 'mirror' || q.k === 'decoy' || q.k === 'turret') L.push([q.y * 16 + 10, () => { px(g, 'rgba(38,48,130,.3)', q.x * 16 + 1, q.y * 16 + 14, 14, 3); g.drawImage(GDA(q.k, q.k === 'turret' ? q.d : 0, q.k === 'turret' && q.cd > 0 ? 1 : 0), q.x * 16, q.y * 16 - (q.k === 'decoy' && (t * 4 | 0) & 1 ? 1 : 0)); }]);
}
function over3(G, g, t, dt) {
  for (const s of G.sm) { const h = hash(s.x, s.y); for (let i = 0; i < 3; i++) { const o = rd(Math.sin(t * 1.5 + h + i * 2) * 2), r = 7 + (h >> i) % 3, X = s.x * 16 + 8 + o + (i - 1) * 4, Y = s.y * 16 + 7 - o + (i & 1) * 4; g.globalAlpha = .55; px(g, i ? '#c9d2ea' : '#e9eefb', X - r, Y - r + 2, r * 2, r * 2 - 4); px(g, i ? '#c9d2ea' : '#e9eefb', X - r + 2, Y - r, r * 2 - 4, r * 2); } g.globalAlpha = 1; }
  if (G.evOn('wind') && dt > 0) for (let i = 0; i < 2; i++) { const d = G.evd, h = d & 1; V.parts.push({ x: h ? (d === 1 ? 10 : GW * 16 - 10) : 16 + rnd(MX * 16), y: h ? 16 + rnd(MY * 16) : d === 2 ? 10 : GH * 16 - 12, vx: DX[d] * 330, vy: DY[d] * 330, c: '#fff', t: .6, s: 2, gr: 0 }, { x: rnd(GW * 16), y: 16 + rnd(MY * 16), vx: DX[d] * 260, vy: DY[d] * 260, c: '#bfeaf8', t: .3, s: 3, gr: 0 }); }
  if (G.evOn('flip')) for (const a of G.a) if (!a.bot && a.hp > 0) { const X = rd(a.rx * 16) + 4, Y = rd(a.ry * 16) - 20 - ((t * 5 | 0) & 1); px(g, INK, X - 1, Y - 1, 10, 9); px(g, '#ff9cf5', X, Y, 3, 2); px(g, '#ff9cf5', X, Y, 1, 5); px(g, '#ff9cf5', X + 5, Y + 5, 3, 2); px(g, '#ff9cf5', X + 7, Y + 2, 1, 5); }
  if (['xmas', 'village', 'hween', 'easter'].includes(look(G))) for (let i = 0, LT = lites(G.ar); i < GW * 2 - 1; i++) { const X = 6 + i * 8, Y = 14 + (i & 1) * 2; px(g, INK, X, Y, 4, 4); px(g, (i + (t * 2 | 0)) % 4 ? LT[i % 5] : '#fff', X + 1, Y + 1, 2, 2); }
  zeroG(G, g, t, dt);
  if (V.santa) { const s = V.santa, dol = G.ar === 'aero' || look(G) !== G.ar, left = s.d > 0 ? V.ox : V.w - V.ox - GW * 16, u = Math.max(0, SLEAD - s.t); if (s.k === undefined) s.k = Math.max(0, ((left + 138) / 16 + 3) / (SLEAD * 7.14) - 1) / SLEAD; s.t += dt; const x = 3 - (SLEAD - s.t) * 7.14 * (1 + s.k * u), X = rd((s.d > 0 ? x : GW - 1 - x) * 16) - 14, Y = rd(s.y * 16 - 30 + (dol ? -abs(Math.sin(s.t * 2.6)) * 16 : Math.sin(t * 6) * 2)), im = (dol ? DOLFA : G.ar === 'station' ? SHUTA : G.ar === 'hween' ? WITCHA : G.ar === 'easter' ? RABA : SLEDA)((t * 9 | 0) & 1); px(g, 'rgba(38,48,130,.22)', X, s.y * 16 + 12, 56, 4); g.save(); if (s.d < 0) { g.translate(X + 28, 0); g.scale(-1, 1); g.drawImage(im, -14, Y); } else g.drawImage(im, X, Y); g.restore(); if (dt > 0) V.parts.push({ x: X + 10, y: Y + 26, vx: -s.d * 20, vy: 10, c: dol ? ['#fff', '#8fe3ff', '#c9ff7a'][rnd(3)] : LITE[rnd(5)], t: .7, s: 2, gr: 20 }); if (s.t > SLEAD && (s.d > 0 ? X + V.ox > V.w + 30 : X + 70 + V.ox < -30)) V.santa = null; }
}
function snowfall(g, t) { for (let i = 0; i < 70; i++) { const h = hash(i * 7, i + 3), s = 14 + h % 26, x = ((h * 13 + Math.sin(t * .8 + i) * 9 + t * 6) % V.w + V.w) % V.w, y = (h * 7 + t * s) % V.h; px(g, i % 4 ? '#ffffff' : '#dcefff', x | 0, y | 0, i % 5 ? 1 : 2, i % 5 ? 1 : 2); } }
function hud3(G, g, me, c) {
  const y = V.hy + V.hh - 15, plate = (im, x, Y, bg = INK) => { px(g, bg, x - 2, Y, im.width + 4, 13); g.drawImage(im, x, Y); };
  if (G.evk && !G.demo) { // what is going on and for how long
    const on = G.evp === 1, im = text(EVENTS[G.evk].n + (G.e2 && EVENTS[G.e2] ? ' + ' + EVENTS[G.e2].n : ''), on ? '#ffe23d' : (V.t * 6 | 0) & 1 ? '#ff5470' : '#fff'), x = V.hx + V.hw - 4 - im.width; plate(im, x, y); const q = on ? Math.max(0, Math.min(1, G.evt / EVENTS[G.evk].T)) : 1; px(g, INK, x - 2, y + 12, im.width + 4, 3); px(g, on ? '#5cf2ff' : '#ff5470', x - 1, y + 12, rd((im.width + 2) * q), 2);
  }
  if (me && !G.demo && me.sty > 60 && me.hp > 0) {
    const r = rankOf(me.sty), a = RANKS[r], b = RANKS[r + 1] || 4200, col = ['#fff', '#e8a066', '#d5e2f7', '#ffd02e', '#7df3ff', '#ff7af0'][r], im = text(r ? RANKN[r] : 'СТИЛЬ', r === 5 && (V.t * 10 | 0) & 1 ? '#fff' : col), x = V.hx + 5; plate(im, x, y); px(g, INK, x - 2, y + 12, 62, 3); px(g, col, x - 1, y + 12, rd(60 * Math.min(1, (me.sty - a) / (b - a))), 2);
  }
  if (V.rank) { const q = V.rank; q.t += 1 / 60; const im = text(RANKN[q.r] + '!', ['#fff', '#e8a066', '#d5e2f7', '#ffd02e', '#7df3ff', '#ff7af0'][q.r]), z = q.t < .12 ? 4 : 3, w = im.width * z; if (w < V.w && (q.t < .9 || (V.t * 16 | 0) & 1)) g.drawImage(im, c - (w >> 1), V.hy + rd(V.hh * .58) - (im.height * z >> 1), w, im.height * z); if (q.t > 1.2) V.rank = null; }
  if (G.gm === 'soccer') { const a = text(G.s2[0], '#ff8093', 8), b = text(G.s2[1], '#8fc4ff', 8); px(g, INK, c - 26, V.hy - 2, 52, 23); g.drawImage(a, 0, 0, a.width, a.height, c - 24, V.hy - 2, a.width * 2, a.height * 2); g.drawImage(b, 0, 0, b.width, b.height, c + 2, V.hy - 2, b.width * 2, b.height * 2); px(g, '#fff', c - 1, V.hy + 5, 2, 2); px(g, '#fff', c - 1, V.hy + 12, 2, 2); }
  if (G.gm === 'treasure' || G.gm === 'chain') { const n = me ? me.pt || 0 : 0, im = text((G.gm === 'chain' ? 'ЦЕПЬ ' : 'САМОЦВЕТЫ ') + n, '#5cf2ff'); plate(im, c - (im.width >> 1), V.hy - 1); }
  const boss = G.gm === 'boss' && G.a.find(a => a.el === 2 && a.hp > 0); if (boss) { const nm = (BOSSES.find(b => b[0] === boss.bot) || ['', 'БОСС'])[1], im = text(nm, '#ff8093'), w = Math.max(im.width, boss.hp * 8) + 6; px(g, INK, c - (w >> 1), V.hy - 2, w, 21); g.drawImage(im, c - (im.width >> 1), V.hy - 2); for (let i = 0; i < boss.hp; i++) px(g, '#ff2447', c - boss.hp * 4 + i * 8, V.hy + 12, 6, 4); }
}
