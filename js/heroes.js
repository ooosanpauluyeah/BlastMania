// The players' heroes in the style of the author's own sprites: a round head, a black line one pixel thick, stick eyes. People stand on the proportions of a small handheld RPG.
// A picture is 33x42: the middle is x 16, the top of the head is y 11, and what sticks out (ears, leaves, a fuse) goes higher. ox, oy say where the old 18x24 frame, in which the whole game counts, lies inside it.
// Adam's crown and the bee's wings move on their own: see gear.js
const HEROK = ['vega', 'ray', 'adam', 'aqua', 'lime', 'grape', 'mango', 'bunny', 'dolph', 'bee', 'cat', 'boom', 'aero', 'milk', 'berry', 'avo', 'lemon', 'toast', 'plum'], ISHERO = Object.fromEntries(HEROK.map(k => [k, 1]));
const HW = 33, HH = 42, HCX = 16, HTOP = 11, LINE = '#000000';
class Lay extends Map { // a layer of coloured pixels; x counts from the middle of the hero, y from the top of the head
  static k(x, y) { return (y + 64) * 256 + x + 128; }
  at(x, y) { return this.get(Lay.k(x, y)); }
  p(c, ...r) { for (const [x, y, w = 1, h = 1] of r) for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.set(Lay.k(x + i, y + j), c); return this; }
  edge() { const o = []; for (const q of this.keys()) for (const n of [q + 1, q - 1, q + 256, q - 256]) if (!this.has(n)) o.push(n); for (const n of o) this.set(n, LINE); return this; }
  add(l, dy = 0) { for (const [q, c] of l) this.set(q + dy * 256, c); return this; }
  rows(t, pal, cx, x0 = 0, y0 = 0) { t.forEach((r, y) => { for (let x = 0; x < r.length; x++) if (r[x] !== '.') this.p(r[x] === 'A' ? LINE : pal[r[x]], [x - cx + x0, y + y0]); }); return this; }
  draw(g, flip) { for (const [q, c] of this) { const x = (q & 255) - 128, y = (q >> 8) - 64; px(g, c, HCX + (flip ? -x : x), HTOP + y); } }
}
const heroLay = (() => {
  const PPL = {
    vega: { c: { B: '#1fabdd', C: '#1780cb', D: '#29c6eb', E: '#044990', F: '#f4f4f4', G: '#bbc5c7' },
      o: { a: '#838c8e', t: '#29c6eb', c: '#f4f4f4', z: '#c8d1d3', w: '#29c6eb', h: '#f4f4f4', q: '#838c8e', p: '#6a7577', P: '#4f5a5c', b: '#dae4e7', s: '#a0b2b6', B: '#b4c2c6', S: '#8496a0', G: '#bbc5c7' },
      f: '.......AAAAAAA.......|.....AABDDDDDCAA.....|....ABDDBDDDDDDCA....|...ABDEBDDDDCEDDCA...|..ABDEBDBDDDCEDEDDA..|..ABDEBDBDDDCEDEDDA..|..ABDEEBDDDDCEFEDDA..|.ABDDEFFEDDCEFFFEDDA.|ABBDDEAFFEEFFFAFEDCCA|ACCEGEFAFFFFFAFEGECCA|.AAGFFFAFFFFFAFFFGAA.|..AGFFFFFFFFAFFFFGA..|...AAFFFFAAAFFFFAA...|.....AFFFFFFFFFA.....|......AAFFFFFAA......',
      s: '.......AAAAAAA.......|.....AABDDDDDCAA.....|....ABDDBDDDDDDCA....|...ABDEBDDDDDDDDCA...|..ABDEBDDDCDDDDDDCA..|..ABDEBDDCDDDDCDDCA..|..ABDEBDDCDDDDECFFA..|.ABDDEBDDCDDECFFFFA..|ABDDEDBDDCDECFFAFFA..|ACDEDEBDDECCGFFFAFA..|ACEADEDDEDCGGFFFAFFA.|.AAEDEDDEDEGFFFFFFA..|...AAEDEEDEGFFAAFA...|.....AAEEEEGFFFFA....|.......AAAGGAAA......',
      b: '.......AAAAAAA.......|.....AABDDDDDCAA.....|....ABDDBDDDDDDCA....|...ABDEBDDDDCEDDCA...|..ABDEBDBDDDCEDEDDA..|..ABDEBDBDDDCEDEDDA..|..ABDEBDBDDDCEDEDDA..|.ABDDEBDBDDDCEDEDDCA.|ABBDDEBDDEDDCEDEDDCCA|ACCEDEBDDEDDCEDEDECCA|.AAEDEBDDEDDCEDEDEAA.|..AEEDEDDEDDEDEEEEA..|...AAEEAEDDEAEEEAA...|......AAEEEEEAA......|.......AAGGGAA.......' },
    ray: { c: { H: '#e8ecf4', K: '#2b2d42', k: '#2b2d42', R: '#f0304c', r: '#f0304c', F: '#f4e4d8', G: '#cbb4a4', P: '#f4c4b8', M: '#c8605c' },
      o: { a: '#343649', t: '#343649', c: '#4a4e6a', z: '#f0304c', w: '#f0304c', h: '#f4e4d8', q: '#26283a', p: '#3c4058', P: '#26283a', b: '#f0304c', s: '#ffffff', B: '#a8152f', S: '#c4c8d4', G: '#cbb4a4' },
      f: '.......AAAAAAA.......|.....AAHHHHHHHAA.....|....AHHAAAAAAAHHA....|...AHAAKKkkKKKAAHA...|...AHAKKkKKKKKKAHA...|..AHAKKkKKKKKKKKAHA..|..AHAKKKKKKKKKKKAHA..|.ARRAKKFKKFFKFKKARRA.|ARrRAKFFFFFFFFFKARrRA|ARRRAKFAFFFFFAFKARRRA|ARRRAKFAFFFFFAFKARRRA|.AAAAKPPFFFFFPPKAAAA.|....AKFFFMMMFFFKA....|.....AKFFFFFFFKA.....|......AAFFFFFAA......',
      s: '.......AAAAAAA.......|.....AAKAHHAKKAA.....|....AKKKAHHAKKKKA....|...AKKkKAHHAKkKKKA...|..AKKkKKAHHAKkKKKKA..|..AKkKKKAHHAKKKKKKA..|..AKkKKARRRRAKKKFKA..|..AKKKARRrrRRAKFFFA..|..AKKKARRrRRRAFFFFA..|..AKKKARRRRRRAFFAFA..|..AKKKKARRRRAKFFAFFA.|...AKKKKAAAAKFPPFFA..|....AKKKKKKKKFFFMA...|.....AAKKKKAAGFFFA...|........AAAGGAAA.....',
      b: '.......AAAAAAA.......|.....AAHHHHHHHAA.....|....AHHAAAAAAAHHA....|...AHAAKKkkKKKAAHA...|...AHAKKkKKKKKKAHA...|..AHAKKkKKKKKKKKAHA..|..AHAKKKKKKKKKKKAHA..|.ARRAKKKKKKKKKKKARRA.|ARrRAKKKKKKKKKKKARrRA|ARRRAKKKKKKKKKKKARRRA|ARRRAKKKKKKKKKKKARRRA|.AAAAKKKKKKKKKKKAAAA.|....AKKKKKKKKKKKA....|.....AAKKKKKKKAA.....|.......AAGGGAA.......' },
    adam: { c: { L: '#9a9eab', M: '#9a9eab', D: '#6c7080', F: '#fbeee4', G: '#d8bfb0', P: '#f8ccc0' },
      o: { a: '#f07818', t: '#f07818', c: '#ffd21f', z: '#fff4d8', w: '#ffd21f', h: '#fbeee4', q: '#8a3c14', p: '#8a5a3a', P: '#6a4028', b: '#5a3420', s: '#3c2014', B: '#472818', S: '#2c160c', G: '#d8bfb0' },
      f: '.......AAAAAAA.......|.....AALLMMMMMAA.....|....ALLMMLMMMMMDA....|...ALLMMLMMMMDMMDA...|..ALLMMLMMMMDMMMMDA..|..ALMMMMMMMDDMMMMDA..|..AMMDFFDMDFFFDMMDA..|..AMDFFFFDFFFFFDMDA..|..AMFFFFFFFFFFFFFMA..|.AFFFFFAFFFFFAFFFFFA.|.AFGFFFAFFFFFAFFFGFA.|..AAFPPFMFFFMFPPFAA..|....AFFFFMMMFFFFA....|.....AFFFFFFFFFA.....|......AAFFFFFAA......',
      s: '.......AAAAAAA.......|.....AALLMMMMMAA.....|...AALLMMMMMMMMMAA...|...ALLMMLMMMMDMMMA...|..ALLMMLMMMMDMMMMDA..|..ALMMLMMMMDMMMDMDA..|..AMMMMMMMMDMMFFDMA..|..AMMMMMMDMDFFFFFDA..|..ADMMMMMDFFFFFFFFA..|..ADMMMDAFFGFFFFAFA..|...ADMMDAFGFFFFFAFFA.|....ADDDAFFFFPPMFFA..|.....AADDFFFFFFFMMA..|.......AAGFFFFFFA....|........AAAGGAAA.....',
      b: '.......AAAAAAA.......|.....AALLMMMMMAA.....|....ALLMMLMMMMMDA....|...ALLMMLMMMMDMMDA...|..ALLMMLMMMMDMMMMDA..|..ALMMLMMMMMDMMMMDA..|..AMMMLMMMMMDMMMMDA..|..AMMMLMMMMMDMMMMDA..|..AMMMMMMMMMMMMMMDA..|.AFAMMLMMMMMDMMMDAFA.|.AFAMMMMMMMMDMMMDAFA.|..AADMMMMMMMMMDDDAA..|....ADDDDDDDDDDDA....|.....AAFFFFFFFAA.....|.......AAGGGAA.......' }
  };
  const COAT = {
    stand: '......AtAGGGAtA......|.....AtaAcGcAatA.....|.....AaAcczccAaA.....|....AaaAcczccAaaA....|....AaAAcczccAAaA....|....AwAAcczccAAwA....|....AhAAqqqqqAAhA....|.....A.ApppppA.A.....|.......AppAppA.......|.......AppAppA.......|.......AbbAbbA.......|......AsssAsssA......|.......AAA.AAA.......',
    step: '......AtAGGGAtA......|.....AtaAcGcAatA.....|....AaaAcczccAaaA....|....AaAAcczccAaaA....|....AwAAcczccAAaA....|....AhAAcczccAAwA....|.....AAAqqqqqAAhA....|......AppppppAAA.....|.....ApppAAPPA.......|....AbbbA.ABBA.......|....AssA..ABBBA......|.....AA...ASSSA......|...........AAA.......',
    win: '......AtAGGGAtA......|.......AacGcaA.......|.......AcczccA.......|.......AcczccA.......|.......AcczccA.......|.......AcczccA.......|.......AcczccA.......|.......AqqqqqA.......|.......AppAppA.......|.......AppAppA.......|.......AbbAbbA.......|......AsssAsssA......|.......AAA.AAA.......',
    side: '........AtccA........|.......AtaAccA.......|.......AaaAccA.......|.......AaaAccA.......|.......AaaAccA.......|.......AwwAccA.......|.......AhhAqqA.......|........AApppA.......|........ApppA........|........ApppA........|........AbbbA........|........AssssA.......|.........AAAA........',
    side1: '........AtccA........|.......ActtccA.......|.......AcAaaccA......|.......AccAaaAA......|.......AcccAawA......|.......AccccAhhA.....|.......AqqqqqAA......|......AppppppA.......|.....ApppAAPPPA......|...AbbAA...APPA......|...AssbA...ABBBA.....|....AAA....ASSSSA....|............AAAA.....',
    side3: '........AtccA........|.......AtcccA........|......AaaAcccA.......|.....AaaAccccA.......|....AwaAcccccA.......|....AhhAcccccA.......|.....AAAqqqqqA.......|.......AppppppA......|......APPAAppppA.....|.....APPA...AppA.....|....ABBBA...AbbbA....|....ASSA....AssssA...|.....AA......AAAA....'
  };
  const MASK = { round: [1, 3, 5, 6, 6, 7, 7, 7, 7, 7, 6, 5, 4], berry: [0, 5, 6, 7, 8, 8, 8, 8, 8, 7, 7, 6, 5, 4], avo: [-3, 2, 3, 4, 4, 5, 5, 6, 6, 7, 8, 8, 8, 8, 8, 7, 6], lemon: [1, 3, 5, 6, 7, 7, 8, 9, 8, 7, 7, 6, 4], toast: [0, 6, 8, 8, 8, 7, 7, 7, 7, 7, 7, 7, 7, 7], plum: [0, 3, 5, 6, 6, 7, 7, 8, 8, 8, 8, 7, 6, 4], milk: [0, 4, 5, 6, 7, 7, 7, 7, 7, 7, 7, 7, 7, 7] };
  const JEL = { aqua: ['#3a6cf0', '#3a9cf4', '#2cc8ec', '#34e8d8', '#b0fff0', '#a8b8fc', '#05194e', '#2759dc'], lime: ['#1f9a6a', '#35c46e', '#74dc58', '#b4f84c', '#eaffa8', '#a6ecc8', '#06371f', '#16784f'], grape: ['#7a3cf0', '#a05cf4', '#cf7cf0', '#fc9cd8', '#ffe0f4', '#d4bcff', '#250a52', '#6129cc'], mango: ['#f4662c', '#ff9428', '#ffbe20', '#ffe63a', '#fffab8', '#ffc8a4', '#4c1604', '#d84c1c'] };
  const HEAD = { bunny: ['#8a4c28', '#b4703c', '#cf8c55', '#e9b07c', '#fbdcb4', '#e6bd98'], dolph: ['#2c5fd0', '#3b82e4', '#4a9fe6', '#74c4f2', '#c4ecfc', '#b4ccfc'], bee: ['#f08c14', '#ffae1c', '#ffcf2e', '#ffe660', '#fff9c0', '#ffe3ac'], cat: ['#474c86', '#565c94', '#6a72ac', '#868ec4', '#bcc4ee', '#a6acda'], boom: ['#2f6ce4', '#3f97f2', '#5fc4ff', '#92e0ff', '#dcf8ff', '#b8d0fc'], milk: ['#b4c6ee', '#ccdaf6', '#e2ecfc', '#f5f9ff', '#ffffff', '#ffffff'], berry: ['#c4163c', '#e62c4c', '#ff4664', '#ff7480', '#ffc0c0', '#ffa8b0'], avo: ['#2f9440', '#4cb648', '#7ed957', '#aeea74', '#e6ffb4', '#b4eca0'], lemon: ['#f0961a', '#ffb824', '#ffd836', '#ffec6c', '#fffcc8', '#ffe8a8'], toast: ['#dc9450', '#f0b470', '#fbd098', '#ffe6bc', '#fff6e0', '#ffe8cc'], plum: ['#5226b4', '#7238d8', '#9b55f0', '#bc80fa', '#e6c8ff', '#c0a4fc'], aero: ['#2474dc', '#36a0ee', '#54c6f6', '#8ce860', '#d4ffa0', '#b4d4fc'] };
  const SUIT = { bunny: ['#3d9cf5', '#cf8c55', '#fff2de'], dolph: ['#19c0c0', '#4a9fe6', '#ffd02e'], bee: ['#ffcf2e', '#ffcf2e', '#4a3830'], cat: ['#ffc42e', '#6a72ac', '#a94fe0'], boom: ['#ff4d3d', '#ffd02e', '#ffd02e'], milk: ['#3d8bff', '#eef4ff', '#ff5a4e'], berry: ['#2fbf71', '#ff4664', '#ff5a4e'], avo: ['#a06434', '#7ed957', '#ff5a4e'], lemon: ['#2fbf71', '#ffd836', '#ff5a4e'], toast: ['#ff4d6d', '#fbd098', '#ff5a4e'], plum: ['#40cf5e', '#9b55f0', '#ff5a4e'], aero: ['#f2f8ff', '#54c6f6', '#6fd62c'] };
  const BODY = {
    front: '......AAAAAAA......|......KCCCCCK......|...AHJKKKKKKKJHA...|..AHHJDDDDDDDJHHA..|.AGHHJHHHHHHHJHHGA.|.AGGJHHHHHHHHHJGGA.|.ACCJGGGGGGGGGJCCA.|.ABBJMGMGMGMGMJBBA.|..AAACCCCCCCCCAAA..|....ABBBBBBBBBA....',
    stand: '......KCCCCCK......|.....JKKKKKKKJ.....|.....DDDJDDDDD.....|.....HHHJHHHHH.....|.....HHHJHHHHH.....|.....HHHJHHHHH.....|.....CCCJGGGGG.....|.....BCBJGGGGG.....|.....JJJJCCCCC.....|......BBBBBBB......',
    fwd: '......KCCCCCK......|.....JKKKKKKKJ.....|.....DDDJDDDDD.....|.....HHJHHJHHH.....|.....HHJHHHJHH.....|.....HHHJHHHJH.....|.....GGGGJCCCJ.....|.....GGGGJBCBJ.....|.....CCCCCJJJC.....|......BBBBBBB......',
    back: '......KCCCCCK......|.....JKKKKKKKJ.....|.....DDDJDDDDD.....|....HHHJHHHHHH.....|...HHHJHHHHHHH.....|...HHHJGGGGGGG.....|...CCCJGGGGGGG.....|...BCBJGGGGGGG.....|....JJCCCCCCCC.....|......BBBBBBB......'
  };  const K = LINE, mix = (a, b, k) => '#' + blend(rgbOf(a), rgbOf(b), k).map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join(''), cut = s => s.split('|'), flipRows = t => t.map(r => [...r].reverse().join(''));
  const full = c => { const s = mix(c, '#1c1250', .16); return [mix(c, '#1c1250', .3), c, c, c, s, s, mix(c, '#0c0830', .78), mix(c, '#1c1250', .5)]; }; // flat cloth: shade, colour, hem, line, cuff
  const shirt = k => JEL[k] || full(SUIT[k][0]), hands = k => JEL[k] || full(SUIT[k][1]), TONE = { D: 0, H: 1, G: 2, C: 3, B: 4, M: 3, L: 2, J: 6, K: 7 };
  // ---- people ----
  function person(kind, d, fr, face) {
    const h = PPL[kind], o = { ...h.o }, c = h.c, F = c.F, lip = { adam: '#7a3030' }[kind], up = fr === 'w' && d === 2, tor = new Lay, hd = new Lay, top = new Lay;
    if (!d) { o.z = o.c; if (kind !== 'vega') o.c = o.z = o.a; }
    let t = cut(COAT[d === 1 ? fr === 1 ? 'side1' : fr === 3 ? 'side3' : 'side' : up ? 'win' : fr === 1 || fr === 3 ? 'step' : 'stand']); if (fr === 3 && d !== 1) t = flipRows(t);
    tor.rows(t, o, 10, 0, 15); if (kind === 'adam' && d === 2) for (const [q, v] of tor) { const x = (q & 255) - 128; if (x >= 1 && x <= 2 && v === o.c) tor.set(q, o.a); } // one half of the jacket is orange
    hd.rows(cut(h[d === 2 ? 'f' : d ? 's' : 'b']), c, 10); if (lip && d) hd.p(lip, ...(d === 2 ? [[-2, 11], [2, 11], [-1, 12, 3]] : [[5, 11], [6, 12, 2]]));
    if (d && 'bxw'.includes(face)) for (const s of d === 2 ? [-1, 1] : [1]) {
      const x = d === 2 ? 3 * s : 6; hd.p(F, [x, 9, 1, 2]); if (kind === 'vega') hd.p(F, [d === 2 ? x + s : 5, 8]);
      if (face === 'b') hd.p(K, [x - 1, 10, 3]); else if (face === 'w') hd.p(K, [x - 1, 10], [x, 9], [x + 1, 10]); else hd.p(K, [x + s, 9], [x, 10], [x + s, 11]);
    }
    if (face === 'w' && d === 2) hd.p(F, [-2, 11, 5, 2], [-1, 13, 3]).p(K, [-1, 12, 3]).p('#e8364f', [-1, 13, 3]);
    if (face === 'x') { // the mouth turns down
      const old = kind === 'vega' ? [K] : [lip, c.M]; for (const [x, y] of d === 2 ? [-3, -2, -1, 0, 1, 2, 3].flatMap(x => [[x, 11], [x, 12]]) : kind === 'vega' ? [[4, 11], [5, 11]] : [[5, 11], [6, 12], [7, 12]]) if (hd.at(x, y) && old.includes(hd.at(x, y))) hd.p(F, [x, y]);
      hd.p(K, ...(d === 2 ? [[-1, 12], [0, 11], [1, 12]] : [[5, 12], [6, 11]]));
    }
    if (up) { for (const s of [1, -1]) top.p(o.a, ...[[4, 16], [5, 16], [5, 15], [6, 15], [6, 14], [7, 14], [7, 13]].map(([x, y]) => [s * x, y])).p(o.w, [s * 8, 12, 1, 2]).p(o.h, [s * 8, 10, 1, 2], [s * 9, 10, 1, 3]); top.edge(); }
    return { low: [tor], head: [hd], top, dy: 0 };
  }
  // ---- everybody else: a ball or a shape for the head, a plump body ----
  const span = m => new Map(m.slice(1).map((v, i) => [m[0] + i, v]));
  function ball(l, m, R, n) { // n: flat colour with one shade on the right and below; 0: jelly, dithered light and a shine
    const ys = [...m.keys()], t = ys[0], b = ys[ys.length - 1];
    for (const y of ys) { const z = m.get(y), v = Math.max(0, Math.min(3, (y - 1.6) / 8.6 * 3)), q = v | 0, f = v - q;
      for (let x = -z; x <= z; x++) { let i = q + (f > .68 || f > .3 && !(x + y & 1) ? 1 : 0); if (abs(x) === z && y > 3) i = Math.max(0, i - 1); l.p(n ? x > z - 2 && y > t || y === b || y === b - 1 && x > 3 - z ? R[n - 1] : R[n] : R[Math.min(3, i)], [x, y]); } }
    if (!n) { const z = m.get(t); l.p(R[4], [-z, t, z * 2]).p(R[3], [z - 1, t, 2]).p(R[5], [-1, t + 1, 4], [-2, t + 2, 5]).p('#ffffff', [-3, t + 1, 2], [-2, t + 1], [-3, t + 2]).p(R[5], [-5, 3], [-6, 4], [-4, 4], [-5, 5]).p('#ffffff', [-5, 4]); }
  }
  function plump(kind, d, fr) {
    const jel = JEL[kind], sh = shirt(kind), ha = hands(kind), bo = jel || full(SUIT[kind][2]), legs = new Lay, tor = new Lay, walk = fr === 1 || fr === 3, up = walk ? -1 : 0, side = d === 1, win = fr === 'w' && !side, dark = [undefined, sh[6]];
    cut(BODY[side ? fr === 1 ? 'fwd' : fr === 3 ? 'back' : 'stand' : 'front']).forEach((r, y) => {
      const a = r.indexOf('J'), z = r.lastIndexOf('J');
      for (let x = 0; x < r.length; x++) {
        let k = r[x]; if (k === '.') continue; const arm = a >= 0 && (side ? y < 8 && (fr === 1 ? x > a && x < z : x < a) : x < a || x > z);
        if (win) { if (arm || k === 'A' && abs(x - 9) > 5) continue; if (k === 'J') k = 'A'; }
        const R = y === 1 && !jel ? kind === 'boom' ? full('#ffd9b0') : ha : arm && y >= 6 ? ha : sh; tor.p(k === 'A' ? K : R[TONE[k]], [x - 9, y + 12 + up]);
      }
    });
    const u = 12 + up, on = (y, a, b, no) => { const q = []; for (let x = a; x <= b; x++) if (!no.includes(tor.at(x, y + u))) q.push([x, y + u]); return q; };
    if (kind === 'bee') for (const y of [4, 7]) tor.p('#3c2c26', ...on(y, -6, 6, [...dark, K]).filter(([x]) => side || abs(x) <= (y < 5 ? 3 : 4)));
    if (['bunny', 'milk', 'berry', 'lemon', 'toast', 'plum', 'dolph'].includes(kind)) tor.p('#ffffff', ...(side ? on(5, -6, 6, dark) : on(5, -4, 4, dark)));
    if (d === 2 && kind === 'avo') tor.p('#eefcb0', [-2, 4 + u, 5, 3], [-1, 3 + u, 3, 5]); if (d === 2 && kind === 'cat') tor.p('#ffffff', [-2, 5 + u, 2]);
    if (!side && kind === 'aero') tor.p('#6fd62c', [-3, 5 + u, 7]); if (!side && kind === 'boom') tor.p('#ffffff', [-4, 7 + u, 9]); if (d === 2 && kind === 'boom') tor.p('#ffd02e', [-1, 7 + u, 3]);
    const leg = (x, dy, w = 3) => { const q = new Lay; [6, 2, 3, 4].forEach((n, j) => q.p(bo[n], [x, 22 + j + dy, w])); if (!dy && walk) q.p(bo[6], [x, 21, w]); legs.add(q.edge()); };
    for (const q of side ? fr === 1 ? [[-5, -1, 4], [1, 0, 4]] : fr === 3 ? [[-6, 0, 4], [1, -1, 4]] : [[-3, 0, 6]] : fr === 1 ? [[-3, -2], [2, 0]] : fr === 3 ? [[1, -2], [-4, 0]] : [[-4, 0], [2, 0]]) leg(...q);
    if (side) tor.edge(); return { legs, tor, up, arms: win && raised(sh, ha) };
  }
  function raised(sh, ha) { const l = new Lay; for (const m of [1, -1]) l.p(sh[1], ...[[7, 15], [7, 16], [8, 14], [8, 15], [9, 13], [9, 14]].map(([x, y]) => [m * x, y])).p(sh[0], [m * 7, 16]).p(ha[3], [m * 9, 11], [m * 10, 11], [m * 10, 12]).p(ha[2], [m * 9, 12]); return l.edge(); }
  function face(l, d, f, blush, cat, e) {
    if (!d) return; const m = d === 2 ? 0 : 5;
    (d === 2 ? [-3, 3] : [4]).forEach((x, i) => { const s = d === 2 && !i ? 1 : -1; if (f === 'b') l.p(K, [x - 1, e + 1, 3]); else if (f === 'x') l.p(K, [x - s, e], [x, e + 1], [x - s, e + 2]); else if (f === 'w') l.p(K, [x - 1, e + 1], [x, e], [x + 1, e + 1]); else l.p(K, [x, e, 1, 3]); });
    l.p(blush, ...(d === 2 ? [[-6, e + 4, 2], [5, e + 4, 2]] : [[0, e + 4, 2]]));
    if (f === 'w') l.p(K, [m - 1, e + 3, 3]).p('#e8364f', [m - 1, e + 4, 3]); else if (f === 'x') l.p(K, [m, e + 4]); else if (cat) l.p(K, [m - 1, e + 4], [m, e + 5], [m + 1, e + 4]);
  }
  function head(kind, d, f) {
    const back = new Lay, l = new Lay, top = new Lay, side = d === 1, R = JEL[kind] || HEAD[kind]; if (JEL[kind]) { ball(l, span(MASK.round), R, 0); face(l, d, f, kind === 'grape' ? '#ff78c0' : '#ff9cae', 0, 6); return { back, l: l.edge(), top }; }
    const m = span(MASK[kind] || MASK.round); let e = 6; ball(l, m, R, kind === 'milk' || kind === 'toast' ? 3 : 2);
    if (kind === 'bunny') {
      for (const x of side ? [-5, 0] : [-6, 3]) { back.p(R[2], [x, -7, 4, 10]).p(R[1], [x + 3, -6, 1, 9]); back.delete(Lay.k(x, -7)); back.delete(Lay.k(x + 3, -7)); if (d) back.p('#ff9ac0', [x + 1, -5, 2, 7]); }
      if (d === 2) l.p('#fff2de', [-3, 10, 7, 3], [-2, 9, 5]).p('#ff7fa8', [0, 9]); if (side) l.p('#fff2de', [2, 10, 5, 2], [2, 12, 4]).p('#ff7fa8', [7, 9]);
    }
    if (kind === 'dolph') {
      if (side) back.p(R[1], [-4, -4, 2, 2], [-4, -2, 4, 2], [-4, 0, 6, 2]).p(R[2], [-4, -4, 1, 4]); else back.p(R[1], [-1, -4, 2, 2], [-2, -2, 4, 2], [-3, 0, 6, 2]).p(R[2], [-1, -4, 1, 2], [-2, -2, 1, 2]);
      const B = '#f2fbff', S = '#cfeafc'; if (d === 2) l.p(B, [-5, 7, 11, 4], [-4, 6, 4], [1, 6, 4]).p(S, [-5, 11, 11], [-4, 12, 9]); if (side) l.p(B, [0, 7, 8, 4], [1, 6, 6]).p(S, [1, 11, 6], [1, 12, 5]).p(R[2], [8, 8, 2]).p(B, [8, 9, 2]);
    }
    if (kind === 'bee') { const S = '#3c2c26'; for (const x of side ? [0, 5] : [-3, 3]) back.p(S, [x, -2, 1, 4], [x + (x < 1 && !side ? -1 : 0), -4, 2, 2]); if (!d) l.p(S, [-7, 5, 15, 2], [-6, 9, 13, 2]); if (side) l.p(S, [-6, 4, 1, 7], [-3, 2, 1, 11]); }
    if (kind === 'cat') {
      for (const s of [-1, 1]) { [[6, 6], [5, 6], [4, 7], [3, 7], [2, 7]].forEach(([a, b], y) => { for (let x = a; x <= b; x++) back.p(s < 0 ? R[2] : R[1], [s * x, y - 3]); }); if (d) back.p('#ff9ac0', [s * 5, 0, 1, 2], [s * 6, 1], [s * 4, 1]); }
      if (d) { const a = side ? -1 : -6, z = side ? 7 : 6; for (let y = 4; y < 12; y++) { const n = y > 4 && y < 11 ? 1 : 0; for (let x = a - n; x <= z + n; x++) if (l.at(x, y)) l.p(K, [x, y]); } l.p(K, [a + 1, 3, z - a - 1], [a + 1, 11, z - a - 1]);
        for (let y = 4; y < 11; y++) { const n = y > 4 && y < 10 ? 0 : 1; for (let x = a + n; x <= z - n; x++) l.p(y < 9 ? '#7cecb4' : '#4fd8a0', [x, y]); } e = 5; }
    }
    if (kind === 'boom') {
      l.p('#ffffff', side ? [-3, 1, 3, 10] : [-1, 1, 3, d ? 5 : 12]); if (!d) l.p('#dbe8ff', [1, 2, 1, 11]); back.p('#4a4f7d', [-1, -2, 3, 3]).p('#e0a35c', [2, -3], [3, -4]).p('#ffd02e', [4, -5, 2, 2]);
      const S = '#ffe2c0', D = '#f2c094'; if (d === 2) l.p(S, [-5, 6, 11, 5], [-4, 5, 9]).p(D, [-5, 11, 11], [-4, 12, 9]).p(R[0], [-4, 4, 9], [-5, 5], [5, 5], [-6, 6, 1, 5], [6, 6, 1, 5]); if (side) l.p(S, [0, 6, 8, 5], [1, 5, 6]).p(D, [1, 11, 6], [1, 12, 5]).p(R[0], [0, 4, 7], [0, 5], [-1, 6, 1, 5], [0, 11]);
    }
    if (kind === 'milk') {
      const B = '#3d8bff', D = '#2566cf'; back.p(B, [-3, -4, 7, 4]).p(D, [3, -4, 1, 4], [-3, -1, 7]); l.p(R[0], [7, 3, 1, 10]).p(B, [-7, 12, 14]).p(D, [7, 12]); for (const y of [1, 2]) l.p(B, [-m.get(y), y, m.get(y) * 2 + 1]); l.p(D, [-6, 3, 13]);
      if (!d) l.p(B, [0, 5], [-1, 6, 3], [-2, 7, 5, 3], [-1, 10, 3]);
    }
    if (kind === 'berry') {
      l.p('#ffd98a', ...(side ? [[-6, 5], [-3, 7], [-6, 8], [-3, 11], [3, 11], [2, 4]] : [[-6, 5], [0, 4], [6, 5], [-7, 8], [7, 8], [-3, 11], [3, 11], ...(d ? [] : [[-3, 7], [3, 7], [0, 9]])]));
      const D = '#1f8a50', G = '#2fbf71'; l.p(G, [-5, 0, 11], [-6, 1, 13], [-5, 2, 3], [-1, 2, 3, 2], [3, 2, 3], [-4, 3], [4, 3]).p(D, [5, 1, 2], [1, 3]); back.p(D, [0, -3, 1, 3]).p(G, [1, -3, 2], [0, -2, 2, 2]);
    }
    if (kind === 'plum') { const D = '#1f8a50', G = '#40cf5e'; l.p(G, [-3, 0, 7], [-5, 1, 11], [-6, 2, 3], [-1, 2, 3, 2], [4, 2, 3], [-5, 3], [5, 3]).p(D, [4, 1, 2]); back.p(D, [-1, -3, 3, 3]).p(G, [-1, -3, 2, 2]); }
    if (kind === 'lemon' || kind === 'avo') {
      const t = [...m.keys()][0]; back.p('#7a4a24', [0, t - 2, 1, 3]).p('#40cf5e', [1, t - 3, 5, 2], [2, t - 4, 3]).p('#1f8a50', [3, t - 1, 3]);
      if (kind === 'avo' && d) { const x = side ? 2 : 0; l.p('#f4ffc4', [x - 5, 6, side ? 10 : 11, 5], [x - 4, 5, 9, 7], [x - 3, 4, 7, 9]).p('#dcf49c', [x - 4, 11, 9], [x - 3, 12, 7]); }
    }
    if (kind === 'toast') { for (const [y, z] of m) l.p('#c47a38', [-z, y], [z, y], ...(y === 0 || y === 12 ? [[-z, y, z * 2 + 1]] : [])); l.p('#e8a860', [-5, 0, 8]); back.p('#ffdf3f', [-4, -2, 8, 3]); l.p('#ffdf3f', [-4, 0, 8], [2, 1, 2, 2]).p('#f0b820', [3, 1, 1, 2]); }
    if (kind === 'aero') {
      for (let y = 8; y < 13; y++) { const z = m.get(y); for (let x = -z; x <= z; x++) l.p(x > z - 2 || y > 10 ? '#4fb838' : '#74d848', [x, y]); } l.p('#62cc3c', [-6, 7, 3], [1, 7, 3]);
      back.p('#1f8a50', [0, -3, 1, 4]).p('#40cf5e', [1, -5, 5, 2], [2, -6, 3], [-5, -4, 5, 2], [-4, -5, 3]);
    }
    face(l, d, f, { berry: '#ffc4c4', boom: '#ff9cae', toast: '#ff9c9c', aero: '#ff9cae', plum: '#ff94d0', cat: '#ff9cc0' }[kind] || '#ff8fa6', kind === 'cat', e);
    if (kind === 'cat' && d) for (const y of [6, 9]) top.p(K, [-10, y, 3], ...(d === 2 ? [[8, y, 3]] : []));
    return { back: back.edge(), l: l.edge(), top };
  }
  // fr: 0-3 walk cycle, 'i' breathing, 'b' blink, 'x' hurt, 'w' victory with both hands up, 's' a smile for portraits
  return (kind, d, fr) => {
    const f = fr === 's' ? 'w' : 'bxw'.includes(fr) ? fr : 0, out = new Lay, nod = fr === 'i' ? 1 : 0;
    if (PPL[kind]) { const q = person(kind, d, fr, f); for (const l of q.low) out.add(l); for (const l of q.head) out.add(l, nod); out.add(q.top); }
    else {
      const b = plump(kind, d, fr), h = head(kind, d, f), up = b.up + nod;
      if (kind === 'cat') { const s = d === 1 ? -1 : 1, t = new Lay; for (const [c, x, y, w, n] of [['#565c94', 7, 19, 3, 2], ['#565c94', 9, 15, 2, 5], ['#bcc4ee', 9, 15, 2, 1]]) t.p(c, [s > 0 ? x : 1 - x - w, y, w, n]); out.add(t.edge(), b.up); }
      out.add(b.legs).add(b.tor).add(h.back, up).add(h.l, up); if (b.arms) out.add(b.arms, up); out.add(h.top, up);
    }
    for (const [q, c] of [...out]) if (c !== K) for (const n of [q + 1, q - 1, q + 256, q - 256]) if (!out.has(n)) out.set(n, K); // colour never touches the floor
    return out;
  };
})();
const heroN = (kind, dir, fr) => memo('N' + kind + dir + fr, HW, HH, g => { const win = fr === 'w0' || fr === 'w1'; if (fr === 'w1') g.translate(0, -2); heroLay(kind, dir === 3 ? 1 : dir, win ? 'w' : fr).draw(g, dir === 3); });
const heroFeet = kind => kind === 'vega' || kind === 'ray' || kind === 'adam' ? 15 : 14; // people are a pixel taller
