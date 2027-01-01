// furn.js — ενδεικτική επίπλωση ανά χώρο, στις θέσεις που δείχνουν οι κατόψεις
import { crown } from './site.js';
const FR = { m: { P: (a, b) => [a, b], ry: 0 } }, fr = 'm';
const DA = [1, 0, -1, 0], DB = [0, 1, 0, -1];      // κατεύθυνση: 0 = +a, 1 = +b, 2 = −a, 3 = −b
export function furnish(B, f, y) {
  const bx = (m, a, b, y0, sa, sy, sb, faces = 31) => B.box(m, a, y + y0 + sy / 2, b, sa, sy, sb, 0, faces);
  const bxr = (m, a, b, y0, sa, sy, sb, rot) => { const p = FR[fr].P(a, b); B.box(m, p[0], y + y0 + sy / 2, p[1], sa, sy, sb, FR[fr].ry - rot, 31); };
  const cyl = (m, a, b, r, y0, y1, seg = 10, top = m) => { const p = FR[fr].P(a, b); B.cyl(m, p[0], p[1], r, y + y0, y + y1, seg); if (top) B.disc(top, p[0], y + y1, p[1], r, seg); };
  const chair = (a, b, dir, m = 'seatG') => {
    const da = DA[dir], db = DB[dir];
    bx(m, a, b, .40, .44, .06, .44); bx(m, a - da * .21, b - db * .21, .46, da ? .05 : .44, .42, db ? .05 : .44);
    bx('furnD', a, b, .02, .05, .38, .05, 15); bx('furnD', a, b, 0, .4, .025, .4);
  };
  const stool = (a, b, h = .62) => { bx('furnD', a, b, 0, .05, h - .05, .05, 15); cyl('seatG', a, b, .17, h - .05, h, 8); };
  const desk = (a, b, sa, sb, m = 'furn') => { bx(m, a, b, .70, sa, .04, sb, 63); if (sa >= sb) { bx('furnD', a - sa / 2 + .04, b, 0, .04, .70, sb - .1, 15); bx('furnD', a + sa / 2 - .04, b, 0, .04, .70, sb - .1, 15); } else { bx('furnD', a, b - sb / 2 + .04, 0, sa - .1, .70, .04, 15); bx('furnD', a, b + sb / 2 - .04, 0, sa - .1, .70, .04, 15); } };
  const monitor = (a, b, dir) => { const da = DA[dir], db = DB[dir]; bx('screen', a, b, .86, da ? .03 : .52, .32, db ? .03 : .52, 63); bx('furnD', a, b, .74, .06, .12, .06, 15); };
  const labBench = (a, b, sa, sb, sinks = []) => { bx('furn', a, b, 0, sa, .86, sb, 15); bx('top', a, b, .86, sa + .06, .04, sb + .06); for (const s of sinks) { bx('steelS', s[0], s[1], .9, .45, .012, .4); bx('steelS', s[0], s[1], .9, .03, .28, .03, 15); } };
  const fridge = (a, b) => bx('furn', a, b, 0, .64, 1.9, .64);
  const cabinet = (a, b, sa, sb) => bx('seatY', a, b, 0, sa, 1.9, sb);
  const rtable = (a, b, r = .5, m = 'furnW') => { bx('furnD', a, b, 0, .07, .70, .07, 15); cyl(m, a, b, r, .70, .74, 14); };
  const armchair = (a, b, dir, m = 'seatY') => { const da = DA[dir], db = DB[dir]; bx(m, a, b, .12, .72, .3, .72); bx(m, a - da * .3, b - db * .3, .42, da ? .14 : .72, .38, db ? .14 : .72); bx(m, a + db * .31, b + da * .31, .42, da ? .6 : .1, .18, db ? .6 : .1); bx(m, a - db * .31, b - da * .31, .42, da ? .6 : .1, .18, db ? .6 : .1); bx('furnD', a, b, 0, .6, .12, .6, 15); };
  const sofa = (a, b, dir, L = 1.8, m = 'seatB') => { const da = DA[dir], db = DB[dir]; bx(m, a, b, .12, da ? .8 : L, .3, db ? .8 : L); bx(m, a - da * .33, b - db * .33, .42, da ? .16 : L, .4, db ? .16 : L); bx('furnD', a, b, 0, da ? .7 : L - .1, .12, db ? .7 : L - .1, 15); };
  const tset = (a, b, m = 'seatG', r = .5) => { rtable(a, b, r); chair(a - r - .28, b, 0, m); chair(a + r + .28, b, 2, m); chair(a, b - r - .28, 1, m); chair(a, b + r + .28, 3, m); };
  const plant = (a, b, r = .45) => { bx('ffc', a, b, 0, .6, .5, .6); const p = FR[fr].P(a, b), sd = Math.round(a * 7 + b * 3) + 2; B.blob('leafCore', p[0], y + .5 + r * .75, p[1], r * .6, r * .6, r * .6, sd, 1, .2); crown(B, 'leafA', [p[0], y + .5 + r * .75, p[1]], r, .9, 10, sd * 7); };

  const couch = (a, b, v = 1, m = 'mat') => { const L = 1.9, w = .68; bx('furnD', a, b, 0, v ? w - .2 : L - .3, .5, v ? L - .3 : w - .2, 15); bx('furn', a, b, .5, v ? w : L, .06, v ? L : w, 63); bx(m, a, b, .56, v ? w : L, .09, v ? L : w); bx('board', v ? a : a - .75, v ? b - .75 : b, .65, v ? .45 : .3, .07, v ? .3 : .45); };
  const wc = (a, b, d) => { const da = DA[d], db = DB[d]; bx('porc', a - da * .26, b - db * .26, .38, da ? .18 : .4, .42, db ? .18 : .4); bx('porc', a + da * .06, b + db * .06, .02, da ? .5 : .36, .38, db ? .5 : .36); };
  const basin = (a, b) => { bx('porc', a, b, .72, .5, .14, .42, 63); bx('steelS', a, b - .1, .86, .03, .12, .03, 15); };
  const shelf = (a, b, sa, sb, h = 2) => { bx('furnW', a, b, 0, sa, h, sb); };
  const counter = (a, b, sa, sb, m = 'furn') => { bx(m, a, b, 0, sa, .86, sb, 15); bx('top', a, b, .86, sa + .03, .04, sb + .03); };
  const mat = (a, b, sa, sb, m) => bx(m, a, b, .007, sa, .035, sb);
  const ball = (a, b, r, m) => B.blob(m, a, y + r + .04, b, r, r, r, 1, 2, 0);
  const row = (x0, x1, z, d, n, m) => { for (let i = 0; i < n; i++) chair(n > 1 ? x0 + (x1 - x0) * i / (n - 1) : x0, z, d, m); };
  const col = (x, z0, z1, d, n, m) => { for (let i = 0; i < n; i++) chair(x, n > 1 ? z0 + (z1 - z0) * i / (n - 1) : z0, d, m); };
  const office = (a, b, dir = 1) => { const s = dir; desk(a, b, 1.6, .75, 'furnW'); chair(a, b + .65 * s, s > 0 ? 3 : 1, 'seatG'); monitor(a, b - .18 * s, s > 0 ? 1 : 3); chair(a - .4, b - .75 * s, s > 0 ? 1 : 3, 'seatB'); chair(a + .4, b - .75 * s, s > 0 ? 1 : 3, 'seatB'); };
  const gym = () => { mat(-8.9, 26.2, 2.0, 3.0, 'mat'); mat(-6.5, 26.9, 2.0, 1.5, 'seatB'); ball(-7.2, 25.3, .33, 'red'); ball(-6.4, 25.5, .27, 'seatY'); for (const z of [25.0, 27.6]) { for (const d of [-.3, .3]) B.bar('steelS', [-5.0 + d, y + .9, z < 26 ? 24.9 : 24.9], [-5.0 + d, y + .9, 27.7], .04); for (const d of [-.3, .3]) bx('steelS', -5.0 + d, z, 0, .05, .9, .05, 15); } };
  // κοινά στοιχεία ορόφων 0 έως 2: οι τρεις αίθουσες της ΒΑ πτέρυγας με την παρακολούθηση ανάμεσα
  const therapy = () => { for (const [z, k] of [[14.3, 1], [22.65, -1]]) { counter(6.4, z, 4, .55); basin(4.85, z); couch(7.7, z + k * 1.45, 0); rtable(5.9, z + k * 1.9, .42); chair(5.2, z + k * 1.9, 0, 'seatY'); chair(6.6, z + k * 1.9, 2, 'seatY'); chair(5.9, z + k * 1.25, k > 0 ? 1 : 3, 'seatB'); }
    for (const [z, d] of [[17.55, 3], [19.45, 1]]) { bx('furnW', 7.15, z, .7, 2.6, .04, .4, 63); for (const x of [6.3, 7.1, 7.9]) stool(x, z + (d === 3 ? .45 : -.45), .66); } };
  const coreWait = () => { plant(-3.9, 13.2, .32); };
  if (f === 0) {
    gym(); counter(-2.85, 26.2, .45, 4.3); shelf(-9.3, 22.3, .9, .4); bx('furnW', -7.05, 23.3, .7, 2.1, .04, .4, 63); stool(-7.6, 22.8); stool(-6.6, 22.8);
    office(-7.9, 15.3); counter(-8.5, 14.25, 2.6, .45); couch(-9.3, 16.4); chair(-9.1, 18.6, 1, 'seatB'); desk(-7.2, 18.0, 2.0, .45, 'furnW'); chair(-7.6, 18.55, 3); chair(-6.9, 18.55, 3);
    for (const z of [4.35, 6.4]) { wc(-8.7, z, 0); basin(-8.95, z - .85); } for (const z of [7.4, 8.25, 9.15, 10.05, 10.9, 11.75]) wc(-8.75, z, 0); for (const z of [7.5, 8.2, 11, 11.7]) basin(-5.95, z);
    bx('furnW', .8, 9.4, 0, .75, 1.08, 2.8); bx('board', .8, 9.4, 1.08, .85, .04, 2.9); bx('furnW', 1.6, 8.3, 0, .9, .75, .55); chair(1.55, 9.2, 2); chair(1.55, 10, 2); monitor(1.0, 9.2, 2); monitor(1.0, 10, 2);
    col(-3.9, 6.8, 11.4, 0, 7, 'red'); for (const x of [-2.3, -1.2]) { for (const z of [7.4, 8.05, 10, 10.65]) chair(x, z, x < -2 ? 2 : 0, 'red'); } plant(-3.8, 5.3, .4); col(3.3, 16.4, 20.6, 0, 6, 'red');
    counter(3.9, 7.3, .55, 1.9); counter(3.0, 8.0, 1.2, .5); shelf(2.65, 10.2, .45, 2.6); shelf(4.0, 10.2, .4, 2.6);
    bx('furnW', 7.1, 6.55, .7, 2.9, .04, .5, 63); bx('furnW', 7.1, 11.9, .7, 2.9, .04, .5, 63); bx('furnW', 8.7, 9.2, .7, .5, .04, 5.2, 63); for (const x of [6.3, 7.2]) { chair(x, 7.15, 3); chair(x, 11.3, 1); monitor(x, 6.45, 1); monitor(x, 12, 3); } for (const z of [7.6, 8.7, 9.8, 10.8]) { chair(8.15, z, 0); monitor(8.8, z, 2); }
    therapy(); counter(6.4, 23.45, 4, .5); counter(5.4, 27.65, 2, .45); desk(7.4, 26.0, 1.6, .8, 'furnW'); chair(7.4, 26.65, 3); monitor(7.4, 25.8, 1); couch(5.2, 25.6); couch(2.4, 26.5); bx('steelS', 3.3, 25.5, 0, .5, 1.1, .5); desk(2.9, 24.7, 2.2, .4, 'furnW'); chair(2.4, 24.1, 1); chair(3.3, 24.1, 1);
  }
  if (f === 1) {
    counter(-2.85, 26, .45, 4.4); for (const x of [-8.7, -6.3]) for (const z of [25.2, 27.4]) { rtable(x, z, .55); chair(x - .8, z, 0, 'seatY'); chair(x + .8, z, 2, 'seatY'); chair(x, z - .8, 1, 'seatY'); chair(x, z + .8, 3, 'seatY'); } sofa(-8, 22.65, 1, 2.2);
    counter(-8.0, 19.5, 3, .55); rtable(-8.2, 17.6, .5); for (const [a, b, d] of [[-9, 17.6, 0], [-7.4, 17.6, 2], [-8.2, 16.85, 1]]) chair(a, b, d, 'seatY'); desk(-8.5, 15.75, 2.3, .4, 'furnW'); chair(-9, 15.2, 1); chair(-8, 15.2, 1);
    wc(-8.3, 10.85, 1); basin(-8.95, 11.8); wc(-6.35, 9.0, 1); wc(-5.15, 9.0, 1); wc(-6.35, 7.95, 3); wc(-5.15, 7.95, 3); for (const x of [-6.7, -4.8]) basin(x, 7.1); counter(-8.9, 7.2, .55, 1.9); shelf(-8.2, 3.45, 1.9, .4); shelf(-4.85, 3.95, .4, 1.4); shelf(-9, 5.4, .3, 1);
    bx('furnW', 1.9, 9.2, 0, .75, 1.08, 2.5); bx('board', 1.9, 9.2, 1.08, .85, .04, 2.6); chair(2.65, 8.8, 2); chair(2.65, 9.7, 2); monitor(2.05, 8.8, 2); monitor(2.05, 9.7, 2); shelf(3.75, 8.9, .3, 1.5, 1.2); col(-3.85, 6.9, 11.5, 0, 7, 'red'); col(3.3, 16.4, 20.6, 0, 6, 'red'); plant(-3.9, 5.3, .35);
    office(6.9, 7.8); shelf(8.75, 7.7, .35, 2.4, 1.2); office(6.9, 10.6); shelf(8.75, 10.6, .35, 2.4, 1.2);
    therapy(); counter(6.4, 23.45, 4, .5); desk(7.4, 26.0, 1.6, .8, 'furnW'); chair(7.4, 26.65, 3); monitor(7.4, 25.8, 1); couch(5.2, 26.4); desk(2.9, 24.95, 2.2, .45, 'furnW'); chair(2.4, 24.3, 1); chair(3.3, 24.3, 1); couch(2.3, 26.7); rtable(3.4, 26.6, .4);
  }
  if (f === 2 || f === 3) { bx('furnW', -7.1, 23.35, .7, 2.1, .04, .4, 63); stool(-7.6, 22.8); stool(-6.6, 22.8); shelf(-9.1, 22.3, 1.3, .35); office(-7.9, 15.3); shelf(-9.6, 14.5, .35, .9, 1.2); office(-7.9, 18.3); col(3.3, 16.4, 20.6, 0, 6, 'red'); bx('furnW', -4.45, 9.2, 0, .28, 2.2, 4.5); }
  if (f === 2) {
    gym(); rtable(-4.0, 25.9, .5); chair(-4, 26.7, 3, 'seatY'); bx('furnW', -2.8, 26.1, 0, .35, 2.2, 1.9); shelf(-2.9, 27.9, .7, 1.1);
    counter(-7.0, 3.5, 3.9, .58); bx('screen', -7.9, 3.5, .9, .6, .012, .5); counter(-8.9, 5.3, .58, 3.1); bx('steelS', -8.9, 5.3, .9, .4, .01, .8); bx('steelS', -8.9, 7.2, 0, .62, 1.95, .65); rtable(-6.6, 5.9, .55); chair(-7.4, 5.9, 0, 'seatY'); chair(-5.8, 5.9, 2, 'seatY'); sofa(-5.1, 7.3, 2, 1.7); bx('furnW', -5.4, 8.25, 0, 1.3, .45, .4);
    wc(-7.0, 10.4, 2); basin(-8.9, 10.4); mat(-7.2, 9.1, 1.1, 1.1, 'porc'); bx('porc', -8.1, 11.85, 0, 1.8, .55, .6); wc(-6.0, 9.7, 0); basin(-5.1, 9.45);
    bx('furnW', 1.2, 7.1, .72, 1.3, .04, .5, 63); chair(1.5, 7.7, 3); monitor(1.3, 7.05, 1); col(-3.9, 5.4, 5.4, 0, 1, 'red'); for (const z of [7.3, 8, 8.7, 10.1, 10.8, 11.5]) chair(-.15, z, 2, 'red'); for (const z of [7.3, 8, 8.7, 10.1, 10.8, 11.5]) chair(-2.1, z, 0, 'red'); rtable(-1.1, 9.4, .4);
    desk(7.5, 7.4, 1.5, .7, 'furnW'); chair(7.5, 8.0, 3); monitor(7.5, 7.2, 1); shelf(8.8, 7.6, .35, 1.6, 1.2); desk(2.0, 10.4, .4, 2.6, 'furnW'); for (const z of [9.7, 10.6]) chair(1.45, z, 0);
    mat(4.0, 10.6, 2.6, 2.4, 'seatY'); mat(7.0, 10.5, 2.2, 2.2, 'seatB'); ball(4.5, 9.6, .36, 'red'); ball(3.2, 11.6, .3, 'mat'); bx('furnW', 8.9, 10.9, 0, .1, 2.2, 1.45); for (let i = 0; i < 12; i++) bx(['red', 'seatY', 'mat', 'seatB'][i % 4], 8.82, 10.35 + (i * .37) % 1.1, .25 + i * .15, .08, .09, .1); bx('mat', 5.6, 10.9, 0, .9, .5, .9); bx('red', 5.7, 9.3, 0, .6, .35, 1.1); shelf(2.9, 7.9, 1.2, .45, 1.1);
    therapy(); desk(8.1, 25.3, .55, 4.1, 'furnW'); for (const z of [23.9, 24.8, 25.7, 26.6]) { chair(7.5, z, 0); monitor(8.25, z, 2); } desk(5.1, 27.6, 5.4, .55, 'furnW'); for (const x of [3.1, 4, 4.9, 5.8, 6.7]) { chair(x, 27.0, 1); monitor(x, 27.7, 3); } counter(5.2, 23.5, 1.9, .45); for (const x of [-1.2, .5]) { rtable(x, 25.6, .5); for (const [a, b, d] of [[-.78, 0, 0], [.78, 0, 2], [0, -.78, 1], [0, .78, 3]]) chair(x + a, 25.6 + b, d, 'seatY'); }
  }
  if (f === 3) {
    for (const [a, b] of [[-9.0, 25.3], [-9.1, 27.6], [-5.3, 26.1]]) { rtable(a + .1, b, .5); chair(a + .9, b, 2, 'seatY'); } couch(-7.0, 27.3, 0); mat(-7, 25.3, 1.8, 1.6, 'mat'); ball(-6.4, 25, .3, 'red'); bx('screen', -2.72, 26.2, 1.0, .05, 1.2, 2.1, 63);
    wc(-8.3, 10.85, 1); basin(-8.95, 11.8); wc(-6.35, 9.0, 1); wc(-5.15, 9.0, 1); wc(-6.35, 7.95, 3); wc(-5.15, 7.95, 3); for (const x of [-6.7, -4.8]) basin(x, 7.1); counter(-8.9, 7.2, .55, 1.9); shelf(-8.2, 3.45, 1.9, .4); shelf(-5.1, 4.3, .8, .9); bx('furnW', -6.1, 3.4, 0, 1.6, .45, .35);
    bx('furnW', -2.2, 3.9, .72, 2.6, .04, .6, 63); bx('furnW', -.4, 4.9, .72, .6, .04, 1.9, 63); for (const x of [-2.9, -1.7]) { chair(x, 4.5, 3); monitor(x, 3.75, 1); } chair(-1.0, 5.1, 0); monitor(-.3, 5.1, 2); for (const z of [7.6, 8.3, 9, 9.7, 10.4]) chair(-.1, z, 2, 'red'); for (const z of [7.6, 8.3, 9, 9.7, 10.4]) chair(-2.1, z, 0, 'red'); rtable(-1.1, 11.3, .4); shelf(1.05, 7.95, 1.3, .6);
    desk(5.8, 9.2, 3.8, 1.3, 'furnW'); for (let i = 0; i < 5; i++) { chair(4.3 + i * .75, 8.25, 1); chair(4.3 + i * .75, 10.15, 3); } chair(3.6, 9.2, 0); bx('screen', 2.5, 9.2, 1.0, .05, 1.3, 2.2, 63); shelf(8.75, 9.7, .42, 4.6);
    shelf(6.9, 12.6, 2.3, .35); for (const [z, k] of [[14.6, 1], [22.3, -1]]) { couch(7.6, z + k * 1.4); desk(6.1, z + k * .2, 1.3, .65, 'furnW'); chair(6.1, z + k * .8, k > 0 ? 3 : 1); monitor(6.1, z, k > 0 ? 1 : 3); bx('steelS', 6.4, z + k * 2.6, 0, .5, 1.1, .5); } counter(4.75, 16.1, .6, 2); counter(4.75, 20.9, .6, 2); desk(5.2, 18.5, .4, 1.9, 'furnW'); stool(4.7, 18.1); stool(4.7, 18.9);
    counter(6.4, 23.45, 4, .45); counter(5.4, 27.6, 2.1, .45); couch(4.0, 25.6); bx('steelS', 3.1, 25.0, 0, .6, 1.3, .6); B.bar('steelS', [3.1, y + 1.3, 25], [3.1, y + 1.7, 25], .06); B.bar('steelS', [3.1, y + 1.7, 25], [3.9, y + 1.45, 25], .05); ball(3.95, 24.95, .01, 'furnD'); desk(7.2, 25.8, 1.6, .8, 'furnW'); chair(7.2, 26.45, 3); monitor(6.9, 25.6, 1); monitor(7.5, 25.6, 1);
  }
  if (f === 4) {
    for (let r = 0; r < 4; r++) for (let i = 0; i < 6; i++) chair(-2.9 + r * 1.05, 7.35 + i * .78, 2, 'seatB'); bx('board', -4.2, 9.2, 1.0, .05, 1.5, 2.4, 63); desk(-3.75, 11.5, .5, .5, 'furnW');
    for (const x of [3.9, 5.9]) for (const z of [8, 10.3]) { desk(x, z, 1.4, .8, 'furnW'); for (const d of [-.35, .35]) { chair(x + d, z - .65, 1, 'seatY'); chair(x + d, z + .65, 3, 'seatY'); } } shelf(8.75, 9.4, .42, 4.8, 1.0); bx('screen', 8.9, 9.4, 1.15, .05, 1.3, 2.3, 63);
    wc(-8.65, 4.5, 0); basin(-8.95, 3.6); for (const z of [5.75, 8.5]) for (const x of [-8.7, -7.6]) { wc(x, z, 1); } for (const z of [6.4, 9.1]) for (const x of [-8.3, -8.0]) basin(x, z); counter(-4.95, 9.2, .6, 2.4); counter(-5.9, 3.5, 1.9, .5); basin(-7.6, 11.95); sofa(-2.2, 3.6, 1, 2); armchair(-3.9, 3.8, 1, 'seatY'); plant(-.5, 3.6, .35);
    for (const [x, z] of [[-7.4, 15.4], [-7.4, 18], [-6.4, 20.9]]) { rtable(x, z, .45, 'board'); for (const [a, b, d] of [[-.75, 0, 0], [.75, 0, 2], [0, -.75, 1], [0, .75, 3]]) chair(x + a, z + b, d, 'seatG'); } for (const z of [14.5, 16.0, 20.4]) plant(-5.0, z, .4);
  }
}
