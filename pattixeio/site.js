// site.js — περιβάλλων χώρος κατά το σχέδιο Α01 και τις φωτογραφίες του Τόμου Γ: αυλή, παρτέρια, δέντρα, διάδρομος, στάθμευση. Τα γειτονικά κτίρια είναι απλοί όγκοι.
import * as THREE from 'three';
import { Builder } from './core.js';
const hash = (a, b) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };
// στάθμες εδάφους: αυλή λίγο κάτω από το δάπεδο, πρόσοψη και ανατολικός διάδρομος 40 εκ. χαμηλότερα (τομή Α-Α΄)
export const gy = (x, z) => { if (x < 11.5 && z < 32.6) return -.06; if (z < 29.5 && x < 26.6) return -.06; const t = Math.max(0, Math.min(1, z / 7)); return x > 26.6 ? -.1 - .3 * t : -.4; };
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

export const LAMPS = [], CR = [];
const rect = (x0, z0, x1, z1) => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
export function buildSite(M, o = {}) {
  const near = []; LAMPS.length = 0; CR.length = 0; const B = new Builder();
  const fine = (m, x0, z0, x1, z1, y, s = 6) => { const nx = Math.ceil((x1 - x0) / s), nz = Math.ceil((z1 - z0) / s); for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) B.poly(m, rect(x0 + (x1 - x0) * i / nx, z0 + (z1 - z0) * j / nz, x0 + (x1 - x0) * (i + 1) / nx, z0 + (z1 - z0) * (j + 1) / nz), y); };
  const bx = (m, x0, x1, y0, y1, z0, z1, f = 63) => B.box(m, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2, x1 - x0, y1 - y0, z1 - z0, 0, f);
  // αυλή: πλάκες πεζοδρομίου στα όρια του σχεδίου, διάδρομος προς τα δυτικά, δύο παρτέρια με τριανταφυλλιές
  B.poly('paveT', [[-.35, 13.62], [11.07, 13.62], [11.07, 24.4], [.25, 24.4], [.25, 18.0], [-12, 18.0], [-12, 16.05], [-.35, 15.95]], -.05);
  B.poly('conc', rect(2.85, 24.4, 8.35, 32.5), -.055); B.poly('earth', rect(.45, 24.6, 2.6, 32.3), .02); B.poly('earth', rect(8.6, 24.6, 11.0, 32.3), .02); const kerb = (x0, z0, x1, z1, h = .1, m = 'kerb', t = .14) => B.wall(m, m, x0, z0, x1, z1, -.6, h, t, m);
  for (const [a, b] of [[.25, 2.8], [8.4, 11.07]]) { kerb(a, 24.5, b, 24.5); kerb(a + .07, 24.5, a + .07, 32.4); if (b < 11) kerb(b - .07, 24.5, b - .07, 32.4); }
  kerb(-12, 32.5, 11.05, 32.5, .35, 'render', .2);
  for (const [x0, z0, x1, z1] of [[-12, -2.2, -.35, 15.95], [-12, 18, .25, 32.4]]) fine('grass', x0, z0, x1, z1, -.07, 8); B.poly('conc', [[-1, -2.3], [27.2, -3.0], [27.2, .02], [19.57, .02], [19.57, 2.82], [12.77, 2.82], [12.77, .02], [-1, .02]], -.08); B.poly('conc', rect(-.95, .02, .02, 13.62), -.08);
  // πίσω όριο: χαμηλός πέτρινος τοίχος με συρματόπλεγμα
  B.wall('stone', 'stone', -12, -2.25, 32, -3.35, -.6, .75, .3, 'kerb'); for (let i = 0; i <= 22; i++) { const t = i / 22, x = -12 + 44 * t, z = -2.25 - 1.1 * t; B.box('steelG', x, 1.3, z, .05, 1.2, .05, 0, 31); } for (const y of [1.0, 1.3, 1.6, 1.88]) B.bar('steelG', [-12, y, -2.25], [32, y, -3.35], .018);
  // ανατολικός διάδρομος (κατηφορίζει προς την πρόσοψη), ζαρντινιέρα
  for (const [z0, z1] of [[-3.2, 0], [0, 7], [7, 29.5]]) B.quad('conc', [26.7, gy(27, z0), z0], [26.7, gy(27, z1), z1], [32, gy(27, z1), z1], [32, gy(27, z0), z0], [[0, z0], [0, z1], [5.3, z1], [5.3, z0]]); bx('kerb', 29.65, 30.5, -.5, .55, 25.6, 28.9); B.poly('earth', rect(29.72, 25.67, 30.43, 28.83), .56);
  // πρόσοψη: πεζοδρόμιο, χώρος στάθμευσης, δρόμος
  fine('paving', 11.07, 29.47, 32, 33.4, -.4, 5); kerb(11.07, 33.45, 32, 33.45, -.38); fine('asphalt', -14, 32.6, 11.07, 47, -.47, 8); fine('asphalt', 11.07, 33.5, 34, 47, -.47, 8); for (let i = 0; i <= 8; i++) { const x = 11.6 + i * 2.45; B.poly('line', rect(x - .05, 33.7, x + .05, 38.4), -.462); }
  fine('paving', -60, 47, 70, 49, -.35); B.vq('kerb', 70, 47, -60, 47, -.5, -.35); B.vq('kerb', -60, 49, 70, 49, -.5, -.35); fine('asphalt', -60, 49, 70, 56, -.49); fine('paving', -60, 56, 70, 58, -.35); for (let x = -57; x < 68; x += 4) B.poly('line', rect(x, 52.4, x + 2, 52.52), -.48);
  // φύτευση
  const tree = (x, z, r, i, h = 2.1) => { const cr = r, cy = h + cr * .7, m = ['leafA', 'leafB', 'leafA', 'leafD'][i % 4]; CR.push([m, [x, cy, z], cr]); B.cyl('trunk', x, z, .1 + r * .05, -.3, cy, 7, .08); B.blob('leafCore', x, cy, z, cr * .6, cr * .5, cr * .6, i + 1, 1, .2); crown(B, m, [x, cy, z], cr, .82, 34, i * 31 + 5); };
  const shrub = (x, z, r, i, fl, y = 0) => { CR.push([fl ? 'leafF' : 'leafA', [x, y + r * .55 + .05, z], r]); B.blob('leafCore', x, y + r * .55 + .05, z, r * .62, r * .55, r * .62, i + 5, 1, .2); crown(B, fl ? 'leafF' : i % 2 ? 'leafA' : 'leafD', [x, y + r * .55 + .05, z], r, .85, 11, i * 17 + 1); };
  if (o.plants !== false) {
    tree(-9.83, 20.8, 3.4, 0, 3); tree(-9.8, 26.4, 3.4, 1, 3.1); tree(-9.9, 31.0, 3.0, 2, 2.9); tree(-10, 14.2, 1.7, 3, 2.2); tree(1.5, 30.6, 1.9, 4, 2.6);
    for (let i = 0; i < 5; i++) shrub(1.5 + hash(i, 2) * .5 - .25, 25.3 + i * .95, .42 + hash(i, 4) * .12, i + 20, i % 2 === 0); for (let i = 0; i < 7; i++) shrub(9.7 + hash(i, 3) * .8 - .4, 25.3 + i * 1.05, .4 + hash(i, 5) * .16, i + 30, i % 2 === 1); for (let i = 0; i < 8; i++) shrub(-.55, 18.9 + i * .72, .38, i + 50, i % 3 === 0);
    for (let i = 0; i < 6; i++) shrub(30.08, 25.95 + i * .52, .42, i + 60, false, .5); for (let i = 0; i < 10; i++) shrub(-11 + i * 1.12, 31.75, .55, i + 70, i % 4 === 0);
    for (let i = 0; i < 9; i++) tree(-11 + i * 5.3, -6.2 - hash(i, 8), 1.7 + hash(i, 7) * .5, i + 40, 2.4); for (let i = 0; i < 12; i++) tree(-54 + i * 10.5, 57.2, 1.7, i + 150, 2.4);
  }
  for (const [x, z] of [[2.75, 24.3], [8.45, 24.3], [.1, 18.2], [-5.5, 18.2]]) { B.cyl('bollard', x, z, .07, -.1, .78, 10); B.cyl('lampG', x, z, .066, .78, .9, 10); B.cyl('bollard', x, z, .08, .9, .96, 10); LAMPS.push([x, z, .9, 1.6, 0, 0, 0, -.03]); }
  for (const [x, z, y] of [[24.9, 33.3, -.4], [13.2, 33.3, -.4], [31.3, 12, -.4]]) { LAMPS.push([x, z, 3.45, 4, 0, 0, 0, y + .03]); B.cyl('bollard', x, z, .05, y, 3.45, 8, .04); B.box('bollard', x, 3.5, z, .42, .07, .42); B.box('lampG', x, 3.45, z, .34, .03, .34); } LAMPS.push([21, 30.4, 2.45, 2.2, 0, 0, 0, -.35], [8.2, 14.8, 2.5, 2.4, 0, 0, 0, -.03]);
  // οχήματα (ενδεικτικά)
  const gcar = (m, x, z, ry, k) => { const n = new Map([...B.b].map(([q, b]) => [q, b.p.length])); car(B, m, x, z, ry, k); for (const [q, b] of B.b) for (let i = (n.get(q) || 0) + 1; i < b.p.length; i += 3) b.p[i] -= .47; };
  gcar('car1', 12.85, 36.1, Math.PI / 2, 'hatch'); gcar('car3', 15.28, 36.2, Math.PI / 2, 'hatch'); gcar('car2', 27.5, 36.1, Math.PI / 2, 'suv'); gcar('car4', 3, 50.8, Math.PI, 'sedan');
  // ---------- γειτονιά: απλοί, ουδέτεροι όγκοι ----------
  if (o.far !== false) {
    const blk = (x0, z0, x1, z1, fl, k) => { const B = new Builder(), h = fl * 3.2 + .7, m = k % 2 ? 'bldg' : 'bldg2'; B.prism(rect(x0, z0, x1, z1), -.5, h, m, m); B.prism(rect(x0, z0, x1, z1), h, h + .5, m, 'far'); for (let f = 0; f < fl; f++) { const y = 1.5 + f * 3.2; for (const [a, b, c, d] of [[x0, z1, x1, z1], [x1, z1, x1, z0], [x1, z0, x0, z0], [x0, z0, x0, z1]]) { const L = Math.hypot(c - a, d - b), n = Math.max(1, Math.floor(L / 3.1)), ux = (c - a) / L, uz = (d - b) / L; for (let i = 0; i < n; i++) { const s = (i + .5) * L / n, w = .65; B.vq('bldgW', a + ux * (s - w) - uz * .03, b + uz * (s - w) + ux * .03, a + ux * (s + w) - uz * .03, b + uz * (s + w) + ux * .03, y, y + 1.35); } } } const q = B.group(M, 'near'); q.userData.box = [x0 - 1.5, z0 - 1.5, x1 + 1.5, z1 + 1.5, h + 1.5]; near.push(q); };
    blk(32.6, 4.6, 46, 31.4, 3, 1); blk(-10, -21, 3, -10, 2, 0); blk(7, -22, 20, -10, 2, 1); blk(24, -22, 38, -11, 3, 0); blk(-33, -6, -20, 12, 2, 1); blk(-34, 18, -21, 34, 2, 0);
    for (const [x, w, d, f, k] of [[-42, 14, 12, 2, 1], [-24, 13, 12, 3, 0], [-6, 12, 11, 2, 1], [11, 13, 12, 2, 0], [29, 14, 12, 3, 1], [47, 13, 12, 2, 0]]) blk(x, 61, x + w, 61 + d, f, k);
    for (let i = 0; i < 90; i++) { const a = hash(i, 71) * 6.283, r = 80 + hash(i, 73) * 260, x = 12 + Math.cos(a) * r, z = 16 + Math.sin(a) * r * .95; if (Math.abs(z - 52) < 10) continue; const w = 9 + hash(i, 75) * 9, d = 9 + hash(i, 77) * 8, h = 4 + Math.floor(hash(i, 79) * 4) * 3.2, m = i % 2 ? 'bldg' : 'bldg2'; B.prism(rect(x - w / 2, z - d / 2, x + w / 2, z + d / 2), -.5, h, m, 'far'); }
    for (let i = 0; i < 120; i++) { const a = hash(i, 51) * 6.283, r = 52 + hash(i, 53) * 190, x = 12 + Math.cos(a) * r, z = 16 + Math.sin(a) * r; if (Math.abs(z - 52) < 8) continue; const s = 1.5 + hash(i, 57) * 1.4; B.cyl('trunk', x, z, .15, -.5, 2 + s, 5); B.blob('leafCoreD', x, 2 + s * .7, z, s, s * .8, s, i + 2, 1, .3); }
  }
  const g = B.group(M, 'site'); near.forEach(q => g.add(q)); g.userData.near = near;
  if (o.far !== false) { const far = new THREE.Mesh(new THREE.CircleGeometry(1500, 64).rotateX(-Math.PI / 2), M.far); far.name = 'site:far'; far.position.y = -.56; far.receiveShadow = true; g.add(far); }
  g.traverse(q => { if (q.isMesh && /:(leafA|leafB|leafD|leafF)$/.test(q.name)) q.receiveShadow = false; });
  return g;
}
