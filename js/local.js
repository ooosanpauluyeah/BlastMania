// Several players on one screen: two halves of the keyboard and up to four gamepads, four players in all.
// A seat is an entry of App.roster with its own input counters, so the simulation sees it like any other player.
const LOC = { on: false, seats: [], was: {}, key: '', shown: 0, msg: '' };
const multi = () => online() || LOC.on;
// [half of the keyboard, action, argument]. Right Ctrl and Shift are left out on purpose: Ctrl with the neighbour's W closes the tab, five Shifts open a Windows dialog
const HALF = { KeyW: [1, 'd', 0], KeyD: [1, 'd', 1], KeyS: [1, 'd', 2], KeyA: [1, 'd', 3], Space: [1, 'b'], KeyE: [1, 'u'], KeyQ: [1, 'q'], KeyR: [1, 'r'], Digit1: [1, 'em', 0], Digit2: [1, 'em', 1], Digit3: [1, 'em', 2], Digit4: [1, 'em', 3],
  ArrowUp: [2, 'd', 0], ArrowRight: [2, 'd', 1], ArrowDown: [2, 'd', 2], ArrowLeft: [2, 'd', 3], Enter: [2, 'b'], NumpadEnter: [2, 'b'], Numpad0: [2, 'b'], KeyL: [2, 'u'], Numpad1: [2, 'u'], KeyK: [2, 'q'], Numpad2: [2, 'q'], KeyP: [2, 'r'], Numpad3: [2, 'r'], Digit7: [2, 'em', 0], Digit8: [2, 'em', 1], Digit9: [2, 'em', 2], Digit0: [2, 'em', 3] };
const LABK = { k1: ['WASD', 'Пробел', 'E', 'Q', 'R', '1–4'], k2: ['←↑↓→', 'Enter', 'L', 'K', 'P', '7–0'] }; // walk, bomb, throw, gadget, next gadget, reaction
const padLab = id => /054c|dualshock|dualsense|playstation|^wireless controller/i.test(id) ? ['✚', '✕', '□', '○', 'L1', '△'] : /057e|nintendo|joy-con|pro controller/i.test(id) ? ['✚', 'B', 'Y', 'A', 'L', 'X'] : ['✚', 'A', 'X', 'B', 'LB', 'Y'];
const labOf = s => LABK[s.dev] || s.lab, keyb = () => LOC.seats.filter(s => s.dev !== 'pad'), lobbyOn = () => LOC.on && App.scr === 'modal' && !!$('.loclob');
const kSeat = h => LOC.seats.find(s => s.dev === 'k' + h) || (keyb().length === 1 ? keyb()[0] : null); // one player at the keyboard may use both halves
const locAct = (s, k, v) => { if (k === 'em') s.inp.ek = v; s.inp[k] = (s.inp[k] + 1) % 1000; };
const LORDER = [6, 7, 11, 9, 13, 8, 12, 10, 0, 1, 2, 3, 4, 5];
function locSkin(s, step) { const ok = LORDER.filter(i => medals() >= SKINS[i].need && !LOC.seats.some(q => q !== s && q.s === i)), n = ok.indexOf(s.s); s.s = n < 0 ? ok[0] : ok[(n + step + ok.length) % ok.length]; }
const locName = () => { LOC.seats.forEach((s, i) => { s.n = 'Игрок ' + (i + 1); s.pid = 'seat' + i; }); App.roster = LOC.seats.slice(); };
function locJoin(dev, p) {
  if (LOC.seats.some(s => dev === 'pad' ? s.pad === p.index : s.dev === dev)) return; LOC.msg = '';
  if (LOC.seats.length > 3) { LOC.msg = 'За столом уже четверо. Кто-то должен выйти, чтобы сесть.'; Snd.fx('tick'); return locScr(); }
  const s = { dev, pad: p ? p.index : -1, lab: p ? padLab(p.id) : null, inp: { d: -1, b: 0, u: 0, q: 0, r: 0, em: 0, ek: 0 }, held: [], pd: -1, s: LOC.seats.length ? -1 : save.skin, b: save.bomb, o: save.tool }; LOC.seats.push(s); locSkin(s, 0); locName(); Snd.fx('pick'); locScr();
}
function locLeave(s) { LOC.seats = LOC.seats.filter(q => q !== s); LOC.msg = ''; locName(); locScr(); }
function locStart() { if (LOC.seats.length < 2) { LOC.msg = 'Нужно хотя бы двое.'; return locScr(); } ACT.startnet(); }
const locClear = () => { for (const s of LOC.seats) { s.held.length = 0; s.pd = -1; } };

// ---------- keyboard ----------
function locKey(e) { // true when the key is used up here
  if (!LOC.on || e.ctrlKey || e.metaKey || e.altKey) return false; const h = HALF[e.code];
  if (App.scr === 'game') {
    if (!h) { if (e.code === 'Tab') e.preventDefault(); if (!e.repeat) { if (e.code === 'KeyH') hintSwitch(); else if (e.code === 'Escape') pause(); } return true; }
    e.preventDefault(); keysBack(); const s = kSeat(h[0]); if (!s) return true; if (h[1] === 'd') { if (!s.held.includes(h[2])) s.held.push(h[2]); } else if (!e.repeat) locAct(s, h[1], h[2]); return true;
  }
  if (!h || !lobbyOn()) return false; const f = document.activeElement; if (f && f.matches('button:focus-visible') && /^(Enter|Space|NumpadEnter)$/.test(e.code)) return false; // a button chosen with Tab still works
  e.preventDefault(); if (e.repeat) return true; const s = LOC.seats.find(q => q.dev === 'k' + h[0]); if (!s) locJoin('k' + h[0]); else if (h[1] === 'd' && h[2] & 1) { locSkin(s, h[2] === 1 ? 1 : -1); locScr(); } else if (h[1] === 'q') locLeave(s); return true;
}
function locKeyUp(e) { const h = HALF[e.code]; if (!h || h[1] !== 'd') return; const s = kSeat(h[0]), i = s ? s.held.indexOf(h[2]) : -1; if (i >= 0) s.held.splice(i, 1); }

// ---------- gamepads ----------
const padList = n => navigator.getGamepads ? [...navigator.getGamepads()].filter(p => p && p.connected && p.buttons.length > n) : [];
function padDir(p) { // cross, stick, or the cross that some systems report as axes 6 and 7
  const b = i => !!(p.buttons[i] && p.buttons[i].pressed), hat = p.mapping !== 'standard' && p.axes.length > 7, st = (x, y, m) => Math.max(abs(x), abs(y)) < m ? -1 : abs(x) > abs(y) ? (x > 0 ? 1 : 3) : y > 0 ? 2 : 0;
  const d = b(12) ? 0 : b(15) ? 1 : b(13) ? 2 : b(14) ? 3 : st(p.axes[0] || 0, p.axes[1] || 0, .45); return d < 0 && hat ? st(p.axes[6], p.axes[7], .5) : d;
}
function locPads() {
  const l = padList(3), scr = App.scr, lob = lobbyOn(), lost = () => LOC.seats.find(s => s.lost);
  for (const s of LOC.seats.slice()) if (s.pad >= 0 && !s.lost && !l.some(p => p.index === s.pad)) { if (lob) { locLeave(s); continue; } s.lost = 1; s.pd = -1; if (App.scr === 'game') pause(); else if (App.scr === 'pause') { App.scr = 'game'; pause(); } }
  for (const s of LOC.seats) if (s.lost && l.some(p => p.index === s.pad)) { s.lost = 0; if (App.scr === 'pause') { App.scr = 'game'; pause(); } }
  for (const p of l) {
    const w = LOC.was[p.index] || (LOC.was[p.index] = { d: -1 }), hit = i => { const v = !!(p.buttons[i] && p.buttons[i].pressed), r = v && !w[i]; w[i] = v; return r; }, k = Array.from({ length: 10 }, (_, i) => hit(i)), d = padDir(p), turn = d >= 0 && d !== w.d; w.d = d; let s = LOC.seats.find(q => q.pad === p.index && !q.lost);
    if (!s && !lob && k[0] && lost()) { s = lost(); s.pad = p.index; s.lab = padLab(p.id); s.lost = 0; if (App.scr === 'pause') { App.scr = 'game'; pause(); } continue; } // another gamepad takes the place of a lost one
    if (App.scr !== scr) break;
    if (lob) { if (!s) { if (k[0] || k[9]) locJoin('pad', p); } else if (k[9]) { locStart(); break; } else if (k[1]) locLeave(s); else if (turn && d & 1) { locSkin(s, d === 1 ? 1 : -1); locScr(); } continue; }
    if (scr === 'game') { if (!s) continue; s.pd = d; if (k[9]) { pause(); break; } if (k[0]) locAct(s, 'b'); if (k[2]) locAct(s, 'u'); if (k[1]) locAct(s, 'q'); if (k[4] || k[5]) locAct(s, 'r'); if (k[3]) locAct(s, 'em', rnd(4)); continue; }
    if (scr === 'pause' && k[9]) { ACT.resume(); break; } if (performance.now() - LOC.shown < 800) continue; if (turn) padMove(d); if (k[0]) { const b = $('#ui .padf'); if (b) { b.click(); break; } }
  }
}
function padMove(d) { const l = [...document.querySelectorAll('#ui button')].filter(b => !b.disabled), i = l.findIndex(b => b.classList.contains('padf')), b = l[i < 0 ? 0 : (i + (d === 1 || d === 2 ? 1 : -1) + l.length) % l.length]; if (i >= 0) l[i].classList.remove('padf'); if (b) { b.classList.add('padf'); b.scrollIntoView({ block: 'nearest' }); } }
function locShow() { LOC.shown = performance.now(); locClear(); if (!LOC.on || App.scr === 'game' || $('.loclob') || !LOC.seats.some(s => s.pad >= 0)) return; const b = $('#ui .ups button') || $('#ui .red'); if (b) b.classList.add('padf'); } // results and pause can be read and pressed from a gamepad
const locNote = () => { const s = LOC.on && LOC.seats.find(q => q.lost); return s ? `<p class="lost" role="status">${s.n}: геймпад отключился. Подключи его снова или нажми ${s.lab[1]} на другом.</p>` : ''; };
addEventListener('gamepadconnected', () => { if (App.scr === 'menu') busy('Геймпад подключён. Играть вместе: «Вместе за одним экраном».'); else if (lobbyOn()) locScr(); });
addEventListener('gamepaddisconnected', () => { if (lobbyOn()) setTimeout(() => lobbyOn() && locScr(), 50); });

// ---------- the table: who plays and with what ----------
const PADA = () => memo('padico', 24, 18, g => { px(g, INK, 4, 2, 16, 11); px(g, INK, 1, 5, 22, 9); px(g, INK, 0, 9, 7, 8); px(g, INK, 17, 9, 7, 8); px(g, '#dfe8fa', 5, 3, 14, 9); px(g, '#dfe8fa', 2, 6, 20, 6); px(g, '#dfe8fa', 1, 10, 5, 6); px(g, '#dfe8fa', 18, 10, 5, 6); px(g, '#ffffff', 5, 3, 14, 1); px(g, '#b3c2e2', 1, 15, 5, 1); px(g, '#b3c2e2', 18, 15, 5, 1); px(g, INK, 5, 5, 2, 6); px(g, INK, 3, 7, 6, 2); px(g, '#ff2d55', 19, 7, 2, 2); px(g, '#2fbf4a', 17, 9, 2, 2); px(g, '#2f7fe6', 15, 7, 2, 2); px(g, '#ffc21f', 17, 5, 2, 2); });
const DEVN = s => s.dev === 'k1' ? 'клавиатура слева' : s.dev === 'k2' ? 'клавиатура справа' : 'геймпад';
const kb = l => l.map(k => `<kbd>${k}</kbd>`).join(' ');
function locScr() {
  LOC.on = true; locName(); const R = LOC.seats, y = lobbyOn() ? $('#ui').scrollTop : 0, pads = padList(3), has = d => R.some(s => s.dev === d); if (App.cfg.ar !== 'random' && !fits(App.cfg.ar)) App.cfg.ar = 'random';
  show('modal', `<section class="card pop wide loclob"><h2>Вместе за одним экраном</h2><p>Нажми свою кнопку и садись за стол. До четырёх игроков.</p>
  <div class="joins"><button data-a="ljoin" data-v="k1" class="${has('k1') ? 'sel' : ''}"><span>${kb(['WASD', 'Пробел'])}</span><b>Клавиатура слева</b><small>${has('k1') ? 'уже за столом' : 'нажми Пробел'}</small></button><button data-a="ljoin" data-v="k2" class="${has('k2') ? 'sel' : ''}"><span>${kb(['←↑↓→', 'Enter'])}</span><b>Клавиатура справа</b><small>${has('k2') ? 'уже за столом' : 'нажми Enter'}</small></button><div class="${has('pad') ? 'sel' : ''}"><span>${pic(PADA(), 2)}</span><b>Геймпады</b><small>${pads.length ? `найдено: ${pads.length}, нажми ${padLab(pads[0].id)[1]}` : 'подключи и нажми A'}</small></div></div>
  <p class="lost" role="status">${esc(LOC.msg)}</p>
  <div class="seats loc">${[0, 1, 2, 3].map(i => { const s = R[i]; if (!s) return '<div><span class="q">+</span><small>свободно</small></div>'; const k = labOf(s); return `<div class="on s${i}">${face(s.s, 2)}<b>${s.n}</b><small>${DEVN(s)}</small><span class="lbt"><button data-a="lsk" data-v="${i}:-1" aria-label="${s.n}: прошлый герой">◀</button><button data-a="lsk" data-v="${i}:1" aria-label="${s.n}: следующий герой">▶</button><button data-a="lout" data-v="${i}" aria-label="${s.n}: выйти">✕</button></span><dl>${[['Ходить', k[0]], ['Бомба', k[1]], ['Бросок', k[2]], ['Механизм', k[3]], ['Сменить', k[4]]].map(([t, q]) => `<div><dt>${t}</dt><dd><kbd>${q}</kbd></dd></div>`).join('')}</dl></div>`; }).join('')}</div>
  <p class="gd">Героя меняют кнопками влево и вправо. Один за клавиатурой может ходить и WASD, и стрелками.</p>
  ${btn('lgo', R.length < 2 ? 'Ждём второго игрока' : 'Начать', R.length < 2 ? '' : 'red')}${cfgHTML(1)}${btn('menu', 'Назад')}</section>`); $('#ui').scrollTop = y;
}
const locTiny = z => { const d = devicePixelRatio || 1, [w, h] = SIZES[z]; return LOC.on && Math.max(1, Math.floor(Math.min(innerWidth * d / (w * 16 + 4), innerHeight * d / (h * 16 + 26)))) * 16 / d < 26; }; // everybody shares one picture, so a big arena may come out too small to read
const locOpen = () => { LOC.msg = ''; for (const p of padList(3)) { const w = LOC.was[p.index] = { d: padDir(p) }; p.buttons.forEach((b, i) => w[i] = b.pressed); } LOC.seats = LOC.seats.filter(s => !s.lost); locScr(); };

// ---------- on the screen during a battle ----------
const TAGA = i => memo('tag' + i, 13, 15, g => { px(g, INK, 0, 0, 13, 11); px(g, INK, 3, 11, 7, 2); px(g, INK, 5, 13, 3, 2); px(g, SEATS[i], 1, 1, 11, 9); px(g, SEATS[i], 4, 10, 5, 2); px(g, SEATS[i], 6, 12, 1, 2); const n = text(i + 1, '#fff'); g.drawImage(n, 6 - (n.width >> 1) + 1, 0); });
const WALKA = d => memo('walk' + d, 41, 28, g => { // four keys the way they lie on the keyboard
  [[14, 0, 0], [0, 14, 3], [14, 14, 2], [28, 14, 1]].forEach(([x, y, i]) => { px(g, INK, x, y, 13, 14); px(g, '#8d97b8', x + 1, y + 11, 11, 2); px(g, '#fff', x + 1, y + 1, 11, 10); if (d === 'k1') { const t = text('WDSA'[i], INK, 8, null); g.drawImage(t, x + 7 - (t.width >> 1), y - 1); return; }
    for (let q = 0; q < 4; q++) { const w = q * 2 + 1; if (i === 0) px(g, INK, x + 6 - q, y + 2 + q, w, 1); if (i === 2) px(g, INK, x + 6 - q, y + 9 - q, w, 1); if (i === 3) px(g, INK, x + 2 + q, y + 6 - q, 1, w); if (i === 1) px(g, INK, x + 10 - q, y + 6 - q, 1, w); } if (i === 0) px(g, INK, x + 5, y + 6, 3, 4); if (i === 2) px(g, INK, x + 5, y + 2, 3, 4); if (i === 3) px(g, INK, x + 6, y + 5, 4, 3); if (i === 1) px(g, INK, x + 3, y + 5, 4, 3); }); });
function locMarks(G, g) { // a numbered tag over every hero, and his keys during the countdown
  for (const a of G.a) { if (a.bot || a.left || !(a.hp > 0 || a.gw)) continue; const s = LOC.seats[a.slot], m = V.mk[a.slot]; if (!s) continue; const X = a.hp > 0 && m ? m[0] : rd(a.rx * 16) - 1, Y = a.hp > 0 && m ? m[1] : rd(a.ry * 16) - 12, up = V.calm || G.t > 3 ? 0 : rd(abs(Math.sin(V.t * 6)) * 3), y = Math.max(24 - V.oy, Y - 14 - up - (['adam', 'ray', 'vega'].includes(heroKey(a)) ? 5 : 0) - (V.emo[a.slot] ? 14 : 0)); g.drawImage(TAGA(a.slot), X + 3, y); if (G.cd > 0 && G.cd < 90) { const im = s.dev === 'pad' ? PADA() : WALKA(s.dev), up2 = a.ry > GH / 2; g.drawImage(im, Math.max(2, Math.min(GW * 16 - 2 - im.width, X + 9 - (im.width >> 1))), up2 ? y - im.height - 2 : Y + 27); } }
}
function locRows(G, a, s, n) {
  const k = labOf(s), t = a && TOOLS.find(q => q.k === a.tool) || TOOLS[0]; if (!a || a.hp <= 0) return a && a.gw && !a.left ? [[k[0], 'Кататься', 1], [k[1], 'Кинуть бомбу', !(a.gc > 0), 'b']] : [['', 'Выбыл до конца раунда', 1]];
  const u = useText(G, a), r = [[k[0], 'Ходить, пинать', 1], [k[1], 'Бомба', 1, 'b'], [k[2], a.br > 0 && u[1] === 'Кирпич' ? 'Кирпич, ' + a.br : u[1], u[2], 'u'], [k[3], a.tn > 0 ? `${t.n}, ${a.tn}` : 'Пусто', a.tn > 0, 'q'], [k[4], 'Сменить', 1, 'r']]; if (n < 3) r.push([k[5], 'Реакция', 1, 'em']); return r;
}
function locHint(G) { // one card of keys for every player, in his colour, on his side of the screen
  const el = $('#lh'), game = LOC.on && App.scr === 'game' && !G.demo, show = game && save.hk !== 0; if (el.hidden === show) { el.hidden = !show; LOC.key = ''; } if (!LOC.on) return false; $('#hb').hidden = !game || show; if (!show) return true;
  const n = LOC.seats.length, card = V.side >= 120, w = Math.min(214, V.side - 14) | 0, nar = card && w < 180, rows = LOC.seats.map((s, i) => locRows(G, G.a.find(a => !a.bot && a.slot === i), s, n)), top = Math.ceil(24 * V.s / (devicePixelRatio || 1)) + 8, k = JSON.stringify([rows, card, w, top]);
  if (k !== LOC.key) { LOC.key = k; el.className = (card ? 'side' : 'low') + (nar ? ' nar' : '') + ' n' + n; el.style.top = card ? top + 'px' : ''; const one = i => `<section class="lp s${i}" style="${card ? `width:${w}px` : ''}"><h4><i>${i + 1}</i>${LOC.seats[i].n}</h4>${rows[i].map(r => `<p class="${r[2] ? '' : 'dim'}" data-s="${i}" data-i="${r[3] || ''}">${r[0] ? `<kbd>${r[0]}</kbd>` : ''}<span>${nar && r[1] === 'Ходить, пинать' ? 'Ходить' : r[1]}</span></p>`).join('')}</section>`; el.innerHTML = [[0, 3], [2, 1]].map(q => `<div>${q.filter(i => i < n).map(one).join('')}</div>`).join(''); // the cards stand in the corners where the heroes start
    LOC.seen = {}; }
  for (const p of el.querySelectorAll('[data-i]')) { const i = p.dataset.i; if (!i) continue; const v = LOC.seats[p.dataset.s].inp[i], id = p.dataset.s + i, q = LOC.last || (LOC.last = {}); if (q[id] !== undefined && q[id] !== v) { p.classList.add('hit'); setTimeout(() => p.classList.remove('hit'), 160); } q[id] = v; }
  return true;
}
