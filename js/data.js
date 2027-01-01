// BLAST MANIA: constants, arenas, levels, upgrades
// The arena comes in three sizes. MX, MY: last inner column and row; CX, CY: the middle; AK: how many times bigger than the small one
const SIZES = { s: [15, 13, 'Обычная'], m: [23, 17, 'Большая'], l: [31, 21, 'Огромная'] }, ONLYS = ['shift', 'carrot'], MAXP = 10;
let SZ = 's', GW = 15, GH = 13, N = GW * GH, MX = 13, MY = 11, CX = 7, CY = 6, AK = 1;
const SLEAD = 1.7; // seconds the sleigh needs from beyond the screen to its first present
function setSize(k) { SZ = SIZES[k] ? k : 's'; [GW, GH] = SIZES[SZ]; N = GW * GH; MX = GW - 2; MY = GH - 2; CX = GW >> 1; CY = GH >> 1; AK = MX * MY / 143; }
const starts = gm => [[1, 1], [MX, MY], [MX, 1], [1, MY], ...(gm === 'race' ? [[3, 1], [MX - 2, MY], [MX - 2, 1], [3, MY], [1, 3], [MX, MY - 2]] : [[CX, 1], [CX, MY], [1, CY], [MX, CY], [CX - 4, CY - 1], [CX + 4, CY + 1]])];
const I = (x, y) => y * GW + x;
const DX = [0, 1, 0, -1], DY = [-1, 0, 1, 0]; // up right down left
// cell kinds: floor, hard, soft, built, tetris (breakable), dead block (unbreakable), safe
const F = 0, H = 1, S = 2, B = 3, T = 4, D = 5, X = 6;

const TETRO = [
  [[0, 0], [1, 0], [2, 0], [3, 0]], [[0, 0], [1, 0], [0, 1], [1, 1]], [[0, 0], [1, 0], [2, 0], [1, 1]],
  [[0, 0], [0, 1], [0, 2], [1, 2]], [[1, 0], [1, 1], [1, 2], [0, 2]], [[1, 0], [2, 0], [0, 1], [1, 1]], [[0, 0], [1, 0], [1, 1], [2, 1]]];

// Holidays follow the calendar of whoever opens the game: winter from 1 December to 1 March, Halloween 15 October - 3 November, Easter (both dates) a week around
function seasonOf(d) {
  const m = d.getMonth(), n = d.getDate(), y = d.getFullYear(); if (m === 11 || m < 2) return 'winter'; if (m === 9 && n > 14 || m === 10 && n < 4) return 'hween';
  const a = y % 19, b = y / 100 | 0, c = y % 100, h = (19 * a + b - (b >> 2) - ((b - ((b + 8) / 25 | 0) + 1) / 3 | 0) + 15) % 30, l = (32 + 2 * (b % 4) + 2 * (c >> 2) - h - c % 4) % 7, k = (a + 11 * h + 22 * l) / 451 | 0, w = h + l - 7 * k + 114;
  const e = (19 * a + 15) % 30, f = (2 * (y % 4) + 4 * (y % 7) - e + 34) % 7, o = e + f + 114, day = new Date(y, m, n);
  return [new Date(y, (w / 31 | 0) - 1, w % 31 + 1), new Date(y, (o / 31 | 0) - 1, o % 31 + 1 + b - (b >> 2) - 2)].some(q => Math.abs(q - day) < 7.5 * 864e5) ? 'easter' : '';
}
const SEAR = (q => ['winter', 'hween', 'easter'].includes(q) ? q : q === 'none' ? '' : seasonOf(new Date()))(new URLSearchParams(location.search).get('season')); // the holiday by the calendar
let SEA = SEAR, SEASON = SEA === 'winter'; // the holiday on the screen: the player may switch it off
// Arenas are tricks: what happens and how the steel stands. How everything looks is up to the theme
const ARENAS = {
  market: { n: 'Тележки', d: 'Толкай тележки на врагов, лови распродажу' },
  fall: { n: 'Тетрис: обвал', d: 'Фигуры падают из-за экрана, следи за тенью' },
  shift: { n: 'Тетрис: сдвиг', d: 'Фигуры плавно едут вниз, собранные ряды сгорают' },
  snake: { n: 'Змейка', d: 'Змейка ест фрукты, растёт и перекрывает дорогу' },
  carrot: { n: 'Урожай', d: 'Собери весь урожай и встань на мишень. Плита с шипами бьёт второго' },
  mech: { n: 'Конвейер', d: 'Ленты, порталы и огненные линии' },
  glass: { n: 'Хрупкий пол', d: 'Пол трескается под ногами и проваливается' },
  cave: { n: 'Падает с потолка', d: 'Сверху валится всякое, смотри на тени' },
  aero: { n: 'Лужи', d: 'В ящиках бывает вода, на мокром полу скользко' },
  meadow: { n: 'Ветер', d: 'Налетают порывы ветра, держись крепче' },
  ocean: { n: 'Летучки', d: 'Летучки путают управление, взрыв их лопает' },
  pool: { n: 'Горки', d: 'Потоки несут игроков и бомбы, мячи сбивают с ног' },
  candy: { n: 'Липкий пол', d: 'Из ящиков течёт липкое, сверху падает угощение' },
  choc: { n: 'Река и фонтан', d: 'Река течёт по кругу, а фонтан брызгается' },
  station: { n: 'Невесомость', d: 'Гравитация отключается, и все летают над ящиками' },
  train: { n: 'Поезд', d: 'По двум путям проносится поезд. Рельсы мигают, значит пора отойти' },
  walls: { n: 'Живые стены', d: 'Стены то поднимаются, то уходят в пол. Встань на плиту, и стена не поднимется' },
  ports: { n: 'Порталы', d: 'Порталы переносят и игроков, и бомбы, а потом перемешиваются' },
  jump: { n: 'Батуты', d: 'Батуты кидают через стены, и их всё время добавляют' },
  dark: { n: 'Свет гаснет', d: 'Свет то и дело гаснет, а в темноте появляются предметы' },
  xmas: { n: 'Лёд и подарки', d: 'Скользко, а сверху прилетают подарки', se: 'winter' },
  village: { n: 'Каток', d: 'Каток, большие комья и угощение', se: 'winter' },
  hween: { n: 'Привидения', d: 'Привидения путают управление, огонь их прогоняет', se: 'hween' },
  easter: { n: 'Яйца', d: 'Кролик разносит яйца, а в них зверята', se: 'easter' }
};
// One theme for a whole match, the arenas change inside it
const THEMES = { market: 'Супермаркет', fall: 'Тетрис', mech: 'Склад', carrot: 'Огород', glass: 'Зоомагазин', candy: 'Сладости', choc: 'Шоколад', aero: 'Квартира Aero', meadow: 'Холмы Aero', ocean: 'Океан Aero', pool: 'Аквапарк Aero', station: 'Станция EVE', train: 'Вокзал', walls: 'Игровые автоматы', jump: 'Цирк', cave: 'Ледяная пещера', xmas: 'Новый год', village: 'Новогодняя деревня', hween: 'Хэллоуин', easter: 'Пасха' };
const inSeason = q => !q.se || q.se === SEA;
let ARKEYS = [];
const GMODES = {
  std: { n: 'Классика', d: 'Последний на арене побеждает', need: 3 },
  soccer: { n: 'Бомбобол', d: 'Забей мяч в чужие ворота. Мяч можно пинать и взрывать', need: 1 },
  treasure: { n: 'Самоцветы', d: 'Собери больше всех, пока арена рушится', need: 1 },
  last: { n: 'Последняя клетка', d: 'Арена сжимается по спирали', need: 3 },
  race: { n: 'Гонка к кубку', d: 'Пробейся через ящики к центру первым', need: 3 },
  chain: { n: 'Цепная реакция', d: 'Самая длинная цепь взрывов за минуту. Взрывы не ранят', need: 1 },
  boss: { n: 'Боссы подряд', d: 'Четыре босса, у каждого вторая фаза. Играете вместе', need: 1 }
};

const MODEAR = {}, MODEAR0 = { soccer: ['field'], treasure: ['market', 'mech', 'xmas', 'snake'], last: ['market', 'mech', 'xmas', 'snake'], race: ['market', 'mech', 'xmas'], chain: ['market', 'mech', 'xmas'], boss: ['market', 'mech', 'xmas', 'glass'] };
function setSeason(on) { // rebuilds everything that depends on the holiday
  SEA = on ? SEAR : ''; SEASON = SEA === 'winter'; ARKEYS = Object.keys(ARENAS).filter(k => inSeason(ARENAS[k]));
  for (const k in MODEAR0) MODEAR[k] = k === 'soccer' ? ['field'] : [...MODEAR0[k], 'aero', 'meadow', 'ocean', 'pool', 'candy', 'choc', 'station', 'train', 'walls', 'ports', 'jump', 'dark', 'cave', 'village', 'hween', 'easter'].filter(q => inSeason(ARENAS[q]) && !(k === 'boss' && q === 'walls'));
}
const themeKeys = () => Object.keys(THEMES).filter(k => inSeason(ARENAS[k]));
// the run through the shop goes through three themes, five levels each; the open levels look like themselves
const chapter = li => LEVELS[li].open ? THEMES[LEVELS[li].a] ? LEVELS[li].a : LEVELS[li].a === 'dark' ? 'walls' : 'mech' : ['market', 'mech', 'fall'][Math.min(2, li / 5 | 0)];
setSeason(1);
const MODELIM = { treasure: 75, race: 90, chain: 60, boss: 600, last: 200 };

const BOTS = {
  hunter: { n: 'Охотник', d: 'идёт прямо к тебе', sp: 3.1, cd: 2.6 },
  engineer: { n: 'Инженер', d: 'запирает стенами', sp: 2.7, cd: 4 },
  bomber: { n: 'Подрывник', d: 'минирует всё подряд', sp: 2.8, cd: 1.7 },
  thief: { n: 'Вор', d: 'крадёт усиления', sp: 3.7, cd: 7 },
  saboteur: { n: 'Диверсант', d: 'ставит капканы, пинает бомбы', sp: 3, cd: 3.2 },
  fatso: { n: 'Толстяк', d: 'распихивает всех и всё', sp: 2.1, cd: 3.4 },
  panic: { n: 'Паникёр', d: 'боится бомб и мечется', sp: 3.3, cd: 4.5 },
  grab: { n: 'Бомбокрад', d: 'кидает твои бомбы обратно', sp: 3.4, cd: 5 },
  copy: { n: 'Двойник', d: 'редкий, повторяет за тобой', sp: 3.9, cd: 99 }
};
const BOTKEYS = Object.keys(BOTS), BOTMIX = BOTKEYS.filter(k => k !== 'copy');

const ITEMS = {
  fire: { n: 'Огонь +1', w: 10 }, bomb: { n: 'Бомба +1', w: 10 }, speed: { n: 'Скорость', w: 8 }, shield: { n: 'Щит', w: 4 },
  heart: { n: 'Сердце', w: 2 }, brick: { n: 'Кирпичи +3', w: 6 }, trap: { n: 'Механизмы +2', w: 7 }, ghost: { n: 'Сквозь ящики', w: 3 },
  chili: { n: 'Макс. огонь', w: 2 }, pierce: { n: 'Шип-бомба', w: 3 }, ice: { n: 'Лёд-бомба', w: 3 }, mega: { n: 'Мега-бомба', w: 2 },
  magnet: { n: 'Магнит', w: 3 }, skull: { n: 'Тухлятина!', w: 3 }, fruit: { n: 'Фрукт', w: 9 },
  jump: { n: 'Прыг-бомба', w: 2 }, sticky: { n: 'Липучка', w: 2 }, cluster: { n: 'Кассетная', w: 2 }, boomer: { n: 'Бумеранг', w: 2 }, foam: { n: 'Пена', w: 2 }, lure: { n: 'Приманка', w: 2 },
  smoke: { n: 'Дымовая', w: 2 }, pull: { n: 'Магнит-бомба', w: 2 }, chick: { n: 'Куро-бомба!', w: 1 }, star: { n: 'Золотая звезда', w: 1 }, gem: { n: 'Самоцвет', w: 0 }, cup: { n: 'Кубок', w: 0 }, egg: { n: 'Яйцо с сюрпризом', w: 6 }
};
const ITKEYS = Object.keys(ITEMS);
const BTYPES = ['classic', 'pierce', 'ice', 'mega', 'jump', 'sticky', 'cluster', 'boomer', 'foam', 'lure', 'smoke', 'pull', 'chick'];
const BNAMES = { classic: 'Классика', pierce: 'Шип', ice: 'Лёд', mega: 'Мега', jump: 'Прыгун', sticky: 'Липучка', cluster: 'Кассета', boomer: 'Бумеранг', foam: 'Пена', lure: 'Приманка', smoke: 'Дым', pull: 'Магнит', chick: 'Курица' };
const BDESC = { classic: 'крестом', pierce: 'сквозь ящики', ice: 'замораживает', mega: 'и углы тоже', jump: 'скачет по клеткам', sticky: 'липнет к врагу', cluster: 'три малышки', boomer: 'пни, и вернётся', foam: 'строит стену пены', lure: 'боты бегут к ней', smoke: 'прячет от ботов', pull: 'тянет всё к себе', chick: 'враги станут курами' };

const SKINS = [
  { k: 'milk', n: 'Молочко' }, { k: 'berry', n: 'Клубничка' }, { k: 'avo', n: 'Авокадик' },
  { k: 'lemon', n: 'Лимончик' }, { k: 'toast', n: 'Тостер' }, { k: 'plum', n: 'Баклаша' }, { k: 'boom', n: 'Бабах' }, { k: 'bunny', n: 'Зайка' },
  { k: 'aero', n: 'Аэро' }, { k: 'dolph', n: 'Дельфин' }, { k: 'bee', n: 'Пчёлка' },
  { k: 'vega', n: 'Вега Киддо' }, { k: 'ray', n: 'Рэй Симидзу' }, { k: 'adam', n: 'Адам Морган' },
  { k: 'aqua', n: 'Аква' }, { k: 'lime', n: 'Лайм' }, { k: 'grape', n: 'Виола' }, { k: 'mango', n: 'Манго' }, { k: 'cat', n: 'Котобот' }]; // saved by number: new ones only at the end
const TOOLS = [{ k: 'trap', n: 'Капкан', d: 'ловит врага' }, { k: 'portal', n: 'Порталы', d: 'нужна пара' }, { k: 'spring', n: 'Трамплин', d: 'кидает через стены' }, { k: 'fan', n: 'Вентилятор', d: 'дует, куда смотришь' }, { k: 'ice', n: 'Лёд', d: 'все скользят' },
  { k: 'glue', n: 'Клей', d: 'враги вязнут' }, { k: 'mirror', n: 'Отражатель', d: 'бомбы отскакивают' }, { k: 'decoy', n: 'Приманка', d: 'боты бегут к ней' }, { k: 'turret', n: 'Турель', d: 'стреляет по прямой' }];

const UPG = {
  ricochet: { n: 'Рикошет', d: 'Пнутые бомбы отскакивают от стен' },
  far: { n: 'Дальний бросок', d: 'Бросок на 5 клеток вместо 3' },
  icekick: { n: 'Ледяной пинок', d: 'Пнутая бомба становится ледяной' },
  chain: { n: 'Цепной заряд', d: 'В цепочке взрывы на 2 клетки длиннее' },
  tnt: { n: 'Кирпич-динамит', d: 'Твои кирпичи взрываются при разрушении' },
  trapper: { n: 'Капканщик', d: '+3 капкана или портала в начале уровня' },
  wind: { n: 'Второе дыхание', d: 'Раз за уровень встаёшь после гибели' },
  ember: { n: 'Долгий огонь', d: 'Пламя держится вдвое дольше' },
  magnet: { n: 'Липкие руки', d: 'Предметы летят к тебе с двух клеток' },
  juicy: { n: 'Сочные боты', d: 'Из каждого бота выпадает предмет' }
};
const MODS = {
  dark: { n: 'Выключили свет' }, fuse: { n: 'Короткие фитили' }, rain: { n: 'Фруктовый дождь' }, crowd: { n: 'Толпа: +2 бота' }
};

// stat keys: kills fruit carrots safe snake lines trap cart chain dbl portal block dmg(max) time(max) survive
// the run goes two packed arenas, one open one; LASTL is its last level, OLDLV tells where a level stood before version 3.4
const LASTL = 14, OLDLV = [0, 1, 3, 7, 2, 8, 5, 13, 6, 9, 11, 14];
const LEVELS = [
  { a: 'market', n: 'Открытие магазина', g: ['kills', 4, 'Победи 4 ботов'], s: ['dmg', 0, 'Без урона'], m: ['cart', 1, 'Сбей бота тележкой'], b: ['bomber', 'hunter'] },
  { a: 'market', n: 'Фруктовый ряд', g: ['fruit', 10, 'Собери 10 фруктов'], s: ['kills', 4, 'Победи 4 ботов'], m: ['dbl', 1, 'Два бота одним взрывом'], b: ['thief', 'bomber', 'panic'] },
  { a: 'snake', n: 'Змейка проснулась', g: ['survive', 50, 'Продержись 50 секунд'], s: ['snake', 4, 'Рани змею 4 раза'], m: ['dmg', 0, 'Без урона'], b: ['hunter', 'saboteur'] },
  { a: 'carrot', n: 'Чужой огород', g: ['carrots', 12, 'Собери 12 морковок'], s: ['dmg', 1, 'Не больше 1 урона'], m: ['target', 1, 'Собери всё и встань на мишень'], b: ['thief', 'engineer'] },
  { a: 'market', n: 'Подсобка', g: ['box', 25, 'Взорви 25 ящиков'], s: ['dmg', 1, 'Не больше 1 урона'], m: ['chain', 3, 'Цепь из 3 бомб'], b: ['engineer', 'bomber', 'thief'] },
  { a: 'shift', n: 'Склад едет', g: ['kills', 5, 'Победи 5 ботов'], s: ['dmg', 1, 'Не больше 1 урона'], m: ['block', 1, 'Бот раздавлен фигурой'], b: ['hunter', 'bomber', 'engineer'] },
  { a: 'mech', n: 'Касса номер пять', g: ['kills', 6, 'Победи 6 ботов'], s: ['portal', 1, 'Бомба через портал'], m: ['dbl', 1, 'Два бота одним взрывом'], b: ['bomber', 'fatso', 'saboteur'] },
  { a: 'carrot', n: 'Сейф под грядкой', g: ['safe', 1, 'Взорви сейф (3 взрыва)'], s: ['trap', 1, 'Бот на капкане или шипах'], m: ['chain', 3, 'Цепь из 3 бомб'], b: ['engineer', 'bomber', 'grab'] },
  { a: 'snake', n: 'Острый обед', g: ['snake', 8, 'Рани змею 8 раз'], s: ['time', 100, 'Быстрее 100 секунд'], m: ['kills', 6, 'Победи 6 ботов'], b: ['hunter', 'thief', 'fatso'] },
  { a: 'mech', n: 'Ограбление', g: ['safe', 1, 'Взорви сейф (3 взрыва)'], s: ['time', 75, 'Быстрее 75 секунд'], m: ['trap', 2, 'Поймай 2 ботов капканом'], b: ['grab', 'engineer', 'saboteur'] },
  { a: 'market', n: 'Оптовый склад', g: ['kills', 7, 'Победи 7 ботов'], s: ['box', 30, 'Взорви 30 ящиков'], m: ['dbl', 1, 'Два бота одним взрывом'], b: ['bomber', 'fatso', 'grab', 'hunter'] },
  { a: 'fall', n: 'Небо падает', g: ['survive', 60, 'Продержись 60 секунд'], s: ['kills', 4, 'Победи 4 ботов'], m: ['block', 2, '2 бота раздавлены блоками'], b: ['hunter', 'bomber'], nofinal: 1 },
  { a: 'mech', n: 'Инвентаризация', g: ['box', 30, 'Взорви 30 ящиков'], s: ['kills', 6, 'Победи 6 ботов'], m: ['portal', 1, 'Бомба через портал'], b: ['saboteur', 'thief', 'bomber'] },
  { a: 'shift', n: 'Чистая линия', g: ['lines', 2, 'Дождись 2 сгоревших рядов'], s: ['kills', 5, 'Победи 5 ботов'], m: ['chain', 3, 'Цепь из 3 бомб'], b: ['saboteur', 'bomber', 'hunter'] },
  { a: 'fall', n: 'Последний квадрат', g: ['survive', 75, 'Продержись 75 секунд'], s: ['dmg', 1, 'Не больше 1 урона'], m: ['kills', 8, 'Победи 8 ботов'], b: ['hunter', 'panic', 'thief'], nofinal: 1 },
  { a: 'market', n: 'Ночная смена', secret: 1, mod: 'dark', g: ['kills', 9, 'Победи 9 ботов'], s: ['dmg', 1, 'Не больше 1 урона'], m: ['dbl', 2, 'Два двойных взрыва'], b: BOTKEYS },
  { a: 'xmas', n: 'Новогодняя ночь', open: 1, se: 'winter', g: ['kills', 5, 'Победи 5 ботов'], s: ['fruit', 6, 'Собери 6 мандаринов и фруктов'], m: ['dmg', 0, 'Без урона'], b: ['fatso', 'panic', 'grab', 'bomber'] },
  { a: 'glass', n: 'Тонкое стекло', open: 1, g: ['survive', 60, 'Продержись 60 секунд'], s: ['dmg', 1, 'Не больше 1 урона'], m: ['kills', 6, 'Победи 6 ботов'], b: ['hunter', 'panic', 'fatso'] },
  { a: 'cave', n: 'Ледяная пещера', open: 1, g: ['kills', 6, 'Победи 6 ботов'], s: ['dmg', 1, 'Не больше 1 урона'], m: ['chain', 3, 'Цепь из 3 бомб'], b: ['engineer', 'grab', 'bomber'] },
  { a: 'village', n: 'Новогодняя деревня', open: 1, se: 'winter', g: ['cart', 3, 'Сбей 3 ботов снежным комом'], s: ['kills', 6, 'Победи 6 ботов'], m: ['dmg', 0, 'Без урона'], b: ['thief', 'fatso', 'panic'] },
  { a: 'hween', n: 'Ночь привидений', open: 1, se: 'hween', g: ['kills', 6, 'Победи 6 ботов'], s: ['fruit', 5, 'Собери 5 сладостей'], m: ['dmg', 0, 'Без урона'], b: ['saboteur', 'panic', 'hunter'] },
  { a: 'easter', n: 'Охота за яйцами', open: 1, se: 'easter', g: ['fruit', 8, 'Собери 8 угощений'], s: ['kills', 5, 'Победи 5 ботов'], m: ['dmg', 0, 'Без урона'], b: ['thief', 'grab', 'panic'] },
  { a: 'aero', n: 'Квартира мечты', open: 1, g: ['kills', 6, 'Победи 6 ботов'], s: ['fruit', 5, 'Собери 5 фруктов'], m: ['chain', 3, 'Цепь из 3 бомб'], b: ['fatso', 'grab', 'hunter'] },
  { a: 'meadow', n: 'Ветреный день', open: 1, g: ['kills', 6, 'Победи 6 ботов'], s: ['dmg', 1, 'Не больше 1 урона'], m: ['dbl', 1, 'Два бота одним взрывом'], b: ['hunter', 'panic', 'bomber'] },
  { a: 'ocean', n: 'Двадцать тысяч бомб под водой', open: 1, g: ['survive', 60, 'Продержись 60 секунд'], s: ['kills', 5, 'Победи 5 ботов'], m: ['dmg', 0, 'Без урона'], b: ['grab', 'saboteur', 'hunter'] },
  { a: 'pool', n: 'Вечеринка у бассейна', open: 1, g: ['kills', 6, 'Победи 6 ботов'], s: ['cart', 1, 'Сбей бота мячом'], m: ['time', 90, 'Быстрее 90 секунд'], b: ['panic', 'fatso', 'thief'] },
  { a: 'candy', n: 'Сладкоежки', open: 1, g: ['fruit', 10, 'Собери 10 сладостей'], s: ['kills', 5, 'Победи 5 ботов'], m: ['chain', 3, 'Цепь из 3 бомб'], b: ['thief', 'panic', 'fatso'] },
  { a: 'choc', n: 'Шоколадный цех', open: 1, g: ['kills', 7, 'Победи 7 ботов'], s: ['fruit', 5, 'Собери 5 сладостей'], m: ['dmg', 0, 'Без урона'], b: ['engineer', 'bomber', 'fatso'] },
  { a: 'station', n: 'Экипаж IRIS', open: 1, g: ['kills', 6, 'Победи 6 ботов'], s: ['dmg', 1, 'Не больше 1 урона'], m: ['chain', 3, 'Цепь из 3 бомб'], b: ['hunter', 'saboteur', 'grab'] }
];
// garden map: F fence, c carrot, p spike plate, o target, comma = bare soil, dot = grass
const GARDEN = ['###############', '#.....,o,.....#', '#.F...,,,...F.#', '#..FFFFpFFFF..#', '#.,Fccc,cccF,.#', '#.,FcFc,cFcF,.#', '#,,p,,,,,,,p,,#', '#.,FcFc,cFcF,.#', '#.,Fccc,cccF,.#', '#..FFFFpFFFF..#', '#.F...,,,...F.#', '#.....,,,.....#', '###############'];
const CAR = 1, HOLE = 2, PLATE = 3, SPIKE = 4, GOAL0 = 5, GOAL1 = 6; // what a garden cell holds
const PHASES = ['Приготовься', 'Знакомство', 'Боты идут', 'Арена ускоряется', 'Финал: босс', 'Итоги'];
