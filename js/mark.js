// Who is where: the arrow over your hero, names that show up now and then, and the contrast mode with coloured outlines
const RIMF = '#ff2038', RIMO = '#35f06a', RIMS = new WeakMap();
function rim(im, col) { // the silhouette of a sprite, two pixels bigger on every side
  let m = RIMS.get(im); if (!m) RIMS.set(im, m = {}); if (m[col]) return m[col];
  const w = im.width, h = im.height, [a, p] = cv(w, h); p.drawImage(im, 0, 0); p.globalCompositeOperation = 'source-in'; p.fillStyle = col; p.fillRect(0, 0, w, h);
  const [o, g] = cv(w + 4, h + 4); for (const [x, y] of [[0, 1], [0, 3], [1, 0], [3, 0], [4, 1], [4, 3], [1, 4], [3, 4], [2, 0], [2, 4], [0, 2], [4, 2], [1, 1], [3, 1], [1, 3], [3, 3]]) g.drawImage(a, x, y); return m[col] = o;
}
const ally = (G, a, me) => a === me || !a.bot && (!me || G.md === 'run' || G.md === 'tut' || G.gm === 'boss' || G.gm === 'soccer' && a.tm === me.tm) || G.gm === 'soccer' && me && a.tm === me.tm;
const rimCol = (G, a, me) => !save.con || G.demo ? 0 : ally(G, a, me) ? RIMO : RIMF;
const HIRIM = (g, c, x, y, t, col) => { g.drawImage(rim(c, col), x - 2 - (c.ox | 0), y - 2 - (c.oy | 0)); if (c.gear) gearOn(g, c, x - 2, y - 2, t, q => rim(q, col)); };
const HEADA = m => m.hdx || (m.hdx = (() => { const f = m.gear ? FULLA(m) : m, [o, g] = cv(f.width, m.gear ? 23 : 16); g.drawImage(f, 0, 0); return o; })());
const headUp = a => a.bot || a.ck > 0 ? 0 : Math.max(0, heroTall(heroKey(a)) - 2); // room over the head for arrows and bubbles
const ARROWA = green => memo('arw' + (green ? 1 : 0), 15, 13, g => { const c = green ? ['#c9ffd0', '#35f06a', '#12a34a'] : ['#ffd0da', '#ff2d55', '#b5123a'];
  px(g, '#fff', 4, 1, 7, 5); px(g, '#fff', 1, 5, 13, 2); px(g, '#fff', 3, 7, 9, 2); px(g, '#fff', 5, 9, 5, 2); px(g, '#fff', 6, 11, 3, 1);
  px(g, c[1], 5, 2, 5, 4); px(g, c[1], 3, 6, 9, 1); px(g, c[1], 4, 7, 7, 1); px(g, c[1], 5, 8, 5, 1); px(g, c[1], 6, 9, 3, 1); px(g, c[1], 7, 10, 1, 1); px(g, c[0], 5, 2, 2, 4); px(g, c[2], 9, 2, 1, 4); px(g, c[2], 9, 6, 3, 1); px(g, c[2], 8, 7, 3, 1); RIMI(g, 15, 13); });
function RIMI(g, w, h) { const [a, p] = cv(w, h); p.drawImage(g.canvas, 0, 0); p.globalCompositeOperation = 'source-in'; p.fillStyle = INK; p.fillRect(0, 0, w, h); g.globalCompositeOperation = 'destination-over'; for (const [x, y] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) g.drawImage(a, x, y); g.globalCompositeOperation = 'source-over'; }
function feet(g, X, Y, t, green, seat) { // corner marks on the floor around your own hero
  const o = V.calm ? 0 : (t * 3 | 0) & 1, c = seat || (green ? RIMO : '#fff'); for (const [s, q] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const x = X + 9 + s * (10 + o), y = Y + 17 + q * (6 + o); px(g, INK, x - (s > 0 ? 4 : 1), y - 1, 6, 3); px(g, INK, x - 1, y - (q > 0 ? 4 : 1), 3, 6); px(g, c, x - (s > 0 ? 3 : 0), y, 4, 1); px(g, c, x, y - (q > 0 ? 3 : 0), 1, 4); }
}
function youMark(G, g) { // drawn last, so nothing hides it
  const a = V.me; if (!a || G.demo || a.hp <= 0 || G.over || V.myx === undefined) return; const im = ARROWA(save.con), t = V.t, start = G.t < 3, up = V.calm ? 0 : rd(abs(Math.sin(t * (start ? 7 : 4))) * (start ? 6 : 3)), y = Math.max(24 - V.oy, V.myy - 14 - up - hotUp(G, a) - headUp(a) - (V.emo[a.slot] ? 14 : 0)); g.drawImage(im, V.myx + 2, y);
}
function names(G, g) { // everybody at the start, later one after another for a moment
  if (V.names && !V.loc && !G.demo && !G.over) { const hum = G.a.filter(a => !a.bot && a.hp > 0); if (hum.length > 1 || save.n) for (const a of hum) {
    const r = V.names[a.slot]; if (!r) continue; const q = G.t < 2.6 ? 2.6 - G.t : 2.2 - (G.t + 40 - a.slot * 2.4) % Math.max(11, hum.length * 2.4), al = Math.min(1, q / .4, G.t < 2.6 ? 1 : (2.2 - q) / .3) * (G.t < 2.6 ? .95 : .55); if (al <= 0) continue;
    const im = text(r.n, SEATN[a.slot % 10]), x = Math.max(2 - Math.min(0, V.ox), Math.min(Math.min(GW * 16, V.w - V.ox) - 2 - im.width, rd(a.rx * 16 + 8 - im.width / 2))), y = rd(a.ry * 16) + 17; g.globalAlpha = al; g.drawImage(im, x, a.ry > GH - 2.5 ? y - 44 : y); g.globalAlpha = 1; } }
  if (V.loc) locMarks(G, g); else youMark(G, g);
}
