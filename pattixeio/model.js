// model.js — πρώην Παττίχειο Κέντρο Ενασχόλησης Ενηλίκων μετά την ανακαίνιση: κάτοψη από το σχέδιο Α01, ύψη από την τομή Α-Α΄ (Α06), όψεις από τις φωτογραφίες του Τόμου Γ
// Μονάδες: μέτρα. Αρχή στη ΒΔ γωνία της δυτικής πτέρυγας, x δεξιά και z κάτω στο φύλλο, y = 0 στο τελικό δάπεδο.
import * as THREE from 'three';
import { WALLS, OPEN, DOORS } from './data.js';
import { Builder, TX, makeTextures, inPoly, area } from './core.js';
import { ROOMS, USES, LEVEL } from './rooms.js';
import { furnish } from './furn.js';
export { ROOMS, USES, LEVEL, inPoly };
export const CL = 2.72, PL = 3.22, CH = 3.6, EV = 4.0, RX = 21, RY = 6.15;      // οροφή χαμηλών χώρων, στηθαίο, οροφή και γείσο μεγάλης αίθουσας, κορφιάς
export const FOOT = [[.02, .02], [12.77, .02], [12.77, 2.82], [19.57, 2.82], [19.57, .02], [26.72, .02], [26.72, 29.47], [11.07, 29.47], [11.07, 13.62], [.02, 13.62]];
export const LOW = [[.02, .02], [12.77, .02], [12.77, 2.82], [19.57, 2.82], [19.57, .02], [26.72, .02], [26.72, 6.97], [15.27, 6.97], [15.27, 29.47], [11.07, 29.47], [11.07, 13.62], [.02, 13.62]];
export const OUT = [FOOT];
const rect = (x0, z0, x1, z1) => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]], HALL = rect(15.27, 6.97, 26.72, 29.47), roofY = x => RY - Math.abs(x - RX) * (RY - EV) / 5.72;
export function solid(x, y, z) { if (y < 0) return false; if (inPoly(x, z, HALL)) return y < roofY(x); if (inPoly(x, z, LOW)) return y < PL; return x > 19 && x < 22.95 && z > 29.4 && z < 31.3 && y < 2.95; }
const len = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]), WCR = ['W0', 'W1', 'W2'].map(i => ROOMS.f0.find(r => r.id === i).poly);
export const GLOW = [];
const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }, rnd = s => () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296;
const tx = (c, w, h) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1 / w, 1 / h); t.anisotropy = 12; return t; };
function texTerr() { const c = mk(512, 512), x = c.getContext('2d'), R = rnd(9); x.fillStyle = '#cfc4b0'; x.fillRect(0, 0, 512, 512); for (let i = 0; i < 5200; i++) { x.fillStyle = ['#e6dfd0', '#a99a82', '#f2eee4', '#8b7f6c', '#c2b296', '#d9cdb8'][(R() * 6) | 0]; x.globalAlpha = .75; x.beginPath(); x.ellipse(R() * 512, R() * 512, 1 + R() * 3.6, 1 + R() * 2.4, R() * 3, 0, 6.3); x.fill(); } x.globalAlpha = .5; x.strokeStyle = '#a89b86'; x.lineWidth = 2; x.strokeRect(0, 0, 512, 512); return tx(c, 1.2, 1.2); }
function texSprits() { const c = mk(512, 512), x = c.getContext('2d'), R = rnd(3); x.fillStyle = '#e9e3d5'; x.fillRect(0, 0, 512, 512); for (let i = 0; i < 14000; i++) { const d = R() > .5; x.fillStyle = d ? 'rgba(120,108,88,.20)' : 'rgba(255,253,246,.42)'; x.beginPath(); x.arc(R() * 512, R() * 512, .8 + R() * 2.2, 0, 6.3); x.fill(); } return tx(c, 2.2, 2.2); }
function texRoof() { const c = mk(256, 8), x = c.getContext('2d'), g = x.createLinearGradient(0, 0, 256, 0); [[0, '#c9cdce'], [.06, '#f1f3f2'], [.13, '#9fa5a7'], [.17, '#d9dcdc'], [1, '#d3d7d7']].forEach(s => g.addColorStop(...s)); x.fillStyle = g; x.fillRect(0, 0, 256, 8); return tx(c, .333, 1); }
function texWoodV() { const c = mk(128, 512), x = c.getContext('2d'), R = rnd(5); x.fillStyle = '#9a6b42'; x.fillRect(0, 0, 128, 512); for (let i = 0; i < 260; i++) { x.strokeStyle = `rgba(${R() > .5 ? '70,40,18' : '196,150,104'},${.06 + R() * .16})`; x.lineWidth = .6 + R() * 1.8; const u = R() * 128; x.beginPath(); x.moveTo(u, 0); x.bezierCurveTo(u + 4, 170, u - 4, 340, u, 512); x.stroke(); } return tx(c, .5, 2); }
function texPave() { const c = mk(256, 256), x = c.getContext('2d'), R = rnd(8); x.fillStyle = '#bdb9af'; x.fillRect(0, 0, 256, 256); for (let i = 0; i < 900; i++) { x.fillStyle = `rgba(${R() > .5 ? '90,86,78' : '235,232,222'},.16)`; x.fillRect(R() * 256, R() * 256, 2, 2); } x.strokeStyle = 'rgba(92,88,80,.8)'; x.lineWidth = 5; x.strokeRect(0, 0, 256, 256); return tx(c, .48, .48); }
export function makeMaterials(q = 1) {
  makeTextures(q); const S = o => new THREE.MeshStandardMaterial(o), M = {}, C = (k, color, o = {}) => { M[k] = S({ color, roughness: .9, ...o }); }, grain = s => ({ normalMap: TX.grainN, normalScale: new THREE.Vector2(s, s) }), DS = THREE.DoubleSide;
  M.render = S({ map: texSprits(), roughness: 1, side: DS }); C('white', 0xf3f1ea, { side: DS }); C('wallI', 0xf1f0eb); C('cut', 0x3a3f45); C('parIn', 0xdedbd2); C('coping', 0xe6e2d8); C('fascia', 0xf7f6f2, { side: DS }); C('marble', 0xe4e0d6, { roughness: .5 }); C('accent', 0x2f7d83);
  M.roofM = S({ map: texRoof(), roughness: .5, metalness: .25, side: DS }); M.roof = S({ map: TX.gravel, roughness: 1 }); M.louvW = S({ map: texWoodV(), roughness: .6 }); M.paveT = S({ map: texPave(), roughness: .9 }); M.terrazzo = S({ map: texTerr(), roughness: .3 }); C('vinyl', 0xb9b4a8, { roughness: .6 }); M.tileS = S({ map: TX.tileSmall, roughness: .5 }); M.ffc = S({ color: 0xb9b8b1, roughness: .88 });
  M.glass = S({ color: 0x86a6b2, metalness: .88, roughness: .05, transparent: true, opacity: .42, envMapIntensity: 1.2, side: DS, depthWrite: false }); M.glassIn = S({ color: 0xbfd6dc, metalness: .2, roughness: .08, transparent: true, opacity: .32, side: DS, depthWrite: false });
  C('frame', 0xf0f0ec, { metalness: .2, roughness: .45 }); C('frameI', 0xe9e9e5, { roughness: .5 }); C('louvre', 0xa3a29b, { metalness: .65, roughness: .42, side: DS }); C('rail', 0x6f8fa3, { metalness: .5, roughness: .4 }); C('steelG', 0x8d9296, { metalness: .7, roughness: .5 }); C('steelW', 0xeeeeea, { metalness: .25, roughness: .5 }); C('pergW', 0xf2f2ee, { metalness: .2, roughness: .5 }); C('slat', 0xe4e5e1, { metalness: .3, roughness: .45, side: DS });
  M.ceil = S({ map: TX.ceil, roughness: .95, emissiveMap: TX.ceilE, emissive: 0xfff2d8, emissiveIntensity: 0 }); C('doorIn', 0xcbb48f, { roughness: .6 }); C('doorA', 0x2f7d83, { roughness: .5 }); C('stall', 0xe8e7e2, { roughness: .5 }); M.frost = S({ color: 0xe8f0f0, transparent: true, opacity: .75, roughness: .7, side: DS });
  C('furn', 0xe9e7e1, { roughness: .7 }); M.furnW = S({ map: TX.wood, roughness: .7 }); C('furnD', 0x4b5158, { roughness: .7 }); C('seatT', 0x35747c); C('seatY', 0xd0a23c); C('seatL', 0xc3b59a); C('seatG', 0x6d747b); C('feltB', 0x7f97a6); C('feltT', 0x4d7f86); C('feltG', 0x9aa19f); C('podW', 0xeceae4, { roughness: .6 }); C('limeY', 0xd8cf62, { roughness: .55 }); C('limeG', 0xa5b02c, { roughness: .55 }); C('tealA', 0x8cc4c0, { roughness: .45 }); C('tealB', 0x5ba3a4, { roughness: .45 }); C('tealC', 0x33808a, { roughness: .45 }); C('tealD', 0x1c4a52, { roughness: .6 }); C('tealL', 0x2b6770, { roughness: .6 }); C('rug', 0xb9b2a2, { roughness: 1 });
  C('steelS', 0xc8ccd0, { metalness: .8, roughness: .3 }); C('topL', 0xdad6cc, { roughness: .35 }); C('screen', 0x15181c, { roughness: .3, metalness: .4 }); C('porc', 0xfbfbf8, { roughness: .25 }); C('mirror', 0xaebbc0, { metalness: 1, roughness: .05 }); C('pot', 0xe4e0d8); C('red', 0xb8402f, { roughness: .55 });
  // περιβάλλον
  C('leafCoreD', 0x3c5a2c); M.paving = S({ map: TX.concrete, color: 0xd8d4ca, roughness: .95 }); M.asphalt = S({ map: TX.asphalt, color: 0xd0d0d0, roughness: .95 }); M.conc = S({ map: TX.concrete, color: 0xb5b2aa, roughness: .95 }); M.grass = S({ map: TX.grass, roughness: 1 }); M.earth = S({ map: TX.earth, roughness: 1 }); C('stone', 0xb3a58c, grain(.9)); C('kerb', 0xbdbbb4); C('line', 0xf3f1ea); C('bollard', 0x5d666c, { metalness: .4, roughness: .5 });
  const LF = (map, color) => S({ map, color, alphaTest: .42, alphaToCoverage: true, roughness: .86 }); M.leafA = LF(TX.leaves, 0xffffff); M.leafB = LF(TX.leaves, 0xc6d2b6); M.leafD = LF(TX.leaves, 0xa7bd90); M.leafF = LF(TX.flowers, 0xffffff); M.leafCore = S({ map: TX.leafDense, color: 0xd8e0c8, roughness: 1 }); C('trunk', 0x7a6248, { roughness: 1 });
  C('car1', 0xd9dadb, { metalness: .6, roughness: .3 }); C('car2', 0x2f3b4c, { metalness: .6, roughness: .3 }); C('car3', 0xa63b32, { metalness: .4, roughness: .3 }); C('car4', 0xf4f4f1, { metalness: .15, roughness: .28 }); C('carG', 0x1b2026, { metalness: .8, roughness: .1 }); C('acpBack', 0x20262c); C('tyre', 0x17191b, { roughness: .95 }); C('bldg', 0xdcd6c8); C('bldg2', 0xcfc8ba); C('bldgW', 0x7b868c, { metalness: .5, roughness: .3 }); C('far', 0xc2b9a4, { roughness: 1 });
  M.lampG = S({ color: 0xfff6e0, emissive: 0xffe2a8, emissiveIntensity: 0, roughness: .4 });
  M.hl = new THREE.MeshBasicMaterial({ color: 0xff9d1c, transparent: true, opacity: .5, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 });
  GLOW.length = 0; for (const [k, e] of [['wallI', .4], ['terrazzo', .36], ['vinyl', .34], ['tileS', .34], ['furn', .3], ['furnW', .32], ['seatT', .34], ['seatY', .3], ['seatG', .3], ['seatL', .3], ['feltB', .3], ['feltT', .3], ['feltG', .3], ['podW', .34], ['limeY', .3], ['doorIn', .34], ['tealA', .3], ['tealB', .3], ['tealC', .3], ['rug', .3]]) { const m = M[k]; if (m.map) { m.emissiveMap = m.map; m.emissive.set(0xffe4bd); } else m.emissive.copy(m.color).multiply(new THREE.Color(0xffe4bd)); m.emissiveIntensity = 0; GLOW.push([m, e]); }
  for (const k in M) M[k].name = k; for (const k of ['glass', 'glassIn', 'hl', 'frost']) M[k].userData.noCast = true;
  return M;
}
const inner = (P, d) => { const s = area(P) > 0 ? 1 : -1, n = P.length; return P.map((b, i) => { const a = P[(i + n - 1) % n], c = P[(i + 1) % n], f = (u, v) => { const l = len(u, v); return [-(v[1] - u[1]) / l * s, (v[0] - u[0]) / l * s]; }, p = f(a, b), q = f(b, c); return [b[0] + (p[0] + q[0]) * d, b[1] + (p[1] + q[1]) * d]; }); };
export const MODES = ['f0'];
export function build(M, mode = 'ext', o = {}) {
  const B = new Builder(), ext = mode === 'ext'; B.ymax = ext ? undefined : 2.05;
  const bx = (m, x0, x1, y0, y1, z0, z1, faces = 63) => B.box(m, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2, x1 - x0, y1 - y0, z1 - z0, 0, faces);
  // --- βάση, δάπεδα, οροφές ---
  B.prism(FOOT, -.6, -.01, 'render', 'ffc'); for (const r of ROOMS.f0) B.poly(r.fin, r.poly, .006); B.poly('terrazzo', inner(FOOT, .05), .002);
  if (ext) { B.poly('ceil', inner(LOW, .1), CL, { down: true }); B.poly('ceil', inner(HALL, .1), CH, { down: true }); }
  // --- τοίχοι ---
  WALLS.forEach((Z, zi) => { for (const poly of Z) { const top = zi ? CH : CL;
    const side = (i, a, b, ri) => { const l = len(a, b); if (l < 1e-4) return null; const s = area(ri ? poly[ri] : poly[0]) > 0 ? 1 : -1, k = s * (ri ? -1 : 1), nx = (b[1] - a[1]) / l * k, nz = -(b[0] - a[0]) / l * k, mx = (a[0] + b[0]) / 2 + nx * .12, mz = (a[1] + b[1]) / 2 + nz * .12; if (Math.abs(mx - nx * .12 - 15.27) < .005 && zi !== undefined && inPoly(mx, mz, FOOT) && WALLS[1 - zi].some(q => inPoly(mx, mz, q[0]))) return null; if (!inPoly(mx, mz, FOOT)) return 'render'; return WCR.some(P => inPoly(mx, mz, P)) ? 'tileS' : 'wallI'; };
    B.prism(poly[0], 0, top, side, 'white', { holes: poly.slice(1) }); } });
  // --- ανοίγματα όψεων ---
  for (const [ax, c, s, a, b, h0, h1, kind, mw] of OPEN) {
    const X = ax === 'x', P = (t, o) => X ? [t, c + o * s] : [c + o * s, t], flip = X ? s < 0 : s > 0, A = flip ? b : a, Z = flip ? a : b, top = (X ? c > 29 && a > 15.5 : c > 26 && a > 7) ? CH : CL, T = kind === 'curt' || kind === 'door' ? .12 : .2;
    const face = (m, o, u0, u1) => { const p = P(A, o), q = P(Z, o); B.vq(m, p[0], p[1], q[0], q[1], u0, u1); }, back = (m, o, u0, u1) => { const p = P(A, o), q = P(Z, o); B.vq(m, q[0], q[1], p[0], p[1], u0, u1); };
    const lid = (m, u, up) => { const p = P(A, 0), q = P(Z, 0), r = P(Z, -T), t = P(A, -T); up ? B.quad(m, [p[0], u, p[1]], [q[0], u, q[1]], [r[0], u, r[1]], [t[0], u, t[1]]) : B.quad(m, [t[0], u, t[1]], [r[0], u, r[1]], [q[0], u, q[1]], [p[0], u, p[1]]); };
    if (h0 > 0) { face('render', 0, 0, h0); back('wallI', -T, 0, h0); lid('marble', h0, true); if (!ext && h0 < 2.05) ; } face('render', 0, h1, top); back('wallI', -T, h1, top); lid('white', h1, false);
    const p = P(A, -.07), q = P(Z, -.07);
    if (kind === 'louv') { B.louvres('louvre', p, q, 0, h1, { pitch: .1, depth: .05, post: .7 }); back('louvre', -.1, 0, h1); continue; }
    if (kind === 'solid') { B.wall('steelW', 'steelW', p[0], p[1], q[0], q[1], .01, h1, .05, 'steelW'); continue; }
    B.glaze(p, q, h0 + .02, h1, { mw, tr: kind === 'curt' ? [.95] : kind === 'door' ? [.95, ...(h1 > 2.35 ? [2.1] : [])] : [], fw: .06, depth: .08 });
  }
  // --- εσωτερικές πόρτες ---
  for (const [ax, c, a, b, hg, s, kind, t] of DOORS) {
    const X = ax === 'x', H = kind === 'stall' ? 1.95 : 2.2, top = c > 15.3 && (X ? c > 7 : c > 16) ? CH : CL, W = (m, u0, u1, v0, v1, y0, y1) => X ? bx(m, u0, u1, y0, y1, c + v0, c + v1) : bx(m, c + v0, c + v1, y0, y1, u0, u1);
    if (kind !== 'stall') W('wallI', a, b, -t / 2, t / 2, H, X && c > 14 ? CH : top); const fm = kind === 'A' || kind === 'B' ? 'doorA' : kind === 'stall' ? 'stall' : 'doorIn';
    if (o.bare) continue;
    if (kind !== 'stall') { const e = t / 2 + .01; W('frameI', a, a + .05, -e, e, 0, H); W('frameI', b - .05, b, -e, e, 0, H); W('frameI', a, b, -e, e, H - .05, H); }
    const leaf = (h, far) => { const w = Math.abs(far - h) - .05, an = kind === 'stall' ? .5 : 1.35, d = Math.sign(far - h), u = h + d * .05, e0 = [u, c], e1 = [u + d * w * Math.cos(an), c + s * w * Math.sin(an)], g = p => X ? p : [p[1], p[0]], p0 = g(e0), p1 = g(e1); B.wall(fm, fm, p0[0], p0[1], p1[0], p1[1], .02, H - .06, .045, fm); };
    if (kind === 'B') { const m = (a + b) / 2; leaf(a, m); leaf(b, m); } else leaf(hg, hg === a ? b : a);
  }
  // εσωτερικά παράθυρα: γραφείο 7 προς εστίαση, γραφείο 8 προς τους χώρους εργασίας
  for (const [p, q, h0, h1, top, th] of [[[14.07, 13.32], [12.27, 13.32], 1.04, 2.5, CL, .2], [[15.37, 28.77], [15.37, 27.17], .95, 2.4, CH, .2]]) { B.wall('wallI', 'wallI', p[0], p[1], q[0], q[1], 0, h0, th, 'marble'); B.wall('wallI', 'wallI', p[0], p[1], q[0], q[1], h1, top, th); B.glaze(p, q, h0, h1, { glass: 'glassIn', frame: 'frameI', mw: .9, fw: .05, depth: .1 }); }
  // ανώφλια ανάμεσα στους χαμηλούς χώρους και τη μεγάλη αίθουσα
  bx('wallI', 15.27, 15.47, CL, CH, 10.97, 13.22, 47); bx('wallI', 15.27, 15.37, CL, CH, 7.27, 10.67, 47);
  if (!o.bare) furnish(B);
  // --- προθάλαμος κύριας εισόδου, σκαλοπάτια, ράμπα ---
  bx('terrazzo', 19.02, 22.92, -.5, -.01, 29.47, 31.27); { const o = { fw: .06, depth: .09 }, h = 2.5; B.glaze([19.07, 31.22], [20.42, 31.22], 0, h, { ...o, mw: .7, tr: [.95, 2.1] }); B.glaze([20.42, 31.22], [21.92, 31.22], 0, h, { ...o, mw: .75, tr: [.95, 2.1] }); B.glaze([21.92, 31.22], [22.87, 31.22], 0, h, { ...o, mw: .95, tr: [.95, 2.1] }); B.glaze([22.87, 31.22], [22.87, 29.47], 0, h, { ...o, mw: .88, tr: [.95, 2.1] }); B.glaze([19.07, 29.47], [19.07, 31.22], 0, h, { ...o, mw: .85, tr: [.95, 2.1] }); }
  for (let i = 0; i < 3; i++) bx('terrazzo', 18.7 - i * .12, 23.3 + i * .12, -.6, -.1 - i * .1, 31.27, 31.62 + i * .33, 31);
  const RL = [[13.0, -.36], [18.6, -.02]], rmp = (x0, x1, y0, y1) => { B.quad('conc', [x0, y0, 31.12], [x1, y1, 31.12], [x1, y1, 29.47], [x0, y0, 29.47], [[x0, 0], [x1, 0], [x1, 1.65], [x0, 1.65]]); B.quad('render', [x0, -.6, 31.12], [x1, -.6, 31.12], [x1, y1, 31.12], [x0, y0, 31.12], [[x0, 0], [x1, 0], [x1, y1 + .6], [x0, y0 + .6]]); }; rmp(13, 18.0, -.36, -.02); rmp(18.0, 19.02, -.02, -.02); void RL;
  { const ry = x => x > 18 ? -.02 : -.36 + (x - 13) / 5 * .34, xs = [13.05, 14.7, 16.35, 18, 19]; for (const h of [.5, .92]) for (let i = 0; i + 1 < xs.length; i++) B.bar('rail', [xs[i], ry(xs[i]) + h, 31.06], [xs[i + 1], ry(xs[i + 1]) + h, 31.06], .042); for (const x of xs) B.bar('rail', [x, ry(x), 31.06], [x, ry(x) + .92, 31.06], .042); }
  // --- πρόβολοι δυτικής πτέρυγας, περσίδες με όψη ξύλου ---
  const slab = (x0, x1, z0, z1) => { bx('fascia', x0, x1, 2.5, 2.8, z0, z1); bx('conc', x0, x1, -.5, -.01, z0, z1); }; slab(-.95, .02, .42, 4.19); slab(-.95, .02, 4.5, 8.72); slab(-.95, .02, 9.0, 13.2); slab(.45, 2.97, -.95, .02); slab(5.7, 10.67, -.95, .02);
  for (let i = 0; i < 43; i++) { const z = .55 + i * .2995; B.box('louvW', -.17, 1.25, z, .2, 2.4, .05, Math.PI / 4); } for (const y of [.03, 2.47]) bx('frame', -.22, -.12, y - .025, y + .025, .42, 13.2);
  for (let i = 0; i < 13; i++) { const x = .45 + i * .4; B.box('louvW', x, 1.25, 13.79, .2, 2.4, .05, -Math.PI / 4); } for (const y of [.03, 2.47]) bx('frame', .3, 5.37, y - .025, y + .025, 13.74, 13.84); bx('fascia', .3, 5.37, 2.5, 2.58, 13.62, 13.9);
  // --- πέργκολα δυτικής εισόδου ---
  for (const x of [5.45, 11.0]) for (const z of [13.72, 15.82]) bx('pergW', x - .05, x + .05, -.06, 2.62, z - .05, z + .05, 15);
  if (ext) { for (const z of [13.72, 15.82]) bx('pergW', 5.4, 11.05, 2.62, 2.78, z - .05, z + .05); for (const x of [5.45, 11.0]) bx('pergW', x - .05, x + .05, 2.62, 2.78, 13.72, 15.82); for (let x = 5.6; x < 10.95; x += .2) B.quad('slat', [x - .07, 2.64, 15.78], [x + .07, 2.74, 15.78], [x + .07, 2.74, 13.76], [x - .07, 2.64, 13.76]); }
  if (!ext) return B.group(M, mode);
  // --- επίπεδα δώματα με στηθαίο ---
  B.prism(LOW, CL, PL, 'render', 'coping', { holes: [inner(LOW, .2)] }); B.poly('roof', inner(LOW, .15), 2.97);
  for (const [x, z] of [[13.2, 20], [13.2, 23.6], [24.6, 4.4], [21, 4.2], [8.3, 6.6]]) { bx('steelW', x - .47, x + .47, 3.05, 3.85, z - .18, z + .18); B.disc('louvre', x, 3.86, z, .01); B.vq('acpBack', x - .34, z + .185, x + .2, z + .185, 3.15, 3.75); bx('steelG', x - .4, x + .4, 2.97, 3.05, z - .12, z + .12); }
  // --- μεγάλη αίθουσα: ανώτερο τμήμα τοίχων, αετώματα, δίρριχτη στέγη από πάνελ πολυουρεθάνης ---
  const g = (a, b, y0, f) => B.facade('render', a, b, y0, f); B.vq('render', 26.72, 29.47, 26.72, 6.97, CH, EV); B.vq('render', 15.262, 6.97, 15.262, 29.47, 2.97, EV);
  for (const [x0, x1] of [[15.27, 21], [21, 26.72]]) { g([x0, 29.47], [x1, 29.47], CH, s => roofY(x0 + s)); g([x1, 6.97], [x0, 6.97], 2.97, s => roofY(x1 - s)); }
  const zA = 6.55, zB = 29.9, ex = 6.2, th = .09; for (const s of [-1, 1]) { const x = RX + s * ex, y = roofY(x) + .06, r = RY + .06, L = Math.hypot(ex, r - y), q = (m, P, uv) => B.quad(m, ...(s > 0 ? P : [P[1], P[0], P[3], P[2]]), s > 0 ? uv : [uv[1], uv[0], uv[3], uv[2]]);
    q('roofM', [[x, y + th, zB], [x, y + th, zA], [RX, r + th, zA], [RX, r + th, zB]], [[zB, 0], [zA, 0], [zA, L], [zB, L]]); q('fascia', [[x, y, zA], [x, y, zB], [RX, r, zB], [RX, r, zA]], [[0, 0], [1, 0], [1, 1], [0, 1]]);
    for (const z of [zA, zB]) B.quad('fascia', [x, y - .2, z], [RX, r - .2, z], [RX, r + th, z], [x, y + th, z]); bx('fascia', Math.min(x, x + s * .14), Math.max(x, x + s * .14), y - .08, y + .08, zA, zB); bx('fascia', Math.min(x, RX + s * 5.72), Math.max(x, RX + s * 5.72), y - .2, y - .17, zA, zB); }
  B.bar('roofM', [RX, RY + .17, zA], [RX, RY + .17, zB], .12);
  for (const z of [7.3, 14.5, 21.9, 29.1]) { B.bar('fascia', [27.2, EV - .22, z], [26.8, 3.55, z], .08); B.bar('fascia', [26.8, 3.55, z], [26.8, -.3, z], .08); }
  // αεραγωγός αετώματος, επιγραφή
  for (const [z, s] of [[29.49, 1], [6.95, -1]]) { bx('frame', 20.55, 21.45, 5.0, 5.55, z - .03, z + .03); const a = s > 0 ? 20.6 : 21.4, b = s > 0 ? 21.4 : 20.6; B.louvres('louvre', [a, z + s * .04], [b, z + s * .04], 5.05, 5.5, { pitch: .08, depth: .03, post: 9 }); }
  bx('fascia', 18.95, 22.99, 2.5, 2.95, 29.47, 31.34); bx('lampG', 20.9, 21.1, 2.47, 2.5, 30.2, 30.4);
  return B.group(M, mode);
}
