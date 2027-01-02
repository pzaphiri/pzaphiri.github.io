// tour.js — περιήγηση 360° μέσα στο κτίριο: φωτορεαλιστικά πανοράματα ανά στάση και μετάβαση με βάθος από στάση σε στάση
import * as THREE from 'three';
import { STOPS } from './stops.js';
const PI = Math.PI, D = PI / 180, N = 384, MM = 192, FAR = 65, clamp = (v, a, b) => Math.min(b, Math.max(a, v)), ease = t => t < .5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2, smooth = (a, b, t) => { t = clamp((t - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }, wrap = a => ((a + 180) % 360 + 360) % 360 - 180;
const PANO = `uniform sampler2D tP, tA, tB; uniform float full, alpha, gain;
vec3 pano(vec3 d){ d = normalize(d); vec2 u = vec2(atan(d.x, -d.z) / 6.283185307 + .5, .5 - asin(clamp(d.y, -1., 1.)) / 3.141592654); vec3 c = texture2D(tP, u).rgb;
  if (full > 0.) { vec3 f = u.x < .5 ? texture2D(tA, vec2(u.x * 2., u.y)).rgb : texture2D(tB, vec2(u.x * 2. - 1., u.y)).rgb; c = mix(c, f, full); } return c * gain; }`;
const uni = () => ({ tP: { value: null }, tA: { value: null }, tB: { value: null }, tD: { value: null }, full: { value: 0 }, alpha: { value: 1 }, gain: { value: 1 }, uO: { value: new THREE.Vector3() }, inv: { value: new THREE.Matrix4() } });
const flatMat = u => new THREE.ShaderMaterial({ uniforms: u, transparent: true, depthTest: false, depthWrite: false, toneMapped: false, vertexShader: 'uniform mat4 inv; varying vec3 vR; void main(){ vec4 p = inv * vec4(position.xy, 1., 1.); vR = p.xyz / p.w; gl_Position = vec4(position.xy, 0., 1.); }', fragmentShader: `precision highp float; varying vec3 vR; ${PANO} void main(){ gl_FragColor = vec4(pano(vR), alpha); }` });
// πλέγμα σφαίρας που απομακρύνεται στην πραγματική απόσταση κάθε σημείου, ώστε η μετακίνηση να δίνει σωστή προοπτική
const warpMat = u => new THREE.ShaderMaterial({ uniforms: u, transparent: true, side: THREE.DoubleSide, toneMapped: false, vertexShader: `uniform sampler2D tD; uniform vec3 uO; varying vec3 vR; void main(){ float lo = (position.x + .5) / ${N}. * 6.283185307 - 3.141592654, la = 1.570796327 - (position.y + .5) / ${MM}. * 3.141592654; vec4 t = texelFetch(tD, ivec2(int(mod(position.x, ${N}.)), int(clamp(position.y, 0., ${MM - 1}.))), 0); float d = max(.25, (floor(t.r * 255. + .5) * 256. + floor(t.g * 255. + .5)) / 1000.); vec3 r = vec3(sin(lo) * cos(la), sin(la), -cos(lo) * cos(la)) * d; vR = r; gl_Position = projectionMatrix * viewMatrix * vec4(uO + r, 1.); }`, fragmentShader: `precision highp float; varying vec3 vR; ${PANO} void main(){ gl_FragColor = vec4(pano(vR), alpha); }` });
function gridGeo() {
  const g = new THREE.BufferGeometry(), R = MM + 2, C = N + 1, p = new Float32Array(R * C * 3), ix = new Uint32Array((R - 1) * N * 6); let k = 0;
  for (let j = 0; j < R; j++) for (let i = 0; i < C; i++) { p[k++] = i; p[k++] = j === 0 ? -.5 : j === R - 1 ? MM - .5 : j - 1; p[k++] = 0; }
  k = 0; for (let j = 0; j < R - 1; j++) for (let i = 0; i < N; i++) { const a = j * C + i, b = a + 1, c = a + C, d = c + 1; ix[k++] = a; ix[k++] = c; ix[k++] = b; ix[k++] = b; ix[k++] = c; ix[k++] = d; }
  g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setIndex(new THREE.BufferAttribute(ix, 1)); return g;
}
function ringTex() { const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'); let g = x.createRadialGradient(128, 128, 60, 128, 128, 128); g.addColorStop(0, 'rgba(8,24,40,.38)'); g.addColorStop(.62, 'rgba(8,24,40,.34)'); g.addColorStop(1, 'rgba(8,24,40,0)'); x.fillStyle = g; x.fillRect(0, 0, 256, 256); x.strokeStyle = '#fff'; x.lineWidth = 17; x.beginPath(); x.arc(128, 128, 78, 0, 7); x.stroke(); x.fillStyle = 'rgba(255,255,255,.92)'; x.beginPath(); x.arc(128, 128, 30, 0, 7); x.fill(); const t = new THREE.CanvasTexture(c); t.anisotropy = 8; return t; }
export function makeTour({ R, canvas, box, base = 'tour/', calm, onStop, onView, onBusy, onAuto }) {
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(70, 1, .05, 400); cam.rotation.order = 'YXZ'; const quad = new THREE.BufferGeometry(); quad.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3));
  const U = [uni(), uni()], flat = U.map((u, i) => { const m = new THREE.Mesh(quad, flatMat(u)); m.frustumCulled = false; m.renderOrder = i; scene.add(m); return m; }), grid = gridGeo(), warp = U.map((u, i) => { const m = new THREE.Mesh(grid, warpMat(u)); m.frustumCulled = false; m.renderOrder = i; m.visible = false; scene.add(m); return m; });
  warp[1].onBeforeRender = () => R.clearDepth();
  const rings = new THREE.Group(), rGeo = new THREE.PlaneGeometry(1.15, 1.15).rotateX(-PI / 2), rTex = ringTex(); scene.add(rings);
  const by = Object.fromEntries(STOPS.map((s, i) => [s.id, i])), T = STOPS.map(() => ({})), blobs = new Map();
  const S = { on: false, cur: -1, yaw: 0, pitch: 0, fov: 0, base: 70, zoom: 1, vy: 0, vp: 0, auto: false, move: null, dirty: 0, hot: [], fade: null, keep: [] };
  // ---- φόρτωση: πρώτα μικρή όψη και βάθος, μετά πλήρης ανάλυση σε δύο μισά ----
  const tex = (img, rep) => { const t = new THREE.Texture(img); t.flipY = false; t.generateMipmaps = false; t.minFilter = t.magFilter = THREE.LinearFilter; if (rep) t.wrapS = THREE.RepeatWrapping; t.needsUpdate = true; return t; };
  const viaImg = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => (i.decode ? i.decode() : Promise.resolve()).then(() => ok(i), () => ok(i)); i.onerror = () => no(new Error(src)); i.src = src; });
  const getBlob = src => { if (!blobs.has(src)) { const p = fetch(src).then(r => { if (!r.ok) throw 0; return r.blob(); }); p.catch(() => blobs.delete(src)); blobs.set(src, p); } return blobs.get(src); };
  const image = async src => { if (self.createImageBitmap) try { return await createImageBitmap(await getBlob(src), { colorSpaceConversion: 'none', premultiplyAlpha: 'none' }); } catch (e) { } return viaImg(src); };
  const near = i => T[i].pre || (T[i].pre = Promise.all([image(base + STOPS[i].id + '_s.webp'), image(base + STOPS[i].id + '_d.png')]).then(([p, d]) => { const t = tex(d); t.minFilter = t.magFilter = THREE.NearestFilter; T[i].tP = tex(p, true); T[i].tD = t; return T[i]; }).catch(e => { T[i].pre = null; throw e; }));
  const grab = i => { const t = T[i]; if (!t.im) { t.im = Promise.all(['_a', '_b'].map(k => image(base + STOPS[i].id + k + '.webp'))); t.im.catch(() => 0); } return t.im; }, frame = () => new Promise(r => requestAnimationFrame(r));
  async function full(i) {      // πλήρης ανάλυση· τα δύο μισά ανεβαίνουν σε χωριστά καρέ ώστε να μη διακόπτεται η κίνηση
    const t = T[i]; if (t.tA || t.busy) return; t.busy = true;
    try {
      const im = await grab(i).finally(() => { t.im = null; }); while (S.move) await frame(); if (S.cur !== i || !S.on) { im.forEach(b => b.close?.()); return; }
      const a = tex(im[0]), b = tex(im[1]); R.initTexture(a); im[0].close?.(); await frame(); R.initTexture(b); im[1].close?.(); await frame(); if (S.cur !== i || !S.on) { a.dispose(); b.dispose(); return; }
      t.tA = a; t.tB = b; U[0].tA.value = a; U[0].tB.value = b; S.fade = performance.now(); S.dirty = 2; onBusy?.(false);
      for (const l of links(i)) { await near(l.i).catch(() => 0); if (S.cur !== i) return; } for (const l of links(i)) for (const k of ['_a', '_b']) { if (S.cur !== i) return; await getBlob(base + STOPS[l.i].id + k + '.webp').catch(() => 0); }
      while (blobs.size > 90) blobs.delete(blobs.keys().next().value);
    } catch (e) { onBusy?.(false); } finally { t.busy = false; }
  }
  const drop = i => { const t = T[i]; if (!t) return; t.tA?.dispose(); t.tB?.dispose(); t.tA = t.tB = null; };
  const put = (k, i, f = 0) => { const u = U[k], t = T[i], s = STOPS[i]; u.tP.value = t.tP; u.tD.value = t.tD; u.tA.value = t.tA || null; u.tB.value = t.tB || null; u.full.value = t.tA ? f : 0; u.uO.value.set(s.x, s.y, s.z); };
  // ---- σύνδεσμοι προς γειτονικές στάσεις ----
  const links = i => STOPS[i].to.map(l => { const q = STOPS[by[l.id]], s = STOPS[i]; let x = q.x, z = q.z, y = q.y - q.h, d = Math.hypot(x - s.x, z - s.z); if (l.at) { [x, z] = l.at; y = l.y ?? s.y - s.h; } else if (d > 6.5 && Math.abs(y - s.y + s.h) < .3) { const k = 6.5 / d; x = s.x + (x - s.x) * k; z = s.z + (z - s.z) * k; } return { i: by[l.id], id: l.id, walk: !!l.see, name: l.name || q.short || q.name, p: new THREE.Vector3(x, y + .03, z), d: Math.hypot(x - s.x, z - s.z) }; });
  function setRings(i) { rings.clear(); S.hot = links(i); for (const h of S.hot) { h.m = new THREE.Mesh(rGeo, new THREE.MeshBasicMaterial({ map: rTex, transparent: true, depthTest: false, depthWrite: false, toneMapped: false })); h.m.position.copy(h.p); h.k = clamp(h.d / 5, .55, 1.25); h.m.scale.setScalar(h.k); h.m.renderOrder = 5; rings.add(h.m); } rings.visible = true; }
  // ---- μετακίνηση ----
  async function go(i, o = {}) {
    if (i === S.cur && !o.force) return; const from = S.cur, tk = S.token = {}; if (S.move) finish(); const lk = from >= 0 ? S.hot.find(h => h.i === i) : null; onBusy?.(true);
    try { await near(i); } catch (e) { onBusy?.(false); return; } if (S.token !== tk || !S.on) return;
    const s = STOPS[i], to = o.yaw ?? (o.turn ? s.yaw : null), turn = to === null ? 0 : wrap(to - S.yaw), walk = !!(lk && lk.walk) && !calm && Math.abs(turn) <= 80, yaw = walk ? S.yaw + turn : to ?? s.yaw; S.vy = S.vp = 0;
    if (from < 0) { S.cur = i; S.yaw = yaw; S.pitch = 0; S.zoom = 1; put(0, i, 1); }
    else {
      put(0, from, 1); put(1, i, 0); U[1].alpha.value = 0; const A = eye(from), v = eye(i).sub(A), dist = v.length(), L = Math.min(dist, clamp(dist * .3, .7, 1.3)); v.setLength(L); if (walk) U[1].uO.value.copy(A).add(v);
      S.move = { t0: performance.now(), T: calm ? 220 : walk ? clamp(720 + dist * 60, 850, 1300) : 750, walk, from, i, A, v, ya: S.yaw, turn: walk ? turn : 0, pa: S.pitch, pb: walk && to === null ? S.pitch : 0, yaw, dy: 0, dp: 0 }; S.cur = i; if (!calm) grab(i);
    }
    rings.visible = false; S.hot = []; onStop?.(i, from); if (from < 0) arrive(); S.dirty = 3;
  }
  function finish() { const m = S.move; if (!m) return; S.move = null; S.yaw = m.yaw + m.dy; S.pitch = clamp(m.pb + m.dp, -85, 85); S.zoom = m.walk ? S.zoom : 1; warp[0].visible = warp[1].visible = false; flat[1].visible = false; flat[0].visible = true; put(0, m.i, 0); U[0].alpha.value = 1; drop(m.from); arrive(); }
  function arrive() { setRings(S.cur); S.dirty = 3; S.auto0 = performance.now(); S.fade = null; U[0].full.value = 0; full(S.cur); if (T[S.cur].tA) { S.fade = performance.now(); onBusy?.(false); } }
  // ---- κάμερα ----
  const setBase = () => { const a = cam.aspect; S.base = clamp(2 * Math.atan(Math.tan(44 * D) / a) / D, 52, 78); };
  const aim = (yaw, pitch, fov, pos) => { cam.position.copy(pos); cam.rotation.set(pitch * D, -yaw * D, 0); cam.fov = fov; cam.updateProjectionMatrix(); cam.updateMatrixWorld(); };
  const inv = u => { const m = cam.matrixWorld.clone().setPosition(0, 0, 0).multiply(cam.projectionMatrixInverse); u.inv.value.copy(m); };
  const eye = i => new THREE.Vector3(STOPS[i].x, STOPS[i].y, STOPS[i].z), P = new THREE.Vector3();
  function tick(now) {      // επιστρέφει true όταν χρειάζεται νέα απόδοση
    if (!S.on || S.cur < 0) return false;
    if (S.move) { S.dirty = 2; if ((now - S.move.t0) >= S.move.T) finish(); }
    else { if (Math.abs(S.vy) + Math.abs(S.vp) > .004 && !drag) { S.yaw += S.vy; S.pitch = clamp(S.pitch + S.vp, -85, 85); S.vy *= .93; S.vp *= .93; S.dirty = 2; }
      if (S.auto && !drag) { const t = now - S.auto0; S.yaw += .11 * Math.min(1, t / 900); S.dirty = 2; if (t > 8200) { S.auto0 = now + 1e9; next(1); } } }
    if (S.fade !== null) { const k = calm ? 1 : clamp((now - S.fade) / 320, 0, 1); U[0].full.value = k; S.dirty = 2; if (k === 1) S.fade = null; }
    return S.dirty > 0;
  }
  function draw(now, over) {
    if (S.cur < 0) return; if (S.dirty > 0) S.dirty--; const m = S.move, fov = S.base / S.zoom;
    if (m) { const t = clamp((now - m.t0) / m.T, 0, 1);
      if (m.walk) { const k = ease(t); S.yaw = m.ya + m.turn * k + m.dy; S.pitch = clamp(m.pa + (m.pb - m.pa) * k + m.dp, -85, 85); P.copy(m.A).addScaledVector(m.v, k); aim(S.yaw, S.pitch, fov, P); flat[0].visible = flat[1].visible = false; warp[0].visible = warp[1].visible = true; U[1].alpha.value = smooth(.3, .68, t); }
      else { flat[0].visible = flat[1].visible = true; warp[0].visible = warp[1].visible = false; const k = smooth(.1, .9, t); aim(m.ya, m.pa, fov * (1 - .16 * ease(t)), m.A); inv(U[0]); aim(m.yaw + m.dy, clamp(m.dp, -85, 85), S.base * (1.12 - .12 * k), eye(m.i)); inv(U[1]); U[1].alpha.value = k; } }
    else { flat[0].visible = true; flat[1].visible = false; aim(S.yaw, S.pitch, fov, eye(S.cur)); inv(U[0]); }
    U[0].alpha.value = over ?? 1; R.render(scene, cam); hot(); onView?.(S.yaw, S);
  }
  // ---- ετικέτες των κύκλων ----
  const layer = document.createElement('div'); layer.id = 'hot'; box.append(layer); const btn = [], v = new THREE.Vector3();
  function hot() {
    const w = box.clientWidth, h = box.clientHeight, show = S.on && !S.move && rings.visible, used = S.keep.map(r => [...r]);
    for (let k = 0; k < Math.max(btn.length, S.hot.length); k++) { let b = btn[k]; if (!b) { b = btn[k] = document.createElement('button'); b.innerHTML = '<span></span>'; layer.append(b); } const q = S.hot[k]; if (!q || !show) { b.hidden = true; b.style.visibility = 'hidden'; continue; } if (b._q !== q) { b._q = q; b.firstChild.textContent = q.name; b.dataset.i = q.i; b.hidden = false; b._w = b.offsetWidth; b._h = b.offsetHeight; } b.hidden = false; q.b = b; }
    if (!show) return; let seen = 0; const edge = (b, e) => { if ((b.dataset.e || '') !== e) { if (e) b.dataset.e = e; else delete b.dataset.e; b._w = b.offsetWidth; } };
    for (const q of [...S.hot].sort((a, b) => a.d - b.d)) { edge(q.b, ''); v.copy(q.p); v.y += .42 * q.k; v.project(cam); const b = q.b, W = b._w || (b._w = b.offsetWidth), H = b._h || (b._h = b.offsetHeight); let x = (v.x + 1) / 2 * w, y = (1 - v.y) / 2 * h - H / 2 - 6; const ok = v.z < 1 && x > -20 && x < w + 20 && y > 40 && y < h - 40 && !S.keep.some(r => x > r[0] && x < r[2] && y + H > r[1] && y + H < r[3] + 30); if (!ok) { b.style.visibility = 'hidden'; continue; }
      x = clamp(x - W / 2, 6, w - W - 6); for (let n = 0; n < 6; n++) { const c = used.find(u => x < u[2] && x + W > u[0] && y < u[3] && y + H > u[1]); if (!c) break; y = c[1] - H + 4; } used.push([x, y, x + W, y + H]); seen++; b.style.visibility = ''; b.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`; }
    if (seen) return;      // κανένας κύκλος στο κάδρο: οι πλησιέστεροι δείχνονται στα δύο άκρα, με βέλος προς την πλευρά τους
    const best = {}; for (const q of S.hot) { const a = side(q), k = a < 0 ? 'l' : 'r'; if (!best[k] || Math.abs(a) < Math.abs(best[k][0])) best[k] = [a, q]; }
    for (const k in best) { const b = best[k][1].b; edge(b, k); const W = b._w, H = b._h, x = k === 'l' ? 8 : w - W - 8; let y = h * .5 - H / 2; const c = S.keep.find(r => x < r[2] && x + W > r[0] && y < r[3] && y + H > r[1]); if (c) y = c[1] - H - 4; b.style.visibility = ''; b.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`; }
  }
  layer.addEventListener('click', e => { const b = e.target.closest('button'); if (b && !moved) { stopAuto(); go(+b.dataset.i); } });
  layer.addEventListener('focusin', e => { const q = e.target._q; if (q && e.target.matches(':focus-visible') && b0(q) > 35) { S.yaw = Math.atan2(q.p.x - STOPS[S.cur].x, -(q.p.z - STOPS[S.cur].z)) / D; S.dirty = 3; } });
  const side = q => wrap(Math.atan2(q.p.x - STOPS[S.cur].x, -(q.p.z - STOPS[S.cur].z)) / D - S.yaw), b0 = q => Math.abs(side(q));
  // ---- χειρισμός: σύρσιμο με αδράνεια, δύο δάχτυλα ή τροχός για μεγέθυνση, πάτημα προς μια στάση ----
  const pt = new Map(); let drag = false, moved = false, last = 0, pinch = 0, down = null; const degPx = () => cam.fov / box.clientHeight;
  const stopAuto = () => { if (S.auto) { S.auto = false; onAuto?.(false); } };
  box.addEventListener('pointerdown', e => { if (!S.on || e.button > 0 || !(e.target === canvas || layer.contains(e.target))) return; pt.set(e.pointerId, [e.clientX, e.clientY]); if (pt.size === 1) { moved = false; down = [e.clientX, e.clientY]; } drag = true; S.vy = S.vp = 0; pinch = 0; last = performance.now(); if (e.target === canvas) try { canvas.setPointerCapture(e.pointerId); } catch (_) { } });
  addEventListener('pointermove', e => { const p = pt.get(e.pointerId); if (!p || !S.on) return; const dx = e.clientX - p[0], dy = e.clientY - p[1]; p[0] = e.clientX; p[1] = e.clientY; if (down && Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 6) { if (!moved) stopAuto(); moved = true; }
    if (pt.size === 1) { const k = degPx(), now = performance.now(), dt = clamp(now - last, 4, 60); last = now; const a = -dx * k / Math.max(.35, Math.cos(S.pitch * D)), b = dy * k; if (!S.move) { S.yaw += a; S.pitch = clamp(S.pitch + b, -85, 85); } else { S.move.dy += a; S.move.dp += b; } const f = 16.7 / dt; S.vy = S.vy * .5 + a * f * .5; S.vp = S.vp * .5 + b * f * .5; }
    else if (pt.size === 2) { const [a, b] = [...pt.values()], l = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pinch) zoom(S.zoom * l / pinch); pinch = l; moved = true; } S.dirty = 3; });
  const up = e => { if (!pt.delete(e.pointerId)) return; pinch = 0; if (pt.size) return; drag = false; if (performance.now() - last > 60 || calm) S.vy = S.vp = 0; if (!moved && S.on && e.type === 'pointerup' && e.target === canvas) tap(e.clientX, e.clientY); S.auto0 = performance.now(); };
  addEventListener('pointerup', up); addEventListener('pointercancel', up);
  const zoom = z => { S.zoom = clamp(z, .82, 2.6); S.dirty = 3; };
  box.addEventListener('wheel', e => { if (!S.on || !(e.target === canvas || layer.contains(e.target))) return; e.preventDefault(); stopAuto(); zoom(S.zoom * Math.exp(-e.deltaY * (e.deltaMode ? .03 : .0012))); }, { passive: false });
  function tap(cx, cy) { if (S.move) return; stopAuto(); const r = canvas.getBoundingClientRect(); v.set((cx - r.left) / r.width * 2 - 1, 1 - (cy - r.top) / r.height * 2, .5).unproject(cam).sub(cam.position).normalize(); let best = null, ba = 1e9; const az = Math.atan2(v.x, -v.z) / D, el = Math.asin(v.y) / D; for (const q of S.hot) { const w = q.p.clone().sub(cam.position).normalize(), a = Math.acos(clamp(w.dot(v), -1, 1)) / D, da = Math.abs(wrap(Math.atan2(w.x, -w.z) / D - az)), sc = a < 13 ? a : el < 4 && da < 24 ? 13 + da : 1e9; if (sc < ba) { ba = sc; best = q; } } if (best) go(best.i); }
  canvas.addEventListener('keydown', e => { if (!S.on) return; const s = { ArrowLeft: [-6, 0], ArrowRight: [6, 0], ArrowUp: [0, 5], ArrowDown: [0, -5] }[e.key]; if (s) { S.yaw += s[0]; S.pitch = clamp(S.pitch + s[1], -85, 85); } else if (e.key === '+' || e.key === '=') zoom(S.zoom * 1.15); else if (e.key === '-') zoom(S.zoom / 1.15); else return; e.preventDefault(); stopAuto(); S.dirty = 3; });
  const next = k => go((S.cur + k + STOPS.length) % STOPS.length, { turn: true });
  return { S, STOPS, by, go, next: k => { stopAuto(); next(k); }, tick, draw, cam, links, near,
    over(c, a) { if (S.cur < 0) return; const m = c.matrixWorld.clone().setPosition(0, 0, 0).multiply(c.projectionMatrixInverse); U[0].inv.value.copy(m); U[0].alpha.value = a; flat[0].visible = true; flat[1].visible = warp[0].visible = warp[1].visible = false; const r = rings.visible, k = R.autoClear; rings.visible = false; R.autoClear = k && a >= 1; R.render(scene, c); R.autoClear = k; rings.visible = r; },
    freeze() { if (S.move) finish(); S.token = null; stopAuto(); S.on = false; rings.visible = false; layer.hidden = true; pt.clear(); drag = false; },
    enter(i, o) { S.on = true; S.cur = -1; S.zoom = 1; layer.hidden = false; return go(i, { force: true, ...o }); },
    leave() { S.on = false; S.token = null; S.move = null; stopAuto(); layer.hidden = true; warp[0].visible = warp[1].visible = false; T.forEach((t, i) => drop(i)); blobs.clear(); S.cur = -1; pt.clear(); drag = false; },
    auto(f) { S.auto = f; S.auto0 = performance.now(); S.dirty = 3; onAuto?.(f); }, look(y, p = 0) { S.yaw = y; S.pitch = p; S.dirty = 3; }, zoom,
    size(w, h) { cam.aspect = w / h; setBase(); btn.forEach(b => { b._w = b._h = 0; }); S.dirty = 3; } };
}
