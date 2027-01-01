// The live show to the left of the settings: a real small battle in the chosen mode, arena and theme, played by the computer.
// It is the arena behind the window (App.G with demo and pv set), its picture is copied from the main canvas
const PV = { ev: '', key: '', n: 0, T: 30, ar: '', th: '', run: 0 };
const MODERULE = { // what to do, what happens to you, how it ends
  std: [['bomb', 'Взрывай ящики, из них падают усиления'], ['heart', 'Попал под взрыв: минус сердце'], ['cup', 'Остался последним, и раунд твой']],
  soccer: [['ball', 'Разбегись и пни мяч. Взрыв кидает его дальше'], ['heart', 'Взорвали: вернёшься через пару секунд'], ['cup', 'Побеждает команда, которая забьёт три гола']],
  treasure: [['gem', 'Самоцветы появляются по всей арене, хватай'], ['heart', 'Взорвали: половина самоцветов рассыплется'], ['cup', 'Через 75 секунд победит самый богатый']],
  last: [['warn', 'Пол закрывается по спирали, от края к центру'], ['bomb', 'Пробивайся к середине и не пускай других'], ['cup', 'Остался последним, и раунд твой']],
  race: [['cup', 'Кубок стоит в центре, вокруг него ящики'], ['bomb', 'Взрывай себе дорогу'], ['speed', 'Кто первым взял кубок, тот и выиграл']],
  chain: [['bomb', 'Ставь бомбы рядом: одна поджигает другую'], ['shield', 'Взрывы тебя не ранят'], ['cup', 'Побеждает самая длинная цепь за минуту']],
  boss: [['heart', 'Все играют одной командой'], ['skull', 'Четыре босса подряд, у каждого вторая фаза'], ['gem', 'После каждого босса падают подарки']],
  paint: [['bomb', 'Взрыв красит клетки в твой цвет'], ['heart', 'Погиб: часть краски пропала. Если людей двое и больше, после третьей гибели выбываешь'], ['cup', 'Побеждает тот, у кого больше клеток']],
  hot: [['hot', 'Бомба над головой? Коснись другого и отдай её'], ['shield', 'В голубом кольце её нельзя вернуть тебе сразу'], ['cup', 'У кого взорвалась, тот выбыл. Последний победил']],
  run: [['bomb', 'Проходите уровни вместе, у каждого своя цель'], ['heart', 'Продержитесь до финального босса и победите его'], ['star', 'После победы выбираете улучшение для всех']]
};
const EVD = { rain: 'С потолка сыплются бомбы', fruit: 'Вся арена в угощении, а где-то лежит золотая звезда', wind: 'Ветер сносит игроков и бомбы в одну сторону', slip: 'Все скользят и не могут сразу остановиться', robots: 'Прибегают ещё три бота', twin: 'Рядом с твоей бомбой появляется вторая', dark: 'Видно только рядом с игроками и огнём', big: 'Головы у всех становятся огромными', tiny: 'Все маленькие и быстрые', flip: 'Кнопки наоборот: жмёшь влево, идёшь вправо', zero: 'Все взлетают и плывут над ящиками' };
const evName = k => EVENTS[k].n[0] + EVENTS[k].n.slice(1).toLowerCase(), pvMode = () => multi() && App.cfg.md === 'run' ? 'run' : App.cfg.gm, pvEvents = () => EVK.filter(k => !(PARTY(App.cfg.gm) && pvMode() !== 'run' && (k === 'robots' || k === 'dark')));
const ruleIco = k => k === 'ball' ? BALLA(0) : k === 'hot' ? HOTA(0) : k === 'warn' ? item('skull', 0) : k === 'bomb' ? bombArt('classic', 0) : item(k, 0);

function pvHTML() {
  const m = pvMode();
  return `<aside class="card pv" aria-label="Как это выглядит"><h3 class="pvh">${pic(m === 'run' ? MODEICO('boss') : MODEICO(m), 2)}<span>${m === 'run' ? 'Вместе на ботов' : GMODES[m].n}</span></h3><div class="pvc"><canvas width="240" height="208" aria-hidden="true"></canvas></div><p class="pvd" role="status"></p>
  <h3 class="pvt">Приколы: нажми и посмотри</h3><div class="pvs">${['', ...pvEvents()].map(k => `<button data-a="pv" data-v="${k}">${k ? evName(k) : 'Прикол арены'}</button>`).join('')}</div>
  <ul class="pvr">${MODERULE[m].map(([k, t]) => `<li>${pic(ruleIco(k), 2)}<span>${t}</span></li>`).join('')}</ul></aside>`;
}
function duo(html) { // the settings with the show beside them
  show('modal', pvHTML() + html); $('#ui').classList.add('duo'); const c = App.cfg, k = [pvMode(), c.ar, c.th, c.ch ? 1 : 0, sizeNow(), SEA].join();
  if (!App.G || !App.G.pv || PV.key !== k) { if (PV.key !== k) PV.ev = ''; PV.key = k; PV.n = rnd(50); pvNew(); } else pvText();
}
function pvText() {
  const a = $('.pvd'); if (!a) return; const A = ARENAS[PV.ar], run = pvMode() === 'run', rot = run || App.cfg.ar === 'random' && App.cfg.gm !== 'soccer', e = PV.ev;
  a.innerHTML = `${e ? `<b>${evName(e)}.</b> ${EVD[e]}.${+App.cfg.ch || run ? '' : ' Сейчас события выключены.'}` : A ? `<b>${A.n}.</b> ${A.d}.` : '<b>Поле.</b> Здесь нет ящиков, только мяч и бомбы.'}<small>${[THEMES[PV.th] ? `Стиль: ${THEMES[PV.th]}` : '', rot ? 'арены сменяются сами' : ''].filter(Boolean).join(', ')}</small>`;
  for (const b of document.querySelectorAll('.pvs button')) { const on = b.dataset.v === e; b.classList.toggle('sel', on); b.setAttribute('aria-pressed', on); }
}
function pvShow(k) { PV.ev = k; const G = App.G; if (G && G.pv) { G.evk = G.e2 = ''; G.evp = 0; G.pvE = .3; } pvText(); }

// ---------- the battle ----------
function pvNew() {
  const c = App.cfg, m = pvMode(), run = m === 'run', z = sizeNow(), n = ++PV.n, l = (MODEAR[c.gm] || ARKEYS).filter(k => fits(k, z)), li = run ? n % (LASTL + 1) : -1, L = run ? LEVELS[li] : null, one = !run && (c.ar !== 'random' || m === 'soccer');
  const ar = run ? L.a : m === 'soccer' ? 'field' : l.includes(c.ar) ? c.ar : l[n % l.length], th = c.th === 'random' ? (one || n % 2 || !PV.th ? themeKeys()[n % themeKeys().length] : PV.th) : lookTh(c.th); PV.ar = ar; PV.th = th; PV.T = ({ std: 18, soccer: 30, treasure: 20, last: 26, race: 30, chain: 16, boss: 22, paint: 24, hot: 26, run: 18 }[m]) * (one ? 1.5 : 1);
  const sk = App.roster.filter(r => !r.gone).map(r => r.s).slice(0, 4); if (!sk.length) sk.push(save.skin); for (const i of CASTI) if (sk.length < 4 && !sk.includes(i) && (i + n) % 3 === 0) sk.push(i); for (const i of CASTI) if (sk.length < 4 && !sk.includes(i)) sk.push(i);
  const G = newGame(run ? { md: 'run', np: 4, sz: z === 's' || fits(ar, z) ? z : 's', ar, th, lv: L, li, lvl: 1, chaos: 0 } : { md: 'vs', li: -1, np: 4, sz: z, ar, th, gm: m, lvl: 2, grow: 0, chaos: 0, bots: m === 'hot' || m === 'last' || m === 'race' || m === 'chain' ? 0 : Math.min(2, c.bots), bseed: n % 8, limit: MODELIM[m] || 120 });
  if (!run) for (let y = 1; y <= MY; y++) for (let x = 1; x <= MX; x++) if (G.at(x, y) === S && Math.random() < (m === 'race' ? .45 : .3)) G.set(x, y, F); // a little more room to see everybody
  sk.forEach((s, i) => { const a = G.addHuman({ slot: i, skin: s, name: '', bt: 'classic', tool: 'trap', up: [], sc: 0 }); a.pvr = ['hunter', 'bomber', 'hunter', 'saboteur'][i]; if (m === 'std' || m === 'last') a.hp = 3; }); G.modeStart();
  if (m === 'soccer') for (const a of G.a) a.sb = 1; if (m === 'last') G.t = 6.5; G.cd = 0; G.ph = Math.max(1, G.ph || 0); G.demo = 1; G.pv = 1; G.pvE = .8; App.me = -1;
  G.step = function (dt) { this.demo = 0; try { pvEvent(this, dt); Game.prototype.step.call(this, dt); } finally { this.demo = 1; } };
  G.move = function (a, d, dt) { if (a.bot || a.slot < 0) return Game.prototype.move.call(this, a, d, dt); if (!this.over) pvThink(this, a, dt); };
  G.emit = function (k, ...a) { if (k !== 'txt' && k !== 'banner' && k !== 'streak') Game.prototype.emit.call(this, k, ...a); }; // no words over a small picture
  for (let i = 0; i < 40; i++) G.step(1 / 60); G.fx = []; pvText();
}
function pvEvent(G, dt) { // the chosen trick comes again and again
  if (!PV.ev || G.evk || G.over || (G.pvE -= dt) > 0) return; if (PV.ev === 'robots' && G.a.length > 8) return; G.evk = PV.ev; G.evp = 0; G.evt = .9; G.evd = rnd(4); G.e2 = ''; G.pvE = 1.6;
}
function pvThink(G, a, dt) { // a hero thinks with a bot's head; some modes need their own goal
  const m = G.gm; if (m === 'chain') return pvChain(G, a, dt); let fake = null;
  if (m === 'race') { const dx = CX - rd(a.x), dy = CY - rd(a.y), l = abs(dx) + abs(dy), k = l > 8 ? 8 / l : 1; fake = { k: 'decoy', x: rd(rd(a.x) + dx * k), y: rd(rd(a.y) + dy * k), t: 0 }; G.gd.push(fake); }
  a.bot = m === 'treasure' ? ((G.t / 3 | 0) + a.id) % 3 ? 'thief' : 'bomber' : a.pvr; try { botThink(G, a, dt); } finally { a.bot = ''; if (fake) G.gd = G.gd.filter(g => g !== fake); }
}
function pvChain(G, a, dt) { // walks on and leaves a bomb on every second cell
  if (a.fz > 0) { a.mv = 0; return; } const cx = rd(a.x), cy = rd(a.y); a.pvc = (a.pvc || 0) - dt;
  if (a.nx === undefined || abs(a.x - a.nx) + abs(a.y - a.ny) < .05 || G.blocked(a, a.nx, a.ny)) {
    a.x = abs(a.x - cx) < .09 ? cx : a.x; a.y = abs(a.y - cy) < .09 ? cy : a.y; const l = [0, 1, 2, 3].filter(d => !G.blocked(a, cx + DX[d], cy + DY[d])), f = l.filter(d => d !== (a.dir + 2) % 4); a.nx = cx; a.ny = cy;
    if (a.pvc < 0 && l.length && !G.bombAt(cx, cy)) { a.bot = 'bomber'; G.putBomb(a); a.bot = ''; a.pvc = .3; } if (l.length) { const d = f.includes(a.dir) && Math.random() < .7 ? a.dir : pick(f.length ? f : l); a.nx = cx + DX[d]; a.ny = cy + DY[d]; }
  }
  const ex = a.nx - a.x, ey = a.ny - a.y; a.bot = 'bomber'; Game.prototype.move.call(G, a, abs(ex) + abs(ey) < .04 ? -1 : abs(ex) > abs(ey) ? (ex > 0 ? 1 : 3) : ey > 0 ? 2 : 0, dt); a.bot = '';
}
function pvBlit() { // every frame: the arena without what stands around it
  const c = $('.pv canvas'), G = App.G; if (!G || !G.pv) return; if (!c) { const off = G.off; demo(); if (off) App.G.off = 1; return; } if (!G.over && G.t > PV.T) return pvNew();
  const x = Math.max(0, V.ox - 2), y = Math.max(0, V.oy - 8), w = Math.min(V.w, V.ox + GW * 16 + 2) - x, h = Math.min(V.h, V.oy + GH * 16 + 2) - y; if (w < 9 || h < 9) return;
  if (c.width !== w || c.height !== h) { c.width = w; c.height = h; c.classList.toggle('soft', w > 300); } const g = c.getContext('2d'); g.imageSmoothingEnabled = false; g.drawImage(V.c, x, y, w, h, 0, 0, w, h);
}
