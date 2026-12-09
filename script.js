'use strict';
(function () {
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const cl = (v, a, b) => Math.max(a, Math.min(b, v)), PI = Math.PI;
if (typeof THREE === 'undefined') {
  const e = $('#err'); e.textContent = 'Three.js yuklanmadi. Internetni tekshirib, sahifani yangilang (F5).'; e.classList.remove('off'); return;
}

/* ================= DATA ================= */
const CARS = [
  { n: 'Compact Car', p: 0, spd: 12, acc: 6, hnd: 1.15, l: 3.6, w: 1.7, h: 1.35, cab: .55, col: 0x2ec4ff, sp: 0 },
  { n: 'Sedan', p: 400, spd: 14, acc: 7, hnd: 1, l: 4.5, w: 1.8, h: 1.4, cab: .5, col: 0x3ddc84, sp: 0 },
  { n: 'Sports Car', p: 900, spd: 18, acc: 9, hnd: 1.05, l: 4.3, w: 1.85, h: 1.15, cab: .45, col: 0xff3b3b, sp: 1 },
  { n: 'SUV', p: 1300, spd: 13, acc: 7.5, hnd: .85, l: 4.7, w: 2, h: 1.8, cab: .6, col: 0xf5a623, sp: 0 },
  { n: 'Supercar', p: 2500, spd: 22, acc: 11, hnd: .95, l: 4.5, w: 2, h: 1.05, cab: .4, col: 0xffe600, sp: 1 },
  { n: 'Premium Racing Car', p: 4000, spd: 25, acc: 13, hnd: 1, l: 4.6, w: 2, h: 1.0, cab: .38, col: 0xb04bff, sp: 2 }
];
const PAL = [0x2ec4ff, 0x3ddc84, 0xff3b3b, 0xf5a623, 0xffe600, 0xb04bff, 0xffffff, 0x222222];

/* ================= SAVE ================= */
const KEY = 'rcpm_save_v1';
const defSave = () => ({ unlocked: 1, best: {}, coins: 0, owned: [0], car: 0, colors: {}, tune: {}, set: { sfx: .7, music: .35, q: 'high', sens: 1, snd: true } });
let S = defSave();
function load() {
  try {
    const d = JSON.parse(localStorage.getItem(KEY)), b = defSave();
    if (d && typeof d === 'object') {
      S = { ...b, ...d, set: { ...b.set, ...(d.set || {}) } };
      if (typeof S.best !== 'object' || !S.best) S.best = {};
      if (typeof S.colors !== 'object' || !S.colors) S.colors = {};
      if (typeof S.tune !== 'object' || !S.tune) S.tune = {};
    }
  } catch (e) { S = defSave(); }
  S.unlocked = cl(+S.unlocked || 1, 1, 50); S.coins = Math.max(0, +S.coins || 0);
  if (!Array.isArray(S.owned) || !S.owned.includes(0)) S.owned = [0];
  if (!CARS[S.car] || !S.owned.includes(S.car)) S.car = 0;
}
function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { } }
load();
const colorOf = i => S.colors[i] != null ? S.colors[i] : CARS[i].col;
const tuneOf = i => S.tune[i] || { s: 0, h: 0 };

/* ================= LEVELS ================= */
function rng(s) { s = (s * 2654435761) >>> 0; return () => { s += 0x6D2B79F5; let t = s; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const AX = 22, AZ = 28;
function genLevel(n) {
  const R = rng(n * 31 + 5), rr = (a, b) => a + (b - a) * R(), o = [];
  const f = { cone: 0, corr: 0, turn: 0, pil: 0, cars: 0, rev: 0, gar: 0, par: 0 };
  if (n <= 5) f.cone = n;
  else if (n <= 10) { f.corr = 1; f.cone = n - 5; }
  else if (n <= 15) { f.turn = 2; f.cone = n - 10; }
  else if (n <= 20) { f.pil = 1; f.cone = n - 15; }
  else if (n <= 25) { f.cars = 1; f.cone = n - 20; }
  else if (n <= 30) { f.rev = 1; f.cone = n - 25; f.cars = n > 28 ? 1 : 0; }
  else if (n <= 35) { f.turn = 3; f.cone = n - 30; }
  else if (n <= 40) { f.gar = 1; f.par = n > 37 ? 1 : 0; f.cars = f.par; f.cone = n - 35; }
  else if (n <= 45) { f.turn = 2; f.pil = 1; f.cars = 1; f.rev = n % 2; f.gar = n > 43 ? 1 : 0; f.cone = 2; }
  else { f.turn = 3; f.pil = 1; f.cars = 1; f.rev = n % 2 ? 0 : 1; f.par = n % 2; f.gar = 1; f.cone = 4; }
  if (n === 50) { f.rev = 1; f.par = 1; f.turn = 3; f.pil = 1; f.cars = 1; f.gar = 1; f.cone = 6; }
  const par = !!f.par, ba = f.rev ? PI : 0, bz = f.rev ? 20 : -20, bx = rr(-9, 9);
  const bhx = par ? 2.9 : 1.45 - n * .0065, bhz = par ? 1.4 - n * .004 : 2.9;
  const bay = { x: bx, z: bz, a: ba, hx: bhx, hz: bhz, ax: ba + (par ? PI / 2 : 0) };
  const start = f.rev ? { x: rr(-8, 8), z: -12, a: 0 } : { x: rr(-8, 8), z: 22, a: 0 };
  const wp = (lx, lz) => [bx + Math.cos(ba) * lx - Math.sin(ba) * lz, bz + Math.sin(ba) * lx + Math.cos(ba) * lz];
  const add = (x, z, a, hx, hz, t, ex) => o.push({ x, z, a, hx, hz, t, ...ex });
  const loc = (lx, lz, hx, hz, t, da, ex) => { const p = wp(lx, lz); add(p[0], p[1], ba + (da || 0), hx, hz, t, ex); };
  add(0, -AZ - .5, 0, AX + 1, .5, 'b'); add(0, AZ + .5, 0, AX + 1, .5, 'b'); add(-AX - .5, 0, 0, .5, AZ + 1, 'b'); add(AX + .5, 0, 0, .5, AZ + 1, 'b');
  loc(0, -(bhz + .4), bhx + (par ? 4.5 : .9), .4, 'w');
  const carCol = () => PAL[Math.floor(R() * PAL.length)];
  for (const s of [-1, 1]) {
    if (par) loc(s * (bhx + 2.6), 0, .95, 2.1, 'c', PI / 2, { col: carCol() });
    else if (f.gar) loc(s * (bhx + .4), 3, .35, bhz + 3, 'w');
    else if (f.cars) loc(s * (bhx + 1.2), 0, .95, 2.1, 'c', 0, { col: carCol() });
    else if (n > 5) loc(s * (bhx + .35), 0, .3, bhz, 'w');
  }
  const ent = wp(0, bhz + 5), zr = f.rev ? [-6, 14] : [-12, 15];
  const free = (x, z, r) => Math.hypot(x - start.x, z - start.z) > 6 + r && Math.hypot(x - ent[0], z - ent[1]) > 6 + r && Math.abs(x) < AX - 2;
  if (f.corr) {
    const gw = Math.max(4.6, 6.5 - (n - 6) * .4), cx = bx * .5, zc = (zr[0] + zr[1]) / 2;
    add(cx - gw / 2 - .4, zc, 0, .4, 7, 'w'); add(cx + gw / 2 + .4, zc, 0, .4, 7, 'w');
  }
  if (f.turn) {
    const g = Math.max(6.2, 9.5 - n * .07); let side = R() < .5 ? 1 : -1;
    for (let i = 0; i < f.turn; i++) {
      const z = zr[1] - (i + .5) * (zr[1] - zr[0]) / f.turn;
      add(side * -g / 2, z, 0, (2 * AX - g) / 2, .5, 'w'); side = -side;
    }
  }
  if (f.pil) for (let z = zr[0] + 2; z <= zr[1]; z += 6.5) for (let x = -16; x <= 16; x += 6.5) if (R() > .35 && free(x, z, .6)) add(x, z, 0, .6, .6, 'p');
  for (let i = 0; i < f.cone; i++) for (let k = 0; k < 20; k++) { const x = rr(-18, 18), z = rr(zr[0], zr[1]); if (free(x, z, .5)) { add(x, z, 0, .4, .4, 'k'); break; } }
  return { n, o, bay, start, time: Math.round(75 + n * .5 + (f.rev || f.par ? 15 : 0)), f };
}

/* ================= THREE SETUP ================= */
let renderer;
try { renderer = new THREE.WebGLRenderer({ canvas: $('#c'), antialias: true }); }
catch (e) { const er = $('#err'); er.textContent = 'WebGL ishlamadi. Boshqa brauzer yoki yangilangan qurilmadan foydalaning.'; er.classList.remove('off'); return; }
renderer.shadowMap.enabled = true;
const scene = new THREE.Scene(); scene.background = new THREE.Color(0x0b1224); scene.fog = new THREE.Fog(0x0b1224, 60, 170);
const camera = new THREE.PerspectiveCamera(60, 1, .1, 400);
scene.add(new THREE.HemisphereLight(0xaac4ff, 0x223322, .8));
const sun = new THREE.DirectionalLight(0xffffff, .9); sun.position.set(20, 40, 15); sun.castShadow = true;
sun.shadow.mapSize.set(1024, 1024); Object.assign(sun.shadow.camera, { left: -40, right: 40, top: 40, bottom: -40, near: 1, far: 120 }); scene.add(sun);
function applyQ() {
  renderer.setPixelRatio(S.set.q === 'high' ? Math.min(window.devicePixelRatio || 1, 2) : 1);
  sun.castShadow = S.set.q === 'high'; resize();
}
function resize() { renderer.setSize(innerWidth, innerHeight, false); camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); }
addEventListener('resize', resize);

const std = (c, r, m) => new THREE.MeshStandardMaterial({ color: c, roughness: r == null ? .7 : r, metalness: m || 0 });
(function deco() {
  const g = new THREE.Mesh(new THREE.PlaneGeometry(500, 500), std(0x14201a)); g.rotation.x = -PI / 2; g.receiveShadow = true; scene.add(g);
  const a = new THREE.Mesh(new THREE.PlaneGeometry(AX * 2, AZ * 2), std(0x2b2f36, .9)); a.rotation.x = -PI / 2; a.position.y = .01; a.receiveShadow = true; scene.add(a);
  const gr = new THREE.GridHelper(60, 30, 0x3a4250, 0x2f3541); gr.position.y = .02; scene.add(gr);
  const R = rng(99);
  for (let i = 0; i < 16; i++) {
    const s = i % 2 ? 1 : -1, x = s * (36 + R() * 16), z = -70 + R() * 140, h = 8 + R() * 22, b = new THREE.Mesh(new THREE.BoxGeometry(8 + R() * 6, h, 8 + R() * 6), std(0x1d2740 + Math.floor(R() * 0x101010), .6));
    b.position.set(x, h / 2, z); scene.add(b);
  }
  for (let i = 0; i < 22; i++) {
    const s = i % 2 ? 1 : -1, x = s * (25 + R() * 9), z = -50 + R() * 100, t = new THREE.Group();
    const tr = new THREE.Mesh(new THREE.CylinderGeometry(.25, .3, 1.8, 8), std(0x5a3a22)); tr.position.y = .9;
    const lf = new THREE.Mesh(new THREE.ConeGeometry(1.3, 3.5, 8), std(0x1f7a3a)); lf.position.y = 3.3; t.add(tr, lf); t.position.set(x, 0, z); scene.add(t);
  }
})();
const LG = new THREE.Group(); scene.add(LG);
function clearGrp(g) { while (g.children.length) { const c = g.children[0]; g.remove(c); c.traverse(q => { if (q.geometry) q.geometry.dispose(); if (q.material) q.material.dispose(); }); } }

function buildCar(c, color) {
  const g = new THREE.Group(), body = std(color, .35, .6), glass = std(0x1b2a3c, .1, .9), dark = std(0x111111, .8);
  const y0 = .3, bh = c.h * .42, ch = Math.max(.3, c.h - y0 - bh);
  const add = (geo, m, x, y, z) => { const q = new THREE.Mesh(geo, m); q.position.set(x, y, z); q.castShadow = true; g.add(q); return q; };
  add(new THREE.BoxGeometry(c.w, bh, c.l), body, 0, y0 + bh / 2, 0);
  const cl_ = c.l * c.cab; add(new THREE.BoxGeometry(c.w * .86, ch, cl_), glass, 0, y0 + bh + ch / 2, c.l * .04);
  add(new THREE.BoxGeometry(c.w * .88, .06, cl_ * .98), body, 0, y0 + bh + ch, c.l * .04);
  const hl = new THREE.MeshBasicMaterial({ color: 0xfff6c0 }), tl = new THREE.MeshBasicMaterial({ color: 0xff2020 });
  for (const s of [-1, 1]) {
    add(new THREE.BoxGeometry(c.w * .22, .14, .06), hl, s * c.w * .32, y0 + bh * .7, -c.l / 2);
    add(new THREE.BoxGeometry(c.w * .22, .12, .06), tl, s * c.w * .32, y0 + bh * .7, c.l / 2);
  }
  if (c.sp) {
    add(new THREE.BoxGeometry(c.w * .9, .06, .35), dark, 0, y0 + bh + .3, c.l / 2 - .2);
    for (const s of [-1, 1]) add(new THREE.BoxGeometry(.06, .3, .1), dark, s * c.w * .3, y0 + bh + .12, c.l / 2 - .2);
  }
  if (c.sp === 2) add(new THREE.BoxGeometry(c.w * .3, .02, c.l * .98), std(0xffffff), 0, y0 + bh + .01, 0);
  const r = c.h > 1.6 ? .4 : .33, wg = new THREE.CylinderGeometry(r, r, .26, 16); wg.rotateZ(PI / 2);
  const wheels = [];
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    const pv = new THREE.Group(); pv.position.set(sx * (c.w / 2 - .08), r, sz * c.l * .32);
    const m = new THREE.Mesh(wg, dark); m.castShadow = true; pv.add(m); g.add(pv); wheels.push({ pv, m, front: sz < 0, r });
  }
  g.userData = { wheels, body };
  return g;
}

/* ================= STATE ================= */
const K = { left: 0, right: 0, up: 0, down: 0, brake: 0, hand: 0 };
const car = { x: 0, z: 0, h: 0, v: 0, sa: 0, cd: 0 };
let gs = 'menu', lv = null, pm = null, bayMat = null, tl = 0, col = 0, pk = 0, shake = 0, snap = true, cm = 0, cyaw = 0, cdist = 11, oa = 0, gi = 0, setBack = 'menu', confirmCb = null;
const SCR = ['menu', 'levels', 'garage', 'settings'], CAMS = ['THIRD PERSON', 'TOP VIEW', 'COCKPIT VIEW', 'FREE CAMERA'];

function setPM(i) {
  if (pm) { scene.remove(pm); pm.traverse(q => { if (q.geometry) q.geometry.dispose(); if (q.material) q.material.dispose(); }); }
  pm = buildCar(CARS[i], colorOf(i)); scene.add(pm);
}
function mkLevel(L) {
  clearGrp(LG); bayMat = null;
  L.o.forEach(b => {
    const g = new THREE.Group(); let m;
    if (b.t === 'c') m = buildCar({ l: b.hz * 2, w: b.hx * 2, h: 1.4, cab: .5, sp: 0 }, b.col);
    else if (b.t === 'k') { m = new THREE.Mesh(new THREE.ConeGeometry(.4, .9, 12), std(0xff7a1a)); m.position.y = .45; }
    else if (b.t === 'p') { m = new THREE.Mesh(new THREE.CylinderGeometry(.6, .6, 3, 16), std(0x9aa5b8)); m.position.y = 1.5; }
    else { m = new THREE.Mesh(new THREE.BoxGeometry(b.hx * 2, b.t === 'b' ? 1.5 : 1.3, b.hz * 2), std(b.t === 'b' ? 0x4b5568 : 0x8d97a8)); m.position.y = b.t === 'b' ? .75 : .65; }
    g.add(m); g.position.set(b.x, 0, b.z); g.rotation.y = -b.a; g.traverse(q => { if (q.isMesh) { q.castShadow = true; q.receiveShadow = true; } }); LG.add(g);
  });
  const B = L.bay, bg = new THREE.Group(); bayMat = new THREE.MeshBasicMaterial({ color: 0x00ff9d, transparent: true, opacity: .3 });
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(B.hx * 2, B.hz * 2), bayMat); fl.rotation.x = -PI / 2; bg.add(fl);
  const wm = new THREE.MeshBasicMaterial({ color: 0xffffff });
  for (const s of [-1, 1]) {
    const a = new THREE.Mesh(new THREE.BoxGeometry(B.hx * 2, .02, .12), wm); a.position.z = s * B.hz; bg.add(a);
    const b = new THREE.Mesh(new THREE.BoxGeometry(.12, .02, B.hz * 2), wm); b.position.x = s * B.hx; bg.add(b);
  }
  bg.position.set(B.x, .04, B.z); bg.rotation.y = -B.a; LG.add(bg);
}

/* ================= COLLISION & PARKING ================= */
function overlap(x, z, h, hx, hz, b) {
  const dx = b.x - x, dz = b.z - z, rr = Math.hypot(hx, hz) + Math.hypot(b.hx, b.hz);
  if (dx * dx + dz * dz > rr * rr) return false;
  const ch = Math.cos(h), sh = Math.sin(h), cb = Math.cos(b.a), sb = Math.sin(b.a);
  for (const [ux, uz] of [[ch, sh], [sh, -ch], [cb, sb], [sb, -cb]]) {
    const d = Math.abs(dx * ux + dz * uz);
    const ra = hx * Math.abs(ux * ch + uz * sh) + hz * Math.abs(ux * sh - uz * ch);
    const rb = b.hx * Math.abs(ux * cb + uz * sb) + b.hz * Math.abs(ux * sb - uz * cb);
    if (d > ra + rb) return false;
  }
  return true;
}
function hit() { const C = CARS[S.car]; return lv.o.some(b => overlap(car.x, car.z, car.h, C.w / 2, C.l / 2, b)); }
function bump() {
  const imp = Math.abs(car.v); car.v *= -.3;
  if (imp > .6 && car.cd <= 0) {
    car.cd = .6; col++; tl -= 2; shake = Math.min(.8, .2 + imp * .04);
    const f = $('#flash'); f.classList.add('on'); setTimeout(() => f.classList.remove('on'), 90);
    noise(.3, .25 * vS() * Math.min(1, imp / 8)); tone(90, .3, 'sawtooth', .25 * vS(), 40);
    if (col >= 12) finish(false);
  }
}
function parkState() {
  const B = lv.bay, C = CARS[S.car], hx = C.w / 2, hz = C.l / 2, rb = [Math.cos(B.a), Math.sin(B.a)], fb = [Math.sin(B.a), -Math.cos(B.a)];
  const r = [Math.cos(car.h), Math.sin(car.h)], f = [Math.sin(car.h), -Math.cos(car.h)]; let inside = true;
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    const dx = car.x + r[0] * sx * hx + f[0] * sz * hz - B.x, dz = car.z + r[1] * sx * hx + f[1] * sz * hz - B.z;
    if (Math.abs(dx * rb[0] + dz * rb[1]) > B.hx + .05 || Math.abs(dx * fb[0] + dz * fb[1]) > B.hz + .05) inside = false;
  }
  let d = (car.h - B.ax) % PI; if (d > PI / 2) d -= PI; if (d < -PI / 2) d += PI;
  return { inside, ang: Math.abs(d) <= (14 - lv.n * .1) * PI / 180, spd: Math.abs(car.v) < .4 };
}

/* ================= PHYSICS ================= */
function phys(dt) {
  const C = CARS[S.car], T = tuneOf(S.car), mx = C.spd * (1 + .06 * T.s), ac = C.acc * (1 + .06 * T.s), hn = C.hnd * (1 + .08 * T.h) * S.set.sens;
  let v = car.v; const sg = Math.sign(v), av = Math.abs(v);
  if (K.hand) v -= sg * Math.min(av, 20 * dt);
  else if (K.brake) v -= sg * Math.min(av, 16 * dt);
  else if (K.up && !K.down) v += v < -.2 ? 14 * dt : ac * (1 - cl(v / mx, 0, 1) * .85) * dt;
  else if (K.down && !K.up) v -= v > .2 ? 14 * dt : ac * .7 * (1 - cl(-v / (mx * .4), 0, 1)) * dt;
  else v -= sg * Math.min(av, (2.2 + .015 * v * v) * dt);
  v = cl(v * (1 - .1 * dt), -mx * .4, mx);
  car.sa += ((K.right - K.left) - car.sa) * cl(dt * 7, 0, 1);
  const ms = .62 * hn / (1 + Math.abs(v) * .07), L = C.l * .62;
  let dh = v / L * Math.tan(car.sa * ms) * dt; if (K.hand && Math.abs(v) > 5) dh *= 1.5;
  car.v = v;
  const n = Math.max(1, Math.ceil(Math.abs(v) * dt / .3));
  for (let i = 0; i < n; i++) {
    const px = car.x, pz = car.z, ph = car.h;
    car.h += dh / n; car.x += Math.sin(car.h) * car.v * dt / n; car.z -= Math.cos(car.h) * car.v * dt / n;
    if (hit()) { car.x = px; car.z = pz; car.h = ph; bump(); break; }
  }
  for (const w of pm.userData.wheels) { w.m.rotation.x += car.v * dt / w.r; if (w.front) w.pv.rotation.y = -car.sa * .5; }
}

/* ================= GAME FLOW ================= */
function startLevel(n) {
  lv = genLevel(n); mkLevel(lv); setPM(S.car);
  Object.assign(car, { x: lv.start.x, z: lv.start.z, h: lv.start.a, v: 0, sa: 0, cd: 0 });
  tl = lv.time; col = 0; pk = 0; shake = 0; snap = true; gs = 'play';
  SCR.forEach(s => $('#' + s).classList.add('off')); ['pause', 'result', 'confirm'].forEach(m => $('#' + m).classList.add('off'));
  $('#hud').classList.remove('off'); $('#hLvl').textContent = 'LEVEL ' + n + (n === 50 ? ' · FINAL' : ''); aud();
}
function resetCar() { Object.assign(car, { x: lv.start.x, z: lv.start.z, h: lv.start.a, v: 0, sa: 0, cd: 0 }); pk = 0; snap = true; }
function finish(ok) {
  if (gs !== 'play') return; gs = 'over';
  const el = lv.time - tl; let s = 0, reward = 0;
  if (ok) {
    s = col === 0 && tl >= lv.time * .35 ? 3 : col <= 2 ? 2 : 1;
    const pb = S.best[lv.n];
    reward = (pb ? 8 : 20 + lv.n * 2) + (s === 3 && (!pb || pb.s < 3) ? 30 : 0) + (lv.n % 5 === 0 && !pb ? 50 : 0);
    S.coins += reward;
    if (!pb || s > pb.s || (s === pb.s && el < pb.t)) S.best[lv.n] = { s, t: el, c: col };
    if (lv.n < 50) S.unlocked = Math.max(S.unlocked, lv.n + 1);
    save(); [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => tone(f, .25, 'triangle', .2 * vS()), i * 120));
  } else tone(150, .6, 'sawtooth', .2 * vS(), 60);
  $('#rTitle').textContent = ok ? 'LEVEL COMPLETED' : 'LEVEL FAILED';
  $('#rStars').textContent = '★'.repeat(s) + '☆'.repeat(3 - s);
  $('#rInfo').innerHTML = `Vaqt: ${el.toFixed(1)}s<br>To'qnashuvlar: ${col}<br>Tangalar: +${reward} 🪙` + (ok ? '' : `<br>${tl <= 0 ? 'Vaqt tugadi' : "Juda ko'p to'qnashuv"}`);
  $('#rNext').classList.toggle('off', !ok || lv.n >= 50);
  $('#result').classList.remove('off'); refresh();
}
function goMenu() {
  gs = 'menu'; clearGrp(LG); bayMat = null; lv = null; $('#hud').classList.add('off'); ['pause', 'result', 'confirm'].forEach(m => $('#' + m).classList.add('off'));
  Object.assign(car, { x: 0, z: 0, h: 0, v: 0, sa: 0 }); setPM(S.car); show('menu'); refresh();
}
function show(id) { SCR.forEach(s => $('#' + s).classList.toggle('off', s !== id)); if (id === 'levels') buildGrid(); if (id === 'garage') { gi = S.car; garage(); } if (id === 'settings') syncSet(); refresh(); }
function pauseGame(p) {
  if (p && gs === 'play') { gs = 'pause'; $('#pSnd').textContent = 'SOUND: ' + (S.set.snd ? 'ON' : 'OFF'); $('#pause').classList.remove('off'); }
  else if (!p && gs === 'pause') { gs = 'play'; $('#pause').classList.add('off'); }
}
function cycleCam() { cm = (cm + 1) % 4; snap = true; toast(CAMS[cm]); }

/* ================= UI ================= */
function refresh() {
  $$('.ct').forEach(e => e.textContent = S.coins);
  let st = 0; for (const k in S.best) st += S.best[k].s || 0;
  $('#prog').textContent = `Ochilgan: ${S.unlocked}/50 · Yulduzlar: ${st}/150 · Progress: ${Math.round((S.unlocked - 1) / 50 * 100)}%`;
}
function toast(t) { const e = $('#toast'); e.textContent = t; e.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => e.classList.remove('on'), 1400); }
function buildGrid() {
  const g = $('#grid'); g.innerHTML = '';
  for (let i = 1; i <= 50; i++) {
    const b = S.best[i], lk = i > S.unlocked, d = document.createElement('button');
    d.className = 'lc' + (lk ? ' lk' : ''); d.dataset.a = 'lvl'; d.dataset.n = i; d.disabled = lk;
    d.innerHTML = lk ? '🔒' : `<b>${i}</b><span>${'★'.repeat(b ? b.s : 0) + '☆'.repeat(3 - (b ? b.s : 0))}</span><small>${b ? b.t.toFixed(1) + 's' : '—'}</small>`;
    g.appendChild(d);
  }
}
function garage() {
  const C = CARS[gi], own = S.owned.includes(gi), T = tuneOf(gi);
  setPM(gi); Object.assign(car, { x: 0, z: 0, h: 0 });
  $('#gName').textContent = C.n;
  const bar = (l, v, m) => `<div class="st"><span>${l}</span><i style="width:${cl(v / m, .05, 1) * 100}%"></i></div>`;
  $('#gStats').innerHTML = bar('Max tezlik ' + Math.round(C.spd * (1 + .06 * T.s) * 3.6) + ' km/h', C.spd * (1 + .06 * T.s), 30) + bar('Tezlanish', C.acc * (1 + .06 * T.s), 14) + bar('Boshqaruv', C.hnd * (1 + .08 * T.h), 1.6);
  const b = $('#gBuy'); b.textContent = own ? (S.car === gi ? 'TANLANGAN ✓' : 'TANLASH') : `SOTIB OLISH 🪙 ${C.p}`; b.disabled = own && S.car === gi;
  $('#gSw').innerHTML = PAL.map(c => `<div class="sw" data-a="sw" data-c="${c}" style="background:#${c.toString(16).padStart(6, '0')}"></div>`).join('');
  const cost = k => 200 * (T[k] + 1);
  $('#tS').textContent = T.s >= 5 ? 'TEZLIK MAX' : `Tezlik +  🪙${cost('s')}`; $('#tH').textContent = T.h >= 5 ? 'BOSHQARUV MAX' : `Boshqaruv +  🪙${cost('h')}`;
  $('#tS').disabled = !own || T.s >= 5; $('#tH').disabled = !own || T.h >= 5;
}
function syncSet() { $('#sSfx').value = S.set.sfx; $('#sMus').value = S.set.music; $('#sSen').value = S.set.sens; $('#sQ').value = S.set.q; }
function ask(msg, cb) { $('#cMsg').textContent = msg; confirmCb = cb; $('#confirm').classList.remove('off'); }

function act(a, t) {
  switch (a) {
    case 'play': startLevel(S.unlocked); break;
    case 'levels': case 'garage': case 'settings': setBack = 'menu'; show(a); break;
    case 'menu': goMenu(); break;
    case 'lvl': startLevel(+t.dataset.n); break;
    case 'gprev': gi = (gi + 5) % 6; garage(); break;
    case 'gnext': gi = (gi + 1) % 6; garage(); break;
    case 'gbuy':
      if (S.owned.includes(gi)) { S.car = gi; save(); garage(); }
      else if (S.coins >= CARS[gi].p) { S.coins -= CARS[gi].p; S.owned.push(gi); S.car = gi; save(); garage(); refresh(); toast('Sotib olindi!'); }
      else toast('Tangalar yetarli emas'); break;
    case 'sw': if (S.owned.includes(gi)) { S.colors[gi] = +t.dataset.c; save(); setPM(gi); } else toast('Avval mashinani sotib oling'); break;
    case 'tspd': case 'thnd': {
      const k = a === 'tspd' ? 's' : 'h', T = tuneOf(gi), c = 200 * (T[k] + 1);
      if (S.coins >= c && T[k] < 5) { S.coins -= c; S.tune[gi] = { ...T, [k]: T[k] + 1 }; save(); garage(); refresh(); } else toast('Tangalar yetarli emas'); break;
    }
    case 'cam': cycleCam(); break;
    case 'restart': if (gs === 'play' || gs === 'pause') { if (gs === 'pause') pauseGame(false); startLevel(lv.n); } break;
    case 'pause': pauseGame(true); break;
    case 'resume': pauseGame(false); break;
    case 'snd': S.set.snd = !S.set.snd; save(); $('#pSnd').textContent = 'SOUND: ' + (S.set.snd ? 'ON' : 'OFF'); break;
    case 'pset': setBack = 'pause'; $('#pause').classList.add('off'); $('#settings').classList.remove('off'); syncSet(); break;
    case 'sback': save(); if (setBack === 'pause') { $('#settings').classList.add('off'); $('#pause').classList.remove('off'); } else goMenu(); break;
    case 'pmenu': goMenu(); break;
    case 'retry': startLevel(lv.n); break;
    case 'next': startLevel(lv.n + 1); break;
    case 'reset': ask('Barcha progress o\'chirilsinmi?', () => { try { localStorage.removeItem(KEY); } catch (e) { } S = defSave(); applyQ(); syncSet(); refresh(); toast('Progress tozalandi'); }); break;
    case 'yes': $('#confirm').classList.add('off'); if (confirmCb) confirmCb(); confirmCb = null; break;
    case 'no': $('#confirm').classList.add('off'); confirmCb = null; break;
  }
}
document.addEventListener('click', e => { const t = e.target.closest('[data-a]'); if (!t || t.disabled) return; aud(); tone(660, .07, 'square', .06 * vS()); act(t.dataset.a, t); });
$('#sSfx').addEventListener('input', e => { S.set.sfx = +e.target.value; save(); });
$('#sMus').addEventListener('input', e => { S.set.music = +e.target.value; save(); });
$('#sSen').addEventListener('input', e => { S.set.sens = +e.target.value; save(); });
$('#sQ').addEventListener('change', e => { S.set.q = e.target.value; save(); applyQ(); });

/* ================= INPUT ================= */
const KM = { KeyW: 'up', ArrowUp: 'up', KeyS: 'down', ArrowDown: 'down', KeyA: 'left', ArrowLeft: 'left', KeyD: 'right', ArrowRight: 'right', Space: 'hand' };
addEventListener('keydown', e => {
  aud();
  if (KM[e.code]) { K[KM[e.code]] = 1; e.preventDefault(); }
  if (e.repeat) return;
  if (e.code === 'KeyC' && (gs === 'play')) cycleCam();
  if (e.code === 'KeyR' && gs === 'play') resetCar();
  if (e.code === 'Escape') { if (gs === 'play') pauseGame(true); else if (gs === 'pause') pauseGame(false); }
});
addEventListener('keyup', e => { if (KM[e.code]) K[KM[e.code]] = 0; });
addEventListener('blur', () => { Object.keys(K).forEach(k => K[k] = 0); pauseGame(true); });
document.addEventListener('visibilitychange', () => { if (document.hidden) pauseGame(true); });
$$('#touch button').forEach(b => {
  const k = b.dataset.k, on = e => { e.preventDefault(); K[k] = 1; b.classList.add('on'); try { b.setPointerCapture(e.pointerId); } catch (_) { } aud(); };
  const off = e => { e.preventDefault(); K[k] = 0; b.classList.remove('on'); };
  b.addEventListener('pointerdown', on); b.addEventListener('pointerup', off); b.addEventListener('pointercancel', off); b.addEventListener('lostpointercapture', off);
  b.addEventListener('contextmenu', e => e.preventDefault());
});
if (matchMedia('(pointer:coarse)').matches || 'ontouchstart' in window) $('#touch').classList.remove('off');
let drag = null; const cv = $('#c');
cv.addEventListener('pointerdown', e => { drag = e.clientX; });
addEventListener('pointerup', () => drag = null);
addEventListener('pointermove', e => { if (drag != null && cm === 3 && gs === 'play') { cyaw -= (e.clientX - drag) * .008; drag = e.clientX; } });
cv.addEventListener('wheel', e => { cdist = cl(cdist + e.deltaY * .01, 5, 26); }, { passive: true });

/* ================= AUDIO ================= */
let AC = null, eo = null, eg = null, ms = 0, skT = 0;
const vS = () => S.set.snd ? S.set.sfx : 0, vM = () => S.set.snd ? S.set.music : 0;
function aud() {
  if (AC) { if (AC.state === 'suspended') AC.resume(); return; }
  try {
    AC = new (window.AudioContext || window.webkitAudioContext)();
    eo = AC.createOscillator(); eo.type = 'sawtooth'; const f = AC.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 500;
    eg = AC.createGain(); eg.gain.value = 0; eo.connect(f); f.connect(eg); eg.connect(AC.destination); eo.start();
    setInterval(() => { if (!AC || !vM() || gs === 'over') return; tone([261, 329, 392, 329, 293, 349, 440, 349][ms++ % 8], .28, 'triangle', .07 * vM()); }, 300);
  } catch (e) { AC = null; }
}
function tone(f, d, ty, v, s) {
  if (!AC || !v) return;
  try {
    const o = AC.createOscillator(), g = AC.createGain(), t = AC.currentTime; o.type = ty || 'sine'; o.frequency.setValueAtTime(f, t);
    if (s) o.frequency.exponentialRampToValueAtTime(Math.max(20, s), t + d);
    g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + d); o.connect(g); g.connect(AC.destination); o.start(); o.stop(t + d);
  } catch (e) { }
}
function noise(d, v) {
  if (!AC || !v) return;
  try {
    const n = Math.floor(AC.sampleRate * d), b = AC.createBuffer(1, n, AC.sampleRate), a = b.getChannelData(0); for (let i = 0; i < n; i++) a[i] = (Math.random() * 2 - 1) * (1 - i / n);
    const s = AC.createBufferSource(), g = AC.createGain(); g.gain.value = v; s.buffer = b; s.connect(g); g.connect(AC.destination); s.start();
  } catch (e) { }
}
function audUpd(dt) {
  if (!AC || !eg) return; const t = AC.currentTime;
  eg.gain.setTargetAtTime(gs === 'play' ? .05 * vS() : 0, t, .1); eo.frequency.setTargetAtTime(45 + Math.abs(car.v) * 7 + (K.up ? 12 : 0), t, .08);
  skT -= dt; if (gs === 'play' && K.hand && Math.abs(car.v) > 5 && skT <= 0) { noise(.2, .05 * vS()); skT = .25; }
}

/* ================= CAMERA ================= */
const cp = new THREE.Vector3(), ct = new THREE.Vector3(), tp = new THREE.Vector3(), tt = new THREE.Vector3();
function inObs(x, z) { return lv.o.some(b => b.t !== 'k' && Math.abs((x - b.x) * Math.cos(b.a) + (z - b.z) * Math.sin(b.a)) < b.hx + .6 && Math.abs((x - b.x) * Math.sin(b.a) - (z - b.z) * Math.cos(b.a)) < b.hz + .6); }
function camUpd(dt) {
  if (!lv || gs === 'menu') {
    oa += dt * .35; tp.set(Math.sin(oa) * 8.5, 3.2, Math.cos(oa) * 8.5); tt.set(0, .7, 0); camera.position.copy(tp); camera.lookAt(tt); return;
  }
  const f = [Math.sin(car.h), -Math.cos(car.h)], av = Math.abs(car.v), C = CARS[S.car];
  if (cm === 0) { const d = 6.5 + av * .1; tp.set(car.x - f[0] * d, 3.4 + av * .03, car.z - f[1] * d); tt.set(car.x + f[0] * 3, .8, car.z + f[1] * 3); }
  else if (cm === 1) { tp.set(car.x, 34, car.z + 7); tt.set(car.x, 0, car.z); }
  else if (cm === 2) { tp.set(car.x + f[0] * .2, C.h * .78, car.z + f[1] * .2); tt.set(car.x + f[0] * 10, C.h * .7, car.z + f[1] * 10); }
  else { tp.set(car.x + Math.sin(cyaw) * cdist, cdist * .55, car.z + Math.cos(cyaw) * cdist); tt.set(car.x, .7, car.z); }
  if (cm === 0 || cm === 3) { let k = 1; while (k > .25 && inObs(car.x + (tp.x - car.x) * k, car.z + (tp.z - car.z) * k)) k -= .1; tp.x = car.x + (tp.x - car.x) * k; tp.z = car.z + (tp.z - car.z) * k; }
  if (snap || cm === 2) { cp.copy(tp); ct.copy(tt); snap = false; } else { const k = 1 - Math.exp(-dt * (cm === 1 ? 5 : 6)); cp.lerp(tp, k); ct.lerp(tt, k); }
  camera.position.copy(cp); if (shake > 0) camera.position.add(new THREE.Vector3((Math.random() - .5) * shake, (Math.random() - .5) * shake, (Math.random() - .5) * shake));
  camera.lookAt(ct);
}

/* ================= MAIN LOOP ================= */
let last = 0;
function loop(t) {
  requestAnimationFrame(loop);
  const dt = Math.min(.05, (t - last) / 1000 || 0); last = t;
  if (gs === 'play') {
    tl -= dt; car.cd -= dt; shake = Math.max(0, shake - dt * 1.5);
    phys(dt);
    const p = parkState(), ok = p.inside && p.ang && p.spd;
    pk = ok ? pk + dt : Math.max(0, pk - dt * 2);
    if (bayMat) { bayMat.opacity = p.inside && p.ang ? .6 : .3; bayMat.color.setHex(ok ? 0x00ff9d : p.inside ? 0xffd84a : 0x00ff9d); }
    $('#hSpd').firstElementChild.textContent = Math.round(Math.abs(car.v) * 3.6);
    $('#hTime').textContent = '⏱ ' + Math.max(0, tl).toFixed(1);
    $('#hCol').textContent = col + '/12';
    $('#hTask').textContent = !p.inside ? '🅿 Mashinani yashil zonaga qo\'ying' : !p.ang ? '↻ Burchakni to\'g\'rilang' : !p.spd ? '🛑 To\'xtang' : '✔ Ushlab turing...';
    $('#hBar').style.width = Math.min(100, pk * 100) + '%';
    if (pk >= 1) finish(true); else if (tl <= 0) finish(false);
  }
  if (pm) { pm.position.set(car.x, 0, car.z); pm.rotation.y = -car.h; }
  audUpd(dt); camUpd(dt); renderer.render(scene, camera);
}

applyQ(); setPM(S.car); goMenu(); requestAnimationFrame(loop);
})();