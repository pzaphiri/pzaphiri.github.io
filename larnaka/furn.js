// furn.js — ενδεικτική επίπλωση ανά χώρο, στις θέσεις που δείχνουν οι κατόψεις (πάγκοι, σκαμπό, κερκίδες, θρανία, γραφεία)
import { W, WR } from './core.js';
import { crown } from './site.js';
const FR = { m: { P: (a, b) => [a, b], ry: 0 }, w: { P: (a, b) => W(a, b), ry: WR } };
const DA = [1, 0, -1, 0], DB = [0, 1, 0, -1];      // κατεύθυνση: 0 = +a, 1 = +b, 2 = −a, 3 = −b

export function furnish(B, lim, zone) {
  let fr = 'm', y = 0;
  const room = (f, yy, a, b) => { fr = f; y = yy; const p = FR[f].P(a, b); lim(zone(p[0], p[1])); };
  const bx = (m, a, b, y0, sa, sy, sb, faces = 31) => { const p = FR[fr].P(a, b); B.box(m, p[0], y + y0 + sy / 2, p[1], sa, sy, sb, FR[fr].ry, faces); };
  const bxr = (m, a, b, y0, sa, sy, sb, rot) => { const p = FR[fr].P(a, b); B.box(m, p[0], y + y0 + sy / 2, p[1], sa, sy, sb, FR[fr].ry - rot, 31); };
  const cyl = (m, a, b, r, y0, y1, seg = 10, top = m) => { const p = FR[fr].P(a, b); B.cyl(m, p[0], p[1], r, y + y0, y + y1, seg); if (top) B.disc(top, p[0], y + y1, p[1], r, seg); };
  const chair = (a, b, dir, m = 'seatG') => {
    const da = DA[dir], db = DB[dir];
    bx(m, a, b, .40, .44, .06, .44); bx(m, a - da * .21, b - db * .21, .46, da ? .05 : .44, .42, db ? .05 : .44);
    bx('furnD', a, b, .02, .05, .38, .05, 15); bx('furnD', a, b, 0, .4, .025, .4);
  };
  const seat = (a, b, y0, dir, m = 'seatB') => {      // σταθερό κάθισμα αμφιθεάτρου
    const da = DA[dir], db = DB[dir];
    bx(m, a, b, y0 + .38, da ? .46 : .5, .08, da ? .5 : .46); bx(m, a - da * .25, b - db * .25, y0 + .4, da ? .07 : .5, .5, db ? .07 : .5); bx('furnD', a - da * .08, b - db * .08, y0, da ? .3 : .06, .38, db ? .3 : .06, 15);
  };
  const stool = (a, b, h = .62) => { bx('furnD', a, b, 0, .05, h - .05, .05, 15); cyl('seatG', a, b, .17, h - .05, h, 8); };
  const desk = (a, b, sa, sb, m = 'furn') => { bx(m, a, b, .70, sa, .04, sb, 63); if (sa >= sb) { bx('furnD', a - sa / 2 + .04, b, 0, .04, .70, sb - .1, 15); bx('furnD', a + sa / 2 - .04, b, 0, .04, .70, sb - .1, 15); } else { bx('furnD', a, b - sb / 2 + .04, 0, sa - .1, .70, .04, 15); bx('furnD', a, b + sb / 2 - .04, 0, sa - .1, .70, .04, 15); } };
  const monitor = (a, b, dir) => { const da = DA[dir], db = DB[dir]; bx('screen', a, b, .86, da ? .03 : .52, .32, db ? .03 : .52, 63); bx('furnD', a, b, .74, .06, .12, .06, 15); };
  const labBench = (a, b, sa, sb, sinks = []) => { bx('bench', a, b, 0, sa, .86, sb, 15); bx('top', a, b, .86, sa + .06, .04, sb + .06); for (const s of sinks) { bx('steelS', s[0], s[1], .9, .45, .012, .4); bx('steelS', s[0], s[1], .9, .03, .28, .03, 15); } };
  const hood = (a, b, dir, L = 1.5) => { const da = DA[dir], db = DB[dir]; bx('furn', a, b, 0, da ? .85 : L, 2.3, db ? .85 : L); bx('glassD', a + da * .43, b + db * .43, 1.0, da ? .02 : L - .2, .9, db ? .02 : L - .2, 63); bx('furnD', a + da * .43, b + db * .43, .88, da ? .03 : L - .1, .06, db ? .03 : L - .1, 63); };
  const fridge = (a, b) => bx('furn', a, b, 0, .64, 1.9, .64);
  const cabinet = (a, b, sa, sb) => bx('seatY', a, b, 0, sa, 1.9, sb);
  const rtable = (a, b, r = .5, m = 'furnW') => { bx('furnD', a, b, 0, .07, .70, .07, 15); cyl(m, a, b, r, .70, .74, 14); };
  const armchair = (a, b, dir, m = 'seatY') => { const da = DA[dir], db = DB[dir]; bx(m, a, b, .12, .72, .3, .72); bx(m, a - da * .3, b - db * .3, .42, da ? .14 : .72, .38, db ? .14 : .72); bx(m, a + db * .31, b + da * .31, .42, da ? .6 : .1, .18, db ? .6 : .1); bx(m, a - db * .31, b - da * .31, .42, da ? .6 : .1, .18, db ? .6 : .1); bx('furnD', a, b, 0, .6, .12, .6, 15); };
  const sofa = (a, b, dir, L = 1.8, m = 'seatB') => { const da = DA[dir], db = DB[dir]; bx(m, a, b, .12, da ? .8 : L, .3, db ? .8 : L); bx(m, a - da * .33, b - db * .33, .42, da ? .16 : L, .4, db ? .16 : L); bx('furnD', a, b, 0, da ? .7 : L - .1, .12, db ? .7 : L - .1, 15); };
  const tset = (a, b, m = 'seatG', r = .5) => { rtable(a, b, r); chair(a - r - .28, b, 0, m); chair(a + r + .28, b, 2, m); chair(a, b - r - .28, 1, m); chair(a, b + r + .28, 3, m); };
  const flight = (a0, b0, a1, b1, w, y0, y1, n) => { const along = Math.abs(a1 - a0) > Math.abs(b1 - b0); for (let i = 0; i < n; i++) { const t = (i + .5) / n, h = (y1 - y0) * (i + 1) / n; bx('ffc', a0 + (a1 - a0) * t, b0 + (b1 - b0) * t, y0 + h - .17, along ? Math.abs(a1 - a0) / n + .01 : w, .17, along ? w : Math.abs(b1 - b0) / n + .01, 63); } };
  const plant = (a, b, r = .45) => { bx('ffc', a, b, 0, .6, .5, .6); const p = FR[fr].P(a, b), sd = Math.round(a * 7 + b * 3) + 2; B.blob('leafCore', p[0], y + .5 + r * .75, p[1], r * .6, r * .6, r * .6, sd, 1, .2); crown(B, 'leafA', [p[0], y + .5 + r * .75, p[1]], r, .9, 10, sd * 7); };
  const drain = (a, b, sa, sb) => bx('frame', a, b, .013, sa, .008, sb, 16);

  // ================= ΙΣΟΓΕΙΟ =================
  // Εργαστήρια 1 και 2: δεξαμενές θαλασσινού νερού και ενυδρεία
  room('m', 0, -30, 5);
  for (const cx of [-30.4, -27.4, -24.4]) { cyl('bench', cx, 2.45, .85, 0, 1.4, 16, null); cyl('tank', cx, 2.45, .8, 1.3, 1.31, 16); bx('steelS', cx, 6.75, 0, 1.9, .55, 4.4); bx('pebble3', cx, 6.75, .55, 1.8, .04, 4.3); bx('tank', cx, 6.75, .55, 1.9, .7, 4.4, 63); for (const [da, db, sa, sb] of [[-.96, 0, .05, 4.46], [.96, 0, .05, 4.46], [0, -2.21, 1.96, .05], [0, 2.21, 1.96, .05]]) bx('frame', cx + da, 6.75 + db, 1.22, sa, .05, sb, 63); }
  drain(-31.95, 9.6, .2, 14.5); drain(-25.85, 9.6, .2, 14.5); drain(-19.7, 13.6, .2, 7);
  // Αίθουσα διαλέξεων με πτυσσόμενες κερκίδες (8 σειρές, ανεβαίνουν προς τα δυτικά)
  for (let i = 0; i < 8; i++) { const x = -21.3 + .95 * i, h = 2.1 - .3 * i; if (h > 0) bx('carpet', x, 5.5, 0, .95, h, 7.7); for (let j = 0; j < 10; j++) seat(x - .1, (j < 5 ? 3.2 : 3.3) + .5 * j, h, 0, 'seatB'); }
  bx('wood', -11.3, 5.55, 0, 1.9, .3, 2.5); bx('board', -10.47, 5.5, 1.3, .04, 2.2, 3.6, 63);
  // Μηχανοστάσιο
  bx('steelS', -14.4, 13.3, 0, 3.2, 1.7, 1.5); bx('seatB', -11.8, 13.2, 0, 1.2, .9, .8); cyl('bench', -15.3, 16.3, .7, 0, 2.1, 14); cyl('bench', -13.6, 16.3, .7, 0, 2.1, 14); bx('steelS', -13.2, 16.3, 2.2, 4.6, .16, .16, 63); bx('steelS', -14.4, 14.6, 1.7, .5, .5, 1.6, 63);
  // Κεντρικό κτίριο
  room('m', 0, 8, 14);
  labBench(7.8, 15.05, 8.8, 1.1, [[4.1, 15.05], [7.8, 15.05], [11.5, 15.05]]);
  for (let i = 0; i < 10; i++) { stool(4.45 + .74 * i, 14.15); stool(4.45 + .74 * i, 15.95); }
  hood(6.35, 12.15, 1); hood(7.9, 12.15, 1); for (const a of [9.05, 9.72, 10.39]) fridge(a, 12.05); drain(8.1, 13.55, 9.8, .18);
  for (const b of [12.6, 14.3, 16.2]) cabinet(.5, b, .5, 1.1); bx('steelS', 1.85, 14.6, 0, .4, 2.0, 4.6);
  desk(15.9, 15.3, 1.6, .75, 'furnW'); chair(15.9, 15.95, 3); monitor(15.9, 15.1, 1); bx('furn', 17.02, 13.4, 0, .4, 2.0, 2.4);
  bx('furn', 5.75, 7.8, 0, .6, .9, 2.8); bx('top', 5.75, 7.8, .9, .64, .03, 2.84);
  for (const a of [8.4, 9.15, 9.9]) bx('screen', a, 8.2, 0, .6, 2.0, 1.0); bx('furnD', 10.25, 4.3, 0, .4, 2.1, 4.0);
  // κλιμακοστάσιο 1 (δύο σκέλη ανά όροφο) και θάλαμος ανελκυστήρα
  { const L = 11.62, R = 13.22, n0 = 2.5, n1 = 5.3; flight(L, n1, L, n0, 1.25, 0, 1.5, 9); flight(R, n0, R, n1, 1.25, 1.5, 3, 9); flight(L, n1, L, n0, 1.25, 3, 4.5, 9); flight(R, n0, R, n1, 1.25, 4.5, 6, 9); flight(L, n1, L, n0, 1.25, 6, 8.1, 12); flight(R, n0, R, n1, 1.25, 8.1, 10.15, 12);
    for (const yy of [1.5, 4.5, 8.1]) bx('ffc', 12.42, 2.05, yy - .17, 2.85, .17, .9, 63); bx('steelS', 12.45, 8.4, 0, 1.7, 2.3, 1.5); }
  // Student's Hub
  room('m', 0, 24, 8);
  bx('furnW', 19.0, 14.2, 0, .8, 1.05, 3.6); bx('board', 19.0, 14.2, 1.05, .92, .04, 3.72); chair(18.1, 13.4, 0); chair(18.1, 15.0, 0); monitor(18.85, 13.4, 0); monitor(18.85, 15.0, 0);
  { let p0 = null; for (let i = 0; i <= 16; i++) { const t = i / 16, p = [23.2 + 1.9 * Math.sin(2 * Math.PI * t), 4.0 + 6.6 * t]; if (p0) { const c = [(p[0] + p0[0]) / 2, (p[1] + p0[1]) / 2], l = Math.hypot(p[0] - p0[0], p[1] - p0[1]), r = Math.atan2(p[1] - p0[1], p[0] - p0[0]); bxr('seatB', c[0], c[1], .1, l + .12, .32, 1.1, r); bxr('seatG', c[0], c[1], .42, l + .12, .36, .16, r); bxr('furnD', c[0], c[1], 0, l, .1, .9, r); } p0 = p; } }
  tset(18.9, 6.7, 'seatY'); tset(18.9, 9.0, 'seatY');
  sofa(19.0, 2.75, 1); armchair(17.95, 4.2, 0, 'seatB'); armchair(20.05, 4.2, 2, 'seatB'); bx('furnW', 19.0, 4.2, 0, .8, .36, .5);
  for (const [a, b, d] of [[23.3, 2.9, 1], [24.4, 2.9, 1], [26.0, 4.8, 2], [26.7, 5.8, 2], [26.6, 7.7, 2], [27.3, 8.7, 2], [24.4, 10.9, 3], [25.5, 11.5, 3]]) armchair(a, b, d);
  rtable(24.9, 5.5, .4); rtable(25.4, 8.4, .4); rtable(24.9, 12.3, .4);
  for (const [a, b] of [[20.5, 11.2], [29.2, 13.6], [22.2, 16.9]]) plant(a, b, .55);
  // Πτέρυγα: αίθουσες διδασκαλίας 1 και 2
  for (const u0 of [7.2, 14.3]) {
    room('w', 0, u0 + 3, 4);
    for (let r = 0; r < 5; r++) { const v = .9 + 1.15 * r; bx('furnW', u0 + 3.4, v + .42, .68, 4.9, .04, .34, 63); bx('furnD', u0 + 1.0, v + .42, 0, .04, .68, .3, 15); bx('furnD', u0 + 5.8, v + .42, 0, .04, .68, .3, 15); for (let j = 0; j < 8; j++) chair(u0 + 1.3 + .6 * j, v, 1, 'seatB'); }
    desk(u0 + 1.6, 7.25, 1.5, .7, 'furnW'); chair(u0 + 1.6, 7.85, 3); bx('board', u0 + 4.2, 8.4, 1.0, 3.4, 1.25, .04, 63);
  }
  // Αμφιθέατρο: 7 σειρές από τη σκηνή (+2,45) έως το πίσω επίπεδο (+4,45)
  room('w', 0, 35, 5);
  bx('parquet', 39.9, 4.75, 0, 5.4, .45, 9.0); bx('carpet', 29.05, 4.75, 0, .9, 2.45, 9.0);
  for (let k = 1; k <= 7; k++) { const a = 37.2 - (k - .5) * 1.1, h = .45 + k * 2 / 7; bx('carpet', a, 4.75, 0, 1.1, h, 9.0); for (let j = 0; j < 12; j++) seat(a - .12, 1.5 + .58 * j, h, 0, 'seatB'); }
  bx('board', 42.5, 4.75, 1.5, .04, 2.6, 4.8, 63); bx('furnW', 40.8, 2.0, .45, .6, 1.1, .5); bx('carpet', 27.3, 5.45, 0, 2.1, 2.45, 5.8);
  // φουαγιέ προς τη λίμνη
  room('w', 0, 20, 10.5); for (const a of [10.5, 17.6, 24.5, 34, 39.5]) { bx('furnW', a, 10.95, .38, 1.8, .06, .5, 63); bx('furnD', a - .7, 10.95, 0, .06, .38, .44, 15); bx('furnD', a + .7, 10.95, 0, .06, .38, .44, 15); }
  // κλιμακοστάσιο 2 και ανελκυστήρας
  room('w', 0, 33, -3.3);
  { const L = -4.05, R = -2.45, n0 = 31.6, n1 = 35.4; flight(n1, L, n0, L, 1.35, 0, 1.5, 9); flight(n0, R, n1, R, 1.35, 1.5, 3, 9); flight(n1, L, n0, L, 1.35, 3, 4.5, 9); flight(n0, R, n1, R, 1.35, 4.5, 6, 9); flight(n1, L, n0, L, 1.35, 6, 8.1, 12); flight(n0, R, n1, R, 1.35, 8.1, 10.15, 12);
    for (const yy of [1.5, 4.5, 8.1]) bx('ffc', 31.05, -3.25, yy - .17, 1.0, .17, 2.95, 63); bx('steelS', 27.4, -3.3, 0, 1.6, 2.3, 1.9); }
  // Καφετέρια, κουζίνα και τραπεζάκια κάτω από την πτέρυγα
  room('w', 0, 53, 3);
  bx('furnW', 54.3, 2.3, 0, 3.4, 1.05, .7); bx('board', 54.3, 2.3, 1.05, 3.5, .04, .8); bx('bench', 54.5, .6, 0, 4.0, .9, .6); bx('steelS', 56.25, 3.9, 0, .7, 1.3, 1.6);
  tset(50.9, 1.7, 'seatY', .4); tset(50.9, 4.2, 'seatY', .4);
  room('w', 0, 60, 3); bx('bench', 58.6, .55, 0, 3.0, .9, .6); bx('bench', 58.6, 3.0, 0, 2.2, .9, .9); bx('steelS', 62.3, 1.2, 0, 3.0, 1.8, .5); bx('furn', 62.4, 4.5, 0, 3.0, 2.2, 2.0);
  room('w', 0, 55, 8.5);
  for (let i = 0; i < 6; i++) for (let j = 0; j < 2; j++) { const a = 45.5 + 3.4 * i, b = 7.6 + 2.3 * j, m = (i + j) % 2 ? 'seatY' : 'seatB'; bx('furnW', a, b, .70, .8, .04, .8, 63); bx('furnD', a, b, 0, .06, .70, .06, 15); chair(a - .68, b, 0, m); chair(a + .68, b, 2, m); chair(a, b - .68, 1, m); chair(a, b + .68, 3, m); }

  // ================= ΜΕΣΟΠΑΤΩΜΑ =================
  room('m', 3.2, -20, 13);
  for (const cx of [-33.5, -30.5, -27.3, -24.3, -21.1, -18.1, -14.9, -11.9]) { labBench(cx, 13.9, 1.2, 4.6, [[cx, 15.85]]); for (let i = 0; i < 6; i++) { stool(cx - .95, 12.0 + .68 * i); stool(cx + .95, 12.0 + .68 * i); } }
  room('m', 3.0, 5, 5);
  bx('steelS', 5.4, 2.9, 0, 5.0, 1.7, 1.7); bx('steelS', 7.0, 6.4, 0, 4.4, 1.6, 1.8); bx('steelS', 5.2, 4.6, 1.0, .8, .5, 1.8, 63); cyl('red', 1.7, 6.3, .95, 0, 1.8, 14); bx('red', 1.7, 8.4, 0, 1.6, .8, .7);
  room('m', 3.0, 15.8, 14);
  desk(15.8, 13.2, 1.8, .75, 'furnW'); chair(15.8, 13.85, 3); monitor(15.4, 13.0, 1); monitor(16.2, 13.0, 1); desk(15.8, 16.3, 1.8, .75, 'furnW'); chair(15.8, 15.65, 1); monitor(15.8, 16.5, 3); bx('steelS', 1.2, 14.6, 0, 1.4, 1.9, 4.6);

  // ================= ΟΡΟΦΟΣ =================
  room('m', 6, 2, 5);
  for (const [a, b] of [[1.0, 2.15], [2.6, 2.15]]) { desk(a, b, 1.6, .8); chair(a, b - .7, 1); monitor(a, b + .2, 3); desk(a, b + .8, 1.6, .8); chair(a, b + 1.5, 3); monitor(a, b + .6, 1); }
  for (const b of [6.3, 7.9]) { desk(.8, b, .8, 1.6); chair(.1, b, 0); monitor(1.0, b, 2); desk(1.6, b, .8, 1.6); chair(2.3, b, 2); monitor(1.4, b, 0); }
  bx('furn', 3.15, 7.8, 0, .4, 1.2, 3.0);
  desk(7.95, 3.65, 1.0, 2.6, 'furnW'); for (const b of [2.75, 3.35, 3.95, 4.55]) { chair(7.15, b, 0); chair(8.75, b, 2); }
  bx('furn', 14.45, 3.6, 0, .6, .9, 4.0); bx('top', 14.45, 3.6, .9, .64, .03, 4.04); rtable(16.0, 3.4, .45); chair(16.0, 2.7, 1); chair(16.0, 4.1, 3);
  bx('furn', -.6, 11.2, 0, 1.1, 1.05, .7); bx('furn', 2.2, 10.65, 0, 1.6, 2.0, .4);
  desk(.9, 13.5, 1.6, .8, 'furnW'); chair(.9, 14.2, 3); monitor(.9, 13.3, 1); bx('furn', -1.1, 13.5, 0, .45, 1.2, 2.2);
  desk(2.6, 17.9, 2.0, .9, 'furnW'); chair(2.6, 18.65, 3); chair(2.1, 17.15, 1); chair(3.1, 17.15, 1); monitor(3.2, 18.0, 3); rtable(.3, 16.5, .55); chair(.3, 15.7, 1); chair(.3, 17.3, 3); chair(-.5, 16.5, 0); bx('furnW', 4.45, 17.2, 0, .4, 2.0, 3.4);
  desk(8.0, 16.35, 1.2, 4.0, 'furnW'); for (let i = 0; i < 6; i++) { chair(7.05, 14.7 + .66 * i, 0); chair(8.95, 14.7 + .66 * i, 2); } chair(8.0, 13.95, 1); chair(8.0, 18.75, 3); bx('screen', 8.0, 12.22, 1.1, 2.4, 1.3, .05, 63);
  room('m', 6, 16, 16);
  for (const z0 of [14.6, 17.5]) { bx('furn', 16.0, z0, .70, 7.3, .04, 1.2, 63); bx('furnD', 16.0, z0, 0, 7.2, .70, .04, 15); for (let j = 0; j < 7; j++) { const a = 12.9 + 1.03 * j; monitor(a, z0 - .14, 3); monitor(a, z0 + .14, 1); chair(a, z0 - .95, 1); chair(a, z0 + .95, 3); } }
  desk(11.7, 13.0, 1.4, .7, 'furnW'); chair(11.7, 12.45, 1); bx('board', 10.93, 16.0, 1.0, .04, 1.25, 3.4, 63);
  room('m', 6, 23, 15);
  bx('red', 22.05, 12.9, 0, .8, 1.85, .9); bx('seatB', 22.05, 13.9, 0, .8, 1.85, .9); bx('furnD', 22.05, 14.9, 0, .8, 1.85, .9); armchair(23.0, 17.9, 3, 'seatB'); armchair(24.2, 17.7, 3, 'seatB'); rtable(23.6, 16.6, .4); armchair(23.6, 15.5, 1, 'seatY');
  room('m', 6, 8, -1); for (const a of [.2, 4.2, 8.2, 12.2, 16.2]) plant(a, -1.45, .5);
  // Πτέρυγα ορόφου
  room('w', 6, 3, 4);
  for (const a of [2.55, 5.25]) { labBench(a, 3.7, 1.2, 5.4, [[a, 1.4]]); for (let i = 0; i < 6; i++) { stool(a - .95, 1.6 + .85 * i); stool(a + .95, 1.6 + .85 * i); } }
  hood(.1, 3.3, 0); hood(.1, 4.9, 0); cabinet(.0, 7.2, .5, .9); for (const a of [4.95, 5.65, 6.35]) fridge(a, 7.95);
  room('w', 6, 10.7, 4);
  for (let r = 0; r < 4; r++) { const v = 1.2 + 1.2 * r; bx('furnW', 10.7, v + .42, .68, 5.5, .04, .34, 63); bx('furnD', 8.0, v + .42, 0, .04, .68, .3, 15); bx('furnD', 13.4, v + .42, 0, .04, .68, .3, 15); for (let j = 0; j < 9; j++) chair(8.3 + .6 * j, v, 1, 'seatB'); }
  desk(9.0, 7.2, 1.5, .7, 'furnW'); chair(9.0, 7.8, 3); bx('board', 11.4, 8.33, 1.0, 3.4, 1.25, .04, 63);
  room('w', 6, 17.8, 4);
  for (const a of [16.3, 19.0]) { labBench(a, 3.7, 1.2, 5.4, [[a, 1.4]]); for (let i = 0; i < 6; i++) { stool(a - .95, 1.6 + .85 * i); stool(a + .95, 1.6 + .85 * i); } }
  hood(20.8, 2.3, 2); hood(20.8, 3.9, 2); cabinet(20.95, 6.3, .5, .9); for (const a of [19.2, 19.9, 20.6]) fridge(a, 7.95);
  room('w', 6, 24, 6.8); tset(23.0, 6.8, 'seatY', .5); desk(25.3, 6.6, .8, 1.6, 'furnW'); chair(25.95, 6.6, 2); monitor(25.1, 6.6, 0);
  // ανοικτός χώρος μελέτης: πάγκος με σκαμπό προς τη λίμνη και τραπέζια
  room('w', 6, 14, 10.5);
  for (const [a0, a1] of [[.6, 13.4], [15.0, 28.2]]) { bx('furnW', (a0 + a1) / 2, 11.6, 1.0, a1 - a0, .05, .45, 63); for (let a = a0 + .5; a < a1; a += 1.15) { stool(a, 11.05, .74); } for (let a = a0 + .1; a < a1 + .1; a += 2.1) bx('furnD', Math.min(a, a1 - .1), 11.6, 0, .05, 1.0, .4, 15); }
  for (const a of [30.3, 32.8]) for (const b of [.7, 2.9, 7.4, 9.9]) { desk(a, b, 1.3, .75, 'furnW'); chair(a - .32, b - .68, 1, 'seatY'); chair(a + .32, b - .68, 1, 'seatY'); chair(a - .32, b + .68, 3, 'seatY'); chair(a + .32, b + .68, 3, 'seatY'); }
  sofa(8.0, 9.2, 1, 2.2); sofa(20.0, 9.2, 1, 2.2);
  // δωμάτια μελέτης
  for (let i = 0; i < 8; i++) { const u0 = 35.5 + 3.55 * i; room('w', 6, u0 + 1.7, 1.3); desk(u0 + 1.72, 1.3, 1.4, .8, 'furnW'); chair(u0 + 1.37, .62, 1, 'seatG'); chair(u0 + 2.07, .62, 1, 'seatG'); chair(u0 + 1.37, 1.98, 3, 'seatG'); chair(u0 + 2.07, 1.98, 3, 'seatG'); bx('screen', u0 + .12, 1.3, 1.1, .04, .62, 1.05, 63); }
  // εργαστήριο χημείας
  room('w', 6, 40, 8.5);
  for (const b of [7.2, 9.85]) { labBench(40.1, b, 7.0, 1.2, [[36.95, b]]); for (let i = 0; i < 9; i++) { stool(37.2 + .8 * i, b - .95); stool(37.2 + .8 * i, b + .95); } }
  hood(38.2, 5.47, 1); hood(39.8, 5.47, 1); cabinet(36.2, 5.3, .8, .5); cabinet(37.1, 5.3, .8, .5); fridge(35.0, 6.2); fridge(35.0, 6.9);
  // αίθουσα διδασκαλίας πτέρυγας
  room('w', 6, 49, 8.5);
  for (let c = 0; c < 5; c++) { const a = 46 + 1.2 * c; bx('furnW', a + .42, 8.86, .68, .34, .04, 4.5, 63); bx('furnD', a + .42, 6.65, 0, .3, .68, .04, 15); bx('furnD', a + .42, 11.07, 0, .3, .68, .04, 15); for (let j = 0; j < 8; j++) chair(a, 6.9 + .56 * j, 0, 'seatB'); }
  desk(52.5, 8.65, .7, 2.4, 'furnW'); chair(53.1, 8.65, 2); bx('board', 54.5, 8.45, 1.0, .04, 1.25, 4.0, 63);
  // εργαστήριο γενετικής
  room('w', 6, 59, 8.5);
  for (const b of [7.2, 9.85]) { labBench(59.0, b, 6.4, 1.2, [[56.2, b]]); for (let i = 0; i < 8; i++) { stool(56.3 + .8 * i, b - .95); stool(56.3 + .8 * i, b + .95); } }
  hood(60.6, 5.47, 1); hood(62.2, 5.47, 1); cabinet(58.3, 5.3, .8, .5); cabinet(59.2, 5.3, .8, .5); fridge(63.45, 6.3); fridge(63.45, 7.0);
  // μεγάλη βεράντα: τραπεζάκια και ζαρντινιέρες
  room('w', 6, 28, 13.2);
  for (const a of [17, 22, 27, 32, 37, 41]) { rtable(a, 13.3, .4); chair(a - .72, 13.3, 0, 'seatY'); chair(a + .72, 13.3, 2, 'seatY'); chair(a, 12.6, 1, 'seatY'); }
  for (const a of [14.8, 19.5, 24.5, 29.5, 34.5, 39.5]) plant(a, 12.55, .45);
  lim('main');
}
