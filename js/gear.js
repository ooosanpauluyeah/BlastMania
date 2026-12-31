// Things that are worn or float: Adam's crown, Ray's headphones, Vega's hair and the bee's wings are sprites of their own, so the heads keep their shape. Plus big chibi portraits
const GEAR = { adam: 1, ray: 1, vega: 1, bee: 1 };
const CROWNA = d => memo('crwn' + (d === 3 || !d ? 1 : 0), 11, 6, g => CROWNA.draw(g, d)); CROWNA.draw = (g, d) => { const m = d === 3 || !d; ['y...y...o', 'yy.yyo.oo', 'yyyyyoooo', 'yyyyyoooo'].forEach((q, y) => { for (let x = 0; x < 9; x++) { const v = q[m ? 8 - x : x]; if (v !== '.') px(g, v === 'y' ? '#ffd21f' : '#ff8a2b', 1 + x, 1 + y); } }); edge(g, 11, 6); };
const PHONEA = (d, lit) => memo('phn' + (d & 1) + (lit ? 1 : 0), 24, 20, g => PHONEA.draw(g, d, lit)); PHONEA.draw = (g, d, lit) => { // the frame starts 3 to the left of the hero and 1 above
  const P = PP(g), L = '#eef2fa', M = '#c5ccdd', D = '#8088a0', R = '#f0304c', R2 = '#ff7d8c', Q = '#a8152f';
  if (d & 1) { P(M, [8, 1, 3, 8]); P(L, [8, 1, 1, 8]); P(D, [10, 2, 1, 6]); P(R, [8, 3, 3, 2]); P(R2, [8, 3, 1, 2]); P(M, [6, 9, 7, 6], [7, 8, 5, 8]); P(L, [7, 8, 4, 1], [6, 9, 1, 4]); P(D, [12, 10, 1, 5], [7, 15, 5, 1]); P(R, [8, 10, 3, 4]); P(R2, [8, 10, 1, 2]); P(Q, [10, 12, 1, 2]); if (lit) P('#fff', [9, 11, 1, 1]); }
  else { P(M, [8, 2, 8, 2], [6, 3, 3, 2], [15, 3, 3, 2], [4, 5, 2, 2], [18, 5, 2, 2], [3, 6, 2, 4], [19, 6, 2, 4]); P(L, [8, 2, 8, 1], [6, 3, 2, 1], [4, 5, 2, 1], [3, 6, 1, 3], [16, 3, 2, 1]); P(D, [20, 7, 1, 3]); P(R, [5, 4, 3, 2], [16, 4, 3, 2]); P(R2, [5, 4, 2, 1], [16, 4, 2, 1]);
    for (const x of [1, 19]) { P(M, [x, 9, 4, 6], [x + 1, 8, 2, 8]); P(L, [x + 1, 8, 2, 1], [x + (x < 9 ? 1 : 0), 9, 1, 4]); P(R, [x < 9 ? 1 : 21, 10, 2, 4]); P(lit ? '#fff' : R2, [x < 9 ? 1 : 21, 10, 1, 1]); P(Q, [x < 9 ? 1 : 21, 13, 2, 1]); P(D, [x + (x < 9 ? 3 : 0), 10, 1, 4]); } }
  edge(g, 24, 20);
};
// Vega's hair: a full ragged bob, wider than the head. The frame starts 4 to the left of the hero and 2 above; f = the face stays open
const VHAIR = { f: '........22112211........|......222112112122......|.....22111221211222.....|....2211122213221122....|....2112223223222112....|...221122322232232122...|...211223223223223212...|...212233233233233212...|..22122343233432342322..|..2122334f43f34f433222..|.2212334ffffffff4332122.|22122334ffffffff43322122|..223334ffffffff433322..|33223344ffffffff44332233|..333344ffffffff443333..|44433444ffffffff44433444|4..4..4.ffffffff.4..4..4', s: '.......22112221.........|.....222112221122.......|....22111222112222......|...2211122233221122.....|...21112223322222112....|..221122233222322212....|..211223332233322332....|..212233323333233333....|.2212233323343f43f43....|.2122233323344fffff.....|22122233323344fffff.....|..2223343334fffffff.....|333223343344fffffff.....|..3333433444fffffff.....|444333434444ffffff......|..4443444.44ffffff......|4..44.4.4...............', b: '........22112211........|......222112112122......|.....22111221211222.....|....2211122213221122....|....2112223223222112....|...221122322232232122...|...211223223223223212...|...212233233233233212...|..22122343233432342322..|..21223343223343323222..|.2212334334334334332122.|221223343233234343322122|..22333433433433433322..|332233443433433444332233|..33334443443434443333..|444334444434434444433444|4..4..4.4.44.44..4..4..4' };
const HAIRA = d => memo('vhr' + (d === 2 ? 'f' : d ? 's' : 'b'), 26, 19, g => HAIRA.draw(g, d)); HAIRA.draw = (g, d) => {
  const C = CREW.vega.c, open = []; VHAIR[d === 2 ? 'f' : d ? 's' : 'b'].split('|').forEach((q, y) => { for (let x = 0; x < 24; x++) if (q[x] === 'f') open.push([x + 1, y + 1]); else if (q[x] !== '.') px(g, C[q[x]], x + 1, y + 1); });
  detail(g, 26, 19, { soft: 1 }); edge(g, 26, 19); for (const [x, y] of open) g.clearRect(x, y, 1, 1);
};
const HAIRB = d => d === 3 ? memo('vhrm', 26, 19, g => { g.translate(26, 0); g.scale(-1, 1); g.drawImage(HAIRA(1), 0, 0); }) : HAIRA(d);
// The bee's wings grow from her back: behind her when she faces us, over her suit when she turns away. The frame starts 7 to the left of the hero and 10 below its top
const WINGM = ['.ww......|wwwww....|wwwwwww..|wwwwwwwww|.wwwwwwww|..kkkkkkk|..wwwwwww|..wwwww..|...kk....', '.........|..www....|.wwwwww..|wwwwwwwww|wwwwwwwww|.kkkkkkkk|..wwwwww.|...wwwww.|....kk...'];
const WINGA = (d, f) => memo('wing' + d + f, 32, 13, g => WINGA.draw(g, d, f)); WINGA.draw = (g, d, f) => {
  const put = (x0, m) => WINGM[f].split('|').forEach((r, y) => { for (let x = 0; x < 9; x++) if (r[x] !== '.') px(g, r[x] === 'w' ? '#dff7ff' : '#9fd8f0', x0 + (m ? 8 - x : x), y + 2); });
  if (d === 2) { put(4); put(19, 1); } else if (d === 0) { put(5); put(18, 1); } else if (d === 1) put(3); else put(20, 1); detail(g, 32, 13); edge(g, 32, 13);
};
const PHONEB = (d, lit) => d === 3 ? memo('phnm' + (lit ? 1 : 0), 24, 20, g => { g.translate(24, 0); g.scale(-1, 1); g.drawImage(PHONEA(1, lit), 0, 0); }) : PHONEA(d, lit);
function gearOn(g, c, x, y, t, as) {
  const [k, d, fr, wt] = c.gear, w = as || (q => wt ? white(q) : q), bob = fr === 1 || fr === 3 || fr === 'i' ? 1 : fr === 'w1' ? -1 : 0;
  if (k === 'bee') g.drawImage(w(WINGA(d, V.calm ? 0 : (t * 12 | 0) & 1)), x - 7, y + 10 + bob); else if (k === 'vega') g.drawImage(w(HAIRB(d)), x - 4, y - 2 + bob); else if (k === 'ray') g.drawImage(w(PHONEB(d, (t * 4 | 0) & 1)), x - 3, y - 1 + bob); else g.drawImage(w(CROWNA(d)), x + (d === 3 ? 3 : 4), y - 7 - (fr === 'x' ? 3 : fr === 'w1' ? 2 : 0) + rd(Math.sin(t * 3.4) * 1.5)); // the crown floats up and down
}
const HI = (g, c, x, y, t = V.t) => { const under = c.gear && c.gear[0] === 'bee' && c.gear[1]; if (under) gearOn(g, c, x, y, t); g.drawImage(c, x, y); if (c.gear && !under) gearOn(g, c, x, y, t); };
const FULLA = c => c.gear ? c.ful || (c.ful = (() => { const [o, g] = cv(26, 33); HI(g, c, 4, 9, 0); return o; })()) : c; // the hero together with what is worn
const ICONA = k => memo('ico' + k, 20, 24, g => { const c = heroA(k, 2, 0); if (!c.gear && GEAR[k]) c.gear = [k, 2, 0]; HI(g, c, 1, k === 'adam' ? 6 : k === 'ray' ? 1 : k === 'vega' ? 2 : 0, 0); });

// ---- chibi portraits: the same sprite, twice as fine, with a proper face ----
function twice(c) { // doubles pixels and smooths the stairs (EPX), no new colours
  const w = c.width, h = c.height, S = new Uint32Array(c.getContext('2d').getImageData(0, 0, w, h).data.buffer), [o, g] = cv(w * 2, h * 2), im = g.createImageData(w * 2, h * 2), D = new Uint32Array(im.data.buffer), at = (x, y) => x < 0 || y < 0 || x >= w || y >= h ? 0 : S[y * w + x];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const p = at(x, y), a = at(x, y - 1), b = at(x + 1, y), c1 = at(x - 1, y), d = at(x, y + 1), i = y * 2 * w * 2 + x * 2; D[i] = c1 === a && c1 !== d && a !== b ? a : p; D[i + 1] = a === b && a !== c1 && b !== d ? b : p; D[i + w * 2] = d === c1 && d !== b && c1 !== a ? c1 : p; D[i + w * 2 + 1] = b === d && b !== a && d !== c1 ? d : p; }
  g.putImageData(im, 0, 0); return o;
}
const IRIS = { milk: ['#2a5fd0', '#7db4ff'], berry: ['#7a1236', '#ff7f9a'], avo: ['#2c6b2a', '#a4e070'], lemon: ['#9a5a08', '#ffc94a'], toast: ['#7a3a1a', '#e09a5a'], plum: ['#4a1a90', '#c58cff'], boom: ['#1c5fb8', '#6fcfff'], bunny: ['#5a2c14', '#c98246'], aero: ['#12608a', '#6fe6ff'], dolph: ['#154a86', '#7fd0ff'], bee: ['#5a3a10', '#ffb63a'] };
const PORTA = (k, f = 0) => memo('port' + k + f, 52, 52, g => { g.translate(2, 0); // f: 0 calm, 1 smile, 2 blink
  const flat = (w, h, d) => { RAW = true; try { const [c, q] = cv(w, h); d(q); return twice(c); } finally { RAW = false; } }, lay = (c, x, y) => { const q = c.getContext('2d'); detail(q, c.width, c.height); edge(q, c.width, c.height); g.drawImage(c, x, y); };
  if (k === 'bee') lay(flat(32, 13, q => WINGA.draw(q, 0, 0)), -8, 30);
  lay(flat(24, 26, q => q.drawImage(heroA(k, 2, 'p'), 3, 6)), 0, 0); const P = PP(g), I = INK, sm = f === 1, sh = f === 2;
  if (k === 'vega') lay(flat(26, 19, q => HAIRA.draw(q, 2)), -2, 8);
  if (k === 'ray') lay(flat(24, 20, q => { q.drawImage(memo('phraw', 24, 20, z => PHONEA.draw(z, 2, 0)), 0, 0); }), 0, 10); if (k === 'adam') { const c = flat(11, 6, q => q.drawImage(memo('crraw', 11, 6, z => CROWNA.draw(z, 2)), 0, 0)); lay(c, 14, 2); }
  const ex = k === 'adam' ? [14, 26] : [15, 27], ey = 31;
  ex.forEach((x, i) => {
    if (k === 'ray') { const a = i ? 26 : 11; P(I, [a, ey, 11, 9], [i ? a + 11 : a - 1, ey, 1, 4]); P('#ffffff', [a + 1, ey + 1, 9, 7], [i ? a + 9 : a, ey + 1, 2, 2]); P('#dbe2f2', [a + 1, ey + 6, 9, 2]); if (sh) P(I, [a + 2, ey + 4, 7, 1]); else if (sm) P(I, [a + 3, ey + 3, 5, 1], [a + 2, ey + 4, 1, 1], [a + 8, ey + 4, 1, 1]); else { P(I, [a + 2, ey + 2, 7, 1], [a + 3, ey + 3, 5, 4]); P('#6d7490', [a + 4, ey + 4, 3, 3]); P(I, [a + 5, ey + 4, 1, 2]); P('#fff', [a + 4, ey + 3, 1, 2]); } P('#2b2d42', [a + (i ? 1 : 0), ey - 3, 10, 1], [a + (i ? 0 : 5), ey - 2, 6, 1]); return; }
    const y = ey - 2, [d, l] = IRIS[k] || ['#1a1a2e', '#5a5a78']; if (k === 'adam') P('#5f606c', [x, y - 3, 5, 1], [i ? x + 5 : x - 1, y - 2, 1, 1]);
    if (sh) { P(I, [x - 1, y + 5, 7, 1], [i ? x + 6 : x - 1, y + 4, 1, 1]); return; } if (sm) { P(I, [x, y + 3, 5, 1], [x - 1, y + 4, 2, 2], [x + 4, y + 4, 2, 2]); return; }
    if (k === 'vega') { P(I, [x - 1, y, 7, 2], [i ? x + 5 : x - 2, y - 1, 2, 2], [x - 1, y + 2, 1, 5], [x + 5, y + 2, 1, 5], [x, y + 8, 5, 1]); P('#ffffff', [x, y + 2, 5, 6]); P('#c9102f', [x + (i ? 0 : 1), y + 2, 4, 6]); P('#ff4760', [x + (i ? 0 : 1), y + 5, 4, 2]); P('#ffa3ae', [x + (i ? 1 : 2), y + 6, 2, 1]); P(I, [x + (i ? 1 : 2), y + 3, 2, 3]); P('#fff', [x + (i ? 0 : 1), y + 2, 2, 2]); return; }
    if (k === 'adam') { P(I, [x + 1, y, 3, 10], [x, y + 1, 5, 8]); P('#fff', [x + 1, y + 2, 2, 3], [x + 3, y + 7, 1, 1]); P('#4a4a66', [x + 1, y + 7, 2, 1]); return; }
    P(I, [x + 1, y, 4, 9], [x, y + 1, 6, 7]); P(d, [x + 1, y + 4, 4, 4]); P(l, [x + 1, y + 6, 4, 1], [x + 2, y + 7, 2, 1]); P('#fff', [x + 1, y + 1, 2, 3], [x + 4, y + 5, 1, 1]);
  });
  const mx = k === 'adam' ? 22 : 24, my = 41;
  if (k === 'ray') { P('#ee1f3f', [22, ey + 1, 4, 3]); P('#ff8a98', [22, ey + 1, 4, 1]); P('#c9b8aa', [23, ey + 6, 1, 2]); }
  if (k === 'vega') { P('#c3cbdd', [23, 38, 2, 1]); P('#2b1a38', [21, my, 6, 1], sm ? [20, my - 1, 1, 1] : [22, my + 1, 4, 1], sm ? [27, my - 1, 1, 1] : [23, my + 1, 2, 1]); P('#7d6a90', [23, my + 1, 2, 1]); }
  else if (k === 'ray') P(I, sm ? [21, my + 1, 5, 1] : [21, my + 1, 6, 1], sm ? [26, my, 1, 1] : [22, my + 1, 1, 1]);
  else if (sm || k === 'adam') { P(I, [mx - 4, my - 1, 8, 1], [mx - 4, my, 8, 2], [mx - 3, my + 2, 6, 1], [mx - 2, my + 3, 4, 1]); P('#fff', [mx - 3, my, 6, 1]); P('#ff4d6d', [mx - 2, my + 1, 4, 2]); }
  else P(I, [mx - 3, my, 1, 1], [mx - 2, my + 1, 4, 1], [mx + 2, my, 1, 1]);
  if (k === 'adam') P('#8c7f78', [22, 36, 1, 2], [21, 38, 2, 1]);
  if (!['vega', 'ray', 'adam'].includes(k)) for (const x of [12, 31]) { P('#ff8fab', [x, 40, 5, 2]); P('#ffc0cf', [x + 1, 40, 1, 1], [x + 3, 40, 1, 1]); }
});
// the picture beside the name is alive: it breathes, blinks and is happy when touched
const POR = { c: null, f: -1, joy: 0 };
function porInit() { const el = $('.por'); if (!el) return; const [c, g] = cv(52, 52); c.className = 'px'; el.replaceChildren(c); POR.c = c; POR.g = g; POR.f = -1; el.onpointerenter = () => { POR.joy = V.t + .9; }; el.onclick = () => { POR.joy = V.t + 1.6; Snd.start(); Snd.fx('pick'); }; porTick(); }
function porTick() {
  if (!POR.c || !POR.c.isConnected) return; const f = V.t * 12 | 0; if (f === POR.f) return; POR.f = f; const g = POR.g, joy = V.t < POR.joy, y = V.calm ? 0 : joy ? -rd(abs(Math.sin(V.t * 9)) * 3) : rd(Math.sin(V.t * 2.2) * .8);
  for (let j = 0; j < 52; j += 4) for (let i = 0; i < 52; i += 4) px(g, ((i + j) / 4 + (V.calm ? 0 : V.t * 3 | 0)) % 6 < 3 ? '#ffd84a' : '#ffcb1f', i, j, 4, 4); g.drawImage(PORTA(SKINS[save.skin].k, joy ? 1 : V.t % 3.1 < .16 ? 2 : 0), 0, y + 2);
}
