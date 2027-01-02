// furn.js — επίπλωση στις θέσεις της κάτοψης Α01 (χρώματα και ακριβείς μορφές ενδεικτικά). LOG: ίδια λίστα για την απόδοση της περιήγησης
import { crown } from './site.js';
export const LOG = [];
const DA = [1, 0, -1, 0], DB = [0, 1, 0, -1];      // κατεύθυνση: 0 = +x, 1 = +z, 2 = −x, 3 = −z
export function furnish(B) {
  LOG.length = 0;
  const bx = (m, a, b, y0, sa, sy, sb, faces = 31, ry = 0) => B.box(m, a, y0 + sy / 2, b, sa, sy, sb, ry, faces), cyl = (m, a, b, r, y0, y1, seg = 16) => { B.cyl(m, a, b, r, y0, y1, seg); B.disc(m, a, y1, b, r, seg); };
  const K = {
    chair(a, b, dir, m = 'seatG', k = 'office') { const da = DA[dir], db = DB[dir]; bx(m, a, b, .42, .46, .06, .46); bx(m, a - da * .21, b - db * .21, .48, da ? .05 : .44, .42, db ? .05 : .44); if (k === 'office') { bx('furnD', a, b, .04, .05, .38, .05, 15); bx('furnD', a, b, .02, .5, .03, .07); bx('furnD', a, b, .02, .07, .03, .5); } else for (const i of [-.19, .19]) for (const j of [-.19, .19]) bx('furnD', a + i, b + j, 0, .03, .42, .03, 15); },
    stool(a, b, h = .66, r = .25) { cyl('furnD', a, b, .03, 0, h - .05, 8); cyl('furnD', a, b, .2, 0, .02, 14); cyl('seatY', a, b, r * .8, h - .06, h, 16); },
    pouf(a, b, r, m, h = .44) { cyl(m, a, b, r, .02, h, 20); }, rstool(a, b, r, m) { cyl(m, a, b, r, .02, .46, 18); },
    desk(a, b, sa, sb) { bx('furn', a, b, .70, sa, .035, sb, 63); const L = sa >= sb; for (const s of [-1, 1]) L ? bx('furnD', a + s * (sa / 2 - .05), b, 0, .04, .7, sb - .1, 15) : bx('furnD', a, b + s * (sb / 2 - .05), 0, sa - .1, .7, .04, 15); },
    monitor(a, b, dir) { const da = DA[dir], db = DB[dir]; bx('screen', a, b, .86, da ? .03 : .54, .32, db ? .03 : .54, 63); bx('furnD', a, b, .735, .06, .13, .06, 15); },
    screen(a, b, sa, sb, y0 = .72, h = .48, m = 'feltB') { bx(m, a, b, y0, sa, h, sb, 63); },
    cab(a, b, sa, sb, h, m = 'furn') { bx(m, a, b, .05, sa, h - .05, sb); bx('furnD', a, b, 0, sa - .04, .05, sb - .04, 15); const L = sa >= sb, n = Math.max(1, Math.round((L ? sa : sb) / .9)); for (let i = 1; i < n; i++) L ? bx('furnD', a - sa / 2 + sa * i / n, b, .06, .008, h - .07, sb + .008, 15) : bx('furnD', a, b - sb / 2 + sb * i / n, .06, sa + .008, h - .07, .008, 15); },
    rtable(a, b, r, h = .74, m = 'furnW') { cyl('furnD', a, b, .04, 0, h - .03, 8); cyl('furnD', a, b, r * .55, 0, .02, 16); cyl(m, a, b, r, h - .035, h, 28); },
    armchair(a, b, dir, m = 'seatT', w = .9) { const da = DA[dir], db = DB[dir]; bx(m, a, b, .1, da ? .75 : w, .32, db ? .75 : w); bx(m, a - da * .31, b - db * .31, .42, da ? .16 : w, .4, db ? .16 : w); for (const s of [-1, 1]) bx(m, a + db * s * (w / 2 - .07), b + da * s * (w / 2 - .07), .42, da ? .7 : .13, .2, db ? .7 : .13); },
    chairR(a, b, t, m = 'seatY') { bx(m, a, b, .42, .46, .06, .46, 31, -t); bx(m, a + Math.cos(t) * .21, b + Math.sin(t) * .21, .48, .05, .4, .44, 31, -t); for (const i of [-.17, .17]) for (const j of [-.17, .17]) bx('furnD', a + i, b + j, 0, .03, .42, .03, 15); },
    conn(a, b, sa, sb) { bx('furnW', a, b, .7, sa, .035, sb, 63); },
    visitor(a, b, dir, m = 'seatT') { K0.armchair(a, b, dir, m, .6); },
    sofa(a, b, dir, L, m = 'seatT') { const da = DA[dir], db = DB[dir]; bx(m, a, b, .1, da ? .8 : L, .32, db ? .8 : L); bx(m, a - da * .32, b - db * .32, .42, da ? .16 : L, .4, db ? .16 : L); for (const s of [-1, 1]) bx(m, a + db * s * (L / 2 - .08), b + da * s * (L / 2 - .08), .42, da ? .75 : .15, .2, db ? .75 : .15); },
    booth(a, b, open) { for (const s of [-1, 1]) { bx('feltT', a + s * 1.13, b, .05, .09, 1.35, 1.6); bx('seatT', a + s * .8, b, .1, .6, .34, 1.5); } bx('feltT', a, b - open * .76, .05, 2.35, 1.35, .09); bx('furnW', a, b - open * .12, .7, .74, .04, 1.15, 63); bx('furnD', a, b - open * .12, 0, .08, .7, .08, 15); },
    pod(a, b, dir) { const s = DB[dir]; bx('furnD', a, b, 0, 1.02, .08, 1.02); bx('podW', a, b, 2.14, 1.02, .1, 1.02, 63); for (const i of [-1, 1]) bx('podW', a + i * .48, b, .08, .06, 2.06, 1.02); bx('feltB', a, b - s * .48, .08, .9, 2.06, .05); bx('glassIn', a, b + s * .49, .08, .9, 2.06, .02); bx('furnW', a, b - s * .28, .95, .88, .04, .34, 63); K0.stool(a, b + s * .12, .66, .2); },
    rack(a, b, sa, sb) { bx('feltG', a, b, .18, sa, 1.35, sb); const L = sa > sb, e = (L ? sa : sb) / 2 - .2; for (const s of [-1, 1]) L ? bx('furnD', a + s * e, b, 0, .05, .18, .5) : bx('furnD', a, b + s * e, 0, .5, .18, .05); },
    bays(x, z0, n, p) { bx('furnW', x + .375, z0 + n * p / 2, .7, .75, .04, n * p, 63); for (let i = 0; i <= n; i++) bx('feltT', x + .75, z0 + i * p, .02, 1.5, 1.45, .1); },
    lounge(a, b, rot, m = 'seatY') { bx(m, a, b, .1, .62, .32, .62, 31, rot); bx(m, a - Math.cos(rot) * .3, b + Math.sin(rot) * .3, .4, .14, .5, .62, 31, rot); },
    hex(a, b) { const P = Array.from({ length: 6 }, (_, i) => [a + .59 * Math.cos(i * Math.PI / 3), b + .59 * Math.sin(i * Math.PI / 3)]); B.prism(P, .7, .74, 'furnW', 'furnW', { bottom: 'furnW' }); for (const i of [1, 4]) bx('furnD', P[i][0] * .8 + a * .2, P[i][1] * .8 + b * .2, 0, .05, .7, .05, 15); for (const i of [0, 3]) bx('furnD', P[i][0] * .8 + a * .2, P[i][1] * .8 + b * .2, 0, .05, .7, .05, 15); },
    trap(a, b, rot, m) { const c = Math.cos(rot), s = Math.sin(rot), P = [[-.34, .28], [.34, .28], [.2, -.3], [-.2, -.3]].map(([u, v]) => [a + u * c - v * s, b + u * s + v * c]); B.prism(P, .02, .43, m, m); },
    organic(P) { B.prism(P, .7, .74, 'furnW', 'furnW', { bottom: 'furnW' }); const x = P.reduce((s, p) => s + p[0], 0) / P.length, z = P.reduce((s, p) => s + p[1], 0) / P.length; for (const k of [0, .5]) for (const q of [P[0], P[Math.floor(P.length / 2)]]) ; for (const d of [-.45, .45]) bx('furnD', x + d * .45, z + d, 0, .08, .7, .08, 15); },
    long(a, b, sa, sb) { bx('limeY', a, b, .7, sa, .05, sb, 63); for (const s of [-1, 0, 1]) bx('limeG', a, b + s * (sb / 2 - .04), 0, sa - .08, .7, .05, 15); },
    counter(a, b, sa, sb, m = 'furn') { bx(m, a, b, .1, sa, .78, sb, 15); bx('furnD', a, b, 0, sa - .06, .1, sb - .06, 15); bx('topL', a, b, .88, sa + .02, .035, sb + .02, 63); },
    sink(a, b) { bx('steelS', a, b, .915, .8, .006, .42); bx('steelS', a, b - .2, .92, .03, .26, .03, 15); }, hob(a, b) { bx('screen', a, b, .915, .5, .008, .56); },
    wallcab(a, b, sa, sb) { bx('furnW', a, b, 1.5, sa, .7, sb, 63); }, fridge(a, b) { bx('steelS', a, b, 0, .62, 1.95, .62); },
    lockers(x0, x1, z0, z1, h) { bx('tealL', (x0 + x1) / 2, (z0 + z1) / 2, .1, x1 - x0, h - .1, z1 - z0); const n = 8, k = 6; for (let i = 0; i < n; i++) for (let j = 0; j < k; j++) { const z = z0 + (z1 - z0) * (i + .5) / n, y = .14 + (h - .16) * (j + .5) / k, open = (i * 3 + j * 5) % 7 === 0; bx(['tealA', 'tealB', 'tealC'][Math.min(2, Math.floor(i / 2.7))], x0 - .008, z, y - (h - .16) / k / 2 + .01, .016, (h - .16) / k - .02, (z1 - z0) / n - .02); } },
    bench(a, b, sa, sb) { for (let i = -3; i <= 3; i++) bx('furnW', a + i * sa / 7.2, b, .41, sa / 9, .04, sb, 63); for (const s of [-.4, 0, .4]) bx('furnD', a, b + s * sb, 0, sa - .06, .41, .05, 15); },
    shelves(a, b, sa, sb) { for (const h of [.5, 1.0, 1.5, 2.0]) bx('furnW', a, b, h, sa, .035, sb, 63); }, rug(a, b, sa, sb) { bx('rug', a, b, .007, sa, .012, sb); },
    board(a, b, L, dir) { const da = DA[dir]; bx('screen', a, b, 1.0, da ? .06 : L, L * .5625, da ? L : .06, 63); }, lectern(a, b, sa, sb) { K0.desk(a, b, sa, sb); },
    plant(a, b, r = .42, h = 1.3) { cyl('pot', a, b, .2, 0, .42, 14); B.blob('leafCore', a, h * .72, b, r * .6, h * .3, r * .6, Math.round(a * 7 + b * 3) + 2, 1, .2); crown(B, 'leafA', [a, h * .72, b], r, 1.1, 10, Math.round(a * 7 + b * 3)); },
    wc(a, b, d) { const da = DA[d], db = DB[d]; bx('porc', a - da * .26, b - db * .26, .38, da ? .18 : .4, .42, db ? .18 : .4); bx('porc', a + da * .06, b + db * .06, .02, da ? .5 : .36, .38, db ? .5 : .36); }, urinal(a, b) { bx('porc', a, b, .55, .34, .65, .28, 63); },
    basin(a, b, d) { bx('porc', a, b, .72, DA[d] ? .42 : .5, .14, DA[d] ? .5 : .42, 63); bx('mirror', a - DA[d] * .2, b - DB[d] * .2, 1.15, DA[d] ? .02 : .45, .7, DA[d] ? .45 : .02, 63); }, shower(a, b) { bx('porc', a, b, 0, .8, .06, .65); bx('steelS', a - .36, b, .9, .03, 1.2, .03, 15); },
    couch(a, b) { bx('furnD', a, b, 0, 1.5, .5, .45, 15); bx('feltT', a, b, .5, 1.9, .14, .68, 63); }, printer(a, b) { bx('furn', a, b, 0, .7, .78, .62); bx('furnD', a, b, .78, .58, .32, .54); },
  }, K0 = K, F = new Proxy({}, { get: (_, k) => (...a) => { LOG.push([k, ...a]); K[k](...a); } });
  // 1 Γραφείο
  F.visitor(.52, .95, 0); F.visitor(1.5, .58, 1); F.rtable(.88, .48, .27, .5); F.plant(.65, 1.7); for (const z of [1.4, 2.16]) F.desk(4.82, z, 1.5, .74); F.chair(4.87, .78, 1); F.chair(4.87, 2.78, 3); F.screen(4.78, 1.78, 1.55, .035); F.screen(3.97, 1.78, .035, 1.6); F.monitor(4.95, 1.55, 3); F.monitor(4.95, 2.02, 1);
  for (const x of [1.24, 2.0]) F.desk(x, 3.36, .74, 1.5); F.chair(.62, 3.4, 0); F.chair(2.62, 3.4, 2); F.screen(1.62, 3.3, .035, 1.6); F.screen(1.62, 2.52, 1.6, .035); F.monitor(1.38, 3.45, 2); F.monitor(1.86, 3.45, 0); F.cab(3.74, 3.92, 1.8, .4, 1.2);
  // 2 Γραφείο
  for (const x of [7.77, 8.58]) F.desk(x, 1.13, .8, 1.8); F.chair(7.08, .78, 0); F.chair(9.27, .78, 2); F.screen(8.17, 1.13, .035, 1.8); F.screen(8.17, 2.05, 1.65, .035); F.monitor(7.94, .85, 2); F.monitor(8.4, .85, 0); F.visitor(6.1, 2.05, 0); F.visitor(10.3, 2.05, 2); F.cab(8.22, 3.92, 2.8, .4, 1.2);
  // 3 Αίθουσα διδασκαλίας
  F.board(2.67, 4.27, 2.1, 1); F.lectern(2.62, 5.55, 1.5, .72); for (const x of [.83, 1.65, 2.45, 3.27, 4.07]) for (const z of [6.95, 8, 9.07, 10.13, 11.2, 12.25]) F.chair(x, z, 3, 'seatT', 'guest');
  // 4 Φουαγιέ
  F.long(6.07, 6.37, .8, 4.28); for (const z of [4.9, 5.68, 6.55, 7.32, 8.1]) F.chair(6.72, z, 2, 'seatG'); F.cab(8.18, 4.42, 1.86, .4, 1.2); F.plant(9.55, 4.85); F.plant(7.05, 8.95); F.plant(9.05, 13, .38);
  F.organic([[7.95, 5.86], [8.35, 5.74], [8.7, 5.86], [9.0, 6.2], [9.3, 6.8], [9.48, 7.3], [9.38, 7.62], [8.95, 7.72], [8.55, 7.6], [8.25, 7.25], [7.92, 6.7], [7.76, 6.25]]); F.rstool(8.95, 5.62, .2, 'seatY'); F.rstool(7.55, 6.28, .22, 'seatT'); F.rstool(9.72, 7.45, .22, 'seatY'); F.rstool(8.5, 7.95, .2, 'seatT');
  [[9.92, 8.9, 'seatT'], [9.2, 9.65, 'seatY'], [10.08, 9.68, 'seatL'], [8.17, 10.17, 'seatY'], [8.6, 10.95, 'seatT'], [9.75, 13.1, 'seatL']].forEach(([x, z, m]) => F.pouf(x, z, .28, m)); F.cab(6.0, 12, .5, 2.45, .75, 'furnW'); F.shelves(10.92, 9.8, .28, 1.72); F.printer(11.17, 12.66);
  // 5 Κουζίνα
  F.counter(12.9, 3.33, 3.1, .58); F.counter(11.57, 4.83, .6, 2.42); F.counter(12.8, 6.34, 3.06, .6, 'furnW'); F.sink(13.5, 3.33); F.hob(11.57, 4.42); F.wallcab(11.45, 4.75, .34, 2.5); for (const x of [12.02, 12.65, 13.27, 13.93]) F.stool(x, 6.95);
  // 6 Εστίαση
  F.rtable(13.2, 9.57, .8); for (let i = 0; i < 6; i++) { const t = i * Math.PI / 3; F.chairR(13.2 + 1.02 * Math.cos(t), 9.57 + 1.02 * Math.sin(t), t); } F.pod(12.62, 12.67, 3); F.pod(13.72, 12.67, 3); F.bench(15.47, 8.97, .36, 3.3); F.lockers(15.72, 16.36, 7.28, 10.66, 2.1);
  // 11 Συνεδριάσεις και προσωπικό
  F.rtable(17.3, 5.1, .5); F.rtable(19.36, 5.1, .5); F.rtable(21.45, 5.1, .5); F.conn(18.33, 5.1, 1.3, .86); F.conn(20.4, 5.1, 1.3, .86); for (const x of [18.32, 19.34, 20.37]) { F.chair(x, 4.25, 1); F.chair(x, 5.98, 3); } F.visitor(17.35, 4.32, 1); F.visitor(16.5, 4.98, 0); F.visitor(17.15, 5.9, 3); F.visitor(21.35, 4.32, 1); F.visitor(21.6, 5.9, 3);
  F.cab(15.81, 6.06, .44, 1.78, 1.2); F.cab(22.56, 5.02, .44, 3.6, 2.0); F.rug(21.2, 1.97, 1.45, 1.97); F.sofa(21.15, .58, 1, 1.5, 'seatT'); F.sofa(22.26, 1.97, 2, 2.1, 'seatT'); F.rtable(21, 1.55, .25, .5); F.rtable(21.22, 2.05, .4, .38); F.plant(22.4, .5, .3, .9); F.plant(15.95, 3.5); F.plant(21.95, 6.55, .36);
  // 7, 8 Γραφεία
  F.cab(11.72, 13.66, .9, .44, 1.2); F.cab(14.81, 13.66, .9, .44, 1.2); F.visitor(12.75, 13.95, 1); F.visitor(13.6, 13.95, 1); for (const x of [12.78, 13.6]) F.desk(x, 16.1, .8, 1.78); F.desk(11.87, 16.71, 1, .6); F.desk(14.5, 16.71, 1, .6); F.chair(12.05, 15.85, 0); F.chair(14.35, 15.85, 2); F.screen(13.19, 16.1, .035, 1.78); F.monitor(12.95, 15.9, 2); F.monitor(13.43, 15.9, 0);
  for (const z of [27.07, 27.88]) F.desk(12.28, z, 1.78, .8); F.desk(11.67, 26.17, .6, 1); F.desk(11.67, 28.78, .6, 1); F.chair(12.55, 26.3, 1); F.chair(12.55, 28.68, 3); F.screen(12.28, 27.48, 1.78, .035); F.screen(13.19, 27.48, .035, 1.6); F.monitor(12.5, 27.28, 3); F.monitor(12.5, 27.68, 1); F.visitor(13.45, 26.15, 2); F.visitor(13.45, 28.85, 2); F.plant(14.8, 27.5, .36);
  // 9 Χώροι συναντήσεων και εργασίας
  F.bays(16.67, 15.62, 7, 1.4); for (let i = 0; i < 7; i++) F.chair(17.72, 16.32 + 1.4 * i, 2, 'seatG'); F.booth(24.78, 15.82, 1); F.booth(24.64, 24.38, -1); F.lounge(25.72, 17.42, 2.4); F.lounge(25.72, 22.72, -2.4); F.rack(25.45, 18.22, 1.68, .34); F.rack(25.45, 21.92, 1.68, .34); F.rack(22.65, 19.3, .34, 1.6); F.rack(22.65, 20.94, .34, 1.6);
  F.hex(24.35, 19.85); F.hex(25.24, 20.37); F.chair(24.28, 18.98, 1, 'seatY'); F.chair(25.35, 19.45, 1, 'seatY'); F.chair(24.2, 20.8, 3, 'seatY'); F.chair(25.25, 21.28, 3, 'seatY'); [[20.35, 19.35, .4, 'seatT'], [21.22, 19.05, 2.2, 'seatY'], [21.62, 18.72, 5.2, 'seatT'], [21, 20.42, 1.2, 'seatL'], [20.75, 21.2, 3.3, 'seatY'], [21.5, 21.68, .3, 'seatT']].forEach(a => F.trap(...a));
  F.armchair(23.8, 26.4, 1); F.armchair(24.92, 26.4, 1); F.rtable(25.8, 26.4, .25, .5); F.sofa(25.68, 27.55, 2, 1.5, 'seatL'); F.sofa(24.35, 28.72, 3, 2.1, 'seatL'); F.rug(24.4, 27.55, 1.9, 1.5); F.rtable(24.05, 27.38, .25, .5); F.rtable(24.55, 27.62, .4, .38); F.plant(25.9, 28.8, .34); F.plant(19.1, 28.55, .38); F.plant(19.95, 28.6); F.plant(22.35, 14.98, .3, 1); F.plant(22.8, 15.35); F.plant(15.95, 11.4); F.plant(15.78, 14.1, .3, 1); F.pod(16.45, 28.65, 3); F.pod(18.02, 28.65, 3);
  // 10 Εκδηλώσεις
  F.cab(19.75, 7.6, 6.5, .58, .85); F.cab(24.15, 14.15, 3.9, .58, .85); F.board(16.53, 10, 2.1, 0); F.lectern(17.85, 10.22, .72, 1.5); for (const x of [19.7, 20.95, 22.25, 23.55, 24.7]) for (const z of [8.72, 9.5, 10.25, 11, 11.75, 12.5]) F.chair(x, z, 2, 'seatT', 'guest');
  // 12, 13 (ενδεικτικά)
  F.visitor(24.6, 6.55, 3); F.visitor(25.4, 6.55, 3); F.couch(25.2, 3.42); F.desk(24.9, 4.66, 1.2, .46); F.chair(24.9, 4.25, 1);
  // χώροι υγιεινής
  F.wc(11.72, 17.82, 0); F.basin(14.3, 18.37, 3); for (const x of [12.8, 13.82, 14.82]) { F.wc(x, 19.12, 1); F.wc(x, 25.08, 3); } F.shower(11.7, 19.06); F.shower(11.7, 25.13); for (const x of [12.17, 12.87, 13.57]) F.basin(x, 21.73, 3); for (const x of [13.37, 14.07]) F.basin(x, 22.31, 1); for (const x of [11.55, 12.12, 12.7]) F.urinal(x, 22.22);
}
