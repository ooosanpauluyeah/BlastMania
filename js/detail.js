// More detail without a new style: the same drawn sprites get one clean light on top, one clean shade below and a tinted outline
let RAW = false; // while true, pictures come out flat, without outline
const RGB = {}, rgbOf = c => RGB[c] || (RGB[c] = (n => [n >> 16, n >> 8 & 255, n & 255])(parseInt(c.length === 4 ? c.slice(1).replace(/./g, '$&$&') : c.slice(1), 16)));
const blend = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k), lum = c => c[0] * .3 + c[1] * .59 + c[2] * .11;
const tone = (c, d) => d >= 0 ? blend(c, [255, 252, 232], d) : blend(c, blend(c.map(v => v * .42), [52, 34, 120], .35), Math.min(1, -d * 1.5)); // up to warm light, down to violet shade
const kin = (a, b) => { const ma = Math.max(...a), mb = Math.max(...b), ia = Math.min(...a), ib = Math.min(...b), sa = ma - ia, sb = mb - ib; if (sa < 34 && sb < 60 || sb < 34 && sa < 60) return 1; if (sa < 34 || sb < 34) return 0; const h = c => Math.atan2(1.732 * (c[1] - c[2]), 2 * c[0] - c[1] - c[2]), d = abs(h(a) - h(b)); return Math.min(d, 6.283 - d) < .5; };
function detail(g, w, h, o = {}) {
  if (RAW) return;
  const im = g.getImageData(0, 0, w, h), D = im.data, n = w * h, C = new Array(n).fill(null), K = new Int32Array(n).fill(-1); for (let i = 0; i < n; i++) if (D[i * 4 + 3] > 200) { C[i] = [D[i * 4], D[i * 4 + 1], D[i * 4 + 2]]; K[i] = C[i][0] << 16 | C[i][1] << 8 | C[i][2]; }
  const ink = parseInt(INK.slice(1), 16), big = new Int32Array(n), seen = new Uint8Array(n); // size of every spot of one colour
  for (let i = 0; i < n; i++) if (C[i] && !seen[i]) { const q = [i]; seen[i] = 1; for (let j = 0; j < q.length; j++) { const x = q[j] % w, y = q[j] / w | 0; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = x + a, Y = y + b, k = Y * w + X; if (X >= 0 && Y >= 0 && X < w && Y < h && !seen[k] && K[k] === K[i]) { seen[k] = 1; q.push(k); } } } for (const j of q) big[j] = q.length; }
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = y * w + x, c = C[i]; if (!c || K[i] === ink || big[i] < 5) continue; const at = (a, b) => { const X = x + a, Y = y + b; return X < 0 || Y < 0 || X >= w || Y >= h ? null : C[Y * w + X]; }, u = at(0, -1), d = at(0, 1), l = at(-1, 0), r = at(1, 0); let t = 0;
    if (!u) t = o.flat ? 0 : .2; else if (!d || !r) t = o.flat ? 0 : -.24; else if (big[i] > 7 && lum(u) > 50 && !kin(u, c)) t = -.17; // one light, one shade, one cast shadow and nothing in between
    let m = c; if (o.soft) for (const q of [r, d]) if (q && lum(q) < lum(c) - 14 && kin(q, c)) { m = blend(c, q, .4); break; } // hair: the strands flow into each other
    const v = tone(m, t); D[i * 4] = v[0]; D[i * 4 + 1] = v[1]; D[i * 4 + 2] = v[2];
  }
  g.putImageData(im, 0, 0);
}
function edge(g, w, h) { // the outline takes a little of the colour it holds
  if (RAW) return;
  const im = g.getImageData(0, 0, w, h), D = im.data, s = new Uint8ClampedArray(D), I = rgbOf(INK), on = (x, y) => x >= 0 && y >= 0 && x < w && y < h && s[(y * w + x) * 4 + 3] > 0;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (!on(x, y)) for (const [a, b, k] of [[0, 1, .34], [1, 0, .3], [-1, 0, .16], [0, -1, .12]]) if (on(x + a, y + b)) { const j = ((y + b) * w + x + a) * 4, v = blend(I, [s[j] * .55, s[j + 1] * .55, s[j + 2] * .55], k), i = (y * w + x) * 4; D[i] = v[0]; D[i + 1] = v[1]; D[i + 2] = v[2]; D[i + 3] = 255; break; }
  g.putImageData(im, 0, 0);
}
