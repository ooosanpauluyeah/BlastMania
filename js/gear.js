// Things that move on their own: Adam's crown floats and the bee's wings beat. Both are drawn on the same 33x42 frame as the hero. Plus how a hero is put on the screen, icons and portraits
const WINGM = ['.WWW....', 'WWWWWW..', 'WWWWWWWW', '.WWWWWWW', '..VVVVVV', '..WWWWW.', '...WWW..'];
const GEARA = (k, d, f = 0) => memo('gear' + k + d + f, HW, HH, g => {
  const l = new Lay; if (k === 'adam') l.rows(['Y...Y...O', 'YY.YYO.OO', 'YYYYYOOOO', 'YYYYYOOOO'], { Y: '#ffd21f', O: '#ff8a2b' }, 4, 0, -7);
  else for (const [x0, m] of d === 2 ? [[-14, 0], [7, 1]] : d ? [[-13, 0]] : [[-12, 0], [5, 1]]) WINGM.forEach((r, y) => { for (let x = 0; x < 8; x++) if (r[x] !== '.') l.p(r[x] === 'W' ? '#e0f8ff' : '#9cd4f0', [x0 + (m ? 7 - x : x), y + 13 - (f ? x < 4 ? 2 : 1 : 0)]); });
  l.edge().draw(g, d === 3);
});
function gearOn(g, c, x, y, t, as) { // x, y: where the old 18x24 frame stands
  const [k, d, fr, wt] = c.gear; if (k !== 'adam' && k !== 'bee') return; const w = as || (q => wt ? white(q) : q), X = x - c.ox, Y = y - c.oy;
  if (k === 'bee') g.drawImage(w(GEARA(k, d, V.calm ? 0 : (t * 12 | 0) & 1)), X, Y - (fr === 1 || fr === 3 ? 1 : fr === 'w1' ? 2 : 0));
  else g.drawImage(w(GEARA(k, d)), X, Y - (fr === 'x' ? 2 : fr === 'w1' ? 2 : 0) + rd(Math.sin(t * 3.4))); // the crown floats up and down
}
const HI = (g, c, x, y, t = V.t) => { const under = c.gear && c.gear[0] === 'bee' && c.gear[1]; if (under) gearOn(g, c, x, y, t); g.drawImage(c, x - (c.ox | 0), y - (c.oy | 0)); if (c.gear && !under) gearOn(g, c, x, y, t); };
const FULLA = c => c.gear ? c.ful || (c.ful = (() => { const [o, g] = cv(36, 37); HI(g, c, 9, 12, 0); return o; })()) : c; // the hero together with what is worn
const ICONA = k => memo('ico' + k, 31, 36, g => HI(g, hero(k, 2, 0), 7, 12, 0));
const heroTall = k => { const c = hero(k, 2, 0); return c.tall ?? (c.tall = (() => { const f = FULLA(c), d = f.getContext('2d').getImageData(0, 0, f.width, f.height).data; let i = 3; while (!d[i]) i += 4; return 12 - ((i >> 2) / f.width | 0); })()); }; // how far ears, leaves and the crown rise above the old frame; a bare head gives 3 or 4
// ---- portraits: the same sprite twice as big, from the top of the head to the chest ----
const PORTA = (k, f = 0) => memo('port' + k + f, 52, 52, g => { // f: 0 calm, 1 smile, 2 blink
  const c = hero(k, 2, ['0', 's', 'b'][f]), [o, q] = cv(26, 26); HI(q, c, 4, Math.max(7, heroTall(k) + 1), 0); g.drawImage(o, 0, 0, 52, 52);
});
// the picture beside the name is alive: it breathes, blinks and is happy when touched
const POR = { c: null, f: -1, joy: 0 };
function porInit() { const el = $('.por'); if (!el) return; const [c, g] = cv(52, 52); c.className = 'px'; el.replaceChildren(c); POR.c = c; POR.g = g; POR.f = -1; el.onpointerenter = () => { POR.joy = V.t + .9; }; el.onclick = () => { POR.joy = V.t + 1.6; Snd.start(); Snd.fx('pick'); }; porTick(); }
function porTick() {
  if (!POR.c || !POR.c.isConnected) return; const f = V.t * 12 | 0; if (f === POR.f) return; POR.f = f; const g = POR.g, joy = V.t < POR.joy, y = V.calm ? 0 : joy ? -rd(abs(Math.sin(V.t * 9)) * 3) : rd(Math.sin(V.t * 2.2) * .8);
  for (let j = 0; j < 52; j += 4) for (let i = 0; i < 52; i += 4) px(g, ((i + j) / 4 + (V.calm ? 0 : V.t * 3 | 0)) % 6 < 3 ? '#ffd84a' : '#ffcb1f', i, j, 4, 4); g.drawImage(PORTA(SKINS[save.skin].k, joy ? 1 : V.t % 3.1 < .16 ? 2 : 0), 0, y + 2);
}
