// core.js — βοηθητικά: συντεταγμένες, συλλογή γεωμετρίας ανά υλικό, διαδικαστικές υφές
import * as THREE from 'three';

export const C55 = Math.cos(55 * Math.PI / 180), S55 = Math.sin(55 * Math.PI / 180);
export const J = [35.143, 12.405];            // άξονας 9 ∩ Β1 (αρχή της πτέρυγας)
export const WR = -55 * Math.PI / 180;         // στροφή γύρω από Υ για αντικείμενα της πτέρυγας
export const w2m = (u, v) => [J[0] + u * C55 - v * S55, J[1] + u * S55 + v * C55];
export const m2w = (x, z) => { const dx = x - J[0], dz = z - J[1]; return [dx * C55 + dz * S55, -dx * S55 + dz * C55]; };
export const W = (u, v) => w2m(u, v);

export function inPoly(x, z, P) {
  let c = false;
  for (let i = 0, j = P.length - 1; i < P.length; j = i++) {
    const a = P[i], b = P[j];
    if ((a[1] > z) !== (b[1] > z) && x < (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1]) + a[0]) c = !c;
  }
  return c;
}
export function area(P) { let s = 0; for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length]; s += a[0] * b[1] - b[0] * a[1]; } return s / 2; }

// ---------- Συλλέκτης γεωμετρίας: ένα πλέγμα ανά υλικό ----------
export class Builder {
  constructor() { this.b = new Map(); this.capMat = 'cut'; this.ymax = undefined; }
  buf(m) { let b = this.b.get(m); if (!b) { b = { p: [], n: [], u: [] }; this.b.set(m, b); } return b; }
  raw(m, a, b, c, ua, ub, uc, na, nb, nc) {
    const B = this.buf(m);
    if (!na) {
      const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2];
      let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx; const l = Math.hypot(nx, ny, nz); if (l < 1e-9) return; nx /= l; ny /= l; nz /= l;
      na = nb = nc = [nx, ny, nz];
    }
    B.p.push(a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2]); B.n.push(na[0], na[1], na[2], nb[0], nb[1], nb[2], nc[0], nc[1], nc[2]);
    B.u.push(ua[0], ua[1], ub[0], ub[1], uc[0], uc[1]);
  }
  // τρίγωνο με αποκοπή στο ύψος τομής this.ymax (για τις κατόψεις)
  tri(m, a, b, c, ua, ub, uc, na, nb, nc) {
    const Y = this.ymax;
    if (Y !== undefined) {
      const e = Y + 1e-5, n = (a[1] > e) + (b[1] > e) + (c[1] > e);
      if (n === 3) return;
      if (n > 0) {
        const P = [[a, ua, na], [b, ub, nb], [c, uc, nc]], o = [];
        for (let i = 0; i < 3; i++) {
          const p = P[i], q = P[(i + 1) % 3], pin = p[0][1] <= e, qin = q[0][1] <= e;
          if (pin) o.push(p);
          if (pin !== qin) { const k = (Y - p[0][1]) / (q[0][1] - p[0][1]); o.push([[p[0][0] + (q[0][0] - p[0][0]) * k, Y, p[0][2] + (q[0][2] - p[0][2]) * k], [p[1][0] + (q[1][0] - p[1][0]) * k, p[1][1] + (q[1][1] - p[1][1]) * k], p[2]]); }
        }
        for (let i = 1; i + 1 < o.length; i++) this.raw(m, o[0][0], o[i][0], o[i + 1][0], o[0][1], o[i][1], o[i + 1][1], o[0][2], o[i][2], o[i + 1][2]);
        return;
      }
    }
    this.raw(m, a, b, c, ua, ub, uc, na, nb, nc);
  }
  cuts(y0, y1) { const Y = this.ymax; return Y !== undefined && y0 < Y - 1e-4 && y1 > Y + 1e-4; }
  // τετράπλευρο a,b,c,d (αριστερόστροφα από την ορατή πλευρά) με uv στις γωνίες
  quad(m, a, b, c, d, uv) {
    uv = uv || [[0, 0], [1, 0], [1, 1], [0, 1]];
    this.tri(m, a, b, c, uv[0], uv[1], uv[2]); this.tri(m, a, c, d, uv[0], uv[2], uv[3]);
  }
  // κατακόρυφη όψη από (x0,z0) έως (x1,z1), ορατή από τα δεξιά της φοράς· u = μήκος σε μέτρα, v = ύψος
  vq(m, x0, z0, x1, z1, y0, y1, u0 = 0) {
    const L = Math.hypot(x1 - x0, z1 - z0); if (L < 1e-4 || y1 - y0 < 1e-4) return;
    this.quad(m, [x0, y0, z0], [x1, y0, z1], [x1, y1, z1], [x0, y1, z0], [[u0, y0], [u0 + L, y0], [u0 + L, y1], [u0, y1]]);
  }
  // τοίχος με δύο όψεις και πάχος γύρω από τον άξονα (x0,z0)-(x1,z1)
  wall(mA, mB, x0, z0, x1, z1, y0, y1, t, mCap) {
    const L = Math.hypot(x1 - x0, z1 - z0); if (L < 1e-4) return; const nx = -(z1 - z0) / L * t / 2, nz = (x1 - x0) / L * t / 2;
    this.vq(mA, x1 + nx, z1 + nz, x0 + nx, z0 + nz, y0, y1); this.vq(mB, x0 - nx, z0 - nz, x1 - nx, z1 - nz, y0, y1);
    this.vq(mA, x0 + nx, z0 + nz, x0 - nx, z0 - nz, y0, y1); this.vq(mA, x1 - nx, z1 - nz, x1 + nx, z1 + nz, y0, y1);
    const yc = this.cuts(y0, y1) ? this.ymax : y1, mc = this.cuts(y0, y1) ? this.capMat : mCap;
    if (mc) this.quad(mc, [x0 + nx, yc, z0 + nz], [x1 + nx, yc, z1 + nz], [x1 - nx, yc, z1 - nz], [x0 - nx, yc, z0 - nz]);
  }
  // κουτί με κέντρο (cx,cy,cz), διαστάσεις sx,sy,sz και στροφή ry γύρω από Υ· uv σε μέτρα
  box(m, cx, cy, cz, sx, sy, sz, ry = 0, faces = 63) {
    const c = Math.cos(ry), s = Math.sin(ry), hx = sx / 2, hy = sy / 2, hz = sz / 2;
    const P = (x, y, z) => [cx + x * c + z * s, cy + y, cz - x * s + z * c];
    const v = [P(-hx, -hy, -hz), P(hx, -hy, -hz), P(hx, hy, -hz), P(-hx, hy, -hz), P(-hx, -hy, hz), P(hx, -hy, hz), P(hx, hy, hz), P(-hx, hy, hz)];
    const y0 = cy - hy, y1 = cy + hy;
    const Q = (i, j, k, l, w, h0, h1) => this.quad(m, v[j], v[i], v[l], v[k], [[0, h0], [w, h0], [w, h1], [0, h1]]);
    if (faces & 1) Q(5, 4, 7, 6, sx, y0, y1);          // +z
    if (faces & 2) Q(0, 1, 2, 3, sx, y0, y1);          // -z
    if (faces & 4) Q(1, 5, 6, 2, sz, y0, y1);          // +x
    if (faces & 8) Q(4, 0, 3, 7, sz, y0, y1);          // -x
    if (faces & 16) this.quad(m, v[7], v[6], v[2], v[3], [[0, 0], [sx, 0], [sx, sz], [0, sz]]);   // πάνω
    if (faces & 32) this.quad(m, v[0], v[1], v[5], v[4], [[0, 0], [sx, 0], [sx, sz], [0, sz]]);   // κάτω
    if (this.cuts(y0, y1)) { const d = this.ymax - cy; this.quad(this.capMat, P(-hx, d, hz), P(hx, d, hz), P(hx, d, -hz), P(-hx, d, -hz)); }
  }
  // οριζόντιο πολύγωνο στο ύψος y (προς τα πάνω ή κάτω), προαιρετικά με τρύπες· uv = συντεταγμένες (με στροφή rot)
  poly(m, ring, y, o = {}) {
    const pts = ring.map(p => new THREE.Vector2(p[0], p[1])), holes = (o.holes || []).map(h => h.map(p => new THREE.Vector2(p[0], p[1])));
    if (THREE.ShapeUtils.isClockWise(pts)) pts.reverse();
    holes.forEach(h => { if (!THREE.ShapeUtils.isClockWise(h)) h.reverse(); });
    const tris = THREE.ShapeUtils.triangulateShape(pts, holes), all = pts.concat(...holes);
    const cr = Math.cos(o.rot || 0), sr = Math.sin(o.rot || 0), yf = typeof y === 'function' ? y : () => y;
    const V = p => [p.x, yf(p.x, p.y), p.y], U = p => [p.x * cr + p.y * sr, -p.x * sr + p.y * cr];
    for (const t of tris) {
      const a = all[t[0]], b = all[t[1]], c = all[t[2]];
      if (o.down) this.tri(m, V(a), V(b), V(c), U(a), U(b), U(c)); else this.tri(m, V(a), V(c), V(b), U(a), U(c), U(b));
    }
  }
  // πρίσμα από πολύγωνο· side(i,a,b) -> υλικό όψης, y1 μπορεί να είναι συνάρτηση (x,z)
  prism(ring, y0, y1, side, top, o = {}) {
    const rings = [ring].concat(o.holes || []), yf = typeof y1 === 'function' ? y1 : () => y1;
    rings.forEach((R, ri) => {
      const ccw = area(R) > 0, want = ri === 0;      // εξωτερικός δακτύλιος: όψεις προς τα έξω
      const n = R.length; let acc = 0;
      for (let i = 0; i < n; i++) {
        let a = R[i], b = R[(i + 1) % n]; const m = typeof side === 'function' ? side(i, a, b, ri) : side; const L = Math.hypot(b[0] - a[0], b[1] - a[1]);
        if (m && L > 1e-4) {
          const fl = (ccw === want); const p = fl ? b : a, q = fl ? a : b; const ya = yf(p[0], p[1]), yb = yf(q[0], q[1]);
          this.quad(m, [p[0], y0, p[1]], [q[0], y0, q[1]], [q[0], yb, q[1]], [p[0], ya, p[1]], [[acc, y0], [acc + L, y0], [acc + L, yb], [acc, ya]]);
        }
        acc += L;
      }
    });
    if (typeof y1 === 'number' && this.cuts(y0, y1)) this.poly(o.cap || this.capMat, ring, this.ymax, { holes: o.holes });
    else if (top) this.poly(top, ring, yf, { holes: o.holes, rot: o.rot });
    if (o.bottom) this.poly(o.bottom, ring, y0, { holes: o.holes, down: true, rot: o.rot });
  }
  // κύλινδρος (κολόνα)
  cyl(m, x, z, r, y0, y1, seg = 14, r1) {
    const cut = this.cuts(y0, y1); if (this.ymax !== undefined && y0 >= this.ymax) return; if (cut) y1 = this.ymax; if (r1 === undefined || cut) r1 = r;
    for (let i = 0; i < seg; i++) {
      const a0 = i / seg * Math.PI * 2, a1 = (i + 1) / seg * Math.PI * 2, c0 = Math.cos(a0), s0 = Math.sin(a0), c1 = Math.cos(a1), s1 = Math.sin(a1);
      const A = [x + c1 * r, y0, z + s1 * r], Bq = [x + c0 * r, y0, z + s0 * r], Cq = [x + c0 * r1, y1, z + s0 * r1], Dq = [x + c1 * r1, y1, z + s1 * r1], n0 = [c0, 0, s0], n1 = [c1, 0, s1], u0 = a0 * r, u1 = a1 * r;
      this.raw(m, A, Bq, Cq, [u1, y0], [u0, y0], [u0, y1], n1, n0, n0); this.raw(m, A, Cq, Dq, [u1, y0], [u0, y1], [u1, y1], n1, n0, n1);
      if (cut) this.raw(this.capMat, [x, y1, z], Dq, Cq, [0, 0], [0, 0], [0, 0]);
    }
  }
  // ράβδος μεταξύ δύο σημείων (τετράγωνη διατομή)
  bar(m, a, b, t) {
    const d = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]), L = d.length(); if (L < 1e-4) return; d.normalize();
    const up = Math.abs(d.y) > .95 ? new THREE.Vector3(1, 0, 0) : new THREE.Vector3(0, 1, 0);
    const s = new THREE.Vector3().crossVectors(d, up).normalize().multiplyScalar(t / 2), w = new THREE.Vector3().crossVectors(d, s).normalize().multiplyScalar(t / 2);
    const A = new THREE.Vector3(...a), Bv = new THREE.Vector3(...b), c = (P, i, j) => { const v = P.clone().addScaledVector(s, i).addScaledVector(w, j); return [v.x, v.y, v.z]; };
    const k = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
    for (let i = 0; i < 4; i++) { const p = k[i], q = k[(i + 1) % 4]; this.quad(m, c(A, ...p), c(A, ...q), c(Bv, ...q), c(Bv, ...p), [[0, 0], [t, 0], [t, L], [0, L]]); }
  }
  // κατακόρυφη όψη a->b (ορατή από δεξιά) με ορθογώνια ανοίγματα [s0,s1,h0,h1]· y1 μπορεί να είναι συνάρτηση του s
  facade(m, a, b, y0, y1, holes = [], o = {}) {
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L < 1e-4) return;
    const dx = (b[0] - a[0]) / L, dz = (b[1] - a[1]) / L, off = o.off || 0, ox = -dz * off, oz = dx * off, top = typeof y1 === 'function' ? y1 : null, ym = top ? Math.max(top(0), top(L)) : y1;
    const xs = new Set([0, L]), ys = new Set([y0, ym]);
    for (const h of holes) { xs.add(Math.min(L, Math.max(0, h[0]))); xs.add(Math.min(L, Math.max(0, h[1]))); ys.add(Math.min(ym, Math.max(y0, h[2]))); ys.add(Math.min(ym, Math.max(y0, h[3]))); }
    const X = [...xs].sort((p, q) => p - q), Y = [...ys].sort((p, q) => p - q);
    for (let i = 0; i + 1 < X.length; i++) for (let j = 0; j + 1 < Y.length; j++) {
      const s0 = X[i], s1 = X[i + 1], h0 = Y[j], h1 = Y[j + 1], cs = (s0 + s1) / 2, ch = (h0 + h1) / 2;
      if (s1 - s0 < 1e-4 || h1 - h0 < 1e-4 || holes.some(h => cs > h[0] && cs < h[1] && ch > h[2] && ch < h[3])) continue;
      const p0 = [a[0] + dx * s0 + ox, a[1] + dz * s0 + oz], p1 = [a[0] + dx * s1 + ox, a[1] + dz * s1 + oz];
      let ha = h1, hb = h1; if (top) { ha = Math.max(h0, Math.min(h1, top(s0))); hb = Math.max(h0, Math.min(h1, top(s1))); if (ha - h0 < 1e-4 && hb - h0 < 1e-4) continue; }
      this.quad(m, [p0[0], h0, p0[1]], [p1[0], h0, p1[1]], [p1[0], hb, p1[1]], [p0[0], ha, p0[1]], [[s0, h0], [s1, h0], [s1, hb], [s0, ha]]);
    }
  }
  // υαλοστάσιο: τζάμι + ορθοστάτες + τραβέρσες (a->b, εξωτερικό δεξιά)
  glaze(a, b, y0, y1, o = {}) {
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L < .05 || y1 - y0 < .05) return;
    const dx = (b[0] - a[0]) / L, dz = (b[1] - a[1]) / L, ry = -Math.atan2(dz, dx), off = o.off || 0, ax = a[0] - dz * off, az = a[1] + dx * off, bx = b[0] - dz * off, bz = b[1] + dx * off;
    const f = o.frame || 'frame', d = o.depth || .14, w = o.fw || .06;
    this.vq(o.glass || 'glass', ax, az, bx, bz, y0, y1);
    if (o.noFrame) return;
    const n = Math.max(1, Math.round(L / (o.mw || 1.45)));
    for (let i = 0; i <= n; i++) { const s = Math.min(L - w / 2, Math.max(w / 2, L * i / n)); this.box(f, ax + dx * s, (y0 + y1) / 2, az + dz * s, w, y1 - y0, d, ry, 15); }
    for (const t of [y0 + w / 2, y1 - w / 2, ...(o.tr || [])]) if (t > y0 && t < y1) this.box(f, (ax + bx) / 2, t, (az + bz) / 2, L, w, d * .8, ry, 51);
  }
  // σειρά πάνελ αλουμινίου με αρμούς (a->b, ορατό από δεξιά)
  panels(m, a, b, y0, y1, o = {}) {
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L < .02 || y1 - y0 < .02) return;
    const dx = (b[0] - a[0]) / L, dz = (b[1] - a[1]) / L, g = o.gap ?? .014, n = Math.max(1, Math.round(L / (o.w || 2.2))), rows = o.rows || [y0, y1];
    this.vq(o.back || 'acpBack', a[0] + dz * .02, a[1] - dx * .02, b[0] + dz * .02, b[1] - dx * .02, y0, y1);
    for (let i = 0; i < n; i++) { const s0 = L * i / n + g / 2, s1 = L * (i + 1) / n - g / 2; for (let j = 0; j + 1 < rows.length; j++) this.vq(m, a[0] + dx * s0, a[1] + dz * s0, a[0] + dx * s1, a[1] + dz * s1, rows[j] + g / 2, rows[j + 1] - g / 2, s0 + (o.u0 || 0)); }
  }
  // οριζόντιες περσίδες με ορθοστάτες (a->b, ορατό από δεξιά)
  louvres(m, a, b, y0, y1, o = {}) {
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L < .05 || y1 - y0 < .05) return;
    const dx = (b[0] - a[0]) / L, dz = (b[1] - a[1]) / L, nx = -dz, nz = dx, pitch = o.pitch || .33, dp = o.depth || .13, ry = -Math.atan2(dz, dx);
    for (let y = y0 + pitch * .6; y < y1 - .05; y += pitch) this.quad(m, [a[0] + nx * dp, y - .035, a[1] + nz * dp], [b[0] + nx * dp, y - .035, b[1] + nz * dp], [b[0], y + .035, b[1]], [a[0], y + .035, a[1]], [[0, 0], [L, 0], [L, .15], [0, .15]]);
    const n = Math.max(1, Math.round(L / (o.post || 1.6)));
    for (let i = 0; i <= n; i++) { const s = L * i / n; this.box(o.pm || 'steelG', a[0] + dx * s - nx * .04, (y0 + y1) / 2, a[1] + dz * s - nz * .04, .05, y1 - y0, .09, ry, 15); }
    for (const t of [y0 + .03, y1 - .03]) this.box(o.pm || 'steelG', (a[0] + b[0]) / 2 + nx * .05, t, (a[1] + b[1]) / 2 + nz * .05, L, .06, .2, ry, 51);
  }
  // λεία «σφαίρα» με ανωμαλίες (φύλλωμα)
  blob(m, cx, cy, cz, rx, ry, rz, seed = 1, det = 1, amp = .44) {
    const g = Builder._ico[det] || (Builder._ico[det] = new THREE.IcosahedronGeometry(1, det)), p = g.attributes.position.array;
    const h = (x, y, z) => { const s = Math.sin(x * 12.9898 * seed + y * 78.233 + z * 37.719 + seed) * 43758.5453; return s - Math.floor(s); };
    const V = i => { const x = p[i], y = p[i + 1], z = p[i + 2], k = 1 - amp / 2 + amp * h(Math.round(x * 50), Math.round(y * 50), Math.round(z * 50)); return [[cx + x * rx * k, cy + y * ry * k, cz + z * rz * k], [x, y, z], [x * .5 + z * .3 + .5, y * .5 + .5]]; };
    for (let i = 0; i < p.length; i += 9) { const a = V(i), b = V(i + 3), c = V(i + 6); this.tri(m, a[0], b[0], c[0], a[2], b[2], c[2], a[1], b[1], c[1]); }
  }
  // κάρτα φυλλώματος: κέντρο p, ημιάξονες r και u, κάθετα «σφαιρικά» γύρω από το cen· και οι δύο όψεις με τα ίδια κάθετα
  card(m, p, r, u, cen) {
    if (this.ymax !== undefined && p[1] > this.ymax) return;
    const V = (i, j) => [p[0] + r[0] * i + u[0] * j, p[1] + r[1] * i + u[1] * j, p[2] + r[2] * i + u[2] * j], N = v => { const x = v[0] - cen[0], y = v[1] - cen[1], z = v[2] - cen[2], l = Math.hypot(x, y, z) || 1; return [x / l, y / l, z / l]; };
    const a = V(-1, -1), b = V(1, -1), c = V(1, 1), d = V(-1, 1), na = N(a), nb = N(b), nc = N(c), nd = N(d);
    this.raw(m, a, b, c, [0, 0], [1, 0], [1, 1], na, nb, nc); this.raw(m, a, c, d, [0, 0], [1, 1], [0, 1], na, nc, nd);
    this.raw(m, a, c, b, [0, 0], [1, 1], [1, 0], na, nc, nb); this.raw(m, a, d, c, [0, 0], [0, 1], [1, 1], na, nd, nc);
  }
  // δίσκος (καπάκι κυλίνδρου)
  disc(m, x, y, z, r, seg = 10) { for (let i = 0; i < seg; i++) { const a0 = i / seg * Math.PI * 2, a1 = (i + 1) / seg * Math.PI * 2; this.tri(m, [x, y, z], [x + Math.cos(a1) * r, y, z + Math.sin(a1) * r], [x + Math.cos(a0) * r, y, z + Math.sin(a0) * r], [.5, .5], [.5 + Math.cos(a1) * .5, .5 + Math.sin(a1) * .5], [.5 + Math.cos(a0) * .5, .5 + Math.sin(a0) * .5]); } }
  // -> THREE.Group με ένα Mesh ανά υλικό
  group(mats, name, o = {}) {
    const g = new THREE.Group(); g.name = name || '';
    for (const [m, B] of this.b) {
      if (!B.p.length) continue;
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.Float32BufferAttribute(B.p, 3)); geo.setAttribute('normal', new THREE.Float32BufferAttribute(B.n, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(B.u, 2));
      const mat = mats[m]; if (!mat) { console.warn('υλικό;', m); continue; }
      const mesh = new THREE.Mesh(geo, mat); mesh.name = (name || '') + ':' + m;
      const tr = mat.transparent; mesh.castShadow = !tr && o.cast !== false && !mat.userData.noCast; mesh.receiveShadow = o.receive !== false && !tr; if (tr) mesh.renderOrder = 2;
      g.add(mesh);
    }
    return g;
  }
}

Builder._ico = {};

// ---------- Διαδικαστικές υφές (καμβάς) ----------
function rng(seed) { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
function canvas(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
function tex(c, size, o = {}) {
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1 / size[0], 1 / size[1]);
  if (o.srgb !== false) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = o.aniso || 8; t.name = o.name || ''; return t;
}
// θόρυβος-κόκκοι πάνω σε βασικό χρώμα
function speckle(ctx, w, h, R, n, colors, rmin, rmax, alpha) {
  for (let i = 0; i < n; i++) { ctx.globalAlpha = alpha * (0.5 + R() * 0.5); ctx.fillStyle = colors[(R() * colors.length) | 0]; const r = rmin + R() * (rmax - rmin); ctx.beginPath(); ctx.arc(R() * w, R() * h, r, 0, 6.3); ctx.fill(); }
  ctx.globalAlpha = 1;
}
function cloud(ctx, w, h, R, n, color, rmin, rmax, alpha) {
  for (let i = 0; i < n; i++) { const x = R() * w, y = R() * h, r = rmin + R() * (rmax - rmin); for (const [ox, oy] of [[0, 0], [w, 0], [-w, 0], [0, h], [0, -h]]) { const g = ctx.createRadialGradient(x + ox, y + oy, 0, x + ox, y + oy, r); g.addColorStop(0, color); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.globalAlpha = alpha; ctx.fillStyle = g; ctx.fillRect(x + ox - r, y + oy - r, 2 * r, 2 * r); } }
  ctx.globalAlpha = 1;
}
// χάρτης ύψους -> normal map
function normalFrom(hc, strength) {
  const w = hc.width, h = hc.height, src = hc.getContext('2d').getImageData(0, 0, w, h).data, out = canvas(w, h), o = out.getContext('2d'), img = o.createImageData(w, h), d = img.data;
  const H = (x, y) => src[(((y + h) % h) * w + ((x + w) % w)) * 4];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const dx = (H(x + 1, y) - H(x - 1, y)) / 255 * strength, dy = (H(x, y + 1) - H(x, y - 1)) / 255 * strength, l = Math.hypot(dx, dy, 1), i = (y * w + x) * 4;
    d[i] = (-dx / l * .5 + .5) * 255; d[i + 1] = (dy / l * .5 + .5) * 255; d[i + 2] = (1 / l * .5 + .5) * 255; d[i + 3] = 255;
  }
  o.putImageData(img, 0, 0); return out;
}
// συστάδα φύλλων με διαφάνεια (για τις κάρτες φυλλώματος)
function leafTex(S, seed, cols, n, len, base) {
  const c = canvas(S, S), x = c.getContext('2d'), R = rng(seed), cen = [];
  x.fillStyle = base; x.fillRect(0, 0, S, S);
  for (let i = 0; i < 7; i++) { const a = R() * 6.283, r = Math.sqrt(R()) * S * .27; cen.push([S / 2 + Math.cos(a) * r, S / 2 + Math.sin(a) * r]); }
  x.strokeStyle = 'rgba(70,52,34,.9)'; x.lineWidth = Math.max(1.5, S / 200);
  for (const p of cen) { x.beginPath(); x.moveTo(S / 2, S / 2); x.quadraticCurveTo((S / 2 + p[0]) / 2 + (R() - .5) * S * .1, (S / 2 + p[1]) / 2 + (R() - .5) * S * .1, p[0], p[1]); x.stroke(); }
  for (let i = 0; i < n; i++) {
    const p = cen[(R() * cen.length) | 0], a = R() * 6.283, r = (R() + R() + R()) / 3 * S * .30, px = base[0] === '#' ? R() * S : p[0] + Math.cos(a) * r, py = base[0] === '#' ? R() * S : p[1] + Math.sin(a) * r, L = len * (.65 + R() * .7), k = Math.min(cols.length - 1, Math.max(0, Math.floor(i / n * cols.length + R() * 2.4 - 1.2))), ang = R() * 6.283;
    if (base[0] !== '#' && Math.hypot(px - S / 2, py - S / 2) > S * .47) continue;
    x.save(); x.translate(px, py); x.rotate(ang); x.fillStyle = cols[k]; x.beginPath(); x.ellipse(0, 0, L, L * .36, 0, 0, 6.3); x.fill(); x.strokeStyle = 'rgba(255,255,220,.16)'; x.lineWidth = 1; x.beginPath(); x.moveTo(-L * .9, 0); x.lineTo(L * .9, 0); x.stroke(); x.restore();
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
export const TX = {};
export function makeTextures(q = 1) {
  const S = q >= 1 ? 512 : 256, R = rng(7);
  // κεραμική επένδυση τύπου γρανίτη 1200x600 με αρμούς
  { const c = canvas(S, S), x = c.getContext('2d'); x.fillStyle = '#d9cba6'; x.fillRect(0, 0, S, S);
    for (let j = 0; j < 4; j++) for (let i = 0; i < 2; i++) { const off = (j % 2) * S / 4; x.fillStyle = `hsl(${42 + R() * 4},${32 + R() * 8}%,${73 + R() * 5}%)`; x.fillRect(i * S / 2 + off - S, j * S / 4, S / 2, S / 4); x.fillRect(i * S / 2 + off, j * S / 4, S / 2, S / 4); }
    speckle(x, S, S, R, 2600 * q, ['#b9a983', '#efe6cc', '#a89872', '#c9b98f'], .4, 1.3, .35);
    x.strokeStyle = 'rgba(96,86,64,.85)'; x.lineWidth = Math.max(1, S / 256);
    for (let j = 0; j <= 4; j++) { x.beginPath(); x.moveTo(0, j * S / 4); x.lineTo(S, j * S / 4); x.stroke(); const off = (j % 2) * S / 4; for (let i = 0; i < 3; i++) { x.beginPath(); x.moveTo(i * S / 2 + off, j * S / 4); x.lineTo(i * S / 2 + off, (j + 1) * S / 4); x.stroke(); } }
    TX.ceramic = tex(c, [2.4, 2.4]); }
  // πάνελ πετροβάμβακα (λευκό, κατακόρυφοι αρμοί ανά 1 μ.)
  { const c = canvas(64, 16), x = c.getContext('2d'); x.fillStyle = '#eef0ee'; x.fillRect(0, 0, 64, 16); const g = x.createLinearGradient(0, 0, 64, 0); g.addColorStop(0, 'rgba(0,0,0,.28)'); g.addColorStop(.04, 'rgba(0,0,0,.05)'); g.addColorStop(.1, 'rgba(0,0,0,0)'); g.addColorStop(.94, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.2)'); x.fillStyle = g; x.fillRect(0, 0, 64, 16); TX.sandwich = tex(c, [1, 1]); }
  // τραπεζοειδής λαμαρίνα (ραβδώσεις)
  { const c = canvas(64, 8), x = c.getContext('2d'); const g = x.createLinearGradient(0, 0, 64, 0); for (let i = 0; i <= 4; i++) { g.addColorStop(i / 4, '#c9cdd0'); if (i < 4) { g.addColorStop(i / 4 + .1, '#e9ecee'); g.addColorStop(i / 4 + .16, '#8f969b'); g.addColorStop(i / 4 + .22, '#d5d9dc'); } } x.fillStyle = g; x.fillRect(0, 0, 64, 8); TX.trapez = tex(c, [1, 1]); }
  // βοτσαλωτό δάπεδο (δύο αποχρώσεις) και σκυρόδεμα
  const pebble = (base, cols, name) => { const c = canvas(S, S), x = c.getContext('2d'); x.fillStyle = base; x.fillRect(0, 0, S, S); cloud(x, S, S, R, 14, 'rgba(0,0,0,.5)', S / 6, S / 3, .08); speckle(x, S, S, R, 7000 * q, cols, .7, 2.2, .8); TX[name] = tex(c, [1.6, 1.6]); };
  pebble('#b9b4a6', ['#d8d3c5', '#8f8a7c', '#a59f90', '#c8c2b2', '#77736a', '#e6e1d4'], 'pebble1');
  pebble('#a89a78', ['#cbbd97', '#8a7c5c', '#b5a680', '#6f6449', '#d9cca8'], 'pebble2');
  pebble('#d2ba8f', ['#e6d2a8', '#b99f72', '#cdb489', '#f0e0bb', '#a48b60'], 'pebble3');
  { const c = canvas(S, S), x = c.getContext('2d'); x.fillStyle = '#c9c8c3'; x.fillRect(0, 0, S, S); cloud(x, S, S, R, 30, 'rgba(60,60,55,1)', S / 8, S / 3, .05); cloud(x, S, S, R, 30, 'rgba(255,255,250,1)', S / 8, S / 3, .07); speckle(x, S, S, R, 5000 * q, ['#b5b4ae', '#dcdbd5', '#a3a29c'], .4, 1.1, .35); TX.concrete = tex(c, [3, 3]); }
  { const c = canvas(S, S), x = c.getContext('2d'); x.fillStyle = '#cfa094'; x.fillRect(0, 0, S, S); for (let i = 0; i < S; i += 2) { x.fillStyle = `rgba(${90 + R() * 60},${50 + R() * 30},${45 + R() * 30},${.08 + R() * .1})`; x.fillRect(0, i, S, 1); } speckle(x, S, S, R, 2000 * q, ['#b98478', '#e2b9ae'], .4, 1, .3); TX.pink = tex(c, [2, 2]); }
  { const c = canvas(S, S), x = c.getContext('2d'); x.fillStyle = '#3b3d40'; x.fillRect(0, 0, S, S); cloud(x, S, S, R, 20, 'rgba(255,255,255,1)', S / 8, S / 3, .035); speckle(x, S, S, R, 9000 * q, ['#55585c', '#2c2e30', '#6a6d70', '#47494c'], .4, 1.2, .6); TX.asphalt = tex(c, [4, 4]); }
  { const c = canvas(S, S), x = c.getContext('2d'); x.fillStyle = '#6f8a4a'; x.fillRect(0, 0, S, S); cloud(x, S, S, R, 40, 'rgba(40,70,20,1)', S / 10, S / 4, .1); cloud(x, S, S, R, 40, 'rgba(170,180,90,1)', S / 10, S / 4, .09); for (let i = 0; i < 9000 * q; i++) { x.strokeStyle = ['#5d7a3c', '#86a05a', '#4f6b33', '#9aae68'][(R() * 4) | 0]; x.globalAlpha = .5; const a = R() * S, b = R() * S; x.beginPath(); x.moveTo(a, b); x.lineTo(a + R() * 3 - 1.5, b - 2 - R() * 3); x.stroke(); } x.globalAlpha = 1; TX.grass = tex(c, [5, 5]); }
  { const c = canvas(S, S), x = c.getContext('2d'); x.fillStyle = '#b3a283'; x.fillRect(0, 0, S, S); cloud(x, S, S, R, 40, 'rgba(90,75,50,1)', S / 10, S / 3, .08); cloud(x, S, S, R, 40, 'rgba(230,215,180,1)', S / 10, S / 3, .08); speckle(x, S, S, R, 6000 * q, ['#9c8c6e', '#c9b999', '#857659', '#8b9463'], .5, 1.6, .4); TX.earth = tex(c, [9, 9]); }
  { const c = canvas(S, S), x = c.getContext('2d'); x.fillStyle = '#8f8d86'; x.fillRect(0, 0, S, S); for (let i = 0; i < 1500 * q; i++) { const g = 120 + R() * 110; x.fillStyle = `rgb(${g},${g - 3},${g - 10})`; x.beginPath(); x.ellipse(R() * S, R() * S, 3 + R() * 5, 2 + R() * 3.5, R() * 3, 0, 6.3); x.fill(); x.strokeStyle = 'rgba(40,40,36,.35)'; x.stroke(); } TX.pebbles = tex(c, [1.2, 1.2]); }
  // ξύλο (συνθετικό) και HPL
  { const c = canvas(S, S), x = c.getContext('2d'); x.fillStyle = '#a1774f'; x.fillRect(0, 0, S, S); for (let i = 0; i < 900 * q; i++) { x.strokeStyle = `rgba(${60 + R() * 60},${35 + R() * 40},${15 + R() * 30},${.1 + R() * .2})`; x.lineWidth = .5 + R() * 1.5; const y = R() * S; x.beginPath(); x.moveTo(0, y); x.bezierCurveTo(S / 3, y + R() * 6 - 3, 2 * S / 3, y + R() * 6 - 3, S, y); x.stroke(); } for (let j = 0; j < 8; j++) { x.fillStyle = 'rgba(40,24,10,.55)'; x.fillRect(0, j * S / 8, S, Math.max(1, S / 200)); } TX.wood = tex(c, [1.6, 1.6]); }
  // πλακάκια δαπέδου 1200x600 γκρι, εποξειδικό, μοκέτα, ξύλινο δάπεδο
  { const c = canvas(S, S), x = c.getContext('2d'); x.fillStyle = '#b9bcbd'; x.fillRect(0, 0, S, S); for (let j = 0; j < 4; j++) for (let i = 0; i < 2; i++) { const g = 178 + R() * 14; x.fillStyle = `rgb(${g},${g + 2},${g + 3})`; x.fillRect(i * S / 2, j * S / 4, S / 2, S / 4); } cloud(x, S, S, R, 24, 'rgba(255,255,255,1)', S / 8, S / 3, .06); speckle(x, S, S, R, 1500 * q, ['#a7abad', '#d3d6d7'], .4, 1, .3); x.strokeStyle = 'rgba(70,74,78,.8)'; x.lineWidth = Math.max(1, S / 300); for (let j = 0; j <= 4; j++) { x.beginPath(); x.moveTo(0, j * S / 4); x.lineTo(S, j * S / 4); x.stroke(); } for (let i = 0; i <= 2; i++) { x.beginPath(); x.moveTo(i * S / 2, 0); x.lineTo(i * S / 2, S); x.stroke(); } TX.tile = tex(c, [2.4, 2.4]); }
  { const c = canvas(S, S), x = c.getContext('2d'); x.fillStyle = '#e6e3da'; x.fillRect(0, 0, S, S); x.strokeStyle = 'rgba(120,116,104,.7)'; x.lineWidth = Math.max(1, S / 256); for (let i = 0; i <= 8; i++) { x.beginPath(); x.moveTo(i * S / 8, 0); x.lineTo(i * S / 8, S); x.stroke(); x.beginPath(); x.moveTo(0, i * S / 8); x.lineTo(S, i * S / 8); x.stroke(); } TX.tileSmall = tex(c, [2.4, 2.4]); }
  { const c = canvas(S, S), x = c.getContext('2d'); x.fillStyle = '#c9cfd0'; x.fillRect(0, 0, S, S); cloud(x, S, S, R, 30, 'rgba(255,255,255,1)', S / 6, S / 2, .06); cloud(x, S, S, R, 30, 'rgba(70,90,95,1)', S / 6, S / 2, .05); TX.epoxy = tex(c, [6, 6]); }
  { const c = canvas(S, S), x = c.getContext('2d'); x.fillStyle = '#8b98a8'; x.fillRect(0, 0, S, S); speckle(x, S, S, R, 16000 * q, ['#76838f', '#9eabba', '#808d9b', '#95a2b2'], .5, 1.1, .7); TX.carpet = tex(c, [1.5, 1.5]); }
  { const c = canvas(S, S), x = c.getContext('2d'); for (let j = 0; j < 8; j++) { let xx = -R() * S / 2; while (xx < S) { const w = S / 3 + R() * S / 3; x.fillStyle = `hsl(${28 + R() * 6},${36 + R() * 10}%,${50 + R() * 10}%)`; x.fillRect(xx, j * S / 8, w, S / 8); x.strokeStyle = 'rgba(50,30,12,.5)'; x.strokeRect(xx, j * S / 8, w, S / 8); xx += w; } } TX.parquet = tex(c, [1.6, 1.6]); }
  // οροφή με γραμμικά φωτιστικά
  { const c = canvas(256, 256), x = c.getContext('2d'); x.fillStyle = '#f3f3f0'; x.fillRect(0, 0, 256, 256); x.strokeStyle = 'rgba(0,0,0,.08)'; for (let i = 0; i <= 4; i++) { x.beginPath(); x.moveTo(i * 64, 0); x.lineTo(i * 64, 256); x.stroke(); x.beginPath(); x.moveTo(0, i * 64); x.lineTo(256, i * 64); x.stroke(); } TX.ceil = tex(c, [2.4, 2.4]);
    const e = canvas(256, 256), y = e.getContext('2d'); y.fillStyle = '#000'; y.fillRect(0, 0, 256, 256); y.fillStyle = '#fff'; y.fillRect(20, 122, 216, 12); TX.ceilE = tex(e, [2.4, 2.4]); }
  // φωτοβολταϊκό πλαίσιο
  { const c = canvas(128, 256), x = c.getContext('2d'); x.fillStyle = '#c8ccd0'; x.fillRect(0, 0, 128, 256); x.fillStyle = '#0f1b30'; x.fillRect(4, 4, 120, 248); x.strokeStyle = 'rgba(120,150,200,.35)'; x.lineWidth = 1; for (let i = 1; i < 6; i++) { x.beginPath(); x.moveTo(4 + i * 20, 4); x.lineTo(4 + i * 20, 252); x.stroke(); } for (let j = 1; j < 12; j++) { x.beginPath(); x.moveTo(4, 4 + j * 20.7); x.lineTo(124, 4 + j * 20.7); x.stroke(); } TX.pv = tex(c, [1, 1]); }
  // χαλίκι δώματος
  { const c = canvas(S, S), x = c.getContext('2d'); x.fillStyle = '#c4c2bb'; x.fillRect(0, 0, S, S); speckle(x, S, S, R, 12000 * q, ['#a9a7a0', '#dddbd4', '#8e8c85', '#bab8b1'], .5, 1.4, .7); TX.gravel = tex(c, [2, 2]); }
  // νερό: normal map κυματισμών
  { const c = canvas(256, 256), x = c.getContext('2d'); x.fillStyle = '#808080'; x.fillRect(0, 0, 256, 256); cloud(x, 256, 256, R, 220, 'rgba(255,255,255,1)', 6, 22, .16); cloud(x, 256, 256, R, 220, 'rgba(0,0,0,1)', 6, 22, .16); TX.waterN = tex(normalFrom(c, 2.2), [7, 7], { srgb: false }); }
  // μικρο-ανάγλυφο για σκυρόδεμα/επιχρίσματα
  { const c = canvas(256, 256), x = c.getContext('2d'); x.fillStyle = '#808080'; x.fillRect(0, 0, 256, 256); speckle(x, 256, 256, R, 9000, ['#fff', '#000', '#aaa', '#555'], .5, 1.4, .5); TX.grainN = tex(normalFrom(c, 1.2), [1.2, 1.2], { srgb: false }); }
  // περσίδες θυρών / σχάρες
  { const c = canvas(16, 64), x = c.getContext('2d'); for (let j = 0; j < 8; j++) { const g = x.createLinearGradient(0, j * 8, 0, j * 8 + 8); g.addColorStop(0, '#e4e6e7'); g.addColorStop(.7, '#aeb2b5'); g.addColorStop(1, '#3d4144'); x.fillStyle = g; x.fillRect(0, j * 8, 16, 8); } TX.slats = tex(c, [1, 0.8]); }
  // λεπτομέρεια εδάφους: κόκκοι βοτσαλωτού σε γκρι (πολλαπλασιάζεται με το χρώμα του σχεδίου)
  { const c = canvas(S, S), x = c.getContext('2d'); x.fillStyle = '#808080'; x.fillRect(0, 0, S, S); cloud(x, S, S, R, 30, 'rgba(255,255,255,1)', S / 8, S / 3, .08); cloud(x, S, S, R, 30, 'rgba(0,0,0,1)', S / 8, S / 3, .08); speckle(x, S, S, R, 9000 * q, ['#b8b8b8', '#4a4a4a', '#9c9c9c', '#666', '#d0d0d0', '#585858'], .6, 1.9, .75); const t = tex(c, [1, 1], { srgb: false }); t.repeat.set(1, 1); TX.detail = t; }
  // φύλλωμα δέντρων, ανθισμένοι θάμνοι, φύλλο φοίνικα (με διαφάνεια)
  TX.leaves = leafTex(S, 91, ['#2c4a1d', '#365622', '#426428', '#4f732e', '#5d8236', '#6c9040', '#7fa04c'], 900, S / 34, 'rgba(70,104,44,0.02)');
  TX.leafDense = leafTex(S, 23, ['#2a4520', '#335224', '#3d5f29', '#476b2e', '#527834', '#5d853b'], 2600, S / 30, '#2c4521'); TX.leafDense.wrapS = TX.leafDense.wrapT = THREE.RepeatWrapping; TX.leafDense.repeat.set(2, 2);
  TX.flowers = leafTex(S, 37, ['#36561f', '#47692a', '#8f2b68', '#b03780', '#c84590', '#d95fa5', '#e884bc'], 800, S / 38, 'rgba(150,60,110,0.02)');
  { const w = 256, h = 64, c = canvas(w, h), x = c.getContext('2d'), R3 = rng(5); x.fillStyle = 'rgba(64,100,42,0.02)'; x.fillRect(0, 0, w, h); x.lineCap = 'round';
    for (let i = 0; i < 52; i++) { const u = i / 52, bx = 4 + u * (w - 24), l = (h / 2 - 2) * (1 - u * u * .55) * (.85 + R3() * .15); for (const sg of [-1, 1]) { x.strokeStyle = ['#3f6a2a', '#4f7d33', '#5d8c3b', '#6d9a45'][(R3() * 4) | 0]; x.lineWidth = 2.6; x.beginPath(); x.moveTo(bx, h / 2); x.lineTo(bx + 15, h / 2 + sg * l); x.stroke(); } }
    x.strokeStyle = '#8a9a55'; x.lineWidth = 2.2; x.beginPath(); x.moveTo(0, h / 2); x.lineTo(w - 4, h / 2); x.stroke();
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; TX.frond = t; }
  return TX;
}
