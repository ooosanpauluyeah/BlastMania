// Rules of the newer arenas: breaking glass, ice cave, winter village, Halloween and Easter
const SLEIGH = { xmas: ['ДЕД МОРОЗ!', 13], hween: ['ВЕДЬМА С КОНФЕТАМИ!', 14], easter: ['ПАСХАЛЬНЫЙ КРОЛИК!', 12], aero: ['ДЕЛЬФИН С ПОДАРКАМИ!', 15], station: ['ЧЕЛНОК С ГРУЗОМ!', 21] };
Object.assign(Game.prototype, {
  openCell(x, y, a, b, c, d) { for (let j = b; j <= d; j++) for (let i = a; i <= c; i++) if (i === x && j === y) return 1; return 0; },
  arenaInit() {
    const ar = this.ar, corner = (x, y) => starts(this.gm).slice(0, Math.max(4, (this.np || 0) + this.bots)).some(([a, b]) => abs(a - x) + abs(b - y) < 3);
    const patch = n => { for (let i = 0, q = 0; i < n * AK && q < 1200; q++) { const x = 1 + rnd(MX), y = 1 + rnd(MY); if (this.at(x, y) !== H && !corner(x, y) && !this.gdAt(x, y)) { this.set(x, y, F); this.addToy(x, y, 'ice'); i++; } } };
    if (ar === 'school') return this.schoolInit(); if (ar === 'cave') patch(14);
    if (ar === 'village') { const e = SZ === 's' ? 0 : SZ === 'm' ? 1 : 2; for (let y = CY - 1 - e; y < CY + 2 + e; y++) for (let x = CX - 2 - e; x < CX + 3 + e; x++) { this.set(x, y, F); this.addToy(x, y, 'ice'); } for (let i = 0; i < 4 * AK; i++) this.snowball(); }
    if (ar === 'pool') for (let i = 0; i < 4 * AK; i++) this.snowball();
    if (ar === 'pool' || ar === 'choc') for (let y = 1; y <= MY; y++) for (let x = 1; x <= MX; x++) { const w = this.v[I(x, y)]; if (this.at(x, y) === S) { this.set(x, y, F); if (this.belt(x, y) < 0) this.set(x, y, S, w); } }
    if (ar === 'choc') this.set(CX, CY, H, 6);
    if (ar === 'hween' || ar === 'ocean') this.gs = Array.from({ length: rd(1 + AK) }, (_, i) => ({ id: this.seq++, x: CX + (i >> 1) * 3 * (i & 2 ? 1 : -1), y: CY + (i & 1 ? 2 : -2), t: .1 }));
  },
  snowball() { for (let q = 0; q < 40; q++) { const x = 2 + rnd(MX - 2), y = 2 + rnd(MY - 2); if (this.at(x, y) !== H && this.at(x, y) !== D && !this.cartAt(x, y) && !this.bombAt(x, y) && !this.actAt(x, y) && !this.solidAt(x, y) && this.belt(x, y) < 0 && (x !== CX || y !== CY)) { this.set(x, y, F); this.ct.push({ id: this.seq++, x, y, vx: 0, vy: 0, o: -1, k: 3 }); return; } } },
  // ---------- glass ----------
  crack(x, y, t = 2.2) { const i = I(x, y); if (this.ar !== 'glass' || this.at(x, y) || this.gl[i] > 2) return; if (this.gl[i] === 2) { this.gt[i] = Math.min(this.gt[i], .9); return; } if (++this.gl[i] === 2) this.gt[i] = t; this.emit('crack', x, y); },
  hole(i) {
    const x = i % GW, y = i / GW | 0; delete this.gt[i]; if (this.g[i]) { this.gl[i] = 1; return; } this.gl[i] = 3; this.gh2.push([i, 13]); this.emit('shatter', x, y);
    this.it = this.it.filter(q => q.x !== x || q.y !== y || q.k === 'cup'); this.tr = this.tr.filter(q => q.x !== x || q.y !== y); this.po = this.po.filter(q => q[0] !== x || q[1] !== y); this.gd = this.gd.filter(q => q.x !== x || q.y !== y);
  },
  glassStep(dt) {
    const heal = this.md === 'run' || this.gm !== 'std', broken = this.gl.reduce((s, v) => s + (v === 3), 0);
    if ((this.glT = (this.glT === undefined ? this.warm() * .6 : this.glT) - dt) < 0) {
      this.glT = (heal ? 1.1 : Math.max(.34, 1.05 - this.t * .008)) / AK; const l = []; for (let y = 1; y <= MY; y++) for (let x = 1; x <= MX; x++) if (!this.at(x, y) && this.gl[I(x, y)] < 2) l.push([x, y]);
      if (l.length > 16 && !(heal && broken > 34 * AK)) { const c = pick(l); this.crack(c[0], c[1], 4); }
    }
    for (const a of this.a) if (a.hp > 0 && !(a.gh > 0)) { const x = rd(a.x), y = rd(a.y), i = I(x, y); if (a.gi !== i) { a.gi = i; if (this.gl[i] || Math.random() < .3) this.crack(x, y); } }
    for (const i in this.gt) if ((this.gt[i] -= dt) < 0) this.hole(+i);
    if (heal) { for (const h of this.gh2) h[1] -= dt; while (this.gh2.length && this.gh2[0][1] < 0) { const [i] = this.gh2.shift(); this.gl[i] = 0; this.emit('grow', i % GW, i / GW | 0); } }
    const over = o => { const x = rd(o.x), y = rd(o.y); return this.gl[I(x, y)] === 3 && !this.at(x, y) && abs(o.x - x) < .4 && abs(o.y - y) < .4; };
    for (const b of this.b) if (!b.fl && !b.st && over(b)) { b.gone = 1; this.emit('fall', b.x, b.y, 'b'); } if (this.b.some(b => b.gone)) this.b = this.b.filter(b => !b.gone);
    for (const c of this.ct) if (over(c)) { c.gone = 1; this.emit('fall', c.x, c.y, 'c'); } if (this.ct.some(c => c.gone)) this.ct = this.ct.filter(c => !c.gone);
    for (const a of this.a) if (a.hp > 0 && !(a.gh > 0) && !a.vx && !a.vy && over(a)) {
      if (this.over) continue; this.emit('fall', a.x, a.y, a.bot || 'h' + a.skin); if (a.bot && a.el < 2) { this.hurt(a, 'hole', a.kb || -1, 0, 1); continue; }
      this.hurt(a, 'hole', -1); if (a.hp > 0) { const c = this.safeCell(); if (c) { this.warp(a, c[0], c[1]); a.fz = 0; a.inv = Math.max(a.inv, 1.8); this.emit('txt', c[0], c[1] - .4, 'УПС!', 'w'); } else this.hurt(a, 'hole', -1, 0, 1); }
    }
  },
  // ---------- ice cave ----------
  caveStep(dt) {
    if (this.over || (this.icT = (this.icT === undefined ? 4 : this.icT) - dt) > 0) return; this.icT = Math.max(.75, 1.9 - this.t * .009) / AK; const live = this.a.filter(a => !a.bot && a.hp > 0);
    for (let n = 1 + rnd(2), q = 0; n > 0 && q < 30; q++) {
      const h = live.length && Math.random() < .4 && pick(live), x = h ? rd(h.x) + rnd(3) - 1 : 1 + rnd(MX), y = h ? rd(h.y) + rnd(3) - 1 : 1 + rnd(MY); if (!this.inside(x, y) || [H, D, X].includes(this.at(x, y)) || this.pc.some(p => p.c.some(c => c[0] === x && c[1] === y))) continue;
      this.pc.push({ id: this.seq++, k: 5, c: [[x, y]], t: 1.2, T: FALL_T, soft: 2 }); n--;
    }
  },
  icicle(x, y) { // shatters on the floor, breaks a crate, hurts whoever stands there
    const c = this.at(x, y); this.emit('icebrk', x, y); if (c === S || c === B || c === T) { this.v0 = this.v[I(x, y)]; this.emit('brk', x, y, c, this.v0); this.set(x, y, F); if (Math.random() < .3) this.dropItem(x, y); }
    for (const a of this.a) if (a.hp > 0 && a.el < 2 && abs(a.x - x) < .6 && abs(a.y - y) < .6) this.hurt(a, 'icicle', -1);
  },
  // ---------- village ----------
  ballStep(dt) { if ((this.sbT = (this.sbT === undefined ? 12 : this.sbT) - dt) < 0) { this.sbT = 10 / AK; if (this.ct.filter(c => c.k === 3).length < 4 * AK) this.snowball(); } },
  villageStep(dt) {
    this.ballStep(dt);
    if (this.gm !== 'race' && (this.crT = (this.crT === undefined ? 9 : this.crT) - dt) < 0) { // a door opens and the villagers hand out treats
      this.crT = 17 / Math.sqrt(AK); const l = []; for (let y = 2; y < MY; y++) for (let x = 2; x < MX; x++) if (this.at(x, y) === H) { const n = [0, 1, 2, 3].map(d => [x + DX[d], y + DY[d]]).filter(c => this.free(c[0], c[1])); if (n.length > 1) l.push([x, y, n]); }
      if (!l.length) return; const [x, y, n] = pick(l); this.emit('carol', x, y); this.emit('banner', 0, 0, 'КОЛЯДКИ!'); n.slice(0, 3).forEach((c, i) => this.dropItem(c[0], c[1], i ? undefined : 'fruit'));
    }
  },
  // ---------- Halloween ----------
  ghostStep(dt) {
    if (this.t > 60 && !this.gs3) { this.gs3 = 1; this.gs.push({ id: this.seq++, x: CX, y: CY, t: 0 }); }
    for (const q of this.gs) {
      if (q.t > 0) { q.t -= dt; continue; } if (this.over) continue;
      const h = this.a.filter(a => !a.bot && a.hp > 0 && !(a.cu > 0)).sort((a, b) => Math.hypot(a.x - q.x, a.y - q.y) - Math.hypot(b.x - q.x, b.y - q.y))[0], dx = h ? h.x - q.x : CX - q.x, dy = h ? h.y - q.y : CY - q.y, l = Math.hypot(dx, dy) || 1, w = Math.sin(this.t * 2 + q.id) * .8, v = 1.15 * dt;
      q.x = Math.max(1, Math.min(MX, q.x + (dx / l - dy / l * w) * v)); q.y = Math.max(1, Math.min(MY, q.y + (dy / l + dx / l * w) * v));
      if (h && l < .6 && h.inv <= 0 && !(h.star > 0)) { h.cu = 4; const sea = this.ar === 'ocean'; this.emit(sea ? 'sting' : 'boo', h.x, h.y); this.emit('txt', h.x, h.y - .4, sea ? 'ЖЖЖ!' : 'БУ!', 'p'); q.x = h.x > CX ? 1 : MX; q.y = h.y > CY ? 1 : MY; q.t = 2; continue; }
      const f = this.f.find(f => abs(f.x - q.x) < .7 && abs(f.y - q.y) < .7); if (f) { this.emit('poof', q.x, q.y); this.award(this.by(f.o), 80, this.ar === 'ocean' ? 'ЛОПНУЛА!' : 'ИЗГНАН!', q.x, q.y, 'p'); this.dropItem(rd(q.x), rd(q.y), 'fruit'); q.t = 8; q.x = pick([1, MX]); q.y = pick([1, MY]); }
    }
  },
  // ---------- hills, sweets and chocolate ----------
  meadowStep(dt) { // the windmills speed up and blow everybody one way
    if (this.demo || this.over || this.evk || (this.mwT = (this.mwT === undefined ? 9 : this.mwT) - dt) > 0) return;
    this.mwT = 12; this.evk = 'wind'; this.evp = 0; this.evt = 1.8; this.evd = rnd(4); this.emit('banner', 0, 0, 'ПОРЫВ ВЕТРА!'); this.emit('alarm');
  },
  candyStep(dt) {
    if (this.over || this.gm === 'race' || (this.cnT = (this.cnT === undefined ? 10 : this.cnT) - dt) > 0) return; this.cnT = 15;
    this.emit('banner', 0, 0, 'КОНФЕТНЫЙ ДОЖДЬ!'); for (let i = 0; i < 5 * AK; i++) { const c = this.safeCell(); if (c) { this.dropItem(c[0], c[1], i % 5 ? 'fruit' : undefined); this.emit('land', c[0], c[1]); } }
  },
  chocStep(dt) { // the fountain in the middle spits chocolate around
    if (this.over || this.at(CX, CY) !== H || (this.cfT = (this.cfT === undefined ? 7 : this.cfT) - dt) > 0) return; this.cfT = 11; this.emit('goo', CX, CY - 1);
    for (let i = 0, q = 0; i < 6 * AK && q < 60; q++) { const x = CX + rnd(9) - 4, y = CY + rnd(9) - 4; if (this.inside(x, y) && !this.at(x, y) && !this.gdAt(x, y) && this.belt(x, y) < 0) { this.addToy(x, y, 'glue').w = 7; this.emit('goo', x, y, 1); i++; } }
  },
  stationStep(dt) { // gravity goes off for a while: everybody but bosses floats over crates, steel still stops
    for (const a of this.a) if (a.hp > 0 && a.el < 2 && !(a.gh > 0) && [S, B, T].includes(this.at(rd(a.x), rd(a.y)))) a.gh = .1; // nobody stays inside a crate
    if (this.evOn('zero')) for (const a of this.a) if (a.hp > 0 && a.el < 2) a.gh = Math.max(a.gh, .3);
    if (this.demo || this.over || this.evk || (this.zgT = (this.zgT === undefined ? 6 : this.zgT) - dt) > 0) return;
    this.zgT = 15; this.evk = 'zero'; this.evp = 0; this.evt = 1.8; this.emit('banner', 0, 0, 'НЕВЕСОМОСТЬ!'); this.emit('alarm');
  },
  arenaMore(dt) { const ar = this.ar; if (ar === 'station') this.stationStep(dt); else if (ar === 'meadow') this.meadowStep(dt); else if (ar === 'pool') this.ballStep(dt); else if (ar === 'ocean') this.ghostStep(dt); else if (ar === 'candy') { this.candyStep(dt); this.aeroStep(dt); } else if (ar === 'choc') { this.chocStep(dt); this.aeroStep(dt); }
    if (ar === 'glass') this.glassStep(dt); else if (ar === 'cave') this.caveStep(dt); else if (ar === 'village') this.villageStep(dt); else if (ar === 'hween') this.ghostStep(dt); else if (ar === 'aero') this.aeroStep(dt); }
});
