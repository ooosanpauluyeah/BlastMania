// Version 3 rules: toys you can kick, gadgets, new bombs, the chaos director, game modes
const TOOLK = TOOLS.map(t => t.k), GKEYS = [...TOOLS.map(t => t.k), 'btn'], SOLID = { mirror: 1, turret: 1 }, FKEYS = ['classic', 'pierce', 'ice', 'mega', 'chick'];
const RANKS = [0, 250, 600, 1200, 2100, 3400], RANKN = ['', 'БРОНЗА', 'СЕРЕБРО', 'ЗОЛОТО', 'АЛМАЗ', 'ХАОС'];
const rankOf = s => { let r = 0; while (r < 5 && s >= RANKS[r + 1]) r++; return r; };
const EVENTS = {
  rain: { n: 'БОМБОПАД', T: 5 }, fruit: { n: 'ФРУКТОВЫЙ ПИР', T: 1 }, wind: { n: 'БЕЗУМНЫЙ ВЕТЕР', T: 7 }, slip: { n: 'СКОЛЬЗКИЙ ПОЛ', T: 8 }, robots: { n: 'НАШЕСТВИЕ', T: 1 },
  twin: { n: 'ДВОЙНЫЕ БОМБЫ', T: 10 }, dark: { n: 'СВЕТ ПОГАС', T: 8 }, big: { n: 'БОЛЬШИЕ ГОЛОВЫ', T: 10 }, tiny: { n: 'МЕЛКИЙ МИР', T: 10 }, flip: { n: 'ВСЁ НАОБОРОТ', T: 6 }, zero: { n: 'НЕВЕСОМОСТЬ', T: 6 }
};
const EVK = Object.keys(EVENTS);
const BOSSES = [['hunter', 'ТАРАН'], ['bomber', 'БОМБИЛА'], ['fatso', 'БУЛЬДОЗЕР'], ['saboteur', 'ХАОС-МАСТЕР']];

Object.assign(Game.prototype, {
  // ---------- gadgets ----------
  gdAt(x, y, k) { return this.gd.find(g => g.x === x && g.y === y && (!k || g.k === k)); },
  solidAt(x, y) { return this.gd.find(g => g.x === x && g.y === y && SOLID[g.k]); },
  addToy(x, y, k, d = 0, o = -1, tm = -1) { this.gd = this.gd.filter(g => g.x !== x || g.y !== y); const g = { x, y, k, d, o, tm, t: 0, n: 0 }; this.gd.push(g); return g; },
  presets() { // every shop floor has a few toys of its own
    const want = this.lvl < 1 ? [] : { market: ['spring', 'spring', 'btn'], fall: ['spring', 'btn'], snake: ['spring', 'spring', 'btn'], mech: ['fan', 'fan', 'mirror', 'btn'], glass: ['spring', 'spring', 'spring'], cave: ['spring', 'btn'], village: ['spring', 'btn'], hween: ['spring', 'btn', 'fan'], easter: ['spring', 'spring', 'btn'], aero: ['spring', 'fan', 'btn'], meadow: ['spring', 'spring', 'btn'], ocean: ['spring', 'mirror', 'btn'], pool: ['spring', 'spring', 'btn'], candy: ['spring', 'spring', 'btn'], choc: ['spring', 'fan', 'btn'], station: ['fan', 'spring', 'mirror', 'btn'] }[this.ar] || []; if (this.gm === 'chain') want.push('btn'); for (let i = want.length * (AK - 1) * .7 | 0; i > 0; i--) want.push(pick(want));
    for (const k of want) for (let q = 0; q < 40; q++) {
      const x = 3 + rnd(GW - 6), y = 2 + rnd(GH - 4); if (this.at(x, y) === H || this.at(x, y) === X || this.gdAt(x, y) || this.cartAt(x, y) || this.snakeAt(x, y) || this.belt(x, y) >= 0 || this.po.some(p => p[0] === x && p[1] === y) || (x === CX && y === CY)) continue;
      this.set(x, y, F); this.addToy(x, y, k, rnd(4)); break;
    }
  },
  place(a) { // the player's own gadget; the fifth one replaces the oldest
    const x = rd(a.x), y = rd(a.y), sx = x + DX[a.dir], sy = y + DY[a.dir], k = a.tool, [px0, py0] = SOLID[k] ? [sx, sy] : [x, y];
    if (this.gdAt(px0, py0) || this.at(px0, py0) || (SOLID[k] && (!this.free(px0, py0) || this.actAt(px0, py0)))) return;
    a.tn--; const mine = this.gd.filter(g => g.o === a.id); if (mine.length > 3) this.gd.splice(this.gd.indexOf(mine[0]), 1);
    const g = this.addToy(px0, py0, k, a.dir, a.id, a.tm); if (k === 'spring') { g.hold = a.id; } this.emit('build', px0, py0);
  },
  leap(a, d, n = 3) { // spring: over whatever stands in the way
    const x = rd(a.x), y = rd(a.y); let to = null; for (let i = n; i > 0 && !to; i--) { const X = x + DX[d] * i, Y = y + DY[d] * i; if (this.inside(X, Y) && this.free(X, Y)) to = [X, Y]; }
    if (!to) return 0; this.emit('leap', a.x, a.y, a.id, to[0] + ',' + to[1]); this.warp(a, to[0], to[1]); a.inv = Math.max(a.inv, .45); return 1;
  },
  fly(b, d, n, z) { // send a bomb through the air to the first free cell n steps away
    const x = Math.max(1, Math.min(MX, rd(b.x))), y = Math.max(1, Math.min(MY, rd(b.y))); let to = null;
    for (let i = n; i < GW && !to; i++) { const X = x + DX[d] * i, Y = y + DY[d] * i; if (!this.inside(X, Y)) break; if (this.free(X, Y)) to = [X, Y]; }
    for (let i = n - 1; i > 0 && !to; i--) { const X = x + DX[d] * i, Y = y + DY[d] * i; if (this.inside(X, Y) && this.free(X, Y)) to = [X, Y]; }
    if (!to) return 0; const l = abs(to[0] - b.x) + abs(to[1] - b.y); b.fl = { x0: b.x, y0: b.y, x1: to[0], y1: to[1], t: 0, T: .2 + .07 * l, h: z }; b.vx = b.vy = 0; b.bo = null; return 1;
  },
  fanCells(g) { const out = []; for (let i = 1; i < 6; i++) { const x = g.x + DX[g.d] * i, y = g.y + DY[g.d] * i; if (this.at(x, y) || this.solidAt(x, y)) break; out.push([x, y]); } return out; },
  gadgets(dt) {
    for (const g of [...this.gd]) {
      g.t += dt; if (g.cd > 0) g.cd -= dt;
      const near = this.a.find(a => a.hp > 0 && abs(a.x - g.x) + abs(a.y - g.y) < .4), b = this.b.find(b => !b.fl && !b.st && abs(b.x - g.x) + abs(b.y - g.y) < .4), c = this.ct.find(c => abs(c.x - g.x) + abs(c.y - g.y) < .4);
      if (g.k === 'spring') {
        if (g.hold && !(near && near.id === g.hold)) g.hold = 0;
        if (b && (b.vx || b.vy)) { const d = b.vx ? (b.vx > 0 ? 1 : 3) : (b.vy > 0 ? 2 : 0); if (this.fly(b, d, 4, 2.2)) { g.cd = .3; this.emit('spring', g.x, g.y); } }
        else if (near && !(g.cd > 0) && !g.hold && near.fz <= 0) { const o = this.by(g.o); if (this.leap(near, near.dir)) { g.cd = .6; near.lastToy = g.o; if (o && near.bot && !o.bot) this.award(o, 30, 'ПРЫГ!', g.x, g.y, 'c'); } }
      }
      if (g.k === 'fan') for (const [x, y] of this.fanCells(g)) {
        const q = this.b.find(b => !b.fl && !b.st && !b.vx && !b.vy && rd(b.x) === x && rd(b.y) === y); if (q && this.free(x + DX[g.d], y + DY[g.d])) { q.vx = DX[g.d] * 4.5; q.vy = DY[g.d] * 4.5; q.kick = 1; q.from = I(x, y); }
        const c2 = this.cartAt(x, y); if (c2 && !c2.vx && !c2.vy && this.free(x + DX[g.d], y + DY[g.d])) { c2.vx = DX[g.d] * 4; c2.vy = DY[g.d] * 4; c2.o = g.o; c2.rem = 4; }
        if (g.t > .5) { const i = this.it.find(i => i.x === x && i.y === y); if (i && this.free(x + DX[g.d], y + DY[g.d]) && !this.it.some(j => j.x === x + DX[g.d] && j.y === y + DY[g.d])) { i.x += DX[g.d]; i.y += DY[g.d]; } }
      }
      if (g.k === 'fan' && g.t > .5) g.t = 0;
      if (g.k === 'turret') {
        if (g.t > 26) { g.done = 1; this.emit('brk', g.x, g.y, B); continue; }
        if (!(g.cd > 0)) for (let d = 0; d < 4 && !(g.cd > 0); d++) for (let i = 1; i < 7; i++) {
          const x = g.x + DX[d] * i, y = g.y + DY[d] * i; if (this.at(x, y) || this.solidAt(x, y)) break; const v = this.a.find(a => a.hp > 0 && a.tm !== g.tm && a.id !== g.o && a.inv <= 0 && rd(a.x) === x && rd(a.y) === y); if (!v) continue;
          g.d = d; g.cd = v.bot ? 2.4 : 3.2; this.emit('zap', g.x, g.y, '', x + ',' + y); if (v.bot) this.hurt(v, 'toy', g.o); else v.fz = Math.max(v.fz, .9); break;
        }
      }
      if (g.k === 'decoy' && g.t > 18) { g.done = 1; this.emit('brk', g.x, g.y, B); }
      if (g.k === 'btn' && !(g.cd > 0) && (near || b || c)) {
        g.cd = 14; const who = near && !near.bot ? near : this.by((b && b.o) || (c && c.o)), r = this.gm === 'chain' ? .9 : Math.random(); this.emit('snap', g.x, g.y); if (who && !who.bot) this.award(who, near ? 40 : 150, near ? 'ЩЁЛК!' : 'ГЕНИЙ АРЕНЫ', g.x, g.y, 'c');
        if (r < .3 && !PARTY(this.gm)) { this.party = 4.5; this.emit('banner', 0, 0, 'ТАНЦУЮТ ВСЕ!'); this.emit('party'); }
        else if (r < .65) { this.emit('banner', 0, 0, 'ПРИЗЫ!'); for (let i = 0; i < 5; i++) { const q = this.safeCell(); if (q) this.dropItem(q[0], q[1]); } }
        else { this.emit('banner', 0, 0, 'ВСЕ БОМБЫ В ПОЛЁТ!'); for (let i = 0; i < 4; i++) this.rainBomb(); for (const q of this.b) if (!q.fl && !q.st) this.fly(q, rnd(4), 3); }
      }
    }
    this.gd = this.gd.filter(g => !g.done);
  },
  // ---------- movement helpers shared by host and guest ----------
  steer(a, d, dt) { // reversed controls and slippery floor
    if (d >= 0 && (a.cu > 0) !== this.evOn('flip')) d = (d + 2) % 4;
    if (this.evOn('slip') || this.gdAt(rd(a.x), rd(a.y), 'ice')) { if (d >= 0) a.sl = .4; else if (a.sl > 0) { a.sl -= dt; d = a.dir; } } else a.sl = 0;
    return d;
  },
  drag(a, d, v, dt) { const x = rd(a.x), y = rd(a.y), n = this.blocked(a, x + DX[d], y + DY[d]), al = (a.x - x) * DX[d] + (a.y - y) * DY[d]; if (n && al >= 0) return; const q = n ? Math.min(v * dt, -al) : v * dt; a.x += DX[d] * q; a.y += DY[d] * q; },
  flow(a, dt) {
    const x = rd(a.x), y = rd(a.y), b = this.belt(x, y); if (b >= 0) { this.drag(a, b, 1.6, dt); if (!a.mv) { const q = b & 1 ? 'y' : 'x', m = 1.6 * dt; a[q] += Math.max(-m, Math.min(m, rd(a[q]) - a[q])); } } if (this.evOn('wind')) this.drag(a, this.evd, .9, dt);
    for (const g of this.gd) if (g.k === 'fan' && this.fanCells(g).some(c => c[0] === x && c[1] === y)) this.drag(a, g.d, 1.9, dt);
  },
  // ---------- kicking the furniture ----------
  kickBox(x, y, dx, dy, o, v = 7) {
    const k = this.at(x, y); if (![S, B, T].includes(k) || !this.free(x + dx, y + dy) || this.ct.length > 11 * AK) return 0;
    const vv = this.v[I(x, y)]; this.set(x, y, F); delete this.own[I(x, y)]; this.ct.push({ id: this.seq++, x, y, vx: dx * v, vy: dy * v, o, k: 1, c: k, v: vv }); this.emit('kick', x, y); return 1;
  },
  settle() { // a crate that stopped becomes part of the arena again
    for (const c of this.ct) if (c.k === 1 && !c.vx && !c.vy) { const x = rd(c.x), y = rd(c.y); if (this.at(x, y) || this.bombAt(x, y) || this.a.some(a => a.hp > 0 && abs(a.x - x) < .8 && abs(a.y - y) < .8)) { if (this.at(x, y)) c.done = 1; continue; } c.done = 1; this.set(x, y, c.c, c.v); this.it = this.it.filter(i => i.x !== x || i.y !== y); this.emit('set', x, y); }
    this.ct = this.ct.filter(c => !c.done);
  },
  tossed(dt) { // frozen bots slide like bowling balls
    for (const a of this.a) if (a.hp > 0 && (a.vx || a.vy)) {
      const v = [a.vx, a.vy]; this.slide(a, dt, () => { for (const q of this.a) if (q !== a && q.hp > 0 && q.id !== a.kb && abs(q.x - a.x) < .75 && abs(q.y - a.y) < .75) this.hurt(q, 'toss', a.kb); }, 1); a.nx = undefined; a.fz = Math.max(a.fz, .3);
      if (!a.vx && !a.vy && (v[0] || v[1])) { a.fz = 0; this.hurt(a, 'toss', a.kb); }
    }
  },
  // ---------- bombs with a character ----------
  bombKind(b, dt) {
    const o = this.by(b.o);
    if (b.st) { const v = this.by(b.st); if (v && v.hp > 0) { b.x = v.x; b.y = v.y; b.vx = b.vy = 0; } else { b.st = 0; b.x = rd(b.x); b.y = rd(b.y); } }
    else if (b.k === 'sticky') { const v = this.a.find(a => a.hp > 0 && a.id !== b.o && (!o || a.tm !== o.tm) && abs(a.x - b.x) + abs(a.y - b.y) < .95); if (v) { b.st = v.id; b.vx = b.vy = 0; this.emit('txt', v.x, v.y - .5, 'ЛИП!', 'g'); this.emit('stick', v.x, v.y); } }
    if (b.k === 'jump' && !b.vx && !b.vy && b.t > .35 && (b.hop = (b.hop === undefined ? .5 : b.hop) - dt) < 0) { b.hop = .4; const ds = [0, 1, 2, 3].filter(d => this.free(rd(b.x) + DX[d], rd(b.y) + DY[d])); if (ds.length) { this.fly(b, pick(ds), 1, .8); b.quiet = 1; } }
    if (b.k === 'boomer' && b.bo && !b.vx && !b.vy) { const [x, y] = b.bo; b.bo = null; if ((x !== rd(b.x) || y !== rd(b.y)) && this.free(x, y)) { b.fl = { x0: b.x, y0: b.y, x1: x, y1: y, t: 0, T: .25 + .06 * (abs(x - b.x) + abs(y - b.y)), h: 1.2 }; this.emit('throw', b.x, b.y); } }
    if (b.k === 'pull' && b.t < 1.1) { // iron, fruit and robots all come closer
      for (const a of this.a) if (a.bot && a.hp > 0) { const dx = b.x - a.x, dy = b.y - a.y, l = abs(dx) + abs(dy); if (l < 4 && l > .4) this.drag(a, abs(dx) > abs(dy) ? (dx > 0 ? 1 : 3) : (dy > 0 ? 2 : 0), 3.4, dt); }
      if (!b.pulled) { b.pulled = 1; this.emit('warp', b.x, b.y); for (const c of [...this.ct, ...this.b]) if (c !== b && !c.fl && !c.vx && !c.vy) { const dx = b.x - c.x, dy = b.y - c.y; if (abs(dx) + abs(dy) < 6 && (rd(dx) === 0) !== (rd(dy) === 0)) { c.vx = rd(dx) ? sgn(dx) * 6 : 0; c.vy = rd(dy) ? sgn(dy) * 6 : 0; c.rem = 5; if (c.o < 0 || c.o === undefined) c.o = b.o; } } }
    }
  },
  special(b) { // extra effect of the blast; returns true when there is no fire at all
    const x = rd(b.x), y = rd(b.y);
    if (b.k === 'cluster') for (let i = 0; i < 3; i++) { const c = { id: this.seq++, x, y, o: b.o, po: -1, t: .55 + i * .12, r: 1, k: 'classic', vx: 0, vy: 0, root: b.root || b.id, kick: b.kick }; if (this.fly(c, (b.id + i) % 4, 2, 1.6)) this.b.push(c); }
    if (b.k === 'smoke') { this.sm = this.sm.concat(this.around(x, y, 2.3).map(([X, Y]) => ({ x: X, y: Y, t: 6 }))).slice(-40); this.emit('puff', x, y); }
    if (b.k === 'foam') {
      this.emit('foam', x, y); for (const [X, Y] of this.around(x, y, Math.min(3, 1 + b.r / 2))) { const v = this.a.find(a => a.hp > 0 && abs(a.x - X) < .8 && abs(a.y - Y) < .8); if (v) { if (v.id !== b.o && v.fz <= 0) { v.fz = v.bot ? 2.6 : 1; v.ic = 1; } } else if (this.free(X, Y) && !this.gdAt(X, Y) && !this.it.some(i => i.x === X && i.y === Y)) this.set(X, Y, B, 1); }
      return 1;
    }
  },
  around(x, y, r) { const o = []; for (let j = -3; j < 4; j++) for (let i = -3; i < 4; i++) if (Math.hypot(i, j) <= r && this.inside(x + i, y + j) && this.at(x + i, y + j) !== H && this.at(x + i, y + j) !== D) o.push([x + i, y + j]); return o; },
  smokeAt(x, y) { return this.sm.some(s => s.x === x && s.y === y); },
  rainBomb() { const c = this.safeCell(); if (c) this.b.push({ id: this.seq++, x: c[0], y: c[1], o: -1, po: -1, t: .9, r: 1 + rnd(2), k: 'classic', vx: 0, vy: 0, fl: { x0: c[0], y0: c[1], x1: c[0], y1: c[1], t: 0, T: 1.4, dr: 1 } }); },
  // ---------- chaos director ----------
  evOn(k) { return this.evp === 1 && (this.evk === k || this.e2 === k); },
  director(dt) {
    if (this.party > 0) this.party -= dt; for (const s of this.sm) s.t -= dt; if (this.sm.length) this.sm = this.sm.filter(s => s.t > 0);
    if (!this.chaos && !this.evk || this.over || this.demo) return;
    if (!this.evk) { // gentle events first, wild ones later, and in the end two at once
      const h = this.heat(); if (h < 1) return; if (!this.evR) { this.evR = 1; this.evT = this.grow && this.lvl < 1 ? 1 : FIRSTEV[h]; } if ((this.evT -= dt) > 0) return; const l = this.events(); if (!l.length) return;
      this.evk = this.lastEv = pick(l); this.evp = 0; this.evt = 2.2; this.evd = rnd(4); const two = h > 2 && this.t > 60 && Math.random() < .6 && EVENTS[this.evk].T > 1 ? this.events().filter(k => EVENTS[k].T > 5 && k !== 'wind') : []; this.e2 = two.length ? pick(two) : '';
      this.emit('banner', 0, 0, EVENTS[this.evk].n + '!'); this.emit('alarm'); return;
    }
    this.evt -= dt;
    if (this.evOn('rain') && (this.rnT = (this.rnT || 0) - dt) < 0) { this.rnT = .42 / AK; this.rainBomb(); }
    if (this.evp && this.evk === 'wind' && (this.wdT = (this.wdT || 0) - dt) < 0) { this.wdT = .5; const d = this.evd; for (const o of [...this.b, ...this.ct]) if (!o.fl && !o.st && !o.vx && !o.vy && this.free(rd(o.x) + DX[d], rd(o.y) + DY[d])) { o.vx = DX[d] * 3; o.vy = DY[d] * 3; o.rem = 3; o.from = I(rd(o.x), rd(o.y)); } }
    if (this.evt > 0) return; if (this.evp) { this.evk = this.e2 = ''; this.evp = 0; this.evT = [30, 26, 18, 12][this.heat()] + rnd(8); return; }
    this.evp = 1; this.evt = EVENTS[this.evk].T; if (this.evk === 'fruit') for (let i = 0; i < 10 * AK; i++) { const c = this.safeCell(); if (c) this.dropItem(c[0], c[1], i % 10 ? 'fruit' : 'star'); }
    if (this.evk === 'robots') for (const k of ['panic', 'panic', pick(['fatso', 'grab'])]) this.addBot(k);
  },
  // ---------- modes ----------
  respawns() { return ['soccer', 'treasure', 'race', 'chain'].includes(this.gm); },
  comeback(a, dt) { if (a.left || this.over) return; if ((a.rs = (a.rs || 0) + dt) < 2) return; const c = this.safeCell(); if (!c) return; a.rs = 0; a.hp = 2; a.inv = 2.5; a.fz = a.ck = a.mt = 0; this.warp(a, c[0], c[1]); this.emit('spawn', c[0], c[1]); },
  leader() { const h = this.a.filter(a => !a.bot && !a.left).sort((p, q) => (q.pt || 0) - (p.pt || 0)); return h[0]; },
  modeStart() {
    const g = this.gm, hum = this.a.filter(a => !a.bot);
    if (g === 'soccer') { this.ct.push({ id: this.seq++, x: CX, y: CY, vx: 0, vy: 0, o: -1, k: 2, rem: 0 }); hum.forEach((a, i) => { a.tm = 1 + (i & 1); this.warp(a, a.tm === 1 ? 3 : GW - 4, CY + [0, -3, 3, -5, 5][i >> 1]); }); }
    if (g === 'chain') for (const a of hum) { a.mb = 8; a.r = 3; a.tn = 4; a.sp = 5; }
    if (g === 'boss') for (const a of hum) { a.tm = 1; a.hp = 3; a.mb = 3; }
    if (g === 'race') { this.it.push({ x: CX, y: CY, k: 'cup', t: 0, v: 0 }); for (const a of hum) { a.mb = 3; a.sp = 4.9; } }
    if (g === 'treasure') for (const a of hum) a.mb = 3;
  },
  modeRules(dt, hum, live, bots) { // true when the mode decides by itself how the round ends
    const g = this.gm, top = this.leader();
    if (g === 'std') return 0;
    if (!hum.some(a => !a.left)) { this.finish({ w: -1 }); return 1; }
    if (g === 'last') { this.ring(dt); return 0; }
    if (g === 'soccer') {
      const ball = this.ct.find(c => c.k === 2), size = Math.max({ s: 2, m: 3, l: 4 }[SZ], Math.ceil(hum.length / 2));
      for (const tm of [1, 2]) if (this.a.filter(a => a.tm === tm && a.hp > 0).length + hum.filter(h => h.tm === tm && h.hp <= 0 && !h.left).length < size && (this.spawnT -= dt) < 0) { this.spawnT = 1.5; const b = this.addBot(pick(['hunter', 'panic', 'fatso', 'engineer'])); if (b) { b.tm = tm; b.sb = 1; b.sp = 2.3; b.hp = 1; } }
      if (this.gT > 0) { if ((this.gT -= dt) <= 0 && ball) { Object.assign(ball, { x: CX, y: CY, vx: 0, vy: 0, rem: 0 }); for (const a of this.a) if (a.hp > 0 && abs(a.x - CX) + abs(a.y - CY) < 1.2) this.warp(a, CX + (a.tm === 1 ? -3 : 3), CY); } }
      else if (ball && (ball.x < .45 || ball.x > GW - 1.45)) {
        const t = ball.x > CX ? 0 : 1; this.s2[t]++; this.gT = 1.6; ball.vx = ball.vy = 0; const w = this.by(ball.o); if (w && !w.bot && w.tm === t + 1) this.award(w, 300, 'ГОЛ!', ball.x, ball.y, 'g'); this.emit('banner', 0, 0, 'ГОООЛ! ' + this.s2.join(':')); this.emit('goal', ball.x, ball.y);
        for (const a of hum) if (a.tm === t + 1) a.pt = (a.pt || 0) + 1;
      }
      if (Math.max(...this.s2) > 2 && !(this.gT > 0) || this.t > this.limit) { const w = this.s2[0] === this.s2[1] ? 0 : this.s2[0] > this.s2[1] ? 1 : 2, h = hum.find(a => a.tm === w && !a.left); this.finish({ w: h ? h.slot : -1, tx: w ? `${w === 1 ? 'Красные' : 'Синие'} победили ${this.s2.join(':')}` : `Ничья ${this.s2.join(':')}` }); }
      return 1;
    }
    if (g === 'treasure') {
      if (this.t > 1 && bots.length < this.bots && (this.spawnT -= dt) < 0) { this.spawnT = 4; this.addBot(pick(['thief', 'thief', 'panic', 'grab', 'bomber'])); }
      if ((this.gemT = (this.gemT === undefined ? 1 : this.gemT) - dt) < 0) { this.gemT = 5 / AK; const c = this.safeCell(); if (c && this.it.filter(i => i.k === 'gem').length < 6 * AK) this.dropItem(c[0], c[1], 'gem'); }
      if (this.t > 30) this.fallStep(dt * .8); if (this.t > 75) this.finish({ w: top.slot, tx: `Самоцветов: ${top.pt || 0}` }); return 1;
    }
    if (g === 'race') {
      if (this.t > 4 && bots.length < Math.min(2, this.bots) && (this.spawnT -= dt) < 0) { this.spawnT = 5; this.addBot(pick(['engineer', 'panic', 'grab'])); }
      if (this.cup) { const a = this.by(this.cup); this.finish({ w: a.slot, tx: `Кубок за ${this.t.toFixed(1)} с`, n: +this.t.toFixed(1) }); } else if (this.t > 90) this.finish({ w: -1, tx: 'Кубок никто не взял' }); return 1;
    }
    if (g === 'chain') {
      if ((this.spawnT -= dt) < 0) { this.spawnT = .7 / AK; const c = this.safeCell(); if (c && !this.actAt(c[0], c[1]) && !this.gdAt(c[0], c[1])) { this.set(c[0], c[1], S, 7); this.emit('grow', c[0], c[1]); } }
      if (this.t > 60) this.finish({ w: top.slot, tx: `Цепь из ${top.pt || 0} взрывов`, n: top.pt || 0 }); return 1;
    }
    if (g === 'boss') {
      if (!live.length) { this.finish({ w: -1, tx: `Боссов побеждено: ${this.bn}` }); return 1; }
      let b = this.by(this.boss); if (b && b.hp > 0) { this.bossStep(b, dt, live); return 1; }
      if (this.boss) { this.boss = 0; this.bn++; this.spawnT = 3; for (const k of ['heart', 'bomb', 'fire', undefined]) { const c = this.safeCell(); if (c) this.dropItem(c[0], c[1], k); } for (const q of bots) this.hurt(q, 'fire', -1, 0, 1); if (this.bn >= BOSSES.length) { this.finish({ w: top.slot, tx: `Все боссы за ${rd(this.t)} с`, n: rd(this.t) }); return 1; } }
      if ((this.spawnT -= dt) < 0) { const [k, n] = BOSSES[this.bn]; b = this.addBot(k, 1); if (b) { b.el = 2; b.hp = 5 + hum.length; b.r = 3; b.mb = 2; b.sp *= .9; b.ab = 3; b.inv = 2; this.boss = b.id; this.emit('banner', 0, 0, 'БОСС: ' + n); this.emit('boss'); } }
      return 1;
    }
    return 0;
  },
  bossStep(b, dt, live) {
    if (!b.rage && b.hp < 4) { b.rage = 1; b.sp *= 1.3; this.emit('banner', 0, 0, 'ВТОРАЯ ФАЗА!'); this.emit('alarm'); this.addBot('panic'); this.addBot(b.bot === 'bomber' ? 'bomber' : 'hunter'); }
    if ((b.ab -= dt) > 0 || b.fz > 0) return; b.ab = b.rage ? 3.2 : 4.6; const h = pick(live), x = rd(h.x), y = rd(h.y);
    if (b.bot === 'hunter') { this.rows.push({ y: Math.max(1, Math.min(MY, y)), t: 1.5 }); this.emit('warn', CX, y); this.emit('txt', b.x, b.y, 'ОГОНЬ!', 'r'); }
    if (b.bot === 'bomber') { for (let i = 0; i < (b.rage ? 5 : 3); i++) { const c = pick(this.around(x, y, 2.6).filter(c => this.free(c[0], c[1])).concat([[x, y]])); this.b.push({ id: this.seq++, x: b.x, y: b.y, o: b.id, po: -1, t: 1.2, r: 2, k: 'classic', vx: 0, vy: 0, fl: { x0: b.x, y0: b.y, x1: c[0], y1: c[1], t: 0, T: .8, h: 3 } }); } this.emit('throw', b.x, b.y); }
    if (b.bot === 'fatso') { const c = [[x, y], [x + 1, y], [x, y + 1], [x - 1, y], [x, y - 1]].filter(([X, Y]) => this.inside(X, Y) && this.at(X, Y) !== H && !this.pc.some(p => p.c.some(q => q[0] === X && q[1] === Y))).slice(0, b.rage ? 5 : 3); if (c.length) { this.pc.push({ id: this.seq++, k: rnd(7), c, t: .8, T: FALL_T, soft: 1 }); this.emit('warn', x, y); } }
    if (b.bot === 'saboteur') { if (!this.evk) { this.evk = pick(['flip', 'slip', 'wind', 'twin']); this.evp = 0; this.evt = 1.2; this.evd = rnd(4); this.emit('banner', 0, 0, EVENTS[this.evk].n + '!'); } for (let i = 0; i < 3; i++) this.rainBomb(); }
  },
  ring(dt) { // last cell: the floor closes in along a spiral
    if (this.t < 8) return; if (!this.spiral) { this.spiral = []; for (let r = 1; r < CY; r++) { const x0 = r, x1 = GW - 1 - r, y0 = r, y1 = GH - 1 - r; for (let x = x0; x <= x1; x++) this.spiral.push([x, y0]); for (let y = y0 + 1; y <= y1; y++) this.spiral.push([x1, y]); for (let x = x1 - 1; x >= x0; x--) this.spiral.push([x, y1]); for (let y = y1 - 1; y > y0; y--) this.spiral.push([x0, y]); } }
    if ((this.ringT = (this.ringT || 0) - dt) < 0 && this.spiral.length > 1) { this.ringT = 1.35; const c = this.spiral.splice(0, Math.min(rd(4 * AK), this.spiral.length - 1)).filter(([x, y]) => this.at(x, y) !== D); if (c.length) this.pc.push({ id: this.seq++, k: rnd(7), c, t: 0, T: FALL_T }); }
  }
});

// ---------- bots with a character ----------
function botExtra(G, a, cx, cy, dang, r, go, near) { // true when the special behaviour already chose a step
  const here = I(cx, cy), nb = r.q.filter(c => r.dist[c] === 1), any = l => { if (l.length) { go(pick(l)); return true; } a.wt = .2; return true; };
  if (a.ck > 0) return any(nb);
  if (a.sb) { // football brain: get behind the ball and kick it at the goal
    const b = G.ct.find(c => c.k === 2); if (!b || G.gT > 0) return any(nb.filter(c => dang[c] >= 99)); if (b.vx || b.vy) { a.wt = .12; return true; }
    const bx = rd(b.x), by = rd(b.y), main = a.tm === 1 ? 1 : 3, ds = abs(by - CY) < 2 ? [main] : [by < CY ? 2 : 0, main]; if (Math.random() < .2) ds.push(rnd(4));
    for (const d of ds) { const x = bx - DX[d], y = by - DY[d]; if (!G.inside(x, y)) continue; if (x === cx && y === cy) { if (!(a.kc > G.t)) { a.kc = G.t + 2.6; a.dir = d; a.mv = 1; G.push(a); a.mv = 0; } a.wt = .3; return true; } if (r.dist[I(x, y)] > 0) { go(I(x, y)); return true; } }
    return any(nb);
  }
  if (a.bot === 'panic') { const b = G.b.find(b => !b.fl && abs(b.x - cx) + abs(b.y - cy) < 4.5); if (b) { if (Math.random() < .12) G.emit('txt', a.x, a.y - .4, pick(['ААА!', 'МАМА!', 'БОМБА!']), 'w'); a.rush = 1; if (Math.random() < .55) return any(nb); } else a.rush = 0; }
  if (a.bot === 'fatso') for (let d = 0; d < 4; d++) {
    const x = cx + DX[d], y = cy + DY[d], h = G.a.find(h => !h.bot && h.hp > 0 && h.inv <= 0 && abs(h.x - x) + abs(h.y - y) < .7);
    if (h && a.cool <= 0 && G.free(x + DX[d], y + DY[d])) { a.cool = 2.2; a.dir = d; G.warp(h, x + DX[d], y + DY[d]); h.fz = Math.max(h.fz, .35); G.emit('txt', h.x, h.y, 'ПИХ!', 'r'); G.emit('kick', x, y); a.wt = .4; return true; }
    if (near && (near.x - cx) * DX[d] + (near.y - cy) * DY[d] > 1 && Math.random() < .5 && (G.bombAt(x, y) || G.cartAt(x, y) || G.kickBox(x, y, DX[d], DY[d], a.id))) { a.dir = d; a.mv = 1; G.push(a); a.mv = 0; a.wt = .3; return true; }
  }
  if (a.bot === 'grab' && !(a.flee > 0)) {
    let best = null; for (const b of G.b) { const o = G.by(b.o); if (b.fl || b.st || !o || o.bot || b.t < .7) continue; for (let d = 0; d < 4; d++) { const x = rd(b.x) + DX[d], y = rd(b.y) + DY[d], q = x === cx && y === cy ? 0 : G.inside(x, y) ? r.dist[I(x, y)] : -1; if (q >= 0 && q < 7 && (!best || q < best.q)) best = { q, b, c: I(x, y) }; } }
    if (best && best.q === 0) { const b = best.b; a.flee = 1.6; if (Math.random() < .25) { G.emit('txt', a.x, a.y - .4, 'ОЙ, ТИКАЕТ!', 'w'); return any(nb); } b.o = a.id; const d = near ? (abs(near.x - cx) > abs(near.y - cy) ? (near.x > cx ? 1 : 3) : near.y > cy ? 2 : 0) : rnd(4); a.dir = d; if (G.fly(b, d, near ? Math.max(2, Math.min(6, rd(abs(near.x - cx) + abs(near.y - cy)))) : 3, 1.6)) { G.emit('throw', cx, cy); G.emit('txt', a.x, a.y - .4, 'ЛОВИ!', 'r'); } a.wt = .2; return true; }
    if (best) { go(best.c); return true; }
  }
  if (a.bot === 'copy') { const h = G.a.filter(h => !h.bot && h.hp > 0)[0]; if (h) { if (a.cb === undefined) a.cb = h.lb; if (a.cb !== h.lb) { a.cb = h.lb; if (canFlee(G, a)) G.putBomb(a); return any(nb.filter(c => G.dang === null || dang[c] >= 99)); } if (h.mv) { const x = cx + DX[h.dir], y = cy + DY[h.dir], n = I(x, y); if (r.dist[n] === 1 && dang[n] >= 99) { go(n); return true; } } a.wt = .1; return dang[here] >= 99; } }
  return false;
}
