// The training level: six small rooms, each asks one thing. Pictures of buttons and markers instead of long explanations
const ROOMS = ['###############', '#....#...#.s..#', '#....s...#....#', '#....#...s....#', '#############s#', '#....####.....#', '#....D........#', '#....####.....#', '#D#############', '#...ssssssss..#', '#...#s#s#s#.#.#', '#...ssssssss..#', '###############'];
const LESSONS = ['Иди к стрелке', 'Взорви ящик и отойди', 'Что тут ломается?', 'Забери усиление', 'Толкни бомбу к соне', 'Брось бомбу через сталь', 'Прорвись и победи'];
Object.assign(Game.prototype, {
  schoolInit() {
    this.tut = 0; ROOMS.forEach((r, y) => [...r].forEach((c, x) => this.set(x, y, { '#': H, s: S, D: X }[c] || F, c === 'D' ? 6 : 0)));
    this.nap = [[6, 6, 'panic'], [2, 10, 'panic'], [13, 10, 'hunter']].map(([x, y, bot]) => this.mk({ x, y, bot, name: BOTS[bot].n, sp: 2, nap: 1, dir: 2, cool: 2 }).id);
  },
  schoolRules() {
    const me = this.a.find(a => !a.bot); if (!me) return; const dead = i => { const a = this.by(this.nap[i]); return !a || a.hp <= 0; }, open = (x, y) => { if (this.at(x, y) !== X) return; this.set(x, y, F); this.emit('door', x, y); };
    if (dead(0)) open(5, 6); if (dead(1)) open(1, 8);
    const done = [me.x > 3.4, !this.at(5, 2), !this.at(9, 3), me.r > 2 || me.y > 4.5, dead(0), dead(1), dead(2)], n = done.lastIndexOf(true) + 1;
    if (n > this.tut) { this.tut = n; if (n < 7) this.emit('txt', me.x, me.y - .7, ['', 'ОТЛИЧНО!', 'БАБАХ!', 'СТАЛЬ КРЕПКАЯ!', 'ВКУСНО!', 'ТОЧНО!', 'ЧЕРЕЗ СТЕНУ!'][n], 'c'); }
    if (this.tut > 5 && me.y > 8.5) { const e = this.by(this.nap[2]); if (e) { this.nt = (this.nt || 0) + 1 / 60; e.nap = this.nt % 8 > 4.4 ? 1 : 0; } } // the last enemy dozes off now and then, so that anybody can catch it
    if (dead(2)) this.finish({ ok: 1, w: me.slot });
  }
});
function school() { App.role = 'solo'; App.run = null; App.roster = [myInfo()]; App.wins = {}; const G = newGame({ md: 'tut', ar: 'school', sz: 's', lvl: 0, bots: 0 }); App.roster[0].b = 'classic'; seat(G); Snd.mode = 'game'; show('game'); }
function resultSchool() {
  save.tut = 1; store(); const k = document.body.classList.contains('touch') ? ['Бросок', 'Ставь', 'Кнопка со значком'] : ['E', 'Q', 'R'];
  show('modal', `<section class="card pop"><h2>Ты готов!</h2><div class="champ">${face(save.skin, 7)}</div><div class="learn"><p>${pic(tile(S, 0, 'market'), 3)}${pic(tile(B), 3)}<span>Ящики и кирпич ломаются.</span></p><p>${pic(tile(H, 0, 'market'), 3)}<span>На стальной подставке не ломается никогда.</span></p><p>${pic(tile(S, 7), 3)}<span>TNT взрывается вместе с бомбой.</span></p></div><div class="keys"><p><kbd>${k[0]}</kbd></p><p>Если бомбы рядом нет, строит кирпич.</p><p><kbd>${k[1]}</kbd></p><p>Ставит механизм, например капкан.</p><p><kbd>${k[2]}</kbd></p><p>Меняет механизм.</p></div>${btn('startvs', 'В бой', 'red')}${btn('school', 'Пройти ещё раз')}${btn('menu', 'В меню')}</section>`);
}
// ---------- what the player sees in the training level ----------
const doorTile = () => memo('door', 16, 16, g => { const P = PP(g); P(INK, [0, 0, 16, 16]); for (let y = 1; y < 15; y++) for (let x = 1; x < 15; x++) P((x + y) % 8 < 4 ? '#ffd02e' : '#3a3f6b', [x, y, 1, 1]); P(INK, [4, 4, 8, 8]); P('#ff4d6d', [5, 5, 6, 6]); P('#ffc0cb', [5, 5, 2, 2]); });
function keycap(g, s, X, Y, hot) { // a button that presses itself
  const im = text(s, INK, 8, null), w = im.width + 6, d = hot && (V.t * 2.6 | 0) & 1 ? 2 : 0; X = rd(X - w / 2); px(g, INK, X, Y + d, w, 17 - d); px(g, '#8d97b8', X + 1, Y + 13, w - 2, 3); px(g, hot ? '#ffd02e' : '#fff', X + 1, Y + 1 + d, w - 2, 12); g.drawImage(im, X + 3, Y + d);
}
function pointer(g, x, y, c = '#8dff6a') { const X = x * 16 + 8, Y = y * 16 - 13 - rd(abs(Math.sin(V.t * 5)) * 5); for (let i = 0; i < 6; i++) { px(g, INK, X - 7 + i, Y + i * 2 - 1, 14 - i * 2, 4); } for (let i = 0; i < 5; i++) px(g, c, X - 5 + i, Y + i * 2, 10 - i * 2, 2); }
function schoolArt(G, g, t, me) {
  if (!me || G.over) return; const T = document.body.classList.contains('touch'), P = GP.used, K = T ? ['БОМБА', 'БРОСОК'] : P ? ['A', 'X'] : ['ПРОБЕЛ', 'E'], n = G.tut, x = rd(me.x), y = rd(me.y), MXX = me.rx * 16 + 8, MYY = Math.max(2, me.ry * 16 - 30), mine = G.b.find(b => b.o === me.id && !b.fl), near = (a, b, r = 1.2) => abs(me.x - a) + abs(me.y - b) < r;
  for (const b of G.b) if (!b.fl) for (const [X, Y] of G.cells(b)) { g.globalAlpha = .28 + .16 * Math.sin(t * 12); px(g, '#ff2447', X * 16 + 1, Y * 16 + 1, 14, 14); g.globalAlpha = 1; } // where the fire will go
  for (const id of G.nap) { const a = G.by(id); if (a && a.hp > 0 && a.nap) for (let i = 0; i < 2; i++) { const q = (t * .6 + i * .5) % 1; g.globalAlpha = 1 - q; g.drawImage(text('z', '#fff'), rd(a.x * 16 + 10 + q * 6), rd(a.y * 16 - 14 - q * 10)); g.globalAlpha = 1; } }
  const fleeing = mine && G.cells(mine).some(c => c[0] === x && c[1] === y);
  if (n < 1) { pointer(g, 4, 2); if (!T) { const k = P ? [['✚', 0, 0]] : [['W', 0, -18], ['A', -17, 0], ['S', 0, 0], ['D', 17, 0]]; for (const [s, a, b] of k) keycap(g, s, 44 + a, 62 + b, s === 'D' || s === '✚'); } return; }
  if (n < 2) { if (mine) { if (fleeing) for (const Y of [1, 3]) pointer(g, 3, Y); } else { pointer(g, 5, 2, '#ffd02e'); if (near(4, 2)) keycap(g, K[0], MXX, MYY, 1); } return; }
  if (n < 3) { if (!mine) for (const Y of [2, 3]) { const im = text('?', '#ffe23d', 16), o = rd(Math.sin(t * 5 + Y) * 2); g.drawImage(im, 9 * 16 + 1, Y * 16 - 3 + o); } return; }
  if (n < 4) { const i = G.it.find(i => i.k === 'fire'); if (i) pointer(g, i.x, i.y); else if (!mine && G.at(11, 1)) pointer(g, 11, 2, '#ffd02e'); return; }
  if (n < 5) {
    if (y < 5) { if (!mine && G.at(13, 4)) pointer(g, 13, 4, '#ffd02e'); return; }
    if (!mine) { if (near(10, 6)) keycap(g, K[0], MXX, MYY, 1); else pointer(g, 10, 6); } else if (!mine.vx && abs(mine.y - 6) < .4 && mine.x > 6.6) { pointer(g, mine.x + 1, 6); for (let i = 0; i < 3; i++) { const q = (t * 2 + i / 3) % 1, X = mine.x * 16 - 4 - q * 30; g.globalAlpha = 1 - q; px(g, INK, X - 1, 102, 7, 5); px(g, '#8dff6a', X, 103, 5, 3); px(g, '#8dff6a', X - 2, 104, 2, 1); g.globalAlpha = 1; } } return;
  }
  if (n < 6) {
    if (x > 4) return pointer(g, 4, 6); for (let i = 0; i < 9; i++) { const q = (i + t * 3 % 1) / 9; px(g, INK, 39 + Math.sin(q * Math.PI) * 14, 118 + q * 48, 4, 4); px(g, '#fff', 40 + Math.sin(q * Math.PI) * 14, 119 + q * 48, 2, 2); } // the way of the throw
    const b = mine && abs(mine.x - me.x) + abs(mine.y - me.y) < 1.4; if (b && me.dir !== 2) keycap(g, T || P ? '↓' : 'S', MXX, MYY, 1); else if (b) keycap(g, K[1], MXX, MYY, 1); else if (!mine) { if (near(2, 7, .9)) keycap(g, K[0], MXX, MYY, 1); else pointer(g, 2, 7); } return;
  }
  if (y < 8) pointer(g, 1, 8); else { const e = G.by(G.nap[2]); if (e && e.hp > 0) pointer(g, e.x, e.y - .5, '#ff5470'); }
}
