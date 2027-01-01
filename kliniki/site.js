// site.js — περιβάλλων χώρος κατά το σχέδιο 1 (κάτοψη ισογείου): κήποι, ράμπα εισόδου, κυκλοφορία οχημάτων, δέντρα. Τα γειτονικά κτίρια είναι απλοί όγκοι.
import * as THREE from 'three';
import { Builder } from './core.js';
const hash = (a, b) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };
// ελαφριά κλίση του οικοπέδου, από +0,70 πίσω σε +0,30 στον δρόμο (στάθμες του σχεδίου)
export const gy = (x, z) => { const X = Math.max(-26, Math.min(20, x)), Z = Math.max(-9, Math.min(36, z)); return .66 - .006 * X - .0085 * Z; };
// κόμη από κάρτες φύλλων γύρω από το κέντρο c (ακτίνα cr, ύψος cr·sy)
export function crown(B, m, c, cr, sy, n, seed) {
  const r = new THREE.Vector3(), u = new THREE.Vector3(), nn = new THREE.Vector3(), up = new THREE.Vector3();
  for (let k = 0; k < n; k++) {
    const th = hash(seed + k, 3) * 6.283, cz = -0.4 + 1.4 * hash(seed + k, 5), sr = Math.sqrt(Math.max(0, 1 - cz * cz)), d = [Math.cos(th) * sr, cz, Math.sin(th) * sr];
    const rad = .62 + .3 * hash(k, seed + 2), p = [c[0] + d[0] * cr * rad, c[1] + d[1] * cr * sy * rad, c[2] + d[2] * cr * rad], s = cr * (.47 + .24 * hash(k, seed + 9));
    const a2 = hash(seed + k, 11) * 6.283, c2 = 2 * hash(seed + k, 13) - 1, s2 = Math.sqrt(1 - c2 * c2); nn.set(d[0] * .5 + Math.cos(a2) * s2, d[1] * .5 + c2, d[2] * .5 + Math.sin(a2) * s2).normalize();
    if (Math.abs(nn.y) > .9) up.set(1, 0, 0); else up.set(0, 1, 0); r.crossVectors(up, nn).normalize(); u.crossVectors(nn, r);
    const roll = hash(seed + k, 17) * 6.283, ca = Math.cos(roll) * s, sa = Math.sin(roll) * s;
    B.card(m, p, [r.x * ca + u.x * sa, r.y * ca + u.y * sa, r.z * ca + u.z * sa], [-r.x * sa + u.x * ca, -r.y * sa + u.y * ca, -r.z * sa + u.z * ca], [c[0], c[1] - cr * sy * .35, c[2]]);
  }
}
function tree(B, x, z, r, i) {
  const pine = hash(i, 21) > .84, h = (pine ? 3.0 : 2.0) + hash(i, 1) * 1.0, cr = r * (.95 + hash(i, 2) * .3), sy = pine ? .52 : .78 + hash(i, 6) * .12, cy = h + cr * sy * .85, m = ['leafA', 'leafB', 'leafA', 'leafD'][i % 4];
  B.cyl('trunk', x, z, .19, -0.2, cy - cr * sy * .2, 7, .1);
  for (let k = 0; k < 3; k++) { const a = hash(i, 30 + k) * 6.283, l = cr * .5; B.bar('trunk', [x, h * .85, z], [x + Math.cos(a) * l, cy + cr * sy * .1, z + Math.sin(a) * l], .09); }
  B.blob('leafCore', x, cy, z, cr * .6, cr * sy * .6, cr * .6, i + 1, 1, .2);
  crown(B, m, [x, cy, z], cr, sy, 32, i * 31 + 5);
}
function shrub(B, x, z, r, i, flower) {
  const cy = -0.15 + r * .7; B.blob('leafCore', x, cy, z, r * .62, r * .55, r * .62, i + 5, 1, .2); crown(B, flower ? 'leafF' : (i % 2 ? 'leafA' : 'leafD'), [x, cy, z], r, .8, 12, i * 17 + 1);
}
const GY = 0;
// προφίλ οχημάτων: [θέση κατά μήκος, ύψος, ημιπλάτος], ύψος κάτω άκρης παραθύρων, υλικό ανά διάστημα (πλευρά, επάνω όψη: g τζάμι, p χρώμα)
const CARS = {
  hatch: { b: .93, r: .32, ax: [-1.24, 1.30], P: [[-2.02, .5, .6], [-2, .82, .76], [-1.92, 1.02, .825], [-1.6, 1.36, .85], [-1.15, 1.46, .865], [-.5, 1.49, .87], [-.42, 1.49, .87], [.15, 1.465, .87], [.45, 1.36, .868], [.8, 1.12, .862], [1.02, .975, .858], [1.42, .9, .845], [1.6, .858, .826], [1.78, .8, .8], [1.94, .66, .72], [2, .48, .6]], s: 'pppggpgggpppppp', t: 'ppgppppgggppppp' },
  sedan: { b: .93, r: .32, ax: [-1.36, 1.42], P: [[-2.25, .52, .6], [-2.23, .86, .75], [-2.12, 1, .8], [-1.62, 1.04, .845], [-1, 1.36, .855], [-.65, 1.43, .86], [-.28, 1.45, .865], [-.2, 1.45, .865], [.3, 1.43, .865], [.6, 1.33, .863], [.98, 1.1, .858], [1.2, .96, .855], [1.65, .9, .84], [1.88, .852, .818], [2.05, .8, .79], [2.22, .66, .7], [2.28, .48, .58]], s: 'pppgggpgggpppppp', t: 'pppgppppgggppppp' },
  suv: { b: 1.06, r: .36, ax: [-1.32, 1.38], P: [[-2.18, .58, .64], [-2.16, .95, .8], [-2.08, 1.14, .865], [-1.82, 1.5, .885], [-1.35, 1.63, .9], [-.55, 1.67, .905], [-.46, 1.67, .905], [.1, 1.64, .905], [.42, 1.52, .9], [.8, 1.26, .895], [1.02, 1.1, .89], [1.5, 1.03, .88], [1.72, .985, .862], [1.9, .93, .84], [2.12, .76, .76], [2.19, .55, .64]], s: 'pppggpgggpppppp', t: 'ppgppppgggppppp' } };
function car(B, m, x, z, ry, kind) {
  const K = CARS[kind], C = Math.cos(ry), S = Math.sin(ry), n = K.P.length, T = (u, y, v) => [x + u * C + v * S, GY + y, z - u * S + v * C];
  const G = K.P.map(([u, t, w]) => { const g = t > K.b + .06, b = g ? K.b : t - .06, e = g ? w - .015 - (t - K.b) * .4 : w - .1, y2 = Math.min(.56, t * .7), h = [[u, .18, w - .1], [u, .29, w - .012], [u, y2, w], [u, Math.max(y2 + .02, b - .16), w - .004], [u, b, w - .018], [u, t - (g ? .055 : .024), e], [u, t - (g ? .028 : .013), e * .92], [u, t - .006, e * .5], [u, t, 0]]; return h.concat(h.slice(0, 8).reverse().map(p => [p[0], p[1], -p[2]])); });
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], crs = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], nrm = a => { const l = Math.hypot(...a) || 1; return a.map(v => v / l); };
  const N = []; for (let i = 0; i + 1 < n; i++) { N.push([]); for (let j = 0; j < 16; j++) N[i].push(nrm(crs(sub(G[i + 1][j + 1], G[i][j]), sub(G[i][j + 1], G[i + 1][j])))); }
  const sg = N[5][7][1] > 0 ? 1 : -1, W2 = v => [v[0] * C + v[2] * S, v[1], -v[0] * S + v[2] * C];
  const vn = (i, j, f) => { let a = [0, 0, 0]; for (const p of [i - 1, i]) for (const q of [j - 1, j]) { const g = N[p]?.[q]; if (g && dot(g, f) > .8) a = [a[0] + g[0], a[1] + g[1], a[2] + g[2]]; } return W2(nrm(a).map(v => v * sg)); };
  const face = (mm, q, nn) => { const w = q.map(p => T(...p)), o = [0, 0]; if (sg > 0) { B.tri(mm, w[0], w[1], w[2], o, o, o, nn[0], nn[1], nn[2]); B.tri(mm, w[0], w[2], w[3], o, o, o, nn[0], nn[2], nn[3]); } else { B.tri(mm, w[0], w[2], w[1], o, o, o, nn[0], nn[2], nn[1]); B.tri(mm, w[0], w[3], w[2], o, o, o, nn[0], nn[3], nn[2]); } };
  for (let i = 0; i + 1 < n; i++) for (let j = 0; j < 16; j++) { const f = N[i][j], gl = (j === 4 || j === 11) ? K.s[i] === 'g' : (j > 5 && j < 10) ? K.t[i] === 'g' : false, lt = j === 3 || j === 12; face(gl ? 'carG' : j === 0 || j === 15 ? 'acpBack' : lt && (i === n - 4 || i === n - 3) ? 'steelS' : lt && i === 1 ? 'red' : m, [G[i][j], G[i + 1][j], G[i + 1][j + 1], G[i][j + 1]], [vn(i, j, f), vn(i + 1, j, f), vn(i + 1, j + 1, f), vn(i, j + 1, f)]); }
  for (const [i, d] of [[0, -1], [n - 1, 1]]) for (let j = 0; j < 8; j++) { const a = G[i][j], b = G[i][j + 1], c = [b[0], b[1], -b[2]], e = [a[0], a[1], -a[2]], k = W2([d, 0, 0]), q = [a, b, c, e].map(p => T(...p)), o = [0, 0]; if (d > 0) { B.tri(m, q[0], q[2], q[1], o, o, o, k, k, k); B.tri(m, q[0], q[3], q[2], o, o, o, k, k, k); } else { B.tri(m, q[0], q[1], q[2], o, o, o, k, k, k); B.tri(m, q[0], q[2], q[3], o, o, o, k, k, k); } }
  // αρμοί θυρών, καθρέφτες, πίσω φώτα, μάσκα, πινακίδες, κάτω μέρος
  const bx = (mm, u, y, v, a, b, c) => { const p = T(u, y, v); B.box(mm, p[0], p[1], p[2], a, b, c, ry); }, L0 = K.P[0][0], L1 = K.P[n - 1][0];
  for (const v of [-1, 1]) { bx(m, K.P[9][0] - .02, K.b + .07, v * (.93 + (kind === 'suv' ? .04 : 0)), .12, .12, .16); bx('red', L0 + .045, .83 + (K.b - .93), v * .64, .06, .17, .2); for (const k of [3, 6, 9]) { const g = G[k], h = v > 0 ? j => g[j] : j => g[16 - j], q = [h(1), h(2), h(3), h(4)].map(p => T(p[0], p[1], p[2] + v * .001)); for (let a = 0; a < 3; a++) B.bar('acpBack', q[a], q[a + 1], .014); } }
  bx('acpBack', L1 - .02, .4, 0, .05, .16, 1.0); bx('steelW', L1 + .005, .52, 0, .02, .11, .5); bx('steelW', L0 - .005, .6, 0, .02, .11, .5); bx('acpBack', 0, .22, 0, (L1 - L0) * .92, .12, 1.4);
  // τροχοί
  for (const u of K.ax) for (const v of [-1, 1]) { const w = .885 + (kind === 'suv' ? .035 : 0), sg2 = 16, ring = (r, k, vv) => T(u + Math.cos(k / sg2 * 6.2832) * r, K.r + Math.sin(k / sg2 * 6.2832) * r, vv), k0 = W2([0, 0, v]), o = [0, 0];
    const tr = (mm, a, b, c) => v > 0 ? B.tri(mm, a, b, c, o, o, o, k0, k0, k0) : B.tri(mm, a, c, b, o, o, o, k0, k0, k0);
    for (let k = 0; k < sg2; k++) { const a = k, b = k + 1, c0 = T(u, K.r, v * (w + .012));
      if (Math.sin((k + .5) / sg2 * 6.2832) > -.45) tr('acpBack', T(u, K.r, v * (w - .012)), ring(K.r + .06, a, v * (w - .012)), ring(K.r + .06, b, v * (w - .012)));
      tr('tyre', ring(K.r * .64, a, v * w), ring(K.r, a, v * w), ring(K.r, b, v * w)); tr('tyre', ring(K.r * .64, a, v * w), ring(K.r, b, v * w), ring(K.r * .64, b, v * w)); tr(k % 4 < 3 ? 'steelS' : 'acpBack', c0, ring(K.r * .64, a, v * (w + .004)), ring(K.r * .64, b, v * (w + .004)));
      const p = ring(K.r, a, v * w), q = ring(K.r, b, v * w), p2 = ring(K.r, a, v * (w - .22)), q2 = ring(K.r, b, v * (w - .22)), e = W2([Math.cos((k + .5) / sg2 * 6.2832), 0, 0]), nn = nrm([e[0], Math.sin((k + .5) / sg2 * 6.2832), e[2]]); if (v > 0) { B.tri('tyre', p, p2, q2, o, o, o, nn, nn, nn); B.tri('tyre', p, q2, q, o, o, o, nn, nn, nn); } else { B.tri('tyre', p, q2, p2, o, o, o, nn, nn, nn); B.tri('tyre', p, q, q2, o, o, o, nn, nn, nn); } } }
}

export const LAMPS = [];
const rect = (x0, z0, x1, z1) => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
export function buildSite(M, o = {}) {
  const near = []; LAMPS.length = 0; const B = new Builder();
  const fine = (m, x0, z0, x1, z1, y, s = 6) => { const nx = Math.ceil((x1 - x0) / s), nz = Math.ceil((z1 - z0) / s); for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) B.poly(m, rect(x0 + (x1 - x0) * i / nx, z0 + (z1 - z0) * j / nz, x0 + (x1 - x0) * (i + 1) / nx, z0 + (z1 - z0) * (j + 1) / nz), y); };
  // οικόπεδο: όρια από το σχέδιο 1
  B.poly('yard', [[-14.3, -5.3], [13.5, -4.3], [13.9, 32.9], [-23.5, 32.8], [-23.5, 27.3], [-17.3, 27.3], [-15.8, -2.6], [-15.8, -5.3]], 0);
  // κήπος πρόσοψης, ράμπα από αποκαλυμμένο βότσαλο, κήπος εισόδου
  B.poly('grass', rect(-13.4, 28.9, -3.5, 32.6), .18); B.poly('paveT', rect(-13.4, 23.7, -11.1, 28.9), .1); B.poly('paveT', rect(-11.1, 23.7, -3.35, 30), .195);
  B.poly('pebble', [[-3.1, 32.9], [-2.3, 28.7], [-2.3, 15.4], [1.0, 15.4], [.5, 16.4], [-.1, 17.6], [-.9, 19.2], [-1.1, 20.5], [-1.1, 32.9]], .02); B.poly('pebble', [[-3.0, 14], [1.6, 14], [1.3, 15.4], [-3, 15.4]], .2);
  B.poly('grass', [[-1.1, 32.5], [-1.1, 20.5], [-.9, 19.2], [-.1, 17.6], [.5, 16.4], [1.3, 15.4], [1.6, 14], [2.6, 14], [2.6, 23], [1.3, 23], [1.3, 32.5]], .07); B.poly('grass', rect(-4.15, 14.2, -3.1, 19.8), .1);
  const wall = (x0, z0, x1, z1, h, m = 'lowwall', t = .15) => { B.wall(m, m, x0, z0, x1, z1, -.3, h, t, 'marble'); };
  wall(-13.5, 26.8, -13.5, 32.8, 1.05); wall(-13.5, 32.75, -3.3, 32.75, 1.05); wall(-3.3, 29.5, -3.3, 32.75, 1.05); wall(-2.22, 19.9, -2.22, 29.4, 1.0); wall(-1.1, 32.75, 1.35, 32.75, 1.05); wall(1.35, 28.3, 1.35, 32.75, 1.05); wall(-1.1, 20.5, -1.1, 32.75, .22, 'kerb');
  // κτίσμα ηλεκτρολογικών, μικρό κτίσμα πίσω, ζαρντινιέρα
  B.box('white', -12.85, 1.1, 25.15, 1.5, 2.2, 3.3); B.box('marble', -12.85, 2.23, 25.15, 1.6, .08, 3.4); B.box('steelG', -13.62, 1.05, 24.1, .04, 1.9, 1); B.box('steelG', -13.62, 1.05, 25.9, .04, 1.9, 1.5); B.box('white', -7.45, 1.05, -3, 3.2, 2.1, 2.2);
  B.prism(rect(-3.3, .7, -1, 2.9), -.2, .25, 'kerb', 'grass');
  // κράσπεδα λωρίδων κυκλοφορίας και βέλη
  const arrow = (x, z, a) => { const c = Math.cos(a), s = Math.sin(a), q = (u, v) => [x + u * c - v * s, z + u * s + v * c]; B.poly('line', [q(-.08, 1), q(.08, 1), q(.08, -.3), q(.28, -.3), q(0, -1.1), q(-.28, -.3), q(-.08, -.3)], .012); };
  for (const z of [10.5, 21, 29.5]) arrow(11.2, z, 0); arrow(3, -2.7, -Math.PI / 2); arrow(-12.6, -2.7, -Math.PI / 2); for (const z of [14, 29.8]) arrow(-15.4, z, Math.PI);
  B.poly('line', rect(9.5, .3, 9.62, 6.8), .012); B.poly('line', rect(12.1, .3, 12.22, 6.8), .012);
  // περίφραξη: βάση και κάγκελα στο δεξί και στο πίσω όριο
  const fence = (a, b) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.round(L / 2); B.wall('kerb', 'kerb', a[0], a[1], b[0], b[1], -.3, .45, .2, 'kerb'); for (let i = 0; i <= n; i++) { const t = i / n; B.box('steelG', a[0] + (b[0] - a[0]) * t, 1.2, a[1] + (b[1] - a[1]) * t, .05, 1.5, .05, 0, 31); } for (const y of [.75, 1.05, 1.35, 1.65, 1.93]) B.bar('steelG', [a[0], y, a[1]], [b[0], y, b[1]], .03); };
  fence([13.5, -4.4], [13.9, 32.8]); fence([-14.3, -5.4], [13.5, -4.4]);
  // δρόμος μπροστά (Λεοντίου) και πεζοδρόμια
  fine('paving', -60, 32.9, 60, 35, .03); B.poly('kerb', rect(-60, 35, 60, 35.15), .03); fine('asphalt', -60, 35.15, 60, 42, -.1); fine('paving', -60, 42.15, 60, 44, .03); B.vq('kerb', -60, 35.15, 60, 35.15, -.1, .03); B.vq('kerb', 60, 42.15, -60, 42.15, -.1, .03); for (let x = -57; x < 58; x += 4) B.poly('line', rect(x, 38.5, x + 2, 38.62), -.09); B.poly('asphalt', rect(9.3, 32.8, 13.7, 35.2), .034); B.poly('asphalt', rect(-17, 32.8, -13.7, 35.2), .034);
  // φύτευση
  const tree = (x, z, r, i, h = 2.1) => { const cr = r * (.95 + hash(i, 2) * .2), cy = h + cr * .7, m = ['leafA', 'leafB', 'leafA', 'leafD'][i % 4]; B.cyl('trunk', x, z, .14, -.2, cy, 7, .08); B.blob('leafCore', x, cy, z, cr * .6, cr * .5, cr * .6, i + 1, 1, .2); crown(B, m, [x, cy, z], cr, .82, 30, i * 31 + 5); };
  const shrub = (x, z, r, i, fl) => { B.blob('leafCore', x, r * .55 + .1, z, r * .62, r * .55, r * .62, i + 5, 1, .2); crown(B, fl ? 'leafF' : i % 2 ? 'leafA' : 'leafD', [x, r * .55 + .1, z], r, .85, 11, i * 17 + 1); };
  const cyp = (x, z, h, i) => { B.cyl('trunk', x, z, .07, -.1, .5, 5); B.blob('cypress', x, h * .52, z, .34, h * .5, .34, i, 2, .2); };
  if (o.plants !== false) {
    for (let i = 0; i < 9; i++) tree(-3.8 + i * 1.9 + hash(i, 9) * .5, -3.6 + hash(i, 8) * .5, 1.25 + hash(i, 7) * .35, i); for (let i = 0; i < 4; i++) tree(-13.2 + i * 1.5, -4.5, 1.0, i + 40, 1.8);
    for (let i = 0; i < 34; i++) { const z = -2.2 + i * 1.02; if (i % 7 === 3) tree(13.1, z, .95, i + 20, 1.9); else shrub(13.15, z, .55 + hash(i, 3) * .18, i, i % 9 === 0); }
    for (let i = 0; i < 9; i++) shrub(-4.0 - i * 1.05, 31.9, .55 + hash(i, 5) * .2, i + 60, i % 3 === 0); for (let i = 0; i < 4; i++) shrub(-12.8, 31 - i * .9, .5, i + 80, i === 1);
    for (let i = 0; i < 10; i++) shrub(-.5 + hash(i, 6) * .5, 21.6 + i * 1.1, .48 + hash(i, 4) * .16, i + 90, i % 4 === 1); for (let i = 0; i < 5; i++) shrub(.8 + hash(i, 2) * .9, 17.4 + i * 1.1, .55, i + 110, i === 2); cyp(1.5, 18.5, 3.6, 3); cyp(2.05, 16.2, 3.2, 5); for (let i = 0; i < 5; i++) shrub(-3.62, 14.9 + i * 1.05, .42, i + 120);
    for (let i = 0; i < 4; i++) shrub(-2.7 + (i % 2) * 1.1, 1.3 + (i >> 1), .62, i + 130, i === 1); for (let i = 0; i < 3; i++) shrub(.2 + i * .4, 31.3, .5, i + 140, i === 0);
    for (let i = 0; i < 12; i++) { const x = -54 + i * 9.7; if (x > -21 && x < 17 && i % 2) continue; tree(x, 43.3, 1.7, i + 150, 2.4); }
  }
  // οχήματα: ασθενοφόρο κάτω από το στέγαστρο, όχημα στην αριστερή λωρίδα (όπως στο σχέδιο), δύο στον δρόμο
  amb(B, 10.85, 2.9); car(B, 'car1', -14.6, 10, Math.PI / 2, 'suv'); car(B, 'car2', -7, 36.6, Math.PI, 'sedan'); car(B, 'car4', 22, 40.6, 0, 'hatch');
  for (const p of [[-13.2, 21.6], [-3.55, 31.2], [13.0, 24.5], [13.0, 11.5], [6, -3.9]]) { LAMPS.push([p[0], p[1], 3.45, 4.2]); B.cyl('frame', p[0], p[1], .05, -.1, 3.45, 8, .04); B.box('frame', p[0], 3.5, p[1], .42, .07, .42); B.box('lampG', p[0], 3.45, p[1], .34, .03, .34); }
  for (const x of [-34, 30]) { LAMPS.push([x, 35.9, 7.4, 9]); B.cyl('steelG', x, 34.6, .08, 0, 7.5, 8, .05); B.bar('steelG', [x, 7.5, 34.6], [x, 7.6, 36], .07); B.box('lampG', x, 7.5, 35.9, .25, .05, .6); }
  // κλίση εδάφους σε όσα χτίστηκαν έως εδώ
  for (const b of B.b.values()) for (let i = 0; i < b.p.length; i += 3) b.p[i + 1] += gy(b.p[i], b.p[i + 2]); for (const l of LAMPS) { l[2] += gy(l[0], l[1]); l[7] = gy(l[0], l[1]) + .03; }
  // ---------- γειτονιά: απλοί, ουδέτεροι όγκοι ----------
  if (o.far !== false) {
    const blk = (x0, z0, x1, z1, fl, k) => { const B = new Builder(), h = fl * 3.2 + .7, m = k % 2 ? 'bldg' : 'bldg2'; B.prism(rect(x0, z0, x1, z1), -.5, h, m, m); B.prism(rect(x0, z0, x1, z1), h, h + .5, m, 'far'); for (let f = 0; f < fl; f++) { const y = 1.5 + f * 3.2; for (const [a, b, c, d] of [[x0, z1, x1, z1], [x1, z1, x1, z0], [x1, z0, x0, z0], [x0, z0, x0, z1]]) { const L = Math.hypot(c - a, d - b), n = Math.max(1, Math.floor(L / 3.1)), ux = (c - a) / L, uz = (d - b) / L; for (let i = 0; i < n; i++) { const s = (i + .5) * L / n, w = .65; B.vq('bldgW', a + ux * (s - w) - uz * .03, b + uz * (s - w) + ux * .03, a + ux * (s + w) - uz * .03, b + uz * (s + w) + ux * .03, y, y + 1.35); } } } const q = B.group(M, 'near'); q.userData.box = [x0 - 1.5, z0 - 1.5, x1 + 1.5, z1 + 1.5, h + 1.5]; near.push(q); };
    blk(-25.5, -2, -17.6, 26.8, 2, 1); blk(17.5, -6, 30, 9, 2, 0); blk(18.5, 14, 31, 29, 3, 1); blk(-9, -24, 8, -11, 2, 0); blk(14, -25, 30, -12, 3, 1); blk(-31, -25, -15, -11, 2, 1); blk(-45, 0, -31, 27, 2, 0);
    for (const [x, w, d, f, k] of [[-47, 14, 12, 2, 1], [-29, 13, 12, 3, 0], [-11, 12, 11, 2, 1], [6, 13, 12, 2, 0], [24, 14, 12, 3, 1], [42, 13, 12, 2, 0]]) blk(x, 47, x + w, 47 + d, f, k);
    for (let i = 0; i < 90; i++) { const a = hash(i, 71) * 6.283, r = 75 + hash(i, 73) * 260, x = Math.cos(a) * r, z = 16 + Math.sin(a) * r * .95; if (Math.abs(z - 38) < 9) continue; const w = 9 + hash(i, 75) * 9, d = 9 + hash(i, 77) * 8, h = 4 + Math.floor(hash(i, 79) * 4) * 3.2, m = i % 2 ? 'bldg' : 'bldg2'; B.prism(rect(x - w / 2, z - d / 2, x + w / 2, z + d / 2), -.5, h, m, 'far'); }
    for (let i = 0; i < 120; i++) { const a = hash(i, 51) * 6.283, r = 48 + hash(i, 53) * 190, x = Math.cos(a) * r, z = 16 + Math.sin(a) * r; if (Math.abs(z - 38) < 7) continue; const s = 1.5 + hash(i, 57) * 1.4; B.cyl('trunk', x, z, .15, -.2, 2 + s, 5); B.blob('leafCoreD', x, 2 + s * .7, z, s, s * .8, s, i + 2, 1, .3); }
  }
  const g = B.group(M, 'site'); near.forEach(q => g.add(q)); g.userData.near = near;
  if (o.far !== false) { const far = new THREE.Mesh(new THREE.CircleGeometry(1500, 64).rotateX(-Math.PI / 2), M.far); far.name = 'site:far'; far.position.y = .2; far.receiveShadow = true; g.add(far); }
  g.traverse(q => { if (q.isMesh && /:(leafA|leafB|leafD|leafF)$/.test(q.name)) q.receiveShadow = false; });
  return g;
}
function amb(B, x, z) { // ασθενοφόρο με καμπίνα προς τα πίσω του οικοπέδου
  const b = (m, dx, y, dz, a, h, c) => B.box(m, x + dx, y, z + dz, a, h, c); b('car4', 0, 1.62, .75, 2.0, 1.95, 3.4); b('car4', 0, .78, -1.85, 1.95, .8, 1.9); b('car4', 0, 1.5, -1.3, 1.85, .9, .9); b('carG', 0, 1.52, -1.77, 1.6, .6, .06); for (const s of [-1, 1]) { b('carG', s * .94, 1.5, -1.3, .03, .5, .65); b('red', s * 1.005, 1.25, .75, .02, .22, 3.3); b('red', s * 1.006, 2.05, 1.1, .02, .5, .16); b('red', s * 1.006, 2.05, 1.1, .02, .16, .5); b('seatB', s * .55, 2.68, -.85, .5, .14, .25); for (const k of [-1.95, 1.55]) b('tyre', s * .9, .36, k, .24, .7, .7); } b('acpBack', 0, .5, -2.82, 1.7, .25, .06); b('steelS', 0, .8, -2.82, 1.2, .18, .04); b('carG', 0, 1.9, 2.47, 1.5, .6, .03);
}
