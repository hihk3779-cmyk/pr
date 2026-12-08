/* 냠냠 디저트 파티: 떨어지는 디저트를 토끼가 받아먹어요. 매운 고추는 피하기! */
{
const T = THREE, PI = Math.PI;
const G = { title: '냠냠 디저트 파티' };
const sc = G.scene = App.makeScene('#ffe1f0', '#fff3c9');
const cam = G.camera = App.cam(50);
const M = App.mesh, S = (r, a = 20, b = 14) => new T.SphereGeometry(r, a, b);

/* 소풍 동산 */
const gr = M(new T.CylinderGeometry(60, 60, 0.5, 48), 0xa6e8bd); gr.position.y = -0.25; sc.add(gr);
const cv = document.createElement('canvas'); cv.width = 128; cv.height = 32;
const c2 = cv.getContext('2d');
for (let i = 0; i < 16; i++) for (let j = 0; j < 4; j++) { c2.fillStyle = (i + j) % 2 ? '#ff9cc8' : '#ffffff'; c2.fillRect(i * 8, j * 8, 8, 8); }
const bt = new T.CanvasTexture(cv); bt.magFilter = T.NearestFilter;
const blanket = new T.Mesh(new T.PlaneGeometry(16, 4), App.mat(0xffffff, { map: bt }));
blanket.rotation.x = -PI / 2; blanket.position.y = 0.01; blanket.receiveShadow = true; sc.add(blanket);
[[-7, -6, 0xffb3d6], [-3.5, -9, 0x9fe3c0], [4, -7, 0xc9b6ff], [8, -10, 0xffd27a], [-10, -12, 0xc9b6ff], [11, -6, 0xffb3d6]].forEach(([x, z, c]) => {
  const t = App.makeTree(c); t.position.set(x, 0, z); t.scale.setScalar(1.6); sc.add(t);
});
const castle = App.makeCastle(false); castle.position.set(7, 0, -24); castle.scale.setScalar(1.3); sc.add(castle);
const rb = App.makeRainbow(7); rb.position.set(-5, 0, -26); sc.add(rb);
const clouds = [[-8, 11, -16], [3, 13, -20], [10, 10, -14]].map(([x, y, z]) => { const c = App.makeCloud(); c.position.set(x, y, z); c.scale.setScalar(1.8); sc.add(c); return c; });

/* 토끼 */
const bunny = new T.Group(); sc.add(bunny);
const bodyMat = App.mat(0xfffafc);
const body = new T.Mesh(S(0.85, 28, 20), bodyMat); body.castShadow = true;
body.position.y = 0.85; body.scale.set(1, 0.92, 0.9); bunny.add(body);
const ears = [-1, 1].map(s => {
  const e = new T.Group(); e.position.set(s * 0.35, 1.5, -0.05); e.rotation.z = -s * 0.2; bunny.add(e);
  const o = new T.Mesh(S(0.22), bodyMat); o.castShadow = true; o.scale.set(1, 3, 0.6); o.position.y = 0.6; e.add(o);
  const i = M(S(0.12), 0xffb3d1); i.scale.set(1, 2.6, 0.4); i.position.set(0, 0.6, 0.1); e.add(i);
  return e;
});
const bow = new T.Group(); bow.position.set(0.42, 1.6, 0.15); bunny.add(bow);
[-1, 1].forEach(s => { const c = M(new T.ConeGeometry(0.1, 0.22, 10), 0xff6fae); c.position.x = s * 0.1; c.rotation.z = s * PI / 2; bow.add(c); });
bow.add(M(S(0.05), 0xff6fae));
[-1, 1].forEach(s => {
  const e = M(S(0.1, 12, 10), 0x2b1838); e.position.set(s * 0.3, 1.08, 0.7); e.scale.set(1, 1.2, 1); bunny.add(e);
  const h = M(S(0.035, 8, 6), 0xffffff); h.position.set(s * 0.3 + 0.035, 1.13, 0.79); bunny.add(h);
  const c = M(S(0.11, 12, 8), 0xffa3c9); c.position.set(s * 0.52, 0.86, 0.6); c.scale.set(1, 0.6, 0.5); bunny.add(c);
  const f = M(S(0.25), 0xfffafc); f.position.set(s * 0.4, 0.12, 0.3); f.scale.set(1.2, 0.6, 1.5); bunny.add(f);
});
bunny.add(Object.assign(M(S(0.06, 10, 8), 0xff8fb8), {}).translateY(0.94).translateZ(0.78));
const mouth = new T.Group(); mouth.position.set(0, 0.68, 0.74); bunny.add(mouth);
const mIn = M(S(0.2, 18, 12), 0x8a1f3d); mIn.scale.set(1.2, 0.3, 0.5); mouth.add(mIn);
const tongue = M(S(0.11, 12, 8), 0xff7a9c); tongue.position.set(0, -0.04, 0.04); tongue.scale.set(1.2, 0.5, 0.6); mouth.add(tongue);
const tail = M(S(0.2), 0xffffff); tail.position.set(0, 0.7, -0.82); bunny.add(tail);

/* 떨어지는 것들 */
const KINDS = [
  { make: App.makeCupcake, pts: 1, w: 3, s: 1.1 },
  { make: App.makeDonut, pts: 1, w: 3, s: 1.2 },
  { make: App.makeCandy, pts: 1, w: 3, s: 1.2 },
  { make: App.makeStrawberry, pts: 1, w: 3, s: 1.3 },
  { make: App.makeIceCream, pts: 2, w: 2, s: 1.1 },
  { make: () => App.makeStar(), pts: 5, w: 0.7, s: 0.7, star: true },
  { make: App.makeChili, bad: true, w: 2.2, s: 1.1 }
];
const TOTAL_W = KINDS.reduce((a, k) => a + k.w, 0);
const pickKind = () => { let r = Math.random() * TOTAL_W; for (const k of KINDS) { r -= k.w; if (r <= 0) return k; } return KINDS[0]; };

let items = [], score, lives, running, spawnT, bx, tx, keyDir, hurtT, chompT, mouthOpen, xr = 5, topY = 9, dist = 11;

const hearts = () => { App.$('hearts').textContent = '♥'.repeat(lives) + '♡'.repeat(Math.max(0, 3 - lives)); };
const clear = () => { items.forEach(it => sc.remove(it.mesh)); items = []; };
const reset = () => {
  clear(); score = 0; lives = 3; running = false; spawnT = 0.5; bx = 0; tx = 0; keyDir = 0; hurtT = 0; chompT = 0; mouthOpen = 0.3;
  bunny.position.set(0, 0, 0); bunny.scale.setScalar(1); catchIt.lvl = 0;
  App.setScore('0점'); hearts();
};
const start = () => { reset(); running = true; active = true; App.save.set('eatRun', null); };

const spawn = () => {
  const k = pickKind(), mesh = k.make();
  mesh.scale.setScalar(k.s);
  mesh.position.set((Math.random() * 2 - 1) * xr, topY, 0);
  mesh.rotation.set(Math.random() * 0.6, Math.random() * PI, Math.random() * 0.4);
  sc.add(mesh);
  items.push({ mesh, k, spin: (Math.random() * 2 - 1) * 2.5 });
};

/* 저장과 이어하기 */
let active = false;
const saveRun = () => { if (active) App.save.set('eatRun', { score, lives, lvl: catchIt.lvl || 0 }); };
const isInt = (v, lo, hi) => Number.isInteger(v) && v >= lo && v <= hi;
const validRun = r => !!r && isInt(r.score, 0, 1e6) && isInt(r.lives, 1, 5) && isInt(r.lvl, 0, 1e5);
const loadRun = r => {
  reset();
  score = r.score; lives = r.lives; catchIt.lvl = r.lvl; active = true;
  App.setScore(`${score}점`); hearts();
};
const resume = () => { running = true; spawnT = 0.8; };
const pause = () => {
  if (!running) return;
  running = false; clear(); saveRun();
  App.overlay('잠깐 쉬는 중', `지금 ${score}점이에요. 준비되면 계속해요!`, '계속하기', resume);
};
G.onHide = pause;

const gameOver = () => {
  running = false; active = false;
  App.save.set('eatRun', null);
  const best = App.best('eat', score);
  App.sfx('bad');
  setTimeout(() => {
    if (App.curName !== 'eat' || running) return;
    App.overlay('배불러요!', `디저트 ${score}점을 먹었어요. (최고 기록 ${best}점)`, '다시 하기', start);
  }, 700);
};

const catchIt = it => {
  const p = it.mesh.position.clone(); p.y += 1;
  if (it.k.bad) {
    lives--; hurtT = 1; hearts();
    App.sfx('bad'); App.floatText(sc, p, '앗 매워!', '#e8312f');
    if (lives <= 0) gameOver(); else saveRun();
    return;
  }
  score += it.k.pts; chompT = 0.22;
  App.setScore(`${score}점`);
  App.floatText(sc, p, '+' + it.k.pts, it.k.star ? '#e0a514' : '#ff4f9a');
  if (it.k.star) { App.sfx('star'); App.confetti(sc, p, 40, 0.9); } else App.sfx('eat');
  const lvl = Math.floor(score / 25);
  if (lvl > (catchIt.lvl || 0) && lives < 5) { lives++; hearts(); App.toast('하트 보너스! ♥'); }
  catchIt.lvl = lvl;
  saveRun();
};

G.update = (dt, t) => {
  if (running) {
    spawnT -= dt;
    if (spawnT <= 0) { spawn(); spawnT = Math.max(0.45, 1.15 - score * 0.012) * (0.7 + Math.random() * 0.6); }
  }
  const speed = Math.min(6.5, 2.4 + score * 0.05);
  if (keyDir) tx = Math.max(-xr, Math.min(xr, tx + keyDir * dt * 9));
  const prev = bx;
  bx += (tx - bx) * Math.min(1, dt * 12);
  const vel = (bx - prev) / Math.max(dt, 1e-3);
  const grow = 1 + Math.min(score, 80) * 0.004;
  bunny.scale.setScalar(grow);
  bunny.position.x = bx + (hurtT > 0 ? Math.sin(t * 60) * 0.08 * hurtT : 0);
  bunny.position.y = Math.abs(Math.sin(t * 6)) * (Math.abs(vel) > 0.5 ? 0.18 : 0.05);
  bunny.rotation.z = Math.max(-0.25, Math.min(0.25, -vel * 0.03));
  ears.forEach((e, i) => { e.rotation.z = (i ? -0.2 : 0.2) + Math.sin(t * 4 + i) * 0.08; });

  let near = false;
  for (let i = items.length - 1; i >= 0; i--) {
    const it = items[i], m = it.mesh;
    m.position.y -= speed * dt;
    m.rotation.y += it.spin * dt;
    const dx = Math.abs(m.position.x - bx), y = m.position.y;
    if (!it.k.bad && dx < 1.6 && y < 4 && y > 0.3) near = true;
    if (running && y < 1.7 * grow && y > 0.25 && dx < 0.95 * grow) { catchIt(it); sc.remove(m); items.splice(i, 1); continue; }
    if (y < -1) { sc.remove(m); items.splice(i, 1); }
  }
  chompT = Math.max(0, chompT - dt); hurtT = Math.max(0, hurtT - dt * 1.2);
  const target = chompT > 0 ? 0.08 : near ? 1 : 0.3;
  mouthOpen += (target - mouthOpen) * Math.min(1, dt * 16);
  mIn.scale.y = 0.15 + mouthOpen * 0.85;
  tongue.visible = mouthOpen > 0.4;
  bodyMat.color.setRGB(1, 0.98 - hurtT * 0.35, 0.99 - hurtT * 0.4);
  clouds.forEach((c, i) => { c.position.x += Math.sin(t * 0.3 + i) * dt * 0.3; });
};

G.onResize = asp => {
  dist = Math.max(11, 4.4 / (0.466 * asp));
  cam.position.set(0, 4.2, dist);
  cam.lookAt(0, 3.4, 0);
  const halfW = 0.466 * dist * asp;
  xr = Math.min(5.5, halfW - 1);
  topY = 3.4 + 0.466 * dist + 1;
};

/* 조작 */
const plane = new T.Plane(new T.Vector3(0, 0, 1), 0), hit = new T.Vector3();
const pm = e => {
  if (e.pointerType === 'mouse' || e.buttons || e.type === 'pointerdown') {
    if (App.ray(e, cam).ray.intersectPlane(plane, hit)) tx = Math.max(-xr, Math.min(xr, hit.x));
  }
};
const hover = e => { if (App.ray(e, cam).ray.intersectPlane(plane, hit)) tx = Math.max(-xr, Math.min(xr, hit.x)); };
G.onKey = (e, up) => {
  const k = e.key;
  if (k === 'ArrowLeft' || k === 'a' || k === 'A') { e.preventDefault(); keyDir = up ? (keyDir < 0 ? 0 : keyDir) : -1; }
  if (k === 'ArrowRight' || k === 'd' || k === 'D') { e.preventDefault(); keyDir = up ? (keyDir > 0 ? 0 : keyDir) : 1; }
};

G.enter = () => {
  reset();
  App.canvas.addEventListener('pointermove', hover);
  App.canvas.addEventListener('pointerdown', pm);
  App.setScore('0점');
  App.tip('마우스나 손가락으로 토끼를 왼쪽, 오른쪽으로 움직여요');
  const r = App.save.get('eatRun');
  if (validRun(r)) {
    loadRun(r);
    App.overlay('이어서 할까요?', `지난번에 ${score}점까지 먹었어요. 하트도 ${lives}개 그대로예요!`, '이어하기', resume, '새로 시작', start);
  } else {
    App.overlay('냠냠 디저트 파티', '하늘에서 떨어지는 컵케이크, 도넛, 사탕을 토끼가 냠냠! 반짝 별은 5점이에요. 빨간 고추는 매우니까 피해요.', '시작!', start);
  }
};
G.exit = () => {
  saveRun();
  running = false; active = false; clear();
  App.canvas.removeEventListener('pointermove', hover);
  App.canvas.removeEventListener('pointerdown', pm);
};
App.games.eat = G;
}
