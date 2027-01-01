// How a match unfolds: the pattern of steel on each arena, which arenas have to be dug through, and how fast new things appear.
// lvl 0-3 grows from round to round; heat() also grows inside a long round
const OPEN = ['fall', 'shift', 'snake', 'glass', 'meadow', 'pool', 'village', 'jump', 'field', 'school'], digs = k => !OPEN.includes(k); // open arenas have few crates, all the others are packed
const WARM = [20, 14, 9, 5], PACE = [.7, .85, 1, 1.1], FIRSTEV = [12, 30, 20, 12];
const TIER = { trap: 1, ghost: 1, magnet: 1, ice: 1, pierce: 1, chili: 1, jump: 1, egg: 2, skull: 2, mega: 2, sticky: 2, cluster: 2, boomer: 2, foam: 2, lure: 2, smoke: 2, pull: 2, chick: 2, star: 2 }; // everything else is there from the start
const EVTIER = { fruit: 1, big: 1, tiny: 1, twin: 1, slip: 2, dark: 2, rain: 2, wind: 2, robots: 3, flip: 3 }, BOTTIER = [['hunter', 'bomber', 'engineer'], ['hunter', 'bomber', 'engineer', 'thief', 'panic'], BOTKEYS.filter(k => k !== 'copy')];
// steel between the pillars: a = columns, b = rows from the middle, both even. Odd rows always stay free, so every corner can be reached
const BARS = {
  mech: (a, b) => a === 4 && b % 4 === 0, cave: (a, b) => (a + b) % 6 === 2 && a > 0, aero: (a, b) => b % 4 === 0 && a % 4 === 2, ocean: (a, b) => a % 6 === 0 && b % 4 === 2, candy: (a, b) => a === b && a > 0, station: (a, b) => a === 4 && b % 4 === 2 || a === 0 && b === 4,
  choc: (a, b) => b === 0 && a === 2, xmas: (a, b) => a + b === 4 && a > 0, hween: (a, b) => a % 4 === 0 && b % 4 === 2 && a > 0, easter: (a, b) => b > 0 && a === 0, ports: (a, b) => a % 4 === 0 && b % 4 === 2 && a > 0, dark: (a, b) => a === 2 && b % 4 === 0 };
// pillars left out, so that every arena has a drawing of its own
const GAPS = { station: (a, b) => a === 1 && b < 3 || a % 6 === 5 && b % 4 === 0, cave: (a, b) => (a + b) % 6 === 5, ocean: (a, b) => a % 4 === 1 && b % 4 === 0, candy: (a, b) => a + b < 3, hween: (a, b) => a === 3 && b % 4 === 0, easter: (a, b) => a === 1 && b % 4 === 2, train: (a, b) => a % 4 === 3 && b % 4 === 0, ports: (a, b) => a === 1 && b === 0, dark: (a, b) => a % 4 === 1 && b % 4 === 2 };
Object.assign(Game.prototype, {
  steel(x, y) { // is this cell a part of the drawing
    const ar = this.ar, a = abs(x - CX), b = abs(y - CY); if (y % 2) return false;
    if (OPEN.includes(ar)) return a % 4 === 3 && b % 4 === 2; if (this.gm === 'race') return x % 2 === 0;
    return x % 2 ? !!(BARS[ar] && BARS[ar](a, b)) : !(GAPS[ar] && GAPS[ar](a, b));
  },
  heat() { return Math.min(3, this.lvl + (this.grow ? this.t / 70 | 0 : 0)); },
  warm() { return this.demo ? 3 : WARM[this.lvl]; },
  drops() { const h = this.heat(); return ITKEYS.filter(k => (TIER[k] || 0) <= h); },
  events() { const h = this.heat(); return EVK.filter(k => EVTIER[k] <= h && k !== this.lastEv && k !== this.evk && !(this.gm === 'boss' && k === 'robots') && !(this.gm === 'soccer' && ['robots', 'dark', 'fruit'].includes(k))); },
  corners() { return starts(this.gm).filter(([x, y]) => this.free(x, y) && !this.a.some(a => a.hp > 0 && abs(a.x - x) + abs(a.y - y) < (a.bot ? 2 : 5))); }
});
