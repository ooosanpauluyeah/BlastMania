// Critters that hatch from eggs: ride one, use its trick, and it takes one hit for you
const PETS = {
  chili: { n: 'Перчик', d: 'дышит огнём на три клетки', sp: 1.1, cd: 3 }, peng: { n: 'Плюх', d: 'катится на пузе и сбивает всех', sp: 1.05, cd: 2.2 }, hippo: { n: 'Топтыш', d: 'топает: всё вокруг разлетается', sp: 1, cd: 3 },
  frog: { n: 'Квак', d: 'прыгает через стены', sp: 1.1, cd: 1.4 }, bee: { n: 'Жужа', d: 'летает над ящиками', sp: 1.12, cd: 7 }
};
const PETK = Object.keys(PETS), petOf = a => a.mt > 0 ? PETK[a.mt - 1] : '';
Object.assign(Game.prototype, {
  hatch(a, v) { a.mt = 1 + v % 5; a.mc = .3; const p = PETS[petOf(a)]; this.emit('hatch', a.x, a.y, a.mt); if (!a.bot) { a.sc += 20; this.emit('txt', a.x, a.y - .6, p.n.toUpperCase() + '! ЖМИ E', 'g'); } },
  petHit(a) { // the critter saves its rider and runs away
    const k = petOf(a); this.emit('bye', a.x, a.y, k); if (!a.bot) this.emit('txt', a.x, a.y - .5, 'ПОКА, ' + PETS[k].n.toUpperCase() + '!', 'w'); a.mt = 0; a.mc = 0; a.inv = 1.6; a.fz = 0;
  },
  petUse(a) {
    const k = petOf(a), d = a.dir, x = rd(a.x), y = rd(a.y); if (a.mc > 0) return;
    if (k === 'chili') {
      const root = 'm' + this.seq++; let n = 0; for (let i = 1; i < 4; i++) { const X = x + DX[d] * i, Y = y + DY[d] * i, c = this.at(X, Y); if (c === H || c === D || !this.inside(X, Y) || this.solidAt(X, Y)) break; n++; this.burn(X, Y, i === 3 || c ? 3 + d : d & 1 ? 1 : 2, { o: a.id, k: 'classic', root, life: .35, from: { x: a.x, y: a.y } }); if (c) break; }
      if (!n) return; a.inv = Math.max(a.inv, .5); this.emit('breath', x, y);
    }
    if (k === 'peng') {
      let X = x, Y = y; for (let i = 0; i < 6; i++) { const nx = X + DX[d], ny = Y + DY[d]; if (!this.inside(nx, ny) || !this.free(nx, ny)) break; X = nx; Y = ny; for (const v of this.a) if (v !== a && v.hp > 0 && (v.tm !== a.tm) && abs(v.x - X) < .8 && abs(v.y - Y) < .8) { if (v.bot) this.hurt(v, 'toss', a.id); else if (v.inv <= 0) v.fz = Math.max(v.fz, .8); } }
      const nx = X + DX[d], ny = Y + DY[d], b = this.bombAt(nx, ny), c = this.cartAt(nx, ny); let hit = 0;
      if (b) { b.vx = DX[d] * 8; b.vy = DY[d] * 8; b.o = a.id; b.kick = 1; b.from = I(nx, ny); hit = 1; } else if (c) { c.vx = DX[d] * 8; c.vy = DY[d] * 8; c.o = a.id; c.rem = 6; hit = 1; } else hit = this.kickBox(nx, ny, DX[d], DY[d], a.id);
      if (X === x && Y === y && !hit) return; this.emit('dash', a.x, a.y, a.id, X + ',' + Y); this.warp(a, X, Y); a.inv = Math.max(a.inv, .35);
    }
    if (k === 'hippo') {
      for (let e = 0; e < 4; e++) { const X = x + DX[e], Y = y + DY[e], b = this.bombAt(X, Y), c = this.cartAt(X, Y); if (b) { b.vx = DX[e] * 7.5; b.vy = DY[e] * 7.5; b.o = a.id; b.kick = 1; b.from = I(X, Y); } else if (c) { c.vx = DX[e] * 8; c.vy = DY[e] * 8; c.o = a.id; c.rem = 6; } else this.kickBox(X, Y, DX[e], DY[e], a.id); }
      for (const v of this.a) if (v !== a && v.hp > 0 && v.tm !== a.tm && v.el < 2 && v.inv <= 0 && abs(v.x - a.x) < 2.2 && abs(v.y - a.y) < 2.2) { v.fz = Math.max(v.fz, v.bot ? 1.8 : .7); v.ic = 0; }
      this.emit('stomp', x, y);
    }
    if (k === 'frog' && !this.leap(a, d, 3)) return;
    if (k === 'bee') { a.gh = Math.max(a.gh, 3.2); this.emit('buzz', x, y); }
    a.mc = PETS[k].cd;
  },
  eggs(dt) { // one egg shows up now and then
    if (this.md === 'tut' || this.heat() < 1 && this.ar !== 'easter') return;
    if (this.demo || this.over || this.gm === 'soccer' || this.gm === 'chain') return; if ((this.eggT = (this.eggT === undefined ? 9 : this.eggT) - dt) > 0) return; const E = this.ar === 'easter'; this.eggT = (E ? 13 : 30) / AK;
    if (this.it.filter(i => i.k === 'egg').length > (E ? 3 : 1) * AK - 1) return; const c = this.safeCell(); if (c) { this.dropItem(c[0], c[1], 'egg'); this.emit('spawn', c[0], c[1]); }
  }
});
