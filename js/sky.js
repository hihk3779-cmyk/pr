/* 유니콘 하늘 여행: 날개 유니콘이 하늘을 날아요. 별(+1)과 무지개 고리(+3)를 모으고 먹구름은 피해요. */
{
const T = THREE, PI = Math.PI, $ = App.$;
const G = { title: '유니콘 하늘 여행' };
const sc = G.scene = App.makeScene('#8fd0ff', '#ffe1f0');
const cam = G.camera = App.cam(50);
const M = App.mesh;

/* 배경: 먼 언덕과 구름이 천천히 지나가요 */
const far = [], mid = [];
for (let i = 0; i < 9; i++) {
  const h = M(new T.SphereGeometry(5 + (i % 3), 24, 16), [0x9fe3b5, 0xffc2dc, 0xc9b6ff][i % 3]);
  h.position.set(-36 + i * 9, -6.5, -22); h.castShadow = false; sc.add(h); far.push(h);
}
for (let i = 0; i < 7; i++) {
  const c = App.makeCloud(); c.scale.setScalar(1 + Math.random() * 0.8);
  c.position.set(-28 + i * 9, 1 + Math.random() * 8, -9 - Math.random() * 4); sc.add(c); mid.push(c);
}

/* 유니콘 */
const rig = new T.Group(); sc.add(rig);
const uni = App.makeUnicorn({ wings: true }); uni.scale.setScalar(0.45); uni.rotation.y = PI / 2; uni.position.y = -0.85; rig.add(uni);
uni.userData.legs.forEach((p, i) => { p.rotation.x = i < 2 ? -0.6 : 0.6; });

/* 날아오는 것들 */
const ringGeo = new T.TorusGeometry(0.9, 0.13, 10, 32);
const makeStorm = () => {
  const g = App.makeCloud();
  g.children.forEach(m => m.material.color.set(0x8a8fa8));
  [-1, 1].forEach(s => { const e = M(new T.SphereGeometry(0.1, 8, 6), 0x2b1838); e.position.set(s * 0.28, 0.1, 0.75); g.add(e); });
  const bolt = M(new T.ConeGeometry(0.16, 0.9, 4), 0xffd23f, { emissive: new T.Color(0x664d00) });
  bolt.position.set(0.2, -0.95, 0.2); bolt.rotation.z = 0.3; bolt.rotation.x = PI; g.add(bolt);
  g.scale.setScalar(0.8);
  return g;
};
const KINDS = [
  { k: 'star', w: 5, make: () => { const m = App.makeStar(); m.scale.setScalar(0.65); return m; } },
  { k: 'ring', w: 2.2, make: () => { const m = M(ringGeo, App.RAINBOW[Math.floor(Math.random() * 6)], { emissive: new T.Color(0x222222) }); m.rotation.y = PI / 2 - 0.55; return m; } },
  { k: 'storm', w: 2.6, make: makeStorm }
];
const pick = () => { const sum = KINDS.reduce((a, k) => a + k.w, 0); let r = Math.random() * sum; for (const k of KINDS) { r -= k.w; if (r <= 0) return k; } return KINDS[0]; };

let items = [], score = 0, lives = 3, running = false, active = false, spawnT = 0, ty = 4, y = 4, keyDir = 0, hurtT = 0, ux = -5, edge = 10, lvl = 0;
const Y0 = 0.9, Y1 = 7.6;
const hearts = () => { $('hearts').textContent = '♥'.repeat(lives) + '♡'.repeat(Math.max(0, 3 - lives)); };
const clear = () => { items.forEach(it => sc.remove(it.mesh)); items = []; };
const reset = () => { clear(); score = 0; lives = 3; lvl = 0; running = false; spawnT = 0.6; y = ty = 4; hurtT = 0; keyDir = 0; App.setScore('0점'); hearts(); };
const start = () => { reset(); running = true; active = true; App.save.set('skyRun', null); };

const saveRun = () => { if (active) App.save.set('skyRun', { score, lives, lvl }); };
const isInt = (v, lo, hi) => Number.isInteger(v) && v >= lo && v <= hi;
const validRun = r => !!r && isInt(r.score, 0, 1e6) && isInt(r.lives, 1, 5) && isInt(r.lvl, 0, 1e5);
const resume = () => { running = true; spawnT = 0.8; };
const pause = () => {
  if (!running) return;
  running = false; clear(); saveRun();
  App.overlay('잠깐 쉬는 중', `지금 ${score}점이에요. 준비되면 다시 날아요!`, '계속하기', resume);
};
G.onHide = pause;

const gameOver = () => {
  running = false; active = false;
  App.save.set('skyRun', null);
  const best = App.best('sky', score);
  App.sfx('bad');
  setTimeout(() => {
    if (App.curName !== 'sky' || running) return;
    App.overlay('비구름에 쏙!', `하늘 여행 ${score}점! (최고 기록 ${best}점)`, '다시 날기', start);
  }, 700);
};
const gain = (n, pos, color) => {
  score += n; App.setScore(`${score}점`);
  App.floatText(sc, pos, '+' + n, color);
  const l = Math.floor(score / 30);
  if (l > lvl && lives < 5) { lives++; hearts(); App.toast('하트 보너스! ♥'); }
  lvl = Math.max(lvl, l);
  saveRun();
};

G.update = (dt, t) => {
  const speed = Math.min(9, 4 + score * 0.04);
  if (running) {
    spawnT -= dt;
    if (spawnT <= 0) {
      const k = pick(), mesh = k.make();
      mesh.position.set(edge, Y0 + 0.4 + Math.random() * (Y1 - Y0 - 0.8), 0);
      sc.add(mesh); items.push({ mesh, k: k.k, done: false });
      spawnT = Math.max(0.55, 1.1 - score * 0.006) * (0.75 + Math.random() * 0.5);
    }
  }
  if (keyDir) ty = Math.max(Y0, Math.min(Y1, ty + keyDir * dt * 6));
  const prevY = y;
  y += (ty - y) * Math.min(1, dt * 6);
  rig.position.set(ux, y, 0);
  rig.rotation.z = Math.max(-0.5, Math.min(0.5, (y - prevY) / Math.max(dt, 1e-3) * 0.08));
  uni.userData.wings.forEach(w => { w.rotation.z = w.userData.side * Math.sin(t * 12) * 0.45; });
  hurtT = Math.max(0, hurtT - dt);
  uni.visible = hurtT <= 0 || Math.floor(t * 12) % 2 === 0;

  for (let i = items.length - 1; i >= 0; i--) {
    const it = items[i], m = it.mesh;
    const px = m.position.x;
    m.position.x -= (running ? speed : speed * 0.3) * dt;
    if (it.k === 'star') m.rotation.y += dt * 3;
    if (it.k === 'storm') m.position.y += Math.sin(t * 2 + i) * dt * 0.3;
    if (running && !it.done) {
      const dx = m.position.x - ux, dy = m.position.y - y;
      if (it.k === 'star' && Math.hypot(dx, dy) < 0.85) {
        it.done = true; App.sfx('eat'); gain(1, m.position.clone().add(new T.Vector3(0, 0.8, 0)), '#e0a514');
        sc.remove(m); items.splice(i, 1); continue;
      }
      if (it.k === 'ring' && px > ux && m.position.x <= ux) {
        it.done = true;
        if (Math.abs(dy) < 0.75) { App.sfx('star'); gain(3, m.position.clone().add(new T.Vector3(0, 1.2, 0)), '#ff4f9a'); App.confetti(sc, m.position, 24, 0.7); m.material.emissive.set(0xffffff); }
      }
      if (it.k === 'storm' && hurtT <= 0 && Math.abs(dx) < 0.9 && Math.abs(dy) < 0.75) {
        it.done = true; hurtT = 1.5; lives--; hearts(); App.sfx('bad');
        App.floatText(sc, rig.position.clone().add(new T.Vector3(0, 1.2, 0)), '앗 차가워!', '#5a6a8a');
        if (lives <= 0) gameOver(); else saveRun();
      }
    }
    if (m.position.x < -edge - 2) { sc.remove(m); items.splice(i, 1); }
  }
  const sp = running ? speed : 1.2;
  far.forEach(h => { h.position.x -= sp * 0.08 * dt; if (h.position.x < -40) h.position.x += 81; });
  mid.forEach(c => { c.position.x -= sp * 0.35 * dt; if (c.position.x < -34) c.position.x += 63; });
};

G.onResize = asp => {
  const d = Math.max(13, 7.5 / (0.466 * asp));
  cam.position.set(0, 4.2, d); cam.lookAt(0, 4.2, 0);
  const halfW = 0.466 * d * asp;
  edge = halfW + 2; ux = -halfW * 0.55;
};

/* 조작: 마우스/손가락 높이를 따라가요, 위·아래 방향키 */
const plane = new T.Plane(new T.Vector3(0, 0, 1), 0), hit = new T.Vector3();
const follow = e => { if (App.ray(e, cam).ray.intersectPlane(plane, hit)) ty = Math.max(Y0, Math.min(Y1, hit.y)); };
G.onKey = (e, up) => {
  const k = e.key;
  if (k === 'ArrowUp' || k === 'w' || k === 'W') { e.preventDefault(); keyDir = up ? (keyDir > 0 ? 0 : keyDir) : 1; }
  if (k === 'ArrowDown' || k === 's' || k === 'S') { e.preventDefault(); keyDir = up ? (keyDir < 0 ? 0 : keyDir) : -1; }
};
G.enter = () => {
  reset();
  App.canvas.addEventListener('pointermove', follow);
  App.canvas.addEventListener('pointerdown', follow);
  App.tip('마우스나 손가락을 위아래로 움직이면 유니콘이 따라 날아요');
  const r = App.save.get('skyRun');
  if (validRun(r)) {
    score = r.score; lives = r.lives; lvl = r.lvl; active = true; App.setScore(`${score}점`); hearts();
    App.overlay('이어서 날아요?', `지난번에 ${score}점까지 날았어요. 하트도 ${lives}개 그대로예요!`, '이어하기', resume, '새로 시작', start);
  } else {
    App.overlay('유니콘 하늘 여행', '별을 모으고 무지개 고리 한가운데를 지나가면 3점! 번개 치는 먹구름은 피해요.', '날아가자!', start);
  }
};
G.exit = () => {
  saveRun(); running = false; active = false; clear();
  App.canvas.removeEventListener('pointermove', follow);
  App.canvas.removeEventListener('pointerdown', follow);
};
App.games.sky = G;
}
