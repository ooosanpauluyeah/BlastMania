// Pictures for the newer arenas and the holiday decorations
let SEAC, SAR; function seasonArt() { SEAC = { winter: ['#2c63d8', '#2350b8'], hween: ['#7a3cc0', '#5f2a9e'], easter: ['#3fb864', '#31a254'], '': ['#2c63d8', '#2350b8'] }[SEA]; SAR = { winter: 'xmas', hween: 'hween', easter: 'easter', '': 'market' }[SEA]; }
seasonArt();
// A guest who switched the holiday off still gets the host's holiday arena, but painted without the holiday
const PLAIN = { xmas: 'aero', village: 'candy', hween: 'ocean', easter: 'meadow' }, PLAINT = { 'КОЛЯДКИ!': 'УГОЩЕНИЕ!' };
// a match keeps one theme (G.th) while the arenas change; without a theme an arena looks like itself
const look = G => { const k = G.th || (THEME[G.ar] ? G.ar : 'mech'); return ARENAS[k] && !inSeason(ARENAS[k]) ? PLAIN[k] : k; };
const CARRYT = Object.values(SLEIGH).map(q => q[0]);
const plainText = (G, s) => { const l = look(G); return CARRYT.includes(s) ? CARRY[l] || 'ДЕЛЬФИН С ПОДАРКАМИ!' : FEST.includes(l) ? s : PLAINT[s] || s; };
const lites = ar => ar === 'hween' ? ['#ff8a2b', '#8dff6a', '#ff8a2b', '#c77dff', '#ffd02e'] : ar === 'easter' ? ['#ff9ecb', '#fff6a3', '#9fe8ff', '#c8a0ff', '#a5f0a0'] : LITE;
const SNOWB = f => memo('snb' + f, 18, 18, g => { const P = PP(g); P('#fff', [4, 2, 10, 14], [2, 4, 14, 10], [3, 3, 12, 12]); P('#c9dcf5', [4, 14, 10, 2], [14, 6, 2, 8], ...(f ? [[5, 6, 3, 1], [10, 10, 2, 1]] : [[9, 5, 3, 1], [5, 10, 3, 1]])); outline(g, 18, 18); });
const WITCHA = f => memo('wit' + f, 78, 30, g => { const P = PP(g), b = f; P('#c98246', [4, 20 + b, 44, 2]); P('#ffd02e', [0, 17 + b, 10, 7]); P('#d18c0c', [0, 19 + b, 9, 1], [0, 22 + b, 9, 1]); P('#6b2fa0', [16, 10 + b, 14, 11], [10, 14 + b, 8, 6]); P('#b9f08a', [26, 7 + b, 8, 7], [33, 10 + b, 3, 2]); P(INK, [31, 9 + b, 1, 2], [29, 13 + b, 4, 1]); P('#ff8a2b', [23, 7 + b, 4, 8]); P('#3a2360', [20, 5 + b, 17, 2], [24, 1 + b, 8, 4], [22, 0 + b, 5, 2]); P('#ff8a2b', [24, 4 + b, 9, 1]); P('#ff4d6d', [28, 21 + b, 3, 5], [18, 21 + b, 3, 5]); P('#7a4a24', [38, 21 + b, 8, 7]); P('#ff4d6d', [39, 19 + b, 3, 3]); P('#40cf5e', [43, 19 + b, 3, 3]); outline(g, 78, 30); });
const RABA = f => memo('rab' + f, 78, 30, g => { const P = PP(g), b = f ? -3 : 1; P('#c98246', [6, 13 + b, 14, 9]); P('#ffd9a0', [6, 13 + b, 14, 1]); for (let i = 0; i < 4; i++) P(['#ff7fb5', '#4db8ff', '#ffc52e', '#a873ff'][i], [7 + i * 3, 10 + b + (i & 1), 3, 4]); P('#fff', [18, 12 + b, 16, 12], [28, 6 + b, 12, 11], [15, 18 + b, 5, 5]); P('#d5dcf0', [18, 22 + b, 16, 2]); P('#fff', [29, 0 + b + 1, 4, 8], [35, 0 + b + 1, 4, 8]); P('#ff9ac0', [30, 2 + b, 2, 5], [36, 2 + b, 2, 5]); P(INK, [36, 9 + b, 2, 3]); P('#ff7fa8', [39, 12 + b, 2, 1]); P('#4db8ff', [26, 16 + b, 10, 2]); P('#fff', f ? [14, 23, 8, 3] : [18, 25, 7, 3], f ? [32, 22, 8, 3] : [29, 25, 7, 3]); outline(g, 78, 30); });
const HATS = { winter: HATA, hween: () => memo('hatw', 12, 9, g => { const P = PP(g); P('#3a2360', [1, 6, 10, 1], [4, 2, 4, 4], [5, 1, 4, 1]); P('#ff8a2b', [4, 5, 4, 1]); outline(g, 12, 9); }), easter: () => memo('hate', 12, 9, g => { const P = PP(g); P('#fff', [2, 1, 3, 7], [7, 1, 3, 7]); P('#ff9ac0', [3, 2, 1, 5], [8, 2, 1, 5]); outline(g, 12, 9); }) };
function floor4(G, g, t) { if (G.ar === 'glass') for (let y = 1; y <= MY; y++) for (let x = 1; x <= MX; x++) { const i = I(x, y), s = G.gl[i]; if (G.g[i]) continue; const sh = s === 2 && (t * 9 | 0) & 1 ? 1 : 0; g.drawImage(GLASSA(s, s === 3 ? hash(x, y) % 3 : (x + y) & 1), x * 16 + sh, y * 16); if (s === 2 && (t * 5 | 0) & 1) px(g, 'rgba(255,60,90,.28)', x * 16, y * 16, 16, 16); } }
function ghosts4(G, L, g, t, dt) { const GA = ghostA; for (const q of G.gs) { if (q.t > 0) continue; q.rx = q.rx === undefined || abs(q.x - q.rx) + abs(q.y - q.ry) > 3 ? q.x : q.rx + (q.x - q.rx) * Math.min(1, dt * 14); q.ry = q.ry === undefined || abs(q.y - q.ry) > 3 ? q.y : q.ry + (q.y - q.ry) * Math.min(1, dt * 14); L.push([999, () => { const X = rd(q.rx * 16) - 1, Y = rd(q.ry * 16 + Math.sin(t * 4 + q.id) * 2) - 6; px(g, 'rgba(38,48,130,.25)', X + 4, rd(q.ry * 16) + 14, 10, 2); g.globalAlpha = .86; g.drawImage(GA((t * 5 | 0) & 1), X, Y); g.globalAlpha = 1; }]); } }
function weather(ar, g, t) { // snow, bats, petals or cave glitter
  if (ar === 'xmas' || ar === 'village') return snowfall(g, t); if (ar === 'aero') return bubbles(g, t); if (SKY[ar]) return SKY[ar](g, t);
  if (ar === 'hween') for (let i = 0; i < 7; i++) { const h = hash(i * 9, i + 5), x = ((h * 11 + t * (26 + i * 5)) % (V.w + 40)) - 20 | 0, y = 34 + (h * 3 + Math.sin(t * 1.7 + i) * 22 + i * 41) % (V.h - 50) | 0, u = (t * 9 + i | 0) & 1; px(g, '#2a1a48', x, y, 4, 3); px(g, '#2a1a48', x - 5, y - (u ? 2 : 0), 5, 2); px(g, '#2a1a48', x + 4, y - (u ? 2 : 0), 5, 2); px(g, '#ffe23d', x + 1, y + 1); }
  if (ar === 'easter') for (let i = 0; i < 34; i++) { const h = hash(i * 7, i + 3), x = ((h * 13 + Math.sin(t + i) * 14 + t * 11) % V.w + V.w) % V.w | 0, y = (h * 7 + t * (11 + h % 15)) % V.h | 0; px(g, ['#ff9ecb', '#ffd0e6', '#ffffff'][i % 3], x, y, (t * 3 + i | 0) & 1 ? 3 : 2, 2); }
  if (ar === 'cave') for (let i = 0; i < 26; i++) { const h = hash(i * 5, i + 9), q = (t * .7 + h * .01) % 1; if (q < .3) px(g, '#eafcff', V.ox + 16 + (h * 7) % (MX * 16), V.oy + 16 + (h * 3) % (MY * 16), q < .15 ? 2 : 1, 1); }
}
function fx4(G, f, x, y) {
  if (f.k === 'shatter') { burst(x, y, 22, skin().gl.slice(0, 4), 80, .7, 1.2); V.shake = Math.max(V.shake, 2); }
  if (f.k === 'crack') burst(x, y, 4, [skin().gl[2], '#fff'], 40, .3, .3);
  if (f.k === 'fall') V.parts.push({ drop: f.s === 'b' ? bombArt('classic', 0) : f.s === 'c' ? CARTA(TH) : BOTC[f.s] ? hero(f.s, 2, 0) : hero(SKINS[(+String(f.s).slice(1) || 0) % SKINS.length].k, 2, 'x'), x, y: y - 3, t: .7 });
  if (f.k === 'icebrk') { burst(x, y, 20, DROPC[skin().dr], 100, .6, 1, 8); V.shake = Math.max(V.shake, 3); }
  if (f.k === 'boo') { burst(x, y, 20, ['#f4f2ff', '#c77dff', '#fff'], 80, .6, .2); V.shake = Math.max(V.shake, 3); }
  if (f.k === 'poof') { smoke(x, y, 8, 20); burst(x, y, 16, ['#f4f2ff', '#ffd02e'], 70, .6, .3); }
  if (f.k === 'carol') burst(x, y, 24, ['#ffe23d', '#fff', '#ff3d5e'], 90, .8, .5);
  if (f.k === 'splash') { burst(x, y, 26, ['#fff', ...skin().st.slice(0, 3)], 95, .7, 1); V.shake = Math.max(V.shake, 2); }
  if (f.k === 'goo') { burst(x, y, f.s ? 8 : 20, TH === 'choc' ? ['#5b2f1c', '#8a4b2b', '#c98a5a'] : ['#ffb02e', '#ffd98a', '#e07a10'], 80, .6, 1); }
  if (f.k === 'sting') { burst(x, y, 22, ['#ff9cf5', '#fff', '#5cf2ff'], 90, .5, .2); V.shake = Math.max(V.shake, 3); }
  if (f.k === 'melt') burst(x, y, 18, ['#fff', '#c9dcf5'], 70, .6);
}
