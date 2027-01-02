// The pixel cursor, the logo that blows up on a click, and shoppers you can pick up and throw
const CURS = {
  arrow: 'I...............|II..............|IWI.............|IWWI............|IWWWI...........|IWWWWI..........|IWWWWWI.........|IWWWWWWI........|IWWWWWSSI.......|IWWSWIIII.......|IWSIRRI.........|ISI.IRRI........|II..IRRI........|.....IRRI.......|......II........|................',
  hand: '....II..........|...IWWI.........|...IWWI.........|...IWWI.........|...IWWIII.......|...IWWIWWIII....|...IWWIWWIWWI...|.IIIWWWWWIWWII..|IWWIWWWWWWWIWI..|IWWWWWWWWWWWWI..|.IWWWWWWWWWWWI..|..IWWWWWWWWWSI..|..ISWWWWWWWSI...|...ISSSSSSSI....|...IRRRRRRRI....|...IIIIIIIII....',
  open: '....II.II.II....|...IWWIWWIWWI...|...IWWIWWIWWII..|...IWWIWWIWWIWI.|.IIIWWIWWIWWIWI.|IWWIWWWWWWWWWWI.|IWWWWWWWWWWWWWI.|.IWWWWWWWWWWWWI.|..IWWWWWWWWWWSI.|..ISWWWWWWWWSI..|...ISSSSSSSSI...|...IRRRRRRRRI...|...IIIIIIIIII...|................|................|................',
  fist: '................|................|................|...IIIIIIIII....|..IWWIWWIWWIII..|..IWWIWWIWWIWI..|.IIWWWWWWWWWWI..|IWWWWWWWWWWWWI..|IWWWWWWWWWWWWI..|.IWWWWWWWWWWSI..|..ISWWWWWWWSI...|...ISSSSSSSI....|...IRRRRRRRI....|...IIIIIIIII....|................|................'
};
function curArt(k, f) { // 32x32: every dot is two pixels
  return memo('cur' + k + f, 32, 32, g => {
    const [c, q] = cv(16, 16), dy = k === 'hand' ? [0, 0, 1][f] || 0 : 0; CURS[k].split('|').forEach((r, y) => { for (let x = 0; x < 16; x++) if (r[x] !== '.') px(q, { I: INK, W: y < 7 ? '#ffffff' : '#e6ebff', S: '#b4bfe6', R: r[x - 1] === 'I' ? '#ff6f8a' : '#e8264c' }[r[x]], x, y + dy); });
    if (k === 'arrow') { const [a, b] = [['#fff', '#ffe23d'], ['#ffe23d', '#ff8a2b'], ['#ff8a2b', '#fff']][f]; px(q, a, 9, 13, 2, 2); px(q, b, [11, 12, 9][f], [12, 14, 15][f], 1, 1); px(q, b, [8, 11, 12][f], [15, 11, 13][f], 1, 1); px(q, '#ff4d3d', [12, 9, 11][f], [15, 11, 15][f], 1, 1); } // the tail burns like a fuse
    if (k === 'hand' && f === 2) for (const [x, y] of [[1, 0], [8, 0], [0, 3], [9, 3]]) { px(q, INK, x, y, 2, 2); px(q, '#ffd02e', x, y, 1, 2); }
    g.imageSmoothingEnabled = false; g.drawImage(c, 0, 0, 32, 32);
  });
}
const CUR = { f: 0, idle: 0, on: false };
function curInit() {
  if (!matchMedia('(hover:hover) and (pointer:fine)').matches) return; CUR.on = true; const R = document.documentElement, url = (k, f, x, y, alt) => `url(${curArt(k, f).toDataURL()}) ${x} ${y}, ${alt}`;
  const A = [0, 1, 2].map(f => url('arrow', f, 0, 0, 'default')), P = [0, 1].map(f => url('hand', f, 9, 1, 'pointer')), set = (k, v) => R.style.setProperty(k, v); set('--cup', url('hand', 2, 9, 3, 'pointer')); set('--cuo', url('open', 0, 15, 12, 'grab')); set('--cuf', url('fist', 0, 15, 14, 'grabbing')); set('--cu', A[0]); set('--cuh', P[0]);
  let last = performance.now(); addEventListener('pointermove', () => { last = performance.now(); if (CUR.idle) { CUR.idle = 0; document.body.classList.remove('nocur'); } }, { passive: true });
  setInterval(() => { if (document.hidden) return; const idle = App.scr === 'game' && performance.now() - last > 2500; if (idle !== !!CUR.idle) { CUR.idle = idle ? 1 : 0; document.body.classList.toggle('nocur', idle); } if (idle || V.calm) return; CUR.f++; set('--cu', A[CUR.f % 3]); }, 170);
}
// ---- the logo ----
function logoBoom(e) {
  if (!LOGO.l || V.calm) return; Snd.start(); const T = V.t - LOGO.t0, r = LOGO.c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * LW, y = (e.clientY - r.top) / r.height * LH, quick = V.t - (LOGO.last || -9) < 1.2; LOGO.last = V.t; LOGO.pw = quick ? Math.min(4, (LOGO.pw || 0) + 1) : 0;
  LOGO.t0 = V.t - 1.6 - 4.2 - .001 - LOGO.hue * LCYC; if (T < 1.6) LOGO.hue = 0, LOGO.t0 = V.t - 5.801; // straight to the moment of the blast
  for (let i = 0; i < 26 + LOGO.pw * 14; i++) { const a = Math.random() * 6.28, v = 40 + rnd(110 + LOGO.pw * 25); LOGO.p.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 30, c: i % 4 ? LCOL[rnd(5)] : '#fff', t: .4 + Math.random() * .7, s: 1 + rnd(3) }); }
  Snd.fx('boom'); if (LOGO.pw > 1) Snd.fx('shatter'); V.shake = Math.max(V.shake, 4 + LOGO.pw * 2); V.scare = Math.max(V.scare, 1.1); const el = $('.logo'); el.classList.remove('kick'); void el.offsetWidth; el.classList.add('kick');
}
// ---- shoppers: taken, they dangle on their own little canvas above the menu; thrown, they fly, bounce and walk home ----
const DRAG = { s: null, id: -1 };
const lowXY = e => { const r = V.c.getBoundingClientRect(), k = r.width / V.w; return [(e.clientX - r.left) / k, (e.clientY - r.top) / k, k]; };
const grabOK = e => App.scr !== 'game' && App.G && App.G.demo && V.shop && V.t - (V.shopT || -9) < .3 && !(e.target.closest && e.target.closest('.card,button,input,.logo,a'));
function shopAt(e) { const [x, y] = lowXY(e), pad = e.pointerType === 'touch' ? 8 : 3; let b = null, bd = 99; for (const s of V.shop.l) { const X = s.st ? s.px : s.x, Y = s.st ? s.py - s.z : s.Y; if (Y === undefined) continue; const dx = abs(x - X - 9), dy = abs(y - Y - 12); if (dx < 9 + pad && dy < 13 + pad && dx + dy < bd) { b = s; bd = dx + dy; } } return b; }
function dragInit() {
  const body = document.body.classList;
  document.addEventListener('pointerdown', e => {
    if (e.button > 0 || !grabOK(e)) return; const s = shopAt(e); if (!s) return; e.preventDefault(); const [x, y] = lowXY(e); if (!s.st) { s.px = s.x; s.py = s.Y; s.z = 0; }
    s.py -= s.z; s.z = 0; s.st = 'h'; s.tx = x; s.ty = y; s.vx = s.vy = s.vz = 0; s.sw = 0; DRAG.s = s; DRAG.id = e.pointerId; DRAG.l = [[V.t, x, y]]; body.add('held'); Snd.start(); Snd.fx('leap');
  });
  document.addEventListener('touchstart', e => { if (DRAG.s) e.preventDefault(); }, { passive: false }); document.addEventListener('touchmove', e => { if (DRAG.s) e.preventDefault(); }, { passive: false });
  document.addEventListener('pointermove', e => { if (DRAG.s) { if (e.pointerId !== DRAG.id) return; const [x, y] = lowXY(e); DRAG.s.tx = x; DRAG.s.ty = y; DRAG.l.push([V.t, x, y]); if (DRAG.l.length > 6) DRAG.l.shift(); } else if (CUR.on) body.toggle('grab', !!(grabOK(e) && shopAt(e))); }, { passive: true });
  const drop = e => { const s = DRAG.s; if (!s || e.pointerId !== DRAG.id) return; const l = DRAG.l.filter(q => V.t - q[0] < .14), a = l[0], b = l[l.length - 1], d = a ? Math.max(.03, V.t - a[0]) : 1; s.vx = a ? Math.max(-420, Math.min(420, (b[1] - a[1]) / d)) : 0; s.vy = a ? Math.max(-320, Math.min(320, (b[2] - a[2]) / d)) : 0; s.z = 14; s.vz = 40 + Math.min(90, Math.hypot(s.vx, s.vy) * .25); s.py += 14; s.st = 'f'; DRAG.s = null; body.remove('held'); Snd.fx('throw'); };
  document.addEventListener('pointerup', drop); document.addEventListener('pointercancel', drop);
  document.addEventListener('click', e => { if (e.target.closest && e.target.closest('.logo')) logoBoom(e); });
}
function shopMove(s, dt) { // everything a shopper does while away from the usual aisle
  const t = V.t; let f = 'x', d = 2;
  if (s.st === 'h') { const ox = s.px; s.px += (s.tx - 9 - s.px) * Math.min(1, dt * 22); s.py += (s.ty - 5 - s.py) * Math.min(1, dt * 22); s.sw += ((s.px - ox) / Math.max(dt, .004) * .0035 - s.sw) * Math.min(1, dt * 9); f = 'w' + ((t * 9 | 0) & 1); }
  else if (s.st === 'f') { s.px += s.vx * dt; s.py += s.vy * dt; s.vz -= 430 * dt; s.z += s.vz * dt; s.sw += s.vx * dt * .03; if (s.px < 0 || s.px > V.w - 18) { s.vx *= -.7; s.px = Math.max(0, Math.min(V.w - 18, s.px)); Snd.fx('land'); } if (s.py < 24 || s.py > V.h - 26) { s.vy *= -.6; s.py = Math.max(24, Math.min(V.h - 26, s.py)); } if (s.z <= 0) { s.z = 0; if (s.vz < -60) { s.vz *= -.5; s.vx *= .6; s.vy *= .6; Snd.fx('land'); } else { s.st = 'd'; s.w = .9; s.sw = 0; } } }
  else if (s.st === 'd') { if ((s.w -= dt) <= 0) s.st = 'r'; }
  else { const dx = s.x - s.px, y = Math.max(V.oy + 6, Math.min(V.oy + GH * 16 - 12, V.oy + s.y)), dy = y - s.py, v = 62 * dt; if (abs(dx) > 1) { s.px += Math.sign(dx) * Math.min(v, abs(dx)); d = dx > 0 ? 1 : 3; } else if (abs(dy) > 1) { s.py += Math.sign(dy) * Math.min(v, abs(dy)); d = dy > 0 ? 2 : 0; } else { s.st = 0; s.w = .3; if (s.el) { s.el.remove(); s.el = null; } return; } f = (t * 9 | 0) % 4; }
  if (!s.el) { const [c, g] = cv(64, 72); c.className = 'px doll'; c.setAttribute('aria-hidden', 'true'); document.body.append(c); s.el = c; s.eg = g; }
  const k = V.c.getBoundingClientRect().width / V.w, g = s.eg; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, 64, 72); s.el.style.width = 64 * k + 'px'; s.el.style.height = 72 * k + 'px'; s.el.style.transform = `translate(${rd(s.px - 23) * k}px,${rd(s.py - s.z - 26) * k}px)`;
  if (s.st !== 'h' && s.z < 40) px(g, 'rgba(30,40,110,.3)', 26, 26 + 21 + rd(s.z), 12, 3); const im = hero(s.k, d, f);
  if (abs(s.sw) > .04) { const a = Math.round(Math.max(-9, Math.min(9, s.sw)) * 8 / Math.PI) * Math.PI / 8; g.translate(32, s.st === 'h' ? 31 : 38); g.rotate(s.st === 'h' ? Math.max(-.8, Math.min(.8, a)) : a); HI(g, im, -9, s.st === 'h' ? -5 : -12, t); } else HI(g, im, 23, 26, t);
  g.setTransform(1, 0, 0, 1, 0, 0); if (s.st === 'd') stars(g, 23, 19, t);
}
function shopClear() { for (const e of document.querySelectorAll('.doll')) e.remove(); if (V.shop) for (const s of V.shop.l) { s.st = 0; s.el = null; } DRAG.s = null; document.body.classList.remove('held', 'grab'); }
