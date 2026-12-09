/* 공통 도구: 렌더러, 재료, 효과(색종이·글자), 소리, 화면 전환 */
{
const T = THREE;
const App = window.App = { games: {}, fx: [], cur: null, curName: '', muted: false };
const $ = id => document.getElementById(id);
App.$ = $;

const stage = $('stage');
const renderer = new T.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = T.PCFSoftShadowMap;
stage.prepend(renderer.domElement);
App.renderer = renderer;
App.canvas = renderer.domElement;

/* 만화 느낌 재료 (3단 음영) */
const gm = new T.DataTexture(new Uint8Array([150, 150, 150, 255, 215, 215, 215, 255, 255, 255, 255, 255]), 3, 1, T.RGBAFormat);
gm.minFilter = gm.magFilter = T.NearestFilter;
gm.generateMipmaps = false;
gm.needsUpdate = true;
App.mat = (c, o) => new T.MeshToonMaterial(Object.assign({ color: c, gradientMap: gm }, o || {}));
App.mesh = (geo, c, o) => {
  const m = new T.Mesh(geo, App.mat(c, o));
  m.castShadow = true; m.receiveShadow = true;
  return m;
};

/* 하늘 그라데이션 + 빛 */
App.sky = (a, b) => {
  const c = document.createElement('canvas'); c.width = 4; c.height = 256;
  const g = c.getContext('2d'), gr = g.createLinearGradient(0, 0, 0, 256);
  gr.addColorStop(0, a); gr.addColorStop(1, b);
  g.fillStyle = gr; g.fillRect(0, 0, 4, 256);
  return new T.CanvasTexture(c);
};
App.makeScene = (a, b) => {
  const s = new T.Scene();
  s.background = App.sky(a, b);
  s.add(new T.HemisphereLight(0xffffff, 0xffc4e1, 0.5));
  const d = new T.DirectionalLight(0xffffff, 0.55);
  d.position.set(6, 12, 8); d.castShadow = true;
  d.shadow.mapSize.set(1024, 1024);
  const c = d.shadow.camera; c.left = -14; c.right = 14; c.top = 14; c.bottom = -14; c.near = 1; c.far = 50;
  s.add(d);
  return s;
};
App.cam = fov => new T.PerspectiveCamera(fov, 1, 0.1, 300);

/* 크기 맞추기 */
App.resize = () => {
  const w = stage.clientWidth, h = stage.clientHeight;
  if (!w || !h) return;
  renderer.setSize(w, h, false);
  const g = App.cur;
  if (g && g.camera) {
    g.camera.aspect = w / h;
    g.camera.updateProjectionMatrix();
    if (g.onResize) g.onResize(w / h);
  } else if (g && g.onResize) {
    g.onResize(w / h);
  }
};
const stageObserver = new ResizeObserver(App.resize);
stageObserver.observe(stage);

/* 화면 좌표 → 3D 광선 */
const ray = new T.Raycaster(), v2 = new T.Vector2();
App.ray = (e, cam) => {
  const r = App.canvas.getBoundingClientRect();
  v2.set((e.clientX - r.left) / r.width * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
  ray.setFromCamera(v2, cam);
  return ray;
};
App.pick = (e, cam, objs) => App.ray(e, cam).intersectObjects(objs, false);

/* 드래그로 돌리기 + 콕 누르기 */
App.orbit = (obj, onTap) => {
  const el = App.canvas;
  let down = null, moved = false;
  const pd = e => { down = { x: e.clientX, y: e.clientY, ry: obj.rotation.y }; moved = false; };
  const pm = e => {
    if (!down) return;
    const dx = e.clientX - down.x, dy = e.clientY - down.y;
    if (Math.abs(dx) + Math.abs(dy) > 8) moved = true;
    if (moved) obj.rotation.y = down.ry + dx * 0.012;
  };
  const pu = e => { if (down && !moved && onTap) onTap(e); down = null; };
  const pc = () => { down = null; };
  return {
    on() { el.addEventListener('pointerdown', pd); el.addEventListener('pointermove', pm); el.addEventListener('pointerup', pu); el.addEventListener('pointercancel', pc); el.addEventListener('pointerleave', pc); },
    off() { el.removeEventListener('pointerdown', pd); el.removeEventListener('pointermove', pm); el.removeEventListener('pointerup', pu); el.removeEventListener('pointercancel', pc); el.removeEventListener('pointerleave', pc); down = null; }
  };
};

/* 최고 점수 저장 (안 되면 이번 방문 동안만) */
App.best = (k, v) => {
  const b = Object.assign({}, App.save.get('best'));
  const cur = +b[k] || 0;
  if (v > cur) { b[k] = v; App.save.set('best', b); return v; }
  return cur;
};

/* 화면 위 글자들 */
App.setScore = s => { const el = $('score'); el.hidden = s == null; if (s != null) el.textContent = s; };
let ovCb = null, ovCb2 = null;
App.overlay = (title, text, btn, cb, btn2, cb2) => {
  $('ovTitle').textContent = title; $('ovText').textContent = text; $('ovBtn').textContent = btn;
  $('ovBtn2').hidden = !btn2; if (btn2) $('ovBtn2').textContent = btn2;
  ovCb = cb; ovCb2 = cb2 || null; $('ov').hidden = false;
  setTimeout(() => { if (!$('ov').hidden) $('ovBtn').focus({ preventScroll: true }); }, 60);
};
App.hideOverlay = () => { $('ov').hidden = true; };
App.overlayOpen = () => !$('ov').hidden || !$('saveDlg').hidden || !$('rankDlg').hidden;
[['ovBtn', () => ovCb], ['ovBtn2', () => ovCb2]].forEach(([id, get]) => $(id).addEventListener('click', () => {
  App.sfx('click'); App.hideOverlay();
  const f = get(); ovCb = ovCb2 = null; if (f) f();
}));
let toastTimer;
App.toast = msg => {
  const el = $('toast'); el.textContent = msg; el.classList.add('on');
  clearTimeout(toastTimer); toastTimer = setTimeout(() => el.classList.remove('on'), 1700);
};
App.flash = () => {
  const f = $('flash'); f.classList.add('on');
  requestAnimationFrame(() => requestAnimationFrame(() => f.classList.remove('on')));
};
App.tip = s => { const el = $('tip'); el.hidden = !s; if (s) el.textContent = s; };

/* 소리: 작은 신디사이저 */
let ac = null;
const actx = () => {
  if (!ac) { try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { ac = null; } }
  if (ac && ac.state === 'suspended') ac.resume().catch(() => {});
  return ac;
};
document.addEventListener('pointerdown', actx);
document.addEventListener('keydown', actx);
App.tone = (f, d = 0.12, type = 'sine', when = 0, vol = 0.14) => {
  if (App.muted) return;
  const a = actx(); if (!a) return;
  const o = a.createOscillator(), g = a.createGain(), t0 = a.currentTime + when;
  o.type = type; o.frequency.setValueAtTime(f, t0);
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(vol, t0 + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + d);
  o.connect(g); g.connect(a.destination);
  o.start(t0); o.stop(t0 + d + 0.03);
};
App.glide = (f1, f2, d = 0.3, type = 'triangle', vol = 0.12, when = 0) => {
  if (App.muted) return;
  const a = actx(); if (!a) return;
  const o = a.createOscillator(), g = a.createGain(), t0 = a.currentTime + when;
  o.type = type;
  o.frequency.setValueAtTime(f1, t0); o.frequency.exponentialRampToValueAtTime(f2, t0 + d);
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(vol, t0 + 0.03);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + d);
  o.connect(g); g.connect(a.destination);
  o.start(t0); o.stop(t0 + d + 0.03);
};
const SFX = {
  click: () => App.tone(880, 0.06, 'sine', 0, 0.08),
  pop: () => { App.tone(620, 0.08, 'triangle'); App.tone(930, 0.1, 'triangle', 0.05); },
  eat: () => { App.tone(523, 0.07, 'square', 0, 0.05); App.tone(784, 0.1, 'triangle', 0.06); },
  star: () => [784, 988, 1175, 1568].forEach((f, i) => App.tone(f, 0.16, 'triangle', i * 0.06)),
  bad: () => { App.tone(240, 0.22, 'square', 0, 0.05); App.tone(170, 0.3, 'square', 0.13, 0.05); },
  win: () => [523, 659, 784, 1047, 784, 1047].forEach((f, i) => App.tone(f, 0.2, 'triangle', i * 0.11))
};
App.sfx = k => { if (SFX[k]) SFX[k](); };

/* 효과: 색종이, 떠오르는 글자 */
const confGeo = new T.PlaneGeometry(0.2, 0.13);
const COLS = [0xff6fae, 0xffc93c, 0x9b7bff, 0x46cdb4, 0x6fc3ff, 0xff9a5a];
App.confetti = (scene, pos, n = 60, power = 1) => {
  for (let i = 0; i < n; i++) {
    const m = new T.Mesh(confGeo, new T.MeshBasicMaterial({ color: COLS[i % COLS.length], side: T.DoubleSide, transparent: true }));
    m.position.copy(pos);
    const a = Math.random() * Math.PI * 2, s = (1 + Math.random() * 3) * power;
    m.userData = { kind: 'conf', life: 1.4 + Math.random(), v: new T.Vector3(Math.cos(a) * s, (3 + Math.random() * 5) * power, Math.sin(a) * s), r: new T.Vector3(Math.random() * 9, Math.random() * 9, 0) };
    scene.add(m); App.fx.push(m);
  }
};
App.floatText = (scene, pos, text, color = '#ff4f9a') => {
  const c = document.createElement('canvas'); c.width = 256; c.height = 128;
  const x = c.getContext('2d');
  x.font = '80px Jua, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle';
  x.lineWidth = 14; x.strokeStyle = '#fff'; x.lineJoin = 'round';
  x.strokeText(text, 128, 64); x.fillStyle = color; x.fillText(text, 128, 64);
  const s = new T.Sprite(new T.SpriteMaterial({ map: new T.CanvasTexture(c), transparent: true, depthTest: false }));
  s.scale.set(1.6, 0.8, 1); s.position.copy(pos);
  s.userData = { kind: 'float', life: 1, v: new T.Vector3(0, 1.6, 0) };
  scene.add(s); App.fx.push(s);
};
const updateFx = dt => {
  for (let i = App.fx.length - 1; i >= 0; i--) {
    const m = App.fx[i], u = m.userData;
    u.life -= dt;
    if (u.kind === 'conf') {
      u.v.y -= 9 * dt; u.v.multiplyScalar(0.985);
      m.rotation.x += u.r.x * dt; m.rotation.y += u.r.y * dt;
      m.material.opacity = Math.min(1, u.life * 2);
    } else {
      m.material.opacity = Math.max(0, u.life);
    }
    m.position.addScaledVector(u.v, dt);
    if (u.life <= 0) {
      if (m.parent) m.parent.remove(m);
      if (m.material.map) m.material.map.dispose();
      m.material.dispose();
      App.fx.splice(i, 1);
    }
  }
};

/* 화면 전환 */
App.go = name => {
  if (!App.games[name]) name = 'menu';
  const g = App.games[name];
  if (App.cur && App.cur.exit) App.cur.exit();
  App.hideOverlay(); App.setScore(null); App.tip(null);
  App.cur = g; App.curName = name;
  document.querySelectorAll('[data-show]').forEach(el => { el.hidden = !el.dataset.show.split(' ').includes(name); });
  $('gameTitle').textContent = g.title;
  $('homeBtn').hidden = name === 'menu';
  if (g.enter) g.enter();
  App.resize();
  const h = name === 'menu' ? '' : '#' + name;
  if (location.hash !== h) { try { history.replaceState(null, '', h || location.pathname + location.search); } catch (e) {} }
};

/* 그리기 반복 */
const clock = new T.Clock();
const loop = () => {
  requestAnimationFrame(loop);
  const dt = Math.min(clock.getDelta(), 0.05), t = clock.elapsedTime, g = App.cur;
  if (!g) return;
  if (g.update) g.update(dt, t);
  if (g.scene) { updateFx(dt); renderer.render(g.scene, g.camera); }
  if (App.after) App.after(dt, t);
};
App.start = () => requestAnimationFrame(loop);
}
