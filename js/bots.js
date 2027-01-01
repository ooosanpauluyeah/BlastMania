// Bot brains: danger map, path search, five temperaments
function dangerMap(G) {
  if (G.dang) return G.dang;
  const d = new Float32Array(N).fill(99), put = (x, y, t) => { if (x >= 0 && y >= 0 && x < GW && y < GH) { const i = I(x, y); if (t < d[i]) d[i] = t; } };
  const bs = G.b.filter(b => !b.fl && b.k !== 'lure' && b.k !== 'foam').map(b => ({ b, t: b.t, c: G.cells(b) }));
  for (let k = 0; k < 2; k++) for (const p of bs) for (const q of bs) if (p !== q && p.t < q.t && p.c.some(c => c[0] === rd(q.b.x) && c[1] === rd(q.b.y))) q.t = p.t;
  for (const p of bs) for (const c of p.c) put(c[0], c[1], Math.max(0, p.t));
  for (const f of G.f) put(f.x, f.y, 0);
  for (const i in G.gt) put(i % GW, i / GW | 0, G.gt[i]);
  for (const p of G.pc) for (const c of p.c) put(c[0], c[1], p.T - p.t);
  for (const r of G.rows) for (let x = 1; x <= MX; x++) put(x, r.y, r.t);
  if (G.tn) for (let x = 1; x <= MX; x++) put(x, G.tn.y, Math.max(0, G.tn.w)); if (G.wl && G.wl.t < 1.6) for (let y = 2; y < MY; y += 2) for (let x = 1; x <= MX; x += 2) if (G.gate(x, y) === G.wl.n) put(x, y, G.wl.t);
  for (const t of G.tet) for (const c of t.c) for (let i = 0; i < 5; i++) put(c[0] + t.x, c[1] + t.y + i, Math.max(0, i * .5 - .25));
  for (const k in G.bedT) if (G.bed[k] === SPIKE && G.bedT[k].t < 2.7) d[k] = 0; // bots need a moment to notice fresh spikes
  if (G.sn) { const [x, y] = G.sn.s[0]; put(x, y, 0); for (let i = 0; i < 4; i++) put(x + DX[i], y + DY[i], .2); }
  return G.dang = d;
}
function search(G, a, dang) {
  const dist = new Int16Array(N).fill(-1), par = new Int16Array(N).fill(-1), s = I(rd(a.x), rd(a.y)), q = [s], v = Math.max(1, G.speed(a) || 1); dist[s] = 0;
  for (let h = 0; h < q.length; h++) {
    const c = q[h], x = c % GW, y = c / GW | 0;
    for (let i = 0; i < 4; i++) {
      const nx = x + DX[i], ny = y + DY[i], n = I(nx, ny);
      if (dist[n] >= 0 || G.blocked(a, nx, ny)) continue;
      const at = (dist[c] + 1) / v; if (dang[n] < 99 && dang[n] < at + .35 && !(dang[s] < 99 && dang[n] > at + .12)) continue;
      dist[n] = dist[c] + 1; par[n] = c; q.push(n);
    }
  }
  return { dist, par, q, s };
}
function firstStep(r, to) { let c = to; while (r.par[c] >= 0 && r.par[c] !== r.s) c = r.par[c]; return c; }
function canFlee(G, a) { // would I survive my own bomb here?
  const b = { x: rd(a.x), y: rd(a.y), r: a.r, k: a.bt }, d = Float32Array.from(dangerMap(G));
  for (const c of G.cells(b)) d[I(c[0], c[1])] = Math.min(d[I(c[0], c[1])], G.fuse);
  const r = search(G, a, d); return r.q.some(c => d[c] >= 99 && r.dist[c] > 0 && r.dist[c] / a.sp < G.fuse - .5);
}
function botThink(G, a, dt) {
  if (a.fz > 0) { a.mv = 0; return; }
  if (a.flee > 0) a.flee -= dt;
  const cx = rd(a.x), cy = rd(a.y), cen = abs(a.x - cx) + abs(a.y - cy) < .06;
  a.wt -= dt;
  const nextBad = a.nx !== undefined && (G.blocked(a, a.nx, a.ny) && (a.nx !== cx || a.ny !== cy));
  if (a.nx === undefined || nextBad || (cen && a.nx === cx && a.ny === cy && a.wt <= 0)) {
    a.x = cen ? cx : a.x; a.y = cen ? cy : a.y; botPlan(G, a, cx, cy);
  }
  let d = -1;
  if (a.nx !== undefined) { const ex = a.nx - a.x, ey = a.ny - a.y; if (abs(ex) + abs(ey) > .04) d = abs(ex) > abs(ey) ? (ex > 0 ? 1 : 3) : (ey > 0 ? 2 : 0); }
  // stop exactly on the target instead of overshooting
  if (d >= 0) { const px = a.x, py = a.y; G.move(a, d, dt); if ((a.nx - px) * (a.nx - a.x) < 0) a.x = a.nx; if ((a.ny - py) * (a.ny - a.y) < 0) a.y = a.ny; if (a.sabo > 0) G.push(a); } else a.mv = 0;
}
function botPlan(G, a, cx, cy) {
  const dang = dangerMap(G), r = search(G, a, dang), here = I(cx, cy), go = c => { const f = c === here ? here : firstStep(r, c); a.nx = f % GW; a.ny = f / GW | 0; };
  a.nx = cx; a.ny = cy; a.wt = 0;
  if (dang[here] < 99 && !(a.bot === 'panic' && Math.random() < .3)) { // run
    let best = -1; for (const c of r.q) if (dang[c] >= 99) { best = c; break; }
    if (best < 0) for (const c of r.q) if (best < 0 || dang[c] > dang[best]) best = c;
    go(best); return;
  }
  if (a.slot >= 0 && botMode(G, a, cx, cy, dang, r, go)) return;
  const foes = G.a.filter(h => h.hp > 0 && h.star !== 1 && h.tm !== a.tm || (G.demo && h !== a && h.hp > 0));
  const bait = G.gd.find(g => g.k === 'decoy' && abs(g.x - cx) + abs(g.y - cy) < 9) || G.b.find(b => b.k === 'lure' && !b.fl && abs(b.x - cx) + abs(b.y - cy) < 9);
  const near = bait || (G.sm.length && G.smokeAt(cx, cy) ? undefined : foes.filter(f => !G.sm.length || !G.smokeAt(rd(f.x), rd(f.y))).sort((p, q) => abs(p.x - cx) + abs(p.y - cy) - abs(q.x - cx) - abs(q.y - cy))[0]);
  if (a.ck > 0 && botExtra(G, a, cx, cy, dang, r, go, near)) return;
  const nd = near ? abs(near.x - cx) + abs(near.y - cy) : 99, B0 = BOTS[a.bot], rush = a.el ? .6 : 1;
  const safeN = r.q.filter(c => dang[c] >= 99);
  if (near && a.r && a.bot !== 'copy' && !(a.flee > 0) && !a.sb && r.dist[I(rd(near.x), rd(near.y))] < 0) { // walled in: dig a tunnel towards the enemy, crate after crate
    let best = -1, bs = 1e9; for (const c of safeN) { const x = c % GW, y = c / GW | 0; for (let d = 0; d < 4; d++) { const X = x + DX[d], Y = y + DY[d]; if (![S, B, T].includes(G.at(X, Y))) continue; const m = (abs(near.x - X) + abs(near.y - Y)) * 2 + r.dist[c]; if (m < bs) { bs = m; best = c; } } }
    if (best === here) { if (a.cool <= 0 && canFlee(G, a) && G.putBomb(a)) { a.cool = [2.6, 1.9, 1.3, 1][G.lvl]; G.dang = null; return botPlan(G, a, cx, cy); } if (Math.random() < .7) { a.wt = .2; return; } } else if (best >= 0 && Math.random() < .85) { go(best); if (dang[I(a.nx, a.ny)] < 99) { a.nx = cx; a.ny = cy; a.wt = .15; } return; }
  }
  if ((a.sb || ['panic', 'fatso', 'grab', 'copy'].includes(a.bot)) && botExtra(G, a, cx, cy, dang, r, go, near)) return;
  // attack
  if (a.cool <= 0 && a.bot !== 'thief' && a.bot !== 'copy') {
    const cs = G.cells({ x: cx, y: cy, r: a.r, k: a.bt });
    const hit = near && cs.some(c => abs(c[0] - near.x) + abs(c[1] - near.y) < .9);
    const soft = cs.filter(c => [S, B, T].includes(G.at(c[0], c[1]))).length;
    const want = hit || (a.bot === 'bomber' && (soft > 0 || Math.random() < .2)) || (soft > 0 && (r.q.length < 14 || Math.random() < .3));
    if (want && canFlee(G, a) && G.putBomb(a)) { a.cool = B0.cd * rush * (.7 + Math.random() * .6); G.dang = null; return botPlan(G, a, cx, cy); }
  }
  if (a.bot === 'engineer' && near && nd < 5 && Math.random() < .5) { // wall off
    const d = abs(near.x - cx) > abs(near.y - cy) ? (near.x > cx ? 1 : 3) : (near.y > cy ? 2 : 0); a.dir = d; if (!G.bombAt(cx, cy) && !G.bombAt(cx + DX[d], cy + DY[d])) G.use(a);
  }
  if (a.bot === 'saboteur') {
    if (nd < 6 && Math.random() < .16 && G.tr.filter(t => t.o === a.id).length < 3) G.trap(a);
    for (let d = 0; d < 4; d++) if (near && G.bombAt(cx + DX[d], cy + DY[d]) && (near.x - cx) * DX[d] + (near.y - cy) * DY[d] > 1) { a.dir = d; a.mv = 1; G.push(a); a.mv = 0; }
  }
  // movement target
  let goal = -1;
  if (a.bot === 'thief' && !(a.flee > 0)) { let bd = 99; for (const i of G.it) { const q = r.dist[I(i.x, i.y)]; if (q >= 0 && q < bd) { bd = q; goal = I(i.x, i.y); } } if (near && a.cool <= 0 && nd < bd + 3) { const q = I(rd(near.x), rd(near.y)); if (r.dist[q] >= 0) goal = q; } }
  if (goal < 0 && near && !(a.flee > 0)) {
    let bs = 1e9; for (const c of safeN) { const x = c % GW, y = c / GW | 0, m = abs(near.x - x) + abs(near.y - y), s = m * (a.bot === 'hunter' || a.el ? 3 : 1.3) + r.dist[c] * .4 + (a.bot === 'hunter' ? 0 : Math.random() * 7); if (s < bs) { bs = s; goal = c; } }
  }
  if (goal < 0 && near && a.flee > 0) { let bs = -1; for (const c of safeN) { const m = abs(near.x - c % GW) + abs(near.y - (c / GW | 0)); if (m > bs) { bs = m; goal = c; } } }
  if (goal < 0 && safeN.length) goal = pick(safeN);
  if (goal === here || goal < 0) { const l = safeN.filter(c => r.dist[c] === 1); if (l.length && Math.random() < .6) goal = pick(l); else { a.wt = .25; return; } }
  go(goal); if (dang[I(a.nx, a.ny)] < 99) { a.nx = cx; a.ny = cy; a.wt = .15; }
}
