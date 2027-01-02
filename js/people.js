// The screen where a player picks a hero: a big living picture on the left, everybody in groups on the right. Nothing is locked
const CAST = [['Команда IRIS', ['vega', 'ray', 'adam']], ['Зверята и роботы', ['bunny', 'dolph', 'bee', 'cat', 'boom']], ['Вкусная полка', ['milk', 'berry', 'avo', 'lemon', 'toast', 'plum']], ['Aero и желейки', ['aero', 'aqua', 'lime', 'grape', 'mango']]];
const CASTI = CAST.flatMap(g => g[1]).map(k => SKINS.findIndex(s => s.k === k)); // the order for arrows here, in the menu and at the shared screen
const nextSkin = (i, d) => CASTI[(CASTI.indexOf(i) + d + CASTI.length) % CASTI.length];
const ABOUT = {
  vega: 'Бирюзовые волосы и взгляд, от которого гаснут фитили', ray: 'Взрывает строго в ритм, наушники не снимает', adam: 'Король арены. Корона держится сама', bunny: 'Слышит тиканье бомбы за три ряда', dolph: 'Ныряет под взрывную волну', bee: 'Летает мало, жалит метко', cat: 'Мурлычет на экране, видит в темноте', boom: 'Фитиль на шлеме, но это для красоты',
  milk: 'Самый свежий в магазине', berry: 'Сладкая, пока не тронешь', avo: 'Мягкий снаружи, кость внутри', lemon: 'Кислая мина для соперников', toast: 'Всегда падает маслом вниз', plum: 'Фиолетовый и очень серьёзный', aero: 'Чистое небо, зелёная трава, громкий бабах', aqua: 'Прохладный, как волна', lime: 'Свежий и кисленький', grape: 'Мечтает на бегу', mango: 'Тёплый, как закат'
};
const SHOW = { c: null, f: -1, t0: 0 };
function castScr() {
  const s = SKINS[save.skin], box = $('.cast'), y = box ? box.scrollTop : 0;
  show('people', `<header>${btn('menu', 'Назад', 'sm')}<h2>Персонажи</h2>${btn('anyone', 'Случайный', 'sm yel')}</header>
  <section class="card star"><div class="por" aria-hidden="true"></div><div class="podium" aria-hidden="true"></div><h3 role="status">${s.n}</h3><p>${ABOUT[s.k]}</p>${btn('menu', 'Готово', 'red')}</section>
  <section class="card cast">${CAST.map(([t, l]) => `<div><h3>${t}</h3><div class="skins">${l.map(k => { const i = SKINS.findIndex(q => q.k === k); return `<button data-a="who" data-v="${i}" class="${i === save.skin ? 'sel' : ''}" aria-pressed="${i === save.skin}">${face(i, 2)}<span>${SKINS[i].n.split(' ')[0]}</span></button>`; }).join('')}</div></div>`).join('')}</section>`);
  const el = $('.podium'), [c, g] = cv(64, 48); c.className = 'px'; el.replaceChildren(c); SHOW.c = c; SHOW.g = g; SHOW.f = -1; SHOW.t0 = V.t; porInit(); POR.joy = V.t + .9; $('.cast').scrollTop = y; showTick();
}
function showTick() { // turns round, walks a little, then is happy
  if (!SHOW.c || !SHOW.c.isConnected) return; const f = V.t * 20 | 0; if (f === SHOW.f) return; SHOW.f = f; const g = SHOW.g, t = V.calm ? 0 : (V.t - SHOW.t0) % 7.2, k = SKINS[save.skin].k, th = THEME[SAR], win = t < 1.2 && !V.calm, d = win ? 2 : [2, 1, 0, 3][(t - 1.2) / 1.5 | 0] ?? 2;
  for (let y = 0; y < 3; y++) for (let x = -1; x < 5; x++) { px(g, (x + y) & 1 ? th.a : th.b, x * 16 + 8, y * 16, 16, 16); px(g, th.l, x * 16 + 8, y * 16, 16, 1); px(g, th.gr, x * 16 + 23, y * 16, 1, 16); }
  px(g, 'rgba(38,48,130,.3)', 25, 39, 14, 3); HI(g, hero(k, d, win ? 'w' + ((t * 6 | 0) & 1) : V.calm ? 0 : (t * 9 | 0) % 4), 23, 17, V.t);
}
Object.assign(ACT, { people: castScr, who: v => { save.skin = +v; store(); Snd.fx('pick'); castScr(); const b = $(`.cast [data-v="${v}"]`); if (b) b.focus({ preventScroll: true }); }, anyone: () => { let i; do i = rnd(SKINS.length); while (i === save.skin); save.skin = i; store(); Snd.fx('pick'); castScr(); }, step: v => { save.skin = nextSkin(save.skin, +v); store(); Snd.fx('pick'); menu(); const b = $(`[data-a="step"][data-v="${v}"]`); if (b) b.focus({ preventScroll: true }); } });
studioFirst();
