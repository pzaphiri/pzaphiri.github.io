// site.js — περιβάλλων χώρος: έδαφος με την υφή του σχεδίου, λίμνη, δέντρα, φοίνικες
import * as THREE from 'three';
import { Builder, W, TX } from './core.js';
export const SITE = { x0: -102.408, x1: 107.859, z0: -30.534, z1: 118.029 };
// λίμνη: κυκλικό τμήμα (κέντρο 13.75, 19.84, ακτίνα 26.63) κάτω από τη χορδή z = 34, κομμένο στη γραμμή της πτέρυγας
export const POND = (() => { const c = [13.75, 19.84], r = 26.63, P = [[-8.8, 34], [32.44, 34], [34.35, 36.72]]; for (let a = 42; a <= 147.6; a += 3) P.push([c[0] + r * Math.cos(a * Math.PI / 180), c[1] + r * Math.sin(a * Math.PI / 180)]); return P; })();
export const WATER_Y = -0.55;
const TREES = [[-3,49.3,2.34],[20.3,53.5,2.34],[2.5,51.7,2.32],[14.3,53.9,2.32],[-8.1,46,2.3],[26.2,52.3,2.29],[8.3,53.2,2.25],[52.2,72.4,2.24],[-12.6,42,2.21],[49.9,66.5,2.2],[31.9,50.1,2.19],[47.3,60.7,2.15],[44.4,55,2.1],[60.4,34.1,2.06],[-1.8,24.3,2.06],[-3.3,29.9,2.06],[-17.5,29.3,2.06],[-25.5,29.8,2.06],[-32.7,29.7,2.06],[-39.2,29.7,2.06],[-46.8,29.8,2.06],[-53.7,29.8,2.06],[-59.3,29.8,2.06],[-57.6,24.1,2.06],[-49.3,24.1,2.06],[-42.7,24.2,2.06],[-35.4,24.1,2.06],[-28.8,24.2,2.06],[-22.3,24.4,2.06],[-10.4,29.1,2.06],[-66.3,21.2,2.06],[-73,21.1,2.06],[-80.1,20.9,2.06],[-76.8,25.3,2.06],[-80.8,29.6,2.06],[-73.6,29.7,2.06],[-69.5,25.2,2.06],[-66.4,29.9,2.06],[-29.1,-7.4,2.06],[-22.4,-7.5,2.06],[-15.7,-7.5,2.06],[-9,-7.5,2.06],[-2.3,-7.5,2.06],[4.4,-7.6,2.06],[-5.6,14.6,2.06],[-80.7,7,2.06],[-79,1,2.06],[-14.1,24.2,2.06],[-6.5,24.3,2.06],[-80.8,35,2.06],[-74.8,35,2.06],[-68.8,35,2.06],[-62.8,35,2.06],[-56.8,35,2.06],[-50.8,35,2.06],[-44.8,35,2.06],[-38.8,35,2.06],[-32.8,35,2.06],[-26.8,35,2.06],[-20.8,35,2.06],[-16.4,37.3,2.06],[37.1,47.1,2.06],[41.2,49.5,2.06],[-54.7,-7.4,2.05],[-49.2,-7.4,2.05],[-43.7,-7.4,2.05],[-38.2,-7.4,2.05],[-71.8,-7.1,2.05],[-66.3,-7.1,2.05]];
const PALMS = [[44.6, 16.0, 6.4], [48.6, 21.6, 7.2], [52.6, 27.6, 6.0], [36.5, -7.5, 5.6]];
const SHRUBS = [[22, -6], [27.5, -6], [31, -3], [56.5, 31.5], [63, 41], [-9.3, 13.3], [-1.6, 13.4], [-9.2, 16.8]];
const hash = (a, b) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };

// έδαφος γύρω από το οικόπεδο: λιβάδι με ξερά και χωμάτινα σημεία (ίδιος κώδικας για την υφή του οικοπέδου και για τον ορίζοντα)
const EARTH = `
uniform sampler2D detailMap;
float eH(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float eN(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(eH(i), eH(i + vec2(1., 0.)), f.x), mix(eH(i + vec2(0., 1.)), eH(i + vec2(1., 1.)), f.x), f.y); }
float eF(vec2 p){ float a = .5, s = 0.; for (int i = 0; i < 4; i++) { s += a * eN(p); p = p * 2.03 + 11.3; a *= .5; } return s / .9375; }
vec3 earthCol(vec2 p){
  float a = eF(p * .012), b = eF(p * .06 + 31.), d = texture2D(detailMap, p * .23).r, d2 = texture2D(detailMap, p * .031 + .4).r;
  vec3 meadow = vec3(.19, .24, .085), straw = vec3(.40, .35, .17), soil = vec3(.30, .21, .12);
  vec3 c = mix(meadow, straw, smoothstep(.40, .66, a));
  c = mix(c, soil, smoothstep(.62, .8, b) * .7);
  return c * (.6 + .8 * d) * (.8 + .4 * d2);
}`;
export function groundMaterial(tex) {
  const w = SITE.x1 - SITE.x0, h = SITE.z1 - SITE.z0;
  tex.colorSpace = THREE.SRGBColorSpace; tex.wrapS = tex.wrapT = THREE.ClampToEdgeWrapping; tex.repeat.set(1 / w, -1 / h); tex.offset.set(-SITE.x0 / w, 1 + SITE.z0 / h); tex.anisotropy = 8;
  const m = new THREE.MeshStandardMaterial({ map: tex, roughness: .96, normalMap: TX.grainN, normalScale: new THREE.Vector2(.55, .55) }); m.name = 'ground';
  // λεπτομέρεια βοτσαλωτού πάνω από τα επίπεδα χρώματα του σχεδίου· όπου η υφή είναι διάφανη (εκτός οικοπέδου) μπαίνει το λιβάδι
  m.onBeforeCompile = s => {
    s.uniforms.detailMap = { value: TX.detail };
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vDUv;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvDUv = position.xz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vDUv;' + EARTH).replace('#include <map_fragment>', '{ vec4 sc = texture2D(map, vMapUv); float d1 = texture2D(detailMap, vDUv * 0.62).r, d2 = texture2D(detailMap, vDUv * 0.071 + 0.37).r; diffuseColor.rgb *= mix(earthCol(vDUv), sc.rgb * (0.62 + 0.76 * d1) * (0.86 + 0.28 * d2), sc.a); }');
  };
  return m;
}
export function farMaterial() {
  const m = new THREE.MeshStandardMaterial({ roughness: 1 }); m.name = 'far';
  m.onBeforeCompile = s => {
    s.uniforms.detailMap = { value: TX.detail };
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vDUv;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvDUv = (modelMatrix * vec4(transformed, 1.0)).xz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vDUv;' + EARTH).replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb = earthCol(vDUv);');
  };
  return m;
}
const vnoise = (x, z) => { const xi = Math.floor(x), zi = Math.floor(z), fx = x - xi, fz = z - zi, sx = fx * fx * (3 - 2 * fx), sz = fz * fz * (3 - 2 * fz); return (hash(xi, zi) * (1 - sx) + hash(xi + 1, zi) * sx) * (1 - sz) + (hash(xi, zi + 1) * (1 - sx) + hash(xi + 1, zi + 1) * sx) * sz; };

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
function farTrees(B) {
  let n = 0;
  for (let i = 0; i < 4000 && n < 330; i++) {
    const a = hash(i, 41) * 6.283, r = 125 + Math.pow(hash(i, 43), 1.4) * 600, x = 15 + Math.cos(a) * r, z = 30 + Math.sin(a) * r;
    if (x > SITE.x0 - 10 && x < SITE.x1 + 10 && z > SITE.z0 - 10 && z < SITE.z1 + 10) continue;
    if (vnoise(x * .011 + 3.1, z * .011 + 7.7) < .5) continue;
    const s = 2.2 + hash(i, 47) * 2.6; n++;
    B.disc('shade', x, -0.2, z, s * 1.25, 8);
    if (hash(i, 49) > .78) { B.cyl('trunk', x, z, .22, -0.3, 1.2, 5); B.blob('cypress', x, s * 2.3, z, s * .42, s * 2.2, s * .42, i + 2, 1); }
    else { const h = 1.6 + hash(i, 51) * 1.4, cy = h + s * .7; B.cyl('trunk', x, z, .2, -0.3, cy, 5, .1); B.blob('leafFar', x, cy, z, s * .82, s * .64, s * .82, i + 1, 1); crown(B, 'leafD', [x, cy, z], s, .78, 9, i * 13 + 3); }
  }
}
export const LAMPS = [];
function lamp(B, x, z) { LAMPS.push([x, z, 4.15, 5.2]); B.cyl('frame', x, z, .07, -0.15, 4.2, 8, .05); B.box('frame', x, 4.25, z, .5, .08, .5); B.box('lampG', x, 4.19, z, .4, .04, .4); B.cyl('ffc', x, z, .16, -0.15, .05, 8); }
// ---------- χώρος στάθμευσης (σχ. 01Co): αυλή από άσφαλτο 917 τ.μ. νότια των εργαστηρίων, κράσπεδο Κ1 έως Κ5, είσοδος 6,10 μ. από τον δρόμο ----------
// Από τα σχέδια: περίγραμμα, κράσπεδα, βάσεις, θέσεις φωτιστικών (E-101, τύπος J). Ενδεικτικά: διαγράμμιση θέσεων, μπάρα, οχήματα, όγκοι υποσταθμού και γεννήτριας.
const GY = -0.15, PY = GY + .012;
const bez = (a, b, c, d, n = 10) => Array.from({ length: n + 1 }, (_, i) => { const t = i / n, u = 1 - t; return [0, 1].map(k => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]); });
const KERBS = [
  [[[-35.28, -4.057], ...bez([-54.405, -4.057], [-56.144, -4.057], [-57.554, -5.467], [-57.554, -7.205]), [-57.554, -11]], [[-35.28, -4.205], ...bez([-54.405, -4.205], [-56.062, -4.205], [-57.406, -5.548], [-57.406, -7.205]), [-57.406, -11]]],
  [[[-63.66, -11], ...bez([-63.66, -7.205], [-63.66, -5.467], [-65.07, -4.057], [-66.809, -4.057]), ...bez([-74.156, -4.056], [-77.401, -1.223], [-79.312, 2.84], [-79.424, 7.146], 14), [-79.58, 13.3]], [[-63.809, -11], ...bez([-63.809, -7.205], [-63.809, -5.548], [-65.152, -4.205], [-66.809, -4.205]), ...bez([-74.211, -4.205], [-77.513, -1.344], [-79.459, 2.775], [-79.572, 7.142], 14), [-79.73, 13.3]]]];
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
function yard(B) {
  for (const [a, b] of KERBS) B.prism(a.concat(b.slice().reverse()), GY, 0, 'kerb', 'kerb');
  const ln = (x0, z0, x1, z1, w = .1, m = 'line') => { const l = Math.hypot(x1 - x0, z1 - z0), nx = -(z1 - z0) / l * w / 2, nz = (x1 - x0) / l * w / 2; B.poly(m, [[x0 + nx, z0 + nz], [x1 + nx, z1 + nz], [x1 - nx, z1 - nz], [x0 - nx, z0 - nz]], PY + (m === 'line' ? .004 : 0)); };
  // θέσεις 2,50 × 5,00 μ. γύρω από ελεύθερο διάδρομο ελιγμών προς την πόρτα των εργαστηρίων· δύο πλατύτερες θέσεις ΑμεΑ δίπλα στο κτίριο
  const T0 = -3.72, T1 = .95, D0 = 17.52, D1 = 12.6;
  for (const x of [-35.6, -39.2, -40.4, -44, -46.5, -49, -51.5, -54, -66.65, -69.15, -71.65, -74.15]) ln(x, x < -74 ? -3.2 : T0, x, T1);
  for (let i = 0; i <= 10; i++) ln(-61.5 + 2.5 * i, D0, -61.5 + 2.5 * i, D1);
  for (let k = 0; k < 7; k++) ln(-40.35, T0 + .15 + k * .62, -39.25, T0 + .15 + k * .62 + .55, .1);
  for (const cx of [-37.4, -42.2]) { const cz = -1.35, k = 1.5, P = (u, v) => [cx + u * k, cz - v * k], y = PY + .008, st = (pts, w) => pts.slice(1).forEach((q, i) => { const p = pts[i], l = Math.hypot(q[0] - p[0], q[1] - p[1]), nx = -(q[1] - p[1]) / l * w / 2, nz = (q[0] - p[0]) / l * w / 2; B.poly('line', [P(p[0] + nx, p[1] + nz), P(q[0] + nx, q[1] + nz), P(q[0] - nx, q[1] - nz), P(p[0] - nx, p[1] - nz)], y); });
    B.poly('paintB', [P(-.55, -.55), P(.55, -.55), P(.55, .55), P(-.55, .55)], PY); B.disc('line', ...[P(-.07, .37)].flatMap(p => [p[0], y, p[1]]), .075 * k, 12);
    st([[-.07, .27], [-.05, -.01], [.16, -.01], [.27, -.3], [.36, -.26]], .085); st([[-.06, .13], [.15, .13]], .06); st(Array.from({ length: 15 }, (_, i) => { const a = (128 + i * 15.5) * Math.PI / 180; return [-.04 + Math.cos(a) * .25, -.15 + Math.sin(a) * .25]; }), .06); }
  // είσοδος και έξοδος: διαχωριστική γραμμή, βέλη (κυκλοφορία αριστερά), γραμμή στάσης, μπάρα
  for (let k = 0; k < 4; k++) ln(-60.6, -10.6 + k * 1.75, -60.6, -9.6 + k * 1.75, .12);
  ln(-63.25, -10.75, -60.75, -10.75, .3);
  for (const [ax, d] of [[-59.08, 1], [-62.13, -1]]) { const c = -6.1, q = (u, v) => [ax + u, c + v * d]; B.poly('line', [q(-.09, -1.2), q(.09, -1.2), q(.09, .3), q(.3, .3), q(0, 1.2), q(-.3, .3), q(-.09, .3)], PY + .004); }
  for (const [hx, d] of [[-57.15, -1], [-64.06, 1]]) { B.box('steelG', hx, GY + .54, -8.9, .34, 1.08, .34); B.box('red', hx, GY + 1.0, -8.9, .35, .1, .35); for (let k = 0; k < 9; k++) B.box(k % 2 ? 'steelW' : 'red', hx + d * (.35 + k * .34), GY + .92, -8.72, .34, .09, .05); }
  // φωτιστικά αυλής τύπου J: μαύρος στύλος 6 μ. με δύο φωτιστικά σε κάθε πλευρά
  for (const [x, z, a] of [[-66.06, -4.5, 0], [-41.78, -4.45, 0], [-79.88, 9.33, Math.PI / 2]]) { const c = Math.cos(a), s = Math.sin(a); LAMPS.push([x, z, 5.72, 15, x + s * 3.5, z + c * 3.5]); B.cyl('frame', x, z, .065, GY, 5.85, 10); B.box('ffc', x, GY + .04, z, .4, .08, .4); B.box('frame', x, 5.8, z, 1.3, .06, .06, a); for (const k of [-.55, -.25, .25, .55]) { B.box('frame', x + c * k, 5.79, z - s * k, .24, .07, .42, a); B.box('lampG', x + c * k, 5.75, z - s * k, .2, .02, .36, a); } }
  // υποσταθμός και γεννήτρια στις θέσεις του σχεδίου, ως απλοί όγκοι
  B.box('render', -76.95, GY + 1.25, 15.55, 4.3, 2.5, 3.0); B.box('ffc', -76.95, GY + 2.57, 15.55, 4.6, .14, 3.3); for (const x of [-78, -75.9]) { B.box('door', x, GY + 1.05, 14.03, 1.5, 2.0, .05); for (let k = 0; k < 6; k++) B.box('steelG', x, GY + .3 + k * .1, 14.0, 1.2, .04, .04); }
  B.box('ffc', -70.3, GY + .1, 15.65, 5.2, .2, 2.5); B.box('steelW', -70.3, GY + 1.2, 15.65, 4.6, 2.0, 2.0); for (const x of [-71.8, -70.8, -69.8, -68.8]) B.box('steelG', x, GY + 1.2, 14.64, .8, 1.5, .04); B.cyl('frame', -72.1, 15.65, .08, GY + 2.2, GY + 2.9, 8);
  const P2 = Math.PI / 2;
  for (const [m, x, z, r, k] of [['car4', -57.75, 15.05, P2, 'hatch'], ['car2', -52.7, 15.2, -P2, 'suv'], ['car1', -50.28, 14.95, P2, 'sedan'], ['car3', -42.8, 15.1, P2, 'hatch'], ['car5', -37.7, 14.95, -P2, 'sedan'], ['car1', -47.72, -1.2, -P2, 'suv'], ['car5', -52.76, -1.35, P2, 'hatch'], ['car4', -70.4, -1.2, -P2, 'sedan']]) car(B, m, x, z, r + (hash(x, z) - .5) * .035, k);
}
function benchSeat(B, x, z, ry) { const c = Math.cos(ry), s = Math.sin(ry); B.box('wood', x, .3, z, 1.9, .06, .5, ry); B.box('wood', x - s * .22, .62, z - c * .22, 1.9, .36, .05, ry); for (const k of [-.8, .8]) B.box('frame', x + c * k, .07, z - s * k, .06, .44, .46, ry); }
function palm(B, x, z, h, i) {
  const n = 8, lean = (hash(i, 3) - .5) * 1.1, la = hash(i, 4) * 6.28; let px = x, pz = z;
  for (let k = 0; k < n; k++) { const t0 = k / n, t1 = (k + 1) / n, qx = x + Math.cos(la) * lean * t1 * t1, qz = z + Math.sin(la) * lean * t1 * t1; B.bar('trunk', [px, -0.2 + h * t0, pz], [qx, -0.2 + h * t1 + .02, qz], .44 - .14 * t0); px = qx; pz = qz; }
  const top = [px, h - .25, pz];
  for (let k = 0; k < 17; k++) {
    const a = k / 17 * 6.283 + hash(i, k) * .5, len = 3.0 + hash(k, i) * 1.0, up = -.15 + hash(k, 7 + i) * 1.25, wd = .62, seg = 6, dx = Math.cos(a), dz = Math.sin(a), sx = -dz, sz = dx, dr = .3 * wd; let p0 = top;
    for (let s = 1; s <= seg; s++) { const t = s / seg, r = len * (t - .12 * t * t), y = top[1] + up * len * t * .55 - (.75 + up * .2) * len * t * t * .62, p1 = [top[0] + dx * r, y, top[2] + dz * r], u0 = (s - 1) / seg, u1 = t;
      B.quad('palm', [p0[0] - sx * wd, p0[1] - dr, p0[2] - sz * wd], p0, p1, [p1[0] - sx * wd, p1[1] - dr, p1[2] - sz * wd], [[u0, 0], [u0, .5], [u1, .5], [u1, 0]]);
      B.quad('palm', p0, [p0[0] + sx * wd, p0[1] - dr, p0[2] + sz * wd], [p1[0] + sx * wd, p1[1] - dr, p1[2] + sz * wd], p1, [[u0, .5], [u0, 1], [u1, 1], [u1, .5]]);
      p0 = p1; }
  }
  B.blob('trunk', top[0], top[1] - .1, top[2], .5, .6, .5, i + 3, 1);
}
export function buildSite(M, o = {}) {
  LAMPS.length = 0;
  const B = new Builder(), S = SITE;
  B.poly('ground', [[S.x0, S.z0], [S.x1, S.z0], [S.x1, S.z1], [S.x0, S.z1]], -0.15, { holes: [POND] });
  // λίμνη: τοιχίο και πυθμένας
  for (let i = 0; i < POND.length; i++) { const a = POND[i], b = POND[(i + 1) % POND.length]; B.vq('ffc', a[0], a[1], b[0], b[1], -1.4, -0.15); }
  B.poly('pondBed', POND, -1.4);
  if (o.plants !== false) TREES.forEach((t, i) => tree(B, t[0], t[1], t[2], i));
  if (o.plants !== false) PALMS.forEach((p, i) => palm(B, p[0], p[1], p[2], i));
  if (o.plants !== false) SHRUBS.forEach((s, i) => { for (let k = 0; k < 3; k++) { const a = k * 2.1 + i, r = .8 + hash(i, k) * .5; shrub(B, s[0] + Math.cos(a) * .85, s[1] + Math.sin(a) * .85, r, i * 5 + k, (i + k) % 3 === 0); } });
  // παγκάκια και φωτιστικά στον περίπατο της λίμνης, φωτιστικά στην πλατεία εισόδου
  for (let k = 0; k < 7; k++) { const a = (38 + k * 17.5) * Math.PI / 180, cx = 12.61, cz = 17.17, r = 29.6, x = cx + Math.cos(a) * r, z = cz + Math.sin(a) * r; if (z < 36.5) continue; benchSeat(B, x, z, Math.PI / 2 - a); }
  for (let k = 0; k < 8; k++) { const a = (30 + k * 17.5) * Math.PI / 180, x = 12.61 + Math.cos(a) * 31.6, z = 17.17 + Math.sin(a) * 31.6; if (z > 35.5) lamp(B, x, z); }
  for (const p of [[20, -5.5], [30.5, -1], [41, 12], [47, 21], [53.5, 30.5], [-5, 20.2], [5, -5.5], [-20, -5.5]]) lamp(B, p[0], p[1]);
  yard(B);
  // προέκταση των δύο δρόμων προς τον ορίζοντα
  if (o.far !== false) {
    B.quad('asphalt', [-95.2, -0.14, 74.5], [-95.2, -0.14, 900], [-86.2, -0.14, 900], [-86.2, -0.14, 74.5], [[0, 0], [0, 825], [9, 825], [9, 0]]);
    { const P = [96.95, 72], d = [.540, .841], n = [.841 * 4.6, -.540 * 4.6], q = [P[0] + d[0] * 800, P[1] + d[1] * 800]; B.quad('asphalt', [P[0] - n[0], -0.14, P[1] - n[1]], [q[0] - n[0], -0.14, q[1] - n[1]], [q[0] + n[0], -0.14, q[1] + n[1]], [P[0] + n[0], -0.14, P[1] + n[1]], [[0, 0], [0, 800], [9.2, 800], [9.2, 0]]); }
    farTrees(B);
  }
  const g = B.group(M, 'site');
  if (o.far !== false) {
    // μακρινό έδαφος έως τον ορίζοντα, με άνοιγμα στη θέση του οικοπέδου
    const sh = new THREE.Shape(); sh.absarc(0, 0, 1400, 0, Math.PI * 2, false);
    const hp = new THREE.Path(); hp.moveTo(S.x0 + 1, -(S.z0 + 1)); hp.lineTo(S.x0 + 1, -(S.z1 - 1)); hp.lineTo(S.x1 - 1, -(S.z1 - 1)); hp.lineTo(S.x1 - 1, -(S.z0 + 1)); hp.closePath(); sh.holes.push(hp);
    const far = new THREE.Mesh(new THREE.ShapeGeometry(sh, 48).rotateX(-Math.PI / 2), M.far); far.name = 'site:far'; far.position.y = -0.22; far.receiveShadow = true; g.add(far);
  }
  g.traverse(o2 => { if (o2.isMesh && /:(leafA|leafB|leafD|leafF|palm|shade)$/.test(o2.name)) o2.receiveShadow = false; if (o2.isMesh && /:shade$/.test(o2.name)) { o2.castShadow = false; o2.renderOrder = 1; } });
  return g;
}
// σχήμα της επιφάνειας του νερού (επίπεδο XY, για περιστροφή -90° γύρω από Χ)
export function waterShape() { const s = new THREE.Shape(); POND.forEach((p, i) => i ? s.lineTo(p[0], -p[1]) : s.moveTo(p[0], -p[1])); return s; }
