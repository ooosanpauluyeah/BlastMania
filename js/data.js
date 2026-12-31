// BLAST MANIA: constants, arenas, levels, upgrades
const GW = 15, GH = 13, N = GW * GH;
const I = (x, y) => y * GW + x;
const DX = [0, 1, 0, -1], DY = [-1, 0, 1, 0]; // up right down left
// cell kinds: floor, hard, soft, built, tetris (breakable), dead block (unbreakable), safe
const F = 0, H = 1, S = 2, B = 3, T = 4, D = 5, X = 6;

const TETRO = [
  [[0, 0], [1, 0], [2, 0], [3, 0]], [[0, 0], [1, 0], [0, 1], [1, 1]], [[0, 0], [1, 0], [2, 0], [1, 1]],
  [[0, 0], [0, 1], [0, 2], [1, 2]], [[1, 0], [1, 1], [1, 2], [0, 2]], [[1, 0], [2, 0], [0, 1], [1, 1]], [[0, 0], [1, 0], [1, 1], [2, 1]]];

const ARENAS = {
  market: { n: 'Супермаркет', d: 'Толкай тележки на врагов, лови распродажу' },
  fall: { n: 'Тетрис: обвал', d: 'Фигуры падают из-за экрана, следи за тенью' },
  shift: { n: 'Тетрис: сдвиг', d: 'Фигуры плавно едут вниз, собранные ряды сгорают' },
  snake: { n: 'Змейка', d: 'Змейка ест фрукты, растёт и перекрывает дорогу' },
  carrot: { n: 'Огород', d: 'Собери всю морковь и встань на мишень. Плита с шипами бьёт второго' },
  mech: { n: 'Конвейер', d: 'Ленты, порталы и огненные линии' }
};
const ARKEYS = Object.keys(ARENAS);

const BOTS = {
  hunter: { n: 'Охотник', d: 'идёт прямо к тебе', sp: 3.1, cd: 2.6 },
  engineer: { n: 'Инженер', d: 'запирает стенами', sp: 2.7, cd: 4 },
  bomber: { n: 'Подрывник', d: 'минирует всё подряд', sp: 2.8, cd: 1.7 },
  thief: { n: 'Вор', d: 'крадёт усиления', sp: 3.7, cd: 7 },
  saboteur: { n: 'Диверсант', d: 'ставит капканы, пинает бомбы', sp: 3, cd: 3.2 }
};
const BOTKEYS = Object.keys(BOTS);

const ITEMS = {
  fire: { n: 'Огонь +1', w: 10 }, bomb: { n: 'Бомба +1', w: 10 }, speed: { n: 'Скорость', w: 8 }, shield: { n: 'Щит', w: 4 },
  heart: { n: 'Сердце', w: 2 }, brick: { n: 'Кирпичи +3', w: 6 }, trap: { n: 'Капканы +2', w: 5 }, ghost: { n: 'Сквозь ящики', w: 3 },
  chili: { n: 'Макс. огонь', w: 2 }, pierce: { n: 'Шип-бомба', w: 3 }, ice: { n: 'Лёд-бомба', w: 3 }, mega: { n: 'Мега-бомба', w: 2 },
  magnet: { n: 'Магнит', w: 3 }, skull: { n: 'Тухлятина!', w: 3 }, fruit: { n: 'Фрукт', w: 9 }
};
const ITKEYS = Object.keys(ITEMS);
const BTYPES = ['classic', 'pierce', 'ice', 'mega'];
const BNAMES = { classic: 'Классика', pierce: 'Шип', ice: 'Лёд', mega: 'Мега' };

const SKINS = [
  { k: 'milk', n: 'Молочко', need: 0 }, { k: 'berry', n: 'Клубничка', need: 0 }, { k: 'avo', n: 'Авокадик', need: 0 },
  { k: 'lemon', n: 'Лимончик', need: 2 }, { k: 'toast', n: 'Тостер', need: 6 }, { k: 'plum', n: 'Баклаша', need: 12 }, { k: 'boom', n: 'Бабах', need: 0 }, { k: 'bunny', n: 'Зайка', need: 0 }];
const TOOLS = [{ k: 'trap', n: 'Капканы', need: 0 }, { k: 'portal', n: 'Порталы', need: 5 }];
const BOMBNEED = { classic: 0, ice: 3, pierce: 8, mega: 14 };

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
const LEVELS = [
  { a: 'market', n: 'Открытие магазина', g: ['kills', 4, 'Победи 4 ботов'], s: ['dmg', 0, 'Без урона'], m: ['cart', 1, 'Сбей бота тележкой'], b: ['bomber', 'hunter'] },
  { a: 'market', n: 'Фруктовый ряд', g: ['fruit', 10, 'Собери 10 фруктов'], s: ['kills', 4, 'Победи 4 ботов'], m: ['dbl', 1, 'Два бота одним взрывом'], b: ['thief', 'bomber', 'hunter'] },
  { a: 'carrot', n: 'Чужой огород', g: ['carrots', 12, 'Собери 12 морковок'], s: ['dmg', 1, 'Не больше 1 урона'], m: ['target', 1, 'Собери всё и встань на мишень'], b: ['thief', 'engineer'] },
  { a: 'carrot', n: 'Сейф под грядкой', g: ['safe', 1, 'Взорви сейф (3 взрыва)'], s: ['trap', 1, 'Бот на капкане или шипах'], m: ['chain', 3, 'Цепь из 3 бомб'], b: ['engineer', 'bomber', 'hunter'] },
  { a: 'snake', n: 'Змейка проснулась', g: ['survive', 50, 'Продержись 50 секунд'], s: ['snake', 4, 'Рани змею 4 раза'], m: ['dmg', 0, 'Без урона'], b: ['hunter', 'saboteur'] },
  { a: 'snake', n: 'Острый обед', g: ['snake', 8, 'Рани змею 8 раз'], s: ['time', 100, 'Быстрее 100 секунд'], m: ['kills', 6, 'Победи 6 ботов'], b: ['hunter', 'thief', 'bomber'] },
  { a: 'shift', n: 'Склад едет', g: ['kills', 5, 'Победи 5 ботов'], s: ['dmg', 1, 'Не больше 1 урона'], m: ['block', 1, 'Бот раздавлен фигурой'], b: ['hunter', 'bomber', 'engineer'] },
  { a: 'shift', n: 'Чистая линия', g: ['lines', 2, 'Дождись 2 сгоревших рядов'], s: ['kills', 5, 'Победи 5 ботов'], m: ['chain', 3, 'Цепь из 3 бомб'], b: ['saboteur', 'bomber', 'hunter'] },
  { a: 'mech', n: 'Касса номер пять', g: ['kills', 6, 'Победи 6 ботов'], s: ['portal', 1, 'Бомба через портал'], m: ['dbl', 1, 'Два бота одним взрывом'], b: ['bomber', 'hunter', 'saboteur'] },
  { a: 'mech', n: 'Ограбление', g: ['safe', 1, 'Взорви сейф (3 взрыва)'], s: ['time', 75, 'Быстрее 75 секунд'], m: ['trap', 2, 'Поймай 2 ботов капканом'], b: ['thief', 'engineer', 'saboteur'] },
  { a: 'fall', n: 'Небо падает', g: ['survive', 60, 'Продержись 60 секунд'], s: ['kills', 4, 'Победи 4 ботов'], m: ['block', 2, '2 бота раздавлены блоками'], b: ['hunter', 'bomber'], nofinal: 1 },
  { a: 'fall', n: 'Последний квадрат', g: ['survive', 75, 'Продержись 75 секунд'], s: ['dmg', 1, 'Не больше 1 урона'], m: ['kills', 8, 'Победи 8 ботов'], b: ['hunter', 'saboteur', 'thief'], nofinal: 1 },
  { a: 'market', n: 'Ночная смена', secret: 1, mod: 'dark', g: ['kills', 9, 'Победи 9 ботов'], s: ['dmg', 1, 'Не больше 1 урона'], m: ['dbl', 2, 'Два двойных взрыва'], b: BOTKEYS }
];
// garden map: F fence, c carrot, p spike plate, o target, comma = bare soil, dot = grass
const GARDEN = ['###############', '#.....,o,.....#', '#.F...,,,...F.#', '#..FFFFpFFFF..#', '#.,Fccc,cccF,.#', '#.,FcFc,cFcF,.#', '#,,p,,,,,,,p,,#', '#.,FcFc,cFcF,.#', '#.,Fccc,cccF,.#', '#..FFFFpFFFF..#', '#.F...,,,...F.#', '#.....,,,.....#', '###############'];
const CAR = 1, HOLE = 2, PLATE = 3, SPIKE = 4, GOAL0 = 5, GOAL1 = 6; // what a garden cell holds
const PHASES = ['Приготовься', 'Знакомство', 'Боты идут', 'Арена ускоряется', 'Финал: босс', 'Итоги'];
