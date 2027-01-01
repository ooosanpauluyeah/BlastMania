// Host-side simulation. A client keeps the same object and fills it from snapshots.
const rnd = n => Math.random() * n | 0, pick = a => a[rnd(a.length)];
const sgn = Math.sign, abs = Math.abs, rd = Math.round;
const B36 = '0123456789abcdefghijklmnopqrstuvwxyz';

const FALL_T = 3, TET_TOP = -4; // seconds a block hangs over the arena; row where a sliding piece starts, far above the screen
const tetStep = t => t.y < 1 ? .32 : .5;

class Game {
  constructor(o) {
    Object.assign(this, {
      ar: 'market', md: 'vs', mod: null, lv: null, t: 0, cd: 3.2, ph: 0, seq: 1, fxn: 1, g: new Uint8Array(N), v: new Uint8Array(N), own: {}, gm: 'std', chaos: 0, gd: [], sm: [], evk: '', evp: 0, evt: 0, evT: 15, evd: 1, party: 0, s2: [0, 0], bn: 0, boss: 0, bots: 0,
      a: [], b: [], f: [], it: [], tr: [], po: [], ct: [], pc: [], tet: [], sn: null, bed: new Uint8Array(N), bedT: {}, gl: new Uint8Array(N), gt: {}, gh2: [], gs: [], rows: [], fx: [], regrow: [],
      ch: {}, stat: {}, over: null, ev: 6, ev2: 3, sp: 1, limit: 120, wave: 0, spawnT: 2, sudden: 0, slow: 0, lvl: 2, grow: 0, e2: ''
    }, o);
    for (const k of ['kills', 'fruit', 'carrots', 'target', 'safe', 'snake', 'lines', 'trap', 'cart', 'chain', 'dbl', 'portal', 'block', 'dmg', 'box']) this.stat[k] = 0;
  }
  at(x, y) { return x < 0 || y < 0 || x >= GW || y >= GH ? H : this.g[I(x, y)]; }
  inside(x, y) { return x > 0 && y > 0 && x < GW - 1 && y < GH - 1; }
  set(x, y, k, v = 0) { this.g[I(x, y)] = k; this.v[I(x, y)] = v; if (k && this.gd.length) this.gd = this.gd.filter(g => g.x !== x || g.y !== y); }
  emit(k, x = 0, y = 0, s = '', c = '') { this.fx.push({ i: this.fxn++, k, x: rd(x * 10) / 10, y: rd(y * 10) / 10, s, c, t: this.t }); if (this.fx.length > 60) this.fx.shift(); }
  bombAt(x, y) { return this.b.find(b => !b.fl && !b.st && rd(b.x) === x && rd(b.y) === y); }
  cartAt(x, y) { return this.ct.find(b => rd(b.x) === x && rd(b.y) === y); }
  snakeAt(x, y) { return this.sn && this.sn.s.some(s => s[0] === x && s[1] === y); }
  actAt(x, y, not) { return this.a.find(a => a.hp > 0 && a !== not && rd(a.x) === x && rd(a.y) === y); }
  belt(x, y) { // where the floor carries things: 0 up, 1 right, 2 down, 3 left
    const ar = this.ar; if (ar !== 'mech' && ar !== 'pool' && ar !== 'choc' || this.at(x, y)) return -1; const R = MX - 2, B = MY - 2;
    if (ar === 'pool') return y > 1 && y < MY ? x === 3 ? 2 : x === R ? 0 : -1 : -1;
    if (ar === 'choc') return y === 3 && x > 2 && x < R ? 1 : x === R && y > 2 && y < B ? 2 : y === B && x > 3 && x <= R ? 3 : x === 3 && y > 3 && y <= B ? 0 : -1; return y === 3 && x > 1 && x < MX ? 1 : y === MY - 2 && x > 1 && x < MX ? 3 : -1; }
  free(x, y) { return !this.at(x, y) && !this.bombAt(x, y) && !this.cartAt(x, y) && !this.snakeAt(x, y) && !this.solidAt(x, y) && this.gl[I(x, y)] !== 3; }
  blocked(a, x, y) {
    const c = this.at(x, y); if (!this.inside(x, y) || a.bot && this.gl[I(x, y)] === 3) return true;
    if (c && !(a.gh > 0 && (c === S || c === B || c === T) && this.inside(x, y))) return true;
    return !!(this.bombAt(x, y) || this.cartAt(x, y) || this.snakeAt(x, y) || this.solidAt(x, y));
  }

  // ---------- setup ----------
  build() {
    const { ar, md } = this, gm = this.gm, dens = { race: .97, chain: .8, boss: .3, last: .42, paint: .42, hot: .16 }[gm] || { fall: .34, shift: .3, snake: .2, carrot: .8, glass: .24, village: .34, meadow: .3, pool: .3, jump: .4, walls: .62 }[ar] || .8;
    const near = (x, y) => starts(gm).slice(0, Math.max(4, (this.np || 0) + (md === 'vs' ? this.bots : 0))).some(([a, b]) => abs(a - x) + abs(b - y) < 3), tnt = gm === 'chain' ? .42 : gm === 'race' ? .05 : [0, .03, .06, .08][this.lvl];
    for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) {
      let k = F;
      if (!this.inside(x, y)) k = H;
      else if (ar === 'field') k = F;
      else if (ar === 'shift') k = !near(x, y) && y > 2 && Math.random() < dens ? T : F;
      else if (ar === 'carrot') { const c = GARDEN[y][x]; k = c === 'F' ? H : c === '.' && !near(x, y) && Math.random() < dens ? S : F; this.bed[I(x, y)] = { c: CAR, p: PLATE, o: GOAL0 }[c] || 0; }
      else if (this.steel(x, y)) k = H;
      else if (!near(x, y) && Math.random() < dens) k = S;
      this.set(x, y, k, k === S && ar !== 'carrot' && Math.random() < tnt ? 7 : rnd(7));
    }
    if (ar === 'field') for (const y of [CY - 1, CY, CY + 1]) { this.g[I(0, y)] = F; this.g[I(GW - 1, y)] = F; }
    if (ar === 'xmas') { this.set(CX, CY, H, 6); for (const x of [CX - 1, CX + 1]) this.set(x, CY, F); for (let i = 0, q = 0; i < 9 * AK && q < 900; q++) { const x = 1 + rnd(MX), y = 1 + rnd(MY); if (this.at(x, y) !== H && !near(x, y) && !this.gdAt(x, y)) { this.set(x, y, F); this.addToy(x, y, 'ice'); i++; } } }
    this.arenaInit();
    if (ar === 'mech') {
      this.po = [[3, 5, 0, -1], [MX - 2, MY - 4, 0, -1]];
      for (let x = 2; x < MX; x++) { this.set(x, 3, F); this.set(x, MY - 2, F); }
      this.set(3, 5, F); this.set(MX - 2, MY - 4, F);
    }
    if (gm !== 'race' && (ar === 'market' || ar === 'mech')) for (const [x, y] of this.carts0(ar)) { this.set(x, y, F); this.ct.push({ id: this.seq++, x, y, vx: 0, vy: 0, o: -1 }); }
    if (ar === 'snake') { this.sn = { s: [], p: 0, d: 1, m: .3, hp: 6, grow: 0, belly: 0 }; for (let i = 0; i < 4; i++) { this.sn.s.push([9 - i, 5]); this.set(9 - i, 5, F); } }
    if (md === 'run' && this.lv.g[0] === 'safe') { for (const [x, y] of [[0, 0], [0, -1], [0, 1], [-1, 1], [1, 1], [-1, -1], [1, -1]].map(q => [q[0] + CX, q[1] + CY])) if (this.at(x, y) !== H || (x === CX && y === CY)) { this.set(x, y, S, 1); this.bed[I(x, y)] = 0; } this.ct = this.ct.filter(c => abs(c.x - CX) > 1 || abs(c.y - CY) > 1); this.set(CX, CY, X, 3); }
    if (this.mod === 'fuse') this.fuse = 1.5; else this.fuse = 2.3; if (gm === 'race') this.set(CX, CY, F); if (gm !== 'soccer' && gm !== 'race' && md) this.presets(); this.sp = md === 'run' || md === 'vs' && !this.demo ? PACE[this.lvl] : 1;
  }
  carts0(ar) { // the small arena keeps its hand-made places, the bigger ones get more at random
    const l = ar === 'market' ? [[5, 3], [9, 9], [7, 7], [3, 9], [11, 3]] : [[7, 5], [7, 7]]; if (SZ === 's') return l;
    const out = []; for (let q = 0; q < 300 && out.length < l.length * AK; q++) { const x = 3 + rnd(MX - 4), y = 3 + rnd(MY - 4); if (this.at(x, y) !== H && this.belt(x, y) < 0 && !out.some(c => c[0] === x && c[1] === y) && !this.po.some(p => p[0] === x && p[1] === y) && !starts(this.gm).some(c => abs(c[0] - x) + abs(c[1] - y) < 3)) out.push([x, y]); } return out;
  }
  addHuman(o) {
    const n = this.a.filter(a => !a.bot).length; let [x, y] = starts(this.gm)[n % MAXP]; if (!this.free(x, y)) [x, y] = this.safeCell() || [x, y];
    const a = this.mk({ x, y, slot: o.slot, skin: o.skin, name: o.name, bt: o.bt || 'classic', tool: o.tool || 'trap', up: o.up || [], hp: this.md === 'run' ? 3 : 2, mb: 2, r: 2, sp: 4.3, br: 3, tn: 2, tm: this.md === 'run' ? 1 : n + 1 });
    if (a.up.includes('trapper')) a.tn += 3;
    if (a.up.includes('magnet')) a.mg = 1e4;
    a.sc = o.sc || 0;
    return a;
  }
  mk(o) {
    const a = Object.assign({ id: this.seq++, x: 1, y: 1, dir: 2, mv: 0, hp: 1, mhp: 3, mb: 1, r: 2, sp: 3, br: 0, tn: 0, tm: 15, sc: 0, inv: 0, sh: 0, gh: 0, mg: 0, cu: 0, fz: 0, tp: 0, st: 0, stt: 0, bot: '', skin: 0, name: '', bt: 'classic', tool: 'trap', up: [], in: { d: -1, b: 0, u: 0, q: 0, em: 0, ek: 0 }, le: 0, gw: 0, gc: 0, lb: 0, lu: 0, lq: 0, el: 0, slot: -1, cool: 0, fr: 0, wt: 0 }, o);
    a.rx = a.x; a.ry = a.y; this.a.push(a); return a;
  }
  addBot(type, el) {
    const cells = [];
    for (let y = 1; y < GH - 1; y++) for (let x = 1; x < GW - 1; x++)
      if (this.free(x, y) && !this.actAt(x, y) && !this.pc.some(p => p.c.some(c => c[0] === x && c[1] === y)) && !this.a.some(h => !h.bot && h.hp > 0 && abs(h.x - x) + abs(h.y - y) < (this.sudden || this.ar === 'fall' ? 3 : 6))) cells.push([x, y]);
    const cor = digs(this.ar) && !el && (this.md === 'vs' || rnd(2)) ? this.corners() : []; if (!cells.length && !cor.length) return;
    const [x, y] = pick(cor.length ? cor : cells), b = BOTS[type];
    const a = this.mk({ x, y, bot: type, name: b.n, sp: b.sp * (el ? 1.15 : this.demo ? 1 : [.84, .92, 1, 1.04][this.lvl]), r: el ? 4 : 2 + rnd(2), mb: el ? 3 : 1, hp: el ? 3 : 1, el: el ? 1 : 0, br: type === 'engineer' ? 99 : 0, tn: 99, inv: 1.2, bt: el ? pick(BTYPES) : 'classic', cool: 1.5 });
    if (!el && !this.demo && Math.random() < (this.lvl < 2 ? 0 : this.md === 'run' ? .14 : this.gm === 'std' || this.gm === 'last' ? .2 : 0)) a.mt = 1 + rnd(5);
    this.emit('spawn', x, y);
    return a;
  }
  dropItem(x, y, k) {
    const bd = this.bed[I(x, y)]; if (this.at(x, y) || (bd && bd !== HOLE) || this.it.some(i => i.x === x && i.y === y)) return;
    if (!k) { const l = this.drops(); let w = 0; for (const q of l) w += ITEMS[q].w; w *= Math.random(); for (const q of l) if ((w -= ITEMS[q].w) < 0) { k = q; break; } }
    this.it.push({ x, y, k, t: 0, v: rnd(5) });
  }

  // ---------- actors ----------
  speed(a) { const g = this.gdAt(rd(a.x), rd(a.y), 'glue'); return a.sp * (a.fz > 0 ? 0 : 1) * (a.mt > 0 ? PETS[PETK[a.mt - 1]].sp : 1) * (a.cu > 0 ? .6 : 1) * (a.ck > 0 ? .7 : 1) * (a.star > 0 ? 1.35 : 1) * (a.rush ? 1.3 : 1) * (g && g.o !== a.id && g.tm !== a.tm ? .45 : 1) * (this.evOn('tiny') ? 1.15 : 1); }
  move(a, d, dt) {
    a.mv = 0;
    if (d < 0 || a.fz > 0) return;
    a.dir = d; a.mv = 1;
    let q = this.speed(a) * dt;
    const hor = d & 1, s = hor ? DX[d] : DY[d];
    const cx = rd(a.x), cy = rd(a.y), off = hor ? a.y - cy : a.x - cx, along = hor ? a.x - cx : a.y - cy;
    const nx = cx + DX[d], ny = cy + DY[d], stop = this.blocked(a, nx, ny);
    if (stop && along * s >= -.001) { // at a wall: slide around the corner when standing off-centre
      if (abs(off) > .12) {
        const o = sgn(off), sx = hor ? 0 : o, sy = hor ? o : 0;
        if (!this.blocked(a, cx + sx, cy + sy) && !this.blocked(a, nx + sx, ny + sy)) { if (hor) a.y += o * q; else a.x += o * q; return; }
      }
      const k = Math.min(abs(off), q) * sgn(off);
      if (hor) { a.y -= k; a.x = cx; } else { a.x -= k; a.y = cy; }
      return;
    }
    if (abs(off) > .001) { const k = Math.min(abs(off), q); if (hor) a.y -= k * sgn(off); else a.x -= k * sgn(off); if (abs(off) > .3) q -= k; }
    let to = along * s + q; if (stop) to = Math.min(to, 0);
    if (hor) a.x = cx + to * s; else a.y = cy + to * s;
  }
  warp(a, x, y) { a.x = x; a.y = y; a.tp++; a.nx = undefined; }
  push(a) { // kick bombs and shove carts
    if (!a.mv || a.fz > 0) return;
    const cx = rd(a.x), cy = rd(a.y), d = a.dir;
    if (abs(a.x - cx) + abs(a.y - cy) > .2) return;
    const x = cx + DX[d], y = cy + DY[d], b = this.bombAt(x, y);
    if (!a.bot && a.ck > 0) return;
    if (!a.bot && [S, B, T].includes(this.at(x, y))) { if (a.lean === I(x, y) + d * 1000) { if (++a.leanN > 17) { a.leanN = 0; if (this.kickBox(x, y, DX[d], DY[d], a.id)) this.emit('txt', x, y - .3, 'ПИНОК!', 'w'); } } else { a.lean = I(x, y) + d * 1000; a.leanN = 0; } } else a.lean = -1;
    const v = this.a.find(q => q !== a && q.bot && q.hp > 0 && q.fz > 0 && q.el < 2 && !q.vx && !q.vy && abs(q.x - x) + abs(q.y - y) < .6); // a frozen bot is a bowling ball
    if (v && !a.bot && this.free(x + DX[d], y + DY[d])) { this.warp(v, x, y); v.vx = DX[d] * 9; v.vy = DY[d] * 9; v.kb = a.id; this.emit('kick', x, y); this.emit('txt', x, y - .4, 'СТРАЙК!', 'c'); }
    if (b && !b.vx && !b.vy && this.free(x + DX[d], y + DY[d]) && !this.actAt(x + DX[d], y + DY[d])) {
      b.vx = DX[d] * 7.5; b.vy = DY[d] * 7.5; b.from = I(x, y); b.kick = 1; if (b.k === 'boomer') b.bo = [x, y]; if (a.bot === '' || a.bot === 'saboteur') b.o = a.id;
      if (a.up.includes('icekick')) b.k = 'ice';
      b.ri = a.up.includes('ricochet') ? 4 : 0; this.emit('kick', x, y);
    }
    const c = this.cartAt(x, y);
    if (c && !c.vx && !c.vy && (c.k === 2 || this.free(x + DX[d], y + DY[d]))) { const w = c.k === 2 ? 9 : 7; c.rem = c.k === 2 ? (a.bot ? 3.5 : 6) : 7; c.vx = DX[d] * w; c.vy = DY[d] * w; c.o = a.id; this.emit('kick', x, y); }
  }
  putBomb(a) {
    const x = rd(a.x), y = rd(a.y);
    if (a.fz > 0 || a.ck > 0 || this.at(x, y) || this.bombAt(x, y) || this.b.filter(b => b.po === a.id).length >= a.mb) return false;
    this.b.push({ id: this.seq++, x, y, o: a.id, po: a.id, t: this.fuse * (a.bot ? 1.1 : 1), r: a.r, k: a.bt, vx: 0, vy: 0 });
    if (this.evOn('twin')) for (let i = 0; i < 4; i++) { const d = (a.dir + 2 + i) % 4, X = x + DX[d], Y = y + DY[d]; if (this.free(X, Y) && !this.actAt(X, Y)) { this.b.push({ id: this.seq++, x: X, y: Y, o: a.id, po: -1, t: this.fuse + .15, r: a.r, k: a.bt, vx: 0, vy: 0 }); break; } }
    this.emit('put', x, y); return true;
  }
  use(a) { // throw a bomb if there is one, otherwise build a wall
    if (a.fz > 0 || a.ck > 0) return;
    const air = this.b.find(b => b.fl && !b.fl.dr && b.z > .25 && abs(b.x - a.x) + abs(b.y - a.y) < 1.7); // hit a flying bomb again to steer it
    if (air && !a.bot) { if (this.fly(air, a.dir, a.up.includes('far') ? 6 : 4, 1.6)) { air.o = a.id; air.kick = 1; this.emit('throw', a.x, a.y); this.award(a, 60, 'ПЕРЕХВАТ!', a.x, a.y, 'c'); } return; }
    const cx = rd(a.x), cy = rd(a.y), d = a.dir, fx = cx + DX[d], fy = cy + DY[d];
    const b = this.bombAt(cx, cy) || this.bombAt(fx, fy);
    if (a.mt > 0 && !a.bot && (!b || petOf(a) === 'hippo')) return this.petUse(a);
    if (b) {
      let n = a.up.includes('far') ? 5 : 3, tx = cx, ty = cy;
      for (let i = 1; i <= GW; i++) { const x = cx + DX[d] * i, y = cy + DY[d] * i; if (!this.inside(x, y)) break; if (!this.at(x, y) && !this.cartAt(x, y) && !(this.bombAt(x, y) && this.bombAt(x, y) !== b)) { tx = x; ty = y; if (i >= n) break; } }
      if (tx === cx && ty === cy) return;
      b.fl = { x0: rd(b.x), y0: rd(b.y), x1: tx, y1: ty, t: 0, T: .22 + .07 * (abs(tx - cx) + abs(ty - cy)) }; b.vx = b.vy = 0; b.o = a.id; b.kick = 1;
      this.emit('throw', cx, cy); return;
    }
    if (a.br > 0 && this.inside(fx, fy) && this.free(fx, fy) && !this.actAt(fx, fy) && !this.a.some(q => q.hp > 0 && abs(q.x - fx) < .7 && abs(q.y - fy) < .7 && q !== a)) {
      a.br--; this.set(fx, fy, B); this.own[I(fx, fy)] = a.up.includes('tnt') ? a.id : 0; this.it = this.it.filter(i => i.x !== fx || i.y !== fy); this.emit('build', fx, fy);
    }
  }
  trap(a) {
    const x = rd(a.x), y = rd(a.y);
    if (a.ck > 0) return; if (!a.bot && a.tool !== 'trap' && a.tool !== 'portal') { if (a.tn > 0 && a.fz <= 0) this.place(a); return; }
    if (a.tn < 1 || a.fz > 0 || this.gdAt(x, y) || this.at(x, y) || this.tr.some(t => t.x === x && t.y === y) || this.po.some(p => p[0] === x && p[1] === y)) return;
    a.tn--;
    if (a.tool === 'portal') { const mine = this.po.filter(p => p[3] === a.id); if (mine.length > 1) this.po.splice(this.po.indexOf(mine[0]), 1); this.po.push([x, y, 1 + a.slot % 4, a.id]); this.lock = { id: a.id, x, y }; a.pl = x + ',' + y; }
    else this.tr.push({ x, y, o: a.id, tm: a.tm, t: 0 });
    this.emit('build', x, y);
  }
  award(a, pts, label, x, y, c = 'y') {
    if (!a || a.bot) return;
    a.st++; a.stt = 5; const m = Math.min(5, 1 + (a.st / 3 | 0)); a.sc += pts * m; const r0 = rankOf(a.sty || 0); a.sty = Math.min(4200, (a.sty || 0) + pts * m); const r1 = rankOf(a.sty); if (r1 > r0) { this.emit('rank', a.slot, r1, RANKN[r1]); a.brk = Math.max(a.brk || 0, r1); }
    this.emit('txt', x, y - .4, (label ? label + ' ' : '') + '+' + pts + (m > 1 ? '×' + m : ''), c);
    if (a.st % 3 === 0 && m > 1) this.emit('streak', x, y, 'КОМБО ×' + m);
  }
  by(id) { return this.a.find(a => a.id === id); }
  hurt(a, how, oid, root, hard) {
    if (a.hp <= 0 || ((a.inv > 0 || a.star > 0) && !hard) || this.over) return;
    if (this.gm === 'chain' && !a.bot) return;
    if (this.md === 'tut' && !a.bot) { a.inv = 1.8; this.emit('hit', a.x, a.y); this.emit('txt', a.x, a.y - .4, 'ОЙ!', 'r'); return; }
    if (a.sh && !hard) { a.sh = 0; a.inv = 1.2; this.emit('shield', a.x, a.y); return; }
    if (a.mt > 0) { if (!hard) return this.petHit(a); this.emit('bye', a.x, a.y, petOf(a)); a.mt = 0; }
    a.hp = hard ? 0 : a.hp - 1; a.inv = 1.8; a.fz = 0;
    if (!a.bot) { this.stat.dmg++; a.st = 0; a.dm = 1; a.sty = (a.sty || 0) * .5; }
    if (a.hp > 0) { this.emit('hit', a.x, a.y); return; }
    if (a.up.includes('wind') && !a.wind) { // second wind
      a.wind = 1; a.hp = 1; a.inv = 3; this.emit('txt', a.x, a.y, 'ВТОРОЕ ДЫХАНИЕ', 'c');
      if (hard) { const c = this.safeCell(); if (c) this.warp(a, c[0], c[1]); else a.hp = 0; }
      if (a.hp > 0) return;
    }
    this.emit('die', a.x, a.y, a.bot || 'h' + a.skin, a.dir);
    let k = this.by(oid);
    if (how === 'block') k = this.a.filter(h => !h.bot && h.hp > 0).sort((p, q) => abs(p.x - a.x) + abs(p.y - a.y) - abs(q.x - a.x) - abs(q.y - a.y))[0];
    if (k === a) return;
    if (k && k.gw && !k.rv && k.hp <= 0) { k.gk = (k.gk || 0) + (a.bot ? 1 : 3); if (k.gk > 2) this.revive(k); }
    if (a.bot) {
      if (k && !k.bot || how === 'block') this.stat.kills++;
      if (Math.random() < .4 || (k && k.up.includes('juicy'))) this.dropItem(rd(a.x), rd(a.y));
    }
    if (!a.bot && a.pt > 1 && this.gm === 'treasure') { const n = a.pt >> 1; a.pt -= n; for (let i = 0; i < Math.min(n, 5); i++) { const c = [0, 1, 2, 3].map(d => [rd(a.x) + DX[d], rd(a.y) + DY[d]]).concat([[rd(a.x), rd(a.y)]])[i]; this.dropItem(c[0], c[1], 'gem'); } }
    if (!k || k.bot) return;
    const X0 = a.x, Y0 = a.y, base = a.el ? 500 : 100;
    if (how === 'trap') { this.stat.trap++; this.award(k, base + 100, 'КАПКАН!', X0, Y0, 'c'); }
    else if (how === 'cart') { this.stat.cart++; this.award(k, base + 150, 'ТЕЛЕЖКОЙ!', X0, Y0, 'c'); }
    else if (how === 'snow') { this.stat.cart++; this.award(k, base + 150, 'СНЕЖНЫЙ КОМ!', X0, Y0, 'c'); }
    else if (how === 'box') this.award(k, base + 150, 'ЯЩИКОМ!', X0, Y0, 'c');
    else if (how === 'toss') this.award(k, base + 200, 'СТРАЙК!', X0, Y0, 'c');
    else if (how === 'toy') this.award(k, base + 80, 'МЕХАНИЗМОМ!', X0, Y0, 'p');
    else if (how === 'cluck') this.award(k, base + 100, 'КУРОЧКА!', X0, Y0, 'o');
    else if (how === 'block') { this.stat.block++; this.award(k, base + 150, 'РАСПЛЮЩЕН!', X0, Y0, 'p'); }
    else {
      const c = this.ch[root]; let n = 1; if (c) n = ++c.k;
      if (c && c.pt) this.award(k, 150, 'ЧЕРЕЗ ПОРТАЛ!', X0, Y0 - .6, 'p');
      if (c && c.kick) this.award(k, 100, 'ТРИК-ШОТ!', X0, Y0 - .3, 'c');
      if (n === 2) this.stat.dbl++;
      this.award(k, base * n, n > 1 ? ['', '', 'ДАБЛ!', 'ТРИПЛ!', 'МЕГАКИЛЛ!'][Math.min(n, 4)] : '', X0, Y0, n > 1 ? 'r' : 'y');
      if (n > 1) this.emit('banner', 0, 0, ['', '', 'ДВОЙНОЙ УДАР', 'ТРОЙНОЙ УДАР', 'BLAST MANIA!'][Math.min(n, 4)]);
    }
  }
  safeCell() { const c = []; for (let y = 1; y < GH - 1; y++) for (let x = 1; x < GW - 1; x++) if (this.free(x, y) && !this.pc.some(p => p.c.some(q => q[0] === x && q[1] === y))) c.push([x, y]); return c.length && pick(c); }

  // ---------- blasts ----------
  cells(b, extra = 0) {
    const x = rd(b.x), y = rd(b.y), out = [[x, y, 0]], r = b.r + extra;
    if (b.k === 'mega') for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) if ((i && j) && this.inside(x + i, y + j) && this.at(x + i, y + j) !== H && this.at(x + i, y + j) !== D) out.push([x + i, y + j, 0]);
    for (let d = 0; d < 4; d++) for (let i = 1; i <= r; i++) {
      const cx = x + DX[d] * i, cy = y + DY[d] * i, c = this.at(cx, cy);
      if (c === H || c === D) break;
      out.push([cx, cy, i === r ? 3 + d : (d & 1 ? 1 : 2)]);
      if (c === X || (c && b.k !== 'pierce')) break;
      if (this.cartAt(cx, cy) || this.solidAt(cx, cy)) break;
    }
    return out;
  }
  explode(b) {
    this.b.splice(this.b.indexOf(b), 1);
    const o = this.by(b.o), root = b.root || b.id;
    const ch = this.ch[root] || (this.ch[root] = { n: 0, k: 0, t: 0 }); ch.n++; ch.t = this.t; if (b.pt) ch.pt = 1; if (b.kick) ch.kick = 1; if (o && !o.bot && this.gm === 'chain') o.pt = Math.max(o.pt || 0, ch.n);
    this.stat.chain = Math.max(this.stat.chain, o && !o.bot ? ch.n : 0);
    const cs = this.cells(b, o && o.up.includes('chain') && ch.n > 1 ? 2 : 0), life = o && o.up.includes('ember') ? 1 : .5;
    if (b.k !== 'foam') this.emit('boom', b.x, b.y, b.k, b.r); if (BTYPES.indexOf(b.k) > 3 && this.special(b)) return;
    if (ch.n > 1 && o && !o.bot) this.award(o, 25 * ch.n, 'ЦЕПЬ ×' + ch.n, b.x, b.y - .3, 'c');
    if (b.pt && o && !o.bot) this.award(o, 50, 'ПОРТАЛ', b.x, b.y + .3, 'p');
    for (const [x, y, s] of cs) this.burn(x, y, s, { o: b.o, k: FKEYS.includes(b.k) ? b.k : 'classic', root, life, from: b });
  }
  burn(x, y, s, q) {
    const c = this.at(x, y), n = I(x, y);
    if (c === X && this.md === 'tut') return; if (c === X) { this.v[n]--; this.emit('hit', x, y); if (this.v[n] < 1) { this.set(x, y, F); this.stat.safe++; this.emit('banner', 0, 0, 'СЕЙФ ВСКРЫТ'); this.award(this.by(q.o), 400, 'ДЖЕКПОТ', x, y, 'y'); for (let i = 0; i < 4; i++) this.dropItem(x + DX[i], y + DY[i]); } return; }
    if (c === S || c === B || c === T) {
      this.v0 = this.v[n]; this.emit('brk', x, y, c, this.v[n]); this.set(x, y, F);
      const own = this.own[n]; delete this.own[n];
      const a = this.by(q.o); if (a && !a.bot) { a.sc += 10; this.stat.box++; if (Math.random() < .25 && a.br < 9) a.br++; }
      if (c === S && this.v0 === 1 && this.t > this.warm() && ['aero', 'candy', 'choc'].includes(this.ar)) this.splash(x, y, this.ar === 'aero' ? 'ice' : 'glue');
      if (c === S && this.v0 === 7) this.b.push({ id: this.seq++, x, y, o: q.o, po: -1, t: .13, r: 2, k: 'classic', vx: 0, vy: 0, root: q.root });
      if (c === S && this.gm === 'treasure' && Math.random() < .4) this.dropItem(x, y, 'gem');
      if (c === B && own) this.b.push({ id: this.seq++, x, y, o: own, po: -1, t: .1, r: 1, k: 'classic', vx: 0, vy: 0, root: q.root });
      if (this.md === 'tut') { if (x === 11 && y === 1) this.dropItem(x, y, 'fire'); } else if (c !== B && this.v0 !== 7 && Math.random() < (this.gm === 'treasure' || this.gm === 'chain' || PARTY(this.gm) ? .15 : digs(this.ar) ? .3 : .42)) this.dropItem(x, y);
      if (c === S && (this.ar === 'carrot' || this.lv && this.lv.g[0] === 'box')) this.regrow.push([x, y, this.t + 12]);
    } else if (c === F && this.it.some(i => i.x === x && i.y === y && i.k === 'egg' && i.t > .6)) { this.it = this.it.filter(i => i.x !== x || i.y !== y); this.emit('txt', x, y, 'ЯИЧНИЦА!', 'o'); this.emit('grow', x, y); }
    else if (c === F) this.it = this.it.filter(i => !(i.x === x && i.y === y && i.t > .6 && i.k !== 'cup' && i.k !== 'gem'));
    this.gd = this.gd.filter(g => g.x !== x || g.y !== y || g.o < 0);
    if (this.ar === 'glass' && c === F && Math.random() < .6) this.crack(x, y);
    this.f.push({ x, y, s, t: q.life, o: q.o, k: q.k, root: q.root, from: q.from });
    for (const b of this.b) if (!b.fl && rd(b.x) === x && rd(b.y) === y && b.t > .1) { b.t = .1; b.root = q.root; if (this.by(q.o) && !this.by(q.o).bot) b.o = q.o; }
    const ct = this.cartAt(x, y); if (ct && ct.k === 3) { this.ct.splice(this.ct.indexOf(ct), 1); this.emit('melt', x, y); } else if (ct && ct.k === 1) { this.ct.splice(this.ct.indexOf(ct), 1); this.emit('brk', x, y, ct.c, ct.v); if (Math.random() < .5) this.dropItem(x, y); } else if (ct && !ct.vx && !ct.vy && q.from) { const dx = sgn(x - rd(q.from.x)), dy = dx ? 0 : sgn(y - rd(q.from.y)); if ((dx || dy) && !this.at(x + dx, y + dy)) { ct.vx = dx * 8; ct.vy = dy * 8; ct.o = q.o; ct.rem = 8; } }
    this.tr = this.tr.filter(t => t.x !== x || t.y !== y);
    if (this.bed[n] === CAR) { this.bed[n] = HOLE; this.emit('brk', x, y, S, 3); }
    if (this.sn) { const i = this.sn.s.findIndex(p => p[0] === x && p[1] === y); if (i >= 0) this.cutSnake(i || 2, q.o); }
  }
  cutSnake(i, o) {
    const sn = this.sn; if (sn.hurt > 0) return; sn.hurt = 1;
    const cut = sn.s.splice(Math.max(i, 2)); sn.hp--; this.stat.snake++;
    for (const [x, y] of cut) if (Math.random() < .5) this.dropItem(x, y, Math.random() < .6 ? 'fruit' : undefined);
    this.emit('hit', sn.s[0][0], sn.s[0][1]); this.award(this.by(o), 150, 'ЗМЕЯ КОРОЧЕ', sn.s[0][0], sn.s[0][1], 'g');
    if (sn.hp <= 0) { this.emit('die', sn.s[0][0], sn.s[0][1], 's'); this.emit('banner', 0, 0, 'ЗМЕЯ ПОБЕЖДЕНА'); this.award(this.by(o), 600, 'УКРОТИТЕЛЬ', sn.s[0][0], sn.s[0][1], 'g'); this.sn = null; this.snT = 14; }
  }

  // ---------- main step ----------
  step(dt) {
    if (this.cd > 0) { const c = Math.ceil(this.cd); this.cd -= dt; if (this.cd <= 0) { this.ph = 1; this.emit('go'); } else if (Math.ceil(this.cd) < c) this.emit('tick'); return; }
    this.t += dt;
    if (this.over) { this.over.t += dt; }
    this.fx = this.fx.filter(f => this.t - f.t < 1);
    for (const k in this.ch) if (this.t - this.ch[k].t > 3) delete this.ch[k];
    this.think = (this.think || 0) + 1; this.dang = null;
    for (const a of this.a) if (a.hp > 0) this.actor(a, dt);
    const hum = this.a.filter(a => !a.bot); for (const a of hum) { if (a.hp <= 0 && this.respawns()) this.comeback(a, dt); else if (a.hp <= 0 && hum.length > 1) this.ghost(a, dt); if (a.sty > 0 && !this.over) a.sty = Math.max(0, a.sty - (12 + a.sty * .035) * dt); if (a.hp > 0 && a.tn < 2 && (a.rg = (a.rg || 0) + dt) > 7) { a.rg = 0; a.tn++; } const e = a.in.em || 0; if (a.et > 0) a.et -= dt; if (a.le !== e) { a.le = e; if (!(a.et > 0)) { a.et = .5; this.emit('emo', a.slot, 0, '', (a.in.ek | 0) % 4); } } }
    this.a = this.a.filter(a => !(a.bot && a.hp <= 0 && (a.gone = (a.gone || 0) + dt) > .6));
    this.stepBombs(dt); this.stepCarts(dt); this.tossed(dt); this.settle(); this.gadgets(dt); this.director(dt); this.eggs(dt);
    for (const f of this.f) f.t -= dt;
    this.f = this.f.filter(f => f.t > 0);
    for (const f of this.f) for (const a of this.a) if (a.hp > 0 && abs(a.x - f.x) < .62 && abs(a.y - f.y) < .62) this.flameHit(a, f);
    for (const i of this.it) i.t += dt;
    if (this.regrow.length && this.regrow[0][2] < this.t) { const [x, y] = this.regrow.shift(); if (this.free(x, y) && !this.actAt(x, y) && !this.it.some(i => i.x === x && i.y === y)) { this.set(x, y, S, rnd(7)); this.emit('grow', x, y); } }
    this.arena(dt); if (!this.over) this.rules(dt);
  }
  ghost(a, dt) { // the knocked out ride along the wall and throw bombs back into the arena
    if (a.left || this.over) return;
    if (!a.gw) {
      if ((a.gwT = (a.gwT || 0) + dt) < 1.3) return; a.gw = 1; a.gwT = 0; a.gc = 1; a.lb = a.in.b; a.fz = a.inv = a.sh = 0;
      const x = Math.max(0, Math.min(GW - 1, a.x)), y = Math.max(0, Math.min(GH - 1, a.y)), m = Math.min(x, GW - 1 - x, y, GH - 1 - y);
      if (m === y) this.warp(a, x, 0); else if (m === GH - 1 - y) this.warp(a, x, GH - 1); else this.warp(a, m === x ? 0 : GW - 1, y);
      this.emit('warp', a.x, a.y); this.emit('txt', a.x, a.y, 'МЕСТЬ!', 'p'); return;
    }
    if (a.gc > 0) a.gc -= dt;
    const d = a.in.d, q = 6.5 * dt, edge = a.y === 0 || a.y === GH - 1, side = a.x === 0 || a.x === GW - 1; a.mv = 0;
    if (d >= 0) { if (d & 1 && edge) { a.x = Math.max(0, Math.min(GW - 1, a.x + DX[d] * q)); a.mv = 1; } else if (!(d & 1) && side) { a.y = Math.max(0, Math.min(GH - 1, a.y + DY[d] * q)); a.mv = 1; } }
    const e = a.y === 0 ? 2 : a.y === GH - 1 ? 0 : a.x === 0 ? 1 : 3; a.dir = e;
    if (a.lb === a.in.b) return; a.lb = a.in.b; if (a.gc > 0) return;
    const x0 = Math.max(1, Math.min(MX, rd(a.x))), y0 = Math.max(1, Math.min(MY, rd(a.y))); let to = null;
    for (let i = 3; i < 9 && !to; i++) { const x = e & 1 ? rd(a.x) + DX[e] * i : x0, y = e & 1 ? y0 : rd(a.y) + DY[e] * i; if (this.inside(x, y) && this.free(x, y)) to = [x, y]; }
    if (!to) return; a.gc = 3.5;
    this.b.push({ id: this.seq++, x: a.x, y: a.y, o: a.id, po: -1, t: this.fuse, r: 2, k: 'classic', vx: 0, vy: 0, fl: { x0: a.x, y0: a.y, x1: to[0], y1: to[1], t: 0, T: .55 } }); this.emit('throw', a.x, a.y);
  }
  revive(a) {
    const c = this.safeCell(); if (!c) return; a.rv = 1; a.gw = 0; a.hp = 1; a.inv = 3; a.gk = 0; this.warp(a, c[0], c[1]);
    this.emit('spawn', c[0], c[1]); this.emit('txt', c[0], c[1], 'СНОВА В ИГРЕ!', 'c'); this.emit('streak', 0, 0, 'МЕСТЬ УДАЛАСЬ');
  }
  flameHit(a, f) {
    if (f.k === 'chick') { const o = this.by(f.o); if (o === a || a.ck > 0 || a.inv > 0 || a.el === 2 || a.star > 0) return; a.ck = a.bot ? 7 : 4; a.fz = 0; this.emit('cluck', a.x, a.y); this.emit('txt', a.x, a.y - .4, 'КО-КО!', 'o'); return; }
    if (f.k === 'ice' && this.by(f.o) !== a) { if (a.fr === f.root || a.inv > 0) return; if (a.fz <= 0) { a.fr = f.root; a.fz = a.bot ? 3.2 : 1.5; a.ic = 1; this.emit('freeze', a.x, a.y); return; } }
    this.hurt(a, 'fire', f.o, f.root);
  }
  actor(a, dt) {
    for (const k of ['inv', 'gh', 'cu', 'fz', 'mg', 'cool', 'stt', 'ck', 'star', 'mc']) if (a[k] > 0) a[k] -= dt;
    if (a.fz <= 0) a.ic = 0; if (a.stt <= 0) a.st = 0;
    if (a.gh > 0 && a.gh < .1 && this.at(rd(a.x), rd(a.y))) a.gh = .1; // never end ghost inside a crate
    if ((this.over || this.party > 0) && a.bot) { a.mv = 0; if (this.party > 0 && a.fz <= 0) a.dir = [2, 1, 0, 3][(this.t * 5 + a.id | 0) % 4]; return; }
    if (a.vx || a.vy) return; if (a.nap) { a.mv = 0; return; }
    if (a.bot) botThink(this, a, dt);
    else {
      const q = a.in;
      if (a.remote) {
        if (q.e === a.tp && q.x !== undefined && a.fz <= 0) { const x = Math.max(1, Math.min(MX, q.x)), y = Math.max(1, Math.min(MY, q.y)); if (abs(x - a.x) + abs(y - a.y) < 2.5 && (!this.blocked(a, rd(x), rd(y)) || (rd(x) === rd(a.x) && rd(y) === rd(a.y)))) { a.x = x; a.y = y; } }
        if (q.d >= 0) a.dir = q.d; a.mv = q.d >= 0 && a.fz <= 0 ? 1 : 0;
      } else this.move(a, this.steer(a, q.d, dt), dt);
      if (a.lb !== q.b) { a.lb = q.b; this.putBomb(a); }
      if (a.lu !== q.u) { a.lu = q.u; this.use(a); }
      if (a.lr !== (q.r || 0)) { if (a.lr !== undefined) { a.tool = TOOLK[(TOOLK.indexOf(a.tool) + 1) % TOOLK.length]; this.emit('txt', a.x, a.y - .3, TOOLS.find(t => t.k === a.tool).n.toUpperCase(), 'w'); } a.lr = q.r || 0; }
      if (a.lq !== q.q) { a.lq = q.q; this.trap(a); }
      this.push(a);
    }
    let x = rd(a.x), y = rd(a.y);
    if (a.fz <= 0 && !a.remote) this.flow(a, dt);
    if (!a.bot && (a.star > 0 || !a.ck)) for (const v of this.a) if (v.bot && v.hp > 0 && v.el < 2 && (v.ck > 0 || a.star > 0) && abs(v.x - a.x) + abs(v.y - a.y) < .75) this.hurt(v, v.ck > 0 ? 'cluck' : 'toss', a.id);
    if (a.pl && a.pl !== x + ',' + y) a.pl = 0;
    if (!a.pl) this.portal(a, x, y, a);
    x = rd(a.x); y = rd(a.y);
    for (const i of this.it) {
      const dd = Math.max(abs(i.x - a.x), abs(i.y - a.y));
      if (dd < .55 || (a.mg > 0 && dd < 2.2 && !a.bot && i.t > .3)) { if (a.bot && (a.bot !== 'thief' || i.k === 'cup')) { if (dd < .3 && i.k === 'fruit') { i.got = 1; } continue; } i.got = 1; this.take(a, i.k, i.v); }
    }
    this.it = this.it.filter(i => !i.got);
    for (const t of this.tr) if (t.x === x && t.y === y && t.tm !== a.tm && abs(a.x - x) + abs(a.y - y) < .4 && a.inv <= 0) { t.got = 1; this.emit('snap', x, y); if (a.bot) this.hurt(a, 'trap', t.o); else { a.fz = 1.3; } }
    this.tr = this.tr.filter(t => !t.got);
    if (this.ar === 'carrot') this.garden(a, x, y);
    if (a.bot === 'thief' && !this.over) for (const h of this.a) if (!h.bot && h.hp > 0 && a.cool <= 0 && abs(h.x - a.x) + abs(h.y - a.y) < .8) {
      a.cool = 6; a.flee = 4; const k = h.r > 2 ? 'fire' : h.mb > 1 ? 'bomb' : h.br > 0 ? 'brick' : 0;
      if (k) { if (k === 'fire') h.r--; else if (k === 'bomb') h.mb--; else h.br = 0; a.loot = k; this.emit('txt', h.x, h.y, 'УКРАЛИ!', 'r'); this.emit('snap', h.x, h.y); }
    }
    if (a.hp <= 0 && a.loot) this.dropItem(x, y, a.loot);
  }
  portal(o, x, y, act) {
    const p = this.po.find(p => p[0] === x && p[1] === y); if (!p) return;
    if (abs(o.x - x) + abs(o.y - y) > .3) return;
    const e = this.po.find(q => q !== p && q[2] === p[2] && q[3] === p[3]); if (!e) return;
    if (act) { if (this.bombAt(e[0], e[1])) return; this.warp(o, e[0], e[1]); o.pl = e[0] + ',' + e[1]; }
    else { o.x = e[0]; o.y = e[1]; o.pl = e[0] + ',' + e[1]; if (!o.pt) { o.pt = 1; if (this.by(o.o) && !this.by(o.o).bot) this.stat.portal++; } }
    this.emit('warp', x, y); this.emit('warp', e[0], e[1]);
  }
  take(a, k, v) {
    if (k === 'egg') return this.hatch(a, v || 0);
    const c = { fire: () => a.r = Math.min(9, a.r + 1), bomb: () => a.mb = Math.min(8, a.mb + 1), speed: () => a.sp = Math.min(6.6, a.sp + .45), shield: () => a.sh = 1, heart: () => a.hp = Math.min(5, a.hp + 1), brick: () => a.br = Math.min(12, a.br + 3), trap: () => a.tn = Math.min(9, a.tn + 2), ghost: () => a.gh = 8, chili: () => a.r = 9, magnet: () => a.mg = Math.max(a.mg, 15), skull: () => a.cu = 6, fruit: () => { this.stat.fruit++; }, star: () => { a.star = 7; }, gem: () => { a.pt = (a.pt || 0) + 1; }, cup: () => { this.cup = a.id; } }[k];
    if (c) c(); else a.bt = k;
    if (a.bot) { this.emit('pick', a.x, a.y); return; }
    this.emit(k === 'skull' ? 'bad' : 'pick', a.x, a.y);
    if (k === 'star') this.emit('streak', 0, 0, 'ЗВЁЗДНАЯ СИЛА'); if (k === 'gem') this.award(a, 60, '', a.x, a.y, 'c'); else if (k === 'fruit') this.award(a, 30, '', a.x, a.y, 'g'); else { a.sc += k === 'skull' ? 0 : 20; this.emit('txt', a.x, a.y - .4, ITEMS[k].n, k === 'skull' ? 'r' : 'w'); }
  }
  slide(o, dt, hitActor, cart) { // shared by kicked bombs and carts
    if (!o.vx && !o.vy) return;
    const n = Math.ceil(Math.max(abs(o.vx), abs(o.vy)) * dt / .2), h = dt / n;
    for (let i = 0; i < n; i++) {
      const cx = rd(o.x), cy = rd(o.y), dx = sgn(o.vx), dy = sgn(o.vy), al = (o.x - cx) * dx + (o.y - cy) * dy, nx = cx + dx, ny = cy + dy;
      const other = this.at(nx, ny) || (this.bombAt(nx, ny) && this.bombAt(nx, ny) !== o) || (this.cartAt(nx, ny) && this.cartAt(nx, ny) !== o) || this.snakeAt(nx, ny) || this.solidAt(nx, ny);
      if (o.k === 2 || cart === 2) { o.rem -= Math.max(abs(o.vx), abs(o.vy)) * h; if (o.rem <= 0 && al >= 0 && al < .3) { o.x = cx; o.y = cy; o.vx = o.vy = 0; return; } }
      if (!cart && al >= 0 && this.bed[I(cx, cy)] === HOLE && o.from !== I(cx, cy)) { o.x = cx; o.y = cy; o.vx = o.vy = 0; o.from = -1; this.emit('stop', cx, cy); return; } // a rolling bomb drops into a hole
      if (al >= 0 && (other || (!cart && this.actAt(nx, ny) && al >= 0))) {
        o.x = cx; o.y = cy;
        const b = this.bombAt(nx, ny), c2 = this.cartAt(nx, ny), sg = this.solidAt(nx, ny), pw = o.vx || o.vy; // momentum passes on
        if (cart && b && b !== o && !b.vx && !b.vy) { b.vx = o.vx; b.vy = o.vy; b.o = o.o; b.kick = 1; }
        if (c2 && c2 !== o && !c2.vx && !c2.vy) { c2.vx = o.vx; c2.vy = o.vy; c2.o = o.o; c2.rem = 6; }
        if (abs(pw) > 5 && !o.hp && this.at(nx, ny)) this.kickBox(nx, ny, dx, dy, o.o, 6);
        if (sg && sg.k === 'mirror' && (sg.n = (sg.n || 0) + 1)) { o.vx *= -1; o.vy *= -1; o.kick = 1; this.emit('mirror', nx, ny); return; }
        if (o.k === 2 && o.rem > 0) { o.vx *= -1; o.vy *= -1; this.emit('kick', cx, cy); return; }
        if (o.ri > 0) { o.ri--; o.vx *= -1; o.vy *= -1; this.emit('kick', cx, cy); } else { o.vx = o.vy = 0; this.emit('stop', cx, cy); }
        return;
      }
      o.x += o.vx * h; o.y += o.vy * h; if (hitActor) hitActor();
    }
  }
  stepBombs(dt) {
    for (const b of [...this.b]) {
      if (b.fl) {
        const f = b.fl; f.t += dt; const k = Math.min(1, f.t / f.T); b.x = f.x0 + (f.x1 - f.x0) * k; b.y = f.y0 + (f.y1 - f.y0) * k; b.z = f.dr ? (1 - k) * 11 : Math.sin(k * Math.PI) * (f.h || 1.3);
        if (k >= 1) { b.fl = null; b.z = 0; b.x = f.x1; b.y = f.y1; if (!b.quiet) this.emit('stop', b.x, b.y); b.quiet = 0; const v = b.k === 'jump' ? null : this.actAt(b.x, b.y); if (v && v.id !== b.o && v.fz <= 0 && v.el !== 2) { v.fz = .7; this.emit('txt', v.x, v.y, 'БУМ ПО ЛБУ', 'w'); } if (this.at(b.x, b.y)) b.t = 0; }
        continue; // fuse waits while the bomb is in the air
      }
      b.t -= dt; this.bombKind(b, dt); if (b.fl) continue; this.slide(b, dt);
      const x = rd(b.x), y = rd(b.y), d = this.belt(x, y);
      if (d >= 0 && !b.vx && !b.vy) { const nx = x + DX[d], ny = y + DY[d], q = d & 1 ? 'y' : 'x', o = rd(b[q]) - b[q], m = 1.6 * dt; b[q] += Math.max(-m, Math.min(m, o)); if (this.free(nx, ny) && !this.actAt(nx, ny) || (b.x - x) * DX[d] + (b.y - y) * DY[d] < 0) { b.x += DX[d] * m; b.y += DY[d] * m; } }
      if (b.pl && b.pl !== x + ',' + y) b.pl = 0;
      if (!b.pl) this.portal(b, x, y);
      if (b.t <= 0) this.explode(b);
    }
  }
  stepCarts(dt) {
    for (const c of this.ct) this.slide(c, dt, () => { for (const a of this.a) if (a.hp > 0 && a.id !== c.o && abs(a.x - c.x) < .75 && abs(a.y - c.y) < .75) { if (c.k !== 2) this.hurt(a, c.k === 1 ? 'box' : c.k === 3 ? 'snow' : 'cart', c.o); } }, 1);
  }

  // ---------- arena events ----------
  arena(dt) {
    const s = this.sp, ar = this.ar;
    if (this.gm === 'std' && (this.sudden || ar === 'fall')) this.fallStep(dt * this.fallRate());
    else if (this.gm !== 'treasure' || this.t <= 30) this.pcStep(dt);
    if (ar === 'shift') this.shiftStep(dt * s);
    if (ar === 'snake') this.snakeStep(dt * (.85 + s * .15));
    if (ar === 'carrot') {
      for (const k in this.bedT) if ((this.bedT[k].t -= dt) < 0) { if (this.bed[k] === SPIKE) this.bed[k] = PLATE; delete this.bedT[k]; }
      const g = I(7, 1); if (this.bed[g] === GOAL0 && !this.bed.includes(CAR)) { this.bed[g] = GOAL1; this.emit('banner', 0, 0, 'БЕГИ К МИШЕНИ!'); }
    }
    const up = this.t > this.warm(); if (up || ar === 'glass') this.arenaMore(dt * Math.min(1, s));
    if (up && SLEIGH[ar] && (this.ev -= dt * s) < 0) { // the sleigh drops presents along its way
      this.ev = SLEIGH[ar][1]; const y = 2 + rnd(GH - 4), d = rnd(2) ? 1 : -1; this.emit('santa', d, y); this.emit('banner', 0, 0, SLEIGH[ar][0]); this.gift = Array.from({ length: (GW - 3) / 3 | 0 }, (_, i) => i * 3 + 3).map((x, i) => [d > 0 ? x : GW - 1 - x, y, SLEAD + i * .42]);
    }
    if (this.gift) { for (const q of this.gift) if ((q[2] -= dt) < 0 && !q[3]) { q[3] = 1; for (const [X, Y] of [0, 1, -1, 2, -2, 3, -3, 4, -4].flatMap(o => [[q[0], q[1] + o], [q[0] + 1, q[1] + o]])) if (this.inside(X, Y) && !this.at(X, Y) && !this.it.some(i => i.x === X && i.y === Y)) { this.dropItem(X, Y, ar === 'easter' && Math.random() < .3 ? 'egg' : Math.random() < .5 ? 'fruit' : undefined); this.emit('land', X, Y); break; } } this.gift = this.gift.filter(q => !q[3]); if (!this.gift.length) this.gift = null; }
    if (ar === 'mech' || this.rows.length) {
      if (up && ar === 'mech' && (this.ev -= dt * s) < 0) { this.ev = 9; const y = 1 + rnd(GH >> 1) * 2; this.rows.push({ y, t: 1.6 }); this.emit('warn', CX, y); }
      for (const r of this.rows) if ((r.t -= dt) < 0) { const root = 'r' + this.seq++; this.emit('boom', CX, r.y, 'classic', 9); for (let x = 1; x < GW - 1; x++) if (this.at(x, r.y) !== H && this.at(x, r.y) !== D && this.at(x, r.y) !== X) this.burn(x, r.y, 1, { o: -1, k: 'classic', root, life: .5 }); }
      this.rows = this.rows.filter(r => r.t >= 0);
    }
    if (up && ar === 'market' && this.gm !== 'race' && this.gm !== 'chain' && (this.ev -= dt * s) < 0) {
      this.ev = 16; this.emit('banner', 0, 0, 'РАСПРОДАЖА!');
      for (let i = 0; i < 5; i++) { const c = this.safeCell(); if (c) { this.dropItem(c[0], c[1], i < 3 ? 'fruit' : undefined); this.emit('land', c[0], c[1]); } }
      if (this.ct.length < 6 * AK) { const c = this.safeCell(); if (c && !this.a.some(a => abs(a.x - c[0]) + abs(a.y - c[1]) < 2)) this.ct.push({ id: this.seq++, x: c[0], y: c[1], vx: 0, vy: 0, o: -1 }); }
    }
    if (this.mod === 'rain' && (this.ev2 -= dt) < 0) { this.ev2 = 2.5; const c = this.safeCell(); if (c) this.dropItem(c[0], c[1], 'fruit'); }
    if (this.lv && this.lv.g[0] === 'fruit' && this.it.filter(i => i.k === 'fruit').length < 3) { const c = this.safeCell(); if (c) this.dropItem(c[0], c[1], 'fruit'); }
  }
  fallRate() { return this.sudden && this.ar !== 'fall' ? 2.2 : Math.min(this.sp, 1.25); }
  fallStep(dt) { // tetrominoes come down from above and stay for good
    if ((this.fallT = (this.fallT === undefined ? [7, 5, 3, 3][this.lvl] : this.fallT) - dt) < 0) {
      this.fallT = Math.max(1.6, [4.4, 3.8, 3.3, 3][this.lvl] - this.t * .012) / AK;
      let best = null;
      const taken = (x, y) => !this.inside(x, y) || this.g[I(x, y)] === D || this.pc.some(p => p.c.some(c => c[0] === x && c[1] === y));
      for (let i = 0; i < 60; i++) {
        const k = rnd(7), r = rnd(4), ox = rnd(GW) - 1, oy = rnd(GH) - 1;
        const c = TETRO[k].map(([x, y]) => { for (let q = 0; q < r; q++) [x, y] = [-y, x]; return [x + ox, y + oy]; }).filter(([x, y]) => !taken(x, y));
        if (!c.length) continue;
        const edge = c.reduce((m, [x, y]) => m + Math.min(x, GW - 1 - x, y, GH - 1 - y), 0) / c.length;
        const sc = c.length * 10 - edge * 3 + Math.random() * 9;
        if (!best || sc > best.sc) best = { sc, k, c };
      }
      if (best) { this.pc.push({ id: this.seq++, k: best.k, c: best.c, t: 0, T: FALL_T }); this.emit('warn', best.c[0][0], best.c[0][1]); }
    }
    this.pcStep(dt);
  }
  pcStep(dt) {
    if (!this.pc.length) return;
    for (const p of this.pc) {
      if ((p.t += dt) < p.T) continue;
      p.done = 1; if (p.soft !== 2) this.emit('land', p.c[0][0], p.c[0][1], 'big');
      for (const [x, y] of p.c) {
        if (p.soft === 2) { this.icicle(x, y); continue; }
        this.set(x, y, p.soft ? T : D, p.k); this.emit('set', x, y, 'd');
        this.it = this.it.filter(i => i.x !== x || i.y !== y); this.tr = this.tr.filter(i => i.x !== x || i.y !== y); this.po = this.po.filter(q => q[0] !== x || q[1] !== y);
        this.b = this.b.filter(b => b.fl || rd(b.x) !== x || rd(b.y) !== y); this.ct = this.ct.filter(b => b.k === 2 || rd(b.x) !== x || rd(b.y) !== y); this.bed[I(x, y)] = 0;
        for (const a of this.a) if (a.hp > 0 && abs(a.x - x) < .6 && abs(a.y - y) < .6) { this.hurt(a, 'block', -1, 0, !p.soft && a.el !== 2); if (p.soft && a.hp > 0) { const c = this.safeCell(); if (c) this.warp(a, c[0], c[1]); } }
        if (this.sn && this.snakeAt(x, y)) this.sn = null;
      }
      // anyone half inside is nudged back to the centre of a free cell
      for (const a of this.a) if (a.hp > 0) this.warpFree(a);
    }
    this.pc = this.pc.filter(p => !p.done);
  }
  warpFree(a) { const x = rd(a.x), y = rd(a.y); if (this.at(x, y) && a.gh <= 0) { for (let d = 0; d < 4; d++) if (this.free(x + DX[d], y + DY[d])) return this.warp(a, x + DX[d], y + DY[d]); this.hurt(a, 'block', -1, 0, 1); } }
  shiftStep(dt) { // classic tetris running through the arena
    if (this.tet.length < 3 && (this.ev -= dt) < 0) {
      this.ev = 2.2; let best = null;
      for (let k = 0; k < 7; k++) for (let r = 0; r < 4; r++) {
        let c = TETRO[k].map(([x, y]) => { for (let q = 0; q < r; q++) [x, y] = [-y, x]; return [x, y]; });
        const mx = Math.min(...c.map(q => q[0])), my = Math.min(...c.map(q => q[1])); c = c.map(([x, y]) => [x - mx, y - my]);
        const w = Math.max(...c.map(q => q[0])) + 1;
        for (let ox = 1; ox + w <= 14; ox++) {
          if (this.tet.some(t => t.c.some(q => q[0] + t.x >= ox - 1 && q[0] + t.x <= ox + w))) continue;
          let y = 1; const fits = yy => c.every(([x, q]) => this.inside(x + ox, q + yy) && !this.g[I(x + ox, q + yy)]);
          if (!fits(1) || c.some(([x, q]) => { for (let i = 1; i <= q; i++) if (this.at(x + ox, i)) return 1; })) continue; while (fits(y + 1)) y++;
          let sc = y * 4 + Math.random() * 14;
          for (const [x, q] of c) { let row = 0; for (let i = 1; i < 14; i++) if (this.g[I(i, q + y)]) row++; sc += row * 1.5; }
          if (!best || sc > best.sc) best = { sc, k, c, x: ox };
        }
      }
      if (best) { this.tet.push({ id: this.seq++, k: best.k, c: best.c, x: best.x, y: TET_TOP, m: 0 }); this.emit('warn', best.x, 1); }
      else { this.emit('banner', 0, 0, 'ПЕРЕСТРОЙКА!'); for (let y = 1; y < 7; y++) for (let x = 1; x < 14; x++) if (this.at(x, y)) { this.emit('brk', x, y, T, this.v[I(x, y)]); this.set(x, y, F); } }
    }
    for (const t of this.tet) {
      const st = tetStep(t), half = t.m < st / 2; t.m += dt;
      const stuck = () => t.c.some(([x, y]) => { const Y = y + t.y + 1; return Y > 0 && (!this.inside(x + t.x, Y) || this.at(x + t.x, Y)); });
      if (t.m >= st / 2 && (half || t.m >= st) && stuck()) { // at rest on something
        t.done = 1; this.emit('land', t.x + 1, t.y);
        for (const [x, y] of t.c) if (y + t.y > 0) { this.crush(x + t.x, y + t.y, 0); this.set(x + t.x, y + t.y, T, t.k); this.emit('set', x + t.x, y + t.y); }
      } else if (t.m >= st) { t.m -= st; t.y++; for (const [x, y] of t.c) if (y + t.y > 0) this.crush(x + t.x, y + t.y, 1); }
    }
    if (this.tet.some(t => t.done)) {
      this.tet = this.tet.filter(t => !t.done);
      for (let y = GH - 2; y > 0; y--) {
        let full = 1; for (let x = 1; x < 14; x++) if (!this.at(x, y)) full = 0;
        if (!full) continue;
        this.stat.lines++; this.emit('line', 7, y); this.emit('banner', 0, 0, 'РЯД СГОРЕЛ!');
        for (let q = y; q > 0; q--) for (let x = 1; x < 14; x++) if (q > 1) this.set(x, q, this.g[I(x, q - 1)], this.v[I(x, q - 1)]); else this.set(x, q, F);
        this.b.forEach(b => b.fl = null);
        for (const a of this.a) if (a.hp > 0) this.warpFree(a); // shifted rows push people out
        for (const h of this.a) if (!h.bot && h.hp > 0) { this.award(h, 100, 'РЯД!', h.x, h.y, 'c'); }
        this.it = this.it.filter(i => !this.at(i.x, i.y)); this.b = this.b.filter(b => !this.at(rd(b.x), rd(b.y))); y++;
      }
    }
  }
  landing(t) { // how many rows this piece still has to go
    let n = 0; const ok = k => t.c.every(([x, y]) => { const Y = y + t.y + k; return Y < 1 || (this.inside(x + t.x, Y) && !this.at(x + t.x, Y)); });
    while (n < GH + 5 && ok(n + 1)) n++; return n;
  }
  tetPos(t) { return t.y - .5 + t.m / tetStep(t); }
  drift(dt) { // a guest keeps blocks and the snake moving between two snapshots
    if (this.cd > 0) return; const f = this.fallRate();
    for (const p of this.pc) p.t = Math.min(p.T, p.t + dt * f);
    for (const t of this.tet) { const st = tetStep(t); t.m += dt * this.sp; if (!this.landing(t)) t.m = Math.min(t.m, st / 2); else if (t.m > st) { t.m -= st; t.y++; } }
    if (this.sn) this.sn.p = Math.min(this.sn.m, this.sn.p + dt * (.85 + this.sp * .15));
  }
  crush(x, y, down) {
    for (const a of this.a) if (a.hp > 0 && abs(a.x - x) < .7 && abs(a.y - y) < .7) {
      if (down && !this.blocked(a, rd(a.x), y + 1)) { this.warp(a, rd(a.x), y + 1); if (a.inv <= 0) this.emit('stop', a.x, a.y); }
      else { const s = [1, -1].map(d => rd(a.x) + d).find(q => this.free(q, y) && a.inv > 0); if (s) this.warp(a, s, y); else { this.hurt(a, 'block', -1); if (a.hp > 0) { const c = this.safeCell(); if (c) this.warp(a, c[0], c[1]); } } }
    }
    this.b.forEach(b => { if (!b.fl && rd(b.x) === x && rd(b.y) === y) b.t = Math.min(b.t, .05); });
    this.it = this.it.filter(i => i.x !== x || i.y !== y); this.tr = this.tr.filter(i => i.x !== x || i.y !== y);
  }
  snakeStep(dt) {
    let sn = this.sn;
    if (this.it.filter(i => i.k === 'fruit').length < 3) { const c = this.safeCell(); if (c) this.dropItem(c[0], c[1], 'fruit'); } // there is always food around
    if (!sn) { if (this.sudden) return; if ((this.snT -= dt) < 0) { const c = this.safeCell(); if (c && !this.a.some(a => abs(a.x - c[0]) + abs(a.y - c[1]) < 4)) { this.sn = { s: [c, c, c], p: 0, m: .3, hp: 6, grow: 3, belly: 0 }; this.emit('banner', 0, 0, 'ЗМЕЯ ВЕРНУЛАСЬ'); } else this.snT = 1; } return; }
    if (sn.hurt > 0) sn.hurt -= dt;
    if (sn.belly > 0 && (sn.belly -= dt) <= 0) { this.emit('boom', sn.s[0][0], sn.s[0][1], 'classic', 2); sn.hurt = 0; this.cutSnake(Math.max(2, sn.s.length - 3), sn.bo); if (!this.sn) return; }
    if ((sn.p += dt) < sn.m) return; sn.p = 0;
    const [hx, hy] = sn.s[0];
    // plain snake: always after the nearest fruit, shortest way, around walls, crates and itself
    const solid = (x, y, tail) => this.at(x, y) || this.cartAt(x, y) || sn.s.slice(0, tail ? -1 : undefined).some(s => s[0] === x && s[1] === y);
    const from = new Int16Array(N).fill(-1), q = [I(hx, hy)]; from[q[0]] = q[0]; let goal = -1;
    for (let h = 0; h < q.length && goal < 0; h++) for (let d = 0; d < 4; d++) {
      const x = q[h] % GW + DX[d], y = (q[h] / GW | 0) + DY[d], n = I(x, y); if (from[n] >= 0 || solid(x, y, 1)) continue;
      from[n] = q[h]; q.push(n); if (this.it.some(i => i.k === 'fruit' && i.x === x && i.y === y)) { goal = n; break; }
    }
    let best = null;
    if (goal >= 0) { while (from[goal] !== I(hx, hy)) goal = from[goal]; best = { x: goal % GW, y: goal / GW | 0 }; }
    else for (let d = 0; d < 4; d++) { // no way to food: wander where there is room, chew through a crate only when boxed in
      const x = hx + DX[d], y = hy + DY[d], c = this.at(x, y); if (c === H || c === D || c === X || (solid(x, y, 1) && !c) || this.cartAt(x, y)) continue;
      let room = 0; for (let e = 0; e < 4; e++) if (!solid(x + DX[e], y + DY[e])) room++;
      const sc = room - (c ? 5 : 0) + (d === sn.d ? .8 : 0) + Math.random(); if (!best || sc > best.sc) best = { sc, x, y };
    }
    if (!best) { if (sn.s.length > 3) sn.s.pop(); sn.s.reverse(); return; }
    const { x, y } = best; sn.d = DX.findIndex((q, i) => hx + q === x && hy + DY[i] === y);
    if (this.at(x, y)) { this.emit('brk', x, y, this.at(x, y), this.v[I(x, y)]); this.set(x, y, F); }
    const b = this.bombAt(x, y); if (b) { this.b.splice(this.b.indexOf(b), 1); sn.belly = .7; sn.bo = b.o; this.emit('txt', x, y, 'НЯМ?', 'g'); }
    const i = this.it.findIndex(i => i.x === x && i.y === y); if (i >= 0) { const f = this.it.splice(i, 1)[0]; if (f.k === 'fruit') { sn.grow += 2; this.emit('txt', x, y, 'НЯМ!', 'g'); } this.emit('pick', x, y); }
    sn.s.unshift([x, y]); if (sn.grow > 0 && sn.s.length < 45) sn.grow--; else sn.s.pop();
    sn.m = Math.max(.19, .3 - sn.s.length * .003);
    for (const a of this.a) if (a.hp > 0 && abs(a.x - x) < .75 && abs(a.y - y) < .75) { this.hurt(a, 'snake', -1); if (a.hp > 0) this.eject(a); }
  }
  eject(a) { const x = rd(a.x), y = rd(a.y); if (!this.snakeAt(x, y)) return; let best; for (let j = 1; j < GH - 1; j++) for (let i = 1; i < GW - 1; i++) if (this.free(i, j)) { const d = abs(i - x) + abs(j - y); if (!best || d < best[2]) best = [i, j, d]; } if (best) this.warp(a, best[0], best[1]); }
  garden(a, x, y) { // carrots leave holes, plates rise behind whoever crosses them, the target pays for a clean garden
    const n = I(x, y), b = this.bed[n], on = abs(a.x - x) + abs(a.y - y) < .45;
    if (a.plate !== undefined && a.plate !== n) { if (this.bed[a.plate] === PLATE) { this.bed[a.plate] = SPIKE; this.bedT[a.plate] = { t: 3.5, o: a.id }; this.emit('snap', a.plate % GW, a.plate / GW | 0); } a.plate = undefined; }
    if (!on) return;
    if (b === PLATE) a.plate = n;
    if (b === SPIKE && a.inv <= 0) this.hurt(a, 'trap', this.bedT[n] ? this.bedT[n].o : -1);
    if (a.bot || a.hp <= 0) return;
    if (b === CAR) { this.bed[n] = HOLE; this.stat.carrots++; this.award(a, 50, '', x, y, 'o'); this.emit('pick', x, y); }
    if (b === GOAL1) {
      this.bed[n] = GOAL0; this.stat.target++; a.sh = 1; this.award(a, 300, 'В ЯБЛОЧКО', x, y, 'g'); this.emit('banner', 0, 0, 'УРОЖАЙ СОБРАН'); this.emit('win');
      for (let j = 1; j < GH - 1; j++) for (let i = 1; i < GW - 1; i++) if (GARDEN[j][i] === 'c' && !this.at(i, j)) { this.bed[I(i, j)] = CAR; this.emit('grow', i, j); }
    }
  }

  // ---------- rules ----------
  met(c) { const [k, v] = c, s = this.stat; if (k === 'dmg') return s.dmg <= v; if (k === 'time' || k === 'survive') return k === 'time' ? this.t <= v : this.t >= v; return s[k] >= v; }
  rules(dt) {
    if (this.md === 'tut') return this.schoolRules();
    const hum = this.a.filter(a => !a.bot), live = hum.filter(a => a.hp > 0), bots = this.a.filter(a => a.bot && a.hp > 0);
    if (this.md === 'vs') {
      if (this.modeRules(dt, hum, live, bots)) return;
      if (this.ph === 1 && this.t > 1) { this.ph = 2; for (let i = 0; i < this.bots; i++) { const l = BOTTIER[Math.min(2, this.lvl)]; this.addBot(this.lvl > 1 && Math.random() < .05 ? 'copy' : l[(i * (l.length > 5 ? 3 : 1) + (this.bseed || 0)) % l.length]); } this.had = this.bots; return; }
      if (this.t > this.limit * .55 && this.ph === 2) { this.ph = 3; this.sp *= [1.25, 1.35, 1.5, 1.5][this.lvl]; this.emit('banner', 0, 0, 'АРЕНА УСКОРЯЕТСЯ'); }
      if (this.t > this.limit && !this.sudden && this.gm === 'std') { this.sudden = 1; this.emit('banner', 0, 0, 'ВНЕЗАПНАЯ СМЕРТЬ'); this.fallT = 1 / AK; }
      if (this.demo) { if (this.t > 40 || bots.length < 2 && this.t > 3) this.over = { w: -1, t: 0 }; return; }
      if (hum.length > 1 ? live.length < 2 : (!live.length || (this.had && this.ph > 1 && !bots.length))) this.finish({ w: live.length ? live[0].slot : -1 });
      return;
    }
    const L = this.lv, crowd = this.mod === 'crowd' ? 2 : 0;
    if (this.ph === 1 && this.t > [14, 9, 5, 5][this.lvl]) { this.ph = 2; this.emit('banner', 0, 0, 'БОТЫ ИДУТ!'); }
    if (this.ph === 2 && this.t > [60, 45, 35, 30][this.lvl]) { this.ph = 3; this.sp *= [1.15, 1.3, 1.5, 1.5][this.lvl]; this.emit('banner', 0, 0, 'АРЕНА УСКОРЯЕТСЯ'); }
    const cap = this.ph === 1 ? 1 : this.ph === 4 ? 1 : (this.ph === 3 ? 4 : 3) - (this.lvl < 1 ? 1 : 0) + crowd + (hum.length > 1 ? 1 : 0) + (hum.length > 4 ? 3 : 0);
    if ((this.spawnT -= dt) < 0 && bots.length < cap) { this.spawnT = this.ph === 1 ? 2 : 3; this.addBot(this.ph === 1 ? L.b[0] : pick(L.b)); }
    if (!live.length) return this.finish({ ok: 0 });
    if (this.t > 200) return this.finish({ ok: 0, late: 1 });
    if (this.met(L.g) && this.ph < 4) {
      if (L.nofinal) return this.win();
      this.ph = 4; this.goalT = this.t; const e = this.addBot(pick(L.b), 1); this.boss = e ? e.id : 0; this.emit('banner', 0, 0, 'ФИНАЛ: БОСС!'); this.emit('boss');
    } else if (this.ph === 4 && !(this.by(this.boss) && this.by(this.boss).hp > 0)) this.win();
  }
  win() { const t = this.t; this.finish({ ok: 1, md: 1 + (this.met(this.lv.s) ? 2 : 0) + (this.met(this.lv.m) ? 4 : 0), T: rd(t) }); }
  finish(o) { for (const a of this.a) if (!a.bot && a.hp > 0 && !a.dm && this.t > 8 && (o.ok || o.w === a.slot)) this.award(a, 300, 'ИДЕАЛЬНО!', a.x, a.y - .5, 'g'); this.over = Object.assign({ t: 0 }, o); this.emit(o.ok || o.w >= 0 ? 'win' : 'lose'); }

  // ---------- snapshots (under 4 KB on the small arena, under 15 KB on the biggest) ----------
  pack() {
    const n = v => rd(v * 100), c = v => B36[v] || '0', self = this; let g = '';
    for (let i = 0; i < N; i++) g += String.fromCharCode(40 + this.g[i] * 8 + this.v[i]);
    const o = {
      ar: this.ar, th: this.th || '', md: this.md, mod: this.mod, li: this.li, t: n(this.t), cd: n(this.cd), ph: this.ph, sz: SZ, g, su: this.sudden, lm: this.limit, uid: this.uid,
      a: this.a.map(a => [a.id, a.bot ? BOTKEYS.indexOf(a.bot) : -1, a.slot, a.skin, n(a.x), n(a.y), a.dir, a.mv, a.hp, a.el | (a.tm & 15) << 2, (a.inv > 0) | a.sh << 1 | (a.gh > 0) << 2 | (a.cu > 0) << 3 | (a.fz > 0) << 4 | (a.mg > 0) << 5 | (a.gw && a.hp <= 0) << 6 | (a.gc > 0) << 7 | (a.rv ? 1 : 0) << 8 | (a.ck > 0) << 9 | (a.star > 0) << 10 | (a.kg ? 1 : 0) << 11 | (a.mt || 0) << 12 | (a.ic ? 1 : 0) << 15 | (a.mc > 0) << 16, a.tp].concat(a.bot ? [] : [a.sc, a.mb, a.r, rd(a.sp * 100), a.br, a.tn, BTYPES.indexOf(a.bt), a.st, Math.max(0, TOOLK.indexOf(a.tool)), a.pt || 0, rd(a.sty || 0), a.brk || 0])),
      b: this.b.map(b => [b.id, n(b.x), n(b.y), rd(b.t * 10), BTYPES.indexOf(b.k), rd((b.z || 0) * 10)]),
      f: this.f.slice(-150).map(f => c(f.x) + c(f.y) + f.s + Math.max(0, FKEYS.indexOf(f.k))).join(''),
      i: this.it.map(i => c(i.x) + c(i.y) + c(ITKEYS.indexOf(i.k)) + i.v).join(''),
      tr: this.tr.map(i => c(i.x) + c(i.y)).join(''), po: this.po.map(p => c(p[0]) + c(p[1]) + p[2]).join(''),
      ct: this.ct.map(i => [i.id, n(i.x), n(i.y)].concat(i.k ? [i.k, i.c || 0, i.v || 0] : [])), gm: this.gm, gd: this.gd.map(g => c(g.x) + c(g.y) + c(GKEYS.indexOf(g.k)) + g.d + (g.cd > 0 ? 1 : 0)).join(''), sm: this.sm.map(q => c(q.x) + c(q.y)).join(''),
      ev: [EVK.indexOf(this.evk), this.evp, n(this.evt), this.evd, EVK.indexOf(this.e2)], pa: this.party > 0 ? 1 : 0, s2: this.s2, pc: this.pc.map(p => [p.id, p.k + (p.soft === 1 ? 10 : 0), n(p.t), p.c.map(q => c(q[0]) + c(q[1])).join('')]), sp: n(this.sp),
      te: this.tet.map(t => [t.id, t.k, t.x, t.y, n(t.m), t.c.map(q => c(q[0]) + c(q[1])).join('')]),
      sn: this.sn && [n(this.sn.p), n(this.sn.m), this.sn.d || 0, this.sn.belly > 0 ? 1 : 0, this.sn.s.map(q => c(q[0]) + c(q[1])).join('')],
      bd: this.ar === 'carrot' ? this.bed.join('') : '', gl: this.ar === 'glass' ? this.gl.join('') : '', gs: this.gs.filter(q => !(q.t > 0)).map(q => [q.id, n(q.x), n(q.y)]), rw: this.rows.map(r => r.y), st: this.stat, ov: this.over,
      fx: this.fx.slice(SZ === 's' ? -16 : -30).map(f => [f.i, f.k, f.x, f.y, f.s, f.c])
    };
    return o;
  }
  unpack(o, mySlot) {
    if ((o.sz || 's') !== SZ || this.g.length !== N) { setSize(o.sz); this.g = new Uint8Array(N); this.v = new Uint8Array(N); this.bed = new Uint8Array(N); this.gl = new Uint8Array(N); }
    const p = s => parseInt(s, 36), pairs = s => (s.match(/../g) || []).map(q => [p(q[0]), p(q[1])]);
    Object.assign(this, { ar: o.ar, th: THEMES[o.th] ? o.th : '', md: o.md, mod: o.mod, t: o.t / 100, cd: o.cd / 100, ph: o.ph, sudden: o.su, limit: o.lm, gm: o.gm, evk: EVK[o.ev[0]] || '', evp: o.ev[1], evt: o.ev[2] / 100, evd: o.ev[3], e2: EVK[o.ev[4]] || '', party: o.pa, s2: o.s2, stat: o.st, over: o.ov, lv: o.li >= 0 ? LEVELS[o.li] : null, li: o.li, uid: o.uid });
    for (let i = 0; i < N; i++) { const q = o.g.charCodeAt(i) - 40; this.g[i] = q >> 3; this.v[i] = q & 7; }
    this.a = o.a.map(q => {
      let a = this.a.find(z => z.id === q[0]); const nw = !a; if (nw) a = { id: q[0], up: [], rx: q[4] / 100, ry: q[5] / 100, x: q[4] / 100, y: q[5] / 100, dir: q[6] };
      const fl = q[10]; Object.assign(a, { bot: q[1] < 0 ? '' : BOTKEYS[q[1]] || 'bomber', slot: q[2], skin: q[3], hp: q[8], el: q[9] & 3, tm: q[9] >> 2, inv: fl & 1, sh: fl >> 1 & 1, gh: fl >> 2 & 1, cu: fl >> 3 & 1, fz: fl >> 4 & 1, mg: fl >> 5 & 1, gw: fl >> 6 & 1, gc: fl >> 7 & 1, rv: fl >> 8 & 1, ck: fl >> 9 & 1, star: fl >> 10 & 1, kg: fl >> 11 & 1, mt: fl >> 12 & 7, ic: fl >> 15 & 1, mc: fl >> 16 & 1 });
      if (q.length > 12) Object.assign(a, { sc: q[12], mb: q[13], r: q[14], sp: q[15] / 100, br: q[16], tn: q[17], bt: BTYPES[q[18]] || 'classic', st: q[19], tool: TOOLK[q[20]] || 'trap', pt: q[21], sty: q[22], brk: q[23] });
      if (a.slot !== mySlot || a.bot || q[8] <= 0 || a.tp !== q[11] || a.fz) { a.x = q[4] / 100; a.y = q[5] / 100; a.dir = q[6]; a.mv = q[7]; }
      a.tp = q[11]; return a;
    });
    const keep = (old, l, f) => l.map(q => { const e = old.find(z => z.id === q[0]) || { id: q[0], rx: q[1] / 100, ry: q[2] / 100 }; e.x = q[1] / 100; e.y = q[2] / 100; f && f(e, q); return e; });
    this.b = keep(this.b, o.b, (e, q) => { e.t = q[3] / 10; e.k = BTYPES[q[4]] || 'classic'; e.z = q[5] / 10; e.fl = q[5] > 0; });
    this.ct = keep(this.ct, o.ct, (e, q) => { e.k = q[3] || 0; e.c = q[4]; e.v = q[5]; });
    this.gd = (o.gd.match(/.{5}/g) || []).map(q => ({ x: p(q[0]), y: p(q[1]), k: GKEYS[p(q[2])], d: +q[3], cd: +q[4], o: -1, tm: -1 })); this.sm = pairs(o.sm).map(([x, y]) => ({ x, y })); for (let i = 0; i < N; i++) { this.bed[i] = +o.bd[i] || 0; this.gl[i] = +o.gl[i] || 0; } this.gs = keep(this.gs, o.gs);
    this.f = (o.f.match(/..../g) || []).map(q => ({ x: p(q[0]), y: p(q[1]), s: +q[2], k: FKEYS[q[3]] || 'classic', t: .3 }));
    this.it = (o.i.match(/..../g) || []).map(q => ({ x: p(q[0]), y: p(q[1]), k: ITKEYS[p(q[2])] || 'fruit', v: +q[3], t: 1 }));
    this.tr = pairs(o.tr).map(([x, y]) => ({ x, y })); this.po = (o.po.match(/.../g) || []).map(q => [p(q[0]), p(q[1]), +q[2], 0]);
    this.sp = o.sp / 100; // small timing errors are blended away, big ones are taken as they are
    this.pc = o.pc.map(q => { const e = this.pc.find(z => z.id === q[0]), t = q[2] / 100; return { id: q[0], k: q[1] % 10, soft: +(q[1] > 9), t: e && abs(e.t - t) < .4 ? e.t + (t - e.t) * .2 : t, T: FALL_T, c: pairs(q[3]) }; });
    this.tet = o.te.map(q => { const t = { id: q[0], k: q[1], x: q[2], y: q[3], m: q[4] / 100, c: pairs(q[5]) }, e = this.tet.find(z => z.id === t.id), at = z => z.y + z.m / tetStep(z);
      if (e && abs(at(e) - at(t)) < 1) { const v = at(e) + (at(t) - at(e)) * .2; t.y = Math.floor(v); t.m = (v - t.y) * tetStep(t); } return t; });
    const hs = this.sn && this.sn.s[0].join(), hp = this.sn && this.sn.p; this.sn = o.sn && { p: o.sn[0] / 100, m: o.sn[1] / 100, d: o.sn[2], belly: o.sn[3], s: pairs(o.sn[4]) }; if (this.sn && hs === this.sn.s[0].join()) this.sn.p = hp + (this.sn.p - hp) * .2; this.rows = o.rw.map(y => ({ y, t: 1 }));
    this.fx = o.fx.map(q => ({ i: q[0], k: q[1], x: q[2], y: q[3], s: q[4], c: q[5] }));
  }
}
