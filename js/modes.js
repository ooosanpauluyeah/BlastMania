// Version 3.9: two more ways to play. "Paint the floor": every blast colours what it reaches. "Hot bomb": touch somebody to get rid of it
Object.assign(GMODES, {
  paint: { n: 'Закрась пол', d: 'Арена чёрно-белая, взрывы красят её в твой цвет. У кого больше клеток, тот и победил. Когда людей двое и больше, у каждого два продолжения, потом выбываешь', need: 1 },
  hot: { n: 'Горячая бомба', d: 'Бомба тикает над головой. Коснись соперника, чтобы отдать её. Сразу вернуть её тебе нельзя', need: 3 }
});
const PARTY = gm => gm === 'paint' || gm === 'hot'; // modes where the bots are players like everybody else, with a seat of their own
MODEAR0.paint = ['market', 'mech', 'xmas']; MODEAR0.hot = ['market', 'mech', 'xmas', 'glass']; MODELIM.hot = 240; setSeason(SEA ? 1 : 0);
const PAINTC = ['#ff2f7d', '#25cf52', '#ffcb14', '#a63cf5', '#ff7a14', '#14d2ec', '#b4ee1a', '#e3182c', '#2f62ff', '#ffb08a'];
const GUIDE = { paint: ['Раскрась арену взрывами!', 'У кого больше клеток, тот победил'], hot: ['Бомба у тебя? Коснись другого!', 'У другого? Убегай!'] };
const CONTS = 2; // how many times a player comes back in the paint mode when there are at least two people; somebody alone always comes back
const HOTT = n => n > 5 ? 11 : n > 2 ? 14 : 16; // seconds on the fuse: the more players, the shorter

{ const P0 = Game.prototype, W = {}; for (const k of ['respawns', 'modeStart', 'modeRules', 'hurt', 'burn', 'speed', 'pack', 'unpack', 'drift', 'events', 'eggs', 'revive', 'comeback']) W[k] = P0[k];
  Object.assign(P0, {
    respawns() { return this.gm === 'paint' || W.respawns.call(this); },
    revive(a) { if (!PARTY(this.gm)) W.revive.call(this, a); },
    events() { const l = W.events.call(this); return PARTY(this.gm) ? l.filter(k => k !== 'robots' && k !== 'dark') : l; },
    eggs(dt) { if (this.gm !== 'hot') W.eggs.call(this, dt); },
    speed(a) { const v = W.speed.call(this, a), h = this.hot; return h && h.id === a.id ? v * (1.14 + .2 * Math.max(0, 1 - h.t / 12)) : h && h.g > 0 && h.from === a.id ? v * 1.25 : v; }, // whoever has just got rid of the bomb runs away faster
    // ---------- continues ----------
    ko() { return this.client ? !!this.koC : this.gm === 'paint' && this.a.filter(a => !a.bot && !a.left).length > 1; },
    comeback(a, dt) {
      if (this.gm !== 'paint') return W.comeback.call(this, a, dt); if (a.out) return this.ghost(a, dt); if (a.left || this.over) return;
      if (this.ko() && !(a.lf > 0)) { a.out = 1; this.drop(a.id, a.slot); this.emit('banner', 0, 0, a.name ? `${a.name.toUpperCase()} ВЫБЫВАЕТ` : 'ИГРОК ВЫБЫЛ'); return; }
      W.comeback.call(this, a, dt); if (a.hp > 0 && this.ko()) { a.lf--; this.emit('txt', a.x, a.y - .5, a.lf ? 'ЕЩЁ ПРОДОЛЖЕНИЙ: ' + a.lf : 'ПОСЛЕДНИЙ ШАНС!', 'r'); }
    },
    drop(id, slot) { delete this.who[id]; this.wash.push(slot + 1); this.emit('alarm'); }, // out of the round: the colour washes off and the floor is free for the others
    washing() { for (const c of this.wash) { const l = []; for (let i = 0; i < N; i++) if (this.pnt[i] === c) l.push(i); for (let q = Math.ceil(l.length / 20); q-- > 0;) this.pnt[l.splice(rnd(l.length), 1)[0]] = 0; if (!l.length) this.wash = this.wash.filter(q => q !== c); } },
    modeStart() {
      W.modeStart.call(this); if (!PARTY(this.gm)) return; const hum = this.a.filter(a => !a.bot), n = Math.min(10 - hum.length, Math.max(this.bots, hum.length < 2 ? 1 : 0)), kinds = ['hunter', 'bomber', 'engineer', 'panic', 'grab', 'thief', 'saboteur', 'fatso'];
      this.seats = []; const like = { hunter: 7, engineer: 4, bomber: 6, thief: 8, saboteur: 3, fatso: 1, panic: 2, grab: 5 }, used = hum.map(a => a.slot); // a bot paints in its own colour when nobody else has it
      for (let i = 0; i < n; i++) { const k = kinds[(i + (this.bseed || 0)) % kinds.length], s = [like[k], 9, 8, 7, 6, 5, 4, 3, 2, 1, 0].find(q => !used.includes(q)); used.push(s); this.seats.push({ s, k, id: 0, w: 0 }); }
      if (this.gm === 'paint') { this.pnt = new Uint8Array(N); this.who = {}; this.wash = []; for (const q of this.seats) q.lf = CONTS; for (const a of hum) { a.lf = CONTS; a.mb = 3; a.r = 3; this.who[a.id] = a.slot + 1; } }
    },
    joinBot(q) { // a bot takes its seat
      const b = this.addBot(q.k); if (!b) return; q.id = b.id; q.w = 0; b.slot = q.s; b.mt = 0; b.br = 0; b.tm = 20; b.r = 3; b.mb = this.gm === 'paint' ? 2 : 1; if (this.gm === 'paint' && this.ko()) b.hp = 2; b.sp = [3.3, 3.6, 3.9, 4.1][this.lvl]; if (this.who) this.who[b.id] = q.s + 1;
    },
    modeRules(dt, hum, live, bots) {
      if (!PARTY(this.gm)) return W.modeRules.call(this, dt, hum, live, bots);
      this.party = 0; if (!hum.some(a => !a.left)) { this.finish({ w: -1 }); return 1; }
      for (const q of this.seats) if (!q.out && !this.a.some(a => a.id === q.id)) { if (q.id && this.gm === 'hot') { q.out = 1; continue; } if (q.id && this.gm === 'paint' && !q.w && this.ko() && q.lf-- < 1) { q.out = 1; this.drop(q.id, q.s); this.emit('banner', 0, 0, `${BOTS[q.k].n.toUpperCase()} ВЫБЫЛ`); continue; } if (!q.id || (q.w += dt) > 2) this.joinBot(q); }
      if (this.gm === 'paint') this.paintRules(hum); else this.hotRules(dt, hum, live); return 1;
    },
    // ---------- paint ----------
    burn(x, y, s, q) { W.burn.call(this, x, y, s, q); const c = this.pnt && this.who && this.who[q.o]; if (c && this.inside(x, y) && this.at(x, y) !== H) this.pnt[I(x, y)] = c; },
    paintCount() { const c = new Array(10).fill(0); if (this.pnt) for (let i = 0; i < N; i++) if (this.pnt[i]) c[this.pnt[i] - 1]++; return c; },
    fade(a) { const c = a.slot + 1; let n = 0; for (let i = 0; i < N; i++) if (this.pnt[i] === c && Math.random() < .3) { this.pnt[i] = 0; n++; } if (n) this.emit('txt', a.x, a.y - .5, '-' + n, 'r'); },
    paintRules(hum) {
      for (const a of hum) if (a.left && !a.out) { a.out = 1; this.drop(a.id, a.slot); } if (this.wash.length) this.washing();
      const c = this.paintCount(), P = hum.filter(a => !a.out), Q = this.seats.filter(q => !q.out), on = P.map(a => a.slot).concat(Q.map(q => q.s)), last = on.length < 2 || !P.length; for (const a of hum) a.pt = a.out ? -1 : c[a.slot]; for (let i = 0; i < 10; i++) if (!on.includes(i)) c[i] = -1;
      if (!last && this.t < this.limit) { if (this.limit - this.t < 15 && !this.hurry) { this.hurry = 1; this.emit('banner', 0, 0, 'ОСТАЛОСЬ 15 СЕКУНД!'); this.emit('alarm'); } return; }
      const m = Math.max(...c), l = c.flatMap((v, i) => v === m ? [i] : []); if (!last && l.length > 1 && this.t < this.limit + 20) { if (!this.extra) { this.extra = 1; this.emit('banner', 0, 0, 'ПОРОВНУ! КТО ПЕРВЫЙ?'); } return; }
      const h = hum.find(a => a.slot === l[0] && !a.left), b = this.seats.find(q => q.s === l[0]); this.finish({ w: h ? h.slot : -1, n: h ? m : 0, tx: m < 0 ? 'Выбыли все' : h ? (last ? 'Остальные выбыли. ' : '') + `Закрашено клеток: ${m}` : b ? (P.length ? '' : 'Все игроки выбыли. ') + `${BOTS[b.k].n} закрасил больше всех: ${m}` : '', rows: this.seats.map(q => [q.k, c[q.s], q.s]) });
    },
    // ---------- hot bomb ----------
    players() { return this.a.filter(a => a.hp > 0 && a.slot >= 0); },
    hotRules(dt, hum, live) {
      const all = this.players(); if (this.t < 2.5) return;
      if (all.length < 2) return this.finish({ w: all.length && !all[0].bot ? all[0].slot : -1, tx: all.length && all[0].bot ? `Уцелел ${BOTS[all[0].bot].n}` : '' });
      if (!live.length || this.t > this.limit) return this.finish({ w: this.t > this.limit && live.length === 1 && all.length === 1 ? live[0].slot : -1, tx: live.length ? 'Время вышло' : '' });
      const h = this.hot, a = h && this.by(h.id);
      if (!h || !a || a.hp <= 0) { this.hot = null; if ((this.hotW = (this.hotW === undefined ? .5 : this.hotW) - dt) < 0) { const q = pick(all.filter(a => a.id !== this.hotL).concat(all.length < 3 ? all : [])); this.hot = { id: q.id, t: HOTT(all.length) + (this.hotN ? 0 : 3), cd: .8, from: 0, k: 0 }; this.hotN = 1; this.emit('hotgo', q.x, q.y, q.slot); } return; }
      h.t -= dt; h.cd -= dt; if (h.g > 0) h.g -= dt; if ((h.k -= dt) < 0) { h.k = h.t > 8 ? 1 : h.t > 4 ? .5 : .22; this.emit('tick'); }
      if (h.t <= 0) {
        this.hotL = a.id; this.hotW = 2; this.hot = null; this.emit('boom', a.x, a.y, 'mega', 2); this.emit('banner', 0, 0, a.bot ? `${BOTS[a.bot].n.toUpperCase()} ВЫБЫЛ` : a.name ? `${a.name.toUpperCase()} ВЫБЫВАЕТ` : 'БАБАХ!');
        W.hurt.call(this, a, 'hot', h.from, 0, 1); for (const q of all) if (q !== a && abs(q.x - a.x) + abs(q.y - a.y) < 2.5) this.shove(q, a.x, a.y); return;
      }
      if (h.cd > 0 || a.fz > 0) return; const near = all.filter(q => q !== a && Math.hypot(q.x - a.x, q.y - a.y) < .95), q = near.filter(q => !(h.g > 0 && q.id === h.from)).sort((p, q) => Math.hypot(p.x - a.x, p.y - a.y) - Math.hypot(q.x - a.x, q.y - a.y))[0]; if (!q) { if (near.length && !a.bot && !h.w) { h.w = 1; this.emit('txt', a.x, a.y - .5, 'ЕМУ ПОКА НЕЛЬЗЯ!', 'r'); } return; }
      h.id = q.id; h.from = a.id; h.cd = .7; h.w = 0; h.g = all.length > 2 ? 3.5 : 2; /* no giving it straight back */ q.fz = Math.max(q.fz, .55); q.star = 0; if (h.t < 2 && (h.x = (h.x || 0) + 1) < 3) h.t = 2; /* two late passes get a little more time, not more */ this.award(a, 50, 'ОТДАЛ!', a.x, a.y, 'g'); this.emit('hotgo', q.x, q.y, q.slot);
    },
    shove(a, x, y) { // nobody is hurt, the blast only throws people back
      if (a.inv > 0 || this.over) return; const dx = a.x - x, dy = a.y - y, cx = rd(a.x), cy = rd(a.y), X0 = a.x, Y0 = a.y, ds = [0, 1, 2, 3].sort((p, q) => DX[q] * dx + DY[q] * dy - DX[p] * dx - DY[p] * dy); let to = null;
      for (const d of ds.slice(0, 3)) { for (let i = 1; i < 3 && this.free(cx + DX[d] * i, cy + DY[d] * i); i++) to = [cx + DX[d] * i, cy + DY[d] * i]; if (to) break; }
      a.inv = 1.1; a.fz = Math.max(a.fz > 0 ? a.fz : 0, .35); if (to) { this.warp(a, to[0], to[1]); this.emit('shove', X0, Y0, a.id); } else this.emit('hit', a.x, a.y);
    },
    hurt(a, how, oid, root, hard) {
      if (this.gm === 'hot') { if (a.hp <= 0 || this.over) return; if (hard && this.at(rd(a.x), rd(a.y))) { const c = this.safeCell(); if (c) { this.warp(a, c[0], c[1]); a.inv = 1.5; a.fz = .6; this.emit('warp', c[0], c[1]); } return; } const o = how === 'fire' && this.blast; return this.shove(a, o ? o.x : a.x + rnds(1), o ? o.y : a.y + rnds(1)); }
      const was = a.hp; W.hurt.call(this, a, how, oid, root, hard); if (this.pnt && was > 0 && a.hp <= 0 && a.slot >= 0) this.fade(a);
    },
    flameHit0: P0.flameHit, flameHit(a, f) { this.blast = f.from ? { x: f.from.x, y: f.from.y } : null; this.flameHit0(a, f); },
    // ---------- network ----------
    pack() { const o = W.pack.call(this); if (this.gm === 'paint' && this.pnt) o.pn = Array.from(this.pnt, v => B36[v]).join(''), o.pl = this.ko() ? 1 : 0, o.lf = this.a.filter(a => !a.bot).map(a => B36[a.slot] + (a.out ? 'x' : a.lf)).join(''); if (this.hot) o.ho = [this.hot.id, rd(this.hot.t * 100), this.hot.from, Math.max(0, rd((this.hot.g || 0) * 100))]; return o; },
    unpack(o, s) { W.unpack.call(this, o, s); this.hot = o.ho ? { id: o.ho[0], t: o.ho[1] / 100, from: o.ho[2], g: o.ho[3] / 100 } : null; this.koC = o.pl; for (const q of (o.lf || '').match(/../g) || []) { const a = this.a.find(a => !a.bot && a.slot === parseInt(q[0], 36)); if (a) { a.out = q[1] === 'x' ? 1 : 0; a.lf = +q[1] || 0; } } if (o.pn) { if (!this.pnt || this.pnt.length !== N) this.pnt = new Uint8Array(N); for (let i = 0; i < N; i++) this.pnt[i] = parseInt(o.pn[i], 36) || 0; } else this.pnt = null; },
    drift(dt) { W.drift.call(this, dt); if (this.hot) { this.hot.t = Math.max(0, this.hot.t - dt); this.hot.g = Math.max(0, this.hot.g - dt); } }
  }); }

// ---------- bots ----------
function botMode(G, a, cx, cy, dang, r, go) { // true when the mode has already chosen a step
  const here = I(cx, cy), safe = r.q.filter(c => dang[c] >= 99), calm = c => { if (c < 0 || c === here) { a.wt = .15 + Math.random() * .15; return true; } go(c); if (dang[I(a.nx, a.ny)] < 99) { a.nx = cx; a.ny = cy; a.wt = .15; } return true; };
  if (a.ck > 0) return false;
  if (G.gm === 'paint') {
    const mine = a.slot + 1, gain = (x, y) => { let n = 0; for (const [i, j] of G.cells({ x, y, r: a.r, k: a.bt })) if (G.at(i, j) || G.pnt[I(i, j)] !== mine) n += G.pnt[I(i, j)] && G.pnt[I(i, j)] !== mine ? 1.3 : 1; return n; }, now = gain(cx, cy);
    if (a.cool <= 0 && now > (a.pw > 3 ? 1 : 4) && canFlee(G, a) && G.putBomb(a)) { a.pw = 0; a.cool = [2.6, 2, 1.4, 1][G.lvl] * (.8 + Math.random() * .5); G.dang = null; botPlan(G, a, cx, cy); return true; }
    if (a.cool <= 0) (a.nof = a.nof || {})[here] = G.t; // no way to run from a bomb here, try another place
    a.pw = (a.pw || 0) + 1; let best = -1, bs = -1e9; for (const c of safe.slice(0, 50)) { const s = gain(c % GW, c / GW | 0) - r.dist[c] * .7 + Math.random() * 1.5 - (a.nof && G.t - a.nof[c] < 4 ? 30 : 0); if (s > bs) { bs = s; best = c; } } return calm(best);
  }
  const h = G.hot, H1 = h && G.by(h.id); if (!H1) return false;
  const dig = (x, y) => { // no way through: blow up the crates on the way to somebody
    let best = -1, bs = 1e9; for (const c of safe) { if (a.nof && G.t - a.nof[c] < 5) continue; const X = c % GW, Y = c / GW | 0; for (let d = 0; d < 4; d++) if ([S, B, T].includes(G.at(X + DX[d], Y + DY[d]))) { const m = (abs(x - X - DX[d]) + abs(y - Y - DY[d])) * 2 + r.dist[c]; if (m < bs) { bs = m; best = c; } } }
    if (best === here && a.cool <= 0 && canFlee(G, a) && G.putBomb(a)) { a.cool = 1; G.dang = null; botPlan(G, a, cx, cy); return true; }
    if (best === here && a.cool <= 0 && !G.b.some(b => b.o === a.id)) { (a.nof = a.nof || {})[here] = G.t; a.wt = .05; return true; } // a bomb here would hit the bot itself, try another crate
    if (best < 0) for (const c of safe) { const m = abs(x - c % GW) + abs(y - (c / GW | 0)) + r.dist[c] * .1; if (m < bs) { bs = m; best = c; } } return calm(best); };
  if (H1 === a) { // chase the nearest, but not the one who has just passed it, and stay with the choice
    const all = G.players(); let t = null, bd = 1e9; for (const q of all) if (q !== a && !(h.g > .4 && q.id === h.from && all.length > 2)) { const c = r.dist[I(rd(q.x), rd(q.y))], d = (c < 0 ? 60 + abs(q.x - cx) + abs(q.y - cy) : c) + (q.id === h.from ? 5 : 0) - (q.id === a.ht ? 3 : 0); if (d < bd) { bd = d; t = q; } }
    if (!t) return false; a.ht = t.id; const c = I(rd(t.x), rd(t.y)); if (r.dist[c] < 0) return dig(rd(t.x), rd(t.y)); if (c === here) { a.wt = .05; return true; }
    const T = search(G, t, new Float32Array(N).fill(99)).dist; let to = -1, m = 1e9; for (let d = 0; d < 4; d++) { const n = I(cx + DX[d], cy + DY[d]); if (r.dist[n] !== 1 || T[n] < 0 || dang[n] < 99) continue; const s = T[n] + (n === a.hp0 ? 5 : 0); if (s < m) { m = s; to = n; } } // turning back costs extra, or two players dance around one block
    if (to < 0) { a.wt = .1; return true; } if (T[to] > T[here] && [0, 1, 2, 3].some(d => { const n = I(cx + DX[d], cy + DY[d]); return T[n] >= 0 && T[n] < T[here] && dang[n] < 99; })) { a.wt = .1; return true; } /* the blast ahead is about to end, wait here */ { a.nx = to % GW; a.ny = to / GW | 0; } a.hp0 = here; return true;
  }
  if (!G.hotD || G.hotD.n !== G.think) G.hotD = { n: G.think, d: search(G, H1, new Float32Array(N).fill(99)).dist };
  const D = G.hotD.d, far = c => D[c] < 0 ? 16 : Math.min(16, D[c]); if (a.cool <= 0 && (far(here) < 6 && Math.random() < .2 || r.q.length < 12) && canFlee(G, a) && G.putBomb(a)) { a.cool = 2.5; G.dang = null; botPlan(G, a, cx, cy); return true; }
  const open = c => D[c] < 0 || D[c] > r.dist[c] + 1; // the one with the bomb will not be there first
  if (a.hg >= 0 && a.hg !== here && G.t < a.hgT && r.dist[a.hg] > 0 && dang[a.hg] >= 99 && open(a.hg)) return calm(a.hg); // keep running to the chosen place instead of changing the mind every step
  if (far(here) > 8 && Math.random() < .5) { a.wt = .2; return true; }
  let best = -1, bs = -1e9; for (const c of safe) { if (r.dist[c] > 12) break; if (c !== here && !open(c)) continue; let ways = 0; for (let d = 0; d < 4; d++) if (!G.blocked(a, c % GW + DX[d], (c / GW | 0) + DY[d])) ways++; const s = far(c) * 1.2 - r.dist[c] * .5 + Math.min(3, ways) * 1.1 + Math.random() * 2.5 * (1.2 - G.lvl * .3); if (s > bs) { bs = s; best = c; } }
  if ((best < 0 || best === here) && far(here) < 4) { let m = -1e9; for (const c of safe) { const s = far(c) - r.dist[c] * .3; if (c !== here && s > m && D[firstStep(r, c)] > 1) { m = s; best = c; } } } // cornered: slip past
  a.hg = best; a.hgT = G.t + 2.5; return calm(best);
}

// ---------- pictures ----------
const PAINTA = (i, m, v) => memo('pnt' + i + '_' + m + '_' + v, 16, 16, g => { // m: which neighbours have the same colour (up, right, down, left)
  const c = rgbOf(PAINTC[i]), hex = (k, to) => `rgb(${blend(c, to, k).map(Math.round)})`, base = hex(.05, [255, 255, 255]), lite = hex(.5, [255, 255, 255]), deep = hex(.2, [40, 20, 110]), P = PP(g), u = m & 1, r = m >> 1 & 1, d = m >> 2 & 1, l = m >> 3 & 1, w = [[1, 0, 1, 2], [0, 1, 2, 1], [2, 1, 0, 1]][v % 3];
  P(base, [0, 0, 16, 16]); for (let q = 0; q < 4; q++) { if (!u) g.clearRect(q * 4, 0, 4, w[q]); if (!d) g.clearRect(q * 4, 16 - w[3 - q], 4, 2); if (!l) g.clearRect(0, q * 4, w[q], 4); if (!r) g.clearRect(16 - w[3 - q], q * 4, 2, 4); }
  const cut = (x, y, sx, sy) => { for (let q = 0; q < 4; q++) g.clearRect(sx > 0 ? x : x - 3 + q, sy > 0 ? y + q : y - q, 4 - q, 1); }; if (!u && !l) cut(0, 0, 1, 1); if (!u && !r) cut(15, 0, -1, 1); if (!d && !l) cut(0, 15, 1, -1); if (!d && !r) cut(15, 15, -1, -1);
  if (!d) P(deep, [4, 13, 8, 1]); if (!u) P(lite, [4, 2, 6, 1]); if (v % 4 === 0) P(lite, [4, 5, 3, 1], [3, 6, 1, 2]); if (v % 4 === 1) P(deep, [10, 9, 2, 2]), P(lite, [10, 9, 1, 1]); if (v % 4 === 2) P(lite, [11, 4, 2, 1], [6, 11, 1, 1]);
});
const HOTA = f => memo('hotb' + f, 20, 20, g => { const P = PP(g), c = f & 1 ? ['#ff6a3d', '#ffd08a', '#d42a2a'] : ['#d4204a', '#ff8a9a', '#8a1038'];
  P(INK, [5, 6, 10, 14], [3, 8, 14, 10], [4, 7, 12, 12], [8, 4, 5, 3]); P(c[0], [5, 7, 10, 12], [4, 9, 12, 8]); P(c[1], [6, 8, 3, 2], [5, 10, 2, 2]); P(c[2], [6, 17, 8, 2], [14, 10, 2, 6]); P('#cfd6ea', [9, 5, 3, 2]);
  P('#fff', [6, 11, 3, 3], [11, 11, 3, 3]); P(INK, [7, 12, 2, 2], [11, 12, 2, 2], [5, 10, 3, 1], [12, 10, 3, 1], [8, 15, 4, 1]); P('#c98a4a', [12, 3, 1, 2], [13, 2, 1, 1]); P(f & 2 ? '#ffe23d' : '#ff8a2b', [13, 0, 3, 3], [14, 3, 1, 1]); P('#fff', [14, 1, 1, 1]); });
const MODEICO0 = MODEICO; MODEICO = k => k === 'hot' ? memo('micohot', 18, 18, g => g.drawImage(HOTA(1), -1, -2)) : k === 'paint' ? memo('micopaint', 18, 18, g => { g.drawImage(PAINTA(5, 6, 0), 0, 0, 16, 16, 0, 0, 9, 9); g.drawImage(PAINTA(0, 12, 1), 0, 0, 16, 16, 9, 0, 9, 9); g.drawImage(PAINTA(2, 3, 2), 0, 0, 16, 16, 0, 9, 9, 9); g.drawImage(PAINTA(5, 9, 0), 0, 0, 16, 16, 9, 9, 9, 9); g.drawImage(bombArt('classic', 0), 2, 2, 14, 14); }) : MODEICO0(k);
// the arena starts black and white: paint brings back the colour of the blocks next to it, and the more is painted the more colourful the surroundings get
const GRAYS = new WeakMap(), grayOf = im => { let c = GRAYS.get(im); if (!c) { const [o, g] = cv(im.width, im.height); g.drawImage(im, 0, 0); g.globalCompositeOperation = 'saturation'; g.fillStyle = '#808080'; g.fillRect(0, 0, im.width, im.height); g.globalCompositeOperation = 'destination-in'; g.drawImage(im, 0, 0); GRAYS.set(im, c = o); } return c; };
const lit = (G, x, y) => { const i = I(x, y), C = G.pnt; return C[i - 1] || C[i + 1] || C[i - GW] || C[i + GW]; }, toned = (G, x, y, im) => G.pnt && !lit(G, x, y) ? grayOf(im) : im;
function grayTile(G, g, c, x, y, up) { const m = tile(c, G.v[I(x, y)]); g.drawImage(toned(G, x, y, m), x * 16, y * 16 + up + 16 - m.height); }
function grayFloor(G, g) {
  let n = 0, all = 0; for (let y = 1; y <= MY; y++) for (let x = 1; x <= MX; x++) if (G.at(x, y) !== H) { all++; if (G.pnt[I(x, y)]) n++; } const s = Math.min(1, n / all * 1.25); V.pnS = (V.pnS || 0) + (s - (V.pnS || 0)) * .04;
  const X0 = -V.ox - 9, Y0 = -V.oy - 9, W0 = V.w + 18, H0 = V.h + 18, X1 = MX * 16 + 16, Y1 = MY * 16 + 16; g.globalCompositeOperation = 'saturation'; px(g, '#808080', 16, 16, MX * 16, MY * 16); g.globalAlpha = 1 - V.pnS;
  px(g, '#808080', X0, Y0, W0, 16 - Y0); px(g, '#808080', X0, Y1, W0, Math.max(0, Y0 + H0 - Y1)); px(g, '#808080', X0, 16, 16 - X0, MY * 16); px(g, '#808080', X1, 16, Math.max(0, X0 + W0 - X1), MY * 16); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
}
function paintFloor(G, g, t, dt) {
  if (!G.pnt) { V.pn = null; return; } if (!V.pn || V.pnU !== G.uid || V.pn.length !== N) { V.pnU = G.uid; V.pn = Uint8Array.from(G.pnt); V.pnT = new Float32Array(N).fill(9); V.pnO = new Uint8Array(N); V.pnS = 0; }
  const C = G.pnt; for (let y = 1; y < GH - 1; y++) for (let x = 1; x < GW - 1; x++) {
    const i = I(x, y), c = C[i], X = x * 16, Y = y * 16; if (c !== V.pn[i]) { V.pnO[i] = V.pn[i]; V.pn[i] = c; V.pnT[i] = 0; if (c) burst(X + 8, Y + 8, 3, [PAINTC[c - 1], '#ffffff'], 55, .35, .6); } const q = V.pnT[i]; if (q < 9) V.pnT[i] += dt; if (G.at(x, y)) continue; const k = Math.min(1, q / .22), old = k < 1 ? V.pnO[i] : 0;
    if (old) g.drawImage(PAINTA(old - 1, 15, 3), X, Y); if (!c) { continue; } const m = (C[i - GW] === c) | (C[i + 1] === c) << 1 | (C[i + GW] === c) << 2 | (C[i - 1] === c) << 3, im = PAINTA(c - 1, m, hash(x, y) % 12); if (k < 1) { const s = rd(16 * (.35 + .65 * k)); g.drawImage(im, X + (16 - s >> 1), Y + (16 - s >> 1), s, s); } else { if (G.belt(x, y) >= 0 || G.rails().includes(y)) g.globalAlpha = .8; g.drawImage(im, X, Y); g.globalAlpha = 1; } // belts and rails stay readable
  }
}
const hotUp = (G, a) => G.hot && G.hot.id === a.id && a.hp > 0 ? 17 : 0; // room for the bomb over the head
function hotFloor(G, g, t) { const s = G.hot && G.hot.g > 0 && G.a.find(a => a.id === G.hot.from && a.hp > 0); if (s && (G.hot.g > 1 || (t * 8 | 0) & 1)) { g.strokeStyle = '#5cf2ff'; g.lineWidth = 2; g.beginPath(); g.ellipse(rd(s.rx * 16) + 8, rd(s.ry * 16) + 11, 12, 7.5, 0, 0, 7); g.stroke(); g.lineWidth = 1; } /* blue ring: cannot get the bomb back yet */ const a = G.hot && G.a.find(a => a.id === G.hot.id && a.hp > 0); if (!a) return; const X = rd(a.rx * 16) + 8, Y = rd(a.ry * 16) + 11, r = 11 + (V.calm ? 0 : rd(Math.sin(t * (G.hot.t < 4 ? 16 : 7)) * 2)); g.strokeStyle = '#ff2447'; g.lineWidth = 2; g.beginPath(); g.ellipse(X, Y, r, r * .62, 0, 0, 7); g.stroke(); g.lineWidth = 1; }
function hotSort(G, L, g, t, dt) {
  const a = G.hot && G.a.find(a => a.id === G.hot.id && a.hp > 0); if (!a) return; L.push([a.ry * 16 + 90, () => { const h = G.hot, fast = h.t < 4 ? 9 : h.t < 8 ? 5 : 2.5, f = ((t * fast | 0) & 1) | ((t * 12 | 0) & 1) << 1, big = h.t < 4 && (t * 9 | 0) & 1 ? 2 : 0, X = rd(a.rx * 16) - 2 - (V.calm ? 0 : h.t < 4 ? rnd(3) - 1 : 0), Y = rd(a.ry * 16) - 27 - rd(a.rz || 0) - (V.calm ? 0 : rd(abs(Math.sin(t * 6)) * 2));
    g.drawImage(HOTA(f), X - big / 2, Y - big, 20 + big, 20 + big); if (dt > 0 && Math.random() < .5) V.parts.push({ x: X + 15, y: Y + 1, vx: rnds(40), vy: -20 - rnd(30), c: ['#fff', '#ffe23d', '#ff8a2b'][rnd(3)], t: .25, s: 1, gr: 60 }); }]);
}
function modesHud(G, g, me, c) {
  if (G.pnt) { // who owns how much of the floor
    const n = G.paintCount(), sum = n.reduce((a, b) => a + b, 0), W0 = Math.min(170, V.w - 24), x0 = c - (W0 >> 1), y = V.hy - 1, l = n.map((v, i) => [v, i]).filter(q => q[0]).sort((a, b) => b[0] - a[0]); px(g, INK, x0 - 2, y - 1, W0 + 4, 15); px(g, '#3a3f6b', x0, y + 1, W0, 11); let x = x0, acc = 0;
    for (const [v, i] of l) { acc += v; const e = x0 + rd(W0 * acc / sum), w = e - x; px(g, PAINTC[i], x, y + 1, w, 11); px(g, 'rgba(255,255,255,.35)', x, y + 1, w, 2); if (e < x0 + W0) px(g, INK, e - 1, y + 1, 1, 11); const im = text(v, '#fff'); if (w > im.width + 2) g.drawImage(im, x + (w - im.width >> 1), y - 0); if (me && i === me.slot && (V.t * 3 | 0) & 1) { px(g, '#fff', x, y - 1, w, 1); px(g, '#fff', x, y + 13, w, 1); } x = e; }
  }
  if (G.pnt && G.ko() && me && me.hp > 0 && !G.over && !(G.cd > 0)) { const im = text(me.lf > 0 ? 'ПРОДОЛЖЕНИЯ: ' + me.lf : 'ПОСЛЕДНИЙ ШАНС!', me.lf > 0 ? '#fff' : (V.t * 3 | 0) & 1 ? '#ffe23d' : '#ff5470'); px(g, INK, V.hx + 2, V.hy + V.hh - 15, im.width + 6, 14); g.drawImage(im, V.hx + 5, V.hy + V.hh - 15); }
  if (G.gm === 'hot' && !G.over && !(G.cd > 0) && !(me && me.hp <= 0 && me.gw)) { const mine = G.hot && me && G.hot.id === me.id, out = me && me.hp <= 0, n = G.a.filter(a => a.hp > 0 && a.slot >= 0).length, im = text(mine ? 'БОМБА У ТЕБЯ!' : G.hot && me && !out ? 'УБЕГАЙ!' : 'В ИГРЕ: ' + n, mine ? (V.t * 6 | 0) & 1 ? '#ffe23d' : '#ff5470' : '#fff'); px(g, INK, V.hx + 2, V.hy + V.hh - 15, im.width + 6, 14); g.drawImage(im, V.hx + 5, V.hy + V.hh - 15); }
  if (G.cd > 0 && G.cd < 90 && GUIDE[G.gm]) { const l = (G.pnt && G.ko() ? [GUIDE.paint[0], 'Три гибели, и ты выбыл'] : GUIDE[G.gm]).map((s, i) => text(s, i ? '#5cf2ff' : '#fff')); px(g, INK, 0, V.hy + 22, V.w, 32); l.forEach((im, i) => g.drawImage(im, c - (im.width >> 1), V.hy + 25 + i * 14)); }
}
{ const f0 = fx3; fx3 = (G, f, x, y) => { f0(G, f, x, y);
    if (f.k === 'hotgo') { burst(x, y, 16, ['#ff2447', '#ffe23d', '#fff'], 90, .5, .6); V.parts.push({ ring: 2, x, y, t: .3, T: .3, r: 20 }); Snd.fx('alarm'); if (V.me && V.me.slot === +f.s && V.me.hp > 0) V.shake = 5; }
    if (f.k === 'shove') { V.tw = V.tw || {}; V.tw[+f.s] = { x: f.x, y: f.y, t: 0, T: .3, h: 12 }; burst(x, y, 10, ['#fff', '#ffe23d'], 80, .35); Snd.fx('spring'); } };
  const s0 = venueSort; venueSort = (G, L, g, t) => { s0(G, L, g, t); hotSort(G, L, g, t, App.paused ? 0 : 1); }; }
