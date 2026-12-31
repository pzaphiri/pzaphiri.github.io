// site.js — περιβάλλων χώρος: έδαφος με την υφή του σχεδίου, λίμνη, καΐκι, δέντρα, φοίνικες
import * as THREE from 'three';
import { Builder, W, TX } from './core.js';
export const SITE = { x0: -102.408, x1: 107.859, z0: -30.534, z1: 118.029 };
// λίμνη: κυκλικό τμήμα (κέντρο 13.75, 19.84, ακτίνα 26.63) κάτω από τη χορδή z = 34, κομμένο στη γραμμή της πτέρυγας
export const POND = (() => { const c = [13.75, 19.84], r = 26.63, P = [[-8.8, 34], [32.44, 34], [34.35, 36.72]]; for (let a = 42; a <= 147.6; a += 3) P.push([c[0] + r * Math.cos(a * Math.PI / 180), c[1] + r * Math.sin(a * Math.PI / 180)]); return P; })();
export const WATER_Y = -0.55;
const TREES = [[-3,49.3,2.34],[20.3,53.5,2.34],[2.5,51.7,2.32],[14.3,53.9,2.32],[-8.1,46,2.3],[26.2,52.3,2.29],[8.3,53.2,2.25],[52.2,72.4,2.24],[-12.6,42,2.21],[49.9,66.5,2.2],[31.9,50.1,2.19],[47.3,60.7,2.15],[44.4,55,2.1],[60.4,34.1,2.06],[-1.8,24.3,2.06],[-3.3,29.9,2.06],[-17.5,29.3,2.06],[-25.5,29.8,2.06],[-32.7,29.7,2.06],[-39.2,29.7,2.06],[-46.8,29.8,2.06],[-53.7,29.8,2.06],[-59.3,29.8,2.06],[-57.6,24.1,2.06],[-49.3,24.1,2.06],[-42.7,24.2,2.06],[-35.4,24.1,2.06],[-28.8,24.2,2.06],[-22.3,24.4,2.06],[-10.4,29.1,2.06],[-66.3,21.2,2.06],[-73,21.1,2.06],[-80.1,20.9,2.06],[-76.8,25.3,2.06],[-80.8,29.6,2.06],[-73.6,29.7,2.06],[-69.5,25.2,2.06],[-66.4,29.9,2.06],[-29.1,-7.4,2.06],[-22.4,-7.5,2.06],[-15.7,-7.5,2.06],[-9,-7.5,2.06],[-2.3,-7.5,2.06],[4.4,-7.6,2.06],[-5.6,14.6,2.06],[-79.5,7,2.06],[-79,1,2.06],[-14.1,24.2,2.06],[-6.5,24.3,2.06],[-80.8,35,2.06],[-74.8,35,2.06],[-68.8,35,2.06],[-62.8,35,2.06],[-56.8,35,2.06],[-50.8,35,2.06],[-44.8,35,2.06],[-38.8,35,2.06],[-32.8,35,2.06],[-26.8,35,2.06],[-20.8,35,2.06],[-16.4,37.3,2.06],[37.1,47.1,2.06],[41.2,49.5,2.06],[-54.7,-7.4,2.05],[-49.2,-7.4,2.05],[-43.7,-7.4,2.05],[-38.2,-7.4,2.05],[-71.8,-7.1,2.05],[-66.3,-7.1,2.05]];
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
function lamp(B, x, z) { LAMPS.push([x, z]); B.cyl('frame', x, z, .07, -0.15, 4.2, 8, .05); B.box('frame', x, 4.25, z, .5, .08, .5); B.box('lampG', x, 4.19, z, .4, .04, .4); B.cyl('ffc', x, z, .16, -0.15, .05, 8); }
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
function boat(B, cx, cz, y0, L, beam) {   // παραδοσιακό καΐκι: λευκή γάστρα, μπλε ζωνάρι, ξύλινο κατάστρωμα, μικρή καμπίνα και κατάρτι
  const N = 18, half = t => beam / 2 * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(t), 2.4)), .55), sheer = t => 1.25 + .55 * t * t + (t > 0 ? .25 * t * t * t : 0), keel = t => .05 + .95 * Math.pow(Math.abs(t), 3.2);
  const sec = t => { const w = half(t), g = sheer(t), k = keel(t), x = cx + t * L / 2; return [[x, y0 + k, cz], [x, y0 + k + (g - k) * .42, cz + w * .78], [x, y0 + g - .3, cz + w], [x, y0 + g, cz + w * 1.02]]; };
  for (let i = 0; i < N; i++) { const t0 = -1 + 2 * i / N, t1 = -1 + 2 * (i + 1) / N, a = sec(t0), b = sec(t1);
    for (const sgn of [1, -1]) { const mz = p => [p[0], p[1], cz + (p[2] - cz) * sgn];
      for (let j = 0; j < 3; j++) { const m = ['boatR', 'boatW', 'boatB'][j], q = [mz(a[j]), mz(b[j]), mz(b[j + 1]), mz(a[j + 1])]; if (sgn > 0) B.quad(m, q[1], q[0], q[3], q[2]); else B.quad(m, q[0], q[1], q[2], q[3]); }
      B.bar('boat', mz(a[3]), mz(b[3]), .045); }
    const d0 = y0 + sheer(t0) - .28, d1 = y0 + sheer(t1) - .28, w0 = half(t0) * .97, w1 = half(t1) * .97; B.quad('deck', [a[0][0], d0, cz + w0], [b[0][0], d1, cz + w1], [b[0][0], d1, cz - w1], [a[0][0], d0, cz - w0]);
  }
  const kx = cx - L * .2;
  B.box('boatW', kx, y0 + 1.9, cz, 2.6, 1.8, 1.9); B.box('boatB', kx, y0 + 2.84, cz, 3.0, .09, 2.3);
  B.box('glassD', kx, y0 + 2.32, cz, 2.64, .42, 1.3); B.box('glassD', kx, y0 + 2.32, cz, 1.7, .42, 1.94);
  B.cyl('boat', cx + L * .08, cz, .11, y0 + 1.0, y0 + 7.4, 8, .07); B.bar('boat', [cx + L * .08, y0 + 2.7, cz], [cx - L * .08, y0 + 3.0, cz], .1);
  B.bar('steelG', [cx + L * .08, y0 + 7.3, cz], [cx + L * .49, y0 + 2.25, cz], .02); B.bar('steelG', [cx + L * .08, y0 + 7.3, cz], [cx - L * .47, y0 + 2.0, cz], .02);
  B.box('boat', cx + L * .3, y0 + 1.38, cz, .5, .1, 1.5); B.box('boat', cx - L * .41, y0 + 1.4, cz, .08, .7, .5);
}

export function buildSite(M, o = {}) {
  LAMPS.length = 0;
  const B = new Builder(), S = SITE;
  B.poly('ground', [[S.x0, S.z0], [S.x1, S.z0], [S.x1, S.z1], [S.x0, S.z1]], -0.15, { holes: [POND] });
  // λίμνη: τοιχίο και πυθμένας
  for (let i = 0; i < POND.length; i++) { const a = POND[i], b = POND[(i + 1) % POND.length]; B.vq('ffc', a[0], a[1], b[0], b[1], -1.4, -0.15); }
  B.poly('pondBed', POND, -1.4);
  boat(B, 11.5, 41.2, WATER_Y - .42, 14, 4.2);
  if (o.plants !== false) TREES.forEach((t, i) => tree(B, t[0], t[1], t[2], i));
  if (o.plants !== false) PALMS.forEach((p, i) => palm(B, p[0], p[1], p[2], i));
  if (o.plants !== false) SHRUBS.forEach((s, i) => { for (let k = 0; k < 3; k++) { const a = k * 2.1 + i, r = .8 + hash(i, k) * .5; shrub(B, s[0] + Math.cos(a) * .85, s[1] + Math.sin(a) * .85, r, i * 5 + k, (i + k) % 3 === 0); } });
  // παγκάκια και φωτιστικά στον περίπατο της λίμνης, φωτιστικά στην πλατεία εισόδου
  for (let k = 0; k < 7; k++) { const a = (38 + k * 17.5) * Math.PI / 180, cx = 12.61, cz = 17.17, r = 29.6, x = cx + Math.cos(a) * r, z = cz + Math.sin(a) * r; if (z < 36.5) continue; benchSeat(B, x, z, Math.PI / 2 - a); }
  for (let k = 0; k < 8; k++) { const a = (30 + k * 17.5) * Math.PI / 180, x = 12.61 + Math.cos(a) * 31.6, z = 17.17 + Math.sin(a) * 31.6; if (z > 35.5) lamp(B, x, z); }
  for (const p of [[20, -5.5], [30.5, -1], [41, 12], [47, 21], [53.5, 30.5], [-5, 20.2], [5, -5.5], [-20, -5.5], [-40, -5.5], [-60, -5.5]]) lamp(B, p[0], p[1]);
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
