/* 유니콘 꼬리잡기: 3D 스네이크. 벽은 통과해서 반대편으로 나와요. */
{
const T = THREE, N = 13, H = (N - 1) / 2;
const G = { title: '유니콘 꼬리잡기' };
const sc = G.scene = App.makeScene('#ffd9ef', '#d6ecff');
const cam = G.camera = App.cam(45);

/* 정원 판 */
const gr = App.mesh(new T.CylinderGeometry(40, 40, 0.5, 48), 0x9fe3b5); gr.position.y = -0.85; sc.add(gr);
const rim = App.mesh(new T.BoxGeometry(N + 0.9, 0.5, N + 0.9), 0xff9ccf); rim.position.y = -0.4; sc.add(rim);
const cv = document.createElement('canvas'); cv.width = cv.height = N * 16;
const c2 = cv.getContext('2d');
for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) { c2.fillStyle = (i + j) % 2 ? '#fbe1f0' : '#efe6ff'; c2.fillRect(i * 16, j * 16, 16, 16); }
const tex = new T.CanvasTexture(cv); tex.magFilter = T.NearestFilter;
const side = App.mat(0xffc2e0);
const board = new T.Mesh(new T.BoxGeometry(N, 0.4, N), [side, side, App.mat(0xffffff, { map: tex }), side, side, side]);
board.position.y = -0.2; board.receiveShadow = true; sc.add(board);
const bushGeo = new T.SphereGeometry(0.4, 14, 10), bushC = [0xffffff, 0xffb3d6, 0xd9c6ff];
let bi = 0;
for (let i = -H - 1; i <= H + 1; i++) {
  const spots = [[i, -H - 1.15], [i, H + 1.15]];
  if (Math.abs(i) <= H) spots.push([-H - 1.15, i], [H + 1.15, i]);
  spots.forEach(([x, z]) => {
    const b = App.mesh(bushGeo, bushC[bi++ % 3]); b.position.set(x, -0.05, z); sc.add(b);
  });
}
[[-10, -4, 0xffb3d6], [10, -5, 0xc9b6ff], [-10.5, 5, 0x9fe3c0], [10.5, 4, 0xffd27a]].forEach(([x, z, c]) => {
  const t = App.makeTree(c); t.position.set(x, -0.6, z); t.scale.setScalar(1.5); sc.add(t);
});
[[-7, 9, -12], [6, 10, -14], [0, 11, -18]].forEach(([x, y, z]) => { const c = App.makeCloud(); c.position.set(x, y, z); c.scale.setScalar(1.6); sc.add(c); });

/* 유니콘, 꼬리, 먹이 */
const uni = App.makeUnicorn(); uni.scale.setScalar(0.34); sc.add(uni);
const segGeo = new T.SphereGeometry(0.36, 18, 14);
const segs = [];
const seg = i => {
  if (!segs[i]) { const m = App.mesh(segGeo, App.RAINBOW[i % 6]); sc.add(m); segs[i] = m; }
  return segs[i];
};
const FOODS = [() => App.makeStar(), () => App.makeHeart(), App.makeStrawberry, App.makeCandy, App.makeCupcake, App.makeDonut];
const wx = c => c - H;

let snake, from, dir, queue, acc, step, score, running, dead, food, heading, eatPulse, deadT, active = false;

const placeFood = spec => {
  if (food && food.mesh) sc.remove(food.mesh);
  const free = [];
  for (let x = 0; x < N; x++) for (let z = 0; z < N; z++) if (!snake.some(p => p.x === x && p.z === z)) free.push({ x, z });
  const f = spec || free[Math.floor(Math.random() * free.length)];
  const k = spec ? spec.k : Math.floor(Math.random() * FOODS.length);
  const mesh = FOODS[k]();
  mesh.scale.setScalar(k < 2 ? 0.55 : 0.95);
  mesh.position.set(wx(f.x), 0.5, wx(f.z));
  sc.add(mesh);
  food = { x: f.x, z: f.z, k, mesh };
};

const reset = () => {
  snake = [{ x: 6, z: 8 }, { x: 6, z: 9 }, { x: 6, z: 10 }];
  from = snake.map(p => ({ ...p }));
  dir = { x: 0, z: -1 }; queue = []; acc = 0; step = 0.32; score = 0;
  running = false; dead = false; deadT = 0; heading = Math.PI; eatPulse = 0;
  uni.rotation.set(0, heading, 0);
  segs.forEach(m => { m.visible = false; });
  placeFood();
  App.setScore('별 0개');
};

const turn = (dx, dz) => {
  if (!running) return;
  const last = queue.length ? queue[queue.length - 1] : dir;
  if ((last.x === -dx && last.z === -dz) || (last.x === dx && last.z === dz)) return;
  if (queue.length < 3) queue.push({ x: dx, z: dz });
};

const die = () => {
  running = false; dead = true; deadT = 0; acc = step; active = false;
  App.sfx('bad');
  App.save.set('snakeRun', null);
  const best = App.best('snake', score);
  setTimeout(() => {
    if (App.curName !== 'snake' || !dead) return;
    App.overlay('앗, 꼬리에 콩!', `맛있는 걸 ${score}개 먹었어요. (최고 기록 ${best}개)`, '다시 하기', start);
  }, 900);
};

const tick = () => {
  if (queue.length) dir = queue.shift();
  const h = snake[0];
  const nh = { x: (h.x + dir.x + N) % N, z: (h.z + dir.z + N) % N };
  const eat = nh.x === food.x && nh.z === food.z;
  const body = eat ? snake : snake.slice(0, -1);
  if (body.some(p => p.x === nh.x && p.z === nh.z)) { die(); return; }
  from = snake.map(p => ({ ...p }));
  snake.unshift(nh);
  if (eat) {
    from.push({ ...from[from.length - 1] });
    score++; eatPulse = 1;
    const pos = new T.Vector3(wx(nh.x), 1.4, wx(nh.z));
    App.floatText(sc, pos, '+1');
    App.confetti(sc, pos, 14, 0.6);
    if (score % 10 === 0) { App.sfx('star'); App.toast(`우와! ${score}개 먹었어요!`); App.confetti(sc, pos, 80, 1.2); }
    else App.sfx('eat');
    step = Math.max(0.13, 0.32 - score * 0.008);
    App.setScore(`별 ${score}개`);
    placeFood();
    saveRun();
  } else snake.pop();
};

const start = () => { reset(); running = true; active = true; App.hideOverlay(); App.save.set('snakeRun', null); };

/* 저장과 이어하기 */
const saveRun = () => {
  if (!active) return;
  App.save.set('snakeRun', { snake: snake.map(p => [p.x, p.z]), dir: [dir.x, dir.z], score, food: [food.x, food.z, food.k] });
};
const okCell = v => Array.isArray(v) && Number.isInteger(v[0]) && Number.isInteger(v[1]) && v[0] >= 0 && v[0] < N && v[1] >= 0 && v[1] < N;
const validRun = r => !!r && Array.isArray(r.snake) && r.snake.length >= 2 && r.snake.length < N * N && r.snake.every(okCell)
  && Array.isArray(r.dir) && Math.abs(r.dir[0]) + Math.abs(r.dir[1]) === 1 && okCell(r.food)
  && Number.isInteger(r.food[2]) && r.food[2] >= 0 && r.food[2] < FOODS.length
  && Number.isInteger(r.score) && r.score >= 0;
const loadRun = r => {
  reset();
  snake = r.snake.map(([x, z]) => ({ x, z }));
  from = snake.map(p => ({ ...p }));
  dir = { x: r.dir[0], z: r.dir[1] }; heading = Math.atan2(dir.x, dir.z); uni.rotation.y = heading;
  score = r.score; step = Math.max(0.13, 0.32 - score * 0.008);
  placeFood({ x: r.food[0], z: r.food[1], k: r.food[2] });
  App.setScore(`별 ${score}개`);
  active = true;
};
const resume = () => { running = true; acc = 0; queue = []; App.hideOverlay(); };
const pause = () => {
  if (!running) return;
  running = false; saveRun();
  App.overlay('잠깐 쉬는 중', `별 ${score}개까지 먹었어요. 준비되면 계속해요!`, '계속하기', resume);
};
G.onHide = pause;

const draw = (k, t, dt) => {
  const e = k * k * (3 - 2 * k);
  snake.forEach((p, i) => {
    const f = from[i] || p;
    let x = wx(p.x), z = wx(p.z);
    if (Math.abs(p.x - f.x) <= 1 && Math.abs(p.z - f.z) <= 1) { x = wx(f.x) + (wx(p.x) - wx(f.x)) * e; z = wx(f.z) + (wx(p.z) - wx(f.z)) * e; }
    if (i === 0) {
      uni.position.set(x, Math.abs(Math.sin(t * 9)) * 0.08, z);
    } else {
      const m = seg(i - 1);
      m.visible = true;
      const pulse = 1 + Math.max(0, eatPulse - i * 0.12) * 0.35;
      m.position.set(x, 0.36 + Math.sin(t * 8 - i * 0.6) * 0.05, z);
      m.scale.setScalar(pulse * (1 - Math.min(i, 30) * 0.008));
    }
  });
  for (let j = snake.length - 1; j < segs.length; j++) segs[j].visible = false;
  let target = Math.atan2(dir.x, dir.z), d = target - heading;
  d = Math.atan2(Math.sin(d), Math.cos(d));
  heading += d * Math.min(1, dt * 14);
  uni.rotation.y = heading;
  uni.userData.legs.forEach((p, i) => { p.rotation.x = running ? Math.sin(t * 16 + (i % 2 ? 0 : Math.PI) + (i > 1 ? Math.PI : 0)) * 0.5 : 0; });
};

G.update = (dt, t) => {
  if (running) {
    acc += dt;
    while (acc >= step && running) { acc -= step; tick(); }
  }
  eatPulse = Math.max(0, eatPulse - dt * 2.5);
  draw(running ? acc / step : (dead ? 1 : 0), t, dt);
  if (dead) { deadT += dt; uni.rotation.y += dt * 12 * Math.max(0, 1 - deadT); uni.rotation.z = Math.sin(deadT * 10) * 0.2 * Math.max(0, 1 - deadT); }
  if (food) { food.mesh.rotation.y = t * 2; food.mesh.position.y = 0.55 + Math.sin(t * 3) * 0.12; }
};

G.onResize = asp => {
  const s = Math.max(1.05, 1.3 / asp);
  cam.position.set(0, 12 * s, 9.5 * s);
  cam.lookAt(0, 0, asp < 1 ? 1.6 : 0.8);
};

/* 조작: 방향키, 쓱 밀기, 화면 버튼 */
const KEYS = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0], w: [0, -1], s: [0, 1], a: [-1, 0], d: [1, 0] };
G.onKey = e => {
  const d = KEYS[e.key] || KEYS[e.key.toLowerCase()];
  if (d) { e.preventDefault(); turn(d[0], d[1]); }
};
let sw = null;
const pd = e => { sw = { x: e.clientX, y: e.clientY }; };
const pu = e => {
  if (!sw) return;
  const dx = e.clientX - sw.x, dy = e.clientY - sw.y; sw = null;
  if (Math.max(Math.abs(dx), Math.abs(dy)) < 24) return;
  if (Math.abs(dx) > Math.abs(dy)) turn(dx > 0 ? 1 : -1, 0); else turn(0, dy > 0 ? 1 : -1);
};
const PAD = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
App.$('pad').addEventListener('pointerdown', e => {
  const b = e.target.closest('button'); if (!b) return;
  e.preventDefault(); const d = PAD[b.dataset.d]; turn(d[0], d[1]);
});

G.enter = () => {
  reset();
  App.canvas.addEventListener('pointerdown', pd);
  App.canvas.addEventListener('pointerup', pu);
  App.tip('방향키, 화살표 버튼, 또는 화면을 쓱 밀어서 움직여요');
  const r = App.save.get('snakeRun');
  if (validRun(r)) {
    loadRun(r);
    App.overlay('이어서 할까요?', `지난번에 별 ${score}개까지 먹었어요. 꼬리도 그대로 있어요!`, '이어하기', resume, '새로 시작', start);
  } else {
    App.overlay('유니콘 꼬리잡기', '별, 하트, 딸기를 먹으면 무지개 꼬리가 길어져요. 울타리를 지나가면 반대편으로 나와요. 내 꼬리에 부딪히지 않게 조심!', '시작!', start);
  }
};
G.exit = () => {
  saveRun();
  running = false; dead = false; active = false;
  App.canvas.removeEventListener('pointerdown', pd);
  App.canvas.removeEventListener('pointerup', pu);
};
App.games.snake = G;
}
