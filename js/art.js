// All pixel art is drawn in code at 1:1 pixels, then scaled by whole numbers only.
const INK = '#1d1b45';
const cv = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d', { willReadFrequently: true }); g.imageSmoothingEnabled = false; return [c, g]; };
const px = (g, c, x, y, w = 1, h = 1) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
const hash = (x, y) => ((x * 73856093) ^ (y * 19349663)) >>> 3;

const THEME = {
  market: { a: '#d3f5fb', b: '#b9ebf5', l: '#ecfdff', gr: '#9adbe9', wall: '#ff7fa8', wl: '#ffb3cc', wd: '#d94f82', out: '#c4eef7', out2: '#aee3f0' },
  fall: { a: '#ffeec2', b: '#ffe2a0', l: '#fff8e2', gr: '#f4cb77', wall: '#6f7bff', wl: '#a5adff', wd: '#4a50cf', out: '#bfeaf8', out2: '#a9def0' },
  shift: { a: '#e3dcff', b: '#d2c7ff', l: '#f3efff', gr: '#b7a8f3', wall: '#23b5c9', wl: '#7fe3ee', wd: '#14829a', out: '#c9ecf8', out2: '#b1dff0' },
  snake: { a: '#c6f3c4', b: '#aee9b0', l: '#e2fbdf', gr: '#8bd493', wall: '#ffab3d', wl: '#ffd18a', wd: '#d97b17', out: '#c4eef7', out2: '#aee3f0' },
  carrot: { a: '#f3d9a8', b: '#eacb93', l: '#fbe9c8', gr: '#d5b073', wall: '#5cc85f', wl: '#a2ea96', wd: '#36944a', out: '#c4eef7', out2: '#aee3f0' },
  mech: { a: '#d5e3f7', b: '#c0d3ef', l: '#edf4ff', gr: '#a0b9de', wall: '#f2495c', wl: '#ff8f97', wd: '#b32a4a', out: '#c9ecf8', out2: '#b1dff0' },
  xmas: { a: '#f6fbff', b: '#e4f0fc', l: '#ffffff', gr: '#c2d8ee', wall: '#e02f4c', wl: '#ff8093', wd: '#a01734', out: '#cfe6f7', out2: '#b9d6ee' },
  glass: { a: '#c6f3fd', b: '#b7ecfa', l: '#eafcff', gr: '#6cc3de', wall: '#1fb3c4', wl: '#8df0f0', wd: '#0f7f90', out: '#c4eef7', out2: '#aee3f0' },
  cave: { a: '#b4dcf2', b: '#a2cfeb', l: '#d3eefb', gr: '#83b3d8', wall: '#44659f', wl: '#86aae0', wd: '#2a427c', out: '#7c9fd2', out2: '#7093c8', ol: '#92b2df' },
  village: { a: '#e3eaff', b: '#d2dcfb', l: '#f7f9ff', gr: '#b0bde8', wall: '#8a5a3c', wl: '#c8925f', wd: '#5e3a26', out: '#93a8de', out2: '#869cd4', ol: '#a9bbea' },
  hween: { a: '#a48fc8', b: '#9782be', l: '#b9a7d8', gr: '#7a66a4', wall: '#ff8a2b', wl: '#ffc07a', wd: '#c4581a', out: '#7a5fae', out2: '#6e54a2', ol: '#8d73be' },
  easter: { a: '#d9f6bd', b: '#c9efaa', l: '#efffdc', gr: '#a4d884', wall: '#ff9ecb', wl: '#ffd3e8', wd: '#d9649c', out: '#c9f0ea', out2: '#b5e6df' },
  aero: { a: '#e6f8fd', b: '#d2f1fa', l: '#ffffff', gr: '#a5dcec', wall: '#eaf7fc', wl: '#ffffff', wd: '#9ccfe2', out: '#dcf4e2', out2: '#cdeed8', ol: '#f0fff2' },
  meadow: { a: '#c5f59a', b: '#b2ec84', l: '#e4ffc8', gr: '#8fd45e', wall: '#eaf7fc', wl: '#ffffff', wd: '#8fd0ea', out: '#8fe04a', out2: '#86d844', ol: '#97e654' },
  ocean: { a: '#a8ecf5', b: '#93e2f0', l: '#d6fbff', gr: '#62c3db', wall: '#0f6fb8', wl: '#6fd8ff', wd: '#0a4a86', out: '#1b86cc', out2: '#1a80c4', ol: '#1f8cd2' },
  pool: { a: '#ffffff', b: '#e6f8ff', l: '#ffffff', gr: '#b5dff0', wall: '#1fb3e6', wl: '#a9f0ff', wd: '#1478b8', out: '#fff0cf', out2: '#ffe8bd', ol: '#fff8e6' },
  candy: { a: '#ffe3f1', b: '#ffd2e8', l: '#fff6fb', gr: '#f7aed2', wall: '#ff7fb8', wl: '#ffd0e6', wd: '#d4498a', out: '#d9f7ea', out2: '#c9f1e0', ol: '#ebfdf5' },
  choc: { a: '#f3d9b8', b: '#eacaa3', l: '#fdeed8', gr: '#cfa275', wall: '#7a452a', wl: '#b97a50', wd: '#4a2616', out: '#dcb48c', out2: '#d3a87e', ol: '#e6c39f' },
  field: { a: '#6fd06a', b: '#5fc25d', l: '#7fdc78', gr: '#55b553', wall: '#2f7fe6', wl: '#7fb8ff', wd: '#1c55ab', out: '#c4eef7', out2: '#aee3f0' }
};
const PROD = ['#ff4d6d', '#ffb01f', '#2fbf71', '#3d8bff', '#b15cff', '#ff7a2f', '#ff8ecf'];
const TETC = [['#35d0ee', '#a8f3ff', '#1590b8'], ['#ffd02e', '#fff09a', '#d18c0c'], ['#b45cff', '#deb0ff', '#7a2cc7'], ['#ff8a2b', '#ffc488', '#c4530f'], ['#3f7bff', '#9dbcff', '#2148bd'], ['#40cf5e', '#abf5a8', '#1b8c44'], ['#ff4b62', '#ff9ea4', '#b81d47']];

function outline(g, w, h, col = INK) {
  const d = g.getImageData(0, 0, w, h), s = new Uint8ClampedArray(d.data), n = parseInt(col.slice(1), 16);
  const on = (x, y) => x >= 0 && y >= 0 && x < w && y < h && s[(y * w + x) * 4 + 3] > 0;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (!on(x, y) && (on(x - 1, y) || on(x + 1, y) || on(x, y - 1) || on(x, y + 1))) { const i = (y * w + x) * 4; d.data[i] = n >> 16; d.data[i + 1] = n >> 8 & 255; d.data[i + 2] = n & 255; d.data[i + 3] = 255; }
  g.putImageData(d, 0, 0);
}
const cache = {};
const memo = (k, w, h, f) => cache[k] || (cache[k] = (() => { const [c, g] = cv(w, h); f(g); return c; })());
function white(c) { return c.wh || (c.wh = (() => { const [o, g] = cv(c.width, c.height); g.drawImage(c, 0, 0); g.globalCompositeOperation = 'source-in'; px(g, '#fff', 0, 0, c.width, c.height); return o; })()); }

// ---- characters: groceries as heroes, machines as pests ----
const SHAPES = {
  round: [[5, 10], [3, 12], [2, 13], [2, 13], [1, 14], [1, 14], [1, 14], [1, 14], [2, 13], [2, 13], [3, 12]],
  milk: [[5, 10], [5, 10], [4, 11], [3, 12], [2, 13], [2, 13], [2, 13], [2, 13], [2, 13], [2, 13], [2, 13]],
  berry: [[4, 11], [2, 13], [1, 14], [1, 14], [1, 14], [1, 14], [2, 13], [2, 13], [3, 12], [4, 11], [5, 10]],
  avo: [[6, 9], [5, 10], [4, 11], [4, 11], [3, 12], [2, 13], [2, 13], [1, 14], [1, 14], [2, 13], [3, 12]],
  toast: [[3, 12], [1, 14], [1, 14], [1, 14], [2, 13], [2, 13], [2, 13], [2, 13], [2, 13], [2, 13], [2, 13]],
  plum: [[6, 9], [4, 11], [3, 12], [3, 12], [2, 13], [2, 13], [1, 14], [1, 14], [1, 14], [2, 13], [3, 12]],
  fat: [[3, 12], [1, 14], [0, 15], [0, 15], [0, 15], [0, 15], [0, 15], [0, 15], [0, 15], [0, 15], [1, 14]],
  bot: [[3, 12], [2, 13], [1, 14], [1, 14], [1, 14], [1, 14], [1, 14], [1, 14], [1, 14], [2, 13], [3, 12]]
};
const HERO = { milk: ['#f7fbff', '#c3d6f2', '#ffffff', '#3d8bff'], berry: ['#ff4664', '#c91f52', '#ff98a0', '#2fbf71'], avo: ['#7ed957', '#3f9e45', '#c8f59a', '#7a4a24'], lemon: ['#ffdc3a', '#e69c14', '#fff6a3', '#2fbf71'], toast: ['#f7c27b', '#bd7434', '#ffe5b5', '#ff4d6d'], plum: ['#9b55f0', '#5f2bb0', '#cf9dff', '#40cf5e'], boom: ['#5fc4ff', '#2c7fd6', '#d2f2ff', '#ff4d3d'], bunny: ['#cf8c55', '#93562f', '#f0bb88', '#40a8ff'], aero: ['#3fb8f0', '#1d7fc4', '#c9f5ff', '#ffffff'], dolph: ['#4a9fe6', '#2b6fb8', '#a9d9fb', '#19c0c0'], bee: ['#ffd02e', '#e09c12', '#fff2a0', '#3a2c28'] };
const BOTC = { hunter: ['#f0475c', '#a81f49', '#ff9a9a', '#ffef5c'], engineer: ['#ffb01f', '#c46f0a', '#ffe08a', '#5cf2ff'], bomber: ['#4b4f7d', '#2c2c57', '#8085bd', '#ff6a3d'], thief: ['#8d9bb5', '#55607f', '#ccd7ea', '#8dff6a'], saboteur: ['#c04be0', '#7a219e', '#eda0ff', '#ff5b8a'], fatso: ['#4fae5a', '#2b6f3f', '#a5e89a', '#ffe23d'], panic: ['#ffe14d', '#d39a12', '#fff8b8', '#ffffff'], grab: ['#35b8c9', '#17748a', '#a2f1f5', '#ffb01f'], copy: ['#e9ecff', '#a9aede', '#ffffff', '#ff4df0'] };

// fr: 0-3 walk cycle, 'b' blink, 'x' hurt, 'w0'/'w1' victory
function hero(kind, dir, fr, el) { // 18x24, feet at the bottom
  if (dir === 3 && !BOTC[kind]) return memo('h' + kind + 3 + fr, 18, 24, g => { g.translate(18, 0); g.scale(-1, 1); g.drawImage(hero(kind, 1, fr), 0, 0); });
  return memo('h' + kind + dir + fr + (el || ''), 18, 24, g => {
    const bot = BOTC[kind], [m, sh, li, ac] = bot || HERO[kind], sp = SHAPES[bot ? kind === 'fatso' ? 'fat' : 'bot' : SHAPES[kind] ? kind : 'round'], win = fr === 'w0' || fr === 'w1', bob = fr === 1 || fr === 3 ? 1 : fr === 'w1' ? -1 : 0, X = 1, Y = 5 + bob;
    // body + feet
    if (bot) { px(g, '#3a3f6b', 5, 18, 8, 3); px(g, ac, 5 + (fr & 1), 19, 2, 1); px(g, ac, 9 + (fr & 1), 19, 2, 1); px(g, sh, 6, 16, 6, 2); }
    else limbs(g, kind, dir, fr, m, ac, win);
    if (!bot && ['aero', 'dolph', 'bee'].includes(kind)) heroX(g, kind, dir, fr, Y, X, sp, HERO[kind]); else sp.forEach(([a, b], i) => {
      const y = Y + i; px(g, m, X + a, y, b - a + 1, 1); px(g, sh, X + b - 1, y, 2, 1); if (i > 8) px(g, sh, X + a, y, b - a + 1, 1);
      if (i > 0 && i < 5) px(g, li, X + a + 1, y, i < 3 ? 3 : 1, 1);
    });
    if (kind === 'milk') { px(g, '#3d8bff', 3, Y + 4, 14 - 2, 1); px(g, '#ff4d6d', 6, Y, 6, 1); px(g, '#ffffff', 6, Y - 1, 6, 1); px(g, '#c3d6f2', 6, Y + 1, 6, 1); }
    if (kind === 'berry') { px(g, '#2fbf71', 4, Y - 1, 10, 2); px(g, '#2fbf71', 3, Y + 1, 2, 1); px(g, '#2fbf71', 8, Y + 1, 2, 1); px(g, '#2fbf71', 12, Y + 1, 2, 1); px(g, '#86efa0', 6, Y - 1, 3, 1); px(g, '#1f8a50', 8, Y - 3, 2, 2); for (const [a, b] of [[4, 3], [13, 4], [9, 2], [5, 8], [12, 8]]) px(g, '#ffe37a', a, Y + b); }
    if (kind === 'avo') { px(g, '#eefcb0', 5, Y + 4, 8, 5); px(g, '#eefcb0', 6, Y + 3, 6, 7); px(g, '#7a4a24', 8, Y - 2, 1, 2); px(g, '#2fbf71', 9, Y - 2, 3, 1); }
    if (kind === 'lemon') { px(g, '#1f8a50', 8, Y - 2, 1, 2); px(g, '#40cf5e', 9, Y - 3, 4, 2); px(g, '#abf5a8', 10, Y - 3, 2, 1); }
    if (kind === 'toast') { px(g, '#ffe9c4', 4, Y + 2, 9, 8); px(g, '#ffdf3f', 6, Y - 1, 5, 2); px(g, '#fff6a3', 6, Y - 1, 2, 1); }
    if (kind === 'plum') { px(g, '#40cf5e', 5, Y - 1, 8, 2); px(g, '#abf5a8', 6, Y - 1, 3, 1); px(g, '#1f8a50', 8, Y - 3, 2, 2); px(g, '#40cf5e', 4, Y + 1, 2, 1); px(g, '#40cf5e', 11, Y + 1, 2, 1); }
    if (kind === 'boom') { px(g, '#ffffff', 8, Y, 2, 9); px(g, '#3a3f6b', 8, Y - 2, 2, 2); px(g, '#e0a35c', 10, Y - 3, 2, 1); px(g, fr === 1 || fr === 3 ? '#fff' : '#ffd02e', 12, Y - 4, 2, 2); if (dir === 2) { px(g, '#ffd9b0', 4, Y + 4, 10, 6); px(g, '#ffd9b0', 5, Y + 3, 8, 1); } if (dir === 1) { px(g, '#ffd9b0', 8, Y + 4, 8, 6); px(g, '#ffd9b0', 9, Y + 3, 5, 1); } }
    if (kind === 'bunny') { const f = fr === 1 || fr === 3 ? 1 : 0; for (const x of dir === 1 ? [4, 8] : [4, 11]) { px(g, m, x - (dir === 1 ? f : 0), 1, 3, Y); if (dir) px(g, '#ff9ac0', x + 1 - (dir === 1 ? f : 0), 2, 1, Y - 2); } if (dir === 2) { px(g, '#fff2de', 6, Y + 7, 6, 3); px(g, '#fff', 8, Y + 10, 2, 1); } if (dir === 1) { px(g, '#fff2de', 10, Y + 7, 5, 3); px(g, '#fff2de', 1, 17, 2, 2); } if (!dir) px(g, '#fff2de', 7, 17, 4, 2); }
    if (bot) {
      if (kind === 'hunter') { px(g, '#ffef5c', 8, Y - 3, 2, 1); px(g, sh, 8, Y - 2, 2, 2); }
      if (kind === 'engineer') { px(g, '#ffffff', 4, Y - 1, 10, 2); px(g, '#dfe8f7', 2, Y + 1, 14, 1); px(g, '#3d8bff', 8, Y - 2, 2, 3); }
      if (kind === 'bomber') { px(g, '#c9cdf0', 8, Y - 2, 2, 2); px(g, '#ff6a3d', 10, Y - 3, 2, 1); px(g, '#ffef5c', 12, Y - 4, 1, 1); }
      if (kind === 'thief') { px(g, m, 2, Y - 2, 4, 3); px(g, m, 12, Y - 2, 4, 3); px(g, '#ff9ac0', 3, Y - 1, 2, 1); px(g, '#ff9ac0', 13, Y - 1, 2, 1); }
      if (kind === 'saboteur') { px(g, '#fff2c9', 3, Y - 2, 2, 3); px(g, '#fff2c9', 13, Y - 2, 2, 3); }
    }
    if (bot) {
      if (kind === 'fatso') { px(g, '#ffd02e', 3, Y - 1, 12, 2); px(g, INK, 5, Y - 1, 2, 2); px(g, INK, 11, Y - 1, 2, 2); px(g, '#2b6f3f', 0, Y + 5, 2, 4); px(g, '#2b6f3f', 16, Y + 5, 2, 4); }
      if (kind === 'panic') { px(g, '#ffe14d', 4, Y - 3, 1, 3); px(g, '#ffe14d', 7, Y - 4, 1, 4); px(g, '#ffe14d', 10, Y - 4, 1, 4); px(g, '#ffe14d', 13, Y - 3, 1, 3); px(g, '#5cd6ff', 1, Y + 2 + bob, 2, 3); }
      if (kind === 'grab') { px(g, '#17748a', 3, Y - 2, 12, 3); px(g, '#ffb01f', 7, Y - 2, 4, 2); px(g, m, 0, Y + 6 - bob * 2, 3, 3); px(g, m, 15, Y + 6 - bob * 2, 3, 3); }
      if (kind === 'copy') { px(g, '#ff4df0', 9, Y, 7, 3); px(g, '#ff4df0', 8, Y - 2, 2, 2); }
    }
    if (el) { px(g, '#ffd02e', 5, Y - 2, 8, 2); px(g, '#ffd02e', 5, Y - 4, 2, 2); px(g, '#ffd02e', 8, Y - 4, 2, 2); px(g, '#ffd02e', 11, Y - 4, 2, 2); px(g, '#ff4d6d', 8, Y - 2, 2, 1); }
    // face
    const s = dir === 1 ? 2 : dir === 3 ? -2 : 0, e = Y + 5;
    if (dir !== 0) {
      if (bot) { px(g, INK, 4 + s / 2, e - 1, 10, 5); if (kind === 'hunter') { px(g, ac, 7 + s, e, 4, 3); px(g, '#ff2d55', 8 + s, e + 1, 2, 1); } else { px(g, ac, 5 + s / 2 + (s > 0), e, 3, kind === 'saboteur' ? 2 : 3); px(g, ac, 10 + s / 2 - (s < 0), e, 3, kind === 'saboteur' ? 2 : 3); px(g, '#fff', 5 + s / 2 + (s > 0), e, 1, 1); px(g, '#fff', 10 + s / 2 - (s < 0), e, 1, 1); } }
      else {
        const q = dir === 1 ? [9, 13] : [5, 11], shut = fr === 'x' || fr === 'b' || win;
        q.forEach((x, i) => { // blink is a flat line, joy an arch, pain a > <
          if (fr === 'b') px(g, INK, x, e + 1, 2, 1); else if (win) { px(g, INK, x, e, 2, 1); px(g, INK, x - 1, e + 1); px(g, INK, x + 2, e + 1); }
          else if (fr === 'x') { px(g, INK, x + (i ? 1 : 0), e); px(g, INK, x + (i ? 0 : 1), e + 1); px(g, INK, x + (i ? 1 : 0), e + 2); }
          if (!shut) { px(g, INK, x, e, 2, 3); px(g, '#fff', x, e, 1, 1); }
        });
        const mx = dir === 1 ? 12 : 8; if (win) { px(g, INK, mx - 1, e + 3, 4, 1); px(g, '#ff4d6d', mx, e + 3, 2, 2); } else px(g, INK, mx, e + 3, 2, fr === 'x' ? 2 : 1);
        px(g, '#ff8aa8', dir === 1 ? 7 : 3, e + 3, 2, 1); if (dir === 2) px(g, '#ff8aa8', 13, e + 3, 2, 1);
      }
      if (kind === 'panic' && dir) { px(g, INK, 6 + s, e + 4, 6, 3); px(g, '#ff4d6d', 7 + s, e + 5, 4, 1); }
    } else if (bot) px(g, sh, 5, e - 1, 8, 4);
    outline(g, 18, 24);
  });
}
const heroKey = a => a.bot || SKINS[a.skin % SKINS.length].k;

function limbs(g, kind, dir, fr, m, ac, win) { // suit, arms and boots; the stride really swings
  const skin = { milk: '#ffd9b0', boom: '#ffd02e', bunny: '#f0bb88' }[kind] || m, boot = { boom: '#ffd02e', bunny: '#fff2de', aero: '#6fd62c', dolph: '#ffd02e', bee: '#3a2c28' }[kind] || '#ff5a4e', sole = kind === 'bunny' ? '#cf8c55' : '#ffffff';
  const foot = (x, y, w = 3) => { px(g, boot, x, y, w, 2); px(g, sole, x, y + 1, w, 1); };
  px(g, ac, 5, 15, 8, 5); px(g, '#fff', 5, 18, 8, 1); if (dir === 2) px(g, '#ffd02e', 8, 18, 2, 1);
  if (win) { const u = fr === 'w1' ? 1 : 0; foot(4, 20 - u * 2); foot(11, 20 - u * 2); px(g, skin, 1, 12 - u * 2, 2, 4); px(g, skin, 15, 12 - u * 2, 2, 4); return; }
  if (dir === 1) { // profile: feet pass each other, the near arm swings against them
    const s = [0, 4, 0, -4][fr] || 0;
    if (s) { foot(7 + s, 20 - (s > 0), 4); foot(7 - s, 20 - (s < 0), 4); } else { foot(6, 20, 4); foot(8, 20, 4); }
    px(g, skin, 8 - s, 16, 3, 2); return;
  }
  const l = fr === 1, r = fr === 3; // front and back: one boot lifts and comes closer, opposite hand rises
  foot(5 - (r ? 1 : 0), 20 - (l ? 1 : 0)); foot(10 + (l ? 1 : 0), 20 - (r ? 1 : 0));
  px(g, skin, 3, 16 - (r ? 2 : 0) + (l ? 1 : 0), 2, 2); px(g, skin, 13, 16 - (l ? 2 : 0) + (r ? 1 : 0), 2, 2);
}

// ---- blocks (16x16; drawn with a lit top and a darker front) ----
const box = (g, y, h, m, l, d) => { px(g, INK, 0, y, 16, h); px(g, m, 1, y + 1, 14, h - 2); px(g, l, 1, y + 1, 14, 1); px(g, l, 1, y + 1, 1, h - 2); px(g, d, 14, y + 2, 1, h - 3); };
function tile(ar, k, v) {
  return memo('t' + ar + k + '_' + v, 16, 16, g => {
    if (k === H && ar === 'carrot') { // v: 1 joins sideways, 2 joins up/down, 0 stands alone
      const W = '#c98246', L = '#f0b878', K = '#8a4f28';
      const post = x => { px(g, INK, x - 1, 1, 6, 15); px(g, W, x, 2, 4, 13); px(g, L, x, 2, 4, 2); px(g, L, x, 2, 1, 12); px(g, K, x + 3, 4, 1, 11); };
      if (!v) { px(g, INK, 1, 3, 14, 13); px(g, W, 2, 8, 12, 7); px(g, K, 2, 13, 12, 2); px(g, K, 5, 9, 1, 4); px(g, K, 10, 9, 1, 5); px(g, L, 2, 4, 12, 5); px(g, W, 4, 5, 8, 3); px(g, L, 6, 6, 4, 1); px(g, '#58c456', 1, 13, 3, 2); px(g, '#7be06b', 12, 12, 2, 3); return; }
      if (v & 1) for (const y of [4, 9]) { px(g, INK, 0, y, 16, 5); px(g, W, 0, y + 1, 16, 3); px(g, L, 0, y + 1, 16, 1); px(g, K, 0, y + 3, 16, 1); }
      if (v & 2) { px(g, INK, 5, 0, 6, 16); px(g, W, 6, 0, 4, 16); px(g, L, 6, 0, 1, 16); px(g, K, 9, 0, 1, 16); }
      post(6); return;
    }
    if (k === S && v === 7 && ar !== 'carrot') return tntTile(g); if (ARTILE[ar] && ARTILE[ar](g, k, v)) return;
    if (k === H) { // mini shelf
      const m = { fall: ['#fff', '#e8ecff', '#b7c0f0', '#8790d8'], shift: ['#f4fbff', '#d9f3f9', '#9fd0e0', '#6da5bf'], snake: ['#fff7e6', '#ffe6b8', '#e2b872', '#b38443'], carrot: ['#f7e3c0', '#e5bd84', '#b98248', '#8a5a2e'], mech: ['#f2f5fb', '#d0d9ea', '#97a6c6', '#66759c'] }[ar] || ['#ffffff', '#e2f1ff', '#a9c2ea', '#7d96cc'];
      px(g, INK, 0, 0, 16, 16); px(g, m[1], 1, 1, 14, 5); px(g, m[0], 1, 1, 14, 1); px(g, m[0], 1, 1, 1, 5); px(g, m[2], 1, 5, 14, 1); px(g, m[3], 1, 6, 14, 9);
      if (ar === 'mech') { px(g, '#3a4672', 2, 8, 12, 5); for (let i = 0; i < 4; i++) px(g, i & 1 ? '#ffd02e' : INK, 2 + i * 3, 9, 3, 3); px(g, '#ff4d6d', 11, 2, 3, 2); px(g, '#7dffb0', 3, 2, 3, 2); }
      else { px(g, '#3c4680', 2, 7, 12, 3); px(g, '#3c4680', 2, 11, 12, 3); px(g, m[1], 1, 10, 14, 1); for (let r = 0; r < 2; r++) for (let i = 0; i < 4; i++) { const c = PROD[(v + i * 2 + r * 3) % 7]; px(g, c, 2 + i * 3, 8 + r * 4 - 1, 2, 3); px(g, '#fff', 2 + i * 3, 8 + r * 4 - 1, 1, 1); } px(g, PROD[v % 7], 5, 2, 6, 2); px(g, '#fff', 6, 2, 4, 1); }
    } else if (k === S) {
      if (ar === 'carrot') { px(g, INK, 0, 2, 16, 14); px(g, '#9a5b32', 1, 9, 14, 6); px(g, '#c07a45', 1, 9, 14, 1); px(g, '#7a4425', 1, 13, 14, 1); px(g, '#36944a', 1, 3, 14, 6); for (let i = 0; i < 5; i++) { px(g, i & 1 ? '#7be06b' : '#58c456', 1 + i * 3, 2 + (i * 7 + v) % 3, 2, 5); px(g, '#c8f59a', 1 + i * 3, 2 + (i * 7 + v) % 3, 1, 2); } const c = ['#ff7a2f', '#ff4d6d', '#b45cff'][v % 3]; px(g, c, 3, 6, 3, 3); px(g, c, 10, 6, 3, 3); px(g, '#fff', 3, 6); px(g, '#fff', 10, 6); return; }
      const t = v % 4;
      if (t < 2) { // fruit crate
        const c = PROD[(v * 3) % 7]; box(g, 5, 11, '#e09a4f', '#ffd08a', '#a8622a'); px(g, '#a8622a', 1, 10, 14, 1); px(g, '#7d4420', 1, 14, 14, 1); px(g, INK, 1, 1, 14, 5);
        for (let i = 0; i < 4; i++) { px(g, c, 1 + i * 4 - (i > 0), 2 + (i & 1), 3, 4 - (i & 1)); px(g, '#ffffff', 1 + i * 4 - (i > 0), 2 + (i & 1)); } px(g, '#2fbf71', 3, 1, 1, 1); px(g, '#2fbf71', 10, 1, 1, 1); px(g, '#fff', 5, 11, 6, 3); px(g, c, 6, 12, 4, 1);
      } else if (t === 2) { // cardboard
        box(g, 1, 15, '#e8b878', '#ffdda8', '#b07a3f'); px(g, '#f6cb8f', 2, 2, 12, 4); px(g, '#b07a3f', 1, 6, 14, 1); px(g, '#ff7fa8', 7, 2, 2, 8); px(g, '#ffb3cc', 7, 2, 1, 8); px(g, INK, 3, 11, 1, 2); px(g, INK, 5, 11, 1, 2); px(g, '#fff', 10, 10, 4, 3); px(g, INK, 11, 11, 2, 1);
      } else { // cereal boxes
        const c = [PROD[v % 7], PROD[(v + 3) % 7]]; for (let i = 0; i < 2; i++) { px(g, INK, i * 8, 1 + i, 8, 15 - i); px(g, c[i], 1 + i * 8, 2 + i, 6, 13 - i); px(g, '#fff', 1 + i * 8, 2 + i, 6, 1); px(g, '#ffe37a', 2 + i * 8, 7, 4, 4); px(g, '#ff7a2f', 3 + i * 8, 8, 2, 2); px(g, '#fff', 2 + i * 8, 4 + i, 4, 1); }
      }
    } else if (k === B) { px(g, INK, 0, 0, 16, 16); for (let r = 0; r < 3; r++) for (let i = -1; i < 2; i++) { const x = 1 + i * 8 + (r & 1 ? 4 : 0), a = Math.max(1, x), w = Math.min(15, x + 7) - a; if (w > 0) { px(g, r ? '#ff7a4d' : '#ff9a63', a, 1 + r * 5, w, 4); px(g, '#ffd0a8', a, 1 + r * 5, w, 1); px(g, '#c4422f', a, 4 + r * 5, w, 1); } } }
    else if (k === T || k === D) { const [m, l, d] = TETC[v % 7]; px(g, INK, 0, 0, 16, 16); px(g, m, 1, 1, 14, 14); px(g, l, 1, 1, 14, 2); px(g, l, 1, 1, 2, 14); px(g, d, 1, 13, 14, 2); px(g, d, 13, 2, 2, 13); px(g, l, 5, 5, 6, 6); px(g, m, 6, 6, 5, 5); if (k === D) { px(g, d, 4, 4, 8, 8); px(g, INK, 5, 5, 6, 6); px(g, l, 6, 6, 4, 4); px(g, d, 7, 7, 3, 3); } }
    else if (k === X) { box(g, 0, 16, '#8fa3cf', '#dbe7ff', '#56659a'); px(g, '#56659a', 1, 13, 14, 2); px(g, INK, 4, 3, 8, 8); px(g, '#ffd02e', 5, 4, 6, 6); px(g, '#fff6a3', 5, 4, 6, 1); px(g, INK, 7, 5, 2, 4); px(g, INK, 6, 6, 4, 2); for (let i = 0; i < 3; i++) px(g, i < v ? '#7dffb0' : '#ff4d6d', 4 + i * 3, 12, 2, 2); }
  });
}
const FRUITS = [['#ff4664', '#ff98a0'], ['#ffb01f', '#ffe08a'], ['#ffdc3a', '#fff6a3'], ['#9b55f0', '#cf9dff'], ['#40cf5e', '#abf5a8']];
function item(k, v) {
  return memo('i' + k + (k === 'fruit' || k === 'egg' ? v : ''), 16, 16, g => {
    if (k === 'fruit') { const [m, l] = FRUITS[v % 5]; px(g, m, 4, 5, 8, 7); px(g, m, 3, 6, 10, 5); px(g, m, 5, 12, 6, 1); px(g, l, 4, 6, 2, 3); px(g, '#fff', 5, 6); px(g, '#7a4a24', 8, 2, 1, 3); px(g, '#2fbf71', 9, 2, 3, 2); outline(g, 16, 16); return; }
    if (k === 'egg') { g.drawImage(EGGA(v || 0), 0, 0); return; }
    if (k === 'star') { px(g, '#ffd02e', 7, 1, 2, 13); px(g, '#ffd02e', 1, 5, 14, 3); px(g, '#ffd02e', 4, 4, 8, 7); px(g, '#ffd02e', 3, 10, 4, 4); px(g, '#ffd02e', 9, 10, 4, 4); px(g, '#fff6a3', 7, 2, 1, 5); px(g, '#fff6a3', 3, 5, 5, 1); px(g, INK, 6, 7, 1, 2); px(g, INK, 9, 7, 1, 2); outline(g, 16, 16); return; }
    if (k === 'gem') { px(g, '#35e0d0', 3, 4, 10, 4); px(g, '#35e0d0', 4, 8, 8, 2); px(g, '#19a5b8', 6, 10, 4, 2); px(g, '#19a5b8', 7, 12, 2, 1); px(g, '#c4fff6', 4, 4, 3, 2); px(g, '#fff', 4, 4, 1, 1); px(g, '#19a5b8', 10, 6, 3, 2); outline(g, 16, 16); return; }
    if (k === 'cup') { px(g, '#ffd02e', 4, 2, 8, 7); px(g, '#ffd02e', 2, 3, 12, 1); px(g, '#ffd02e', 2, 3, 1, 4); px(g, '#ffd02e', 13, 3, 1, 4); px(g, '#ffd02e', 3, 6, 10, 1); px(g, '#d18c0c', 10, 3, 2, 6); px(g, '#fff6a3', 5, 3, 2, 4); px(g, '#ffd02e', 7, 9, 2, 3); px(g, '#d18c0c', 4, 12, 8, 2); outline(g, 16, 16); return; }
    if (BTYPES.indexOf(k) > 3) { px(g, INK, 1, 1, 14, 14); px(g, '#fff', 2, 2, 12, 12); px(g, '#ffd02e', 3, 3, 10, 10); g.drawImage(bombArt(k, 0), 3, 5, 11, 11, 3, 3, 10, 10); return; }
    const bg = { fire: '#ff5a4e', chili: '#ff2d55', bomb: '#4f6bff', speed: '#19b8d6', shield: '#3d8bff', heart: '#ff7fb5', brick: '#ff8a4d', trap: '#7a86a8', ghost: '#b45cff', pierce: '#d63fd0', ice: '#4cc9f7', mega: '#2c2c57', magnet: '#ffb01f', skull: '#5b7a35' }[k];
    px(g, INK, 1, 1, 14, 14); px(g, '#fff', 2, 2, 12, 12); px(g, bg, 3, 3, 10, 10);
    const P = (c, ...r) => { for (const q of r) px(g, c, ...q); };
    if (k === 'fire' || k === 'chili') { P('#ffd02e', [6, 5, 4, 7], [5, 7, 6, 4], [8, 4, 1, 2]); P('#fff', [7, 8, 2, 3]); if (k === 'chili') P('#2fbf71', [9, 3, 3, 2]); }
    if (k === 'bomb') { P(INK, [5, 6, 6, 5], [6, 5, 4, 7]); P('#fff', [6, 6, 1, 2]); P('#ffd02e', [10, 3, 2, 2]); }
    if (k === 'speed') { P('#fff', [4, 6, 5, 4], [4, 9, 8, 2], [9, 7, 2, 2]); P('#ff5a4e', [4, 11, 8, 1]); P('#ffd02e', [5, 7, 3, 1]); }
    if (k === 'shield') { P('#fff', [5, 4, 6, 5], [6, 9, 4, 2], [7, 11, 2, 1]); P('#ffd02e', [6, 5, 4, 3], [7, 8, 2, 2]); }
    if (k === 'heart') { P('#e0184e', [4, 5, 3, 3], [9, 5, 3, 3], [5, 6, 6, 4], [6, 10, 4, 1], [7, 11, 2, 1]); P('#fff', [5, 5, 1, 1]); }
    if (k === 'brick') { P('#fff2de', [4, 5, 5, 2], [10, 5, 2, 2], [4, 8, 2, 2], [7, 8, 5, 2], [4, 11, 5, 1]); }
    if (k === 'trap') { P('#ffdda8', [4, 6, 8, 5]); P(INK, [5, 7, 6, 1], [5, 9, 6, 1]); P('#ffd02e', [8, 8, 2, 1]); }
    if (k === 'ghost') { P('#fff', [5, 5, 6, 6], [6, 4, 4, 1], [5, 11, 1, 1], [7, 11, 2, 1], [10, 11, 1, 1]); P(INK, [6, 6, 1, 2], [9, 6, 1, 2]); }
    if (k === 'pierce') { P(INK, [6, 6, 4, 4]); P('#fff', [7, 3, 2, 3], [7, 10, 2, 3], [3, 7, 3, 2], [10, 7, 3, 2]); }
    if (k === 'ice') { P('#fff', [7, 3, 2, 10], [3, 7, 10, 2], [5, 5, 1, 1], [10, 5, 1, 1], [5, 10, 1, 1], [10, 10, 1, 1]); }
    if (k === 'mega') { P('#ff4d6d', [4, 5, 8, 7], [5, 4, 6, 1]); P('#fff', [5, 6, 2, 2]); P('#ffd02e', [10, 3, 2, 2]); }
    if (k === 'magnet') { P('#e0184e', [4, 4, 3, 6], [9, 4, 3, 6], [5, 9, 6, 3]); P('#fff', [4, 4, 3, 2], [9, 4, 3, 2]); }
    if (k === 'skull') { P('#fff', [4, 5, 8, 4], [5, 4, 6, 1], [6, 9, 4, 3]); P(INK, [5, 6, 2, 2], [9, 6, 2, 2], [7, 10, 1, 2]); }
  });
}
function bombArt(k, f) {
  return memo('b' + k + f, 18, 18, g => {
    const [m, l, d] = { classic: ['#3b3f7a', '#aab4ff', '#24224f'], pierce: ['#d63fd0', '#ffb8fb', '#8a1c8c'], ice: ['#3fc4f5', '#e6fbff', '#1b7fc0'], mega: ['#f0364f', '#ffb3b0', '#a3154a'], jump: ['#40cf5e', '#c8f59a', '#1f8a50'], sticky: ['#a4d82e', '#ecffa0', '#5f8f14'], cluster: ['#ff8a2b', '#ffd9a0', '#c4501a'], boomer: ['#3d8bff', '#b8dcff', '#1c4fb0'], foam: ['#f4f8ff', '#ffffff', '#a9bbe2'], lure: ['#ff9ac0', '#ffe0ec', '#d4508a'], smoke: ['#8d97b8', '#dde4f7', '#5b6690'], pull: ['#5b6690', '#c3cde6', '#3a4470'], chick: ['#ffe23d', '#fffbd0', '#d39a12'] }[k], b = f ? 1 : 0;
    px(g, m, 5, 5 - b, 8, 11 + b); px(g, m, 4 - b, 6, 10 + b * 2, 9); px(g, m, 3 - b, 7, 12 + b * 2, 7); px(g, d, 5, 14, 8, 2); px(g, d, 12, 8, 2 + b, 6); px(g, l, 5, 7, 3, 2); px(g, l, 5, 9, 1, 2); px(g, '#fff', 5, 7, 2, 1);
    if (k === 'pierce') { px(g, '#fff', 8, 3, 2, 3); px(g, '#fff', 1, 10, 2, 2); px(g, '#fff', 15, 10, 2, 2); }
    if (k === 'jump') { px(g, '#fff', 5, 10, 2, 3); px(g, '#fff', 10, 10, 2, 3); px(g, INK, 6, 11, 1, 2); px(g, INK, 10, 11, 1, 2); px(g, '#1f8a50', 3, 15, 4, 2); px(g, '#1f8a50', 11, 15, 4, 2); }
    if (k === 'sticky') { px(g, '#ecffa0', 6, 13, 2, 4); px(g, '#ecffa0', 10, 12, 2, 3); px(g, '#5f8f14', 7, 10, 5, 1); }
    if (k === 'cluster') { px(g, INK, 5, 10, 3, 3); px(g, INK, 10, 10, 3, 3); px(g, INK, 8, 13, 3, 3); }
    if (k === 'boomer') { px(g, '#ffd02e', 5, 9, 7, 2); px(g, '#ffd02e', 10, 11, 2, 4); }
    if (k === 'foam') { px(g, '#7fdcff', 6, 11, 2, 2); px(g, '#7fdcff', 10, 9, 3, 3); px(g, '#fff', 10, 9, 1, 1); px(g, '#7fdcff', 9, 14, 1, 1); }
    if (k === 'lure') { px(g, '#e0184e', 6, 10, 2, 2); px(g, '#e0184e', 9, 10, 2, 2); px(g, '#e0184e', 6, 12, 5, 1); px(g, '#e0184e', 7, 13, 3, 1); }
    if (k === 'smoke') { px(g, '#fff', 5, 11, 8, 2); px(g, '#fff', 7, 9, 3, 2); }
    if (k === 'pull') { px(g, '#ff3d5e', 5, 9, 2, 5); px(g, '#ff3d5e', 10, 9, 2, 5); px(g, '#ff3d5e', 6, 13, 5, 2); px(g, '#fff', 5, 9, 2, 2); px(g, '#fff', 10, 9, 2, 2); }
    if (k === 'chick') { px(g, INK, 6, 9, 1, 2); px(g, INK, 11, 9, 1, 2); px(g, '#ff8a2b', 7, 11, 4, 2); px(g, '#ff3d5e', 7, 4, 2, 2); }
    if (k === 'mega') { px(g, '#fff', 8, 9, 3, 4); px(g, '#fff', 7, 10, 5, 2); }
    px(g, '#d9def7', 8, 3 - b, 3, 2); px(g, '#c98a4a', 11, 2 - b + 1, 2, 1);
    outline(g, 18, 18);
    px(g, f ? '#fff' : '#ffd02e', 13, 1, 2, 2); px(g, f ? '#ffd02e' : '#ff5a4e', 12 + f * 3, 0 + f * 3, 1, 1);
  });
}
const CARTA = () => memo('cart', 18, 18, g => { px(g, '#ff4d6d', 1, 3, 3, 2); px(g, '#dce8fb', 3, 5, 13, 7); for (let i = 0; i < 4; i++) px(g, '#7d96cc', 5 + i * 3, 6, 1, 6); px(g, '#7d96cc', 3, 8, 13, 1); px(g, '#ffb01f', 4, 2, 4, 4); px(g, '#40cf5e', 8, 1, 3, 5); px(g, '#b45cff', 11, 3, 4, 3); px(g, '#fff', 4, 2); px(g, '#fff', 8, 1); px(g, '#ff4d6d', 3, 12, 13, 1); px(g, '#3a3f6b', 4, 14, 3, 2); px(g, '#3a3f6b', 12, 14, 3, 2); outline(g, 18, 18); });
// garden cells: carrot in the soil, hole, plate, spikes, target
const BED = (k, f = 0) => memo('bed' + k + f, 16, 16, g => {
  if (k === CAR) { px(g, '#8a5a30', 2, 11, 12, 4); px(g, '#6b4122', 3, 14, 10, 1); px(g, '#ff8a2b', 4, 6, 8, 6); px(g, '#ff8a2b', 5, 12, 6, 1); px(g, '#ffc488', 4, 6, 2, 4); px(g, '#d9601a', 10, 7, 2, 5); px(g, '#d9601a', 7, 9, 3, 1); px(g, '#ff8a2b', 6, 13, 4, 1); const s = f ? 1 : 0; px(g, '#2f9e45', 4 + s, 1, 2, 4); px(g, '#7be06b', 7 + s, 0, 2, 6); px(g, '#40cf5e', 10 + s, 1, 2, 4); px(g, '#40cf5e', 5, 4, 6, 2); px(g, '#c8f59a', 7 + s, 1, 1, 2); }
  if (k === HOLE) { px(g, '#b98850', 2, 4, 12, 10); px(g, '#b98850', 3, 3, 10, 12); px(g, '#5a3820', 3, 5, 10, 8); px(g, '#5a3820', 4, 4, 8, 10); px(g, '#2e1b17', 4, 6, 8, 6); px(g, '#f7dfae', 4, 14, 8, 1); }
  if (k === PLATE || k === SPIKE) { px(g, INK, 0, 0, 16, 16); px(g, '#a9bdd2', 1, 1, 14, 14); px(g, '#e3eef8', 1, 1, 14, 1); px(g, '#e3eef8', 1, 1, 1, 14); px(g, '#71869f', 1, 14, 14, 1); for (const [x, y] of [[3, 4], [10, 4], [6, 7], [3, 11], [10, 11]]) { px(g, '#33425f', x, y, 3, 2); if (k === SPIKE) { px(g, INK, x, y - 4, 3, 6); px(g, '#ffffff', x + 1, y - 4, 1, 5); px(g, '#ff4d6d', x + 1, y - 4, 1, 1); } } }
  if (k === GOAL0 || k === GOAL1) { const c = k === GOAL1 ? (f ? ['#ffd02e', '#ff2d55'] : ['#ffffff', '#ff2d55']) : ['#e8dcc8', '#b7988a']; const d = (r, q) => { px(g, q, 8 - r, 8 - r + 2, r * 2, r * 2 - 4); px(g, q, 8 - r + 2, 8 - r, r * 2 - 4, r * 2); px(g, q, 9 - r, 9 - r, r * 2 - 2, r * 2 - 2); }; d(8, INK); d(7, c[0]); d(5, c[1]); d(3, c[0]); px(g, c[1], 7, 7, 2, 2); }
});
const TRAPA = () => memo('trap', 16, 16, g => { px(g, '#e0a35c', 2, 4, 12, 9); px(g, '#ffd9a0', 2, 4, 12, 1); px(g, '#c3cde6', 3, 5, 10, 1); px(g, '#c3cde6', 3, 5, 1, 5); px(g, '#c3cde6', 12, 5, 1, 5); px(g, '#ffd02e', 6, 8, 4, 3); px(g, '#fff6a3', 6, 8, 2, 1); outline(g, 16, 16); });
function snakeArt(k, d, f) {
  return memo('s' + k + d + f, 20, 20, g => {
    const m = '#36c275', l = '#a4f5b0', dk = '#17855a';
    if (k === 'b') { const c = f & 1; px(g, c ? '#ffd02e' : m, 3, 3, 14, 14); px(g, c ? '#fff6a3' : l, 4, 3, 11, 3); px(g, c ? '#d18c0c' : dk, 3, 14, 14, 3); px(g, c ? m : '#ffd02e', 7, 8, 6, 4); }
    if (k === 't') { px(g, m, 6, 6, 8, 8); px(g, l, 6, 6, 8, 2); }
    if (k === 'h') { px(g, m, 2, 3, 16, 14); px(g, m, 3, 2, 14, 16); px(g, l, 4, 2, 12, 3); px(g, dk, 3, 15, 14, 3); const ex = DX[d] * 2, ey = DY[d] * 2; if (d !== 0) { px(g, '#fff', 4 + ex, 6 + ey, 5, 5); px(g, '#fff', 11 + ex, 6 + ey, 5, 5); px(g, INK, 6 + ex, 7 + ey, 2, 3); px(g, INK, 12 + ex, 7 + ey, 2, 3); px(g, INK, 6 + ex, 13 + ey, 8, 1); } else { px(g, dk, 6, 5, 2, 2); px(g, dk, 12, 5, 2, 2); } if (f) { px(g, '#ff4d6d', 9 + DX[d] * 9, 9 + DY[d] * 9, 2, 2); } }
    outline(g, 20, 20);
  });
}

// ---- crisp text: rasterise once, drop every half-transparent pixel ----
const txtC = new Map();
function text(s, col = '#fff', size = 8, edge = INK) {
  s = String(s); const k = s + col + size + edge + (fontOK ? 1 : 0); let c = txtC.get(k); if (c) return c;
  const [q, m] = cv(4, 4), fnt = size + 'px "Press Start 2P", monospace'; m.font = fnt; const w = Math.ceil(m.measureText(s).width) + 4, h = size + 5;
  let g;[c, g] = cv(w, h); g.font = fnt; g.textBaseline = 'alphabetic'; g.fillStyle = col; g.fillText(s, 2, size + 2);
  const d = g.getImageData(0, 0, w, h); for (let i = 3; i < d.data.length; i += 4) d.data[i] = d.data[i] > 110 ? 255 : 0; g.putImageData(d, 0, 0);
  if (edge) { outline(g, w, h, edge); }
  if (txtC.size > 500) txtC.clear(); txtC.set(k, c); return c;
}
let fontOK = false;
if (document.fonts) document.fonts.load('8px "Press Start 2P"', 'АБВabc').then(f => { fontOK = f.length > 0; txtC.clear(); }).catch(() => { });
