// Version 3.8: five more tricks (train, living walls, portals, trampolines, lights out) and three more themes (railway station, arcade, circus)
Object.assign(THEME, {
  train: { a: '#f4e7d2', b: '#e9d8bd', l: '#fdf6e8', gr: '#cfb991', wall: '#2f9a90', wl: '#8fe0d2', wd: '#1c6a66', out: '#c9ecf8', out2: '#b1dff0' },
  walls: { a: '#dfd7ff', b: '#d0c5fc', l: '#f4f0ff', gr: '#ab9bea', wall: '#7a3cf0', wl: '#b98cff', wd: '#4a1fa8', out: '#1a1446', out2: '#211a56', ol: '#2c2370' },
  jump: { a: '#fff1d2', b: '#ffe5b6', l: '#fffaea', gr: '#efc580', wall: '#e8344f', wl: '#ff8a98', wd: '#a81c38', out: '#c4eef7', out2: '#aee3f0' }
});
const suitcase = (P, m, l, d, s) => { P(INK, [0, 4, 16, 12], [5, 0, 6, 5]); P('#8d9ab8', [6, 1, 4, 1], [6, 1, 1, 3], [9, 1, 1, 3]); P(m, [1, 5, 14, 10]); P(l, [1, 5, 14, 1], [1, 5, 1, 9]); P(d, [1, 14, 14, 1], [14, 6, 1, 9]); P('#ffe3a8', [3, 5, 2, 10], [11, 5, 2, 10]); P('#c98a10', [3, 9, 2, 2], [11, 9, 2, 2]); P(s, [6, 8, 4, 4]); P('#fff', [7, 9, 1, 1]); };
const cabinet = (P, m, l, d, s, t) => { P(INK, [1, 0, 14, 16], [0, 9, 16, 7]); P(m, [2, 1, 12, 14], [1, 10, 14, 5]); P(l, [2, 1, 12, 2], [1, 10, 1, 4]); P(d, [13, 3, 1, 12], [1, 14, 14, 1]); P('#fff', [4, 1, 8, 1]); P(INK, [3, 3, 10, 6]); P(s, [4, 4, 8, 4]); P(t, [5, 5, 2, 2], [9, 4, 1, 3]); P('#fff', [4, 4, 1, 1]); P(INK, [2, 9, 12, 1]); P('#ff4d6d', [4, 10, 1, 2]); P('#ffd02e', [8, 11, 1, 1]); P('#35d0ee', [10, 11, 1, 1]); P(INK, [6, 13, 4, 1]); };
Object.assign(BLK, {
  train: {
    h: P => { P(INK, [1, 0, 14, 14], [3, 12, 10, 4]); P('#2f9a90', [2, 1, 12, 12]); P('#8fe0d2', [2, 1, 12, 1], [2, 1, 1, 11]); P('#1c6a66', [13, 2, 1, 11], [2, 12, 12, 1]); P('#fffdf4', [4, 3, 8, 8]); P('#d9cfb8', [4, 10, 8, 1]); P(INK, [7, 4, 2, 4], [8, 7, 3, 1]); P('#ff4d3d', [7, 3, 2, 1], [7, 10, 2, 1], [4, 6, 1, 2], [11, 6, 1, 2]); },
    s: [P => suitcase(P, '#b5683a', '#e8a46c', '#7d4220', '#2f9a90'), P => suitcase(P, '#3d8bff', '#9dc8ff', '#2358b8', '#ff4d6d'),
      (P, g) => { box(g, 1, 15, '#e8b878', '#ffdda8', '#b07a3f'); P('#f6cb8f', [2, 2, 12, 4]); P('#b07a3f', [1, 6, 14, 1]); P('#ff4d3d', [7, 1, 2, 14], [1, 9, 14, 2]); P('#ff9a8a', [7, 1, 1, 14]); P('#fff', [10, 11, 4, 3]); P(INK, [11, 12, 2, 1]); },
      P => { P(INK, [2, 0, 12, 16], [1, 2, 14, 12]); P('#8d9ab8', [2, 2, 12, 11], [3, 1, 10, 14]); P('#d5deee', [3, 1, 8, 1], [3, 2, 2, 12]); P('#5f6d92', [12, 2, 2, 11], [2, 5, 12, 1], [2, 11, 12, 1]); P('#fff', [5, 7, 6, 3]); P('#2f9a90', [6, 8, 4, 1]); }]
  },
  walls: {
    h: P => { P(INK, [1, 0, 14, 16]); P('#2c2370', [2, 1, 12, 14]); P('#5a3fd0', [2, 1, 12, 1], [2, 1, 1, 13]); P('#35d0ee', [4, 3, 8, 1], [4, 3, 1, 8], [11, 3, 1, 8], [4, 10, 8, 1]); P('#c9fbff', [4, 3, 3, 1]); P('#ff5fb0', [6, 5, 4, 4]); P('#ffd0e8', [6, 5, 2, 1]); P('#ffd02e', [7, 6, 2, 2]); },
    s: [P => cabinet(P, '#ff4d6d', '#ffb3c0', '#b81b3c', '#1d2b7a', '#ffe23d'), P => cabinet(P, '#2fabec', '#a9e8ff', '#1a62a8', '#123a2a', '#8dff6a'),
      P => { P(INK, [2, 0, 12, 16], [1, 8, 14, 8]); P('#e6fbff', [3, 1, 10, 8]); for (const [x, y, c] of [[3, 5, '#ff4d6d'], [6, 6, '#ffd02e'], [9, 5, '#40cf5e'], [5, 3, '#35d0ee'], [8, 2, '#b45cff'], [11, 6, '#ff8a2b']]) P(c, [x, y, 2, 2]); P('#fff', [4, 1, 3, 1], [3, 2, 1, 3]); P('#ff8a2b', [2, 9, 12, 6]); P('#ffc488', [2, 9, 12, 1]); P('#c4530f', [2, 14, 12, 1]); P(INK, [5, 11, 6, 3]); P('#ffd02e', [7, 11, 2, 2]); },
      P => { P(INK, [0, 5, 16, 11], [6, 0, 5, 7]); P('#ffc52e', [1, 6, 14, 9]); P('#fff09a', [1, 6, 14, 1], [1, 6, 1, 9]); P('#c98a10', [1, 14, 14, 1], [14, 7, 1, 8]); P('#ff4d6d', [7, 1, 3, 3]); P('#ffb3c0', [7, 1, 1, 1]); P('#8d9ab8', [8, 4, 1, 4]); P(INK, [3, 9, 3, 1], [4, 8, 1, 3], [6, 8, 4, 1]); P('#35d0ee', [10, 10, 2, 2]); P('#40cf5e', [12, 8, 2, 2]); }]
  },
  jump: {
    h: P => { P(INK, [3, 0, 10, 4], [1, 3, 14, 13]); P('#ffd02e', [4, 1, 8, 2]); P('#fff6a3', [4, 1, 5, 1]); for (let i = 0; i < 6; i++) P(i & 1 ? '#fff6ea' : '#e8344f', [2 + i * 2, 4, 2, 11]); P('#ffd02e', [2, 4, 12, 1]); P('#a81c38', [2, 14, 12, 1]); P('#ffe23d', [6, 7, 4, 4], [5, 8, 6, 2]); P('#d9920e', [7, 11, 2, 1]); P('#fff', [6, 7, 1, 1]); },
    s: [P => { P(INK, [0, 2, 16, 13], [2, 1, 12, 15]); P('#3d8bff', [1, 5, 14, 8], [3, 6, 10, 9]); P('#fff6ea', [2, 2, 12, 3]); P('#ffffff', [3, 2, 8, 1]); P('#ffd02e', [1, 5, 14, 1], [1, 12, 14, 1]); P('#ffd02e', [3, 6, 1, 2], [4, 8, 1, 2], [5, 10, 1, 2], [6, 8, 1, 2], [7, 6, 1, 2], [8, 8, 1, 2], [9, 10, 1, 2], [10, 8, 1, 2], [11, 6, 1, 2]); P('#2358b8', [13, 6, 2, 6]); },
      P => { P(INK, [1, 0, 14, 6], [2, 5, 12, 11]); for (const [x, y] of [[2, 2], [5, 1], [8, 1], [11, 2], [4, 3], [9, 3]]) P('#fff3c8', [x, y, 3, 3]), P('#ffffff', [x, y, 2, 1]), P('#e9c46a', [x + 2, y + 2, 1, 1]); for (let i = 0; i < 5; i++) P(i & 1 ? '#fff6ea' : '#ff4d6d', [3 + i * 2, 6, 2, 9]); P('#a81c38', [3, 14, 10, 1]); P('#fff', [6, 9, 4, 3]); P('#ff4d6d', [7, 10, 2, 1]); },
      P => { P(INK, [0, 9, 16, 7], [2, 2, 12, 9]); P('#40cf5e', [1, 10, 14, 5]); P('#b6f5a8', [1, 10, 14, 1]); P('#1f8a50', [1, 14, 14, 1]); P('#ffe23d', [3, 11, 2, 3], [7, 11, 2, 3], [11, 11, 2, 3]); P('#ff8a2b', [3, 3, 10, 6]); P('#ffc488', [3, 3, 10, 1], [3, 3, 1, 5]); P('#c4530f', [12, 4, 1, 5]); P('#fff6ea', [6, 4, 4, 4]); P('#e8344f', [7, 5, 2, 2]); },
      P => { P(INK, [3, 0, 10, 16], [1, 2, 14, 12], [0, 4, 16, 8]); const c = ['#ff4d6d', '#ffd02e', '#3d8bff', '#fff6ea']; for (let y = 1; y < 15; y++) { const w = [4, 5, 6, 6, 7, 7, 7, 7, 7, 7, 6, 6, 5, 4][y - 1]; for (let x = 8 - w; x < 8 + w; x++) P(c[((x + (y > 7 ? 15 - y : y)) / 4 | 0) & 3], [x, y, 1, 1]); } P('#fff', [4, 3, 3, 1], [3, 4, 1, 3]); }]
  }
});
Object.assign(FLOORV, {
  train: [{ m: 'plate', c: ['#dbe0ea', '#ced5e2', '#f0f3f9', '#aab4c8'], k: '#b9c3d6', d: [['hazard', 11, '#ffcf3a', '#7a809a'], ['screw', 4, '#9aa6be', '#f6f8ff']] }, { m: 'plank', c: ['#efd6b0', '#e6c99f', '#fbeace', '#c8a474'], d: [['screw', 5, '#a98557', '#fff4dc'], ['tag', 13, '#2f9a90', '#1c6a66']] }, { m: 'dia', c: ['#e2f4f0', '#d2ebe5', '#f6fffc', '#a3d0c6'], k: '#ffb27a', d: [['arrow', 10, '#7cc4b8']] }],
  walls: [{ m: 'check', c: ['#d3f0fb', '#c2e6f7', '#effbff', '#94c8e0'], d: [['tet', 7, '#a5d6ec', '#effbff'], ['lamp', 12, '#ff7fc0', '#ffe0f0']] }, { m: 'big', c: ['#ffe0ef', '#fdd0e5', '#fff5fa', '#eba9c8'], d: [['lamp', 9, '#8f6bff', '#e6dcff'], ['shine', 5, '#ffffff']] }, { m: 'dia', c: ['#e6e8fb', '#d8dbf6', '#f8f9ff', '#b3b8e4'], k: '#7fe0e8', d: [['shine', 6, '#ffffff']] }],
  jump: [{ m: 'stripe', c: ['#fff6ea', '#ffdcd8', '#ffffff', '#f2b8b0'], d: [['sprinkle', 7, '#ffb01f', '#4cc8e8']] }, { m: 'soft', c: ['#f6e0b4', '#efd5a2', '#fff0d0', '#d6b679'], d: [['speck', 1, '#d8b87a', '#fff6de'], ['sprinkle', 6, '#ff5a7a', '#3d8bff']] }, { m: 'dia', c: ['#dcecff', '#cbe0fc', '#f5faff', '#a4c3ea'], k: '#ffd25a', d: [['shine', 5, '#ffffff']] }]
});
Object.assign(SKIN, {
  train: { sn: ['#2f9a90', '#a5eee0', '#1c6a66', '#ffd02e', '#fff6a3', '#d18c0c'], sm: 'bolt', dr: 'weight', gl: ['#cfe6e6', '#dcf0ee', '#f6fffe', '#8fbcba', '#1c5a5a'], st: ['#4a90c8', '#a5d8f5', '#2f689a', '#ffffff'], bl: ['#4a5488', '#8492cc', '#2f3766', '#ffd02e'], rl: ['#2f9a90', '#ffd02e', '#ff4d3d'], ct: ['#ff4d3d', '#2f9a90', '#1c6a66', '#3a3f6b', '#b5683a', '#3d8bff', '#ffd02e'], gh: ['#e4f6f2', '#a5cfc8', '#ff8a2b'], bd: ['#d8c4a0', '#efe0c0', '#b89e72', '#8d9ab8', '#d5deee', '#5f6d92'], cr: ['#ff8a2b', '#ffd0a0', '#c4530f', '#40cf5e', '#abf5a8'], tm: 'tag' },
  walls: { sn: ['#35d0ee', '#c9fbff', '#1688b0', '#ff5fb0', '#ffd0e8', '#b82c78'], sm: 'cube', dr: 'weight', gl: ['#cfc4ff', '#ddd5ff', '#f8f5ff', '#9a88e8', '#3a2490'], hole: ['#140c3c', '#21165c', '#0b0626', '#ff5fb0'], st: ['#7a3cf0', '#c8a5ff', '#4a1fa8', '#35d0ee'], bl: ['#2c2370', '#6a52d8', '#1a1446', '#ff5fb0'], rl: ['#ff5fb0', '#35d0ee', '#ffd02e'], ct: ['#ff5fb0', '#5a3fd0', '#2c2370', '#1a1446', '#35d0ee', '#ffd02e', '#8dff6a'], gh: ['#d8c8ff', '#9a80e8', '#35d0ee'], bd: ['#a898e8', '#cfc4ff', '#7a68c8', '#ff5fb0', '#ffd0e8', '#b82c78'], cr: ['#ffd02e', '#fff6a3', '#d18c0c', '#35d0ee', '#c9fbff'], tm: 'win' },
  jump: { sn: ['#ff4d6d', '#ffb9c6', '#b81b3c', '#fff6ea', '#ffffff', '#e6d3b8'], sm: 'sugar', dr: 'melon', gl: ['#ffe0a8', '#ffeac2', '#fffae8', '#e8b050', '#a8481a'], st: ['#3d8bff', '#a9d0ff', '#2358b8', '#ffffff'], bl: ['#c42c4c', '#ff8a98', '#8a1830', '#ffe23d'], rl: ['#ff4d6d', '#ffd02e', '#3d8bff'], ct: ['#ffd02e', '#ff4d6d', '#b81b3c', '#3a3f6b', '#fff3c8', '#3d8bff', '#40cf5e'], gh: ['#fff6ea', '#e6c9b0', '#ff4d6d'], bd: ['#e8cc94', '#fbe8c0', '#c8a460', '#ff4d6d', '#ffb9c6', '#b81b3c'], cr: ['#ff8a2b', '#ffd98a', '#c4530f', '#40cf5e', '#abf5a8'], tm: 'zig' }
});
Object.assign(TUNEOF, { train: 'groove', walls: 'tetris', jump: 'candy', ports: 'orbit', dark: 'spook' });

// ---------- rules ----------
const TRAINL = 8, TRAINV = 9; // cells from nose to tail, cells a second
Object.assign(Game.prototype, {
  gate(x, y) { if (this.ar !== 'walls' || y % 2 || !(x % 2) || !this.inside(x, y) || starts('std').slice(0, 4).some(([a, b]) => abs(a - x) + abs(b - y) < 2)) return -1; return ((x - 1) / 2 + y / 2) % 3; }, // three groups of walls, one is up at a time
  rails() { return this.ar === 'train' ? [CY - 3, CY + 3] : []; },
  portEnds() { return this.po.filter(p => p[3] === -1 && p[2] > 4); },
  venueInit() {
    const ar = this.ar;
    if (ar === 'train') for (const y of this.rails()) for (let x = 1; x <= MX; x++) this.set(x, y, F);
    if (ar === 'walls') for (let y = 1; y <= MY; y++) for (let x = 1; x <= MX; x++) if (this.gate(x, y) >= 0) this.set(x, y, F);
    if (ar === 'ports') this.shufflePorts(1); if (ar === 'jump') this.refillJumps(1);
  },
  venueSpot(gap, near) { // an odd cell away from the corners and from others of its kind
    for (let q = 0; q < 80; q++) { const x = 1 + rnd((MX + 1) / 2) * 2, y = 1 + rnd((MY + 1) / 2) * 2, c = this.at(x, y); if (c !== F && c !== S || starts(this.gm).slice(0, 4).some(([a, b]) => abs(a - x) + abs(b - y) < 3) || near.some(n => abs(n[0] - x) + abs(n[1] - y) < gap) || this.bombAt(x, y) || this.cartAt(x, y) || this.gdAt(x, y) || this.po.some(p => p[0] === x && p[1] === y) || x === CX && y === CY) continue; return [x, y]; }
  },
  shufflePorts(first) {
    const ends = this.portEnds().map(p => [p[0], p[1]]), want = Math.min(5, rd(3 + AK)) * 2; while (ends.length < want) { const c = this.venueSpot(3, ends); if (!c) break; this.set(c[0], c[1], F); ends.push(c); } if (ends.length % 2) ends.pop();
    this.po = this.po.filter(p => !(p[3] === -1 && p[2] > 4)); for (let i = ends.length - 1; i > 0; i--) { const j = rnd(i + 1); [ends[i], ends[j]] = [ends[j], ends[i]]; } ends.forEach((c, i) => { this.po.push([c[0], c[1], 5 + (i >> 1), -1]); if (!first) this.emit('warp', c[0], c[1]); });
  },
  refillJumps(first) { const l = this.gd.filter(g => g.k === 'spring').map(g => [g.x, g.y]), want = rd(9 * AK); for (let i = first ? want : 2; i > 0 && l.length < want; i--) { const c = this.venueSpot(2, l); if (!c) return; this.set(c[0], c[1], F); this.addToy(c[0], c[1], 'spring'); l.push(c); if (!first) this.emit('land', c[0], c[1], 's'); } },
  venueStep(dt) {
    const ar = this.ar, tick = (k, a, b) => (this[k] = (this[k] === undefined ? a : this[k]) - dt) < 0 && (this[k] = b, true); if (this.over) return;
    if (ar === 'train') this.trainStep(dt);
    else if (ar === 'walls') this.wallsStep(dt);
    else if (ar === 'ports') { if (!this.demo && tick('pmT', 14, 16)) { this.shufflePorts(); this.emit('banner', 0, 0, 'ПОРТАЛЫ ПЕРЕМЕШАЛИСЬ!'); } }
    else if (ar === 'jump') { if (tick('jmT', 8, 7)) this.refillJumps(); }
    else if (ar === 'dark' && !this.demo && !this.evk && tick('dkT', 5, 9)) { this.evk = 'dark'; this.evp = 0; this.evt = 1.8; this.emit('banner', 0, 0, 'СВЕТ ГАСНЕТ!'); this.emit('alarm'); for (let i = 0; i < 2 * AK; i++) { const c = this.safeCell(); if (c) this.dropItem(c[0], c[1]); } }
  },
  trainSpan() { const T = this.tn; return T.d > 0 ? [T.x - TRAINL, T.x] : [T.x, T.x + TRAINL]; },
  trainStep(dt) {
    let T = this.tn;
    if (!T) {
      if ((this.tnT = (this.tnT === undefined ? 3 : this.tnT) - dt) > 0) return; this.tnT = 8 / Math.sqrt(AK); const l = this.rails().filter(y => { for (let x = 1; x <= MX; x++) if ([H, D, X].includes(this.at(x, y))) return false; return true; }); if (!l.length) return;
      const y = pick(l), d = rnd(2) ? 1 : -1; this.tn = { y, d, w: 2, x: d > 0 ? -.5 : GW - .5 }; this.emit('warn', CX, y); if (!this.tnS) { this.tnS = 1; this.emit('banner', 0, 0, 'ПОЕЗД! ПРОЧЬ С РЕЛЬСОВ!'); } return;
    }
    if (T.w > 0) { if ((T.w -= dt) <= 0) this.emit('alarm'); return; }
    T.x += T.d * TRAINV * dt; const [a, b] = this.trainSpan(), on = o => abs(o.y - T.y) < .6 && o.x > a - .5 && o.x < b + .5;
    for (let x = Math.max(1, Math.ceil(a)); x <= Math.min(MX, b); x++) { const c = this.at(x, T.y); if (c === H || c === D || c === X) { this.tn = null; return; } if (c) { this.v0 = this.v[I(x, T.y)]; this.emit('brk', x, T.y, c, this.v0); this.set(x, T.y, F); } }
    for (const q of this.b) if (!q.fl && on(q)) q.t = Math.min(q.t, .02);
    for (const q of this.ct) if (on(q)) { q.gone = 1; this.emit('brk', rd(q.x), T.y, S, 0); } if (this.ct.some(q => q.gone)) this.ct = this.ct.filter(q => !q.gone);
    for (const q of this.a) if (q.hp > 0 && q.el < 2 && on(q)) { this.hurt(q, 'train', -1); if (q.hp > 0) { const x = Math.max(1, Math.min(MX, rd(q.x))), s = q.y < T.y ? [-1, 1] : [1, -1], c = s.flatMap(i => [0, 1, -1].map(j => [x + j, T.y + i])).find(c => this.inside(c[0], c[1]) && this.free(c[0], c[1])); if (c) this.warp(q, c[0], c[1]); } }
    if (T.d > 0 ? a > GW : b < -1) this.tn = null;
  },
  wallsStep(dt) {
    const W = this.wl = this.wl || { k: -1, n: rnd(3), t: 3 }, each = f => { for (let y = 2; y < MY; y += 2) for (let x = 1; x <= MX; x += 2) { const s = this.gate(x, y); if (s >= 0) f(x, y, s); } };
    if ((W.t -= dt) < 0) { let q = 0; each((x, y, s) => { if (s === W.k && this.at(x, y) === H) { this.set(x, y, F); } }); W.k = W.n; W.n = (W.n + 1 + rnd(2)) % 3; W.t = 9; each((x, y, s) => { if (s === W.k && q++ < 4) this.emit('land', x, y, 's'); }); }
    each((x, y, s) => { if (s === W.k && this.at(x, y) === F && !this.bombAt(x, y) && !this.cartAt(x, y) && !this.a.some(a => a.hp > 0 && abs(a.x - x) < .95 && abs(a.y - y) < .95) && !this.it.some(i => i.x === x && i.y === y)) { this.gd = this.gd.filter(g => g.x !== x || g.y !== y); this.tr = this.tr.filter(g => g.x !== x || g.y !== y); this.po = this.po.filter(p => p[0] !== x || p[1] !== y); this.set(x, y, H, 7); } }); // whoever stands on the plate holds the wall down
  },
  venuePack() { return this.tn ? [rd(this.tn.w * 100), this.tn.y, this.tn.d, rd(this.tn.x * 100)] : this.wl ? [this.wl.n, rd(this.wl.t * 100)] : 0; },
  venueUnpack(q) { this.tn = null; this.wl = null; if (!q) return; if (q.length > 2) this.tn = { w: q[0] / 100, y: q[1], d: q[2], x: q[3] / 100 }; else this.wl = { k: -1, n: q[0], t: q[1] / 100 }; }
});
{ const P0 = Game.prototype, was = { arenaInit: P0.arenaInit, arenaMore: P0.arenaMore, pack: P0.pack, unpack: P0.unpack, drift: P0.drift };
  Object.assign(P0, {
    arenaInit() { was.arenaInit.call(this); this.venueInit(); }, arenaMore(dt) { was.arenaMore.call(this, dt); this.venueStep(dt); },
    pack() { const o = was.pack.call(this), v = this.venuePack(); if (v) o.vn = v; return o; },
    unpack(o, s) { const t = this.tn; was.unpack.call(this, o, s); this.venueUnpack(o.vn); const n = this.tn; if (t && n && t.y === n.y && t.d === n.d && abs(t.x - n.x) < 1.5) n.x = t.x + (n.x - t.x) * .25; }, // the train glides between two snapshots
    drift(dt) { was.drift.call(this, dt); if (this.tn) { if (this.tn.w > 0) this.tn.w -= dt; else this.tn.x += this.tn.d * TRAINV * dt; } if (this.wl) this.wl.t -= dt; }
  }); }

// ---------- pictures ----------
const GATEA = (up, th = TH) => memo('gate' + up + th, 16, up ? 20 : 16, g => {
  const P = PP(g), q = THEME[th] || THEME.market; if (!up) { P(q.gr, [1, 1, 14, 14]); P(q.b, [2, 2, 12, 12]); P(q.wd, [3, 6, 10, 4]); P(INK, [4, 7, 8, 2]); P(q.wall, [2, 2, 2, 1], [12, 2, 2, 1], [2, 13, 2, 1], [12, 13, 2, 1]); return; }
  P(INK, [0, 0, 16, 16]); P(q.wall, [1, 1, 14, 13]); P(q.wl, [1, 1, 14, 2], [1, 1, 1, 12]); P(q.wd, [14, 3, 1, 11], [1, 13, 14, 1]); for (const y of [5, 9]) P('#ffffff', [7, y, 2, 1], [6, y + 1, 4, 1], [5, y + 2, 2, 1], [9, y + 2, 2, 1]); steelBase(P);
});
const TRAINA = (part, th = TH) => memo('tr' + part + th, 32, 24, g => { // part 0 the engine, 1 and 2 the cars; looks right
  const P = PP(g), [c0, body, dark, whl, a, b, c] = skin(th).ct, lite = '#ffffff';
  P(INK, [0, 18, 32, 4]); for (const x of part ? [3, 21] : [2, 11, 21]) { P(INK, [x, 16, 8, 8], [x + 1, 15, 6, 9]); P(whl, [x + 1, 17, 6, 6]); P('#cdd8ee', [x + 2, 18, 4, 4]); P(whl, [x + 3, 19, 2, 2]); }
  if (!part) { P(INK, [0, 1, 13, 18], [12, 6, 19, 13], [21, 0, 7, 7], [30, 9, 2, 8]); P(c0, [1, 2, 11, 16]); P(lite, [1, 2, 11, 1]); P('#d8f4ff', [3, 5, 7, 6]); P('#8fd0ea', [3, 9, 7, 2]); P(body, [13, 7, 17, 10]); P(lite, [13, 8, 17, 1]); P(dark, [13, 15, 17, 2], [18, 7, 1, 10], [24, 7, 1, 10]); P(dark, [22, 1, 5, 5]); P('#ffd02e', [22, 1, 5, 1], [29, 10, 2, 3]); P('#fff6a3', [30, 10, 1, 1]); return; }
  P(INK, [0, 5, 32, 14]); P(body, [1, 6, 30, 12]); P(lite, [1, 6, 30, 1]); P(dark, [1, 15, 30, 3]); P(c0, [1, 12, 30, 2]);
  if (part === 1) for (const x of [4, 13, 22]) { P(INK, [x, 7, 7, 5]); P('#d8f4ff', [x + 1, 8, 5, 3]); P('#8fd0ea', [x + 1, 10, 5, 1]); } else { P(INK, [2, 1, 28, 6]); [a, b, c, a, b].forEach((q, i) => { P(q, [3 + i * 5, 2 + (i & 1), 5, 5 - (i & 1)]); P(lite, [3 + i * 5, 2 + (i & 1), 2, 1]); }); }
});
const TUNNA = (th = TH) => memo('tunn' + th, 16, 24, g => { const P = PP(g), q = THEME[th] || THEME.market; P(INK, [0, 2, 16, 22], [2, 0, 12, 24]); P(q.wl, [2, 2, 12, 2], [1, 4, 14, 2]); P(q.wd, [1, 6, 2, 18], [13, 6, 2, 18]); P('#0d0c26', [3, 6, 10, 18], [4, 5, 8, 1]); P('#ffd02e', [7, 2, 2, 1]); });
function venueFloor(G, g, t, warn = !G.pnt, base = 1) { // warn: the red cells, on a painted floor they come later
  if (base) for (const y of G.rails()) { const Y = y * 16; for (let x = 1; x <= MX; x++) { if (G.at(x, y)) continue; const X = x * 16; for (const q of [1, 9]) { px(g, '#a9743f', X + q, Y + 1, 5, 14); px(g, '#d19a62', X + q, Y + 1, 5, 1); px(g, '#7d5028', X + q, Y + 14, 5, 1); } for (const q of [4, 10]) { px(g, '#5b6690', X, Y + q, 16, 3); px(g, '#dbe5f7', X, Y + q, 16, 1); } } }
  const T = G.tn; if (warn && T && T.w > 0) { if ((t * 8 | 0) & 1) px(g, 'rgba(255,60,60,.38)', 16, T.y * 16, MX * 16, 16); for (let i = 0; i < MX; i += 3) { const X = 16 + (T.d > 0 ? i : MX - 1 - i) * 16 + T.d * ((t * 20 | 0) % 8) + 5, Y = T.y * 16 + 4; for (let q = 0; q < 4; q++) { px(g, '#ffffff', X + T.d * q, Y + q, 3, 1); px(g, '#ffffff', X + T.d * q, Y + 7 - q, 3, 1); } } }
  if (G.ar === 'walls') for (let y = 2; y < MY; y += 2) for (let x = 1; x <= MX; x += 2) { const s = G.gate(x, y); if (s < 0 || G.at(x, y)) continue; if (base) g.drawImage(GATEA(0), x * 16, y * 16); if (warn && G.wl && G.wl.t < 1.8 && s === G.wl.n && (t * 8 | 0) & 1) px(g, 'rgba(255,60,60,.5)', x * 16 + 1, y * 16 + 1, 14, 14); }
}
function venueSort(G, L, g, t) {
  const T = G.tn; for (const y of G.rails()) L.push([y * 16 + 15, () => { g.drawImage(TUNNA(), 0, y * 16 - 8); g.drawImage(TUNNA(), (GW - 1) * 16, y * 16 - 8); }]); if (!T || T.w > 0) return;
  L.push([T.y * 16 + 13, () => { g.save(); g.beginPath(); g.rect(13, 0, GW * 16 - 26, GH * 16); g.clip(); const nose = rd((T.x + .5) * 16), bob = (t * 12 | 0) & 1, Y = T.y * 16 - 8;
    for (let i = 3; i >= 0; i--) { const X = T.d > 0 ? nose - 32 * (i + 1) : nose + 32 * i; px(g, 'rgba(38,48,130,.3)', X, T.y * 16 + 13, 32, 4); g.save(); if (T.d < 0) { g.translate(X * 2 + 32, 0); g.scale(-1, 1); } g.drawImage(TRAINA(i ? 1 + (i & 1) : 0), X, Y - (i & 1 ? bob : 1 - bob)); g.restore(); }
    for (let i = 0; i < 5; i++) { const q = (t * 2.2 + i / 5) % 1, s = 3 + (q * 7 | 0); g.globalAlpha = .85 * (1 - q); px(g, '#ffffff', nose - T.d * (8 + rd(q * 46)) - (s >> 1), Y - 3 - rd(q * 12), s, s); } g.globalAlpha = 1; g.restore(); }]);
}
LEVELS.push(
  { a: 'train', n: 'Осторожно, поезд', open: 1, g: ['kills', 6, 'Победи 6 ботов'], s: ['dmg', 1, 'Не больше 1 урона'], m: ['chain', 3, 'Цепь из 3 бомб'], b: ['hunter', 'thief', 'bomber'] },
  { a: 'walls', n: 'Игра против стен', open: 1, g: ['survive', 60, 'Продержись 60 секунд'], s: ['kills', 5, 'Победи 5 ботов'], m: ['dmg', 0, 'Без урона'], b: ['engineer', 'panic', 'hunter'] },
  { a: 'ports', n: 'Туда и обратно', open: 1, g: ['kills', 6, 'Победи 6 ботов'], s: ['portal', 1, 'Бомба через портал'], m: ['dmg', 1, 'Не больше 1 урона'], b: ['saboteur', 'bomber', 'grab'] },
  { a: 'jump', n: 'Цирк приехал', open: 1, g: ['fruit', 8, 'Собери 8 угощений'], s: ['kills', 5, 'Победи 5 ботов'], m: ['dbl', 1, 'Два бота одним взрывом'], b: ['panic', 'thief', 'fatso'] },
  { a: 'dark', n: 'Кто выключил свет', open: 1, g: ['kills', 7, 'Победи 7 ботов'], s: ['dmg', 1, 'Не больше 1 урона'], m: ['chain', 3, 'Цепь из 3 бомб'], b: ['saboteur', 'hunter', 'grab'] });
