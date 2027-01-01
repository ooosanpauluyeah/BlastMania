// Drum and bass and jungle in the spirit of old console racers: a chopped break, deep sub, growling reese, soft chords.
// Everything is synthesised, no samples. Songs with brk: 1 come here from Snd.music
const BREAKS = { // four bars each: k kick, s snare, g ghost snare, r ride or hat
  roll: { k: ['x.x.......xx....', 'x.x.......xx....', 'x.x.......x.....', '..xx......x.....'], s: ['....x.......x...', '....x.......x...', '....x.........x.', '....x.........x.'], g: ['.......x.x.....x', '.......x.x.....x', '.......x.x......', '.x.....x.x..x...'], r: ['x.x.x.x.x.x.x.x.', 'x.x.x.x.x.x.x.x.', 'x.x.x.x.x.x.x.x.', 'x.x.x.x.x.x.x.x.'] },
  step: { k: ['x.........x.....', 'x.....x...x.....', 'x.........x.....', 'x..x......x..x..'], s: ['....x.......x...', '....x.......x...', '....x.......x...', '....x.......x..x'], g: ['..........x....x', '.......x.......x', '..x.......x....x', '.......x.x......'], r: ['x.xxx.xxx.xxx.xx', 'x.xxx.xxx.xxx.xx', 'x.xxx.xxx.xxx.xx', 'x.xxx.xxx.xxx.xx'] },
  chop: { k: ['x.....x...x.....', 'x.x...x...xx....', 'x.....x...x.....', 'x.x.......x.....'], s: ['....x..x....x...', '....x.......x.xx', '....x..x....x...', '....x.xx.x..xxxx'], g: ['..x......x.....x', '.......x.x......', '..x......x.....x', '..x.............'], r: ['x.x.x.x.x.x.x.x.', 'x.x.x.x.x.x.x.x.', 'x.x.x.x.x.x.x.x.', 'x.x.x.x.x.......'] }
};
const SUBS = ['r.....r...5.....', 'r..r......8.....', 'r.....r.....l...', 'r..r..8...5...l.'], DINTRO = 4;
Object.assign(Snd, {
  bus() { // the break goes through soft distortion, so the drums stick together
    const o = this.sg; if (o.bb) return o.bb; const w = this.c.createWaveShaper(), c = new Float32Array(1024), i = this.c.createGain(), g = this.c.createGain(); for (let k = 0; k < 1024; k++) { const x = k / 511.5 - 1; c[k] = Math.tanh(x * 2.6) / Math.tanh(2.6); } w.curve = c; i.gain.value = .85; g.gain.value = .74; i.connect(w); w.connect(g); g.connect(o); return o.bb = i;
  },
  hit(k, t, v, p = 1) {
    const o = this.bus(), drop = (type, a, b, d, vol) => { const g = this.env(t, .001, vol * v, .012, d, o), q = this.osc(type, a * p, t, t + d + .05, g); q.frequency.exponentialRampToValueAtTime(b * p, t + d * .5); };
    if (k === 'k') { drop('sine', 170, 50, .19, .85); drop('triangle', 320, 90, .05, .3); this.hiss(t, .012, 3200, .25 * v, 'highpass', o); }
    if (k === 's') { drop('triangle', 285, 185, .11, .5); drop('sine', 420, 330, .05, .25); this.hiss(t, .15 / p, 2300 * p, .75 * v, 'bandpass', o, .6); this.hiss(t, .1, 5200, .3 * v, 'highpass', o); this.hiss(t + .02, .26, 1400, .07 * v, 'bandpass', o, .5); }
    if (k === 'g') { drop('triangle', 260, 190, .05, .12); this.hiss(t, .06, 2600, .22 * v, 'bandpass', o, .7); }
    if (k === 'r') { this.hiss(t, .045, 8200, .13 * v, 'highpass', o); this.osc('square', 5150, t, t + .05, this.env(t, .001, .008 * v, .005, .04, o)); } if (k === 'c') { this.hiss(t, 1.3, 4800, .34 * v, 'highpass', o); this.hiss(t, .5, 8500, .16 * v, 'highpass', o); }
  },
  voice(k, n, t, d, v, pan = 0, echo = .3) { // instruments the cartridge did not have
    const f = hz(n), o = this.sg, send = g => { if (echo) { const e = this.c.createGain(); e.gain.value = echo; g.out.connect(e); e.connect(this.ec); } };
    if (k === 'ep') { const l = Math.max(.5, d), e = t + l + .6, g = this.env(t, .004, .16 * v, .03, l + .4, o, pan), m = this.c.createGain(), c = this.osc('sine', f, t, e, g); m.gain.setValueAtTime(f * 1.5, t); m.gain.exponentialRampToValueAtTime(f * .12, t + .5); m.connect(c.frequency); this.osc('sine', f, t, e, m, 3); this.osc('sine', f * 7, t, t + .16, this.env(t, .002, .022 * v, .01, .12, o, pan)); this.osc('triangle', f, t, e, g, 7); send(g); }
    if (k === 'atm') { const e = t + d + .7, g = this.env(t, d * .22, .026 * v, d * .85, .6, o, pan), q = this.filt('lowpass', 700, .8, g); q.frequency.setValueAtTime(600, t); q.frequency.linearRampToValueAtTime(2600, t + d * .55); q.frequency.linearRampToValueAtTime(900, t + d + .5); this.osc('sawtooth', f, t, e, q, -11); this.osc('sawtooth', f, t, e, q, 11); send(g); }
    if (k === 'vox') { const e = t + d + .3, g = this.env(t, .05, .3 * v, d * .6, .28, o, pan), s = this.c.createGain(); for (const [F, w] of [[720, .5], [1180, .36], [2750, .13]]) { const b = this.filt('bandpass', F, 7, g), a = this.c.createGain(); a.gain.value = w; s.connect(a); a.connect(b); } for (const x of [-8, 7]) this.vib(this.osc('sawtooth', f, t, e, s, x), t, e, 14, 5.2, .1); send(g); }
    if (k === 'sub') { const g = this.env(t, .008, .235 * v, d * .8, .1, o), a = this.osc('sine', f, t, t + d + .12, g); this.osc('triangle', f * 2, t, t + d + .12, this.env(t, .008, .05 * v, d * .7, .1, o)); if (echo > .5) a.frequency.exponentialRampToValueAtTime(f * .84, t + d); }
    if (k === 'reese') { const e = t + d + .1, g = this.env(t, .03, .085 * v, d * .92, .08, o), q = this.filt('lowpass', 400, 3, g), F = q.frequency; F.setValueAtTime(260, t); F.linearRampToValueAtTime(900, t + d * .45); F.linearRampToValueAtTime(320, t + d); for (const x of [-16, 0, 17]) this.osc('sawtooth', f, t, e, q, x); }
    if (k === 'stab') { const g = this.env(t, .003, .05 * v, .06, .2, o, pan), q = this.filt('bandpass', 1500, 1.1, g); q.frequency.setValueAtTime(2600, t); q.frequency.exponentialRampToValueAtTime(700, t + .24); this.osc('sawtooth', f, t, t + .32, q, -7); this.osc('square', f, t, t + .32, q, 7); send(g); }
  },
  barDnb(S, i, t, d, o) { // one sixteenth: intro, then four sections of eight bars that change every time round
    const st = i % 16, up = o.up || 0, all = S.bars * 16, intro = i < DINTRO * 16, p = intro ? i + all - DINTRO * 16 : (i - DINTRO * 16) % all, lp = intro ? 0 : (i - DINTRO * 16) / all | 0, bar = p >> 4, sec = bar >> 3, b4 = bar % 4, C = S.cs[(bar >> 1) % S.cs.length], K = o.menu ? .82 : 1;
    const calm = !intro && lp % 2 === 1 && sec === 2, still = calm && bar % 8 < 6, V = (...a) => this.voice(...a), hit = (k, v = 1, q = 1) => this.hit(k, t + (st % 2 ? d * .1 : 0), v * K, q), root = C.r > 7 ? C.r - 12 : C.r, note = q => 60 + root + C.t[q % C.t.length] + 12 * (q / C.t.length | 0);
    if (st === 0 && bar % 2 === 0) C.t.forEach((q, n) => V('atm', 48 + root + q + (n === 1 && root < 0 ? 12 : 0) + up, t, d * 31, calm || intro ? 1.35 : 1, [-.5, .4, -.2, .55, 0][n], .2)); // chords last two bars
    // drums
    const br = BREAKS[intro ? 'step' : (S.br || ['roll', 'step', 'chop', 'roll'])[(sec + lp) % 4]], fill = bar % 8 === 7 && st > 7, open = intro && bar % 4 < 2;
    if (!still && !open) { if (fill) { if (!intro && (st % 2 === 0 || st > 11)) hit('s', .4 + (st - 7) * .07, .9 + (st - 8) * .05); if (st === 8 || st === 11) hit('k'); } else { if (br.k[b4][st] === 'x') hit('k'); if (br.s[b4][st] === 'x') hit('s', st % 4 ? .75 : 1, br === BREAKS.chop && st % 4 ? 1.2 : 1); if (br.g[b4][st] === 'x') hit('g', .9); } }
    if ((!intro || !open || st % 4 === 0) && br.r[b4][st] === 'x') hit('r', (st % 4 === 2 ? 1.15 : .8) * (still ? .7 : 1)); if (o.hot && st % 2) hit('r', .7); if (st === 0 && bar % 8 === 0 && !intro) hit('c', calm ? .7 : 1);
    if (intro && bar === S.bars - 1 && st === 0) { const g = this.c.createGain(), q = this.filt('bandpass', 500, 1.5, g), s = this.c.createBufferSource(); s.buffer = this.nb; s.loop = true; g.gain.setValueAtTime(.001, t); g.gain.linearRampToValueAtTime(.16, t + d * 15); g.gain.linearRampToValueAtTime(.0001, t + d * 16); q.frequency.setValueAtTime(400, t); q.frequency.exponentialRampToValueAtTime(7000, t + d * 15); s.connect(q); g.connect(this.sg); s.start(t); s.stop(t + d * 16.2); } // a rising wind before the drop
    // bass
    let low = 36 + C.r; if (low > 43) low -= 12; const sb = (S.sb || SUBS)[(b4 + sec) % 4], c = sb[st];
    if (c !== '.' && !intro && !(still && st)) { let l = 1; while (st + l < 16 && sb[st + l] === '.') l++; if (still) l = 14; V('sub', low + { r: 0, 5: 7, 8: 12, l: -5 }[c] + up, t, d * l * .92, 1, 0, bar % 8 === 7 && st > 8 ? 1 : 0); }
    if (!intro && !calm && sec % 2 && st === 0) V('reese', low + 12 + up, t, d * 15.5, 1, 0, 0);
    // tune, second voice, sparkles
    const L = S.st[p]; if (L && !intro) { const k = (sec + lp) % 2 ? S.l2 : S.l1, len = L[1] * d * .95; if (k === 'ep') V('ep', L[0] - 12 + up, t, len, 1.1, .08, .4), V('ep', L[0] + up, t, len, .4, -.2, .3); else this.play(k, L[0] + up, t, len, .8, this.sg, .06, .4); if (sec === 3 && L[1] > 5) this.play('strings', L[0] - 12 + up, t, len, .55, this.sg, -.35, .2); if (o.hot && st % 4 === 0) this.play('bell', L[0] + 12 + up, t, d, .3, this.sg, .4, .3); }
    const ar = (S.av || [0, 3, 1, 4, 2, 5, 3, 1])[(st >> 1) + bar & 7]; if ((intro || calm || sec % 2 === 0) && st % 2 === 0 && (st + bar * 6) % 8 !== 6) this.play('pluck', note(ar) + 12 + up, t, d, intro || calm ? .34 : .17, this.sg, st % 4 ? .6 : -.6, .45);
    if (!intro && !calm && (sec === 1 || sec === 3 && lp % 2) && (S.sv || [3, 6, 11]).includes(st) && b4 % 2 === 0) for (const q of [0, 1, 2]) V('stab', note(q) + up, t, d, .9, .3, .5);
    if ((calm || intro) && st === 0 && bar % 2 === 0) V('vox', note(2) + up, t, d * 10, .5, -.25, .6); if (sec === 3 && st === 10 && b4 === 1) V('vox', note(4) + up, t, d * 3, .4, .3, .7);
  }
});
