// Pictures for the newer arenas and the holiday decorations
let SEAC, SAR; function seasonArt() { SEAC = { winter: ['#2c63d8', '#2350b8'], hween: ['#7a3cc0', '#5f2a9e'], easter: ['#3fb864', '#31a254'], '': ['#2c63d8', '#2350b8'] }[SEA]; SAR = { winter: 'xmas', hween: 'hween', easter: 'easter', '': 'market' }[SEA]; }
seasonArt();
// A guest who switched the holiday off still gets the host's holiday arena, but painted without the holiday
const PLAIN = { xmas: 'aero', village: 'candy', hween: 'ocean', easter: 'meadow' }, PLAINT = { 'ДЕД МОРОЗ!': 'ПОДАРКИ!', 'ВЕДЬМА С КОНФЕТАМИ!': 'ПОДАРКИ!', 'ПАСХАЛЬНЫЙ КРОЛИК!': 'ПОДАРКИ!', 'КОЛЯДКИ!': 'УГОЩЕНИЕ!' };
const look = G => ARENAS[G.ar] && !inSeason(ARENAS[G.ar]) ? PLAIN[G.ar] : G.ar;
const plainText = (G, s) => { const l = look(G); return l === G.ar ? s : s === ARENAS[G.ar].n.toUpperCase() ? ARENAS[l].n.toUpperCase() : PLAINT[s] || s; };
const lites = ar => ar === 'hween' ? ['#ff8a2b', '#8dff6a', '#ff8a2b', '#c77dff', '#ffd02e'] : ar === 'easter' ? ['#ff9ecb', '#fff6a3', '#9fe8ff', '#c8a0ff', '#a5f0a0'] : LITE;
const GLASSA = (s, v) => memo('gls' + s + v, 16, 16, g => {
  const P = PP(g); if (s === 3) { P('#10143c', [0, 0, 16, 16]); P('#1c2360', [0, 0, 16, 5]); P('#090b26', [0, 11, 16, 5]); P('#5a68c8', [3 + v * 2, 8, 1, 1], [11 - v, 12, 1, 1]); P('#9fefff', [0, 0, 16, 1], [0, 0, 1, 16], [1, 1, 3, 1], [1, 2, 1, 2], [12, 1, 3, 1], [15, 1, 1, 4], [15, 11, 1, 4], [1, 14, 2, 1]); P('#e9fcff', [5 + v, 1, 2, 2], [9, 1, 1, 1]); return; }
  P('#a5e6f7', [0, 0, 16, 16]); P(v & 1 ? '#c6f3fd' : '#b7ecfa', [1, 1, 14, 14]); P('#eafcff', [1, 1, 14, 1], [1, 1, 1, 14], [10, 3, 2, 1], [9, 4, 2, 1], [8, 5, 2, 1], [12, 4, 1, 1], [11, 5, 1, 1], [10, 6, 1, 1]); P('#6cc3de', [0, 15, 16, 1], [15, 0, 1, 16]);
  if (s) { const c = s === 2 ? '#1c4f86' : '#4d9fc4'; P(c, [7, 6, 2, 2], [5, 5, 2, 1], [3, 4, 2, 1], [9, 5, 1, 1], [10, 3, 1, 2], [8, 8, 1, 3], [9, 11, 1, 2], [5, 8, 2, 1], [4, 9, 1, 2]); if (s === 2) P(c, [2, 2, 1, 2], [11, 1, 1, 2], [11, 7, 3, 1], [13, 8, 1, 2], [3, 11, 1, 3], [10, 13, 1, 2], [1, 7, 3, 1], [6, 11, 2, 1], [5, 12, 1, 3], [12, 11, 2, 1]), P('#fff', [6, 7, 1, 1], [12, 8, 1, 1], [4, 11, 1, 1]); }
});
const crate = (g, y, h, m, l, d) => box(g, y, h, m, l, d);
const ARTILE = {
  xmas: (g, k, v) => (k === H || k === S) && (xmasTile(g, k, v), 1),
  glass: (g, k, v) => {
    const P = PP(g); if (k === H) { P(INK, [2, 0, 12, 16], [0, 12, 16, 4]); P('#8fe9f0', [3, 1, 10, 11]); P('#dffcff', [3, 1, 3, 11], [3, 1, 10, 1]); P('#2fa3bd', [11, 2, 2, 10]); P('#5b6f9e', [1, 13, 14, 2]); P('#aebfe2', [1, 13, 14, 1]); P(['#ff7fa8', '#ffd02e', '#40cf5e', '#b45cff'][v % 4], [6, 5, 4, 4]); P('#fff', [6, 5, 1, 1]); return 1; }
    if (k !== S) return 0; P(INK, [0, 1, 16, 15]); P('#5fd0ee', [1, 4, 14, 9]); P('#b9f1ff', [1, 4, 14, 1], [2, 5, 1, 6]); P('#e9eefb', [1, 2, 14, 2]); P('#8fa3cf', [1, 13, 14, 2]); P('#ffe08a', [1, 11, 14, 2]); const c = ['#ff8a2b', '#ff4d6d', '#ffd02e', '#b45cff'][v % 4], x = 4 + v % 4; P(c, [x, 6, 5, 3], [x - 1, 6, 1, 1], [x - 1, 8, 1, 1]); P(INK, [x + 3, 6, 1, 1]); P('#40cf5e', [12, 8, 1, 3], [3, 9, 1, 2]); P('#fff', [11, 5, 1, 1], [10, 7, 1, 1]); return 1;
  },
  cave: (g, k, v) => {
    const P = PP(g);
    if (k === H) { P(INK, [0, 3, 16, 13], [2, 0, 12, 5]); P('#5674b4', [1, 5, 14, 10], [3, 2, 10, 5]); P('#8fb0e4', [3, 2, 7, 2], [1, 5, 4, 3]); P('#3a5290', [1, 13, 14, 2], [12, 6, 3, 8], [6, 9, 3, 2]); P('#dff6ff', [3, 1, 10, 1], [1, 4, 3, 1]); if (v % 2) { P(INK, [8, 6, 6, 8]); P('#7ff0ff', [9, 7, 2, 6], [11, 9, 2, 4]); P('#fff', [9, 7, 1, 3]); } return 1; }
    if (k === S) { P(INK, [0, 0, 16, 16]); P('#8fdcff', [1, 1, 14, 14]); P('#d9f6ff', [1, 1, 14, 2], [1, 1, 2, 14]); P('#4fa9de', [13, 3, 2, 12], [1, 13, 14, 2]); const [m, l, d] = [['#8f6bff', '#d5c4ff', '#5a37c9'], ['#19c3c9', '#a5fbf5', '#0c7f95'], ['#4b7dff', '#b9d0ff', '#274ab8']][v % 3]; P(d, [6, 4, 4, 9], [3, 8, 3, 5], [10, 7, 3, 6]); P(m, [6, 4, 3, 8], [3, 8, 2, 4], [10, 7, 2, 5]); P(l, [7, 3, 2, 2], [6, 5, 1, 6], [3, 7, 2, 1], [10, 6, 2, 1], [10, 8, 1, 3]); P('#fff', [7, 4, 1, 2], [2, 2, 3, 1]); return 1; }
    if (k === T) { P(INK, [1, 2, 14, 14], [4, 0, 8, 4]); P('#a9e8ff', [2, 4, 12, 11], [5, 1, 6, 4]); P('#f0fdff', [5, 1, 3, 8], [2, 4, 3, 3]); P('#5cb8e6', [11, 5, 3, 10], [2, 13, 12, 2]); return 1; } return 0;
  },
  village: (g, k, v) => {
    const P = PP(g); if (k === H) { const c = ['#c8553d', '#4a7bc8', '#d99a3d', '#7a5ab8'][v % 4]; P(INK, [1, 6, 14, 10], [0, 4, 16, 4], [2, 2, 12, 3], [4, 0, 8, 3]); P(c, [2, 8, 12, 7]); P('rgba(0,0,0,.18)', [2, 11, 12, 1], [2, 14, 12, 1]); P('#fff', [5, 1, 6, 2], [3, 3, 10, 2], [1, 5, 14, 2]); P('#c5d5f2', [1, 7, 14, 1]); P('#ffe23d', [3, 9, 3, 3], [10, 9, 3, 3]); P(INK, [4, 9, 1, 3], [11, 9, 1, 3]); P('#5e3a26', [7, 10, 2, 5]); P('#8a5a3c', [11, 0, 2, 3]); return 1; }
    if (k !== S) return 0; const t = v % 4; if (t === 3) { xmasTile(g, S, v); return 1; }
    if (t === 0) { P(INK, [0, 3, 16, 13]); for (const [x, y] of [[1, 10], [6, 10], [11, 10], [3, 5], [8, 5]]) { P(INK, [x - 1, y - 1, 6, 6]); P('#c98246', [x, y, 4, 4]); P('#f0c48a', [x + 1, y + 1, 2, 2]); } P('#fff', [3, 3, 10, 2], [1, 8, 3, 1], [12, 8, 3, 1]); }
    if (t === 1) { P(INK, [0, 8, 16, 8], [2, 4, 12, 5], [5, 2, 6, 3]); P('#fff', [1, 9, 14, 6], [3, 5, 10, 5], [6, 3, 4, 3]); P('#c5d5f2', [1, 13, 14, 2], [11, 6, 2, 4]); P('#ff3d5e', [7, 7, 3, 1]); P(INK, [5, 6, 1, 1], [9, 6, 1, 1]); }
    if (t === 2) { crate(g, 2, 14, '#b9743c', '#e8b070', '#7d4420'); P('#8fa3cf', [1, 6, 14, 1], [1, 12, 14, 1]); P('#fff', [1, 2, 14, 3], [3, 5, 2, 1], [9, 5, 3, 1]); } return 1;
  },
  hween: (g, k, v) => {
    const P = PP(g); if (k === H) {
      if (v % 7 < 4) { P(INK, [2, 1, 12, 15], [4, 0, 8, 2], [0, 13, 16, 3]); P('#9aa3c4', [3, 3, 10, 10], [5, 1, 6, 3]); P('#c9d0e6', [5, 1, 4, 1], [3, 3, 1, 9]); P('#6b7498', [11, 4, 2, 9]); P('#3f4668', [6, 4, 4, 1], [7, 3, 2, 5]); P('#6fae4a', [1, 14, 14, 1], [2, 12, 2, 2], [12, 12, 2, 2]); }
      else { P(INK, [5, 3, 6, 13], [1, 1, 5, 5], [10, 0, 5, 6], [3, 13, 10, 3]); P('#6b4a5e', [6, 4, 4, 11], [2, 2, 3, 2], [4, 3, 3, 2], [11, 1, 3, 2], [9, 3, 3, 2], [4, 14, 8, 1]); P('#8f6a7e', [6, 4, 1, 10]); P('#ffe23d', [7, 7, 1, 1], [9, 7, 1, 1]); } return 1; }
    if (k !== S) return 0;
    if (v % 7 < 5) { P(INK, [0, 5, 16, 10], [2, 3, 12, 13], [6, 0, 5, 4]); P('#ff8a2b', [1, 6, 14, 8], [3, 4, 10, 11]); P('#ffc07a', [3, 5, 2, 7], [7, 4, 2, 1]); P('#c4581a', [6, 4, 1, 10], [10, 4, 1, 10], [13, 7, 2, 6]); P('#2fbf71', [7, 1, 2, 3], [9, 1, 1, 1]); const e = ['#ffe23d', '#fff6a3', '#8dff6a'][v % 3]; P(INK, [3, 7, 4, 3], [9, 7, 4, 3], [4, 11, 8, 3]); P(e, [4, 8, 2, 2], [10, 8, 2, 2], [5, 12, 2, 1], [9, 12, 2, 1], [7, 11, 2, 2]); }
    else { crate(g, 4, 12, '#7a4fae', '#b48ae0', '#4c2c78'); P(INK, [1, 0, 14, 5]); for (let i = 0; i < 4; i++) P(['#ff4d6d', '#ffd02e', '#40cf5e', '#ff8a2b'][(i + v) % 4], [2 + i * 3, 1 + (i & 1), 3, 3]); P('#ff8a2b', [5, 8, 6, 4]); P(INK, [6, 9, 1, 1], [9, 9, 1, 1], [6, 11, 4, 1]); } return 1;
  },
  easter: (g, k, v) => {
    const P = PP(g); if (k === H) { P(INK, [0, 3, 16, 13], [2, 1, 12, 4]); P('#48b85a', [1, 4, 14, 11], [3, 2, 10, 4]); P('#8fe07a', [3, 2, 6, 2], [1, 5, 3, 3], [8, 6, 3, 1]); P('#2b8a45', [1, 13, 14, 2], [12, 6, 3, 8], [6, 10, 2, 1]); for (const [x, y, i] of [[3, 7, 0], [9, 4, 1], [10, 10, 2], [5, 11, 3]]) { P(['#ff9ecb', '#fff6a3', '#c8a0ff', '#ffffff'][(i + v) % 4], [x - 1, y, 3, 1], [x, y - 1, 1, 3]); P('#ffb01f', [x, y, 1, 1]); } return 1; }
    if (k !== S) return 0; const [m, l, s] = [['#ff7fb5', '#ffc4de', '#c9447e'], ['#4db8ff', '#b8e4ff', '#2379b8'], ['#ffc52e', '#fff0a0', '#c98a10'], ['#a873ff', '#dcc4ff', '#6b3cc0']][v % 4];
    P(INK, [2, 3, 12, 12], [4, 0, 8, 5], [0, 11, 16, 5]); P(m, [3, 4, 10, 9], [5, 1, 6, 4]); P(l, [5, 2, 2, 4], [4, 5, 1, 3]); P(s, [11, 5, 2, 7]); P('#fff', [3, 7, 2, 1], [5, 6, 2, 1], [7, 7, 2, 1], [9, 6, 2, 1], [11, 7, 2, 1]); if (v % 2) P('#fff', [6, 3, 1, 1], [9, 3, 1, 1]); P('#e0a35c', [1, 12, 14, 3]); P('#ffd9a0', [1, 12, 14, 1], [3, 13, 2, 1], [8, 13, 2, 1]); P('#a8622a', [5, 14, 2, 1], [11, 13, 2, 1]); return 1;
  }
};
const ICICA = () => memo('icic', 14, 26, g => { const P = PP(g); P('#a9e8ff', [2, 1, 10, 6], [3, 7, 8, 5], [4, 12, 6, 5], [5, 17, 4, 4], [6, 21, 2, 3]); P('#f4feff', [3, 1, 3, 9], [5, 10, 1, 8], [6, 18, 1, 4]); P('#4fa9de', [10, 2, 2, 5], [9, 7, 2, 5], [8, 12, 2, 5]); outline(g, 14, 26); });
const GHOSTA = f => memo('gho' + f, 18, 20, g => { const P = PP(g); P('#f4f2ff', [4, 2, 10, 13], [3, 4, 12, 10], [6, 1, 6, 2]); P('#c8c0ee', [13, 5, 2, 9], [4, 13, 10, 1]); P('#f4f2ff', ...(f ? [[3, 15, 3, 3], [8, 15, 3, 2], [12, 15, 3, 3]] : [[3, 15, 2, 2], [6, 15, 3, 3], [11, 15, 3, 3]])); P(INK, [5, 6, 3, 4], [10, 6, 3, 4], [7, 11, 4, 2]); P('#fff', [5, 6, 1, 1], [10, 6, 1, 1]); P('#ff9cf5', [4, 10, 2, 1], [12, 10, 2, 1]); outline(g, 18, 20); });
const SNOWB = f => memo('snb' + f, 18, 18, g => { const P = PP(g); P('#fff', [4, 2, 10, 14], [2, 4, 14, 10], [3, 3, 12, 12]); P('#c9dcf5', [4, 14, 10, 2], [14, 6, 2, 8], ...(f ? [[5, 6, 3, 1], [10, 10, 2, 1]] : [[9, 5, 3, 1], [5, 10, 3, 1]])); outline(g, 18, 18); });
const WITCHA = f => memo('wit' + f, 78, 30, g => { const P = PP(g), b = f; P('#c98246', [4, 20 + b, 44, 2]); P('#ffd02e', [0, 17 + b, 10, 7]); P('#d18c0c', [0, 19 + b, 9, 1], [0, 22 + b, 9, 1]); P('#6b2fa0', [16, 10 + b, 14, 11], [10, 14 + b, 8, 6]); P('#b9f08a', [26, 7 + b, 8, 7], [33, 10 + b, 3, 2]); P(INK, [31, 9 + b, 1, 2], [29, 13 + b, 4, 1]); P('#ff8a2b', [23, 7 + b, 4, 8]); P('#3a2360', [20, 5 + b, 17, 2], [24, 1 + b, 8, 4], [22, 0 + b, 5, 2]); P('#ff8a2b', [24, 4 + b, 9, 1]); P('#ff4d6d', [28, 21 + b, 3, 5], [18, 21 + b, 3, 5]); P('#7a4a24', [38, 21 + b, 8, 7]); P('#ff4d6d', [39, 19 + b, 3, 3]); P('#40cf5e', [43, 19 + b, 3, 3]); outline(g, 78, 30); });
const RABA = f => memo('rab' + f, 78, 30, g => { const P = PP(g), b = f ? -3 : 1; P('#c98246', [6, 13 + b, 14, 9]); P('#ffd9a0', [6, 13 + b, 14, 1]); for (let i = 0; i < 4; i++) P(['#ff7fb5', '#4db8ff', '#ffc52e', '#a873ff'][i], [7 + i * 3, 10 + b + (i & 1), 3, 4]); P('#fff', [18, 12 + b, 16, 12], [28, 6 + b, 12, 11], [15, 18 + b, 5, 5]); P('#d5dcf0', [18, 22 + b, 16, 2]); P('#fff', [29, 0 + b + 1, 4, 8], [35, 0 + b + 1, 4, 8]); P('#ff9ac0', [30, 2 + b, 2, 5], [36, 2 + b, 2, 5]); P(INK, [36, 9 + b, 2, 3]); P('#ff7fa8', [39, 12 + b, 2, 1]); P('#4db8ff', [26, 16 + b, 10, 2]); P('#fff', f ? [14, 23, 8, 3] : [18, 25, 7, 3], f ? [32, 22, 8, 3] : [29, 25, 7, 3]); outline(g, 78, 30); });
const HATS = { winter: HATA, hween: () => memo('hatw', 12, 9, g => { const P = PP(g); P('#3a2360', [1, 6, 10, 1], [4, 2, 4, 4], [5, 1, 4, 1]); P('#ff8a2b', [4, 5, 4, 1]); outline(g, 12, 9); }), easter: () => memo('hate', 12, 9, g => { const P = PP(g); P('#fff', [2, 1, 3, 7], [7, 1, 3, 7]); P('#ff9ac0', [3, 2, 1, 5], [8, 2, 1, 5]); outline(g, 12, 9); }) };
const THEX = { hween: g => { g.drawImage(tile('hween', S, 2), 48, 22); g.drawImage(GHOSTA(0), 30, 14); }, easter: g => { g.drawImage(tile('easter', S, 2), 32, 22); g.drawImage(tile('easter', S, 1), 48, 22); g.drawImage(EGGA(3), 34, 4); }, cave: g => { g.drawImage(tile('cave', S, 2), 48, 22); g.drawImage(ICICA(), 33, 2); }, village: g => { g.drawImage(SNOWB(0), 30, 20); g.drawImage(tile('village', S, 0), 48, 22); }, glass: g => { g.drawImage(GLASSA(3, 0), 32, 24); g.drawImage(GLASSA(2, 0), 48, 24); g.drawImage(GLASSA(1, 1), 32, 8); } };
function floor4(G, g, t) { if (G.ar === 'glass') for (let y = 1; y <= MY; y++) for (let x = 1; x <= MX; x++) { const i = I(x, y), s = G.gl[i]; if (G.g[i]) continue; const sh = s === 2 && (t * 9 | 0) & 1 ? 1 : 0; g.drawImage(GLASSA(s, s === 3 ? hash(x, y) % 3 : (x + y) & 1), x * 16 + sh, y * 16); if (s === 2 && (t * 5 | 0) & 1) px(g, 'rgba(255,60,90,.28)', x * 16, y * 16, 16, 16); } }
function ghosts4(G, L, g, t, dt) { const GA = look(G) === 'ocean' ? MEDA : GHOSTA; for (const q of G.gs) { if (q.t > 0) continue; q.rx = q.rx === undefined || abs(q.x - q.rx) + abs(q.y - q.ry) > 3 ? q.x : q.rx + (q.x - q.rx) * Math.min(1, dt * 14); q.ry = q.ry === undefined || abs(q.y - q.ry) > 3 ? q.y : q.ry + (q.y - q.ry) * Math.min(1, dt * 14); L.push([999, () => { const X = rd(q.rx * 16) - 1, Y = rd(q.ry * 16 + Math.sin(t * 4 + q.id) * 2) - 6; px(g, 'rgba(38,48,130,.25)', X + 4, rd(q.ry * 16) + 14, 10, 2); g.globalAlpha = .86; g.drawImage(GA((t * 5 | 0) & 1), X, Y); g.globalAlpha = 1; }]); } }
function weather(ar, g, t) { // snow, bats, petals or cave glitter
  if (ar === 'xmas' || ar === 'village') return snowfall(g, t); if (ar === 'aero') return bubbles(g, t); if (SKY[ar]) return SKY[ar](g, t);
  if (ar === 'hween') for (let i = 0; i < 7; i++) { const h = hash(i * 9, i + 5), x = ((h * 11 + t * (26 + i * 5)) % (V.w + 40)) - 20 | 0, y = 34 + (h * 3 + Math.sin(t * 1.7 + i) * 22 + i * 41) % (V.h - 50) | 0, u = (t * 9 + i | 0) & 1; px(g, '#2a1a48', x, y, 4, 3); px(g, '#2a1a48', x - 5, y - (u ? 2 : 0), 5, 2); px(g, '#2a1a48', x + 4, y - (u ? 2 : 0), 5, 2); px(g, '#ffe23d', x + 1, y + 1); }
  if (ar === 'easter') for (let i = 0; i < 34; i++) { const h = hash(i * 7, i + 3), x = ((h * 13 + Math.sin(t + i) * 14 + t * 11) % V.w + V.w) % V.w | 0, y = (h * 7 + t * (11 + h % 15)) % V.h | 0; px(g, ['#ff9ecb', '#ffd0e6', '#ffffff'][i % 3], x, y, (t * 3 + i | 0) & 1 ? 3 : 2, 2); }
  if (ar === 'cave') for (let i = 0; i < 26; i++) { const h = hash(i * 5, i + 9), q = (t * .7 + h * .01) % 1; if (q < .3) px(g, '#eafcff', V.ox + 16 + (h * 7) % (MX * 16), V.oy + 16 + (h * 3) % (MY * 16), q < .15 ? 2 : 1, 1); }
}
function fx4(G, f, x, y) {
  if (f.k === 'shatter') { burst(x, y, 22, ['#eafcff', '#9fefff', '#5fd0ee', '#fff'], 80, .7, 1.2); V.shake = Math.max(V.shake, 2); }
  if (f.k === 'crack') burst(x, y, 4, ['#eafcff', '#fff'], 40, .3, .3);
  if (f.k === 'fall') V.parts.push({ drop: f.s === 'b' ? bombArt('classic', 0) : f.s === 'c' ? tile('glass', S, 0) : BOTC[f.s] ? hero(f.s, 2, 0) : hero(SKINS[(+String(f.s).slice(1) || 0) % SKINS.length].k, 2, 'x'), x, y: y - 3, t: .7 });
  if (f.k === 'icebrk') { burst(x, y, 20, ['#fff', '#a9e8ff', '#4fa9de'], 100, .6, 1, 8); V.shake = Math.max(V.shake, 3); }
  if (f.k === 'boo') { burst(x, y, 20, ['#f4f2ff', '#c77dff', '#fff'], 80, .6, .2); V.shake = Math.max(V.shake, 3); }
  if (f.k === 'poof') { smoke(x, y, 8, 20); burst(x, y, 16, ['#f4f2ff', '#ffd02e'], 70, .6, .3); }
  if (f.k === 'carol') burst(x, y, 24, ['#ffe23d', '#fff', '#ff3d5e'], 90, .8, .5);
  if (f.k === 'splash') { burst(x, y, 26, ['#fff', '#8fe3ff', '#2fabec', '#ff8a2b'], 95, .7, 1); V.shake = Math.max(V.shake, 2); }
  if (f.k === 'goo') { burst(x, y, f.s ? 8 : 20, G.ar === 'choc' ? ['#5b2f1c', '#8a4b2b', '#c98a5a'] : ['#ffb02e', '#ffd98a', '#e07a10'], 80, .6, 1); }
  if (f.k === 'sting') { burst(x, y, 22, ['#ff9cf5', '#fff', '#5cf2ff'], 90, .5, .2); V.shake = Math.max(V.shake, 3); }
  if (f.k === 'melt') burst(x, y, 18, ['#fff', '#c9dcf5'], 70, .6);
}
