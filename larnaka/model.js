// model.js — Σχολή Επιστημών Θάλασσας ΤΕΠΑΚ, Λάρνακα: γεωμετρία από τα σχέδια κατασκευής 2026 (D. Michael & Associates)
// Μονάδες: μέτρα. y = 0 στο τελικό δάπεδο ισογείου (+2.00), x προς τα δεξιά του φύλλου, z προς τα κάτω.
import * as THREE from 'three';
import { F } from './data.js';
import { Builder, TX, makeTextures, C55, S55, J, WR, w2m, m2w, W, inPoly, area } from './core.js';
import { ROOMS, USES, LEVEL } from './rooms.js';
import { furnish } from './furn.js';
export { ROOMS, USES, LEVEL, inPoly };
export { w2m, m2w };

// ---------- Στάθμες (από τις τομές 11Co) ----------
export const LV = { ground: -0.12, g: 0, mLab: 3.2, mMain: 3.0, band0: 5.0, f: 6.0, louv1: 9.46, roof: 10.15, par: 11.25, st1: 14.25, tower: 14.65, cafe: 3.55 };
const labTop = z => 11.25 - (z + 1.8) * 4.15 / 22.6;         // άνω επιφάνεια μονόριχτης στέγης εργαστηρίων (+13.25 βόρεια, +9.10 νότια)
const labUnder = z => labTop(z) - 0.5;
const rect = (x0, z0, x1, z1) => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
const wrect = (u0, v0, u1, v1) => [W(u0, v0), W(u1, v0), W(u1, v1), W(u0, v1)];
const len = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]);
const lerp2 = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const cen = P => { let x = 0, z = 0; for (const p of P) { x += p[0]; z += p[1]; } return [x / P.length, z / P.length]; };

// ---------- Περιγράμματα (μέτρα μοντέλου) ----------
export const FP = {
  lab: rect(-35.07, 1.4, -10.28, 17.6),
  link: rect(-10.28, 9.4, -0.1, 11.8),
  main: rect(-0.1, 1.2, 17.3, 17.8),
  hub: [[17.3, 2.0], [25.45, 2.0], [33.85, 13.92], [28.3, 17.8], [17.3, 17.8]],
  wing: wrect(6.95, -0.1, 42.9, 11.62),
  tower: wrect(25.76, -5.03, 36.85, -1.93),
  cafe: wrect(49.55, -0.15, 64.3, 5.85),
};
const FPG = [FP.lab, FP.link, FP.main, FP.hub, FP.wing, FP.tower, FP.cafe];
// εσωτερικό 1ου ορόφου
const FPF = [rect(-1.5, -0.15, 5.25, 1.3), rect(-1.5, 1.15, 17.45, 19.5),
  [[17.3, 9.29], [22.58, 9.29], [27.76, 16.62], [33.19, 13.28], W(-0.4, -0.5), W(63.95, -0.5), W(63.95, 12.0), W(1.03, 12.0), [24.68, 19.5], [17.3, 19.5]], FP.tower];
// εξωτερική γραμμή 1ου ορόφου / δώματος (ζώνες μπλε πάνελ)
export const OUT = [[-1.62, -2.0], [27.5, -2.0], W(77.07, -2.0), W(66.22, 13.5), W(42.8, 13.5), W(42.8, 14.5), W(14.0, 14.5), W(14.0, 13.5), [24.68, 21.0], [-1.62, 21.0]];
// πλάκα 1ου ορόφου (χωρίς το κενό του Student's Hub)
const SLABF = [[-1.62, -2.0], [17.42, -2.0], [17.42, 9.29], [22.58, 9.29], [27.76, 16.62], [33.19, 13.28], [36.55, 10.93], W(71.5, -2.0), W(71.5, 5.9), W(64.1, 5.9), W(64.1, 13.5), W(42.8, 13.5), W(42.8, 14.5), W(14.0, 14.5), W(14.0, 13.5), [24.68, 21.0], [-1.62, 21.0]];
const OUTS = [[-1.62, -2.0], [27.5, -2.0], W(77.07, -2.0), W(66.22, 13.5), [24.68, 21.0], [-1.62, 21.0]];   // χωρίς την εσοχή του χρυσού πλαισίου
const ROOFM = [[-1.62, -2.0], [27.5, -2.0], W(64.3, -2.0), W(64.3, 13.5), [24.68, 21.0], [-1.62, 21.0]];
const VOID = [[17.42, -2.0], [27.5, -2.0], [36.55, 10.93], [33.19, 13.28], [27.76, 16.62], [22.58, 9.29], [17.42, 9.29]];
const LABROOF = rect(-36.62, -1.8, -8.82, 20.8);
const inAny = (x, z, L) => L.some(P => inPoly(x, z, P));

export function zone(x, z) {
  const [u, v] = m2w(x, z);
  if (x < -10.0 && x > -35.4 && z > 1.0 && z < 18.0) return 'lab';
  if (x >= -10.3 && x < -0.05 && z > 9.2 && z < 12.0) return 'link';
  if (u > 25.4 && u < 37.2 && v < -1.6 && v > -5.4) return 'tower';
  if (u > 49.2 && u < 64.7 && v > -0.5 && v < 6.2) return 'cafe';
  if (u > 6.6) return 'wing';
  if (x <= 17.45) return 'main';
  return 'hub';
}
// πολύγωνο μετατοπισμένο προς τα μέσα κατά d (απλή μέθοδος με τομές παράλληλων)
export function inset(P, d) {
  const n = P.length, s = area(P) > 0 ? 1 : -1, out = [];
  for (let i = 0; i < n; i++) {
    const a = P[(i + n - 1) % n], b = P[i], c = P[(i + 1) % n];
    const n1 = [-(b[1] - a[1]), b[0] - a[0]], n2 = [-(c[1] - b[1]), c[0] - b[0]];
    const l1 = Math.hypot(...n1), l2 = Math.hypot(...n2); n1[0] *= s * d / l1; n1[1] *= s * d / l1; n2[0] *= s * d / l2; n2[1] *= s * d / l2;
    // τομή των δύο μετατοπισμένων ευθειών
    const p1 = [a[0] + n1[0], a[1] + n1[1]], d1 = [b[0] - a[0], b[1] - a[1]], p2 = [b[0] + n2[0], b[1] + n2[1]], d2 = [c[0] - b[0], c[1] - b[1]];
    const den = d1[0] * d2[1] - d1[1] * d2[0];
    if (Math.abs(den) < 1e-6) out.push([b[0] + n1[0], b[1] + n1[1]]);
    else { const t = ((p2[0] - p1[0]) * d2[1] - (p2[1] - p1[1]) * d2[0]) / den; out.push([p1[0] + d1[0] * t, p1[1] + d1[1] * t]); }
  }
  return out;
}

// αν το σημείο βρίσκεται μέσα στον όγκο του κτιρίου (για την απόκρυψη ετικετών πίσω από το κτίριο)
const ST1 = rect(10.7, 1.3, 14.1, 9.5);
export function solid(x, y, z) {
  if (y < 0 || y > 14.7) return false;
  if (inPoly(x, z, FP.tower)) return true;
  if (y > 11.25) return y < 14.25 && inPoly(x, z, ST1);
  if (inPoly(x, z, FP.lab)) return y < labTop(z);
  if (y >= 5) return inPoly(x, z, OUTS);
  return inAny(x, z, FPG);
}

// ---------- Υλικά ----------
export const GLOW = [];
export function makeMaterials(q = 1) {
  makeTextures(q);
  const S = o => new THREE.MeshStandardMaterial(o), M = {};
  M.acpBlue = S({ color: 0x6d93bb, metalness: .72, roughness: .34 });
  M.acpGold = S({ color: 0xc9aa66, metalness: .78, roughness: .32 });
  M.acpBack = S({ color: 0x20262c, roughness: .9 });
  M.ceramic = S({ map: TX.ceramic, roughness: .72 });
  M.white = S({ color: 0xf1f0eb, roughness: .92 });
  M.cut = S({ color: 0x3a3f45, roughness: .9 });
  M.sandwich = S({ map: TX.sandwich, roughness: .5, metalness: .15 });
  M.trapez = S({ map: TX.trapez, roughness: .45, metalness: .55 });
  M.concrete = S({ map: TX.concrete, roughness: .92, normalMap: TX.grainN, normalScale: new THREE.Vector2(.5, .5) });
  M.ffc = S({ color: 0xb4b4ae, roughness: .85, normalMap: TX.grainN, normalScale: new THREE.Vector2(.7, .7) });
  M.glass = S({ color: 0x8aa9b5, metalness: .88, roughness: .05, transparent: true, opacity: .4, envMapIntensity: 1.25, side: THREE.DoubleSide, depthWrite: false });
  M.glassIn = S({ color: 0xcfe0e4, metalness: .2, roughness: .08, transparent: true, opacity: .22, side: THREE.DoubleSide, depthWrite: false });
  M.frame = S({ color: 0x2f3438, metalness: .6, roughness: .45 });
  M.louvre = S({ color: 0xd3d6d8, metalness: .75, roughness: .38, side: THREE.DoubleSide });
  M.steelW = S({ color: 0xeeeeea, metalness: .25, roughness: .5 });
  M.steelG = S({ color: 0x8d9296, metalness: .7, roughness: .5 });
  M.grate = S({ color: 0x9da2a6, metalness: .7, roughness: .5, transparent: true, opacity: .55, side: THREE.DoubleSide, depthWrite: false });
  M.roof = S({ map: TX.gravel, roughness: 1 });
  M.pv = S({ map: TX.pv, metalness: .6, roughness: .22, envMapIntensity: 1.1 });
  M.hpl = S({ color: 0x8a6846, roughness: .6 });
  M.wood = S({ map: TX.wood, roughness: .7 });
  M.slats = S({ map: TX.slats, metalness: .5, roughness: .5 });
  M.door = S({ color: 0x5d6368, metalness: .4, roughness: .55 });
  M.doorIn = S({ color: 0xd9d4c8, roughness: .7 });
  M.paving = S({ map: TX.concrete, roughness: .95, normalMap: TX.grainN, normalScale: new THREE.Vector2(.4, .4) });
  M.pebble1 = S({ map: TX.pebble1, roughness: .95 });
  M.pebble2 = S({ map: TX.pebble2, roughness: .95 });
  M.pebble3 = S({ map: TX.pebble3, roughness: .95 });
  M.pink = S({ map: TX.pink, roughness: .95 });
  M.asphalt = S({ map: TX.asphalt, roughness: .95 });
  M.grass = S({ map: TX.grass, roughness: 1 });
  M.earth = S({ map: TX.earth, roughness: 1 });
  M.pebbles = S({ map: TX.pebbles, roughness: .9 });
  M.joint = S({ color: 0x5d5c57, roughness: 1 });
  M.kerb = S({ color: 0xbdbbb4, roughness: .9 });
  M.water = S({ color: 0x2f6d78, metalness: .9, roughness: .08, normalMap: TX.waterN, normalScale: new THREE.Vector2(.35, .35), transparent: true, opacity: .86, envMapIntensity: 1.2 });
  M.pondBed = S({ color: 0x5d8c8f, roughness: .9 });
  M.tile = S({ map: TX.tile, roughness: .45, metalness: .05 });
  M.tileS = S({ map: TX.tileSmall, roughness: .5 });
  M.epoxy = S({ map: TX.epoxy, roughness: .5, metalness: 0 });
  M.carpet = S({ map: TX.carpet, roughness: 1 });
  M.parquet = S({ map: TX.parquet, roughness: .6 });
  M.ceil = S({ map: TX.ceil, roughness: .95, emissiveMap: TX.ceilE, emissive: 0xfff2d8, emissiveIntensity: 0 });
  M.ceilDark = S({ color: 0x24282c, roughness: .95 });
  M.seat = S({ color: 0x7fa06a, roughness: .9 });
  M.furn = S({ color: 0xe9e7e1, roughness: .7 });
  M.furnW = S({ map: TX.wood, roughness: .7 });
  M.furnD = S({ color: 0x4b5158, roughness: .7 });
  M.bench = S({ color: 0xdfe3e5, roughness: .4, metalness: .1 });
  M.seatB = S({ color: 0x3f6a96, roughness: .9 }); M.seatY = S({ color: 0xc9a549, roughness: .9 }); M.seatG = S({ color: 0x6d747b, roughness: .9 }); M.board = S({ color: 0xf6f6f2, roughness: .35 }); M.steelS = S({ color: 0xc8ccd0, metalness: .8, roughness: .3 }); M.red = S({ color: 0xa8352c, roughness: .5, metalness: .2 }); M.top = S({ color: 0x2b2f33, roughness: .35 });
  M.leaf = S({ color: 0x5f8a3e, roughness: .95, side: THREE.DoubleSide });
  M.leaf2 = S({ color: 0x7c9a48, roughness: .95, side: THREE.DoubleSide });
  const LF = (map, color) => S({ map, color, alphaTest: .42, alphaToCoverage: true, roughness: .86 });
  M.leafA = LF(TX.leaves, 0xffffff); M.leafB = LF(TX.leaves, 0xc6d2b6); M.leafD = LF(TX.leaves, 0xa7bd90); M.leafF = LF(TX.flowers, 0xffffff);
  M.leafCore = S({ map: TX.leafDense, color: 0xd8e0c8, roughness: 1 }); M.leafFar = S({ color: 0x486332, roughness: 1 }); M.cypress = S({ color: 0x2c4628, roughness: 1 });
  M.palm = S({ map: TX.frond, alphaTest: .4, roughness: .8, side: THREE.DoubleSide });
  M.flower = S({ color: 0xd65f93, roughness: .9, side: THREE.DoubleSide });
  M.trunk = S({ color: 0x7a6248, roughness: 1 });
  M.boat = S({ color: 0x8a5a36, roughness: .7 });
  M.boatW = S({ color: 0xf2efe6, roughness: .6 }); M.boatB = S({ color: 0x2c62a3, roughness: .55 }); M.boatR = S({ color: 0x7c3a2c, roughness: .7 }); M.deck = S({ color: 0xb89468, roughness: .8 });
  M.car1 = S({ color: 0xd9dadb, metalness: .6, roughness: .3 }); M.car2 = S({ color: 0x2f3b4c, metalness: .6, roughness: .3 }); M.car3 = S({ color: 0x8c2f2a, metalness: .6, roughness: .3 });
  M.carG = S({ color: 0x1b2026, metalness: .8, roughness: .1 });
  M.line = S({ color: 0xf3f1ea, roughness: .9 });
  M.lampG = S({ color: 0xfff6e0, emissive: 0xffe2a8, emissiveIntensity: 0, roughness: .4 });
  M.shade = new THREE.MeshBasicMaterial({ color: 0x1a2412, transparent: true, opacity: .3, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
  M.glassD = S({ color: 0x25333c, metalness: .92, roughness: .07, envMapIntensity: 1.3 });
  M.soffit = S({ color: 0x7f9fc0, metalness: .6, roughness: .45 });
  M.render = S({ color: 0xe6dfcc, roughness: .9 });
  M.rollup = S({ map: TX.slats, color: 0xb9bec2, metalness: .5, roughness: .5 });
  M.rail = S({ color: 0xbfd6dc, metalness: .6, roughness: .06, transparent: true, opacity: .28, side: THREE.DoubleSide, depthWrite: false });
  M.tank = S({ color: 0x69b7c9, metalness: .3, roughness: .1, transparent: true, opacity: .55, depthWrite: false });
  M.screen = S({ color: 0x15181c, roughness: .3, metalness: .4 });
  M.logo = S({ color: 0xffffff, roughness: .6, transparent: true, alphaTest: .35, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
  M.hl = new THREE.MeshBasicMaterial({ color: 0xff9d1c, transparent: true, opacity: .5, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 });
  M.wallI = S({ color: 0xf1f0eb, roughness: .92 });
  // εσωτερικές επιφάνειες που φαίνονται φωτισμένες το δειλινό (ένταση ανά υλικό)
  GLOW.length = 0; for (const [k, e] of [['wallI', .36], ['tile', .34], ['tileS', .34], ['epoxy', .34], ['carpet', .42], ['parquet', .38], ['furn', .3], ['furnW', .32], ['seat', .3], ['seatB', .34], ['seatY', .3], ['seatG', .3], ['board', .4], ['bench', .3], ['doorIn', .34]]) { const m = M[k]; if (m.map) { m.emissiveMap = m.map; m.emissive.set(0xffe4bd); } else m.emissive.copy(m.color).multiply(new THREE.Color(0xffe4bd)); m.emissiveIntensity = 0; GLOW.push([m, e]); }
  for (const k in M) { M[k].name = k; }
  for (const k of ['glass', 'glassIn', 'grate', 'water', 'rail', 'tank', 'logo', 'hl', 'shade']) M[k].userData.noCast = true;
  return M;
}

// ---------- Κτίριο ----------
// ύψος τομής ανά ζώνη για κάθε προβολή (ext: ολόκληρο, g/m/f: κάτοψη κομμένη 2,6 μ. πάνω από το δάπεδο)
const LIM = { ext: {}, g: { all: 2.6 }, m: { lab: 5.8, link: 5.8, main: 4.95, all: 2.6 }, f: { lab: 1e9, link: 1e9, all: 8.6 } };
const HUBC = [[17.42, 2.07], [25.45, 2.0], [33.85, 13.92], [33.19, 13.28], [27.76, 16.62], [22.58, 9.29], [17.42, 9.29]];
const LABX = [-35.02, -28.85, -22.67, -16.5, -10.33];
const labU = z => labTop(z) - 0.65;
const hash = (a, b) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };

export function build(M, mode = 'ext', o = {}) {
  const B = new Builder(), L = LIM[mode] || {};
  const lim = z => { const v = L[z] ?? L.all; B.ymax = v === undefined || v > 1e8 ? undefined : v; return B.ymax; };
  const wb = (m, u0, u1, v0, v1, y0, y1, faces) => { const c = W((u0 + u1) / 2, (v0 + v1) / 2); B.box(m, c[0], (y0 + y1) / 2, c[1], u1 - u0, y1 - y0, v1 - v0, WR, faces); };
  const mb = (m, x0, x1, z0, z1, y0, y1, faces) => B.box(m, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2, x1 - x0, y1 - y0, z1 - z0, 0, faces);
  const win = (a, b, y0, y1, o = {}) => B.glaze(a, b, y0, y1, { glass: 'glassD', off: .03, depth: .07, fw: .05, mw: 1.2, ...o });
  const decal = (m, a, b, y0, y1, off = .025) => { const l = len(a, b), nx = -(b[1] - a[1]) / l * off, nz = (b[0] - a[0]) / l * off; B.vq(m, a[0] + nx, a[1] + nz, b[0] + nx, b[1] + nz, y0, y1); };
  // ζώνη πάνελ με πάχος: εξωτερικά πάνελ, εσωτερική όψη, κάτω επιφάνεια
  const band = (m, a, b, y0, y1, o = {}) => {
    B.panels(m, a, b, y0, y1, o); const l = len(a, b), t = o.t || .28, nx = (b[1] - a[1]) / l * t, nz = -(b[0] - a[0]) / l * t;
    B.vq(o.inner || 'white', b[0] + nx, b[1] + nz, a[0] + nx, a[1] + nz, y0, y1);
    if (o.under !== false) B.quad(o.um || m, [a[0], y0, a[1]], [a[0] + nx, y0, a[1] + nz], [b[0] + nx, y0, b[1] + nz], [b[0], y0, b[1]]);
    if (o.over) B.quad(m, [a[0], y1, a[1]], [b[0], y1, b[1]], [b[0] + nx, y1, b[1] + nz], [a[0] + nx, y1, a[1] + nz]);
  };
  const brace = (p, q, y0, y1) => { B.bar('steelW', [p[0], y0, p[1]], [q[0], y1, q[1]], .07); B.bar('steelW', [p[0], y1, p[1]], [q[0], y0, q[1]], .07); const c = lerp2(p, q, .5), l = len(p, q); B.box('steelW', c[0], (y0 + y1) / 2, c[1], .5, .5, .05, -Math.atan2(q[1] - p[1], q[0] - p[0])); };
  const stairs = (m, p, q, w, y0, y1, n) => {   // ευθύγραμμη σκάλα από p έως q (κάτοψη), πλάτος w
    const l = len(p, q), dx = (q[0] - p[0]) / l, dz = (q[1] - p[1]) / l, ry = -Math.atan2(dz, dx), h = (y1 - y0) / n, t = l / n;
    for (let i = 0; i < n; i++) { const s = (i + .5) * t; B.box(m, p[0] + dx * s, y0 + (i + 1) * h - .03, p[1] + dz * s, t + .02, .06, w, ry); }
    for (const sd of [-1, 1]) { const ox = -dz * sd * w / 2, oz = dx * sd * w / 2; B.bar('steelG', [p[0] + ox, y0 + .1, p[1] + oz], [q[0] + ox, y1 - .1, q[1] + oz], .12); B.bar('steelG', [p[0] + ox, y0 + 1.1, p[1] + oz], [q[0] + ox, y1 + 1.0, q[1] + oz], .05); for (let i = 0; i <= n; i += 3) { const s = i * t; B.bar('steelG', [p[0] + dx * s + ox, y0 + i * h, p[1] + dz * s + oz], [p[0] + dx * s + ox, y0 + i * h + 1.05, p[1] + dz * s + oz], .04); } }
  };

  // --- πλάκες εδάφους και δάπεδα χώρων ---
  for (const [z, P, fin] of [['lab', FP.lab, 'epoxy'], ['link', FP.link, 'tile'], ['main', FP.main, 'tile'], ['hub', FP.hub, 'tile'], ['wing', FP.wing, 'tile'], ['tower', FP.tower, 'tile'], ['cafe', FP.cafe, 'tile']]) { lim(z); B.prism(P, -0.15, 0, 'concrete', fin); }
  for (const k of ['g', 'm', 'f']) for (const r of ROOMS[k]) { lim(zone(r.c[0], r.c[1])); if (k === 'm' && mode === 'g') continue; B.poly(r.fin, r.poly, r.y + 0.012); }
  lim('lab'); B.prism(rect(-35.07, 9.6, -10.28, 17.6), 2.9, 3.2, 'white', 'epoxy', { bottom: 'ceil' });
  lim('link'); B.prism(FP.link, 2.9, 3.2, 'white', 'tile', { bottom: 'ceil' });
  lim('main'); for (const P of [rect(-0.1, 1.2, 17.3, 11.6), rect(-0.1, 11.6, 2.2, 17.8), rect(14.1, 11.6, 17.3, 17.8)]) B.prism(P, 2.75, 3.0, 'white', 'ffc', { bottom: 'ceil' });
  // πλάκα ορόφου, οροφές ισογείου
  lim('main'); B.prism(SLABF, 5.0, 6.0, i => (i >= 1 && i <= 5) ? 'white' : null, 'tile', { bottom: 'soffit' });
  B.poly('ceil', inset(FP.main, .2), 4.9, { down: true }); B.poly('ceil', inset(FP.wing, .2), 4.9, { down: true });
  // δώμα
  lim('roof'); B.prism(ROOFM, 9.46, 10.15, null, 'roof', { bottom: 'soffit' });
  for (const P of [FPF[0], FPF[1], FPF[2], HUBC]) B.poly('ceil', P, 9.40, { down: true });
  { const E = [W(64.3, -2.0), W(77.07, -2.0), W(66.22, 13.5), W(64.3, 13.5)]; B.poly('trapez', E, 9.95); B.poly('trapez', E, 9.6, { down: true }); }
  { const PI = inset(OUTS, .32); for (let i = 0; i < PI.length; i++) { const a = PI[i], b = PI[(i + 1) % PI.length]; B.vq('white', a[0], a[1], b[0], b[1], 10.15, 11.25); } B.poly('acpBlue', OUTS, 11.25, { holes: [PI] }); }

  // --- τοίχοι από τις κατόψεις ---
  const FL = { g: FPG, m: FPG, f: FPF };
  const span = (k, z) => k === 'f' ? [6, 9.46] : k === 'm' ? (z === 'lab' ? [3.2, 0] : z === 'link' ? [3.2, 5.9] : [3.0, 5.0]) : z === 'lab' || z === 'link' ? [0, 3.2] : z === 'main' || z === 'hub' ? [0, 3.0] : z === 'cafe' ? [0, 3.3] : [0, 5.0];
  const zoneP = c => (c[0] > -10.25 && c[0] < -0.3 && c[1] < 9.2) ? 'yard' : zone(c[0], c[1]);
  const EXTM = { g: { lab: 'white', link: 'white' }, m: { lab: 'white', link: 'white' }, f: {} };
  for (const k of ['g', 'm', 'f']) {
    for (const poly of F[k].walls) {
      const R0 = poly[0].p, c = cen(R0), z = zoneP(c); let A = Math.abs(area(R0)), per = 0;
      for (const r of poly) { for (let i = 0; i < r.p.length; i++) per += len(r.p[i], r.p[(i + 1) % r.p.length]); }
      for (let i = 1; i < poly.length; i++) A -= Math.abs(area(poly[i].p));
      if (z === 'tower' || z === 'yard' || (A > 1.2 && A / per > .4) || (k === 'f' && c[0] < -1.75)) continue;
      if (k === 'm' && (z === 'wing' || z === 'cafe' || z === 'hub')) continue;
      let [y0, y1] = span(k, z); const Y = lim(z);
      if (y1 === 0) y1 = Y !== undefined && Y < 7 ? 7 : (x, zz) => labU(zz) - .02;
      const em = EXTM[k][z] || (k === 'f' ? 'render' : 'ceramic'), sg = poly.map(r => area(r.p) > 0);
      B.prism(R0, y0, y1, (i, a, b, ri) => {
        const l = len(a, b); if (l < 1e-4) return null; const dx = (b[0] - a[0]) / l, dz = (b[1] - a[1]) / l, s = sg[ri] === (ri === 0) ? 1 : -1;
        const q = [(a[0] + b[0]) / 2 + dz * s * .45, (a[1] + b[1]) / 2 - dx * s * .45];
        return inAny(q[0], q[1], FL[k]) ? 'wallI' : em;
      }, 'white', { holes: poly.slice(1).map(r => r.p) });
    }
    // υπέρθυρα πάνω από τα ανοίγματα θυρών
    for (const g of F[k].gaps) {
      const c = cen(g.p), z = zoneP(c); if (z === 'tower' || z === 'yard' || (k === 'm' && (z === 'wing' || z === 'cafe' || z === 'hub'))) continue;
      const d = Math.max(len(g.p[0], g.p[1]), len(g.p[1], g.p[2])); if (d > 3.6) continue;
      let [y0, y1] = span(k, z); if (y1 === 0) y1 = 5.9; lim(z);
      if (y1 - y0 > 2.25) B.prism(g.p, y0 + 2.15, y1, g.ext ? (EXTM[k][z] || (k === 'f' ? 'render' : 'ceramic')) : 'wallI', null, { bottom: 'wallI' });
    }
    // φύλλα θυρών (ανοικτά όπως στην κάτοψη)
    for (const d of F[k].doors) { const z = zoneP(d); if (z === 'tower' || z === 'yard') continue; const [y0] = span(k, z); lim(z); B.box('doorIn', d[0], y0 + 1.05, d[1], d[2], 2.1, .045, -d[4]); }
  }

  // --- κολόνες ---
  for (const c of F.g.cols) {
    if (c[0] < -10) continue; const [x, z] = c, r = Math.max(.2, c[2]);
    const top = inPoly(x, z, SLABF) ? 5.0 : inPoly(x, z, OUTS) ? 9.46 : 5.0; lim(zone(x, z) === 'hub' || top > 6 ? 'hub' : 'main'); B.cyl('steelW', x, z, r, -0.15, top, 16);
  }
  for (const u of [67.1, 70.1, 73.1]) { const p = W(u, -1); lim('wing'); B.cyl('steelW', p[0], p[1], .23, -0.15, u > 71.5 ? 9.46 : 5.0, 16); }
  for (const c of F.f.cols) if (inPoly(c[0], c[1], SLABF) && c[0] > -1) { lim('main'); B.cyl('steelW', c[0], c[1], Math.max(.18, c[2]), 6, 9.46, 14); }
  lim('main'); brace([0, 0], [5.35, 0], 0, 5.0); brace([0, 19], [5.35, 19], 0, 5.0); brace([21.55, 19], [25.72, 19], 0, 5.0);
  lim('hub'); brace([19.4, 0], [26.45, 0], 0, 5.3); brace([19.4, 0], [26.45, 0], 5.7, 9.3); B.bar('steelW', [19.4, 5.5, 0], [26.45, 5.5, 0], .3);
  lim('wing'); brace(W(56.8, 11.5), W(63.9, 11.5), 0, 5.0);

  // --- υαλοστάσια από τις κατόψεις (με κανόνες ύψους ανά όψη) ---
  for (const k of ['g', 'f']) for (const g of F[k].glz) {
    const [x0, z0, x1, z1, wd, nl, inw, ex] = g, mx = (x0 + x1) / 2, mz = (z0 + z1) / 2, Lg = Math.hypot(x1 - x0, z1 - z0), [u, v] = m2w(mx, mz), z = zone(mx, mz), fl = k === 'f' ? 6 : 0;
    if (Lg < .5 || z === 'tower' || z === 'lab' || z === 'link') continue; let r = null;
    if (k === 'g') {
      if (z === 'wing') { if (v > 10.8 && Lg > 3) r = { y0: 0, y1: 4.0, tr: [2.5], sp: 5.0, ext: 1 }; else if (u < 9.8 && v > 8.5) r = { y0: 0, y1: 2.6, ext: 0 }; }
      else if (z === 'cafe' && ex) r = { y0: 0, y1: 3.2, tr: [2.3], ext: 1 };
    } else if (mx > -1.3) {
      if (u > -0.6 && v > -0.7 && v < 12.3) {
        if (Math.abs(v + .48) < .25 && Lg > 2) r = { y0: 6.9, y1: 8.9, sp: 9.46, ext: 1 };
        else if (Math.abs(v - 11.97) < .25 && Lg > 2) r = { y0: 6.05, y1: 8.9, tr: [8.2], sp: 9.46, ext: 1 };
        else if (!ex && wd >= .08 && nl >= 3 && Lg >= 1.2 && Lg <= 6 && Math.abs(v - 3.0) < .7) r = { y0: 6, y1: 8.6, ext: 0 };
      } else if (z === 'main') {
        if (mz > 19 && Lg > 5) r = { y0: 6.05, y1: 8.9, tr: [8.2], sp: 9.46, ext: 1 };
        else if (mz < 1.6 && mz > -.3 && Lg > 2 && Math.abs(z1 - z0) < .2) r = { y0: 6.05, y1: 8.9, tr: [8.2], sp: 9.46, ext: 1 };
      }
    }
    if (!r) continue; lim(z === 'main' || z === 'hub' ? 'main' : z);
    let a = [x0, z0], b = [x1, z1]; const nx = -(z1 - z0) / Lg, nz = (x1 - x0) / Lg;
    if (inAny(mx + nx * .6, mz + nz * .6, FL[k])) { a = [x1, z1]; b = [x0, z0]; }
    B.glaze(a, b, r.y0, r.y1, { tr: r.tr, glass: r.ext ? 'glass' : 'glassIn', depth: r.ext ? .14 : .06, fw: r.ext ? .06 : .04, mw: r.ext ? 1.45 : 1.2 });
    if (r.ext) { const em = k === 'f' ? 'render' : 'ceramic'; if (r.y0 - fl > .2) B.wall(em, 'wallI', a[0], a[1], b[0], b[1], fl, r.y0, .24, 'white'); if (r.sp - r.y1 > .1) B.wall(em, 'wallI', a[0], a[1], b[0], b[1], r.y1, r.sp, .24); }
  }

  // --- κεντρικό κτίριο, ισόγειο: βόρεια όψη, περσίδες μεσοπατώματος, νότια υαλοστάσια ---
  lim('main');
  { const a = [17.3, 1.10], b = [-0.14, 1.10], S = x => 17.3 - x;
    B.facade('ceramic', a, b, -0.15, 5.0, [[S(17.15), S(14.8), 0, 5.0], [S(13.1), S(11.5), 0, 5.0]]);
    B.glaze([17.15, 1.16], [14.8, 1.16], 0, 5.0, { tr: [2.5, 3.75], mw: 1.2 }); B.glaze([13.1, 1.16], [11.5, 1.16], 0, 5.0, { tr: [1.25, 2.5, 3.75], mw: 1.6 });
    for (const x of [9.9, 8.2]) { decal('slats', [x, 1.10], [x - 1.7, 1.10], 0, 2.5); B.glaze([x, 1.10], [x - 1.7, 1.10], 0, 2.5, { glass: 'slats', off: .03, depth: .06, fw: .05, mw: .85 }); }
    win([4.5, 1.10], [0.3, 1.10], 1.7, 2.5, { mw: 1.05 });
    decal('acpBack', [10.0, 1.10], [0.2, 1.10], 3.05, 4.95, .02); B.louvres('louvre', [10.0, 1.07], [0.2, 1.07], 3.05, 4.95, { pitch: .17, depth: .09, post: 2.4 });
    decal('acpBack', [-0.13, 1.25], [-0.13, 9.4], 3.0, 4.95, .03); B.louvres('louvre', [-0.17, 1.25], [-0.17, 9.4], 3.0, 4.95, { pitch: .17, depth: .09, post: 2.7 });
    win([-0.12, 4.4], [-0.12, 5.4], 1.7, 2.5);
    B.glaze([2.3, 17.76], [14.0, 17.76], 0, 5.0, { tr: [2.3, 3.65] });
    win([14.5, 17.8], [16.9, 17.8], 1.8, 2.55); win([14.5, 17.8], [16.9, 17.8], 3.95, 4.75);
    for (const z of [9.5, 11.72]) mb('wood', -1.64, -0.1, z - .14, z + .14, -0.15, 5.0);
  }
  // --- Student's Hub: υαλοπετάσματα διπλού ύψους, προθάλαμος εισόδου, πτερύγιο ---
  lim('hub');
  { const T = [2.5, 4.9, 7.15];
    B.glaze([25.42, 2.07], [17.45, 2.07], 0, 9.44, { tr: T });
    B.glaze(W(0.5, 1.925), W(-2.0, 1.925), 0, 9.44, { tr: T }); B.glaze(W(-6.0, 1.925), W(-14.1, 1.925), 0, 9.44, { tr: T }); B.glaze(W(-2.0, 1.925), W(-6.0, 1.925), 2.75, 9.44, { tr: [4.9, 7.15] });
    B.glaze([28.27, 17.73], [33.75, 13.9], 0, 5.0, { tr: [2.3, 3.65] }); B.glaze([17.45, 17.74], [28.3, 17.74], 0, 5.0, { tr: [2.3, 3.65] });
    wb('ffc', -6.3, -6.0, -0.3, 2.3, -0.15, 2.75); wb('ffc', -2.0, -1.7, -0.3, 2.3, -0.15, 2.75); wb('ffc', -6.3, -1.7, -0.3, 2.3, 2.5, 2.75); wb('paving', -6.0, -2.0, -0.3, 2.3, -0.15, 0.005);
    B.glaze(W(-2.0, -0.1), W(-6.0, -0.1), 0, 2.5, { mw: 1, tr: [2.15] }); B.glaze(W(-2.0, 2.0), W(-6.0, 2.0), 0, 2.5, { mw: 1, glass: 'glassIn', depth: .08 });
    mb('ceramic', 17.14, 17.46, -3.5, 9.44, -0.15, 9.46);
    for (const [a, b] of [[[17.42, 9.29], [22.58, 9.29]], [[22.58, 9.29], [27.76, 16.62]]]) { B.vq('rail', a[0], a[1], b[0], b[1], 6.0, 7.1); B.bar('steelG', [a[0], 7.1, a[1]], [b[0], 7.1, b[1]], .05); }
  }
  // --- πτέρυγα, ισόγειο: φεγγίτες αιθουσών, εξωτερική σκάλα θαλάμου ελέγχου, κερκίδες αμφιθεάτρου ---
  lim('wing');
  for (const [u0, u1] of [[13.2, 7.95], [20.3, 15.05]]) { win(W(u0, -0.13), W(u1, -0.13), 3.0, 4.0, { mw: 1.05 }); decal('glassD', W(u1, 0.16), W(u0, 0.16), 3.0, 4.0); }
  stairs('ffc', W(23.6, -0.9), W(27.9, -0.9), 1.2, -0.15, 2.45, 15); wb('ffc', 27.9, 29.2, -1.6, -0.2, 2.3, 2.45);
  // --- καφετέρια ---
  lim('cafe'); { const P = wrect(49.3, -0.4, 64.55, 6.1); B.prism(P, 3.2, 3.62, 'hpl', 'roof', { bottom: 'ceil' });
    B.louvres('louvre', W(56.8, 6.1), W(64.55, 6.1), 3.65, 4.95, { pitch: .17, depth: .09 }); B.louvres('louvre', W(64.55, -0.4), W(56.8, -0.4), 3.65, 4.95, { pitch: .17, depth: .09 }); B.louvres('louvre', W(64.55, 6.1), W(64.55, -0.4), 3.65, 4.95, { pitch: .17, depth: .09 }); }

  // --- 1ος όροφος: ζώνες μπλε πάνελ, περσίδες, χρυσό πλαίσιο βεράντας ---
  lim('main');
  { const BL = 'acpBlue', R4 = [5.0, 5.93, 7.67, 9.41, 11.25];
    // κάτω ζώνη +7.00 έως +8.00
    band(BL, [17.42, -2.0], [-1.62, -2.0], 5.0, 6.0);
    band(BL, W(25.76, -2.0), W(0.3, -2.0), 5.0, 6.0); band(BL, W(77.07, -2.0), W(36.85, -2.0), 5.0, 6.0);
    band(BL, W(66.22, 13.5), W(77.07, -2.0), 5.0, 6.0, { over: true }); band(BL, W(1.04, 13.5), W(66.22, 13.5), 5.0, 6.0); band(BL, [-1.62, 21.0], [24.68, 21.0], 5.0, 6.0);
    // δυτική όψη: τέσσερις σειρές πάνελ σε όλο το ύψος
    B.panels(BL, [-1.62, -2.0], [-1.62, 21.0], 5.0, 11.25, { rows: R4, w: 2.3 }); B.vq('white', -1.34, 21.0, -1.34, -2.0, 6.0, 9.46); B.quad(BL, [-1.62, 5.0, -2.0], [-1.34, 5.0, -2.0], [-1.34, 5.0, 21.0], [-1.62, 5.0, 21.0]);
    lim('roof');
    // άνω ζώνη και στηθαίο +11.46 έως +13.25
    const tb = (a, b) => B.panels(BL, a, b, 9.46, 11.25);
    tb([27.5, -2.0], [-1.62, -2.0]); tb(W(25.76, -2.0), [27.5, -2.0]); tb(W(77.07, -2.0), W(36.85, -2.0)); tb(W(66.22, 13.5), W(77.07, -2.0)); tb([24.68, 21.0], W(66.22, 13.5)); tb([-1.62, 21.0], [24.68, 21.0]);
    B.vq('white', ...W(77.07 - .9, -1.72), ...W(66.22 + .2, 13.22), 9.6, 10.15);
    lim('main');
    // περσίδες αλουμινίου μπροστά από τις βεράντες συντήρησης
    const lv = (a, b) => B.louvres('louvre', a, b, 6.0, 9.46, { pitch: .33, depth: .14, post: 1.78 });
    lv([17.2, -2.0], [-1.0, -2.0]); lv(W(25.76, -2.0), W(0.3, -2.0)); lv(W(64.3, -2.0), W(36.85, -2.0)); lv(W(1.04, 13.5), W(14.0, 13.5)); lv(W(42.8, 13.5), W(64.3, 13.5)); lv([-1.0, 21.0], [24.68, 21.0]);
    // δάπεδα βεραντών συντήρησης (σχάρες)
    // χρυσό πλαίσιο της μεγάλης βεράντας: u 14.0-42.8, v 13.5-14.5, +7.60 έως +12.30
    const G = 'acpGold';
    wb(G, 14.0, 42.8, 13.5, 14.5, 9.45, 10.3); wb(G, 14.0, 42.8, 13.5, 14.5, 5.6, 6.0); wb(G, 14.0, 42.8, 14.25, 14.5, 6.0, 6.62);
    wb(G, 14.0, 14.3, 13.5, 14.5, 6.0, 9.45); wb(G, 42.5, 42.8, 13.5, 14.5, 6.0, 9.45); wb(G, 14.3, 20.0, 14.2, 14.5, 6.62, 9.45);
    B.vq('rail', ...W(20.0, 14.37), ...W(42.5, 14.37), 6.62, 7.15); B.bar('steelG', [W(20.0, 14.37)[0], 7.15, W(20.0, 14.37)[1]], [W(42.5, 14.37)[0], 7.15, W(42.5, 14.37)[1]], .05);
    { const a = W(14.75, 14.5), b = W(19.55, 14.5), l = len(a, b), nx = -(b[1] - a[1]) / l * .02, nz = (b[0] - a[0]) / l * .02;
      B.quad('logo', [a[0] + nx, 7.15, a[1] + nz], [b[0] + nx, 7.15, b[1] + nz], [b[0] + nx, 8.8, b[1] + nz], [a[0] + nx, 8.8, a[1] + nz]); }
    // γυάλινο στηθαίο βόρειας βεράντας, ταράτσα άκρου πτέρυγας
    B.vq('rail', 17.17, -1.72, -1.03, -1.72, 6.0, 7.1);
    wb('grate', 64.1, 71.5, -2.0, 5.9, 5.98, 6.02, 48); for (const [p, q] of [[W(71.5, -1.9), W(71.5, 5.9)], [W(71.5, 5.9), W(64.2, 5.9)]]) { B.vq('rail', p[0], p[1], q[0], q[1], 6.0, 7.1); B.bar('steelG', [p[0], 7.1, p[1]], [q[0], 7.1, q[1]], .05); }
    // λογότυπο στον μπλε τοίχο του άκρου
    { const a = W(70.9, 6.8), b = W(67.2, 12.1), l = len(a, b), nx = -(b[1] - a[1]) / l * .03, nz = (b[0] - a[0]) / l * .03;
      B.panels(BL, W(66.22, 13.5), W(77.07, -2.0), 6.0, 9.46, { w: 2.37 }); B.vq('white', ...W(77.07 - .5, -2 + .2), ...W(66.22 + .3, 13.3), 6.0, 9.46);
      lim('roof'); B.quad('logo', [a[0] + nx, 7.0, a[1] + nz], [b[0] + nx, 7.0, b[1] + nz], [b[0] + nx, 9.2, b[1] + nz], [a[0] + nx, 9.2, a[1] + nz]); lim('main'); }
  }
  // σκάλα διαφυγής στο άκρο της πτέρυγας
  lim('wing'); stairs('steelG', W(71.0, 2.6), W(67.6, 7.45), 1.2, 3.0, 6.0, 17); stairs('steelG', W(66.6, 6.4), W(70.0, 1.55), 1.2, -0.15, 3.0, 17); { const c = W(66.9, 7.6); B.box('steelG', c[0], 2.97, c[1], 2.6, .06, 1.4, WR + .6); }

  // --- κλιμακοστάσιο 2 (πύργος) με λογότυπο ---
  lim('tower');
  { const O = wrect(25.76, -5.03, 36.85, -1.93), I = wrect(26.02, -4.77, 36.59, -2.19);
    B.prism(O, -0.15, 14.65, (i, a, b, ri) => ri ? 'white' : 'ceramic', 'ceramic', { holes: [I] }); B.poly('roof', I, 14.3); B.poly('tile', I, 6.0); B.poly('ceil', I, 5.9, { down: true });
    for (const [y0, y1] of [[1.66, 2.36], [4.66, 5.36], [7.94, 8.66]]) win(W(35.55, -5.03), W(30.85, -5.03), y0, y1, { mw: 1.57 });
    win(W(29.58, -5.03), W(28.61, -5.03), .25, 14.4, { mw: 2, tr: [1.9, 3.9, 5.5, 7.7, 9.4, 11.4, 13] });
    for (const y0 of [0, 6.0]) { win(W(31.2, -1.93), W(32.4, -1.93), y0, y0 + 2.2, { mw: 2 }); }
    lim('roof'); { const a = W(36.3, -5.03), b = W(30.1, -5.03), l = len(a, b), nx = -(b[1] - a[1]) / l * .03, nz = (b[0] - a[0]) / l * .03, h = 6.2 * 366 / 1064;
      B.quad('logo', [a[0] + nx, 11.75, a[1] + nz], [b[0] + nx, 11.75, b[1] + nz], [b[0] + nx, 11.75 + h, b[1] + nz], [a[0] + nx, 11.75 + h, a[1] + nz]); }
  }
  // --- κλιμακοστάσιο 1 πάνω από το δώμα, μηχανολογικά δώματος ---
  lim('roof');
  B.prism(rect(10.62, 1.2, 14.13, 9.55), 10.15, 14.25, 'ceramic', 'roof'); decal('slats', [13.3, 1.2], [11.5, 1.2], 11.4, 13.8); decal('door', [14.13, 7.9], [14.13, 6.9], 10.15, 12.25);
  { const a = W(3, 5.75), b = W(61, 5.75); B.wall('slats', 'slats', a[0], a[1], b[0], b[1], 10.15, 12.0, .08, 'steelG');
    for (let i = 0; i < 9; i++) { const u = 6 + i * 6.3 + hash(i, 2) * 2, v = 7.6 + hash(i, 5) * 2.2, s = 1.4 + hash(i, 9) * 1.6; wb('steelG', u, u + s, v, v + 1.3, 10.15, 10.9 + hash(i, 3) * .7); }
    mb('steelG', 2, 4.4, 3.2, 5.2, 10.15, 11.3); mb('steelG', 5.6, 7.4, 3.4, 4.8, 10.15, 11.0); mb('steelG', 2.2, 6.2, 13.5, 15, 10.15, 11.2); }

  // --- διάδρομος σύνδεσης, φρεάτιο, σκιασμένο καθιστικό ---
  lim('link');
  { for (const [a, b] of [[[-1.64, 9.4], [-10.08, 9.4]], [[-10.08, 11.8], [-0.14, 11.8]]]) {
      B.glaze(a, b, 0, 2.55, { tr: [2.1] }); B.wall('render', 'white', a[0], a[1], b[0], b[1], 2.55, 3.3, .2); B.glaze(a, b, 3.3, 5.75, {});
    }
    B.prism(rect(-10.3, 9.28, -0.1, 11.92), 5.75, 6.3, 'acpGold', 'roof', { bottom: 'ceil' });
    for (const z of [9.38, 11.73]) B.wall('slats', 'slats', -8.63, z, -1.7, z, 6.3, 7.5, .06, 'steelG');
    mb('ceramic', -2.95, -1.64, 9.45, 11.95, 5.9, 11.6);
  }
  lim('all');
  { const cx = -5.4, cz = 5.9, E = (rx, rz, n = 40) => Array.from({ length: n }, (_, i) => [cx + Math.cos(i / n * 6.2832) * rx, cz + Math.sin(i / n * 6.2832) * rz]);
    B.poly('wood', E(2.8, 3.55), -0.1, { holes: [E(2.25, 3.0)] });
    for (let i = 0; i < 13; i++) { const a = Math.PI + (i + .5) / 13 * Math.PI, x = cx + Math.cos(a) * 3.15, z = cz + Math.sin(a) * 3.9; B.box('ffc', x, .08, z, .75, .46, .32, -(a + Math.PI / 2)); }
    for (const [x, z, sx, sz] of [[-8.05, 5.2, .8, .25], [-2.75, 5.2, .8, .25], [-6.45, 8.65, .25, .75], [-4.4, 8.65, .25, .75]]) mb('ffc', x - sx / 2, x + sx / 2, z - sz / 2, z + sz / 2, -0.15, 3.0);
    mb('ffc', -8.45, -2.35, 5.05, 5.35, 3.0, 3.3); for (const x of [-6.45, -4.4]) mb('ffc', x - .12, x + .12, 5.35, 9.05, 3.0, 3.3);
    for (let i = 0; i < 9; i++) mb('wood', -8.3, -2.5, 5.7 + i * .4, 5.78 + i * .4, 3.3, 3.42);
  }

  // --- κτίριο εργαστηρίων: κέλυφος από πάνελ πετροβάμβακα, μονόριχτη στέγη, φωτοβολταϊκά ---
  lim('lab');
  { const x0 = -35.17, x1 = -10.18, z0 = 1.30, z1 = 17.70, SW = 'sandwich', cutY = B.ymax !== undefined && B.ymax < 7 ? B.ymax : null;
    const tE = s => labU(z1 - s), tW = s => labU(z0 + s);
    B.facade(SW, [x1, z0], [x0, z0], -0.15, labU(z0)); B.facade(SW, [x0, z1], [x1, z1], -0.15, labU(z1)); B.facade(SW, [x0, z0], [x0, z1], -0.15, tW); B.facade(SW, [x1, z1], [x1, z0], -0.15, tE);
    if (cutY) B.poly('cut', rect(x0, z0, x1, z1), cutY, { holes: [rect(x0 + .1, z0 + .1, x1 - .1, z1 - .1)] });
    const bays = [[-34.7, -29.2], [-28.5, -23.0], [-22.3, -16.85], [-16.15, -10.6]];
    for (let i = 0; i < 4; i++) { const [a, b] = bays[i]; win([b, z0], [a, z0], 6.51, 7.41, { tr: [6.96], mw: 1.1 }); if (i < 2) win([b, z0], [a, z0], 2.3, 2.9, { mw: 1.1 }); win([a, z1], [b, z1], 5.45, 6.1, { mw: 1.1 }); }
    win([-12.47, z0], [-13.35, z0], 0, 2.1, { mw: 2 }); win([-33.8, z0], [-34.7, z0], 0, 2.1, { mw: 2 });
    win([-33.6, z1], [-31.3, z1], 1.4, 2.0); win([-20.4, z1], [-18.1, z1], 1.4, 2.0); win([-34.6, z1], [-33.7, z1], 0, 2.05, { mw: 2 }); win([-17.95, z1], [-17.05, z1], 0, 2.05, { mw: 2 });
    B.glaze([-15.9, z1], [-11.6, z1], 0, 2.05, { glass: 'slats', off: .03, depth: .06, fw: .05, mw: 1.08 });
    B.glaze([x0, 2.9], [x0, 9.3], 0, 6.1, { glass: 'rollup', off: .03, depth: .1, fw: .12, mw: 6.4 });
    win([x0, 11.6], [x0, 17.4], 1.63, 2.29, { mw: 1.16 }); win([x0, 11.6], [x0, 17.4], 5.77, 6.5, { mw: 1.16 }); win([x1, 17.4], [x1, 12.1], 5.77, 6.5, { mw: 1.06 });
    // κολόνες στοών (άξονες Χ5 και Χ1)
    for (const x of LABX) for (const z of [0, 19]) B.cyl('steelW', x, z, .2, -0.15, labU(z), 16);
    // στέγη
    if (!cutY) {
      const rx0 = -36.62, rx1 = -8.82, rz0 = -1.8, rz1 = 20.8, d = .65, yt = labTop;
      B.quad('trapez', [rx0, yt(rz0), rz0], [rx0, yt(rz1), rz1], [rx1, yt(rz1), rz1], [rx1, yt(rz0), rz0], [[rx0, rz0], [rx0, rz1], [rx1, rz1], [rx1, rz0]]);
      B.quad('trapez', [rx0, yt(rz0) - d, rz0], [rx1, yt(rz0) - d, rz0], [rx1, yt(rz1) - d, rz1], [rx0, yt(rz1) - d, rz1], [[rx0, rz0], [rx1, rz0], [rx1, rz1], [rx0, rz1]]);
      B.panels('acpBlue', [rx1, rz0], [rx0, rz0], yt(rz0) - d, yt(rz0), { w: 2.32 }); B.panels('acpBlue', [rx0, rz1], [rx1, rz1], yt(rz1) - d, yt(rz1), { w: 2.32 });
      const n = 10; for (let i = 0; i < n; i++) { const za = rz0 + (rz1 - rz0) * i / n + .008, zb = rz0 + (rz1 - rz0) * (i + 1) / n - .008;
        B.quad('acpBlue', [rx0, yt(za) - d, za], [rx0, yt(zb) - d, zb], [rx0, yt(zb), zb], [rx0, yt(za), za]); B.quad('acpBlue', [rx1, yt(zb) - d, zb], [rx1, yt(za) - d, za], [rx1, yt(za), za], [rx1, yt(zb), zb]); }
      // φωτοβολταϊκά: 176 πλαίσια 2,28 x 1,13 μ. σε έξι ομάδες
      for (const [xa, nx] of [[-35.82, 6], [-21.13, 5]]) for (const [za, nz] of [[-0.58, 5], [5.88, 6], [13.56, 5]]) for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) {
        const px0 = xa + i * 2.287 + .02, px1 = px0 + 2.25, pz0 = za + j * 1.132 + .02, pz1 = pz0 + 1.1, e = .09;
        B.quad('pv', [px0, yt(pz0) + e, pz0], [px0, yt(pz1) + e, pz1], [px1, yt(pz1) + e, pz1], [px1, yt(pz0) + e, pz0], [[0, 0], [1, 0], [1, 1], [0, 1]]);
      }
    }
    // εξωτερική σκάλα προς το μεσοπάτωμα (νότια)
    stairs('steelG', [-28.9, 18.6], [-23.5, 18.6], 1.15, -0.15, 3.15, 18); mb('steelG', -23.5, -22.2, 17.9, 19.2, 3.07, 3.15);
    for (const [p, q] of [[[-23.5, 19.2], [-22.2, 19.2]], [[-22.2, 19.2], [-22.2, 17.9]]]) B.bar('steelG', [p[0], 4.2, p[1]], [q[0], 4.2, q[1]], .05);
  }
  if (o.furn !== false) furnish(B, lim, zone);
  B.ymax = undefined;
  const g = B.group(M, 'bldg-' + mode);
  return g;
}
