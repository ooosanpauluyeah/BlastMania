// Draws one frame of the simulation on a low-resolution canvas
const V = { c: null, g: null, w: 400, h: 240, s: 2, ox: 80, oy: 28, bg: null, mk: {}, loc: false, side: 0, key: '', parts: [], pops: [], shake: 0, flash: 0, ban: null, last: 0, t: 0, calm: matchMedia('(prefers-reduced-motion: reduce)').matches };
const TS = 16;
function resize() {
  const d = devicePixelRatio || 1, W = innerWidth * d, Hh = innerHeight * d, tb = document.body.classList.contains('touch') && !V.loc, touch = tb && innerHeight > innerWidth, pw = GW * TS, ph = GH * TS;
  const s0 = Math.max(1, Math.floor(Math.min(W / 244, Hh / 236))), sf = Math.floor(Math.min(W / (pw + 4), Hh / (ph + 26))); V.sz = SZ;
  V.pv = !!(App.G && App.G.pv); V.cam = SZ !== 's' && !V.loc && !V.pv && sf * TS / d < 20; V.s = SZ === 's' || V.cam ? s0 : Math.max(1, Math.min(s0, sf)); V.side = (innerWidth - pw * V.s / d) / 2; const low = V.loc && V.side < 120; // several players on one screen always see the whole arena; a big arena is shown whole while its cells stay readable, otherwise the camera follows the player
  V.w = Math.ceil(W / V.s); V.h = Math.ceil(Hh / V.s);
  V.c.width = V.w; V.c.height = V.h; V.c.style.width = V.w * V.s / d + 'px'; V.c.style.height = V.h * V.s / d + 'px'; V.g.imageSmoothingEnabled = false;
  const free = V.h - 26 - ph, vh = V.h - 46 - (!tb && HINT.on() ? Math.ceil(HINT.space() * d / V.s) : 0) - (touch ? Math.ceil(216 * d / V.s) : 0); V.ox = (V.w - pw) >> 1; V.oy = 26 + (touch || low ? Math.min(6, Math.max(0, free)) : Math.max(0, free >> 1)); V.below = V.h - V.oy - ph >= 20; V.key = '';
  V.mvx = V.cam && pw + 8 > V.w; V.mvy = V.cam && ph + 6 > vh; if (V.cam && !V.mvy) V.oy = touch ? 32 : 26 + ((vh - ph) >> 1);
  V.bw = V.mvx ? pw + 80 : V.w; V.bh = V.mvy ? ph + 40 + V.h - vh : V.h; V.bx = V.mvx ? 40 : V.ox; V.by = V.mvy ? 40 : V.oy; if (V.mvx || V.mvy) V.snap = 1;
  V.hx = V.mvx ? 4 : V.ox; V.hw = V.mvx ? V.w - 8 : pw; V.hy = V.mvy ? 26 : V.oy; V.hh = V.mvy ? vh : ph; V.mvw = vh;
}
function camera(G, me, dt) { // keeps the player in the middle, stops at the arena's edge
  if (!V.mvx && !V.mvy) return; const f = me && (me.hp > 0 || me.gw) ? me : me ? V.foc && G.by(V.foc) && G.by(V.foc).hp > 0 ? G.by(V.foc) : G.a.find(a => !a.bot && a.hp > 0) || me : G.a[0]; if (!f) return; V.foc = f.id;
  const k = V.snap || V.cuid !== G.uid ? 1 : 1 - Math.pow(.0006, dt), go = (o, c, p, size, lo, hi) => { const q = Math.max(lo, Math.min(hi, c - p * TS - 8)); return k === 1 ? q : o + (q - o) * k; }; V.snap = 0; V.cuid = G.uid;
  if (V.mvx) { V.fx = go(V.fx, V.w / 2, f.x, 0, V.w - GW * TS - 10, 10); V.ox = rd(V.fx); } if (V.mvy) { V.fy = go(V.fy, 26 + V.mvw / 2, f.y, 0, 26 + V.mvw - GH * TS - 4, 34); V.oy = rd(V.fy); }
}
function shelf(g, x, y, h, seed) { // tall aisle seen from above and front, like a real store rack
  px(g, 'rgba(40,70,150,.22)', x - 5, y + 5, 5, h); px(g, INK, x, y, 34, h + 10); px(g, '#f4f9ff', x + 1, y + 1, 32, h); px(g, '#cfdcf5', x + 12, y + 1, 10, h); px(g, '#ffffff', x + 12, y + 1, 1, h);
  for (let i = 0; i < h / 9 - 1; i++) for (const s of [0, 1]) { const c = PROD[(seed + i * 3 + s * 2 + (i * i % 5)) % 7], X = x + 2 + s * 21, Y = y + 2 + i * 9; px(g, '#a9bbe2', X, Y + 7, 10, 1); if ((i + s + seed) % 3) for (let q = 0; q < 3; q++) { px(g, INK, X + q * 3, Y + 1, 3, 6); px(g, c, X + q * 3, Y + 1, 2, 6); px(g, '#fff', X + q * 3, Y + 1, 1, 2); } else { px(g, INK, X, Y, 9, 7); px(g, c, X + 1, Y + 1, 7, 5); px(g, '#fff', X + 2, Y + 2, 4, 1); px(g, '#ffe37a', X + 3, Y + 4, 3, 1); } }
  px(g, '#8a9cd6', x + 1, y + h, 32, 9); px(g, '#6373b8', x + 1, y + h + 6, 32, 3); px(g, '#fff', x + 12, y + h + 1, 10, 6); px(g, '#ff4d6d', x + 14, y + h + 3, 6, 2);
}
function bakeBG(G) {
  const ar = look(G), th = THEME[ar], FV = floorOf(G, ar), W = V.bw, HH = V.bh, [c, g] = cv(W, HH), ox = V.bx, oy = V.by, pw = GW * TS, ph = GH * TS;
  for (let y = -1; y < HH / 16 + 1; y++) for (let x = -1; x < W / 16 + 1; x++) { const X = (ox % 16) + x * 16, Y = (oy % 16) + y * 16; px(g, (x + y) & 1 ? th.out : th.out2, X, Y, 16, 16); px(g, th.ol || '#e2f9fd', X, Y, 16, 1); px(g, th.ol || '#e2f9fd', X, Y, 1, 16); }
  const aero = ar === 'aero'; if (BAKE[ar]) BAKE[ar](g, W, HH, ox, oy, pw, ph); else {
  // aisles left and right
  for (let i = 0; ox - 48 - i * 52 > -40; i++) shelf(g, ox - 48 - i * 52, oy + 16 + (i & 1) * 12, ph - 116, i * 3 + 1);
  for (let i = 0; ox + pw + 14 + i * 52 < W; i++) shelf(g, ox + pw + 14 + i * 52, oy + 16 + (i & 1) * 12, ph - 116, i * 4 + 2);
  // checkouts
  const till = (x, y, n) => { px(g, 'rgba(40,70,150,.22)', x - 4, y + 6, 40, 50); px(g, INK, x, y, 38, 52); px(g, '#8f7fe0', x + 1, y + 1, 36, 50); px(g, '#c7bcff', x + 1, y + 1, 36, 2); px(g, '#3a3f6b', x + 4, y + 16, 14, 32); for (let i = 0; i < 8; i++) px(g, '#565c94', x + 4, y + 17 + i * 4, 14, 1); px(g, '#ff7a2f', x + 6, y + 22, 5, 5); px(g, '#40cf5e', x + 11, y + 32, 5, 6); px(g, '#ffd02e', x + 7, y + 40, 6, 4); px(g, INK, x + 21, y + 5, 14, 12); px(g, '#7dffe0', x + 22, y + 6, 12, 8); px(g, '#fff', x + 23, y + 7, 5, 1); px(g, '#e8ecff', x + 22, y + 20, 12, 14); for (let i = 0; i < 9; i++) px(g, ['#ff4d6d', '#3d8bff', '#40cf5e'][i % 3], x + 23 + i % 3 * 4, y + 21 + (i / 3 | 0) * 4, 3, 3); px(g, INK, x + 6, y - 12, 12, 13); px(g, '#ffd02e', x + 7, y - 11, 10, 9); g.drawImage(text(n, INK, 8, null), x + 6, y - 14); };
  for (let i = 0; ox - 48 - i * 52 > -40; i++) till(ox - 50 - i * 52, oy + ph - 66, (i + 1) % 10);
  for (let i = 0; ox + pw + 14 + i * 52 < W; i++) till(ox + pw + 12 + i * 52, oy + ph - 66, (i + 4) % 10);
  // freezers and fruit bins below, fridges above
  if (oy + ph + 4 < HH) for (let x = ox % 60 - 60; x < W; x += 60) for (let y = oy + ph + 30; y < HH; y += 62) { px(g, 'rgba(40,70,150,.22)', x - 4, y + 6, 50, 26); px(g, INK, x, y, 50, 30); px(g, '#fff', x + 1, y + 1, 48, 28); px(g, '#ff7fa8', x + 1, y + 22, 48, 7); px(g, INK, x + 3, y + 3, 44, 17); for (let q = 0; q < 28; q++) { const X = x + 4 + q % 7 * 6, Y = y + 4 + (q / 7 | 0) * 4; px(g, PROD[(x + (q % 7 >> 1) * 3 + y + 70) % 7 | 0], X, Y, 5, 4); px(g, '#fff', X + 1, Y, 2, 1); } }
  for (let x = ox % 40 - 40; x < W; x += 40) if (oy > 50) for (let y = oy - 66; y > -50; y -= 60) { px(g, INK, x, y, 38, 44); px(g, '#e9f4ff', x + 1, y + 1, 36, 7); px(g, '#ff4d6d', x + 6, y + 3, 26, 3); for (const s of [0, 1]) { px(g, '#1e6fc0', x + 2 + s * 18, y + 9, 16, 32); for (let r = 0; r < 4; r++) for (let q = 0; q < 4; q++) px(g, PROD[(r * 2 + s + (x + 80) / 40 | 0) % 7], x + 3 + s * 18 + q * 4, y + 11 + r * 8, 3, 5); px(g, 'rgba(255,255,255,.35)', x + 4 + s * 18, y + 10, 3, 30); } }
  }
  // arena wall: striped awning on top, counter around
  px(g, 'rgba(40,60,140,.28)', ox - 6, oy + 6, 6, GH * TS); px(g, INK, ox - 1, oy - 1, GW * TS + 2, GH * TS + 2);
  px(g, th.wall, ox, oy, GW * TS, GH * TS); px(g, th.wl, ox, oy, GW * TS, 2); px(g, th.wl, ox, oy, 2, GH * TS); px(g, th.wd, ox, oy + GH * TS - 4, GW * TS, 4);
  if (WALL[ar]) WALL[ar](g, ox, oy); else {
  for (let i = 0; i < GW * 2; i++) { px(g, i & 1 ? '#fff' : th.wall, ox + i * 8, oy + 2, 8, 10); px(g, i & 1 ? '#dbe6fb' : th.wd, ox + i * 8, oy + 10, 8, 2); if (i > 1 && i < GW * 2 - 2) px(g, i & 1 ? '#fff' : th.wall, ox + i * 8 + 1, oy + 12, 6, 2); }
  for (let y = 1; y < GH; y++) for (const x of [0, GW - 1]) { const X = ox + x * 16, Y = oy + y * 16; px(g, INK, X + 3, Y + 1, 10, 13); px(g, '#fff', X + 4, Y + 2, 8, 11); px(g, PROD[(y * 3 + x) % 7], X + 5, Y + 3, 6, 5); px(g, '#fff', X + 5, Y + 3, 2, 1); px(g, '#ffd02e', X + 4, Y + 10, 8, 3); }
  for (let x = 1; x < GW - 1; x++) { const X = ox + x * 16, Y = oy + (GH - 1) * 16; px(g, INK, X + 1, Y + 3, 14, 9); px(g, '#fff', X + 2, Y + 4, 12, 7); const p = PROD[(x * 5) % 7]; for (let q = 0; q < 3; q++) { px(g, p, X + 3 + q * 4, Y + 5, 3, 4); px(g, '#fff', X + 3 + q * 4, Y + 5); } }
  }
  for (let y = 1; y < GH - 1; y++) for (let x = 1; x < GW - 1; x++) {
    const X = ox + x * 16, Y = oy + y * 16, h = hash(x, y) % 9; if (FV) layFloor(g, X, Y, x, y, FV); else {
    px(g, (x + y) & 1 ? th.a : th.b, X, Y, 16, 16); px(g, th.l, X, Y, 16, 1); px(g, th.l, X, Y, 1, 16); px(g, th.gr, X, Y + 15, 16, 1); px(g, th.gr, X + 15, Y, 1, 16);
    if (h === 0) { px(g, th.l, X + 4, Y + 5, 3, 1); px(g, th.l, X + 6, Y + 7, 4, 1); } if (h === 1) px(g, th.gr, X + 9, Y + 10, 2, 1);
    if (FLOOR[ar]) FLOOR[ar](g, X, Y, x, y); if (aero || ar === 'pool' || ar === 'ocean') for (let i = 0; i < 6; i++) { px(g, '#ffffff', X + 9 - i + (h & 1), Y + 3 + i, 2, 1); if (h & 2) px(g, '#ffffff', X + 13 - i, Y + 4 + i, 1, 1); } // glossy floor
    }
    if (G.ar === 'field') px(g, (x >> 1) & 1 ? THEME.field.a : THEME.field.b, X, Y, 16, 16); if (!FV && (ar === 'xmas' || ar === 'village') && h > 5) { px(g, '#d3e4f5', X + 3 + h - 5, Y + 4, 2, 1); px(g, '#fff', X + 9, Y + 9, 3, 2); }
    if (G.ar === 'carrot') {
      const B0 = skin(ar).bd, soil = (a, b) => GARDEN[b] && GARDEN[b][a] && '.#'.indexOf(GARDEN[b][a]) < 0 && !(GARDEN[b][a] === 'F' && (b === 2 || b === 10));
      if (soil(x, y)) { px(g, B0[0], X, Y, 16, 16); for (let i = 0; i < 9; i++) { const q = hash(x * 9 + i, y * 7 + i * 3); px(g, i & 1 ? B0[1] : B0[2], X + q % 14, Y + (q >> 4) % 15, 2, 1); } }
      else {
        px(g, B0[3], X, Y, 16, 16); for (let i = 0; i < 12; i++) { const q = hash(x * 11 + i, y * 5 + i * 7); px(g, i % 3 ? B0[4] : B0[5], X + q % 15, Y + (q >> 4) % 13, 1, 3); }
        for (let i = 0; i < 8; i++) { const j = hash(x + i, y) % 3; if (soil(x, y + 1)) px(g, B0[0], X + i * 2, Y + 16 - j, 2, j); if (soil(x, y - 1)) px(g, B0[0], X + i * 2, Y, 2, j); if (soil(x + 1, y)) px(g, B0[0], X + 16 - j, Y + i * 2, j, 2); if (soil(x - 1, y)) px(g, B0[0], X, Y + i * 2, j, 2); }
      }
    }
  }
  if (G.ar === 'field') { // lines follow the size of the pitch
    const L = (x, y, w, h) => px(g, '#e9ffe4', ox + x, oy + y, w, h), mx = pw >> 1, my = ph >> 1, bh = 76; L(mx - 1, 16, 2, ph - 32); L(18, 18, pw - 36, 1); L(18, ph - 19, pw - 36, 1); L(18, 18, 1, ph - 36); L(pw - 19, 18, 1, ph - 36);
    for (let i = 0; i < 80; i++) L(rd(mx - 1 + Math.cos(i * .0785) * 26), rd(my - 1 + Math.sin(i * .0785) * 26), 2, 2); for (const X of [18, pw - 52]) { L(X, my - 38, 34, 1); L(X, my + 37, 34, 1); } L(51, my - 38, 1, bh); L(pw - 52, my - 38, 1, bh);
  }
  px(g, INK, ox + 15, oy + 15, pw - 30, 1); px(g, INK, ox + 15, oy + ph - 16, pw - 30, 1); px(g, INK, ox + 15, oy + 15, 1, ph - 30); px(g, INK, ox + pw - 16, oy + 15, 1, ph - 30);
  if (G.ar === 'field') for (const [X, c1, c2] of [[ox, '#ff3d5e', '#ffb3c0'], [ox + pw - 16, '#2f7fe6', '#a9d0ff']]) { const Y = oy + (ph >> 1) - 26; px(g, INK, X - 1, Y, 18, 52); px(g, c1, X, Y + 1, 16, 50); px(g, '#eef6ff', X + 1, Y + 3, 14, 46); for (let y = 0; y < 46; y += 5) for (let x = 0; x < 14; x += 5) { px(g, c2, X + 1 + x, Y + 3 + y, 1, 5); px(g, c2, X + 1 + x, Y + 3 + y, 5, 1); } }
  return c;
}
const rnds = n => (Math.random() - .5) * n;
function burst(x, y, n, cols, sp = 90, life = .5, z = 1, fl = 0) { if (V.parts.length > 500) return; for (let i = 0; i < n; i++) V.parts.push({ x: x + rnds(10), y: y + rnds(10), vx: rnds(sp * 2), vy: rnds(sp * 2) - 30 * z, c: cols[rnd(cols.length)], t: life * (.5 + Math.random()), s: 1 + rnd(3), gr: 170 * z, fl: fl && y + rnd(fl) }); }
function smoke(x, y, n, sp = 14) { if (V.parts.length < 420) for (let i = 0; i < n; i++) { const T = .5 + Math.random() * .5; V.parts.push({ smoke: 1, x: x + rnds(14), y: y + rnds(12), vx: rnds(sp * 2), vy: -8 - rnd(16), t: T, T, r: 3 + rnd(4) }); } }
const TXC = { y: '#ffe23d', r: '#ff5470', c: '#5cf2ff', p: '#ff9cf5', g: '#8dff6a', o: '#ffa14d', w: '#ffffff' };
function tink(G, f) { // fire that meets steel: a ring, sparks, and the block shrugs it off
  let hit = 0; for (let d = 0; d < 4; d++) for (let i = 1; i <= Math.min(9, +f.c || 2); i++) { const X = rd(f.x) + DX[d] * i, Y = rd(f.y) + DY[d] * i, c = G.at(X, Y); if (!c) continue; if ((c === H || c === D) && G.inside(X, Y) && !(V.tinks.length > 24)) { hit = 1; V.tinks.push({ x: X, y: Y, t: .4 }); burst(X * 16 + 8 - DX[d] * 7, Y * 16 + 8 - DY[d] * 7, 6, ['#ffffff', '#cfdcf7', '#ffe23d'], 70, .3, .6); } break; }
  if (hit && !G.demo) Snd.fx('tink');
}
function eatFx(G) {
  if (V.uid !== G.uid) { V.uid = G.uid; V.last = 0; V.parts = []; V.pops = []; V.ban = null; V.emo = {}; V.bump = {}; V.slides = []; V.tinks = []; V.scorch = []; V.age = {}; V.born = {}; V.scare = 0; V.santa = V.rank = null; V.tw = {}; V.zoom = 0; V.iris = G.demo ? 0 : .55; if (!G.demo) Snd.fx('start'); }
  for (const f of G.fx) {
    if (f.i <= V.last) continue; V.last = f.i; const x = f.x * 16 + 8, y = f.y * 16 + 8;
    Snd.fx(f.k === 'win' && G.over && G.over.w >= 0 && G.gm !== 'boss' && V.me && G.over.w !== V.me.slot && !(G.gm === 'soccer' && (G.by(V.me.id) || {}).tm === (G.a.find(a => !a.bot && a.slot === G.over.w) || {}).tm) ? 'lose' : f.k === 'santa' && !CARRY[look(G)] ? 'dolph' : f.k, f.k === 'santa' ? G.ar === 'xmas' : f.s); // the one who lost hears the sad trombone
    if (f.k === 'boom') { V.shake = Math.max(V.shake, f.s === 'mega' ? 7 : 4); V.scare = .7; tink(G, f); smoke(x, y - 2, 7, 26); if (f.s !== 'ice' && G.ar !== 'carrot') { V.scorch.push({ x: rd(f.x), y: rd(f.y), t: 7 }); if (V.scorch.length > 14) V.scorch.shift(); } V.parts.push({ ring: 2, x, y, t: .16, T: .16, r: 13 }); burst(x, y, 26, f.s === 'ice' ? ['#fff', '#8fe8ff', '#3fc4f5'] : ['#fff', '#ffe23d', '#ff8a2b', '#ff4d6d'], 130); V.parts.push({ ring: 1, x, y, t: .28, T: .28, r: 12 + (+f.c || 2) * 6 }); if (f.s === 'mega') V.flash = .1; }
    if (f.k === 'brk') { const c = +f.s === B ? ['#ff7a4d', '#ffd0a8', '#c4422f'] : +f.s === T ? tetCol(f.c || 0) : crumbs(f.c || 0); burst(x, y, 16, c, 80, .9, 1, 12); smoke(x, y, 2); }
    if (f.k === 'die') { const hs = f.s[0] === 'h' && !BOTC[f.s] ? SKINS[(+f.s.slice(1) || 0) % SKINS.length].k : BOTC[f.s] ? f.s : 0; if (hs) V.parts.push({ body: hero(hs, 2, BOTC[hs] ? 0 : 'x'), x, y, vx: rnds(50), t: 1.05, T: .75 }); burst(x, y, 24, hs && !BOTC[hs] ? ['#fff', '#ff7fa8', '#ffe23d'] : [...BOTC[f.s] || BOTC.hunter, '#fff'], 120, .8); V.shake = Math.max(V.shake, 5); if (hs && !BOTC[hs]) V.parts.push({ ghost: 1, x, y, t: 1.5, T: 1.5 }); }
    if (f.k === 'pick') burst(x, y, 12, ['#fff', '#ffe23d', '#8dff6a'], 60, .4, .2);
    if (f.k === 'freeze' || f.k === 'shield') burst(x, y, 18, ['#fff', '#8fe8ff'], 70, .5, .3);
    if (f.k === 'warp') burst(x, y, 16, ['#fff', '#ff9cf5', '#b45cff'], 60, .5, 0);
    if (f.k === 'land') { V.shake = Math.max(V.shake, f.s === 'big' ? 5 : 2); if (G.ar === 'market' && !f.s) burst(x, y + 6, 10, ['#fff', '#d9e6ff'], 70, .35, .2); }
    if (f.k === 'set') { V.bump[I(f.x, f.y)] = .22; for (const s of [-1, 1]) for (let i = 0; i < 4; i++) V.parts.push({ x: x + s * 7, y: y + 7 - rnd(3), vx: s * (30 + rnd(60)), vy: -rnd(26), c: i & 1 ? '#ffffff' : '#cfdcf5', t: .25 + Math.random() * .25, s: 1 + rnd(3), gr: 50 }); if (f.s) burst(x, y, 5, ['#fff', '#ffe23d'], 70, .5, 1, 10); }
    if (f.k === 'emo') V.emo[f.x] = { k: +f.c || 0, t: 1.9 };
    if (f.k === 'win' && !G.demo) for (let i = 0; i < 130; i++) V.parts.push({ conf: 1, x: rnd(V.w) - V.ox, y: -V.oy - rnd(130), vx: rnds(24), vy: 60 + rnd(60), t: 3, c: PROD[rnd(7)], q: rnd(9) });
    if (f.k === 'line') { V.flash = .12; V.shake = 6; V.slides.push({ y: f.y, t: .24 }); for (let i = 1; i < 14; i++) burst(i * 16 + 8, y, 8, ['#fff', '#ffe23d', '#5cf2ff', '#ff9cf5'], 110, .7); }
    if (f.k === 'door') { burst(x, y, 20, ['#ffd02e', '#fff', '#8dff6a'], 90, .6); V.shake = 2; }
    if (f.k === 'spawn') burst(x, y, 18, ['#ff5470', '#fff', '#ffe23d'], 70, .5, .2);
    if (f.k === 'grow') burst(x, y, 8, ['#7be06b', '#c8f59a'], 40, .4, .3);
    if (f.k === 'hit') { burst(x, y, 16, ['#ff5470', '#fff'], 90); V.shake = 5; }
    if (f.k === 'txt') { if (V.many && V.me && abs(V.me.x - f.x) + abs(V.me.y - f.y) > 8) continue; let Y = y; while (V.pops.some(p => p.t < .6 && abs(p.y - Y) < 11 && abs(p.x - x) < 90)) Y += 12; V.pops.push({ x, y: Y, s: f.s, c: TXC[f.c] || '#fff', t: 0 }); }
    if (f.k === 'banner' || f.k === 'streak') V.zoom = f.k === 'streak' ? .16 : V.zoom, V.ban = { s: plainText(G, f.s), t: 0, c: f.k === 'streak' ? '#5cf2ff' : '#ffe23d' };
    fx3(G, f, x, y);
    if (f.k === 'go' && G.md !== 'tut') V.ban = { s: 'ВЗРЫВАЙ!', t: 0, c: '#8dff6a' };
  }
}
const FLAME0 = ['#ff4d3d', '#ff9a2b', '#ffe85c', '#ffffff'];
const FTC = {}, FTONE = (C, l) => l & 1 ? FTC[C[l >> 1] + C[(l >> 1) + 1]] || (FTC[C[l >> 1] + C[(l >> 1) + 1]] = `rgb(${blend(rgbOf(C[l >> 1]), rgbOf(C[(l >> 1) + 1]), .5).map(Math.round)})`) : C[l >> 1];
function flame(g, x, y, s, k, sz = 1) {
  const C = { classic: ['#ff4d3d', '#ff9a2b', '#ffe85c', '#ffffff'], pierce: ['#c22bd6', '#ff6ae0', '#ffc2fa', '#ffffff'], ice: ['#2b8fe0', '#5cd6ff', '#c4f6ff', '#ffffff'], mega: ['#d6163f', '#ff5a3d', '#ffc83d', '#ffffff'], chick: ['#ffb01f', '#ffe23d', '#fff8b8', '#ffffff'] }[k] || FLAME0, f = V.t * 24 | 0;
  for (let l = 0; l < 7; l++) {
    const p = l + rd((1 - sz) * 7), j = i => (hash(i + x, f + l + y) % 3) - 1;
    if (s === 0) { if (p < 8) px(g, FTONE(C, l), x + p, y + p, 16 - p * 2, 16 - p * 2); continue; }
    const hor = s === 1 || s === 4 || s === 6, end = s > 2 ? s - 3 : -1;
    for (let i = 0; i < 4; i++) { // four slices make the ragged edge
      let e = 0; if (end === 1 || end === 2) e = i * (l / 2 + 1 | 0); if (end === 0 || end === 3) e = (3 - i) * (l / 2 + 1 | 0); const q = p + 1 + (e >> 1) + j(i), w = 16 - q * 2; if (w <= 0) continue;
      if (hor) px(g, FTONE(C, l), x + i * 4, y + q, 4, w); else px(g, FTONE(C, l), x + q, y + i * 4, w, 4);
    }
  }
}
function shoppersOut(G, g, dt, sx, sy) { if (V.ox < 60 || ['ocean', 'station'].includes(look(G))) return; g.setTransform(1, 0, 0, 1, 0, 0); shoppers(G, g, dt); g.setTransform(1, 0, 0, 1, V.ox + sx, V.oy + sy); }
function draw(G, dt, me) {
  const ar = TH = look(G);
  if (V.sz !== SZ || V.pv !== !!G.pv) resize(); V.me = me; const g = V.g; V.t += dt; eatFx(G); camera(G, me, dt);
  const key = ar + G.ar + G.uid % 4 + V.w + 'x' + V.h + fontOK; if (V.key !== key) { V.bg = bakeBG(G); V.key = key; }
  V.shake = Math.max(0, V.shake - dt * 22); const sx = V.calm ? 0 : rd(rnds(V.shake)), sy = V.calm ? 0 : rd(rnds(V.shake)), th = THEME[ar];
  g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(V.bg, V.ox - V.bx, V.oy - V.by); g.setTransform(1, 0, 0, 1, V.ox + sx, V.oy + sy); if (sx || sy) g.drawImage(V.bg, V.bx, V.by, GW * TS, GH * TS, 0, 0, GW * TS, GH * TS);
  const t = V.t, k = 1 - Math.pow(.000001, dt);
  for (const o of [...G.a, ...G.b, ...G.ct]) { if (o.rx === undefined || abs(o.x - o.rx) + abs(o.y - o.ry) > 2.2 && !o.fl) { o.rx = o.x; o.ry = o.y; } const kk = o === me || !G.client ? 1 : k; o.rx += (o.x - o.rx) * kk; o.ry += (o.y - o.ry) * kk; }
  tween(G, dt); G.client && dt > 0 && G.drift(dt); shoppersOut(G, g, dt, sx, sy);
  // floor layer
  floor4(G, g, t); venueFloor(G, g, t); if (G.ar === 'pool' || G.ar === 'choc') streams(G, g, t);
  if (G.ar === 'mech') for (const [y, d] of [[3, 1], [MY - 2, -1]]) for (let x = 2; x < MX; x++) if (!G.at(x, y)) { const X = x * 16, Y = y * 16; px(g, skin().bl[0], X, Y, 16, 16); px(g, skin().bl[1], X, Y, 16, 2); px(g, skin().bl[2], X, Y + 14, 16, 2); const o = ((t * 26 * d) % 16 + 16) % 16; for (const q of [0, 1, 2, 3]) { const w = ((o + (d > 0 ? q : 3 - q)) % 16) | 0; px(g, skin().bl[3], X + w, Y + 4 + q, 2 > 16 - w ? 1 : 2, 1); px(g, skin().bl[3], X + w, Y + 11 - q, 2 > 16 - w ? 1 : 2, 1); } }
  if (G.pnt) { grayFloor(G, g); paintFloor(G, g, t, dt); venueFloor(G, g, t, 1, 0); }
  for (let y = 1; y < GH - 1; y++) for (let x = 1; x < GW - 1; x++) if (!G.g[I(x, y)]) { if (G.g[I(x, y - 1)]) px(g, 'rgba(38,48,130,.24)', x * 16, y * 16, 16, 5); if (G.g[I(x + 1, y)] && x < GW - 2) px(g, 'rgba(38,48,130,.16)', x * 16 + 12, y * 16, 4, 16); }
  for (const p of G.po) { const X = p[0] * 16 + 8, Y = p[1] * 16 + 8, c = [['#b45cff', '#ff9cf5'], ['#ff8a2b', '#ffe23d'], ['#3d8bff', '#5cf2ff'], ['#40cf5e', '#c8f59a'], ['#ff4d6d', '#ffb3cc']][p[2] % 5]; for (let r = 7; r > 0; r -= 2) { px(g, (r + (t * 8 | 0)) % 4 > 1 ? c[0] : c[1], X - r, Y - r + 1, r * 2, r * 2 - 2); px(g, (r + (t * 8 | 0)) % 4 > 1 ? c[0] : c[1], X - r + 1, Y - r, r * 2 - 2, r * 2); } px(g, INK, X - 2, Y - 2, 4, 4); }
  if (G.ar === 'carrot') for (let i = 0; i < N; i++) { const b = G.bed[i]; if (b && b !== CAR) g.drawImage(BED(b, b === GOAL1 ? (t * 5 | 0) & 1 : 0), i % GW * 16, (i / GW | 0) * 16); }
  for (const r of G.rows) if ((t * 10 | 0) & 1) px(g, 'rgba(255,60,60,.45)', 16, r.y * 16, MX * 16, 16);
  for (const c of V.scorch) { c.t -= dt; if (c.t > 0 && !G.at(c.x, c.y)) { g.globalAlpha = Math.min(.3, c.t * .12); const X = c.x * 16, Y = c.y * 16; px(g, '#3a2f5e', X + 4, Y + 3, 8, 10); px(g, '#3a2f5e', X + 2, Y + 5, 12, 6); for (let i = 0; i < 6; i++) { const h = hash(c.x * 5 + i, c.y * 3 + i); px(g, '#3a2f5e', X + h % 15, Y + (h >> 4) % 15, 2, 1); } g.globalAlpha = 1; } }
  floor3(G, g, t); hotFloor(G, g, t); fallZones(G, g, t);
  for (const q of G.tr) g.drawImage(TRAPA(), q.x * 16, q.y * 16);
  const seen = {}; for (const f of G.f) { const n = I(f.x, f.y), a = seen[n] = seen[n] || (V.age[n] || 0) + dt; if (!G.at(f.x, f.y)) flame(g, f.x * 16, f.y * 16, f.s, f.k, Math.min(1, .35 + a * 11, G.client ? (a > .4 && a < .55 ? .55 : 1) : .25 + f.t * 6)); } V.age = seen;
  // y-sorted layer
  const L = [], lift = (x, y) => { let o = 0; const n = V.bump[I(x, y)]; if (n > 0) o -= rd(Math.sin((1 - n / .22) * Math.PI) * 3); for (const q of V.slides) if (y <= q.y && G.ar === 'shift') o -= rd(16 * Math.pow(q.t / .24, 2)); return o; };
  for (const k in V.bump) if ((V.bump[k] -= dt) <= 0) delete V.bump[k]; for (const q of V.slides) q.t = Math.max(0, q.t - dt); V.slides = V.slides.filter(q => q.t > 0);
  const born = {}; for (const i of G.it) { const n = I(i.x, i.y) + i.k; born[n] = (V.born[n] || 0) + dt; }  V.born = born;
  for (let y = 1; y < GH - 1; y++) for (let x = 1; x < GW - 1; x++) { const c = G.g[I(x, y)]; if (c && (ar === 'xmas' || G.ar === 'choc') && x === CX && y === CY && c === H) L.push([y * 16 + 14, () => { px(g, 'rgba(38,48,130,.24)', x * 16 - 6, y * 16 + 13, 28, 4); if ([...G.a, ...G.b, ...G.it].some(o => o.hp !== 0 && abs(o.x - CX) < 1.4 && o.y > CY - 2.6 && o.y < CY - .4)) g.globalAlpha = .45; g.drawImage(toned(G, x, y, G.ar === 'choc' ? FOUNTA((t * 7 | 0) % 4) : TREEA((t * 3 | 0) % 5)), x * 16 - 9, y * 16 - 30); g.globalAlpha = 1; }]); else if (c) L.push([y * 16 + 14, () => G.pnt ? grayTile(G, g, c, x, y, lift(x, y)) : putTile(g, c, G.v[I(x, y)], x * 16, y * 16 + lift(x, y))]); }
  for (const i of G.it) L.push([i.y * 16 + 6, () => { const b = Math.sin(t * 5 + i.x) > 0 ? 1 : 0; px(g, 'rgba(38,48,130,.3)', i.x * 16 + 3, i.y * 16 + 13, 10, 2); const e = born[I(i.x, i.y) + i.k], z = e < .4 ? rd(abs(Math.sin(e * 11)) * (1 - e / .4) * 14) : 0; g.drawImage(i.k === 'fruit' && (ar === 'candy' || ar === 'choc') ? SWEETA(i.v) : item(i.k, i.v), i.x * 16, i.y * 16 - 1 - b - z); if (i.k !== 'skull' && i.k !== 'fruit' && (t * 1.3 + i.x * .37 + i.y * .21) % 2 < .12) { px(g, '#fff', i.x * 16 + 10, i.y * 16 + 1, 1, 5); px(g, '#fff', i.x * 16 + 8, i.y * 16 + 3, 5, 1); } }]);
  for (const c of G.ct) L.push([c.ry * 16 + 10, () => { px(g, 'rgba(38,48,130,.3)', rd(c.rx * 16), rd(c.ry * 16) + 13, 16, 3); if (c.k === 1) putTile(g, c.c, c.v, rd(c.rx * 16), rd(c.ry * 16) - 1); else g.drawImage(c.k === 2 ? BALLA((c.rx + c.ry) * 2.5 & 1) : c.k === 3 ? rollA((c.rx + c.ry) * 2.5 & 1) : CARTA(TH), rd(c.rx * 16) - 1, rd(c.ry * 16) - 2); }]);
  for (let y = 1; y < GH - 1; y++) for (let x = 1; x < GW - 1; x++) if (G.g[I(x, y)]) { if (y < GH - 2 && !G.g[I(x, y + 1)]) { px(g, 'rgba(32,30,96,.2)', x * 16, y * 16 + 16, 16, 2); px(g, 'rgba(32,30,96,.1)', x * 16, y * 16 + 18, 16, 2); } if (x < GW - 2 && !G.g[I(x + 1, y)]) px(g, 'rgba(32,30,96,.12)', x * 16 + 16, y * 16 + 2, 2, 14); } // blocks stand on the floor
  if (save.con && !G.demo) px(g, 'rgba(16,18,58,.3)', 16, 16, MX * 16, MY * 16); // contrast mode: a darker floor
  sorted3(G, L, g, t); venueSort(G, L, g, t); ghosts4(G, L, g, t, dt);
  for (const b of G.b) L.push([b.ry * 16 + 8 + (b.z ? 60 : 0), () => { if (dt > 0 && !b.z && Math.random() < .3) V.parts.push({ x: b.rx * 16 + 12, y: b.ry * 16 - 2, vx: rnds(30), vy: -20 - rnd(24), c: ['#fff', '#ffe23d', '#ff8a2b'][rnd(3)], t: .22, s: 1, gr: 60 }); const f = (t * (b.t < .8 ? 14 : 5) | 0) & 1, s = bombArt(b.k, f), X = rd(b.rx * 16) - 1, Y = rd(b.ry * 16) - 2; px(g, 'rgba(38,48,130,.35)', X + 3, Y + 15, 12, 3); g.drawImage(b.t < .5 && f ? white(s) : s, X, Y - rd((b.z || 0) * 16)); }]);
  if (G.ar === 'carrot') for (let i = 0; i < N; i++) if (G.bed[i] === CAR) L.push([(i / GW | 0) * 16 + 5, () => g.drawImage(BED(CAR, (t * 2 + i % 5 | 0) % 4 === 0 ? 1 : 0), i % GW * 16, (i / GW | 0) * 16)]);
  if (G.sn && save.con && !G.demo) for (let s = G.sn.s, i = s.length - 1; i >= 0; i--) { const p = s[i], q = s[i + 1] || p, kk = Math.min(1, G.sn.p / G.sn.m), im = snakeArt(i === 0 ? 'h' : i === s.length - 1 ? 't' : 'b', i ? 0 : G.sn.d || 0, i ? i : 0); g.drawImage(rim(im, RIMF), rd((q[0] + (p[0] - q[0]) * kk) * 16) - 4, rd((q[1] + (p[1] - q[1]) * kk) * 16) - 6); }
  if (G.sn) { const s = G.sn.s; for (let i = s.length - 1; i >= 0; i--) { const p = s[i], q = s[i + 1] || p, kk = Math.min(1, G.sn.p / G.sn.m), X = (q[0] + (p[0] - q[0]) * kk) * 16 - 2, Y = (q[1] + (p[1] - q[1]) * kk) * 16 - 4; L.push([Y + (i ? 12 : 15), () => { px(g, 'rgba(38,48,130,.3)', rd(X) + 3, rd(Y) + 17, 14, 3); const im = snakeArt(i === 0 ? 'h' : i === s.length - 1 ? 't' : 'b', i ? 0 : G.sn.d || 0, i ? i : (t * 3 | 0) % 3 === 0 ? 1 : 0); g.drawImage(G.sn.belly && (t * 12 | 0) & 1 ? white(im) : im, rd(X), rd(Y)); }]); } }
  for (const a of G.a) if (a.hp > 0) L.push([a.ry * 16 + (G.evOn('zero') && a.gh > 0 ? 25 : 9), () => {
    const X = rd(a.rx * 16) - 1, zg = G.evOn('zero') && a.gh > 0, lz = rd(a.rz || 0) + (zg ? 5 + rd(Math.sin(t * 3 + a.id) * 2) : 0), pet = petOf(a), mz = pet ? pet === 'bee' ? 13 + rd(Math.sin(t * 7) * 1.5) : 9 : 0, Y0 = rd(a.ry * 16) - 9 - lz, Y = Y0 - mz, won = !a.bot && G.over && (G.over.ok || G.over.w === a.slot || G.gm === 'boss' && G.over.w >= 0), f = won ? 'w' + ((t * 5 | 0) & 1) : !a.bot && a.inv > 0 && !a.sh ? (a.mv ? (t * 10 | 0) % 4 : 'x') : a.mv && !a.fz ? (t * 10 + a.id | 0) % 4 : !a.bot && (t + a.id * .7) % 2.6 < .13 ? 'b' : !a.bot && (t * 1.5 + a.id * .3) % 2 < 1 ? 'i' : 0, im = a.el === 2 && BOSSK[a.bot] ? BOSSA(a.bot, (t * (a.mv ? 7 : 3) | 0) & 1, a.hp < 4) : a.ck > 0 ? CHICKA(a.dir === 3 ? 1 : 0, (t * 8 | 0) & 1) : hero(heroKey(a), won ? 2 : a.dir, pet && !won && f !== 'x' && f !== 'b' && f !== 'i' ? 0 : f, a.el || a.kg ? 1 : 0), tiny = G.evOn('tiny') && a.el < 2, rc = rimCol(G, a, me), put = (m, R) => { const D = (q, x, y, w = q.width, h = q.height) => { if (!R) return g.drawImage(q, x, y, w, h); const kx = w / q.width, ky = h / q.height, r = rim(q, rc); g.drawImage(r, rd(x - 2 * kx), rd(y - 2 * ky), rd(r.width * kx), rd(r.height * ky)); }; if (a.el === 2 && BOSSK[a.bot]) D(m, X - 13, Y - 22); else if (a.el === 2) D(m, X - 9, Y - 24, 36, 48); else if (tiny) { m.gear ? D(FULLA(m), X - 3, Y, 23, 24) : D(m, X + 3, Y + 8, 12, 16); } else if (G.evOn('big') && !(a.ck > 0)) { if (!m.ox) D(m, X, Y); else if (!R) { const q = m.oy + 11; g.drawImage(m, 0, q, HW, HH - q, X - m.ox, Y + 11, HW, HH - q); } if (m.gear) { const h = HEADA(m); D(h, X - 27, Y + 13 - h.height * 2, 72, h.height * 2); } else D(HEADA(m), X - 9, Y - 15, 36, 32); } else if (R) HIRIM(g, m, X - (pet ? DX[a.dir] * 3 : 0), Y, t, rc); else HI(g, m, X - (pet ? DX[a.dir] * 3 : 0), Y, t); }; // R: only the coloured outline of the contrast mode
    if ((V.many && !a.bot || G.pnt && a.slot >= 0) && G.gm !== 'soccer') { px(g, INK, X + 1, Y0 + 20, 16, 5); px(g, (G.pnt ? PAINTC : SEATS)[a.slot % 10], X + 2, Y0 + 21, 14, 3); }
    if (G.gm === 'soccer') { const c = a.tm === 1 ? '#ff3d5e' : '#2f7fe6'; px(g, INK, X, Y + 19, 18, 6); px(g, c, X + 1, Y + 20, 16, 4); }
    px(g, 'rgba(38,48,130,.35)', X + 3 - (a.el === 2 ? 9 : pet ? 3 : 0), Y0 + 21 + (a.el === 2 || pet ? 0 : 1) + lz, a.el === 2 ? 30 : pet ? 18 : 12, 3); if (a === me) feet(g, X, Y0 + 3 + lz, t, rc); else if (V.loc && !a.bot) feet(g, X, Y0 + 3 + lz, t, rc, SEATS[a.slot]); const ride = R => { const m = PETA(pet, a.dir, a.mv || pet === 'bee' ? (t * (pet === 'bee' ? 18 : 9) | 0) & 1 : 0), y = Y0 + 2 - (pet === 'bee' ? mz - 9 : 0); if (R) return g.drawImage(rim(m, rc), X - 6, y - 2); g.drawImage(a.inv > 0 && (t * 16 | 0) & 1 ? white(m) : m, X - 4, y); }; if (rc && !(a.gh > 0 && !zg)) { if (pet) ride(1); put(im, 1); } if (pet && a.dir !== 2) ride(); if (dt > 0 && a.mv && Math.random() < dt * 7) V.parts.push({ x: X + 9 + rnds(6), y: Y0 + 22, vx: -DX[a.dir] * 16, vy: -6, c: '#ffffff', t: .28, s: 2, gr: -10 });
    if (G.pc.length + G.tet.length && !a.bot && inZone(G, a)) { if ((t * 9 | 0) & 1) { px(g, INK, X + 5, Y - 15, 8, 14); px(g, '#ff2447', X + 6, Y - 14, 6, 12); px(g, '#fff', X + 8, Y - 12, 2, 5); px(g, '#fff', X + 8, Y - 6, 2, 2); } } if (V.loc && !a.bot) V.mk[a.slot] = [X, Y - (tiny ? -6 : G.evOn('big') ? 14 : 0)]; if (a === me) { V.myx = X; V.myy = Y - (G.pc.length + G.tet.length && inZone(G, a) ? 14 : 0) - (tiny ? -6 : G.evOn('big') ? 14 : 0); }
    if (a.inv > 0 && (t * 16 | 0) & 1) put(white(im)); else { if (a.gh > 0 && !zg) g.globalAlpha = .55; put(im); g.globalAlpha = 1; }
    if (a.star > 0) { for (let i = 0; i < 4; i++) px(g, LITE[(i + (t * 12 | 0)) % 5], X + 8 + rd(Math.cos(t * 7 + i * 1.57) * 11), Y + 12 + rd(Math.sin(t * 7 + i * 1.57) * 9), 3, 3); }
    if (pet && a.dir === 2) ride();
    if (a.fz > 0 && !a.ic) stars(g, X, Y - (im.ox ? 5 : 0), t); if (a.fz > 0 && a.ic) { px(g, 'rgba(120,225,255,.6)', ...(im.ox ? [X - 2, Y - 4, 21, 28] : [X + 1, Y + 3, 16, 20])); px(g, '#fff', X + 3, Y + 5, 2, 7); px(g, '#fff', X + 6, Y + 5, 1, 3); }
    if (a.sh) { g.strokeStyle = (t * 6 | 0) & 1 ? '#5cf2ff' : '#ffffff'; im.ox ? g.strokeRect(X - 3.5, Y - 5.5, 24, 30) : g.strokeRect(X - .5, Y + 1.5, 18, 21); }
    if (a.cu > 0) px(g, '#8dff6a', X + 4 + ((t * 9 | 0) % 8), Y - 1 - ((t * 7 | 0) % 4), 2, 2);
    if (a.el === 1) for (let i = 0; i < a.hp; i++) { px(g, INK, X + 1 + i * 6, Y - 5, 6, 4); px(g, '#ff2d55', X + 2 + i * 6, Y - 4, 4, 2); }
  }]);
  for (const a of G.a) if (a.hp <= 0 && a.gw && !a.bot) L.push([a.ry * 16 + 40, () => { // knocked out, riding the wall
    const X = rd(a.rx * 16) - 1, Y = rd(a.ry * 16) - 9 - rd(Math.sin(t * 5 + a.id) * 1.4); px(g, 'rgba(29,27,69,.4)', X + 2, Y + 23, 14, 3); HI(g, hero(heroKey(a), a.dir, 0), X, Y, t); px(g, INK, X - 1, Y + 14, 20, 10); px(g, a.gc ? '#8d97b8' : '#b45cff', X, Y + 15, 18, 8); px(g, a.gc ? '#c3cce2' : '#eda0ff', X, Y + 15, 18, 2); if (!a.gc) g.drawImage(bombArt('classic', (t * 5 | 0) & 1), X, Y - 19 - ((t * 5 | 0) & 1)); if (a === me) { px(g, '#ff2d55', X, Y + 26, 18, 2); }
  }]);
  L.sort((p, q) => p[0] - q[0]); for (const l of L) l[1]();
  for (const q of V.tinks) if ((q.t -= dt) > 0 && G.at(q.x, q.y)) { const o = rd(Math.sin(q.t * 60) * q.t * 4); putTile(g, H, 0, q.x * 16 + o, q.y * 16); g.globalAlpha = Math.min(.85, q.t * 2.2); px(g, '#fff', q.x * 16 + 1 + o, q.y * 16 + 1, 14, 14); g.globalAlpha = 1; } V.tinks = V.tinks.filter(q => q.t > 0);
  zonesOver(G, g, t); over3(G, g, t, dt); if (G.md === 'tut') schoolArt(G, g, t, me);
  for (const a of G.a) { const e = V.emo[a.slot]; if (!e || a.bot || !(a.hp > 0 || a.gw)) continue; if ((e.t -= dt) <= 0) { delete V.emo[a.slot]; continue; } const low = a.ry < 2; g.drawImage(emoArt(e.k), rd(a.rx * 16) + (low ? 17 : 1), rd(a.ry * 16) - (low ? 4 : 29) - (e.t > 1.75 ? 3 : (t * 4 | 0) & 1)); }
  blocks(G, g, G.client || App.paused ? 0 : App.acc || 0); names(G, g);
  // particles
  for (const p of V.parts) {
    p.t -= dt; if (p.t <= 0) continue;
    if (p.smoke) { const q = p.t / p.T, r = rd(p.r * (1.5 - q)); p.x += p.vx * dt; p.y += p.vy * dt; g.globalAlpha = q * .5; px(g, q > .7 ? '#ffe9c4' : '#a9b4d8', rd(p.x) - r, rd(p.y) - r + 1, r * 2, r * 2 - 2); px(g, q > .7 ? '#ffe9c4' : '#a9b4d8', rd(p.x) - r + 1, rd(p.y) - r, r * 2 - 2, r * 2); g.globalAlpha = 1; continue; }
    if (p.conf) { p.x += (p.vx + Math.sin(t * 5 + p.q) * 20) * dt; p.y += p.vy * dt; px(g, p.c, rd(p.x), rd(p.y), (t * 7 + p.q | 0) & 1 ? 4 : 2, 3); continue; }
    if (p.ring === 2) { const r = rd(p.r * (.5 + p.t / p.T)); px(g, '#fff', rd(p.x) - r, rd(p.y) - r + 3, r * 2, r * 2 - 6); px(g, '#fff', rd(p.x) - r + 3, rd(p.y) - r, r * 2 - 6, r * 2); continue; }
    if (p.ring) { const r = p.r * (1 - p.t / p.T); g.fillStyle = '#fff'; for (let i = 0; i < 28; i++) g.fillRect(rd(p.x + Math.cos(i * .2244) * r), rd(p.y + Math.sin(i * .2244) * r), 2, 2); continue; }
    if (p.drop) { const q = p.t / .7, w = Math.max(2, rd(p.drop.width * q)), h = Math.max(2, rd(p.drop.height * q)); g.drawImage(p.drop, rd(p.x - w / 2), rd(p.y - h / 2 + (1 - q) * 6), w, h); continue; }
    if (p.run) { p.x += (p.d === 1 ? 1 : -1) * 105 * dt; const f = (t * 14 | 0) & 1; g.drawImage(PETA(p.run, p.d, f), rd(p.x) - 13, rd(p.y) - 9 - f * 3); continue; }
    if (p.body) { // knocked out: hop and tumble in quarter turns so the pixels stay square
      if (p.t > p.T) { const X = rd(p.x) - 9 + ((t * 30 | 0) & 1), Y = rd(p.y) - 15; g.drawImage(char(p.body), X - (p.body.ox | 0), Y - (p.body.oy | 0)); if ((t * 9 | 0) % 3) { px(g, '#fff', X + 5, Y + 9, 3, 3); px(g, '#fff', X + 11, Y + 9, 3, 3); px(g, INK, X + 6, Y + 10); px(g, INK, X + 12, Y + 10); } if (dt > 0) V.parts.push({ x: X + 9, y: Y, vx: rnds(14), vy: -24, c: '#8d97b8', t: .3, s: 2, gr: -10 }); continue; } // singed, blinking
      const q = 1 - p.t / p.T, X = rd(p.x + p.vx * q), Y = rd(p.y - Math.sin(q * Math.PI) * 26 + q * 6); if (p.t < .15 && (t * 24 | 0) & 1) continue;
      g.save(); g.translate(X, Y); g.rotate((q * 7 | 0) % 4 * Math.PI / 2 * (p.vx < 0 ? -1 : 1)); HI(g, p.body, -9, -12, t); g.restore(); continue;
    }
    if (p.ghost) { if (p.t > .85) continue; const y = rd(p.y - (1 - p.t / .85) * 26); if (p.t > .3 || (t * 20 | 0) & 1) { px(g, INK, p.x - 5, y - 6, 10, 12); px(g, '#fff', p.x - 4, y - 5, 8, 9); px(g, '#fff', p.x - 4, y + 4, 2, 1); px(g, '#fff', p.x + 2, y + 4, 2, 1); px(g, INK, p.x - 2, y - 2, 1, 3); px(g, INK, p.x + 1, y - 2, 1, 3); } continue; }
    p.vy += p.gr * dt; p.x += p.vx * dt; p.y += p.vy * dt; if (p.fl && p.y > p.fl && p.vy > 0) { p.y = p.fl; p.vy *= -.45; p.vx *= .55; } const s = p.t < .15 ? 1 : p.s; px(g, p.c, rd(p.x), rd(p.y), s, s);
  }
  V.parts = V.parts.filter(p => p.t > 0);
  if (G.mod === 'dark' || G.evOn('dark')) darkness(G, g);
  for (const p of V.pops) { p.t += dt; const im = text(p.s, p.c), w = im.width, x = Math.max(4 - Math.min(0, V.ox), Math.min(Math.min(GW * TS, V.w - V.ox) - 4 - w, rd(p.x - w / 2))), y = Math.max(28 - V.oy, rd(p.y - 14 - 22 * (1 - Math.pow(1 - Math.min(1, p.t / .8), 3)))); if (p.t < .85 || (t * 16 | 0) & 1) g.drawImage(im, x, y - (p.t < .08 ? 3 : 0)); }
  V.pops = V.pops.filter(p => p.t < 1.1).slice(-14);
  g.setTransform(1, 0, 0, 1, 0, 0);
  if (V.flash > 0) { V.flash -= dt; if (!V.calm) px(g, 'rgba(255,255,255,.55)', 0, 0, V.w, V.h); }
  if (V.ban) {
    const b = V.ban; b.t += dt; const im = text(b.s, b.c), z = im.width * 2 < V.w - 8 ? 2 : 1, w = im.width * z, h = im.height * z, y = V.hy + 30, col = (b.t * 12 | 0) % 3 === 0 && b.t < .5 ? white(im) : im;
    g.drawImage(col, 0, 0, im.width, im.height, rd((V.w - w) / 2) + (b.t < .16 ? rd((.16 - b.t) * 700) : 0), rd(y - h / 2) - (b.t < .24 && b.t > .16 ? 4 : 0), w, h); if (b.t > 1.2) V.ban = null;
  }
  weather(ar, g, t);
  iris(g, dt); if (V.zoom > 0) { V.zoom -= dt; if (!V.calm) { const q = V.zoom > .06 ? 5 : 2; g.drawImage(V.c, q, q, V.w - q * 2, V.h - q * 2, 0, 0, V.w, V.h); } }
}
function darkness(G, g) {
  const src = [...G.a.filter(a => !a.bot && a.hp > 0).map(a => [a.rx, a.ry, 3.1]), ...G.f.slice(0, 40).map(f => [f.x, f.y, 2.2]), ...G.b.map(b => [b.rx, b.ry, 1.7])];
  for (let y = 2; y < GH * 2 - 2; y++) for (let x = 2; x < GW * 2 - 2; x++) { if (V.cam && (x * 8 + V.ox < -8 || x * 8 + V.ox > V.w || y * 8 + V.oy < 0 || y * 8 + V.oy > V.h)) continue; let m = 0; for (const s of src) { const d = Math.hypot(x / 2 - s[0] - .25, y / 2 - s[1] - .25); m = Math.max(m, s[2] - d); } const a = m > 1 ? 0 : m > .4 ? .35 : m > 0 ? .6 : .86; if (a) px(g, 'rgba(18,14,60,' + a + ')', x * 8, y * 8, 8, 8); }
}
// ---- HUD ----
function hud(G, me, names) {
  const g = V.g, hum = G.a.filter(a => !a.bot), W = Math.min(V.w, 330), x0 = (V.w - W) >> 1;
  px(g, INK, 0, 0, V.w, 24); px(g, '#2f7fe6', 0, 0, V.w, 22); px(g, '#6fb6ff', 0, 0, V.w, 2); for (let i = 0; i < V.w; i += 8) px(g, '#256bcb', i + 4, 2, 4, 20);
  const seats = [...new Map([...(G.hud || []), ...hum].map(a => [a.slot, a])).values()].sort((a, b) => a.slot - b.slot), pos = [x0 + 2, x0 + W - 62, x0 + 62, x0 + W - 122], ps = V.w < 300 ? [2, V.w - 60, 60, V.w - 118] : pos;
  if (hum.length) G.hud = seats.map(a => { const l = hum.find(h => h.slot === a.slot); return l || Object.assign({}, a, { hp: 0 }); });
  V.many = seats.length > 4;
  if (V.many || V.w < 300 && seats.length > 2) { // up to ten players: a row of portraits on both sides of the clock
    const half = Math.ceil(seats.length / 2), sw = Math.max(20, Math.min(40, (Math.min(V.w, 640) - 68) / 2 / half | 0)), L0 = Math.max(1, (V.w - 640) >> 1), sc = sw > 33;
    seats.forEach((a, i) => { const x = i & 1 ? V.w - L0 - sw * ((i >> 1) + 1) : L0 + sw * (i >> 1), live = hum.find(h => h.slot === a.slot && h.hp > 0); px(g, INK, x, 1, sw - 1, 20); px(g, a === me ? '#ffffff' : '#d5e8ff', x + 1, 2, sw - 3, 18); g.save(); g.beginPath(); g.rect(x + 1, 2, 17, 14); g.clip(); px(g, live ? (G.pnt ? PAINTC : SEATC)[a.slot % 10] : '#8d97b8', x + 1, 2, 17, 14); if (!live) g.globalAlpha = .4; HI(g, hero(SKINS[a.skin % SKINS.length].k, 2, 0), x, 6, 0); g.restore(); for (let q = 0; q < Math.min(4, live ? a.hp : 0); q++) px(g, '#ff2d55', x + 2 + q * 4, 17, 3, 2);
      if (sc) { const v = G.md === 'vs' ? G.gm === 'soccer' ? G.s2[(a.tm - 1) & 1] : ['treasure', 'chain', 'paint'].includes(G.gm) ? a.pt < 0 ? 'X' : a.pt || 0 : names && names.w && names.w[a.slot] || 0 : ''; g.drawImage(text(v, INK, 8, null), x + 19, 4); } });
  } else seats.forEach((a, i) => {
    if (i > 3) return; const x = ps[V.loc && i > 1 ? 5 - i : i] + (V.w < 300 && i > 1 ? (i === 2 ? -4 : 4) : 0), live = hum.find(h => h.slot === a.slot && h.hp > 0), nw = 34;
    px(g, INK, x, 2, 56, 18); px(g, a === me ? '#ffffff' : '#d5e8ff', x + 1, 3, 54, 16); px(g, INK, x + 20, 4, nw, 9);
    g.save(); g.beginPath(); g.rect(x + 1, 3, 18, 16); g.clip(); px(g, live ? (G.pnt ? PAINTC : SEATC)[a.slot % 10] : '#8d97b8', x + 1, 3, 18, 16); if (!live) g.globalAlpha = .4; HI(g, hero(SKINS[a.skin % SKINS.length].k, 2, 0), x + 1, 7, 0); g.restore();
    g.drawImage(text(G.md === 'vs' ? String(G.gm === 'soccer' ? G.s2[(a.tm - 1) & 1] : ['treasure', 'chain', 'paint'].includes(G.gm) ? a.pt < 0 ? 'X' : a.pt || 0 : names && names.w && names.w[a.slot] || 0) : String(a.sc).slice(0, 5), '#fff', 8, null), x + 20, 2 + 0);
    for (let q = 0; q < Math.min(6, live ? a.hp : 0); q++) { px(g, '#ff2d55', x + 21 + q * 6, 14, 2, 2); px(g, '#ff2d55', x + 24 + q * 6, 14, 2, 2); px(g, '#ff2d55', x + 21 + q * 6, 15, 5, 2); px(g, '#ff2d55', x + 23 + q * 6, 17, 1, 1); px(g, '#ffb3cc', x + 21 + q * 6, 14); }
    if (G.pnt && G.ko() && !(live || a).out) for (let q = 0; q < (a.lf || 0); q++) { px(g, INK, x + 48 - q * 5, 13, 5, 5); px(g, '#12a5e8', x + 49 - q * 5, 14, 3, 3); } // continues left
  });
  const c = V.w >> 1, left = Math.max(0, G.hot ? Math.ceil(G.hot.t) : G.md === 'vs' ? G.limit - G.t : G.lv && G.lv.g[0] === 'survive' ? G.lv.g[1] - G.t : 200 - G.t), tm = G.md === 'tut' ? Math.min(7, G.tut + 1) + '/7' : G.sudden ? '0:00' : (left / 60 | 0) + ':' + String(Math.floor(left % 60)).padStart(2, '0');
  { for (let i = 0; i < 12; i++) px(g, INK, c - 32 + i, i * 2, 64 - i * 2, 2); for (let i = 0; i < 10; i++) px(g, left < 15 && G.md !== 'tut' && (V.t * 4 | 0) & 1 ? '#ff8f2b' : '#e8274f', c - 30 + i, i * 2, 60 - i * 2, 2); px(g, '#ff7f94', c - 29, 0, 58, 1); }
  if (!G.over && (G.ar === 'carrot' || G.sn)) { // carrots left / snake length, on the awning
    const n = G.sn ? G.sn.s.length : G.bed.reduce((s, b) => s + (b === CAR), 0), im = text(n, '#fff'), X = V.cam ? V.hx + im.width + 14 : V.hx + V.hw - 2 - im.width; px(g, INK, X - 18, V.hy - 1, im.width + 18, 17); g.drawImage(im, X, V.hy + 1); if (G.sn) g.drawImage(snakeArt('h', 2, 0), 2, 1, 16, 18, X - 17, V.hy - 2, 16, 18); else g.drawImage(BED(CAR), X - 17, V.hy - 1);
  }
  const ti = text(tm, '#fff'); g.drawImage(ti, c - (ti.width >> 1), 5);
  if (G.md === 'tut' && !G.over) { const im = text(LESSONS[Math.min(6, G.tut)], '#ffe23d'); px(g, INK, c - (im.width >> 1) - 2, V.hy - 1, im.width + 4, 13); g.drawImage(im, c - (im.width >> 1), V.hy - 1); }
  if (G.md === 'run' && G.lv && !G.over) { const s = G.stat, q = G.lv.g, v = q[0] === 'survive' ? Math.min(q[1], G.t | 0) : Math.min(q[1], s[q[0]] || 0), im = text(G.ph === 4 ? 'Добей босса!' : q[2] + ' ' + v + '/' + q[1], '#ffe23d'); px(g, INK, c - (im.width >> 1) - 2, V.hy - 1, im.width + 4, 13); g.drawImage(im, c - (im.width >> 1), V.hy - 1); }
  if (me && me.hp > 0) {
    const st = [['bomb', me.mb], ['fire', me.r], ['speed', Math.max(1, rd((me.sp - 4.3) / .45) + 1)], ['brick', me.br], [GDA(me.tool, 1), me.tn]], ico = s => typeof s[0] === 'string' ? item(s[0], 0) : s[0];
    if (me.mt) st.push([PETI(petOf(me)), me.mc > 0 ? '..' : 'E']);
    const im = bombArt(me.bt, 0);
    if (V.below || V.ox < 34) { const y = Math.min(V.h - 19, V.hy + V.hh + 2), n = st.length, w = n * 34 + 22, x = (V.w - w) >> 1; px(g, INK, x - 3, y - 1, w + 6, 19); px(g, '#fff', x - 2, y, w + 4, 17); g.drawImage(im, x, y - 1); st.forEach((s, i) => { g.drawImage(ico(s), x + 22 + i * 34, y); g.drawImage(text(s[1], INK, 8, null), x + 37 + i * 34, y + 2); }); }
    else { const x = Math.max(3, V.ox - 47), y = V.hy + 20; const hh = 23 + st.length * 17; px(g, INK, x, y, 32, hh); px(g, '#fff', x + 1, y + 1, 30, hh - 2); g.drawImage(im, x + 7, y + 2); st.forEach((s, i) => { g.drawImage(ico(s), x + 1, y + 21 + i * 17); g.drawImage(text(s[1], INK, 8, null), x + 17, y + 24 + i * 17); }); }
    if (me.hp === 1 && !G.over) { const o = (V.t * 3 | 0) & 1; g.globalAlpha = .35 + o * .3; for (const [x, y, w, h] of [[0, 24, 3, V.h], [V.w - 3, 24, 3, V.h], [0, V.h - 3, V.w, 3]]) px(g, '#ff2447', x, y, w, h); g.globalAlpha = 1; }
    if (me.st > 2) { const m = Math.min(5, 1 + (me.st / 3 | 0)), im2 = text('КОМБО ×' + m, (V.t * 8 | 0) & 1 ? '#5cf2ff' : '#fff'); g.drawImage(im2, c - (im2.width >> 1), V.hy + V.hh - (G.evk || G.gm === 'hot' || me.sty > 250 ? 28 : 14)); }
  }
  hud3(G, g, me, c); modesHud(G, g, me, c); if (V.cam && !G.demo) minimap(G, g, me);
  if (me && me.hp <= 0 && me.gw && !G.over) { const im = text(me.rv || PARTY(G.gm) ? 'Мешай остальным!' : 'Попади бомбой и вернёшься!', '#ff9cf5'); px(g, INK, c - (im.width >> 1) - 3, V.hy + V.hh - 16, im.width + 6, 13); g.drawImage(im, c - (im.width >> 1), V.hy + V.hh - 16); }
  if (G.cd > 0 && G.cd < 90) { const im = text(Math.min(3, Math.ceil(G.cd)), '#ffe23d'), z = 6; g.drawImage(im, 0, 0, im.width, im.height, c - im.width * z / 2 | 0, V.hy + rd(V.hh * (V.loc ? .52 : .4)), im.width * z, im.height * z); legend(g, c); if (G.md === 'run' && G.lv) { const a = text(G.lv.n, '#fff'), b = text('Цель: ' + G.lv.g[2], '#5cf2ff'); const m = G.mod && text('Сюрприз: ' + MODS[G.mod].n, '#ffb3cc'); px(g, INK, 0, V.hy + 22, V.w, m ? 46 : 32); g.drawImage(a, c - (a.width >> 1), V.hy + 25); if (m) g.drawImage(m, c - (m.width >> 1), V.hy + 53); g.drawImage(b, c - (b.width >> 1), V.hy + 39); } }
}

// portraits, name tags and foot marks of ten seats
const SEATC = ['#ffd4e2', '#c9f7d3', '#fff0b0', '#dccbff', '#ffd9b8', '#c4f3f7', '#eef2ff', '#ffc4c4', '#c9d6ff', '#e6d3bd'], SEATS = ['#ff3d7f', '#2fbf4a', '#ffc21f', '#a04be0', '#ff7a2f', '#1fc4d6', '#f4f7ff', '#c4252f', '#3d63e8', '#8a5a3c'], SEATN = ['#ffb3cc', '#8dff6a', '#ffe23d', '#deb0ff', '#ffa14d', '#5cf2ff', '#ffffff', '#ff8093', '#b7c4ff', '#e8c39a'];
function minimap(G, g, me) { // two pixels a cell, only when the arena does not fit the screen
  const under = me && me.x * 16 + V.ox > V.w - GW * 2 - 40 && me.y * 16 + V.oy < GH * 2 + 50, X = under ? 5 : V.w - GW * 2 - 5, Y = 27, th = THEME[look(G)], dot = (o, c, s) => px(g, c, X + rd(o.x * 2) + (s > 2 ? -1 : 0), Y + rd(o.y * 2) + (s > 2 ? -1 : 0), s, s); g.globalAlpha = .88; px(g, INK, X - 2, Y - 2, GW * 2 + 4, GH * 2 + 4); px(g, th.a, X, Y, GW * 2, GH * 2);
  for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) { const c = G.g[I(x, y)], h = G.gl[I(x, y)] === 3; if (c || h) px(g, h && !c ? '#10143c' : c === H ? th.wd : c === D ? '#3a3f6b' : c === S ? '#d9a15c' : '#ff8a5c', X + x * 2, Y + y * 2, 2, 2); }
  g.globalAlpha = 1; for (const q of G.pc) for (const [x, y] of q.c) if ((V.t * 6 | 0) & 1) px(g, '#ff2447', X + x * 2, Y + y * 2, 2, 2); for (const i of G.it) if (['egg', 'cup', 'gem', 'star'].includes(i.k)) dot(i, '#fff', 2); for (const c of G.ct) if (c.k === 2) dot(c, '#fff', 3); for (const b of G.b) if ((V.t * 5 | 0) & 1) dot(b, INK, 2); for (const f of G.f) dot(f, '#ff9a2b', 2);
  for (const a of G.a) if (a.hp > 0) { if (a.bot) dot(a, G.pnt && a.slot >= 0 ? PAINTC[a.slot % 10] : G.hot && G.hot.id !== a.id ? '#fff' : '#ff2447', a.el === 2 || hotUp(G, a) ? 4 : 2); else { dot({ x: a.x - .1, y: a.y - .1 }, a === me && (V.t * 4 | 0) & 1 ? '#fff' : INK, 4); dot(a, G.gm === 'soccer' ? a.tm === 1 ? '#ff3d5e' : '#2f7fe6' : SEATS[a.slot % 10], 2); } }
  g.strokeStyle = '#ffffff'; g.strokeRect(X + Math.max(0, -V.ox / 8 | 0) + .5, Y + Math.max(0, (26 - V.oy) / 8 | 0) + .5, Math.min(GW * 2, V.w / 8 | 0) - 1, Math.min(GH * 2, V.mvw / 8 | 0) - 1);
}
