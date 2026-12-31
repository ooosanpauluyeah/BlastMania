// Synthesised sound: no files, starts after the first tap or key press
const TUNES = {
  spook: [[69, 0, 72, 0, 75, 0, 72, 0, 68, 0, 71, 0, 74, 0, 71, 0, 69, 0, 72, 75, 0, 78, 75, 0, 76, 0, 75, 0, 72, 0, 71, 0], [45, 45, 51, 45, 44, 44, 50, 44, 45, 45, 51, 45, 40, 40, 47, 40]],
  crystal: [[84, 0, 79, 0, 76, 0, 79, 0, 83, 0, 79, 0, 74, 0, 79, 0, 81, 0, 76, 0, 72, 0, 76, 0, 79, 0, 74, 0, 71, 74, 79, 0], [48, 55, 52, 55, 43, 50, 47, 50, 45, 52, 48, 52, 43, 50, 47, 43]], // original loops: 32 lead steps over 16 bass steps
  market: [[76, 0, 79, 81, 0, 79, 76, 0, 74, 0, 76, 79, 0, 76, 74, 72, 77, 0, 81, 84, 0, 81, 77, 0, 79, 0, 83, 86, 83, 79, 74, 0], [48, 48, 55, 48, 45, 45, 52, 45, 41, 41, 48, 41, 43, 43, 50, 47]],
  tetris: [[69, 0, 72, 76, 0, 74, 72, 0, 71, 0, 74, 77, 0, 76, 74, 0, 72, 0, 76, 81, 0, 79, 76, 0, 74, 71, 72, 74, 76, 0, 68, 0], [45, 45, 52, 45, 43, 43, 50, 43, 41, 41, 48, 41, 40, 40, 47, 40]],
  garden: [[72, 0, 76, 0, 79, 0, 76, 74, 72, 0, 69, 0, 67, 0, 0, 0, 77, 0, 81, 0, 84, 0, 81, 79, 77, 0, 74, 0, 72, 0, 74, 0], [48, 55, 52, 55, 41, 48, 45, 48, 41, 48, 45, 48, 43, 50, 47, 50]],
  groove: [[64, 0, 0, 67, 70, 0, 69, 67, 0, 64, 0, 62, 64, 0, 0, 0, 67, 0, 0, 70, 74, 0, 72, 70, 0, 67, 0, 65, 67, 0, 64, 0], [40, 40, 47, 40, 43, 43, 50, 43, 40, 40, 47, 40, 38, 38, 45, 38]],
  bells: [[76, 0, 76, 0, 76, 0, 0, 0, 76, 0, 76, 0, 76, 0, 0, 0, 76, 0, 79, 0, 72, 0, 74, 0, 76, 0, 0, 0, 0, 0, 0, 0, 77, 0, 77, 0, 77, 0, 77, 0, 77, 0, 76, 0, 76, 0, 76, 76, 76, 0, 74, 0, 74, 0, 76, 0, 74, 0, 0, 0, 79, 0, 0, 0], [48, 55, 52, 55, 48, 55, 52, 55, 48, 55, 52, 55, 48, 55, 52, 55, 41, 48, 45, 48, 48, 55, 52, 55, 38, 45, 42, 45, 43, 50, 47, 50]]
};
const Snd = {
  c: null, on: true, step: 0, next: 0, mode: 'menu', last: {},
  start() { if (!this.c) { try { this.c = new (window.AudioContext || webkitAudioContext)(); this.m = this.c.createGain(); this.m.gain.value = this.on ? .5 : 0; const k = this.c.createDynamicsCompressor(); this.m.connect(k); k.connect(this.c.destination); const n = this.c.sampleRate, b = this.nb = this.c.createBuffer(1, n, n), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; } catch (e) { return; } } if (this.c.state === 'suspended') this.c.resume().catch(() => { }); },
  mute(v) { this.on = !v; if (this.m) this.m.gain.value = this.on ? .5 : 0; },
  tone(f, f2, d, type = 'square', v = .18, at = 0) { if (!this.c) return; const t = this.c.currentTime + at, o = this.c.createOscillator(), g = this.c.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (f2 !== f) o.frequency.exponentialRampToValueAtTime(Math.max(20, f2), t + d); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + d); o.connect(g); g.connect(this.m); o.start(t); o.stop(t + d + .02); },
  noise(d, f, v = .4, at = 0, f2 = 80) { if (!this.c) return; const t = this.c.currentTime + at, s = this.c.createBufferSource(), q = this.c.createBiquadFilter(), g = this.c.createGain(); s.buffer = this.nb; q.type = 'lowpass'; q.frequency.setValueAtTime(f, t); q.frequency.exponentialRampToValueAtTime(f2, t + d); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + d); s.connect(q); q.connect(g); g.connect(this.m); s.start(t, Math.random() * .4, d + .05); },
  arp(n, d = .07, type = 'square', v = .14) { n.forEach((f, i) => this.tone(f, f, d * 1.8, type, v, i * d)); },
  fx(k, s) {
    if (!this.c || !this.on || this.quiet) return; const now = this.c.currentTime; if (now - (this.last[k] || 0) < .045) return; this.last[k] = now;
    const T = (...a) => this.tone(...a), Z = (...a) => this.noise(...a);
    ({
      boom: () => { Z(.55, s === 'ice' ? 6000 : 2200, .7); T(170, 32, .4, 'triangle', .6); if (s === 'mega') Z(.9, 900, .7); if (s === 'ice') this.arp([1568, 2093, 2637], .04, 'sine', .12); },
      brk: () => Z(.14, 3500, .22), put: () => T(200, 110, .1, 'square', .16), kick: () => { T(300, 700, .09, 'square', .15); Z(.05, 3000, .15); }, throw: () => T(280, 900, .22, 'triangle', .25), stop: () => T(140, 90, .07, 'square', .14),
      build: () => { T(330, 330, .05); T(440, 440, .07, 'square', .14, .05); }, pick: () => this.arp([660, 880, 1320], .05), bad: () => this.arp([300, 240, 180], .09, 'sawtooth'), die: () => { T(700, 70, .45, 'sawtooth', .2); Z(.3, 1800, .25); },
      hit: () => { T(240, 60, .25, 'sawtooth', .25); }, shield: () => this.arp([900, 1300], .06, 'triangle', .2), freeze: () => this.arp([2093, 1760, 1396], .05, 'sine', .16), snap: () => { Z(.06, 7000, .4); T(900, 200, .12); }, warp: () => { T(300, 1500, .2, 'sine', .2); T(1500, 300, .2, 'sine', .12, .1); },
      warn: () => { T(740, 740, .07, 'square', .08); T(740, 740, .07, 'square', .08, .12); }, land: () => { Z(.22, 700, .6); T(90, 40, .2, 'triangle', .5); }, line: () => { this.arp([523, 659, 784, 1046, 1318, 1568], .05); Z(.4, 5000, .3); }, spawn: () => T(120, 480, .25, 'sawtooth', .1), emo: () => this.arp([988, 1319], .05, 'triangle', .2),
      banner: () => this.arp([523, 659, 784], .06, 'square', .1), streak: () => this.arp([784, 988, 1175, 1568], .05, 'square', .15), tick: () => T(520, 520, .12, 'square', .2), go: () => this.arp([784, 1046, 1568], .07, 'square', .2),
      win: () => this.arp([523, 659, 784, 1046, 784, 1046, 1318], .11, 'square', .18), lose: () => this.arp([392, 370, 349, 262], .18, 'triangle', .28), ui: () => T(880, 1100, .05, 'square', .1), grow: () => T(500, 760, .08, 'sine', .08), leap: () => T(220, 1100, .28, 'triangle', .25), spring: () => { T(180, 900, .16, 'square', .14); T(900, 400, .12, 'square', .08, .14); }, zap: () => { T(1800, 200, .14, 'sawtooth', .16); Z(.06, 6000, .2); }, mirror: () => this.arp([1760, 2349], .04, 'triangle', .2),
      stick: () => T(160, 90, .18, 'sawtooth', .18), puff: () => Z(.6, 1200, .35), foam: () => { Z(.35, 5000, .25); T(300, 900, .25, 'sine', .1); }, alarm: () => { T(520, 780, .18, 'square', .12); T(520, 780, .18, 'square', .12, .22); }, party: () => this.arp([523, 523, 659, 784, 659, 784, 1046], .09, 'square', .16), goal: () => { this.arp([523, 659, 784, 1046, 1046, 1046], .08, 'square', .2); Z(1, 3000, .25, .1, 900); },
      crack: () => Z(.05, 8000, .14), shatter: () => { Z(.22, 9000, .3, 0, 2500); this.arp([2637, 2093, 1568], .03, 'triangle', .1); }, fall: () => T(900, 90, .5, 'triangle', .22), icebrk: () => { Z(.18, 7000, .3, 0, 1800); T(300, 90, .12, 'triangle', .3); }, boo: () => { T(300, 520, .3, 'sine', .25); T(520, 240, .35, 'sine', .22, .28); }, poof: () => Z(.3, 1800, .3), carol: () => this.arp([1047, 1319, 1568, 1319, 1568, 2093], .07, 'triangle', .16), melt: () => Z(.2, 2500, .25),
      hatch: () => { Z(.1, 5000, .3); this.arp([523, 784, 1046, 1568], .06, 'square', .15); }, bye: () => this.arp([784, 622, 466], .08, 'square', .16), dash: () => { Z(.3, 5000, .3); T(300, 1200, .22, 'triangle', .2); }, stomp: () => { Z(.4, 600, .8); T(110, 35, .35, 'triangle', .7); }, breath: () => { Z(.45, 3000, .5); T(400, 90, .3, 'sawtooth', .14); }, buzz: () => { T(220, 260, .45, 'sawtooth', .12); T(226, 268, .45, 'sawtooth', .1); },
      rank: () => this.arp([659, 880, 1175, 1760], .05, 'square', .17), cluck: () => { T(700, 1200, .06, 'square', .16); T(700, 1200, .06, 'square', .16, .12); T(900, 1700, .16, 'square', .16, .24); }, santa: () => { this.arp([2637, 3136, 2637, 3136, 2637, 3520], .09, 'triangle', .14); }
    }[k] || (() => { }))();
  },
  music() { // small original loop scheduled a little ahead of time
    if (!this.c || !this.on) return; const now = this.c.currentTime; if (this.next < now) this.next = now + .05;
    const fast = this.mode === 'hot', d = fast ? .105 : this.mode === 'menu' ? .15 : .125;
    const [lead, bass] = TUNES[{ fall: 'tetris', shift: 'tetris', carrot: 'garden', snake: 'groove', mech: 'groove', xmas: 'bells', village: 'bells', glass: 'crystal', cave: 'crystal', hween: 'spook', easter: 'garden', field: 'groove' }[this.tune] || 'market'];
    while (this.next < now + .2) {
      const i = this.step++, at = this.next - now, hz = n => 440 * Math.pow(2, (n - 69) / 12), n = lead[i % lead.length], up = (i / 64 | 0) % 2 ? 0 : -12;
      if (n) this.tone(hz(n + up), hz(n + up), d * 1.5, 'square', .045, at);
      if (i % 2 === 0) this.tone(hz(bass[(i >> 1) % bass.length]), hz(bass[(i >> 1) % bass.length]), d * 1.7, 'triangle', .2, at);
      if (this.mode !== 'menu' && i % 2) this.tone(hz(bass[(i >> 1) % bass.length] + [12, 19, 24, 19][(i >> 1) % 4]), hz(bass[(i >> 1) % bass.length] + [12, 19, 24, 19][(i >> 1) % 4]), d * .8, 'square', .022, at);
      if ((this.tune === 'xmas' || this.tune === 'village') && i % 2 === 0) this.noise(.05, 12000, .05, at, 9000);
      if (i % 4 === 2 && this.mode !== 'menu') this.noise(.04, 9000, .07, at, 4000); if (i % 8 === 4) this.noise(.09, 3000, .11, at); if (i % 8 === 0) this.tone(130, 45, .12, 'triangle', .3, at);
      this.next += d;
    }
  }
};
