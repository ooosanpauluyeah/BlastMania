// Screens, input, game loop
const $ = q => document.querySelector(q), esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const DESK = window.BMDESK || null; // the offline program for Windows, Linux and Mac: the save is a file there, and there are no online rooms
let save = { n: '', skin: 6, bomb: 'classic', tool: 'trap', med: {}, best: {}, rec: 0, vm: 70, vs: 70, mm: 0, ms: 0, con: 0 };
try {
  const old = JSON.parse((DESK ? DESK.load() : localStorage.getItem('blastmania')) || '{}'); if (!old.lv) for (const k of ['med', 'best']) if (old[k]) old[k] = Object.fromEntries(Object.entries(old[k]).map(([i, v]) => [i in OLDLV ? OLDLV[i] : isNaN(i) ? i : +i + 3, v])); // levels moved in 3.4, medals follow them
  if (old.mute) old.mm = old.ms = 1; delete old.mute; Object.assign(save, old, { lv: 2 });
} catch (e) { }
if (save.n && nick(save.n) !== save.n) save.n = '';
const seasonLook = () => { setSeason(save.plain !== SEAR); seasonArt(); }; seasonLook(); // save.plain: the holiday this player has switched off
const store = () => { try { const s = JSON.stringify(save); if (DESK) DESK.save(s); else localStorage.setItem('blastmania', s); } catch (e) { } };
const pop = b => (b & 1) + (b >> 1 & 1) + (b >> 2 & 1), medals = () => Object.values(save.med).reduce((s, b) => s + pop(b), 0);
const PID = Math.random().toString(36).slice(2, 8);
const App = { scr: 'menu', G: null, role: 'solo', run: null, vs: null, me: -1, roster: [], cfg: { md: 'vs', th: save.th === 'random' || themeKeys().includes(save.th) ? save.th : SAR, ar: 'random', bots: 3, lim: 120, need: 3, gm: 'std', ch: 1, sz: 'auto' }, paused: false, wins: {} };
const myInfo = () => ({ pid: PID, n: nick(save.n), s: save.skin, b: save.bomb, o: save.tool });
const online = () => App.role !== 'solo';
const sizeNow = () => { const n = App.roster.filter(r => !r.gone).length, z = App.cfg.sz, q = SIZES[z] ? z : n > 7 ? 'l' : n > 4 ? 'm' : 's'; return n > 4 && q === 's' ? 'm' : q; }; // more than four players never squeeze into the small arena
const fits = (ar, z = sizeNow()) => z === 's' || !ONLYS.includes(ar);

// ---------- input ----------
const held = [], inp = { d: -1, b: 0, u: 0, q: 0, r: 0, em: 0, ek: 0 };
const KEYD = { ArrowUp: 0, KeyW: 0, ArrowRight: 1, KeyD: 1, ArrowDown: 2, KeyS: 2, ArrowLeft: 3, KeyA: 3 };
const act = k => { inp[k] = (inp[k] + 1) % 1000; };
const emote = k => { inp.ek = k; act('em'); };
addEventListener('keydown', e => {
  Snd.start(); if (e.target.matches && e.target.matches('input')) return; if (locKey(e)) return;
  if (App.scr !== 'game') return;
  const d = KEYD[e.code]; if (d !== undefined || /^(Space|Key[EXQCRH])$/.test(e.code)) keysBack(); if (d !== undefined) { e.preventDefault(); if (!held.includes(d)) held.push(d); return; }
  if (e.repeat) return; GP.used = 0; if (e.code === 'KeyH') return hintSwitch();
  if (e.code === 'Space') { e.preventDefault(); act('b'); } else if (e.code === 'KeyE' || e.code === 'KeyX') act('u'); else if (e.code === 'KeyQ' || e.code === 'KeyC') act('q'); else if (e.code === 'KeyR' || e.code === 'Tab') { e.preventDefault(); act('r'); } else if (/^(Digit|Numpad)[1-4]$/.test(e.code)) emote(+e.code.slice(-1) - 1); else if (e.code === 'Escape') pause();
});
addEventListener('keyup', e => { if (LOC.on) locKeyUp(e); const d = KEYD[e.code], i = held.indexOf(d); if (i >= 0) held.splice(i, 1); });
addEventListener('blur', () => { held.length = 0; stickD = -1; locClear(); });
let stickD = -1;
const GP = { was: {}, d: -1 };
function gamepad() { // any standard pad: stick or arrows, A bomb, X throw, B trap, Y reaction, Start pause
  if (LOC.on) { GP.d = -1; return locPads(); } const p = padList(9)[0]; if (!p) { GP.d = -1; return; }
  const b = i => !!(p.buttons[i] && p.buttons[i].pressed); GP.d = padDir(p);
  if (p.buttons.some(q => q.pressed) || GP.d >= 0) GP.used = 1; const edge = (i, f) => { const v = b(i); if (v && !GP.was[i]) f(); GP.was[i] = v; }, game = App.scr === 'game';
  edge(0, () => game && act('b')); edge(2, () => game && act('u')); edge(1, () => game && act('q')); edge(4, () => game && act('r')); edge(5, () => game && act('r')); edge(3, () => game && emote(rnd(4))); edge(9, () => (game || App.scr === 'pause') && pause());
}
function dirNow(G, a) { // newest key wins; if it is blocked, an older one still works
  if (stickD >= 0) return stickD; if (GP.d >= 0) return GP.d; return dirKeys(held, G, a);
}
function dirKeys(held, G, a) {
  for (let i = held.length - 1; i >= 0; i--) { const d = held[i]; if (i === 0 || !a || !G.blocked(a, rd(a.x) + DX[d], rd(a.y) + DY[d]) ) return d; }
  return held.length ? held[held.length - 1] : -1;
}
function touchUI() {
  const on = () => { if (!document.body.classList.contains('touch')) { document.body.classList.add('touch'); resize(); } };
  addEventListener('pointerdown', e => { Snd.start(); if (e.pointerType === 'touch') on(); }, true); if (matchMedia('(pointer:coarse)').matches) on();
  const st = $('#stick'), kn = $('#knob'); let id = null;
  const mv = e => { const r = st.getBoundingClientRect(), x = e.clientX - r.left - r.width / 2, y = e.clientY - r.top - r.height / 2, m = Math.hypot(x, y), k = Math.min(1, 40 / (m || 1)); kn.style.transform = `translate(${x * k}px,${y * k}px)`; stickD = m < 12 ? -1 : abs(x) > abs(y) ? (x > 0 ? 1 : 3) : (y > 0 ? 2 : 0); };
  st.onpointerdown = e => { id = e.pointerId; st.setPointerCapture(id); mv(e); }; st.onpointermove = e => { if (e.pointerId === id) mv(e); };
  st.onpointerup = st.onpointercancel = () => { id = null; stickD = -1; kn.style.transform = ''; };
  for (const [q, k] of [['#tb', 'b'], ['#tu', 'u'], ['#tq', 'q'], ['#tr', 'r']]) $(q).onpointerdown = e => { e.preventDefault(); act(k); if (navigator.vibrate) navigator.vibrate(12); };
  $('#te').onpointerdown = e => { e.preventDefault(); $('#emos').hidden = !$('#emos').hidden; };
  $('#emos').innerHTML = EMO.map((_, i) => `<button data-e="${i}" aria-label="${['Смех', 'Злость', 'Сердце', 'Испуг'][i]}">${pic(emoArt(i), 2)}</button>`).join('');
  for (const b of document.querySelectorAll('#emos button')) b.onpointerdown = e => { e.preventDefault(); emote(+b.dataset.e); $('#emos').hidden = true; };
}

// ---------- screens ----------
const pic = (c, z = 2, cls = '') => `<img class="px ${cls}" alt="" width="${c.width * z}" height="${c.height * z}" src="${c.dataURL || (c.dataURL = c.toDataURL())}">`;
const face = (s, z = 3) => z > 5 ? pic(PORTA(SKINS[s % SKINS.length].k, 1), 3) : z < 3 ? pic(ICONA(SKINS[s % SKINS.length].k), z) : pic(FULLA(hero(SKINS[s % SKINS.length].k, 2, 0)), z); // the winner gets a portrait
const medal = (b, i) => `<i class="medal m${i} ${b >> i & 1 ? 'on' : ''}" title="${['Бронза', 'Серебро', 'Золото'][i]}"></i>`;
const MEDTXT = ['Бронза', 'Серебро', 'Золото'];
const floorPic = (g, th) => { const q = THEME[th]; for (let y = 0; y < 3; y++) for (let x = 0; x < 4; x++) { px(g, (x + y) & 1 ? q.a : q.b, x * 16, y * 16 - 4, 16, 16); px(g, q.l, x * 16, y * 16 - 4, 16, 1); } };
const themePic = th => memo('thm' + th, 64, 40, g => { floorPic(g, th); [[H, 0, 0, 4], [S, 0, 16, 4], [S, 1, 32, 4], [H, 0, 48, 4], [S, 2, 0, 23], [S, 3, 16, 23], [S, 0, 48, 23]].forEach(([k, v, x, y]) => putTile(g, k, v, x, y, th)); g.drawImage(bombArt('classic', 0), 31, 21); });
const anyPic = () => memo('thmany', 64, 40, g => themeKeys().slice(0, 4).forEach((th, i) => { const q = THEME[th]; px(g, q.a, i * 16, 0, 16, 40); px(g, q.l, i * 16, 0, 1, 40); putTile(g, H, 0, i * 16, 4, th); putTile(g, S, i, i * 16, 23, th); }));
function thumb(ar, th = THEMES[ar] ? ar : 'market') { // a trick of an arena in the clothes of a theme
  return memo('th' + ar + th, 64, 40, g => {
    const P = PP(g), st = skin(th).st, bl = skin(th).bl, put = (k, v, x, y) => putTile(g, k, v, x, y, th), im = (c, x, y) => g.drawImage(c, x, y); floorPic(g, th);
    if (ar === 'glass') { [[1, 0, 0, 0], [2, 1, 16, 0], [3, 0, 32, 0], [0, 1, 48, 0], [0, 1, 0, 16], [3, 1, 16, 16], [2, 0, 32, 16], [1, 1, 48, 16], [0, 0, 0, 32], [1, 1, 16, 32], [0, 0, 32, 32], [0, 1, 48, 32]].forEach(([s, v, x, y]) => im(GLASSA(s, v, th), x, y)); return; }
    if (ar === 'carrot') { const b = skin(th).bd; P(b[0], [0, 0, 64, 40]); P(b[1], [3, 5, 3, 1], [24, 30, 3, 1], [50, 6, 3, 1]); P(b[2], [12, 20, 2, 1], [40, 4, 2, 1]); put(H, 0, 0, 4); im(BED(CAR, 0, th), 20, 2); im(BED(CAR, 1, th), 40, 2); im(BED(HOLE, 0, th), 20, 21); im(BED(CAR, 0, th), 40, 21); return; }
    if (ar === 'pool' || ar === 'choc') { P(st[0], [0, 22, 64, 14], [46, 0, 14, 36]); P(st[2], [0, 34, 46, 2], [44, 0, 2, 22]); P(st[1], [6, 27, 6, 1], [24, 30, 6, 1], [50, 8, 1, 6], [54, 18, 1, 6]); if (ar === 'choc') g.drawImage(FOUNTA(0, th), 6, -8); else { im(rollA(0, th), 24, 2); put(S, 0, 2, 4); } return; }
    if (ar === 'mech') { P(bl[0], [0, 20, 64, 16]); P(bl[1], [0, 20, 64, 2]); P(bl[2], [0, 34, 64, 2]); for (let i = 0; i < 5; i++) for (const q of [0, 1, 2]) P(bl[3], [4 + i * 13 + q, 24 + q, 2, 1], [4 + i * 13 + q, 31 - q, 2, 1]); put(H, 0, 0, 3); put(S, 1, 48, 3); im(bombArt('classic', 0), 24, 17); return; }
    if (ar === 'fall' || ar === 'shift') { const k = ar === 'fall' ? 1 : 2; [[0, 23, k], [16, 23, k], [32, 23, k], [16, 7, k], [48, 23, 4], [48, 7, 4]].forEach(([x, y, v]) => put(T, v, x, y)); return; }
    put(H, 0, 0, 4); put(S, 2, 48, 23);
    if (ar === 'snake') { im(snakeArt('b', 0, 2, th), 42, 0); im(snakeArt('b', 0, 1, th), 30, 8); im(snakeArt('h', 3, 0, th), 16, 17); return; } put(S, 0, 0, 23);
    if (ar === 'train') { for (let x = 0; x < 64; x += 8) P('#a9743f', [x + 1, 21, 5, 15]); P('#5b6690', [0, 24, 64, 3], [0, 31, 64, 3]); P('#dbe5f7', [0, 24, 64, 1], [0, 31, 64, 1]); im(TRAINA(1, th), -6, 10); im(TRAINA(0, th), 26, 10); return; }
    if (ar === 'walls') { im(GATEA(0, th), 20, 4); im(GATEA(1, th), 32, 2); im(GATEA(1, th), 20, 19); } if (ar === 'jump') { im(GDA('spring', 0, 1), 20, 3); im(GDA('spring', 0, 0), 31, 20); } if (ar === 'dark') { P('#14103a', [0, 0, 64, 40]); P('#3a3478', [20, 8, 24, 26], [24, 4, 16, 34], [16, 14, 32, 14]); P('#ffe9a8', [25, 12, 14, 18], [22, 15, 20, 12]); im(bombArt('classic', 0), 24, 13); }
    if (ar === 'ports') for (const [X, Y, a, b] of [[28, 11, '#ff8a2b', '#ffe23d'], [39, 29, '#3d8bff', '#5cf2ff']]) for (let r = 7; r > 0; r -= 2) P(r % 4 > 1 ? a : b, [X - r, Y - r + 1, r * 2, r * 2 - 2], [X - r + 1, Y - r, r * 2 - 2, r * 2]);
    if (ar === 'market') im(CARTA(th), 24, 12); if (ar === 'cave') { P('rgba(20,14,62,.35)', [28, 31, 14, 5]); im(dropA(th), 28, 3); } if (ar === 'aero') { im(PUDA(th), 20, 6); im(PUDA(th), 34, 20); } if (ar === 'candy') { im(GOOA(th), 20, 6); im(GOOA(th), 32, 20); }
    if (ar === 'meadow') for (const [x, y, w] of [[18, 8, 24], [26, 9, 24], [20, 18, 14], [22, 26, 22], [30, 27, 20]]) P('#ffffff', [x, y, w, 1]), P(st[0], [x, y + 1, w, 1]); if (ar === 'ocean' || ar === 'hween') { im(ghostA(0, th), 18, 1); im(ghostA(1, th), 30, 17); }
    if (ar === 'station') { P('rgba(38,48,130,.35)', [24, 30, 12, 3]); HI(g, hero('milk', 2, 0), 21, 0, 0); P('#fff', [16, 8, 1, 3], [42, 12, 1, 3], [44, 4, 1, 1]); } if (ar === 'xmas' || ar === 'village') { im(ICY.includes(th) ? GDA('ice') : PUDA(th), 20, 4); im(ar === 'xmas' ? item('star') : rollA(0, th), 30, 18); } if (ar === 'easter') { im(EGGA(0), 18, 4); im(EGGA(3), 30, 19); }
  });
}
function show(scr, html) {
  App.scr = scr; const u = $('#ui'); u.className = scr + (u.classList.contains(scr) ? ' still' : ''); u.innerHTML = html || ''; u.hidden = scr === 'game'; $('#pad').hidden = scr !== 'game'; $('#gear').hidden = scr !== 'game'; if (scr !== 'game') $('#hb').hidden = true; locShow(); u.scrollTop = 0; held.length = 0; stickD = -1;
  for (const e of u.querySelectorAll('[data-a]')) e.onclick = () => { Snd.start(); Snd.fx('ui'); ACT[e.dataset.a](e.dataset.v, e); };
  for (const e of u.querySelectorAll('[data-vol]')) { const k = e.dataset.vol, off = k === 'vm' ? 'mm' : 'ms'; e.oninput = () => { Snd.start(); save[k] = +e.value; save[off] = +e.value ? 0 : 1; store(); Snd.vol(save); volDraw(); }; e.onchange = () => { if (k === 'vs') Snd.fx('pick'); }; } volDraw();
}
const VOLS = [['vm', 'mm', 'Музыка'], ['vs', 'ms', 'Звуки']];
const volHTML = () => `<div class="vols">${VOLS.map(([k, o, t]) => `<button data-a="snd" data-v="${o}"></button><label><span>${t}</span><input type="range" min="0" max="100" step="5" data-vol="${k}" value="${save[k]}" aria-label="Громкость: ${t.toLowerCase()}"></label><output></output>`).join('')}</div>${trackHTML()}`;
function volDraw() { const u = $('.vols'); if (!u) return; trackDraw(); VOLS.forEach(([k, o, t], i) => { const on = !save[o] && save[k] > 0, b = u.querySelectorAll('button')[i], r = u.querySelectorAll('input')[i]; b.innerHTML = pic(volArt(i, on), 2); b.setAttribute('aria-pressed', on); b.setAttribute('aria-label', (on ? 'Выключить: ' : 'Включить: ') + t.toLowerCase()); r.value = save[k]; r.style.setProperty('--v', save[k] + '%'); r.classList.toggle('off', !on); u.querySelectorAll('output')[i].textContent = on ? save[k] : 'выкл'; }); }
const volArt = (i, on) => memo('vol' + i + on, 14, 14, g => { const P = PP(g), c = on ? '#1d1b45' : '#8d97b8'; if (i) P(c, [1, 5, 3, 4], [4, 4, 1, 6], [5, 3, 1, 8], [6, 2, 1, 10]); else P(c, [5, 1, 7, 2], [5, 1, 1, 9], [11, 1, 1, 7], [2, 9, 4, 3], [8, 7, 4, 3]); if (i && on) P(c, [8, 5, 1, 4], [10, 3, 1, 8], [12, 2, 1, 10]); if (!on) for (let q = 0; q < 12; q++) P('#ff3d63', [1 + q, 1 + q, 2, 1]); });
const conBtn = c => btn('con', `<span>Контраст: ${save.con ? 'вкл' : 'выкл'}</span>`, c + ' ic', '', pic(EYEA(save.con), 2));
const EYEA = on => memo('eye' + (on ? 1 : 0), 14, 12, g => { px(g, INK, 0, 0, 14, 12); px(g, on ? RIMF : '#8d97b8', 1, 1, 6, 10); px(g, on ? RIMO : '#c3cce2', 7, 1, 6, 10); px(g, INK, 4, 3, 6, 6); px(g, '#fff', 5, 4, 4, 4); });
const btn = (a, t, cls = '', v = '', ic = '') => `<button class="b ${cls}" data-a="${a}" data-v="${v}">${ic}${t}</button>`;
const ibtn = (a, t, cls) => btn(a, `<span>${t}</span>`, cls + ' ic', '', pic(MICO[a](), 2));
function menu() {
  const still = App.scr === 'menu' && $('.logo'); leaveNet(); App.run = null; App.role = 'solo'; demo();
  show('menu', `<div class="logo"></div>${SEAR ? btn('season', `<span>${(SEA ? 'Убрать ' : 'Вернуть ') + { winter: 'новогодний', hween: 'хэллоуинский', easter: 'пасхальный' }[SEAR]} вид</span>`, 'sm ic sea', '', pic(HATS[SEAR](), 2)) : ''}${conBtn('sm sea con' + (SEAR ? '' : ' one'))}
  <section class="card hero"><div class="stage"></div><div class="who"><div class="por" aria-hidden="true"></div><div><label for="nm">Имя игрока</label><input id="nm" maxlength="${NICKMAX}" aria-describedby="nw" placeholder="Игрок" value="${esc(save.n)}" autocomplete="off"><p id="nw" role="status">${SKINS[save.skin].n}${medals() ? `, медалей: ${medals()}` : ''}</p></div></div>
  <div class="pickme">${btn('step', '‹', '', -1)}${btn('people', `<span>Выбрать персонажа</span>`, 'yel')}${btn('step', '›', '', 1)}</div>${volHTML()}</section>
  <nav class="card go">${DESK ? '' : `${ibtn('host', 'Создать комнату', 'red')}<form id="jf"><input id="code" maxlength="4" placeholder="Код комнаты" aria-label="Код комнаты" autocomplete="off" spellcheck="false" value="${esc(hashCode())}"><button class="b yel">Войти</button></form>`}${ibtn('local', 'Локальный кооператив', DESK ? 'red' : 'yel')}${ibtn('solo', 'Одиночный режим', 'grn')}${ibtn('map', 'Режим испытаний', 'blue')}${ibtn('school', 'Обучение', save.tut ? '' : 'yel new')}<div class="two">${ibtn('gearup', 'Снаряжение', '')}${ibtn('help', 'Помощь', '')}</div>${DESK ? `${btn('full', 'Окно или весь экран, F11')}<div class="two">${btn('saves', 'Мои сохранения')}${btn('quit', 'Выход')}</div>` : ''}<p id="msg" role="status">${esc(App.msg || '')}</p></nav><footer class="foot">${btn('studio', '<span>BluePage Studio</span>', 'sm ic bp', '', pic(MARKB(), 2))}<p class="ver">Версия 3.11.1${DESK ? ', офлайн' : ''}${SEA === 'hween' ? ', весёлого Хэллоуина!' : SEA === 'easter' ? ', светлой Пасхи!' : SEASON && (d => d.getMonth() === 11 && d.getDate() > 19 || d.getMonth() === 0 && d.getDate() < 15)(new Date()) ? ', с Новым годом!' : ''}</p></footer>`);
  if (!still) { LOGO.t0 = STAGE.t0 = V.t; LOGO.hue = 0; LOGO.p = []; STAGE.n = rnd(8); } App.msg = ''; drawLogo(); stageInit(); porInit();
  const nmsg = $('#nw').textContent;
  $('#nm').oninput = e => { const v = e.target.value, bad = nickBad(v); save.n = bad ? '' : nickTidy(v); store(); e.target.classList.toggle('bad', !!bad); $('#nw').classList.toggle('bad', !!bad); $('#nw').textContent = bad === 'link' ? 'Ссылки и контакты в имени нельзя' : bad ? 'Рекламу в имени нельзя' : nmsg; };
  $('#nm').onchange = e => { if (!nickBad(e.target.value)) e.target.value = save.n; };
  if (DESK) return;
  $('#code').oninput = e => { e.target.value = e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ''); };
  $('#jf').onsubmit = e => { e.preventDefault(); Snd.start(); join($('#code').value); };
}
const hashCode = () => (location.hash.match(/^#([A-Z0-9]{4})$/) || [])[1] || '';
function mapScr() {
  const m = medals(); show('map', `<header>${btn('menu', 'Назад', 'sm')}<h2>Режим испытаний</h2><b class="cnt">${m} / ${LEVELS.filter((l, i) => inSeason(l) || save.med[i]).length * 3}</b></header>
  <p class="sub">Все уровни открыты, начни с любого. После победы выбираешь одно улучшение и едешь дальше.</p>
  <div class="lv">${LEVELS.map((l, i) => { if (!inSeason(l)) return ''; const b = save.med[i] || 0; return `<button data-a="lvl" data-v="${i}">${pic(thumb(l.a, lookTh(chapter(i))), 2, 'th')}<strong>${esc(l.n)}</strong><span>${l.g[2]}</span><em>${[0, 1, 2].map(q => medal(b, q)).join('')}</em></button>`; }).join('')}</div>`);
}
function levelCard(i) {
  const l = LEVELS[i]; show('modal', `<section class="card pop">${pic(thumb(l.a, lookTh(chapter(i))), 4, 'th')}<h2>${esc(l.n)}</h2><p>${ARENAS[l.a].d}.</p><ul class="goals"><li>${medal(1, 0)}<span>${l.g[2]}${l.nofinal ? '' : ', потом босс'}</span></li><li>${medal(2, 1)}<span>${l.s[2]}</span></li><li>${medal(4, 2)}<span>${l.m[2]}</span></li></ul>${btn('go', 'Поехали', 'red', i)}${btn('map', 'К уровням')}</section>`);
}
function gearScr() {
  show('modal', `<section class="card pop wide"><h2>Снаряжение</h2><p>С этим ты начинаешь каждый раунд.</p><h3>Первая бомба</h3><div class="opts">${BTYPES.map(k => `<button data-a="bomb" data-v="${k}" class="${save.bomb === k ? 'sel' : ''}">${pic(bombArt(k, 0), 2)}<b>${BNAMES[k]}</b><small>${BDESC[k]}</small></button>`).join('')}</div><h3>Первый механизм</h3><p>В бою его можно сменить клавишей R.</p><div class="opts">${TOOLS.map(t => `<button data-a="tool" data-v="${t.k}" class="${save.tool === t.k ? 'sel' : ''}">${pic(GDA(t.k, 1), 2)}<b>${t.n}</b><small>${t.d}</small></button>`).join('')}</div>${btn('menu', 'Готово', 'red')}</section>`);
}
function helpScr() {
  show('modal', `<section class="card pop wide"><h2>Как играть</h2><div class="keys"><p><kbd>WASD</kbd> или стрелки</p><p>Ходить. Упрись в бомбу, ящик, тележку или мяч, чтобы пнуть.</p><p><kbd>Пробел</kbd></p><p>Поставить бомбу.</p><p><kbd>E</kbd> или X</p><p>Бросить бомбу рядом или отбить летящую. Если бомбы нет, построить кирпич.</p><p><kbd>Q</kbd> или C</p><p>Поставить механизм.</p><p><kbd>R</kbd></p><p>Сменить механизм.</p><p><kbd>H</kbd></p><p>Показать или скрыть кнопки на экране боя.</p><p><kbd>1</kbd> <kbd>2</kbd> <kbd>3</kbd> <kbd>4</kbd></p><p>Реакция над головой.</p></div><h3>Локальный кооператив</h3><div class="keys"><p>Игрок слева</p><p><kbd>WASD</kbd> ходить, <kbd>Пробел</kbd> бомба, <kbd>E</kbd> бросок, <kbd>Q</kbd> механизм, <kbd>R</kbd> сменить</p><p>Игрок справа</p><p><kbd>←↑↓→</kbd> ходить, <kbd>Enter</kbd> бомба, <kbd>L</kbd> бросок, <kbd>K</kbd> механизм, <kbd>P</kbd> сменить. Или цифровой блок: 0, 1, 2, 3</p></div><p>Ещё можно подключить геймпады, всего до четырёх игроков.</p><p>Геймпад работает и в одиночку: A бомба, X бросок, B механизм, LB сменить механизм, Y реакция.</p>
  <h3>Что ломается</h3><div class="bots one"><p>${pic(tile(S, 0, SAR), 2)}${pic(tile(S, 1, SAR), 2)}<span><b>Всё, что стоит прямо на полу,</b> ломается</span></p><p>${pic(tile(H, 0, SAR), 2)}<span><b>На стальной подставке с заклёпками</b> не ломается никогда, в любой тематике</span></p></div><p>Первый раунд спокойный. Дальше с каждым раундом появляются новые усиления, боты и события.</p>
  <h3>Всё можно пнуть</h3><p>Ящик улетает и сбивает ботов. Замороженный бот катится, как шар в боулинге. Красный ящик TNT взрывается и продолжает цепь. Приёмы заполняют полоску стиля: от бронзы до хаоса.</p>
  <h3>Зверята</h3><p>Найди яйцо и садись верхом. Клавиша E включает трюк, а от первого удара зверёк спасёт тебя и убежит.</p><div class="bots">${PETK.map(k => `<p>${pic(PETA(k, 1, 0), 2)}<span><b>${PETS[k].n}</b> ${PETS[k].d}</span></p>`).join('')}</div>
  <h3>Механизмы</h3><div class="bots">${TOOLS.map(t => `<p>${pic(GDA(t.k, 1), 2)}<span><b>${t.n}</b> ${t.d}</span></p>`).join('')}<p>${pic(GDA('btn'), 2)}<span><b>Кнопка</b> нажми и узнаешь</span></p></div>
  <h3>Бомбы</h3><div class="bots">${BTYPES.map(k => `<p>${pic(bombArt(k, 0), 2)}<span><b>${BNAMES[k]}</b> ${BDESC[k]}</span></p>`).join('')}</div>
  <h3>Режимы</h3><div class="bots one">${Object.keys(GMODES).map(k => `<p>${pic(MODEICO(k), 2)}<span><b>${GMODES[k].n}</b> ${GMODES[k].d}</span></p>`).join('')}</div>
  <h3>События</h3><p>Время от времени арена чудит: бомбопад, ветер, скользкий пол, нашествие, большие головы. Сначала мигает название, потом начинается.</p>
  <h3>Месть</h3><p>Выбыл в классике с друзьями? Катайся по краю и кидай бомбы. Попадёшь в игрока или в трёх ботов, и вернёшься на арену. Так можно один раз за раунд.</p><h3>Тематика</h3><p>Выбирается один раз и держится весь матч. Арены меняются каждый раунд, но в том же стиле.</p><h3>Тетрис</h3><p>Полосатая зона с тенью показывает, куда упадёт фигура. Чем уже рамка, тем меньше времени.</p>
  <h3>Боты</h3><div class="bots">${BOTKEYS.map(k => `<p>${pic(hero(k, 2, 0), 2)}<span><b>${BOTS[k].n}</b> ${BOTS[k].d}</span></p>`).join('')}</div><h3>Предметы</h3><div class="its">${ITKEYS.map(k => `<p>${pic(item(k, 0), 2)}${ITEMS[k].n}</p>`).join('')}</div>${btn('menu', 'Понятно', 'red')}</section>`);
}
const lookTh = th => themeKeys().includes(th) ? th : PLAIN[th] || SAR; // a guest without the holiday sees his own version of a holiday theme
const themeHTML = dis => `<h3>Тематика на весь матч</h3><div class="ars">${['random', ...themeKeys()].map(k => `<button data-a="cfg" data-v="th:${k}" class="${(App.cfg.th === 'random' ? 'random' : lookTh(App.cfg.th)) === k ? 'sel' : ''}" ${dis}>${pic(k === 'random' ? anyPic() : themePic(k), 1, 'th')}<b>${k === 'random' ? 'Сюрприз' : THEMES[k]}</b></button>`).join('')}</div><p class="gd">${App.cfg.th === 'random' ? 'Выпадет одна на весь матч.' : 'Блоки, пол и все приколы будут в этом стиле.'}</p>`;
const cfgHTML = (on) => { const c = App.cfg, z = sizeNow(), dis = on ? '' : 'disabled'; const seg = (k, l) => `<div class="seg">${l.map(([v, t]) => `<button data-a="cfg" data-v="${k}:${v}" class="${String(c[k]) === String(v) ? 'sel' : ''}" ${dis}>${t}</button>`).join('')}</div>`;
  return `${multi() ? `<h3>Режим</h3>${seg('md', [['vs', 'Все против всех'], ['run', 'Вместе на ботов']])}` : ''}${c.md === 'vs' || !multi() ? `${multi() ? '' : '<h3>Режим</h3>'}<div class="ars gms">${Object.keys(GMODES).map(k => `<button data-a="cfg" data-v="gm:${k}" class="${c.gm === k ? 'sel' : ''}" ${dis}>${pic(MODEICO(k), 2)}<b>${GMODES[k].n}</b></button>`).join('')}</div><p class="gd">${GMODES[c.gm].d}.</p>${themeHTML(dis)}${c.gm === 'soccer' ? '' : `<h3>Арены матча</h3><div class="ars"><button data-a="cfg" data-v="ar:random" class="${c.ar === 'random' ? 'sel' : ''}" ${dis}><span class="q">?</span><b>По очереди</b></button>${(MODEAR[c.gm] || ARKEYS).map(k => `<button data-a="cfg" data-v="ar:${k}" class="${c.ar === k ? 'sel' : ''}" ${fits(k) ? dis : 'disabled'}>${pic(thumb(k, lookTh(c.th)), 1, 'th')}<b>${ARENAS[k].n}</b>${fits(k) ? '' : '<small>только обычная</small>'}</button>`).join('')}</div>`}<h3>Размер арены</h3>${seg('sz', [['auto', 'Сама'], ...Object.keys(SIZES).map(k => [k, SIZES[k][2]])])}<p class="gd">Сейчас будет ${SIZES[z].slice(0, 2).join('×')} клеток${z === 's' ? ', до 4 игроков' : LOC.on ? '' : ', до 10 игроков'}.${locTiny(z) ? ' <b>В этом окне всё будет очень мелким.</b>' : ''}</p><div class="row"><div><h3>Боты</h3>${seg('bots', [[0, '0'], [2, '2'], [3, '3'], [4, '4'], [6, '6'], [10, '10']].slice(multi() ? 0 : 1))}</div><div><h3>Раунд</h3>${seg('lim', [[60, '1 мин'], [120, '2 мин'], [180, '3 мин']])}</div></div><h3>События на арене</h3>${seg('ch', [[1, 'Постепенно'], [2, 'Сразу хаос'], [0, 'Без событий']])}` : `<p>Общее прохождение с первого уровня: цели и очки общие, после победы ${LOC.on ? 'вместе выбираете' : 'хозяин комнаты выбирает'} улучшение для всех.</p>${themeHTML(dis)}`}`; };
function soloScr() { LOC.on = false; App.role = 'solo'; App.roster = []; App.cfg.md = 'vs'; if (!App.cfg.bots) App.cfg.bots = 3; duo(`<section class="card pop wide"><h2>Одиночный режим</h2>${cfgHTML(1)}${btn('startvs', 'В бой', 'red')}${btn('menu', 'Назад')}</section>`); }
function lobby() {
  const H1 = App.role === 'host', R = App.roster; if (H1 && App.cfg.ar !== 'random' && !fits(App.cfg.ar)) App.cfg.ar = 'random'; const inv = ['peer', 'ws'].includes(Net.kind());
  duo(`<section class="card pop wide lob"><div class="tick"><p>Код комнаты</p><strong>${esc(Net.code)}</strong><div class="bar">${[...Net.code + Net.code + Net.code].map((c, i) => `<i style="width:${2 + (c.charCodeAt(0) * (i + 3)) % 5}px"></i>`).join('')}</div>${btn('copy', inv ? 'Скопировать ссылку' : 'Скопировать код', 'sm')}</div>
  <p class="gd">Игроков: ${R.length} из ${MAXP}</p><div class="seats">${Array.from({ length: Math.min(MAXP, Math.max(4, R.length + 1)) }, (_, i) => i).map(i => R[i] ? `<div class="on s${i}">${face(R[i].s, 3)}<b>${esc(R[i].n)}</b><small>${i ? (R[i].pid === PID ? 'это ты' : 'в игре') : 'хозяин'}</small></div>` : `<div><span class="q">+</span><small>ждём друга</small></div>`).join('')}</div>
  ${H1 ? btn('startnet', 'Начать', 'red') : '<p class="wait">Ждём, когда хозяин нажмёт «Начать».</p>'}${cfgHTML(H1)}${btn('menu', 'Выйти')}</section>`);
}
function resultRun(o) {
  const li = App.run.li, L = LEVELS[li], last = li >= LASTL, H1 = App.role !== 'client', me = App.G.a.find(a => a.slot === App.me && !a.bot) || (App.G.hud || []).find(a => a.slot === App.me) || LOC.on && (App.G.hud || []).slice().sort((a, b) => b.sc - a.sc)[0], sc = me ? me.sc : 0;
  if (o.ok) { save.med[li] = (save.med[li] || 0) | o.md; } save.best[li] = Math.max(save.best[li] || 0, sc); save.rec = Math.max(save.rec, sc); store();
  let ups = ''; if (o.ok && H1 && !last) { const a = Object.keys(UPG).filter(k => !App.run.up.includes(k)).sort(() => Math.random() - .5).slice(0, 3); ups = `<h3>Выбери улучшение и поехали дальше</h3><div class="ups">${a.map(k => `<button data-a="up" data-v="${k}"><b>${UPG[k].n}</b><span>${UPG[k].d}</span></button>`).join('')}</div>`; }
  show('modal', `<section class="card pop wide"><h2>${o.ok ? (last ? 'Магазин спасён!' : 'Уровень пройден!') : o.late ? 'Время вышло' : 'Бабах! Не вышло'}</h2>${o.ok ? `<div class="big">${[0, 1, 2].map(i => `<div class="${o.md >> i & 1 ? 'got' : ''}">${medal(o.md, i)}<b>${MEDTXT[i]}</b><small>${[L.g, L.s, L.m][i][2]}</small></div>`).join('')}</div>` : `<p>Цель была: ${L.g[2].toLowerCase()}. Попробуй чаще пинать бомбы, а не стоять рядом.</p>`}<dl><div><dt>Очки</dt><dd>${sc}</dd></div><div><dt>Рекорд уровня</dt><dd>${save.best[li]}</dd></div><div><dt>Боты</dt><dd>${App.G.stat.kills}</dd></div><div><dt>Цепь бомб</dt><dd>${App.G.stat.chain}</dd></div></dl>${ups}${H1 ? (o.ok ? '' : btn('retry', 'Ещё раз', 'red')) : '<p class="wait">Хозяин комнаты выбирает, что дальше.</p>'}${H1 ? btn(multi() ? 'tolobby' : 'map', LOC.on ? 'К настройкам' : online() ? 'В комнату' : 'К уровням') : btn('menu', 'Выйти')}</section>`);
}
function resultVs(o, w, names, x = {}) {
  const gm = x.gm || 'std', key = 'gm_' + gm, low = gm === 'boss' || gm === 'race'; let rec = ''; if (x.n && (o === App.me || gm === 'boss')) { const b = save.best[key]; if (b === undefined || (low ? x.n < b : x.n > b)) { save.best[key] = x.n; store(); rec = '<p><b>Новый рекорд!</b></p>'; } else rec = `<p>Твой рекорд: ${b}${low ? ' с' : ''}</p>`; }
  const sum = gm === 'std' || gm === 'last' || gm === 'race' || gm === 'hot';
  const H1 = App.role !== 'client', win = o >= 0 ? names[o] : null;
  show('modal', `<section class="card pop"><h2>${gm === 'boss' ? (win ? 'Боссы повержены!' : 'Босс оказался сильнее') : gm === 'soccer' ? (win ? 'Матч окончен!' : 'Матч окончен') : win ? (o === App.me ? 'Ты победил!' : 'Победа: ' + esc(win.n)) : gm === 'race' ? 'Кубок устоял' : 'Победили боты'}</h2>${x.tx ? `<p>${esc(x.tx)}</p>` : ''}${rec}${win ? `<div class="champ">${face(win.s, 7)}</div>` : `<div class="champ">${pic(hero('hunter', 2, 0, 1), 7)}</div>`}${sum ? `<dl>${names.map((p, i) => `<div><dt>${esc(p.n)}</dt><dd>${w[i] || 0}</dd></div>`).join('')}<div><dt>Боты</dt><dd>${w[-1] || 0}</dd></div></dl>` : x.pt ? `<dl>${names.map((p, i) => `<div><dt>${esc(p.n)}</dt><dd>${x.pt[i] < 0 ? 'выбыл' : x.pt[i] || 0}</dd></div>`).join('')}${(x.bt || []).map(q => BOTS[q[0]] ? `<div><dt>${BOTS[q[0]].n}</dt><dd>${q[1] < 0 ? 'выбыл' : +q[1] || 0}</dd></div>` : '').join('')}</dl>` : ''}${H1 ? btn(multi() ? 'startnet' : 'startvs', 'Ещё матч', 'red') + btn(multi() ? 'tolobby' : 'solo', online() ? 'В комнату' : 'Настройки') : '<p class="wait">Ждём хозяина комнаты.</p>'}${btn('menu', 'В меню')}</section>`);
}
function pause() {
  if (App.scr === 'pause') { return ACT.resume(); } if (App.scr !== 'game') return; App.paused = !online();
  show('pause', `<section class="card pop"><h2>${online() ? 'Меню' : 'Пауза'}</h2>${locNote()}${btn('resume', 'Продолжить', 'red')}${volHTML()}${conBtn('')}${document.body.classList.contains('touch') ? '' : btn('hints', save.hk === 0 ? 'Показать кнопки на экране' : 'Скрыть кнопки на экране')}${document.documentElement.requestFullscreen ? btn('full', 'Во весь экран') : ''}${btn('menu', 'Выйти в меню')}</section>`);
}
const ACT = {
  menu, map: () => { leaveNet(); App.role = 'solo'; demo(); mapScr(); }, solo: soloScr, help: helpScr, gearup: gearScr, lvl: v => levelCard(+v),
  season: () => { save.plain = SEA ? SEAR : ''; store(); seasonLook(); if (App.cfg.ar !== 'random' && !ARKEYS.includes(App.cfg.ar)) App.cfg.ar = 'random'; if (App.cfg.th !== 'random') App.cfg.th = lookTh(save.th); menu(); },
  bomb: v => { save.bomb = v; store(); gearScr(); }, tool: v => { save.tool = v; store(); gearScr(); },
  cfg: v => { const [k, x] = v.split(':'); App.cfg[k] = isNaN(+x) ? x : +x; if (k === 'th') { save.th = x; store(); } if (k === 'gm') { App.cfg.need = GMODES[x].need; if (App.cfg.ar !== 'random' && !(MODEAR[x] || ARKEYS).includes(App.cfg.ar)) App.cfg.ar = 'random'; } if (App.cfg.ar !== 'random' && !fits(App.cfg.ar)) App.cfg.ar = 'random'; const y = $('#ui').scrollTop; if (online()) { lobby(); pushLobby(); } else if (LOC.on) locScr(); else soloScr(); $('#ui').scrollTop = y; },
  saves: () => DESK.folder(), quit: () => DESK.quit(),
  local: locOpen, ljoin: v => locJoin(v), lout: v => locLeave(LOC.seats[+v]), lsk: v => { const [i, d] = v.split(':').map(Number); locSkin(LOC.seats[i], d); locScr(); }, lgo: locStart,
  go: v => { App.role = 'solo'; App.roster = [myInfo()]; startRun(+v, []); }, retry: () => startRun(App.run.li, App.run.up, 0), up: k => { App.run.up.push(k); const s = {}; App.G.hud && App.G.hud.forEach(a => s[a.slot] = a.sc); App.run.sc = s; startRun(App.run.li + 1, App.run.up, 1); },
  startvs: () => { App.role = 'solo'; App.roster = [myInfo()]; again(); startVs(); }, startnet: () => { again(); if (App.cfg.md === 'run') startRun(0, []); else startVs(); },
  tolobby: () => { demo(); App.G.off = 1; if (LOC.on) return locOpen(); lobby(); pushLobby(); }, host, resume: () => { App.paused = false; show('game'); }, snd: v => { save[v] = +!save[v]; const k = v === 'mm' ? 'vm' : 'vs'; if (!save[v] && !save[k]) save[k] = 50; store(); Snd.vol(save); volDraw(); if (v === 'ms') Snd.fx('pick'); }, school,
  pv: v => pvShow(v), track: () => Snd.nextSong(),
  studio: () => { ST.again = 1; studio(); },
  con: () => { save.con = save.con ? 0 : 1; store(); if (App.scr === 'pause') { App.scr = 'game'; pause(); } else menu(); },
  hints: () => { hintSwitch(); App.scr = 'game'; pause(); },
  full: () => { if (DESK) return DESK.full(); (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen()).catch(() => { }); },
  copy: (v, e) => { const t = ['peer', 'ws'].includes(Net.kind()) ? location.href.split('#')[0] + '#' + Net.code : Net.code; (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(() => e.textContent = 'Скопировано', () => e.textContent = t); }
};

// ---------- starting games ----------
let uid = rnd(1e6);
function newGame(o) { setSize(o.sz); const G = new Game(Object.assign({ uid: ++uid }, o)); G.build(); App.G = G; App.acc = 0; App.paused = false; return G; } // a new arena, the menu one too, never inherits the pause
function demo() { const G = newGame({ md: 'vs', ar: pick(SEASON ? ['xmas', 'village', 'cave'] : SEA ? [SEA] : ['market', 'glass', 'carrot', 'mech', 'aero', 'meadow', 'ocean', 'pool', 'candy', 'choc', 'station', 'train', 'walls', 'jump']), demo: 1, cd: 0, ph: 2, bots: 0, limit: 999 }); for (let i = 0, k = rnd(8); i < 5; i++) G.addBot(BOTMIX[(k + i * 3) % 8]); App.me = -1; Snd.mode = 'menu'; }
function dropGone() { // players who left free their seat; scores follow the players who stay
  if (!App.roster.some(r => r.gone)) return; const w = { '-1': App.wins[-1] || 0 }, sc = []; let n = 0;
  App.roster.forEach((r, i) => { if (!r.gone) { w[n] = App.wins[i] || 0; if (App.run && App.run.sc) sc[n] = App.run.sc[i]; n++; } });
  App.wins = w; if (App.run && App.run.sc) App.run.sc = sc; App.roster = App.roster.filter(r => !r.gone); App.king = -1;
}
function seat(G) { dropGone(); if (LOC.on) App.me = -1; App.roster.forEach((p, i) => { const a = G.addHuman({ slot: i, skin: p.s, name: p.n, bt: p.b, tool: p.o, up: App.run ? App.run.up : [], sc: App.run && App.run.sc ? App.run.sc[i] : 0 }); if (LOC.on) { a.in = p.inp; a.lb = a.in.b; a.lu = a.in.u; a.lq = a.in.q; } else if (p.pid !== PID) { a.remote = 1; a.in = Object.assign({ d: -1, b: 0, u: 0, q: 0, r: 0, em: 0, ek: 0 }, p.q); a.lb = a.in.b; a.lu = a.in.u; a.lq = a.in.q; } else { a.in = inp; a.lb = inp.b; a.lu = inp.u; a.lq = inp.q; App.me = i; } a.le = a.in.em || 0; a.lr = a.in.r || 0; if (!App.run && App.king === i) a.kg = 1; }); G.modeStart(); }
const again = () => { App.wins = {}; App.round = App.G && App.G.done && App.G.md === 'vs' ? 1 : 0; const l = themeKeys(); App.th = l.includes(App.cfg.th) ? App.cfg.th : pick(l.filter(k => k !== App.th)); }; // a rematch skips the slowest first round
function startRun(li, up, keep) {
  App.run = { li, up, sc: keep ? App.run.sc : null }; const L = LEVELS[li], mod = L.mod || (li > 6 && Math.random() < .35 ? pick(['fuse', 'rain', 'crowd', 'dark']) : null);
  dropGone(); const G = newGame({ md: 'run', np: App.roster.length, sz: App.roster.length > 4 && fits(L.a, 'm') ? 'm' : 's', ar: L.a, th: multi() && App.th || chapter(li), lv: L, li, mod, lvl: L.open ? 2 : Math.min(3, li >> 2), chaos: li > 3 && !mod && L.a !== 'carrot' ? 1 : 0 }); seat(G); Snd.mode = 'game'; show('game'); pushLobby();
}
function nextArena(ok) { // two arenas to dig through, then an open one
  App.rot = (App.rot || 0) + 1; const l = ok.filter(k => k !== App.lastAr), q = l.filter(k => digs(k) === (App.rot % 3 !== 0)); return pick(q.length ? q : l.length ? l : ok);
}
function startVs() { // every next round of a match brings a little more
  App.run = null; dropGone(); const c = App.cfg, z = sizeNow(), ok = (MODEAR[c.gm] || ARKEYS).filter(k => fits(k, z)), ar = c.gm === 'soccer' ? 'field' : ok.includes(c.ar) ? c.ar : nextArena(ok), n = App.round || 0, one = GMODES[c.gm].need < 2, lvl = +c.ch === 2 ? 3 : Math.min(+c.ch ? 3 : 2, n + one); App.round = n + 1;
  const G = newGame({ md: 'vs', li: -1, sz: z, np: App.roster.length, ar, th: App.th, gm: c.gm, lvl, grow: +c.ch === 1 ? 1 : 0, chaos: +c.ch ? 1 : 0, bots: c.bots, bseed: rnd(8), limit: MODELIM[c.gm] || c.lim });
  App.lastAr = G.ar; seat(G); Snd.mode = 'game'; show('game'); G.emit('banner', 0, 0, (c.gm === 'std' ? ARENAS[G.ar] : GMODES[c.gm]).n.toUpperCase()); pushLobby();
}
function overCheck() {
  const G = App.G, o = G.over; if (!o || G.done) return;
  if (G.demo) { if (!G.pv) demo(); else if (o.t > 1.8) pvNew(); return; }
  if (o.t < 2.6) return; G.done = 1;
  if (G.md === 'tut') return resultSchool();
  if (G.md === 'run') { App.res = { k: 'run', o, id: G.uid }; resultRun(o); pushLobby(); return; }
  App.wins[o.w] = (App.wins[o.w] || 0) + 1; App.king = o.w;
  if (App.wins[o.w] >= GMODES[G.gm].need) { const x = { gm: G.gm, tx: o.tx || '', n: o.n || 0, bt: o.rows || 0, pt: ['treasure', 'chain', 'paint'].includes(G.gm) ? App.roster.map((r, i) => (G.a.find(a => !a.bot && a.slot === i) || {}).pt || 0) : 0 }; App.res = { k: 'vs', o: o.w, id: G.uid, x }; resultVs(o.w, App.wins, App.roster, x); pushLobby(); } else startVs();
}

// ---------- online ----------
const ERR = { noroom: 'Онлайн не подключился. На claude.ai он работает у тех, кто вошёл в аккаунт и кому открыли доступ.', offline: 'Нет связи с сервером комнат. Проверь интернет и попробуй ещё раз.', lost: 'Связь с комнатой оборвалась. Войди по коду ещё раз.', busy: 'Сервер занят. Попробуй позже.', taken: 'Такой код занят. Создай комнату ещё раз.', none: 'Комната с таким кодом не найдена.', full: 'В комнате уже десять игроков.', gone: 'Хозяин закрыл комнату.' };
const fail = e => { leaveNet(); App.msg = ERR[e.message] || ERR.offline; menu(); };
function leaveNet() { clearTimeout(App.jt); LOC.on = false; if (Net.t || online()) Net.close(); App.role = 'solo'; App.roster = []; App.hostPeer = null; App.res = null; }
const busy = t => { const m = $('#msg'); if (m) m.textContent = t; };
async function host() {
  if (App.wait) return; App.wait = 1; busy('Открываем комнату…'); const code = Array.from({ length: 4 }, () => 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[rnd(32)]).join('');
  Net.onData = hostData; Net.onLeft = hostLeft; Net.onDown = e => fail(new Error(e || 'noroom'));
  try { await Net.open(code, true); } catch (e) { App.wait = 0; return fail(e); } App.wait = 0;
  App.role = 'host'; App.roster = [myInfo()]; App.res = null; lobby(); pushLobby();
}
function hostData(peer, d) {
  const m = d && d.P; if (!m || typeof m !== 'object' || typeof m.pid !== 'string') return;
  let p = App.roster.find(r => r.pid === m.pid);
  if (!p) { if (App.roster.length >= MAXP) { return; } p = { pid: m.pid.slice(0, 8), peer, n: nick(m.n), s: abs(m.s | 0) % SKINS.length, b: BTYPES.includes(m.b) ? m.b : 'classic', o: TOOLK.includes(m.o) ? m.o : 'trap' }; if (p.pid !== m.pid) return; App.roster.push(p); Snd.fx('pick'); if (App.scr === 'modal' && !App.res) lobby(); pushLobby(); }
  p.peer = peer; const q = m.q; if (!q) return; const n = v => +v || 0; p.q = { d: q.d >= 0 && q.d < 4 ? q.d | 0 : -1, b: n(q.b), u: n(q.u), q: n(q.q), r: n(q.r), em: n(q.em), ek: n(q.ek) & 3, x: n(q.x), y: n(q.y), e: n(q.e) }; if (q.g !== App.G.uid) p.q.e = -1;
  const a = !App.G.demo && App.G.a.find(a => a.remote && App.seats && App.seats[a.slot] === p.pid); if (a) { a.in = p.q; }
}
function hostLeft(peer) { const i = App.roster.findIndex(r => r.peer === peer); if (i < 1) return; const pid = App.roster[i].pid, a = App.seats && App.G.a.find(a => a.remote && App.seats[a.slot] === pid); if (a) { a.hp = 0; a.left = 1; a.gw = 0; } App.roster[i].gone = 1; if (App.scr !== 'game' && App.scr !== 'pause') { App.roster.splice(i, 1); if (!App.res) lobby(); } pushLobby(); }
function pushLobby() {
  if (App.role !== 'host') return; const G = App.G, play = !G.demo;
  if (App.lastSeat !== G.uid) { App.lastSeat = G.uid; if (play) App.seats = App.roster.map(r => r.pid); else App.roster = App.roster.filter(r => !r.gone); if (!play) App.res = null; }
  if (play && !G.done) App.res = null;
  App.L = { s: App.res ? 'res' : play ? 'game' : 'lobby', res: App.res, cfg: App.cfg, w: App.wins, R: App.roster.map(r => [r.pid, r.n, r.s]), li: App.run ? App.run.li : -1 }; Net.send({ h: 1, L: App.L, G: play ? packed() : null });
}
const enc = new TextEncoder(), size = o => enc.encode(JSON.stringify(o)).length;
function packed() { const o = App.G.pack(); let room = (Net.kind() === 'room' ? 3900 : 15000) - size(App.L || {}) - 40, n = size(o); while (n > room && o.fx.length) { o.fx.shift(); n = size(o); } if (n > room) { o.f = o.f.slice(0, 160); n = size(o); } if (n > room) { o.i = o.i.slice(0, 80); o.tr = ''; } return o; }
async function join(code) {
  code = code.toUpperCase(); if (code.length !== 4) return busy('Код состоит из четырёх букв или цифр.'); if (App.wait) return; App.wait = 1; busy('Ищем комнату ' + code + '…');
  Net.onData = clientData; Net.onLeft = p => { if (p === App.hostPeer) fail(new Error('gone')); }; Net.onDown = e => fail(new Error(e || 'noroom'));
  try { await Net.open(code, false); } catch (e) { App.wait = 0; return fail(e); } App.wait = 0;
  App.role = 'client'; App.ls = ''; App.hostPeer = null; sendMe(); App.jt = setTimeout(() => { if (!App.hostPeer) fail(new Error('none')); }, 9000);
}
function sendMe(a) { Net.send({ P: Object.assign(myInfo(), { q: { d: App.sd === undefined ? -1 : App.sd, b: inp.b, u: inp.u, q: inp.q, r: inp.r, em: inp.em, ek: inp.ek, x: a ? rd(a.x * 100) / 100 : 0, y: a ? rd(a.y * 100) / 100 : 0, e: a ? a.tp : -1, g: App.G ? App.G.uid : 0 } }) }); }
function clientData(peer, d) {
  if (!d || !d.h || !d.L) return; if (App.hostPeer && peer !== App.hostPeer) return;
  try {
    const L = d.L; App.hostPeer = peer; clearTimeout(App.jt); App.heard = performance.now();
    App.roster = L.R.slice(0, MAXP).map(r => ({ pid: String(r[0]), n: nick(r[1]), s: r[2] | 0 })); if (L.res && L.res.x && L.res.x.tx && nickBad(L.res.x.tx)) L.res.x.tx = ''; App.wins = L.w; App.cfg = L.cfg; App.me = App.roster.findIndex(r => r.pid === PID);
    if (App.me < 0 && App.roster.length >= MAXP) return fail(new Error('full'));
    if (d.G) { if (!App.G || !App.G.client || App.G.uid !== d.G.uid) { setSize(d.G.sz); const G = new Game({ client: 1 }); G.uid = d.G.uid; App.G = G; G.unpack(d.G, -2); } else App.G.unpack(d.G, App.me); App.run = L.li >= 0 ? { li: L.li, up: [] } : null; }
    const key = L.s === 'lobby' ? JSON.stringify([L.R, L.cfg]) : L.s + (L.res ? L.res.id : ''); if (key === App.ls) return; App.ls = key;
    if (L.s === 'game') { Snd.mode = 'game'; show('game'); } else if (L.s === 'lobby') { if (!App.G || App.G.client) demo(); App.me = App.roster.findIndex(r => r.pid === PID); lobby(); } else if (L.res.k === 'run') resultRun(L.res.o); else resultVs(L.res.o, L.w, App.roster, L.res.x);
  } catch (e) { console.warn('bad packet', e); }
}

// ---------- loop ----------
let prev = performance.now(), sendT = 0;
function tick(now) {
  let dt = Math.min(.1, (now - prev) / 1000); prev = now; const G = App.G; if (!G) return dt;
  const me = G.a.find(a => a.slot === App.me && !a.bot); gamepad();
  if (!App.paused) {
    const d = App.scr === 'game' ? dirNow(G, me) : -1;
    if (G.client) {
      if (me && me.hp > 0 && G.cd <= 0) { const q = G.steer(me, d, dt); G.move(me, q, dt); if (!me.fz) G.flow(me, dt); App.sd = q; } else App.sd = me && me.gw ? d : -1;
      if ((sendT -= dt) < 0) { sendT = .04; sendMe(me); }
      if (App.role === 'client' && now - App.heard > 12000) { fail(new Error('gone')); return dt; }
    } else {
      inp.d = d; if (LOC.on) LOC.seats.forEach((s, i) => { const a = G.a.find(q => q.slot === i && !q.bot); s.inp.d = App.scr !== 'game' ? -1 : s.pd >= 0 ? s.pd : dirKeys(s.held, G, a); }); App.acc = (App.acc || 0) + dt * (G.over && G.over.t < .3 && !G.demo ? .35 : 1); while (App.acc >= 1 / 60) { App.acc -= 1 / 60; G.step(1 / 60); }
      overCheck(); if (App.role === 'host' && (sendT -= dt) < 0) { sendT = .05; if (!App.G.demo) Net.send({ G: packed() }); }
      if (App.role === 'client' && (App.hb = (App.hb || 0) + dt) > .5) { App.hb = 0; sendMe(); }
    }
  }
  if (!App.G.demo) Snd.mode = App.G.ph > 2 ? 'hot' : 'game'; Snd.uid = App.G.uid; Snd.tune = App.G.demo ? 'menu' : App.G.gm === 'boss' || App.G.ph === 4 ? 'boss' : look(App.G); Snd.quiet = !!App.G.demo && App.scr !== 'game'; if (!ST.on || ST.t > 6.7) Snd.music();
  return dt;
}
function frame(now) {
  requestAnimationFrame(frame); const dt = tick(now), G = App.G; if (!G) return; const lc = LOC.on && !G.demo; if (V.loc !== lc) { V.loc = lc; document.body.classList.toggle('loc', lc); resize(); }
  const me = G.a.find(a => a.slot === App.me && !a.bot); V.names = App.roster; draw(G, App.paused ? 0 : dt, me); if (App.scr === 'menu') { logoTick(); stageTick(); porTick(); } else if (App.scr === 'people') { porTick(); showTick(); } if (!G.demo && me && me.tool !== App.tl) { App.tl = me.tool; $('#tr').innerHTML = pic(GDA(me.tool, 1), 1) + '<small>сменить</small>'; if (save.tool !== me.tool) { save.tool = me.tool; store(); } } if (!G.demo) hud(G, me, { w: App.wins }); hint(G, me); pvBlit(); studioTick();
}
V.c = $('#cv'); V.g = V.c.getContext('2d'); addEventListener('resize', resize); touchUI(); resize(); curInit(); dragInit(); Snd.vol(save); $('#gear').onclick = pause; $('#hb').onclick = e => { e.currentTarget.blur(); hintSwitch(); };
menu(); Net.find(); requestAnimationFrame(frame);
if (document.fonts) document.fonts.load('16px "Press Start 2P"', 'BLASTMANIA').then(drawLogo).catch(() => { });
const POCKET = matchMedia('(pointer:coarse)').matches; // a phone in a pocket stays silent, on a computer the music goes on behind other windows
// a hidden tab must keep hosting, so a worker keeps time when the browser stops drawing
try { const w = new Worker(URL.createObjectURL(new Blob(['setInterval(()=>postMessage(0),40)']))); w.onmessage = () => { if (performance.now() - prev < 100) return; if (online()) tick(performance.now()); else if (!ST.on && !POCKET) Snd.music(); }; } catch (e) { }
