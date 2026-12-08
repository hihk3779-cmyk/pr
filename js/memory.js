/* 반짝 짝맞추기: 카드를 두 장씩 뒤집어 같은 그림을 찾아요. 단계가 올라가면 카드가 많아져요. */
{
const T = THREE, PI = Math.PI, $ = App.$;
const G = { title: '반짝 짝맞추기' };
const sc = G.scene = App.makeScene('#e9dcff', '#ffe1f0');
const cam = G.camera = App.cam(45);
const M = App.mesh;

const LEVELS = [[3, 4], [4, 4], [4, 5]];
const ITEMS = [() => App.makeStar(), () => App.makeHeart(), App.makeCupcake, App.makeDonut, App.makeCandy, App.makeStrawberry, App.makeIceCream, App.makeCrown, App.makeFlower, App.makeGem];
const ISCALE = [0.7, 0.7, 0.95, 1.1, 1.0, 1.1, 0.9, 1.0, 1.1, 0.9];

/* 카드 뒷면 무늬 */
const cv = document.createElement('canvas'); cv.width = 128; cv.height = 168;
const x = cv.getContext('2d');
x.fillStyle = '#ff8cc6'; x.fillRect(0, 0, 128, 168);
x.fillStyle = 'rgba(255,255,255,.45)';
for (let i = 0; i < 6; i++) for (let j = 0; j < 8; j++) { x.beginPath(); x.arc(10 + i * 22 + (j % 2) * 11, 10 + j * 21, 3, 0, PI * 2); x.fill(); }
x.fillStyle = '#ffd23f'; x.beginPath();
for (let k = 0; k < 10; k++) { const r = k % 2 ? 14 : 32, a = k / 10 * PI * 2 - PI / 2; x.lineTo(64 + Math.cos(a) * r, 84 + Math.sin(a) * r); }
x.fill();
x.strokeStyle = '#fff'; x.lineWidth = 6; x.strokeRect(6, 6, 116, 156);
const backTex = new T.CanvasTexture(cv);
const cardGeo = new T.BoxGeometry(1.3, 1.7, 0.1);
const edgeMat = App.mat(0xffffff), backMat = App.mat(0xffffff, { map: backTex });

const board = M(new T.BoxGeometry(1, 1, 0.3), 0xc9b6ff); board.position.z = -0.4; sc.add(board);
[[-1, 0xffb3d6], [1, 0x9fe3c0]].forEach(([s, c]) => { const t = App.makeTree(c); t.position.set(s * 9, -4.5, -2); t.scale.setScalar(2.2); sc.add(t); });
const sparkles = [];
for (let i = 0; i < 14; i++) { const s = App.makeStar(i % 2 ? 0xffd23f : 0xffffff); s.scale.setScalar(0.18); s.position.set((Math.random() - 0.5) * 16, (Math.random() - 0.5) * 10, -1); sc.add(s); sparkles.push(s); }

let cards = [], open = [], lock = false, level = 0, moves = 0, deck = [], matched = [], active = false;
const clearCards = () => { cards.forEach(c => sc.remove(c.g)); cards = []; };
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const newDeck = lv => {
  const [r, c] = LEVELS[lv], pairs = r * c / 2;
  const kinds = shuffle([...Array(ITEMS.length).keys()]).slice(0, pairs);
  return shuffle(kinds.concat(kinds));
};
const layout = () => {
  clearCards();
  const [rows, cols] = LEVELS[level];
  deck.forEach((kind, i) => {
    const g = new T.Group();
    const r = Math.floor(i / cols), c = i % cols;
    g.position.set((c - (cols - 1) / 2) * 1.55, ((rows - 1) / 2 - r) * 1.95, 0);
    const face = App.mat(matched[i] ? 0xfff2b8 : 0xfffaf0);
    const card = new T.Mesh(cardGeo, [edgeMat, edgeMat, edgeMat, edgeMat, face, backMat]);
    card.castShadow = true; card.userData.idx = i; g.add(card);
    const item = ITEMS[kind](); item.scale.multiplyScalar(ISCALE[kind] * 0.85); item.position.z = 0.4; g.add(item);
    g.rotation.y = matched[i] ? 0 : PI;
    sc.add(g);
    cards.push({ g, card, item, face, target: g.rotation.y, kind });
  });
  board.scale.set(cols * 1.55 + 0.8, rows * 1.95 + 0.8, 1);
  App.setScore(`${level + 1}단계 · ${moves}번`);
  G.onResize(cam.aspect);
};
const saveRun = () => { if (active) App.save.set('memoryRun', { level, deck: deck.slice(), matched: matched.map(Boolean), moves }); };
const validRun = r => {
  if (!r || !Number.isInteger(r.level) || r.level < 0 || r.level >= LEVELS.length) return false;
  const n = LEVELS[r.level][0] * LEVELS[r.level][1];
  if (!Array.isArray(r.deck) || r.deck.length !== n || !Array.isArray(r.matched) || r.matched.length !== n) return false;
  const cnt = {};
  for (const k of r.deck) { if (!Number.isInteger(k) || k < 0 || k >= ITEMS.length) return false; cnt[k] = (cnt[k] || 0) + 1; }
  return Object.values(cnt).every(v => v === 2) && Number.isInteger(r.moves) && r.moves >= 0 && !r.matched.every(Boolean);
};
const startLevel = lv => {
  level = lv; moves = 0; open = []; lock = false; active = true;
  deck = newDeck(lv); matched = deck.map(() => false);
  layout(); saveRun();
};

const flip = i => {
  const c = cards[i];
  if (lock || matched[i] || open.includes(i)) return;
  c.target = 0; open.push(i); App.sfx('click');
  if (open.length < 2) return;
  moves++; App.setScore(`${level + 1}단계 · ${moves}번`);
  const [a, b] = open;
  if (deck[a] === deck[b]) {
    matched[a] = matched[b] = true; open = [];
    setTimeout(() => {
      [a, b].forEach(k => { cards[k].face.color.set(0xfff2b8); cards[k].pop = 1; });
      App.sfx('star');
      App.confetti(sc, cards[a].g.position.clone().lerp(cards[b].g.position, 0.5).add(new T.Vector3(0, 0, 1)), 20, 0.6);
      if (matched.every(Boolean)) win(); else saveRun();
    }, 350);
  } else {
    lock = true;
    setTimeout(() => { cards[a].target = PI; cards[b].target = PI; open = []; lock = false; }, 950);
  }
};
const win = () => {
  active = false; App.save.set('memoryRun', null);
  App.sfx('win'); App.confetti(sc, new T.Vector3(0, 0, 2), 100, 1.2);
  const lastLv = level === LEVELS.length - 1;
  setTimeout(() => {
    if (App.curName !== 'memory') return;
    if (lastLv) App.overlay('짝맞추기 왕!', `마지막 단계를 ${moves}번 만에 다 찾았어요!`, '처음부터 다시', () => startLevel(0));
    else App.overlay('다 찾았어요!', `${moves}번 만에 성공! 다음 단계는 카드가 더 많아요.`, '다음 단계', () => startLevel(level + 1));
  }, 900);
};

const tap = e => {
  if (App.overlayOpen()) return;
  const hit = App.pick(e, cam, cards.map(c => c.card))[0];
  if (hit) flip(hit.object.userData.idx);
};
G.update = (dt, t) => {
  cards.forEach((c, i) => {
    c.g.rotation.y += (c.target - c.g.rotation.y) * Math.min(1, dt * 10);
    c.g.position.z = Math.sin(Math.min(1, Math.abs(c.target - c.g.rotation.y) / PI) * PI) * 0.6;
    c.pop = Math.max(0, (c.pop || 0) - dt * 2);
    c.g.scale.setScalar(1 + Math.sin(c.pop * PI) * 0.12);
    if (matched[i]) c.item.rotation.y = Math.sin(t * 2 + i) * 0.4;
  });
  sparkles.forEach((s, i) => { s.rotation.y = t + i; s.position.y += Math.sin(t + i) * dt * 0.2; });
};
G.onResize = asp => {
  const [rows, cols] = LEVELS[level];
  const h = rows * 1.95 + 1.2, w = cols * 1.55 + 0.8, tn = Math.tan(22.5 * PI / 180);
  const d = Math.max(h / (2 * tn), w / (2 * tn * asp)) + 0.6;
  cam.position.set(0, 0, d); cam.lookAt(0, 0, 0);
};
G.enter = () => {
  App.canvas.addEventListener('pointerup', tap);
  App.tip('카드를 눌러서 뒤집고, 같은 그림 두 장을 찾아요');
  const r = App.save.get('memoryRun');
  if (validRun(r)) {
    level = r.level; deck = r.deck.slice(); matched = r.matched.map(Boolean); moves = r.moves; open = []; lock = false; active = true;
    layout();
    App.overlay('이어서 할까요?', `${level + 1}단계에서 ${matched.filter(Boolean).length / 2}쌍을 찾았어요.`, '이어하기', null, '새로 시작', () => startLevel(0));
  } else {
    level = 0; deck = newDeck(0); matched = deck.map(() => false); moves = 0; layout();
    App.overlay('반짝 짝맞추기', '카드를 두 장씩 뒤집어서 같은 그림을 찾아요. 모두 찾으면 다음 단계!', '시작!', () => startLevel(0));
  }
};
G.exit = () => {
  saveRun(); active = false;
  App.canvas.removeEventListener('pointerup', tap);
};
App.games.memory = G;
}
