// The BluePage Studio intro: the studio's own logo animation redrawn in the pixels of the game.
// The page turns, becomes the letters BP, and the camera flies through them into a real battle that stays behind the menu.
// Everything is counted in the units of the original (1080 to a screen height), SU turns them into game pixels
const ST = { on: 0, t: 0, W: 0, H: 0, c: null, g: null, b: null, bg: null, im: null, px: null, last: 0, f: -1, el: null, n: 0 };
const SU = .24, STEND = 12.1, STB = [8, 123, 255], STINK = [17, 25, 37], STY = 87.5;
const STL = [-58, -39, 2, 21].map(v => v / SU), STR = [-43, -2, 17, 58].map(v => v / SU), BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const st32 = ([r, g, b], a = 255) => (a << 24 | b << 16 | g << 8 | r) >>> 0, stMix = (a, b, p) => a.map((v, i) => Math.round(v + (b[i] - v) * p)), mixn = (a, b, p) => a + (b - a) * p;
const bay = (x, y) => (BAY[(y & 3) * 4 + (x & 3)] + .5) / 16;
const STG = { // the letters of the name, 11 by 10
  B: '11111111100 11111111110 11100000111 11100000111 11111111110 11111111110 11100000111 11100000111 11111111110 11111111100', L: '11100000000 11100000000 11100000000 11100000000 11100000000 11100000000 11100000000 11100000000 11111111111 11111111111',
  U: '11100000111 11100000111 11100000111 11100000111 11100000111 11100000111 11100000111 11100000111 11111111111 01111111110', E: '11111111111 11111111111 11100000000 11100000000 11111111110 11111111110 11100000000 11100000000 11111111111 11111111111',
  P: '11111111110 11111111111 11100000111 11100000111 11111111111 11111111110 11100000000 11100000000 11100000000 11100000000', A: '00011111000 00111111100 00111011100 01110001110 01110001110 01111111110 11111111111 11100000111 11100000111 11100000111',
  G: '01111111110 11111111111 11100000111 11100000000 11100011111 11100011111 11100000111 11100000111 11111111111 01111111110', S: '01111111110 11111111111 11100000111 11100000000 11111111110 01111111111 00000000111 11100000111 11111111111 01111111110',
  T: '11111111111 11111111111 00001110000 00001110000 00001110000 00001110000 00001110000 00001110000 00001110000 00001110000', D: '11111111100 11111111110 11100000111 11100000111 11100000111 11100000111 11100000111 11100000111 11111111110 11111111100',
  I: '111 111 111 111 111 111 111 111 111 111', O: '01111111110 11111111111 11100000111 11100000111 11100000111 11100000111 11100000111 11100000111 11111111111 01111111110'
};
const STW = [['BLUEPAGE', 36, 5.14, [0, 15, 30, 45, 60, 75, 90, 105]], ['STUDIO', 55, 5.46, [0, 23, 46, 68, 90, 105]]];
const MARKB = () => memo('bpmark', 23, 18, g => { // the small sign for the menu
  px(g, '#087bff', 0, 0, 3, 18); px(g, '#087bff', 12, 0, 3, 18); for (const [x, y] of [[4, 0], [4, 10], [16, 0]]) [4, 6, 7, 7, 7, 7, 6, 4].forEach((w, i) => px(g, '#087bff', x, y + i, w, 1));
});

// ---------- drawing without smooth edges ----------
function stFill(p, col) { // a shape in screen pixels; col is a colour or a function of the pixel, -1 leaves it alone
  const { W, H, px: b } = ST, fn = typeof col === 'function'; let y0 = 1e9, y1 = -1e9; for (const q of p) { if (q[1] < y0) y0 = q[1]; if (q[1] > y1) y1 = q[1]; }
  y0 = Math.max(0, Math.ceil(y0 - .5)); y1 = Math.min(H - 1, Math.ceil(y1 - .5) - 1);
  for (let y = y0; y <= y1; y++) {
    const Y = y + .5, l = []; for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const a = p[j], c = p[i]; if (a[1] <= Y !== c[1] <= Y) l.push(a[0] + (Y - a[1]) / (c[1] - a[1]) * (c[0] - a[0])); } l.sort((a, c) => a - c);
    for (let i = 0; i + 1 < l.length; i += 2) { const e = Math.min(W, Math.ceil(l[i + 1] - .5)); for (let x = Math.max(0, Math.ceil(l[i] - .5)); x < e; x++) { const v = fn ? col(x, y) : col; if (v !== -1) b[y * W + x] = v; } }
  }
}
function stLine(a, c, col, w = 1, al = 1) { // al < 1 leaves only a part of the pixels
  const { W, H, px: b } = ST, dx = c[0] - a[0], dy = c[1] - a[1]; let t0 = 0, t1 = 1;
  for (const [p, q] of [[-dx, a[0] + w], [dx, W + w - a[0]], [-dy, a[1] + w], [dy, H + w - a[1]]]) { if (!p) { if (q < 0) return; } else { const r = q / p; if (p < 0) t0 = Math.max(t0, r); else t1 = Math.min(t1, r); } } if (t0 > t1) return;
  const n = Math.max(1, Math.ceil(Math.max(abs(dx), abs(dy)) * (t1 - t0))), h = w >> 1;
  for (let i = 0; i <= n; i++) { const t = t0 + (t1 - t0) * i / n, X = Math.floor(a[0] + dx * t) - h, Y = Math.floor(a[1] + dy * t) - h; for (let y = Math.max(0, Y); y < Math.min(H, Y + w); y++) for (let x = Math.max(0, X); x < Math.min(W, X + w); x++) if (al >= 1 || bay(x, y) < al) b[y * W + x] = col; }
}
function stRound(x0, y0, x1, y1, r) { // r: left top, right top, right bottom, left bottom
  const p = [], arc = (cx, cy, q, a) => { for (let i = 0; i <= 14; i++) { const u = a + Math.PI / 2 * i / 14; p.push([cx + q * Math.cos(u), cy + q * Math.sin(u)]); } };
  arc(x0 + r[0], y0 + r[0], r[0], Math.PI); arc(x1 - r[1], y0 + r[1], r[1], -Math.PI / 2); arc(x1 - r[2], y1 - r[2], r[2], 0); arc(x0 + r[3], y1 - r[3], r[3], Math.PI / 2); return p;
}
const stEase = (t, a, b) => { const u = Math.min(1, Math.max(0, (t - a) / (b - a))); return u * u * u * (10 + u * (6 * u - 15)); };

// ---------- the page and the letters ----------
function stPaper(t) {
  const { W, H } = ST, { sin, cos, PI } = Math, ease = (a, b) => stEase(t, a, b), wave = (a, b) => sin(PI * ease(a, b)), blue = st32(STB);
  const k = SU * mixn(Math.min(1, W / SU / 1480), 1, ease(3.2, 4.3)); let ox = W >> 1, oy = H >> 1; ST.px.fill(0xffffffff);
  const at = p => p.map(v => [ox + v[0] * k, oy + v[1] * k]), glint = t > 5.95 && t < 6.6 ? mixn(-110, 130, (t - 5.95) / .65) : 1e9;
  const shape = p => stFill(at(p), glint > 999 ? blue : (x, y) => { const d = x - ox + (y - oy) * .5 - glint; return d > 0 && d < 9 || d > 12 && d < 15 ? 0xffffc46e : blue; });
  const open = ease(1.13, 2.1), fold = ease(2.42, 3.37), hinge = -320 + 320 * open + 320 * fold;
  if (t < 1.28) { const h = 160 * ease(.08, .52) + 7 * wave(.35, .68) - 13 * wave(.5, 1.25), x1 = hinge + 60 + 580 * ease(.45, 1.28) + 24 * wave(.93, 1.27); if (h > .1) shape([[hinge, -h], [x1, -h], [x1, h], [hinge, h]]); return; }
  if (t < 3.37) {
    ox += hinge * k; oy -= 18 * wave(1.3, 3.32) * k;
    const pages = [0, .155, .265, .35, .425, .497, .57, .642, .715, .79, .88, 1, 1.16].map((s, i) => { const q = Math.min(1, Math.max(0, (t - 1.28 - s) / .93)); return { i, p: q * q * (3 - 2 * q) }; }).sort((a, b) => abs(b.p - .5) - abs(a.p - .5));
    for (const { i, p } of pages) {
      const A = p * PI, bend = sin(A), N = 45, top = [], bot = []; let X = 0, Z = 0;
      for (let j = 0; j <= N; j++) {
        const u = j / N; if (j) { const r = A + bend * (.44 - .86 * u + .12 * sin(PI * u + A + i * .37)); X += 640 / N * cos(r); Z += 640 / N * sin(r); }
        const q = 1410 / (1410 - Z), x = X * q, y = -bend * u * (14 + 12 * cos(i * 1.1)), w = 13 * bend * u * u * cos(A + i * .56); top.push([x + w, y - 160 * q]); bot.push([x - w, y + 160 * q]);
      }
      const gx = X * k, gy = (20 + 210 * bend ** 12) * k, gg = gx * gx + gy * gy || 1, tone = u => stMix(STB, u < .54 ? stMix([0, 44, 154], [29, 144, 255], u / .54) : stMix([29, 144, 255], [132, 214, 255], (u - .54) / .46), bend), pal = [0, 1, 2, 3, 4, 5].map(q => st32(tone(q / 5)));
      const ink = (x, y) => { const u = ((x - ox) * gx + (y - oy) * gy) / gg * 5; return pal[Math.max(0, Math.min(5, Math.floor(u + bay(x, y))))]; };
      const part = (a, b) => { const q = at([...top.slice(a, b + 1), ...bot.slice(a, b + 1).reverse()]); stFill(q, ink); if (bend > .12) for (let n = 0, m = q.length - 1; n < q.length; m = n++) stLine(q[m], q[n], 0xffffffff); };
      const v = top.findIndex((q, j) => j > 0 && j < N && (q[0] - top[j - 1][0]) * (top[j + 1][0] - q[0]) < 0); if (v < 0) part(0, N); else { part(0, v); part(v, N); }
    }
    return;
  }
  oy -= rd(STY * ease(4.65, 5.63) * k); const widen = ease(3.43, 4.37), lock = ease(4.49, 5.34), h = 160 + 32 * lock - 12 * wave(3.54, 4.26), L = [], R = [], rad = 37 * widen * (1 - ease(4.49, 4.92));
  if (widen < .001) shape([[-320, -h], [320, -h], [320, h], [-320, h]]);
  else {
    for (let i = 0; i < 4; i++) { const mid = (i - 1.5) * (160 + 38 * widen), half = 80 - 16 * widen; L.push(mixn(mid - half, STL[i], lock)); R.push(mixn(mid + half, STR[i], lock)); }
    const piece = (i, y, z, o = 0) => { const r = mixn(rad, (z - y) / 2, o); shape(stRound(L[i], y, R[i], z, [rad, r, r, rad])); }, b = ease(4.87, 5.36), p = ease(4.72, 5.42);
    piece(0, -h, h); piece(2, -h, h); if (!b) piece(1, -h, h); else { piece(1, -h, -7 * b, b); piece(1, 7 * b, h, b); } piece(3, -h, mixn(h, -7, p), p);
    for (let j = 0; j < 3; j++) { // the drops between the pieces
      const snap = [4.17, 4.01, 4.31][j], q = ease(snap - .61, snap); if (t >= snap + .16) continue; const l = R[j], r = L[j + 1], a = (h - rad) * (1 - .62 * q), c = a * (1 - q), len = ((r - l) / 2 + 1) * (1 - ease(snap, snap + .16));
      const B = [[-2, -a], [1, -c - .16 * (a - c)], [len * .54, -c], [len, -c]], e = []; for (let n = 0; n <= 12; n++) { const u = n / 12, v = 1 - u; e.push([0, 1].map(s => v * v * v * B[0][s] + 3 * v * v * u * B[1][s] + 3 * v * u * u * B[2][s] + u * u * u * B[3][s])); }
      for (const s of [1, -1]) shape([...e, ...e.map(v => [v[0], -v[1]]).reverse()].map(v => [(s > 0 ? l : r) + v[0] * s, v[1]]));
    }
  }
  stName(t);
}
function stName(t) {
  const out = stEase(t, 6.7, 7.48), x0 = (ST.W >> 1) - 58, y0 = (ST.H >> 1) - 21 + 21; if (t < 5.1 || out >= 1) return;
  for (const [w, y, s, xs] of STW) [...w].forEach((ch, i) => {
    const v = stEase(t, s + .026 * i, s + .026 * i + .41), q = Math.round(v * (1 - out) * 5) / 5; if (!q) return; const c = st32(stMix([255, 255, 255], STINK, q)), dy = rd(5 * (1 - v));
    STG[ch].split(' ').forEach((r, j) => { for (let n = 0; n < r.length; n++) if (r[n] === '1') { const X = x0 + xs[i] + n, Y = y0 + y + j + dy; if (X >= 0 && X < ST.W && Y >= 0 && Y < ST.H) ST.px[Y * ST.W + X] = c; } });
  });
}

// ---------- the flight: the letters are holes, and the battle is behind them ----------
const STO = (() => { const l = [0, 2].map(i => [[STL[i], -192], [STR[i], -192], [STR[i], 192], [STL[i], 192]]); for (const [i, y] of [[1, -100], [1, 100], [3, -100]]) { const p = [[STL[i], y - 92.5]]; for (let j = 0; j <= 24; j++) { const a = Math.PI * (j / 24 - .5); p.push([STR[i] - 92.5 + 92.5 * Math.cos(a), y + 92.5 * Math.sin(a)]); } p.push([STL[i], y + 92.5]); l.push(p); } return l; })();
function stFlight(t) {
  const { W, H } = ST, { sin, cos, PI } = Math, ease = (a, b) => stEase(t, a, b), ph = Math.max(0, Math.min(1, (t - 7.35) / 4.92)), spin = ph * ph * (3 - 2 * ph), portal = ease(6.7, 7.7), depth = ease(7.65, 9.24);
  const roll = spin * 1.72, yaw = .39 * sin(spin * PI * 1.44), pitch = -.24 * sin(spin * PI), zoom = Math.exp(3.41 * ph * ph), aim = ease(9.07, 11.38), y0 = -STY * (1 - ease(6.94, 8.35)), cx = W >> 1, cy = H >> 1, blue = st32(STB);
  const at = ([x, y], z) => { x -= 165 * aim; y += 100 * aim; const u = x * cos(yaw) + z * sin(yaw), w = z * cos(yaw) - x * sin(yaw), v = y * cos(pitch) - w * sin(pitch), k = zoom * 1180 / (1180 - w * cos(pitch) - y * sin(pitch)); return [cx + (u * cos(roll) - v * sin(roll)) * k * SU, cy + ((u * sin(roll) + v * cos(roll)) * k + y0) * SU]; };
  ST.px.fill(0xffffffff); for (const p of STO) stFill(p.map(v => at(v, 0)), portal >= 1 ? 0 : (x, y) => bay(x >> 1, y >> 1) < portal ? 0 : blue);
  const vis = ease(7.25, 7.8) * (1 - ease(11.63, 12.05)); if (vis > 0) {
    const big = Math.pow(zoom, .56), ring = (z, c, w) => { for (const p of STO) { const q = p.map(v => at(v, z)); for (let n = 0, m = q.length - 1; n < q.length; m = n++) stLine(q[m], q[n], c, w, vis); } }, w = Math.max(1, rd(big * .6));
    for (const z of [-84, -56, -28]) ring(z * depth, z === -84 ? 0xffea7816 : 0xffffb46e, 1);
    for (const p of STO) p.forEach((v, i) => { if (p.length > 4 && i && i < p.length - 1 && (i - 1) % 4) return; stLine(at(v, 0), at(v, -84 * depth), 0xffeb8d20, 1, vis); });
    ring(0, st32([29, 27, 69]), w + 1); ring(0, 0xffffd676, Math.max(1, w - 1));
  }
  stName(t);
}
function stThings(t) { // what flies past the camera, seen only through the letters
  const f = stEase(t, 9, 12.3); if (f <= 0) return; const l = ST.things, R = Math.hypot(ST.W, ST.H) / 2 + 40;
  for (const o of l) { const q = (f * 1.55 - o.s) / .55; if (q <= 0 || q >= 1) continue; const r = R * q * q * (.35 + .65 * o.z) + 8, k = 1 + Math.floor(q * 2.6 * o.z), w = o.im.width * k, h = o.im.height * k; ST.g.drawImage(o.im, rd(ST.W / 2 + Math.cos(o.a) * r - w / 2), rd(ST.H / 2 + Math.sin(o.a) * r - h / 2), w, h); }
}

// ---------- the sounds, made by the same little synthesizer ----------
const STS = [[.12, () => Snd.tone(160, 320, .16, 'square', .1)], [.5, () => Snd.tone(220, 520, .6, 'triangle', .14)], ...[1.35, 1.52, 1.64, 1.75, 1.86, 1.97, 2.08, 2.19, 2.3, 2.42, 2.55, 2.72].map((t, i) => [t, () => Snd.noise(.09, 1500 + i * 150, .16, 0, 500)]),
  ...[4.01, 4.17, 4.31].map((t, i) => [t, () => Snd.tone([392, 494, 587][i], [392, 494, 587][i], .09, 'square', .1)]), [5.3, () => { Snd.tone(523, 523, .1, 'square', .11); Snd.tone(784, 784, .3, 'square', .1, .1); }], ...[...'BLUEPAGE'].map((c, i) => [5.5 + i * .045, () => Snd.tone(1046 + i * 90, 1046 + i * 90, .03, 'square', .04)]),
  [6.7, () => Snd.tone(300, 900, .5, 'triangle', .12)], [9.1, () => { Snd.tone(90, 620, 2.6, 'sawtooth', .06); Snd.noise(2.7, 300, .16, 0, 3200); }], [11.95, () => { Snd.noise(.6, 1400, .34, 0, 60); Snd.tone(150, 40, .5, 'square', .16); }]];

// ---------- start, every frame, the end ----------
function stGame() { // a battle of the heroes: it begins with the first page, so it is hot when the letters open, and nobody falls before the menu
  demo(); const G = App.G, sk = [...['vega', 'ray', 'adam'].map(k => SKINS.findIndex(s => s.k === k)), save.skin].filter((s, i, l) => l.indexOf(s) === i); for (const s of CASTI) if (sk.length < 4 && !sk.includes(s)) sk.push(s);
  G.a = []; sk.forEach((s, i) => { const a = G.addHuman({ slot: i, skin: s, name: '', bt: 'classic', tool: 'trap', up: [], sc: 0 }); a.hp = 99; a.pvr = ['hunter', 'bomber', 'hunter', 'saboteur'][i]; });
  for (let y = 1; y <= MY; y++) for (let x = 1; x <= MX; x++) if (G.at(x, y) === S && Math.random() < .45) G.set(x, y, F);
  G.step = function (dt) { this.demo = 0; try { Game.prototype.step.call(this, dt); } finally { this.demo = 1; } }; // a demo without bots would end at once
  G.emit = function (k, ...a) { if (k !== 'txt' && k !== 'banner' && k !== 'streak') Game.prototype.emit.call(this, k, ...a); };
  G.move = function (a, d, dt) { if (a.bot || a.slot < 0) return Game.prototype.move.call(this, a, d, dt); if (!this.over) pvThink(this, a, dt); };
}
function stSize() { const W = V.w, H = V.h; if (ST.W === W && ST.H === H && ST.im) return; ST.W = ST.c.width = W; ST.H = ST.c.height = H; ST.g = ST.c.getContext('2d'); ST.g.imageSmoothingEnabled = false; const [b, bg] = cv(W, H); ST.b = b; ST.bg = bg; ST.im = bg.createImageData(W, H); ST.px = new Uint32Array(ST.im.data.buffer); ST.f = -1; }
const stMute = () => !ST.asked && !!(Snd.mon || Snd.fon) && !(Snd.c && Snd.c.state === 'running'); // the browser still waits for the first press to allow sound
function stPress() { // the first press lets the sound in and shows the logo from the start, the next one skips
  const q = ST.press === undefined ? stMute() : ST.press; ST.press = undefined; if (!q) return stEnd(); ST.asked = 1; Snd.start(); ST.t = ST.n = 0; ST.f = -1; ST.last = performance.now();
}
function studio() {
  if (ST.on) return; ST.y = $('#ui').scrollTop; ST.asked = 0; ST.press = undefined; Snd.start(); stGame(); ST.on = 1; ST.t = ST.n = 0; ST.f = -1; ST.last = performance.now(); ST.im = null;
  ST.things = Array.from({ length: 40 }, (_, i) => ({ im: i % 3 ? item(['heart', 'gem', 'speed', 'star', 'shield', 'bomb'][i % 6], 0) : bombArt(BTYPES[i / 3 % BTYPES.length | 0], 0), a: i * 2.4 + Math.random() * .5, z: .5 + Math.random() * .5, s: i / 40 }));
  const e = ST.el = document.createElement('div'); e.id = 'studio'; e.innerHTML = '<canvas role="img" aria-label="BluePage Studio"></canvas><div><button class="b sm blue" hidden>Включить звук</button><button class="b sm">Пропустить</button></div>'; ST.c = e.querySelector('canvas'); const [v, s] = e.querySelectorAll('button');
  document.body.classList.add('studio'); document.body.append(e); ST.v = v; e.addEventListener('pointerdown', () => { ST.press = stMute(); }, true); v.onclick = q => { q.stopPropagation(); ST.press = true; stPress(); s.focus(); }; s.onclick = q => { q.stopPropagation(); stEnd(); }; e.onclick = stPress; s.focus({ preventScroll: true }); stSize(); stDraw();
}
function stDraw() {
  const t = ST.t, g = ST.g; if (t < 6.7) stPaper(t); else stFlight(t); ST.bg.putImageData(ST.im, 0, 0); g.clearRect(0, 0, ST.W, ST.H); if (t > 9) stThings(t); g.drawImage(ST.b, 0, 0);
}
function studioTick() {
  if (!ST.on) return; if (App.scr !== 'menu') return stEnd(1); const now = performance.now(), was = ST.t, loud = !!Snd.c && Snd.c.state === 'running'; ST.t += Math.min(.1, (now - ST.last) / 1000); ST.last = now;
  if (loud && !save.ms) for (const [t, f] of STS) if (t > was && t <= ST.t) f(); ST.v.hidden = !stMute(); const p = padList(9)[0], hit = !!p && p.buttons.some(b => b.pressed); if (hit && ST.pad === false) return stEnd(); ST.pad = hit;
  if (ST.t >= STEND) return stEnd(); stSize(); const s = V.c.style; ST.c.style.width = s.width; ST.c.style.height = s.height; const f = ST.t * 30 | 0; if (f !== ST.f) { ST.f = f; stDraw(); }
}
function stEnd(quiet) {
  if (!ST.on) return; ST.on = 0; ST.el.remove(); ST.el = ST.im = ST.px = ST.b = null; document.body.classList.remove('studio'); for (const a of App.G.a) if (a.hp > 9) a.hp = 3; if (quiet) return;
  $('#ui').scrollTop = ST.y; LOGO.t0 = STAGE.t0 = V.t; const b = $('.bp'); if (b && ST.again) b.focus({ preventScroll: true }); ST.again = 0;
}
addEventListener('keydown', e => { if (ST.on && ['Escape', ' ', 'Enter'].includes(e.key) && !e.altKey && !(e.target === ST.v && e.key !== 'Escape')) { e.preventDefault(); e.stopPropagation(); if (e.repeat) return; ST.press = undefined; if (e.key === 'Escape' || e.target.closest && e.target.closest('#studio button')) stEnd(); else stPress(); } }, true);
function studioFirst() { // once for a visit; friends who come by an invitation go straight to the room
  let seen = 0; try { seen = sessionStorage.getItem('bluepage-intro'); sessionStorage.setItem('bluepage-intro', '1'); } catch (e) { } if (!seen && !V.calm && !hashCode()) studio();
}
