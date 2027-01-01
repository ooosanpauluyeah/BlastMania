// The living menu: a logo that gets blown up and rebuilt, and a tiny chase scene with the player's hero
const LOGO = { l: null, f: -1, t0: 0, p: [], hue: 0 }, LCOL = ['#ff4664', '#ffd02e', '#40cf5e', '#35d0ee', '#ff8a2b'];
const LW = 116, LH = 66, LCYC = 8.5;
function letter(ch, c) { // chunky sprite: colour, highlight, four pixels of depth, snow in winter
  return memo('lt' + ch + c + (fontOK ? 1 : 0) + SEASON, 24, 28, g => {
    const y = 3; for (let k = 4; k > 0; k--) g.drawImage(text(ch, INK, 16, INK), 0, y + k); g.drawImage(text(ch, LCOL[c], 16, INK), 0, y); const w = text(ch, '#ffffff', 16, null); g.globalAlpha = .5; g.drawImage(w, 0, 0, w.width, 9, 0, y, w.width, 9); g.globalAlpha = 1;
    if (SEASON) { const d = g.getImageData(0, 0, 24, 28).data; for (let x = 1; x < 20; x++) for (let q = 0; q < 14; q++) if (d[(q * 24 + x) * 4 + 3]) { if (q < 12) { px(g, '#ffffff', x, q - 1 - (x % 5 === 2 ? 1 : 0), 1, 2 + (x * 7 % 2)); } break; } }
  });
}
function drawLogo() {
  const el = $('.logo'); if (!el) return; const [c, g] = cv(LW, LH);
  LOGO.l = []; ['BLAST', 'MANIA'].forEach((w, r) => [...w].forEach((ch, i) => LOGO.l.push({ ch, x: 11 + i * 18 + r * 2, y: 8 + r * 24 + (i & 1 ? 2 : 0), n: i + r * 2, k: i + r * 5, c: (i + r * 2) % 5 })));
  LOGO.c = c; LOGO.g = g; LOGO.f = -1; c.className = 'px lg'; const h = document.createElement('h1'); h.setAttribute('aria-label', 'BLAST MANIA'); h.append(c); el.style.background = SEAC[1]; el.replaceChildren(h); logoTick();
}
const back = q => { const u = q - 1; return 1 + 2.7 * u * u * u + 1.7 * u * u; };
function logoTick() {
  if (!LOGO.l || !LOGO.c.isConnected) return; const f = V.t * 30 | 0; if (f === LOGO.f) return; const dt = LOGO.f < 0 ? 0 : Math.min(.1, (f - LOGO.f) / 30); LOGO.f = f;
  const g = LOGO.g, T = V.calm ? 2 : V.t - LOGO.t0, cy = T < 1.6 ? -1 : (T - 1.6) % LCYC, B = 4.2; for (let y = 0; y < LH; y += 3) for (let x = 0; x < LW; x += 3) px(g, ((Math.atan2(y - 34, x - 58) / Math.PI * 9 + (V.calm ? 0 : V.t * .9)) % 2 + 2) % 2 < 1 ? SEAC[0] : SEAC[1], x, y, 3, 3); // B: the moment of the blast inside a cycle
  const n = T < 1.6 ? 0 : Math.floor((T - 1.6) / LCYC) + (cy > B ? 1 : 0); if (n !== LOGO.hue) { if (n > LOGO.hue && !V.calm) { for (let i = 0; i < 46; i++) LOGO.p.push({ x: 58, y: 48, vx: rnds(190), vy: -20 - rnd(110), c: i % 3 ? LCOL[rnd(5)] : '#fff', t: .5 + Math.random() * .7, s: 1 + rnd(3) }); } LOGO.hue = n; }
  if (SEA) for (let i = 0; i < 14; i++) { px(g, INK, 3 + i * 8, 0, 4, 4); px(g, (i + (V.t * 3 | 0)) % 3 ? lites(SAR)[i % 5] : '#fff', 4 + i * 8, 1, 2, 2); }
  for (const l of LOGO.l) {
    let x = l.x, y = l.y, rot = 0, flash = 0;
    if (T < 1.6) { const q = Math.min(1, Math.max(0, (T - l.k * .07) / .55)); y = l.y - rd((1 - q) * 74) - (q >= 1 ? rd(Math.max(0, Math.sin((T - l.k * .07 - .55) * 14)) * Math.max(0, 5 - (T - l.k * .07 - .55) * 14)) : 0); flash = q > .9 && q < 1; }
    else if (!V.calm) {
      y -= rd(Math.sin(V.t * 3.2 - l.n * .7) * 1.3);
      if (cy < 2 && cy > .2) { const hop = Math.max(0, Math.sin((cy - .2) * 5 - l.n * .55)); if ((cy - .2) * 5 - l.n * .55 < Math.PI && (cy - .2) * 5 > l.n * .55) y -= rd(hop * 6); }
      if (cy > B - 1 && cy < B) { x += rd(rnds(2)); } // trembling before the blast
      if (cy >= B && cy < B + 1.9) { // thrown apart, tumbling, then snapping back
        const q = cy - B, dx = l.x + 9 - 58, dy = l.y + 12 - 52, a = Math.min(1, q / .5), out = 1 - (1 - a) * (1 - a), k = q < .85 ? out : 1 - back(Math.min(1, (q - .85 - l.k * .04) / .5 > 0 ? (q - .85 - l.k * .04) / .5 : 0));
        x += rd(dx * 1.15 * k); y += rd((dy * .7 - 12) * k + (q < .85 ? q * q * 12 : 10 * k)); rot = k > .12 ? (q * 9 + l.k | 0) % 4 : 0; flash = q < .1;
      }
    }
    const im = letter(l.ch, (l.c + LOGO.hue) % 5), s = flash ? white(im) : im;
    if (rot) { g.save(); g.translate(x + 9, y + 12); g.rotate(rot * Math.PI / 2); g.drawImage(s, -9, -12); g.restore(); } else g.drawImage(s, x, y - 3);
  }
  if (cy > 1.6 && cy < B) { // the bomb rolls in on its own feet
    const q = Math.min(1, (cy - 1.6) / 1.5), X = rd(-16 + q * 65), hop = q < 1 ? rd(abs(Math.sin(cy * 13)) * 4) : 0, hot = cy > B - .9 && (cy * 14 | 0) & 1, im = bombArt('classic', (cy * 8 | 0) & 1), z = hot ? 1 : 0; px(g, 'rgba(29,27,69,.45)', X + 3, 63, 13, 2);
    g.drawImage(hot ? white(im) : im, X - z, 46 - hop - z, 18 + z * 2, 18 + z * 2); px(g, '#fff', X + 6, 54 - hop, 2, 3); px(g, '#fff', X + 11, 54 - hop, 2, 3); px(g, INK, X + 7, 55 - hop, 1, 2); px(g, INK, X + 12, 55 - hop, 1, 2); if (SEA) g.drawImage(HATS[SEA](), X + 1, 41 - hop); LOGO.p.push({ x: X + 15, y: 46 - hop, vx: rnds(30), vy: -20 - rnd(20), c: ['#fff', '#ffe23d', '#ff8a2b'][rnd(3)], t: .22, s: 1 });
  }
  if (cy >= B && cy < B + .45) { const q = (cy - B) / .45, r = rd(8 + q * 60); if (q < .4) for (const [a, b] of [['#ff4d3d', 20], ['#ff9a2b', 15], ['#ffe85c', 10], ['#fff', 5]]) { const R = rd(b * (1 + q)); px(g, a, 58 - R, 54 - R + 3, R * 2, R * 2 - 6); px(g, a, 58 - R + 3, 54 - R, R * 2 - 6, R * 2); } for (let i = 0; i < 40; i++) px(g, i & 1 ? '#ffd02e' : '#ff4664', rd(58 + Math.cos(i * .157) * r), rd(54 + Math.sin(i * .157) * r), 2, 2); }
  for (const p of LOGO.p) { p.t -= dt; p.vy += 190 * dt; p.x += p.vx * dt; p.y += p.vy * dt; if (p.t > 0) px(g, p.c, p.x | 0, p.y | 0, p.s, p.s); } LOGO.p = LOGO.p.filter(p => p.t > 0).slice(-120);
}
// ---- the chase: hero runs, drops a bomb, the bot regrets it ----
const STAGE = { c: null, t0: 0, n: 0, p: [] };
function stageInit() { const el = $('.stage'); if (!el) return; const [c, g] = cv(150, 54); c.className = 'px'; c.setAttribute('aria-hidden', 'true'); el.replaceChildren(c); STAGE.c = c; STAGE.g = g; STAGE.f = -1; }
function stageTick() {
  if (!STAGE.c || !STAGE.c.isConnected) return; const f = V.t * 30 | 0; if (f === STAGE.f) return; const dt = STAGE.f < 0 ? 0 : Math.min(.1, (f - STAGE.f) / 30); STAGE.f = f;
  const g = STAGE.g, L = 9.4, A = V.calm ? 5.2 : V.t - STAGE.t0, t = A % L, n = A / L | 0, bot = BOTMIX[(n + STAGE.n) % BOTMIX.length], me = SKINS[save.skin].k, wk = (V.t * 10 | 0) % 4, th = THEME[SAR];
  g.setTransform(1, 0, 0, 1, 0, 10); for (let y = -1; y < 3; y++) for (let x = 0; x < 10; x++) { px(g, (x + y) & 1 ? th.a : th.b, x * 16 - 4, y * 16 - 4, 16, 16); px(g, th.l, x * 16 - 4, y * 16 - 4, 16, 1); px(g, th.gr, x * 16 + 11, y * 16 - 4, 1, 16); }
  putTile(g, S, 1, 4, -3, SAR); putTile(g, H, 0, 20, -3, SAR); putTile(g, S, 2, 112, -3, SAR); putTile(g, H, 0, 128, -3, SAR);
  const sh = (x, w = 12) => px(g, 'rgba(38,48,130,.3)', x + 3, 38, w, 3), put = (im, x, y) => { sh(x); HI(g, im, x, y, V.t); }, B = 76;
  const ride = n & 1 ? PETK[(n >> 1) % 5] : '', rider = (d, fr, x, y) => { if (!ride) return put(hero(me, d, fr), x, y); const p = PETA(ride, d, (V.t * 9 | 0) & 1); sh(x); if (d !== 2) g.drawImage(p, x - 4, y + 2); HI(g, hero(me, d, d === 2 ? fr : 0), x - DX[d] * 3, y - 9, V.t); if (d === 2) g.drawImage(p, x - 4, y + 2); };
  if (t < 3.6) { // running right
    const hx = t < 2.2 ? -20 + t * 52 : Math.min(122, 94 + (t - 2.2) * 40), bx = t < 2.9 ? rd(-64 + t * 46) : 69; if (t > 1.75) { sh(B - 9); g.drawImage(bombArt(save.bomb, (t * 10 | 0) & 1), B - 9, 22); }
    put(hero(bot, 1, t < 2.9 ? wk : 0), rd(bx) - 12, 16); if (t > 2.9) { px(g, INK, 62, 2, 6, 12); px(g, '#ffd02e', 63, 3, 4, 6); px(g, '#ffd02e', 63, 11, 4, 2); }
    rider(hx >= 122 ? 3 : 1, hx >= 122 ? 0 : wk, rd(hx), 16);
  } else if (t < 5.6) {
    const q = t - 3.6; if (q < .1 && !STAGE.bm) { STAGE.bm = 1; for (let i = 0; i < 40; i++) STAGE.p.push({ x: B, y: 30, vx: rnds(150), vy: -rnd(110), c: ['#fff', '#ffe23d', '#ff8a2b', '#ff4d6d'][i % 4], t: .3 + Math.random() * .6, s: 1 + rnd(3) }); } if (q > .5) STAGE.bm = 0;
    if (q < .45) for (let x = 0; x < 3; x++) flame(g, B - 24 + x * 16, 22, x === 1 ? 0 : 1, 'classic', Math.max(.2, 1 - q * 2));
    if (q < .8) { g.save(); g.translate(rd(58 - q * 30), rd(28 - Math.sin(q / .8 * Math.PI) * 30)); g.rotate((q * 9 | 0) % 4 * -Math.PI / 2); g.drawImage(hero(bot, 2, 0), -9, -12); g.restore(); } else put(CHICKA(0, (t * 7 | 0) & 1), 28, 16);
    rider(2, 'w' + ((t * 6 | 0) & 1), 122, 16 - ((t * 6 | 0) & 1) * 2);
  } else { const q = t - 5.6, hx = rd(122 - Math.max(0, q - .3) * 56); put(CHICKA(q < .4 ? 0 : 1, wk & 1), rd(28 - Math.max(0, q - .2) * 62), 16); rider(3, q < .3 ? 0 : wk, hx, 16); }
  for (const p of STAGE.p) { p.t -= dt; p.vy += 170 * dt; p.x += p.vx * dt; p.y += p.vy * dt; if (p.t > 0) px(g, p.c, p.x | 0, p.y | 0, p.s, p.s); } STAGE.p = STAGE.p.filter(p => p.t > 0);
}
const MICO = { local: () => COOPA(), school: () => tile(S, 0, 'market'), host: () => hero('milk', 2, 0), map: () => item('cup', 0), solo: () => hero(SKINS[save.skin].k, 2, 0).gear ? ICONA(SKINS[save.skin].k) : hero('milk', 2, 0), gearup: () => bombArt('jump', 0), help: () => GDA('spring', 0, 0) };

const COOPA = () => memo('coop', 26, 22, g => { const P = PP(g); // a monitor and two people in front of it
  P(INK, [2, 0, 22, 15], [10, 15, 6, 2]); P('#e9f4ff', [3, 1, 20, 1]); P('#9fb2da', [3, 2, 20, 12]); P('#3d8bff', [4, 2, 18, 11]); P('#7fd0ff', [4, 2, 18, 3]); P('#2fbf71', [4, 10, 18, 3]);
  P('#ffd02e', [11, 4, 4, 4]); P('#ff4d3d', [12, 3, 2, 6], [10, 5, 6, 2]); P('#ffffff', [12, 5, 2, 2]);
  for (const [x, c, l] of [[2, '#2b2d55', '#565c94'], [15, '#2b2d55', '#565c94']]) { P('#ffffff', [x + 1, 9, 7, 1], [x, 10, 9, 6], [x - 1, 16, 11, 6]); P(c, [x + 2, 10, 5, 1], [x + 1, 11, 7, 4], [x + 2, 15, 5, 1], [x + 1, 17, 7, 1], [x, 18, 9, 4]); P(l, [x + 2, 11, 2, 1], [x + 1, 18, 2, 1]); }
});
