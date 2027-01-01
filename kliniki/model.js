// model.js — Κλινική Αποκατάστασης ΤΕΠΑΚ με την προσθήκη τριών ορόφων: γεωμετρία από τον Τόμο Δ1 (σχέδια 1 έως 13, έκδοση 17/09/26, Dion. Toumazis & Associates)
// Μονάδες: μέτρα. Αρχή στη γωνία των αξόνων Ε και 1, x προς τα δεξιά του φύλλου (ΒΑ), z προς την πρόσοψη (ΝΑ), y = στάθμη του σχεδίου.
import * as THREE from 'three';
import { WALLS, OPEN } from './data.js';
import { Builder, TX, makeTextures, inPoly, area } from './core.js';
import { ROOMS, USES, LEVEL, CURVE1, CURVE2 } from './rooms.js';
import { furnish } from './furn.js';
export { ROOMS, USES, LEVEL, inPoly };
const FL = [...LEVEL, 19.25], TOP = [4.3, 8.15, 11.7, 15.35, 19.2, 22.45];
const rect = (x0, z0, x1, z1) => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
const REAR = f => f < 3 ? [[-4.3, 2.9], [-4.3, 4.6], [0, 4.6]] : [[0, 2.9]];
const STAIR = [[-11, 22.3], [-14.5, 22.3], [-14.5, 16.2], [-11.15, 16.2], [-11.15, 19.7], [-10.1, 19.7]];
// περίγραμμα κάθε ορόφου
export const OUT = [0, 1, 2, 3].map(f => [[-9.5, 2.9], ...REAR(f), [0, 0], [5.8, 0], [5.8, 6], [9.3, 6], [9.3, 12.5], ...(f === 3 ? [[8.25, 12.5], [8.25, 13.7]] : [[5.65, 12.5], [5.65, 13.7]]), [8.8, 13.7], [8.8, 28.2], [1.3, 28.2], ...(f === 2 ? [[1.3, 27.3], [-2.3, 27.3]] : []), ...(f === 2 ? [] : [[1.3, 23], [2.6, 23], [2.6, 14], [.25, 14], [.25, 14.2], [-3, 14.2], [-3, 14], [-4.15, 14], [-4.15, 19.8], [-2.3, 19.8]]), [-2.3, 29.5], [-3.35, 29.5], [-3.35, 28.95], [-10.4, 28.95], [-10.4, 23.7], [-11, 23.7], ...STAIR, [-10.1, 13.7], [-7.1, 13.7], [-7.1, 12.5], [-9.5, 12.5]]);
OUT[4] = [[-9.5, 2.9], [0, 2.9], [0, 0], [5.8, 0], [5.8, 6], [9.3, 6], [9.3, 12.5], [-9.5, 12.5]]; OUT[5] = rect(0, 0, 5.8, 7.6);
const COURT2 = [[1.3, 23.85], [1.3, 23], [2.6, 23], [2.6, 14], [.25, 14], [.25, 14.2], [-3, 14.2], [-3, 14], [-4.15, 14], [-4.15, 19.8], [-2.3, 19.8], [-2.3, 23.85]], LOBBY = [[-11.15, 19.7], [-9.1, 19.7], [-9.1, 22.3], [-14.5, 22.3], [-14.5, 16.2], [-11.15, 16.2]], VOID = rect(-3, 6.3, .2, 12.2);
const inside = (f, x, z) => f === 4 ? inPoly(x, z, OUT[4]) || inPoly(x, z, LOBBY) : inPoly(x, z, OUT[f]) && !(f === 2 && inPoly(x, z, COURT2));
export function solid(x, y, z) { for (let f = 0; f < 6; f++) if (y > FL[f] && y < TOP[f]) return inside(f, x, z); return false; }
const len = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]);

export const GLOW = [];
const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
function texH() { // HPL: σανίδες 5,40 × 0,155 μ. με εγκοπή, σκούρο ξύλο όπως στην υφιστάμενη όψη
  const c = mk(1024, 512), x = c.getContext('2d'); let s = 5; const R = () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296, H = 512 / 8;
  for (let j = 0; j < 8; j++) { const l = 23 + R() * 5; x.fillStyle = `hsl(${22 + R() * 5},${19 + R() * 6}%,${l}%)`; x.fillRect(0, j * H, 1024, H); for (let i = 0; i < 80; i++) { x.strokeStyle = `rgba(${R() > .5 ? '24,12,6' : '150,104,76'},${.05 + R() * .12})`; x.lineWidth = .6 + R() * 1.6; const y = j * H + R() * H; x.beginPath(); x.moveTo(0, y); x.bezierCurveTo(340, y + R() * 8 - 4, 680, y + R() * 8 - 4, 1024, y); x.stroke(); }
    x.fillStyle = 'rgba(12,7,4,.85)'; x.fillRect(0, j * H, 1024, 5); x.fillStyle = 'rgba(255,225,200,.13)'; x.fillRect(0, j * H + 5, 1024, 2); x.fillStyle = 'rgba(10,6,4,.7)'; x.fillRect((j * 389) % 1024, j * H, 3, H); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1 / 5.4, 1 / 1.24); t.anisotropy = 16; return t;
}
function texPave() { const c = mk(256, 256), x = c.getContext('2d'); x.fillStyle = '#cfc9bd'; x.fillRect(0, 0, 256, 256); x.strokeStyle = 'rgba(95,90,80,.75)'; x.lineWidth = 3; x.strokeRect(0, 0, 256, 256); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1 / .6, 1 / .6); t.anisotropy = 8; return t; }
export function makeMaterials(q = 1) {
  makeTextures(q); const S = o => new THREE.MeshStandardMaterial(o), M = {}, C = (k, color, o = {}) => { M[k] = S({ color, roughness: .9, ...o }); };
  const grain = s => ({ normalMap: TX.grainN, normalScale: new THREE.Vector2(s, s) });
  C('white', 0xf3f1ea, grain(.25)); C('wallI', 0xf1f0eb); C('cut', 0x3a3f45); C('parIn', 0xdedbd2); C('marble', 0xe4e0d6, { roughness: .5 }); C('fascia', 0xf5f3ed, grain(.2));
  M.hpl = S({ map: texH(), roughness: .48, metalness: .05 }); M.paveT = S({ map: texPave(), roughness: .8 });
  M.glass = S({ color: 0x86a6b2, metalness: .88, roughness: .05, transparent: true, opacity: .42, envMapIntensity: 1.2, side: THREE.DoubleSide, depthWrite: false });
  M.glassIn = S({ color: 0xbfd6dc, metalness: .2, roughness: .08, transparent: true, opacity: .32, side: THREE.DoubleSide, depthWrite: false });
  C('frame', 0xaba699, { metalness: .5, roughness: .42 }); C('guard', 0x8b8a84, { metalness: .6, roughness: .45 }); C('louvre', 0xa3a29b, { metalness: .65, roughness: .42, side: THREE.DoubleSide }); C('rail', 0xe6e7e5, { metalness: .5, roughness: .35 }); C('steelG', 0x8d9296, { metalness: .7, roughness: .5 });
  C('pergW', 0xf2f2ee, { metalness: .2, roughness: .5 }); C('slat', 0xe0e1de, { metalness: .35, roughness: .45, side: THREE.DoubleSide });
  M.roof = S({ map: TX.gravel, roughness: 1 }); M.pv = S({ map: TX.pv, metalness: .6, roughness: .22 }); M.ceil = S({ map: TX.ceil, roughness: .95, emissiveMap: TX.ceilE, emissive: 0xfff2d8, emissiveIntensity: 0 });
  M.concrete = S({ map: TX.concrete, roughness: .92 }); M.ffc = S({ color: 0xb9b8b1, roughness: .88 }); C('doorIn', 0xd8c7ac, { roughness: .65 }); C('lowwall', 0x6c7074, grain(.4));
  for (const [k, t, r] of [['tile', 'tile', .45], ['tileS', 'tileSmall', .5], ['carpet', 'carpet', 1], ['parquet', 'parquet', .6]]) M[k] = S({ map: TX[t], roughness: r });
  C('furn', 0xe9e7e1, { roughness: .7 }); M.furnW = S({ map: TX.wood, roughness: .7 }); C('furnD', 0x4b5158, { roughness: .7 }); C('seatB', 0x3f6a96); C('seatY', 0xd0a23c); C('seatG', 0x6d747b); C('red', 0xb8402f, { roughness: .55 }); C('board', 0xf6f6f2, { roughness: .35 }); C('steelS', 0xc8ccd0, { metalness: .8, roughness: .3 }); C('top', 0x2b2f33, { roughness: .35 }); C('screen', 0x15181c, { roughness: .3, metalness: .4 }); C('porc', 0xfbfbf8, { roughness: .25 }); C('mat', 0x4f9a86);
  // περιβάλλον
  C('leafCoreD', 0x3c5a2c); M.pebble = S({ map: TX.pebble2, roughness: .95, ...grain(.5) }); M.paving = S({ map: TX.concrete, color: 0xd8d4ca, roughness: .95 }); M.asphalt = S({ map: TX.asphalt, roughness: .95 }); M.grass = S({ map: TX.grass, roughness: 1 }); M.earth = S({ map: TX.earth, roughness: 1 }); M.yard = S({ map: TX.pebble1, color: 0xd9d5cb, roughness: .95 }); C('kerb', 0xbdbbb4); C('line', 0xf3f1ea);
  const LF = (map, color) => S({ map, color, alphaTest: .42, alphaToCoverage: true, roughness: .86 }); M.leafA = LF(TX.leaves, 0xffffff); M.leafB = LF(TX.leaves, 0xc6d2b6); M.leafD = LF(TX.leaves, 0xa7bd90); M.leafF = LF(TX.flowers, 0xffffff); M.leafCore = S({ map: TX.leafDense, color: 0xd8e0c8, roughness: 1 }); C('cypress', 0x2c4628, { roughness: 1 }); C('trunk', 0x7a6248, { roughness: 1 });
  C('car1', 0xd9dadb, { metalness: .6, roughness: .3 }); C('car2', 0x2f3b4c, { metalness: .6, roughness: .3 }); C('car4', 0xf4f4f1, { metalness: .15, roughness: .28 }); C('carG', 0x1b2026, { metalness: .8, roughness: .1 }); C('acpBack', 0x20262c); C('tyre', 0x17191b, { roughness: .95 }); C('steelW', 0xeeeeea, { metalness: .25, roughness: .5 }); C('bldg', 0xdcd6c8); C('bldg2', 0xcfc8ba); C('bldgW', 0x7b868c, { metalness: .5, roughness: .3 }); C('far', 0xc2b9a4, { roughness: 1 });
  M.lampG = S({ color: 0xfff6e0, emissive: 0xffe2a8, emissiveIntensity: 0, roughness: .4 });
  M.hl = new THREE.MeshBasicMaterial({ color: 0xff9d1c, transparent: true, opacity: .5, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 });
  GLOW.length = 0; for (const [k, e] of [['wallI', .36], ['tile', .34], ['tileS', .34], ['carpet', .42], ['parquet', .38], ['furn', .3], ['furnW', .32], ['seatB', .34], ['seatY', .3], ['seatG', .3], ['red', .3], ['board', .4], ['doorIn', .34], ['porc', .3], ['mat', .3]]) { const m = M[k]; if (m.map) { m.emissiveMap = m.map; m.emissive.set(0xffe4bd); } else m.emissive.copy(m.color).multiply(new THREE.Color(0xffe4bd)); m.emissiveIntensity = 0; GLOW.push([m, e]); }
  for (const k in M) M[k].name = k; for (const k of ['glass', 'glassIn', 'hl']) M[k].userData.noCast = true;
  return M;
}

// υλικό εξωτερικής όψης ανά θέση και κατεύθυνση (όψεις 10 έως 13): σκούρα επένδυση HPL ή λευκός σοβάς
function skin(f, x, z, nx, nz) {
  if (f === 5 || x < -11.05) return 'white';
  if (z < 13 && x < -4.2 && (nx < -.5 || nz < -.5 || (nz > .5 && x < -7.3))) return 'hpl';
  if (x > 8.02 && z < 13) return 'hpl';
  if (x < -9.9 && z > 22.2) return 'hpl';
  if (x > -3.5 && x < -2.2 && z > 19.6) return 'hpl';
  return 'white';
}
// κιγκλίδωμα με οριζόντιες ράβδους πάνω σε διαδρομή
function railing(B, P, y0, h, o = {}) {
  const n = o.n || 6, m = o.m || 'rail';
  for (let i = 0; i + 1 < P.length; i++) { const a = P[i], b = P[i + 1]; for (let k = 1; k <= n; k++) B.bar(m, [a[0], y0 + h * k / n, a[1]], [b[0], y0 + h * k / n, b[1]], k === n ? .05 : .022); }
  let acc = 0, nx = 0; const st = o.step || 1.25; for (let i = 0; i + 1 < P.length; i++) { const a = P[i], b = P[i + 1], L = len(a, b); if (!o.soft || i === 0) B.box(m, a[0], y0 + h / 2, a[1], .04, h, .04, 0, 15); const k = Math.max(1, Math.round(L / st)); if (!o.soft) for (let j = 1; j < k; j++) B.box(m, a[0] + (b[0] - a[0]) * j / k, y0 + h / 2, a[1] + (b[1] - a[1]) * j / k, .04, h, .04, 0, 15); else { acc += L; if (acc - nx > st * .8) { nx = acc; B.box(m, b[0], y0 + h / 2, b[1], .04, h, .04, 0, 15); } } }
  const e = P[P.length - 1]; B.box(m, e[0], y0 + h / 2, e[1], .04, h, .04, 0, 15);
}
const ring = (P, d) => { const s = area(P) > 0 ? 1 : -1, n = P.length; return P.map((b, i) => { const a = P[(i + n - 1) % n], c = P[(i + 1) % n], u = [b[0] - a[0], b[1] - a[1]], v = [c[0] - b[0], c[1] - b[1]], l = Math.hypot(...u), m = Math.hypot(...v), p = [-u[1] / l * s, u[0] / l * s], q = [-v[1] / m * s, v[0] / m * s]; return [b[0] + (Math.abs(p[0] + q[0]) > 1.5 ? p[0] : p[0] + q[0]) * d, b[1] + (Math.abs(p[1] + q[1]) > 1.5 ? p[1] : p[1] + q[1]) * d]; }); };
const WING_L = [[-4.3, 13.9], [-4.3, 19.7], [-2.3, 19.7], [-2.3, 29.5], [-11, 29.5], [-11, 22.3], [-9.1, 22.3], [-9.1, 19.7], [-10.1, 19.7], [-10.1, 13.7], [-7.4, 13.7], [-7.4, 12.5], [5.65, 12.5], [5.65, 13.9]];
const WING_R = [[5.65, 13.7], [5.65, 12.5], [8.25, 12.5], [8.25, 13.7], [8.8, 13.7], [8.8, 28.2], [1.3, 28.2], [1.3, 23], [2.7, 23], [2.7, 13.9], [5.65, 13.9]];

{ const A = Array.from({ length: 9 }, (_, i) => Math.PI - i * Math.PI / 16), R = r => A.map(t => [6.25 + r * Math.cos(t), 8.05 + r * Math.sin(t)]); WALLS[2].push([R(.75).concat(R(.65).reverse())]); }      // καμπύλος τοίχος ανάμεσα στο γραφείο επόπτη και την αίθουσα αισθητηριακής ολοκλήρωσης
for (const W of WALLS) for (let i = W.length; i--;) if (W[i][0].some(p => p[0] > 14)) W.splice(i, 1);      // σύμβολα του φύλλου έξω από το κτίριο
for (const W of WALLS) for (const P of W) for (const R of P) for (const p of R) { if (p[0] < -9.5 && p[0] > -9.75 && p[1] < 12.4) p[0] = -9.5; if (p[0] > 8.8 && p[0] < 9 && p[1] > 13.9) p[0] = 8.8; if (p[0] < -10.1 && p[0] > -10.35 && p[1] > 13.9 && p[1] < 19.6) p[0] = -10.1; }      // η τομή του πλαισίου παραθύρων δεν είναι τοίχος
// άκρα ανοιγμάτων πάνω στις άκρες των τοίχων (διαφορές στρογγύλευσης έως 12 εκ.)
for (const o of OPEN) for (const k of [4, 5]) { let d = .121, v = o[k]; for (const P of WALLS[o[0]]) for (const R of P) for (const p of R) { const c = o[1] === 'x' ? p[1] : p[0], u = o[1] === 'x' ? p[0] : p[1]; if (Math.abs(c - o[2]) < .01 && Math.abs(u - o[k]) < d) { d = Math.abs(u - o[k]); v = u; } } o[k] = v; }
export const MODES = ['f0', 'f1', 'f2', 'f3', 'f4'];
export function build(M, mode = 'ext') {
  const B = new Builder(), K = mode === 'ext' ? 9 : +mode[1], ext = K === 9, last = ext ? 5 : K;
  const cutAt = f => { B.ymax = !ext && f === K ? FL[f] + (f === 4 ? 2.3 : 2.3) : !ext ? FL[K] : undefined; };
  const has = f => f <= last;      // όροφοι που χτίζονται
  const bx = (m, x0, x1, y0, y1, z0, z1, faces = 63) => B.box(m, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2, x1 - x0, y1 - y0, z1 - z0, 0, faces);

  for (let f = 0; f <= last; f++) {
    cutAt(f); const y0 = FL[f], see = ext || f === K;       // στους χαμηλότερους ορόφους μιας κάτοψης φτιάχνεται μόνο το κέλυφος
    // --- πλάκα και δάπεδα ---
    if (f < 5) {
      const H = f === 1 ? [VOID] : f === 2 ? [COURT2] : []; if (f === 0) B.prism(ring(OUT[0], -.05), -.2, .79, 'white', 'concrete');
      else if (f < 4) B.prism(OUT[f], y0 - .42, y0 - .01, null, 'ffc', { holes: H, bottom: see || ext ? 'ceil' : null }); else { B.prism(OUT[4], y0 - .42, y0 - .01, null, 'ffc', { bottom: 'ceil' }); B.prism(LOBBY, y0 - .42, y0 - .01, null, 'ffc'); }
      if (see) for (const r of ROOMS['f' + f]) if (r.use !== 'outdoor') B.poly(r.fin, r.poly, y0 + .006, r.hole ? { holes: [r.hole] } : {});
      if (f === 1 && see) { for (let i = 0; i < 4; i++) { const a = VOID[i], b = VOID[(i + 1) % 4]; B.vq('white', b[0], b[1], a[0], a[1], y0 - .75, y0); B.vq('glassIn', a[0], a[1], b[0], b[1], y0, y0 + 1.05); B.bar('rail', [a[0], y0 + 1.07, a[1]], [b[0], y0 + 1.07, b[1]], .05); } }
    } else { B.poly('tile', OUT[5], y0 + .005); }
    // --- τοίχοι ---
    for (const poly of WALLS[f]) {
      const R0 = poly[0], x = R0.reduce((s, p) => s + p[0], 0) / R0.length, st = f === 4 && x < -9 && R0[0][1] > 15; const y1 = st ? 18.55 : f === 4 ? TOP[4] : TOP[f]; let any = false;
      const side = (i, a, b, ri) => { const l = len(a, b); if (l < 1e-4) return null; const s = area(ri ? poly[ri] : R0) > 0 ? 1 : -1, k = s, nx = (b[1] - a[1]) / l * k * (ri ? -1 : 1), nz = -(b[0] - a[0]) / l * k * (ri ? -1 : 1), mx = (a[0] + b[0]) / 2, mz = (a[1] + b[1]) / 2; for (const o of OPEN) if (o[0] === f) { const X = o[1] === 'x', u = X ? 0 : 1, w = 1 - u; if (Math.abs(a[u] - b[u]) < .01 && (Math.abs(a[u] - o[4]) < .01 || Math.abs(a[u] - o[5]) < .01) && (Math.abs(a[w] - o[2]) < .01 || Math.abs(b[w] - o[2]) < .01)) { const t = (o[4] + o[5]) / 2; return skin(f, X ? t : o[2], X ? o[2] : t, X ? 0 : o[3], X ? o[3] : 0); } }   // παρειές ανοιγμάτων στο υλικό της όψης
        if (inside(f, mx + nx * .2, mz + nz * .2)) { any = true; return see ? 'wallI' : null; } return skin(f, mx, mz, nx, nz); };
      B.prism(R0, f ? y0 - .006 : -.1, y1, side, see ? 'white' : null, { holes: poly.slice(1) });
    }
    // --- ανοίγματα όψεων: ποδιά, πρέκι, κούφωμα, προστατευτικές ράβδοι ---
    for (const [g, ax, c, s, a, b, h0, h1, kind] of OPEN) {
      if (g !== f) continue; const X = ax === 'x', nx = X ? 0 : s, nz = X ? s : 0, mid = (a + b) / 2, sk = skin(f, X ? mid : c, X ? c : mid, nx, nz), top = f === 5 ? 22.45 : TOP[f];
      const P = (t, o) => X ? [t, c + o * s] : [c + o * s, t], flip = X ? s < 0 : s > 0, A = flip ? b : a, Z = flip ? a : b;      // φορά ώστε το εξωτερικό να είναι δεξιά
      const e0 = flip ? .006 : -.006, face = (m, o, u0, u1) => { const p = P(A + e0, o), q = P(Z - e0, o); B.vq(m, p[0], p[1], q[0], q[1], u0, u1); }, back = (m, o, u0, u1) => { const p = P(A, o), q = P(Z, o); B.vq(m, q[0], q[1], p[0], p[1], u0, u1); };
      const lid = (m, u, up) => { const p = P(A, 0), q = P(Z, 0), r = P(Z, -.3), t = P(A, -.3); up ? B.quad(m, [p[0], u, p[1]], [q[0], u, q[1]], [r[0], u, r[1]], [t[0], u, t[1]]) : B.quad(m, [t[0], u, t[1]], [r[0], u, r[1]], [q[0], u, q[1]], [p[0], u, p[1]]); };
      if (h0 > 0 || f === 0) face(sk, .005, f ? y0 - .006 : -.1, y0 + h0); if (h0 > 0) { back('wallI', -.3, y0, y0 + h0); lid('marble', y0 + h0, true); } face(sk, .005, y0 + h1, top + .003); back('wallI', -.3, y0 + h1, top); lid('white', y0 + h1, false);
      const p = P(A, -.14), q = P(Z, -.14), L = b - a;
      if (kind === 'louv') { B.glaze(p, q, y0 + h0, y0 + h1, { glass: 'screen' }); B.louvres('louvre', p, q, y0 + h0, y0 + h1, { pitch: .09, depth: .06, post: 9 }); continue; }
      B.glaze(p, q, y0 + h0 + .02, y0 + h1, { mw: kind === 'win' ? (L < .7 ? .6 : L > 2.3 ? .92 : 1.15) : 1.15, tr: kind === 'guard' ? [y0 + 1.2] : kind === 'door' ? [y0 + .95, y0 + 1.95] : [], fw: .07, depth: .12 });
      if (kind === 'guard') { const e = P(A, -.02), w = P(Z, -.02); for (let k = 0; k < 11; k++) B.bar('guard', [e[0], y0 + .1 + k * .105, e[1]], [w[0], y0 + .1 + k * .105, w[1]], .045); }
    }
    // --- πλαίσια που εξέχουν γύρω από τις σειρές παραθύρων ---
    const fr = (x, s, z0, z1) => { for (const [u0, u1, a, b] of [[y0 + 1.58, y0 + 1.68, z0, z1], [y0 + 2.74, y0 + 2.84, z0, z1]]) bx('fascia', Math.min(x, x + s * .16), Math.max(x, x + s * .16), u0, u1, a, b); for (const z of [z0, z1 - .1]) bx('fascia', Math.min(x, x + s * .16), Math.max(x, x + s * .16), y0 + 1.68, y0 + 2.74, z, z + .1); };
    if (f < 5) fr(-9.5, -1, 3.8, 11.7); if (f < 4) fr(8.8, 1, 14.55, 27.3); if (f < 2) fr(-10.1, -1, 14.55, 19.1);
    // --- μεγάλα υαλοστάσια ---
    if (f < 4) {
      const gl = (a, b, u0, u1, o = {}) => B.glaze(a, b, y0 + u0, y0 + u1, { fw: .065, depth: .13, mw: 1.2, ...o }), W = (a, b, u0, u1, m = 'white') => B.wall(m, 'wallI', a[0], a[1], b[0], b[1], u0, u1, .22);
      const top = TOP[f];
      // αίθουσες 101, 201, 301, 401: γυάλινη γωνία, στρογγυλή κολόνα, περσίδες σκίασης
      gl([-10.36, 23.7], [-10.36, 28.9], 0, 2.75, { tr: f ? [y0 + 1.2] : [] }); gl([-10.36, 28.9], [-3.35, 28.9], 0, 2.75, { tr: f ? [y0 + 1.2] : [] }); B.cyl('white', -9.95, 28.5, .2, y0, y0 + 2.9, 18);
      if (see && f) B.poly('ceil', rect(-10.3, 23.7, -3.35, 28.8), y0 + 2.76, { down: true });
      bx('hpl', -3.35, -2.3, f ? y0 : .2, top, 28.7, 29.5, 15);
      if (f) for (let k = 0; k < 4; k++) { const u = y0 + 2.28 + k * .15; B.bar('louvre', [-10.95, u, 23.8], [-10.95, u, 29.45], .075); B.bar('louvre', [-10.95, u, 29.45], [-3.4, u, 29.45], .075); }
      // αυλή: υαλοστάσια διαδρόμων και αναμονής
      const two = f > 1, h = two ? (f === 2 ? TOP[2] - y0 : 2.85) : 2.75;
      gl([-4.24, 19.1], [-4.24, 14.55], 0, 2.75, {}); W([-4.15, 14.55], [-4.15, 19.1], y0 + 2.75, top);
      gl([2.52, 15.1], [2.52, 21.95], 0, h, { tr: two ? [y0 + 1.2, y0 + 2.75] : [y0 + 2.1] }); if (f !== 2) W([2.62, 21.95], [2.62, 15.1], y0 + h, top);
      if (f === 0) { gl([-3, 15.45], [.2, 15.45], 0, 2.7, { tr: [y0 + 2.2], mw: .8 }); gl([-3, 13.8], [-3, 15.45], 0, 2.7); gl([.2, 15.45], [.2, 13.8], 0, 2.7); bx('frame', -3.05, .25, y0 + 2.7, y0 + 2.8, 13.9, 15.5); B.wall('white', 'wallI', .25, 13.85, -3.05, 13.85, y0 + 2.75, top, .25); gl([-3, 13.8], [.2, 13.8], 0, 2.7, { glass: 'glassIn', mw: .8 }); }
      else { gl([-3.03, 14.15], [.25, 14.15], 0, h, { tr: [y0 + (two ? 1.2 : 2.1)], mw: 1.1 }); if (f !== 2) W([.25, 14.05], [-3.03, 14.05], y0 + h, top); }
      gl([-2.6, 19.85], [-4.3, 19.85], 0, 2.5, { mw: .85 }); W([-4.3, 19.85], [-2.6, 19.85], y0 + 2.5, top);
      // κλιμακοστάσιο ΝΔ, διάδρομος: μικρό υαλοστάσιο προς τον φωταγωγό
      if (f) { bx('white', -11.15, -10.1, y0, top, 19.24, 19.36); gl([-10.15, 19.95], [-11.1, 19.95], 0, 2.2); }
    }
    if (f < 5 && see) inner(B, f, y0);
    if (f < 5 && see) furnish(B, f, y0);
  }
  B.ymax = undefined; const up = f => K >= f;     // στοιχεία που ανήκουν στη στάθμη f και πάνω

  // --- ζώνες και πρόβολοι της πρόσοψης ---
  const band = (m, y0, y1, P, um = 'white') => B.prism(P, y0, y1, m, m === 'hpl' ? 'marble' : 'white', { bottom: um });
  const Lb = d => [[-11, 23.7], [-11, 29.5], [-3.35, 29.5], [-3.35, 28.95], [-10.42, 28.95], [-10.42, 23.7]];
  if (up(1)) {
    band('fascia', 3.55, 4.3, [[-11.15, 23.7], [-11.15, 29.7], [3.8, 29.7], [3.8, 28.2], [1.3, 28.2], [1.3, 27.2], [-2.3, 27.2], [-2.3, 29.5], [-3.35, 29.5], [-3.35, 28.95], [-10.42, 28.95], [-10.42, 23.7]]);
    // στέγαστρο ασθενοφόρου και στέγαστρο κήπου (ΒΔ)
    band('fascia', 3.55, 4.3, [[5.3, -1], [12.9, -1], [12.9, 7], [9.3, 7], [9.3, 6], [5.8, 6], [5.8, 0], [5.3, 0]]); for (const z of [-.6, 2.9, 6.6]) B.cyl('white', 12.35, z, .11, 0, 3.55, 14);
    B.prism([[-5.5, -.5], [.6, -.5], [.6, 0], [0, 0], [0, 4.6], [-4.3, 4.6], [-4.3, 2.9], [-5.5, 2.9]], 3.55, 4.3, 'fascia', 'white', { bottom: 'white', holes: [rect(-4.28, .65, -.02, 2.9)] }); B.cyl('white', -4.55, .1, .11, 0, 3.55, 14);
  }
  if (up(2)) band('hpl', 7.05, 8.15, Lb());
  if (up(3)) band('fascia', 10.9, 11.72, [[-10.95, 23.7], [-10.95, 29.45], [-3.35, 29.45], [-3.35, 28.95], [-10.42, 28.95], [-10.42, 23.7]]);
  // καμπύλες βεράντες
  const balc = (C, y, b0) => { const P = [[-4.2, 14], ...C, [-4.2, 19.75]]; B.prism(P, b0, y - .02, null, 'paveT', { bottom: 'white' }); const I = C.map((p, i) => { const a = C[Math.max(0, i - 1)], c = C[Math.min(C.length - 1, i + 1)], l = len(a, c); return [p[0] - (c[1] - a[1]) / l * .14, p[1] + (c[0] - a[0]) / l * .14]; }); for (let i = 0; i + 1 < C.length; i++) { B.vq('fascia', C[i + 1][0], C[i + 1][1], C[i][0], C[i][1], b0, y + .1); B.vq('fascia', I[i][0], I[i][1], I[i + 1][0], I[i + 1][1], y - .02, y + .1); B.quad('marble', [C[i + 1][0], y + .1, C[i + 1][1]], [C[i][0], y + .1, C[i][1]], [I[i][0], y + .1, I[i][1]], [I[i + 1][0], y + .1, I[i + 1][1]]); } railing(B, C.map((p, i) => [(p[0] + I[i][0]) / 2, (p[1] + I[i][1]) / 2]), y + .1, .98, { n: 8, soft: true }); };
  if (up(1)) balc(CURVE1, 4.27, 3.55); if (up(2)) balc(CURVE2, 8.12, 7.35); if (up(3)) balc(CURVE2, 11.67, 10.9);
  // γέφυρα 2ου ορόφου (αίθουσα 318) και η βεράντα πάνω της
  if (up(2)) { B.poly('white', rect(-2.3, 23.85, 1.3, 27.35), 7.4, { down: true }); for (const [z, s] of [[23.82, -1], [27.38, 1]]) { const a = s > 0 ? -2.3 : 1.3, b = s > 0 ? 1.3 : -2.3; B.vq('fascia', a, z, b, z, 7.4, 8.15); } }
  if (up(3)) { B.prism(rect(-2.3, 23.82, 1.3, 27.38), 11.45, 11.78, 'fascia', 'paveT'); for (const z of [23.82, 27.38]) { bx('fascia', -2.3, 1.3, 10.89, 11.94, z - .1, z + .1); railing(B, [[-2.3, z], [1.3, z]], 11.94, .95, { n: 7 }); } }
  // αγωγοί υπηρεσιών στις γωνίες (λευκή γυψοσανίδα)
  const dt = (x0, x1, z0, z1, h) => bx('fascia', x0, x1, .1, Math.min(h, ext ? 99 : FL[K] + 2.3), z0, z1, 31); dt(-9.78, -9.5, 2.9, 3.4, 15.05); dt(-9.78, -9.5, 12, 12.5, 15.05); if (up(0)) { dt(8.8, 9.08, 13.7, 14.2, 11.7); dt(8.8, 9.08, 27.7, 28.2, 11.7); }
  // κατακόρυφη γρίλια στο νέο κλιμακοστάσιο (ΒΔ όψη)
  { const h = ext ? 18 : FL[K] + 2.3; B.vq('screen', -13, 16.19, -14.1, 16.19, .9, h); B.louvres('louvre', [-13, 16.16], [-14.1, 16.16], .85, h, { pitch: .15, depth: .07, post: 9 }); }
  // πόρτα του νέου κλιμακοστασίου
  B.glaze([-14.5, 20.95], [-14.5, 21.95], .8, 3.5, { tr: [1.75, 2.65] }); bx('white', -14.5, -14.2, 3.5, 4.3, 20.9, 22.05); if (K === 0) ; 

  // --- ταράτσες πτερύγων (+15,30), στηθαία, κιγκλιδώματα, φωτοβολταϊκά, πέργκολα ---
  if (up(4)) {
    const SLL = [[-4.3, 13.9], [-4.3, 19.7], [-2.3, 19.7], [-2.3, 29.5], [-11, 29.5], [-11, 22.3], [-9.1, 22.3], [-9.1, 19.7], [-10.1, 19.7], [-10.1, 13.7], [-7.4, 13.7], [-7.4, 12.5], [5.65, 12.5], [5.65, 13.9]];
    B.prism(SLL, 14.95, 15.3, null, 'roof', { bottom: 'white' }); B.prism(WING_R, 14.95, 15.3, null, 'roof', { bottom: 'white' });
    B.poly('paveT', ROOMS.f4.find(r => r.id === '510').poly, 15.315);
    B.prism(Lb(), 14.45, 15.45, 'hpl', 'marble', { bottom: 'white' }); bx('hpl', -3.35, -2.3, 14.45, 15.45, 28.7, 29.5);
    bx('fascia', -2.3 - 6.7, 0, 14.9, 15.3, 13.7, 13.9, 1);
    // στηθαίο 15 εκ. με μάρμαρο
    const curb = (a, b, hpl) => { const l = len(a, b), dx = (b[0] - a[0]) / l, dz = (b[1] - a[1]) / l, nx = -dz * .2, nz = dx * .2; B.vq(hpl ? 'hpl' : 'white', b[0], b[1], a[0], a[1], 15.3, 15.45); B.vq('parIn', a[0] + nx, a[1] + nz, b[0] + nx, b[1] + nz, 15.3, 15.45); B.quad('marble', [b[0], 15.45, b[1]], [a[0], 15.45, a[1]], [a[0] + nx, 15.45, a[1] + nz], [b[0] + nx, 15.45, b[1] + nz]); };
    for (const [a, b, h] of [[[-4.3, 19.7], [-4.3, 13.9]], [[-2.3, 19.7], [-4.3, 19.7]], [[-2.3, 29.5], [-2.3, 19.7], 1], [[-3.3, 29.5], [-2.3, 29.5], 1], [[-11, 22.3], [-11, 29.5], 1], [[-10.1, 13.7], [-10.1, 19.7]], [[-7.4, 13.7], [-10.1, 13.7]], [[-7.4, 12.5], [-7.4, 13.7]], [[-4.3, 13.9], [5.65, 13.9]], [[8.8, 28.2], [8.8, 13.7]], [[1.3, 28.2], [8.8, 28.2]], [[1.3, 23], [1.3, 28.2]], [[2.7, 23], [1.3, 23]], [[2.7, 13.9], [2.7, 23]]]) curb(b, a, h);
    const o = .1, r1 = (P, y = 15.45) => railing(B, P, y, .98, { n: 7 });
    r1([[-7.3, 12.5], [-7.3, 13.8], [-10, 13.8], [-10, 19.7]]); r1([[-4.4, 22.2], [-4.4, 13.85], [5.55, 13.85], [5.55, 12.5]]); r1([[-9, 22.2], [-4.4, 22.2]], 15.3); r1([[-4.4, 19.8], [-2.4, 19.8], [-2.4, 29.4], [-10.9, 29.4], [-10.9, 22.35]]); r1([[8.15, 12.5], [8.15, 13.8], [8.7, 13.8], [8.7, 28.1], [1.4, 28.1], [1.4, 23.1], [2.8, 23.1], [2.8, 13.9]]);
    pv(B, -10.2, 23.4, 6, 3, 15.3); pv(B, 3.3, 15.2, 4, 7, 15.3);
    // πέργκολα
    const PX = [-9.83, -4.58], py = 17.85; for (const x of PX) for (const z of [13.97, 16.64, 19.35, 22.1]) if (!(x < -9 && z > 19.4)) bx('pergW', x - .08, x + .08, 15.3, py, z - .08, z + .08, 15);
    const Pg = [[-9.92, 13.88], [-4.5, 13.88], [-4.5, 22.2], [-9.08, 22.2], [-9.08, 19.68], [-9.92, 19.68]]; if (ext) { B.prism(Pg, py, 18.15, 'pergW', 'pergW', { bottom: 'pergW', holes: [[[-9.76, 14.04], [-4.66, 14.04], [-4.66, 22.04], [-8.94, 22.04], [-8.94, 19.52], [-9.76, 19.52]]] }); for (let z = 14.15; z < 22; z += .27) { const x0 = z > 19.45 ? -8.94 : -9.76; B.quad('slat', [x0, 17.95, z + .11], [-4.66, 17.95, z + .11], [-4.66, 18.09, z - .11], [x0, 18.09, z - .11]); } }
    else { for (const x of PX) bx('pergW', x - .07, x + .07, py - .1, py, 13.9, x < -9 ? 19.6 : 22.2); }
    if (!ext) { for (const r of []) ; }
  }
  // --- δώμα 4ου ορόφου (+19,20), στηθαίο έως +20,40, πρόβολος, απόληξη κλιμακοστασίου (+22,30) ---
  if (ext) {
    B.prism(OUT[4], 18.8, 19.2, null, 'roof', { bottom: 'ceil' }); const T = OUT[4], I = ring(T, .2), n = T.length;
    for (let i = 0; i < n; i++) { const a = T[i], b = T[(i + 1) % n], c = I[i], d = I[(i + 1) % n], core = b[1] < 2.85 || a[1] < 2.85 || (a[0] === 5.8 && b[1] === 6) || (a[0] === 0 && b[0] === 0); if (core) continue; const l = len(a, b), nx = (b[1] - a[1]) / l, nz = -(b[0] - a[0]) / l;
      // τμήματα: η σκούρα επένδυση γυρίζει στις γωνίες
      const cuts = nz > .5 ? [a[0], 8.05, -7.35, b[0]] : nz < -.5 ? [a[0], ...(a[0] < -5 ? [-4.3] : [8.05]), b[0]] : null, seg = (p, q) => { const mx = (p[0] + q[0]) / 2, mz = (p[1] + q[1]) / 2; B.vq(skin(4, mx, mz, nx, nz), q[0], q[1], p[0], p[1], 19.2, 20.4); };
      if (cuts) for (let k = 0; k + 1 < cuts.length; k++) seg([cuts[k], a[1]], [cuts[k + 1], b[1]]); else seg(a, b);
      B.vq('parIn', c[0], c[1], d[0], d[1], 19.2, 20.4); B.quad('marble', [b[0], 20.4, b[1]], [a[0], 20.4, a[1]], [c[0], 20.4, c[1]], [d[0], 20.4, d[1]]); }
    B.prism(rect(-7.4, 12.5, 5.7, 14), 18.55, 19.35, 'fascia', 'white', { bottom: 'white' });
    B.prism(OUT[5], 21.9, 22.3, null, 'roof'); const J = ring(OUT[5], .2); for (let i = 0; i < 4; i++) { const a = OUT[5][i], b = OUT[5][(i + 1) % 4], c = J[i], d = J[(i + 1) % 4]; B.vq('parIn', c[0], c[1], d[0], d[1], 22.3, 22.45); B.quad('marble', [b[0], 22.45, b[1]], [a[0], 22.45, a[1]], [c[0], 22.45, c[1]], [d[0], 22.45, d[1]]); }
    bx('guard', .3, 1.15, 19.3, 21.35, 7.56, 7.62); B.louvres('louvre', [.35, 7.63], [1.1, 7.63], 19.35, 21.3, { pitch: .1, depth: .04, post: 9 }); bx('white', .2, 1.25, 21.35, 22.3, 7.35, 7.6);
    for (const x of [2.6, 3]) B.bar('steelG', [x, 19.3, 7.78], [x, 23.3, 7.78], .05); for (let y = 19.6; y < 23.2; y += .3) B.bar('steelG', [2.6, y, 7.78], [3, y, 7.78], .03); for (let y = 21.3; y < 23.4; y += .6) { let p = null; for (let k = 0; k <= 10; k++) { const a = Math.PI * k / 10, q = [2.8 + Math.cos(a) * .36, y, 7.8 + Math.sin(a) * .62]; if (p) B.bar('steelG', p, q, .03); p = q; } }
    // δώμα νέου κλιμακοστασίου
    B.prism(LOBBY, 18.1, 18.4, null, 'roof'); const Q = ring(LOBBY, .2); LOBBY.forEach((a, i) => { const b = LOBBY[(i + 1) % 6], c = Q[i], d = Q[(i + 1) % 6]; B.vq('parIn', c[0], c[1], d[0], d[1], 18.4, 18.55); B.quad('marble', [b[0], 18.55, b[1]], [a[0], 18.55, a[1]], [c[0], 18.55, c[1]], [d[0], 18.55, d[1]]); });
    pv(B, -8.9, 4.6, 7, 4, 19.2); pv(B, .6, 8.9, 7, 2, 19.2);
  }
  return B.group(M, mode);
}
// σειρές φωτοβολταϊκών πλαισίων με κλίση προς την πρόσοψη (ΝΑ)
function pv(B, x0, z0, nx, nz, y) { const w = 1.13, d = 1.55, p = 1.72; for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const a = x0 + i * (w + .03), z = z0 + j * p; B.quad('pv', [a, y + .22, z + d], [a + w, y + .22, z + d], [a + w, y + .55, z], [a, y + .55, z]); B.quad('steelG', [a, y + .2, z + d], [a, y + .53, z], [a + w, y + .53, z], [a + w, y + .2, z + d]); if (i === 0 || i === nx - 1) { B.bar('steelG', [a + w / 2, y, z + .1], [a + w / 2, y + .52, z + .1], .04); B.bar('steelG', [a + w / 2, y, z + d - .1], [a + w / 2, y + .22, z + d - .1], .04); } } }

// εσωτερικά: υαλοπίνακες παρατήρησης, σκάλες, θάλαμοι ανελκυστήρων, λεπτά χωρίσματα που στα σχέδια έχουν ψιλή γραμμή
function inner(B, f, y) {
  const g = (a, b, u0 = .9, u1 = 2.1) => { B.glaze(a, b, y + u0, y + u1, { glass: 'glassIn', depth: .08, fw: .05, mw: 1.6 }); if (u0 > .1) B.wall('wallI', 'wallI', a[0], a[1], b[0], b[1], y, y + u0, .1, 'white'); if (u1 < 2.5) B.wall('wallI', 'wallI', a[0], a[1], b[0], b[1], y + u1, y + 2.75, .1, 'white'); };
  const w = (a, b, t = .1) => B.wall('wallI', 'wallI', a[0], a[1], b[0], b[1], y, y + 2.75, t, 'white');
  if (f < 3) { g([5.8, 17.25], [8.5, 17.25]); g([5.8, 19.75], [8.5, 19.75]); }
  if (f === 0) { g([-8.25, 23.6], [-5.85, 23.6]); g([-8.35, 17.6], [-5.95, 17.6]); w([-8.35, 17.6], [-8.35, 18.9]); g([1.6, 25.02], [4.2, 25.02]); B.glaze([1.4, 4.72], [3.3, 4.72], y, y + 2.75, { glass: 'glassIn' }); for (const z of [7.9, 8.75, 10.45, 11.3]) B.wall('furn', 'furn', -9.2, z, -7.5, z, y + .15, y + 2, .04, 'furn'); }
  if (f === 1) { g([-9.8, 16.1], [-7.2, 16.1]); g([1.6, 25.32], [4.2, 25.32]); }
  if (f === 2 || f === 3) g([-8.25, 23.6], [-6, 23.6]);
  if (f === 2) { g([2.28, 8.8], [2.28, 12.2]); const C = []; for (let k = 0; k <= 8; k++) { const a = Math.PI + k / 8 * Math.PI / 2; C.push([1.85 + Math.cos(a) * 1.5, 7.6 + Math.sin(a) * 1.5]); } for (let k = 0; k < 8; k++) B.wall('furnW', 'wallI', C[k + 1][0], C[k + 1][1], C[k][0], C[k][1], y, y + 1.1, .1, 'furn'); B.wall('furnW', 'wallI', .35, 7.6, .35, 8.6, y, y + 1.1, .1, 'furn'); }
  if (f === 3) { g([5.52, 17.5], [5.52, 19.4]); g([-2.85, 6.25], [.05, 6.25], 1.05, 2.75); g([-2.85, 4.75], [-2.85, 6.25], 1.05, 2.75); g([5.25, 15.1], [5.25, 17.15], 0, 2.4); g([5.25, 19.8], [5.25, 21.8], 0, 2.4); }
  if (f === 4) { for (const [z0, z1] of [[6.4, 8.6], [9.9, 12.1]]) { let p = [2.3, z0], s = 1; for (let k = 1; k <= 4; k++) { const q = [2.3 + (s > 0 ? .5 : 0), z0 + (z1 - z0) * k / 4]; B.wall('furnW', 'furnW', p[0], p[1], q[0], q[1], y, y + 2.75, .06, 'furnW'); p = q; s = -s; } } }
  // σκάλα πυρήνα (ανεβαίνει έως τον επόμενο όροφο) και νέα σκάλα
  const H = TOP[f] - y, fl = (x0, x1, za, zb, h0, h1, n) => { for (let i = 0; i < n; i++) { const t = (i + .5) / n, h = h0 + (h1 - h0) * (i + 1) / n, d = Math.abs(zb - za) / n; B.box('ffc', (x0 + x1) / 2, y + h - .09, za + (zb - za) * t, x1 - x0, .18, d + .02); } };
  fl(4.35, 5.45, 3.3, 1.45, 0, H * .42, 8); B.box('ffc', 4, y + H * .46, .85, 2.95, .18, 1.2); fl(2.55, 3.6, 1.45, 3.35, H * .5, H, 10); B.wall('rail', 'rail', 4.3, 3.3, 4.3, 1.45, y, y + H * .42 + .5, .03);
  fl(-14.15, -12.95, 20.7, 18, 0, H / 2, 10); B.box('ffc', -12.85, y + H / 2 - .09, 17.25, 2.6, .18, 1.45); fl(-12.7, -11.5, 18, 20.7, H / 2, H, 10); B.wall('wallI', 'wallI', -12.82, 17.9, -12.82, 20.7, y, y + H, .12, 'white');
  const lift = (x0, x1, z0, z1) => { B.box('steelS', (x0 + x1) / 2, y + 1.15, (z0 + z1) / 2, x1 - x0, 2.3, z1 - z0); }; lift(.45, 2.05, .85, 3.2); if (f < 4) lift(-4.2, -2.75, 22.2, 23.3);
}
