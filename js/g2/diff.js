/* 다른 그림 찾기: 똑같아 보이는 그림 두 장에서 달라진 곳을 찾아요.
   그림(들판·공주님 성·바닷속)은 매번 새로 그려지고, 단계가 오를수록 물건과 다른 곳이 늘어나요. */
{
const G = App.make2d('diff', '다른 그림 찾기', 'g-diff');
const S = App.save, PI = Math.PI;
G.root.innerHTML = '<div class="df-wrap"><div class="df-pic"></div><div class="df-pic"></div></div><div class="df-bar"><span class="df-left"></span><button class="small df-hint">💡 힌트</button></div>';
const wrap = G.root.querySelector('.df-wrap'), pics = [...G.root.querySelectorAll('.df-pic')];
const leftEl = G.root.querySelector('.df-left'), hintBtn = G.root.querySelector('.df-hint');
const cvs = pics.map(p => App.canvas2d(p));
const LW = 400, LH = 300;
const rnd = App.rand, ri = App.ri, pick = a => a[ri(a.length)];
const other = (a, v) => { const o = a.filter(c => c !== v); return o.length ? pick(o) : v; };

const PAL = {
  tree: ['#4cbb5e', '#f4a6c6', '#f0c040', '#ff8a4a'],
  flower: ['#ff6fae', '#ffd23f', '#9b7bff', '#4fc3f7', '#ff5a4f', '#ffffff'],
  mush: ['#ff5a5a', '#b86bff', '#ffb02e', '#4fc3f7'],
  balloon: ['#ff6fae', '#ffd23f', '#4fc3f7', '#7ed957', '#9b7bff', '#ff8a4a'],
  star: ['#ffd23f', '#ff9a3c', '#ff6fae'],
  weed: ['#3fbf7f', '#8fdc5a', '#ff8fb8'],
  sun: ['#ffd23f', '#ff9a3c'],
  body: ['#ffe0a8', '#ffd1e6', '#cde8ff', '#d9f5c8'],
  roof: ['#ff6f61', '#9b7bff', '#3d7be0', '#ff9a3c'],
  door: ['#a0522d', '#ff6fae', '#4fc3f7', '#5cb85c'],
  flag: ['#ffd23f', '#ff5a4f', '#7ed957', '#4fc3f7']
};
const THEMES = {
  meadow: { ground: ['🐰', '🐱', '🐶', '🐥', '🐌', '🐞', '🐸', '🐹', '🐷'], air: ['🦋', '🐝', '🐦'] },
  castle: { ground: ['🦄', '🐱', '🐰', '🎀', '👑', '💎', '🐥', '🧸'], air: ['🦋', '⭐', '🌙'] },
  sea: { ground: ['🐚', '🦀', '⭐', '🐌'], air: ['🐠', '🐟', '🐡', '🐙', '🐳', '🐬', '🦑', '🐢'] }
};

/* ---------- 그리기 ---------- */
const circ = (g, x, y, r) => { g.beginPath(); g.arc(x, y, Math.max(0.1, r), 0, PI * 2); g.fill(); };
const tri = (g, a, b, c, d, e, f) => { g.beginPath(); g.moveTo(a, b); g.lineTo(c, d); g.lineTo(e, f); g.closePath(); g.fill(); };
const star5 = (g, x, y, r) => { g.beginPath(); for (let i = 0; i < 10; i++) { const rr = i % 2 ? r * 0.45 : r, a = i / 10 * PI * 2 - PI / 2; g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } g.closePath(); g.fill(); };
const D = {
  sun(g, o) {
    const s = o.s; g.strokeStyle = g.fillStyle = o.c; g.lineWidth = 4 * s; g.lineCap = 'round';
    for (let i = 0; i < 8; i++) { const a = i / 8 * PI * 2; g.beginPath(); g.moveTo(o.x + Math.cos(a) * 28 * s, o.y + Math.sin(a) * 28 * s); g.lineTo(o.x + Math.cos(a) * 38 * s, o.y + Math.sin(a) * 38 * s); g.stroke(); }
    circ(g, o.x, o.y, 22 * s);
  },
  cloud(g, o) { g.fillStyle = o.c; [[-18, 4, 13], [0, -4, 17], [18, 4, 13], [0, 8, 13]].forEach(([dx, dy, r]) => circ(g, o.x + dx * o.s, o.y + dy * o.s, r * o.s)); },
  tree(g, o) {
    const s = o.s;
    g.fillStyle = '#a8703f'; g.fillRect(o.x - 5 * s, o.y - 26 * s, 10 * s, 26 * s);
    g.fillStyle = o.c; circ(g, o.x, o.y - 40 * s, 22 * s); circ(g, o.x - 15 * s, o.y - 30 * s, 14 * s); circ(g, o.x + 15 * s, o.y - 30 * s, 14 * s);
    if (o.ap) { g.fillStyle = '#ff3030'; [[-10, -44], [8, -50], [13, -31], [-15, -29]].forEach(([dx, dy]) => circ(g, o.x + dx * s, o.y + dy * s, 3.8 * s)); }
  },
  house(g, o) {
    const s = o.s, X = o.x, Y = o.y;
    if (o.ch) { g.fillStyle = '#b5651d'; g.fillRect(X + 13 * s, Y - 72 * s, 9 * s, 20 * s); }
    g.fillStyle = o.c; g.fillRect(X - 28 * s, Y - 40 * s, 56 * s, 40 * s);
    g.fillStyle = o.r; tri(g, X - 35 * s, Y - 38 * s, X + 35 * s, Y - 38 * s, X, Y - 68 * s);
    g.fillStyle = o.d; g.fillRect(X - 7 * s, Y - 22 * s, 14 * s, 22 * s);
    g.fillStyle = o.w; g.fillRect(X - 23 * s, Y - 33 * s, 11 * s, 11 * s); g.fillRect(X + 12 * s, Y - 33 * s, 11 * s, 11 * s);
  },
  castle(g, o) {
    const s = o.s, X = o.x, Y = o.y;
    g.fillStyle = '#f3e9ff'; g.fillRect(X - 42 * s, Y - 60 * s, 84 * s, 60 * s);
    [-1, 1].forEach(k => { g.fillStyle = '#e8dcff'; g.fillRect(X + k * 48 * s - 13 * s, Y - 84 * s, 26 * s, 84 * s); g.fillStyle = o.r; tri(g, X + k * 48 * s - 17 * s, Y - 84 * s, X + k * 48 * s + 17 * s, Y - 84 * s, X + k * 48 * s, Y - 112 * s); });
    g.fillStyle = '#e8dcff'; g.fillRect(X - 15 * s, Y - 96 * s, 30 * s, 40 * s);
    g.fillStyle = o.r; tri(g, X - 19 * s, Y - 96 * s, X + 19 * s, Y - 96 * s, X, Y - 128 * s);
    if (o.fl) { g.fillStyle = '#8a6a9a'; g.fillRect(X - 1, Y - 146 * s, 2 * s, 20 * s); g.fillStyle = o.f; tri(g, X + 1, Y - 146 * s, X + 1, Y - 136 * s, X + 16 * s, Y - 141 * s); }
    g.fillStyle = o.d; g.beginPath(); g.moveTo(X - 11 * s, Y); g.lineTo(X - 11 * s, Y - 20 * s); g.arc(X, Y - 20 * s, 11 * s, PI, 0); g.lineTo(X + 11 * s, Y); g.fill();
    g.fillStyle = o.w; [[-48, -60], [48, -60], [0, -76]].forEach(([dx, dy]) => { g.fillRect(X + dx * s - 5 * s, Y + dy * s, 10 * s, 13 * s); });
  },
  flower(g, o) {
    const s = o.s; g.strokeStyle = '#3fa65a'; g.lineWidth = 2.4 * s; g.beginPath(); g.moveTo(o.x, o.y); g.lineTo(o.x, o.y - 17 * s); g.stroke();
    g.fillStyle = o.c; for (let i = 0; i < 5; i++) { const a = i / 5 * PI * 2; circ(g, o.x + Math.cos(a) * 6 * s, o.y - 21 * s + Math.sin(a) * 6 * s, 4.6 * s); }
    g.fillStyle = '#ffcf2e'; circ(g, o.x, o.y - 21 * s, 3.6 * s);
  },
  mush(g, o) {
    const s = o.s; g.fillStyle = '#fff1d6'; g.fillRect(o.x - 4.5 * s, o.y - 12 * s, 9 * s, 12 * s);
    g.fillStyle = o.c; g.beginPath(); g.arc(o.x, o.y - 11 * s, 13 * s, PI, 0); g.closePath(); g.fill();
    if (o.dt) { g.fillStyle = '#fff'; circ(g, o.x - 5 * s, o.y - 17 * s, 2.4 * s); circ(g, o.x + 5 * s, o.y - 16 * s, 2 * s); circ(g, o.x, o.y - 21 * s, 1.8 * s); }
  },
  balloon(g, o) {
    const s = o.s; g.strokeStyle = 'rgba(90,60,90,.5)'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(o.x, o.y + 14 * s); g.quadraticCurveTo(o.x + 4 * s, o.y + 26 * s, o.x, o.y + 36 * s); g.stroke();
    g.fillStyle = o.c; g.beginPath(); g.ellipse(o.x, o.y, 11 * s, 14 * s, 0, 0, PI * 2); g.fill();
    g.fillStyle = 'rgba(255,255,255,.6)'; circ(g, o.x - 4 * s, o.y - 5 * s, 2.6 * s);
  },
  star(g, o) { g.fillStyle = o.c; star5(g, o.x, o.y, 11 * o.s); },
  weed(g, o) {
    const s = o.s; g.strokeStyle = o.c; g.lineWidth = 6 * s; g.lineCap = 'round'; g.beginPath(); g.moveTo(o.x, o.y);
    for (let i = 1; i <= 5; i++) g.lineTo(o.x + (i % 2 ? 6 : -6) * s, o.y - i * 11 * s);
    g.stroke();
  },
  bubble(g, o) { g.strokeStyle = 'rgba(255,255,255,.9)'; g.lineWidth = 1.6; g.beginPath(); g.arc(o.x, o.y, 6 * o.s, 0, PI * 2); g.stroke(); g.fillStyle = 'rgba(255,255,255,.8)'; circ(g, o.x - 2 * o.s, o.y - 2 * o.s, 1.5 * o.s); },
  emoji(g, o) {
    if (o.fx) { g.save(); g.translate(o.x, 0); g.scale(-1, 1); App.emoji(g, o.e, 0, o.y - 14 * o.s, 28 * o.s); g.restore(); }
    else App.emoji(g, o.e, o.x, o.y - 14 * o.s, 28 * o.s);
  }
};
/* 물건마다 '여기를 누르면 찾은 것' 동그라미 */
const reg = o => {
  const s = o.s, R = (x, y, r) => ({ x, y, r: Math.max(14, r) });
  switch (o.k) {
    case 'sun': return R(o.x, o.y, 38 * s);
    case 'cloud': return R(o.x, o.y + 2 * s, 30 * s);
    case 'tree': return R(o.x, o.y - 34 * s, 32 * s);
    case 'house': return R(o.x, o.y - 34 * s, 40 * s);
    case 'castle': return R(o.x, o.y - 60 * s, 70 * s);
    case 'flower': return R(o.x, o.y - 16 * s, 14 * s);
    case 'mush': return R(o.x, o.y - 11 * s, 15 * s);
    case 'balloon': return R(o.x, o.y + 4 * s, 18 * s);
    case 'star': return R(o.x, o.y, 13 * s);
    case 'weed': return R(o.x, o.y - 26 * s, 28 * s);
    case 'bubble': return R(o.x, o.y, 9 * s);
    default: return R(o.x, o.y - 14 * s, 17 * s);
  }
};

/* ---------- 그림 만들기 ---------- */
let theme = 'meadow', A = [], B = [], diffs = [], found = new Set(), hint = null, misses = [], lv = 0, playing = false, hintUsed = false;
const SMALL = new Set(['flower', 'mush', 'balloon', 'star', 'bubble', 'emoji', 'cloud', 'weed']);
const build = () => {
  theme = ['meadow', 'castle', 'sea'][lv % 3];
  const T = THEMES[theme], objs = [];
  const extra = Math.min(lv, 6);
  /* 성 뒤에 숨는 곳(성 둘레)에는 하늘 물건을 두지 않아요 */
  const hidden = rg => theme === "castle" && rg.x > 120 && rg.x < 280 && rg.y + rg.r > 75 && rg.y < 210;
  const place = (k, x0, x1, y0, y1, props, minD = 26) => {
    let best = null;
    for (let t = 0; t < 60; t++) {
      const o = Object.assign({ k, x: rnd(x0, x1), y: rnd(y0, y1), s: 1 }, props());
      const rg = reg(o);
      if (k !== "castle" && hidden(rg)) continue;
      const ok = objs.every(p => { const q = reg(p); return Math.hypot(q.x - rg.x, q.y - rg.y) > Math.min(minD, (q.r + rg.r) * 0.75); });
      best = o; if (ok) break;
    }
    if (best) objs.push(best);
  };
  const emo = (list, s0 = 0.85, s1 = 1.15) => () => ({ e: pick(list), s: rnd(s0, s1), fx: Math.random() < 0.5 });
  const col = k => () => ({ c: pick(PAL[k]), s: rnd(0.85, 1.2) });
  const N = (a, b) => a + ri(b - a + 1);
  if (theme === 'meadow') {
    place('sun', 30, 370, 32, 50, () => ({ c: pick(PAL.sun), s: 0.9 }));
    for (let i = 0; i < 3; i++) place('cloud', 30, 370, 30, 95, () => ({ c: '#ffffff', s: rnd(0.8, 1.2) }), 60);
    for (let i = 0; i < 2; i++) place('emoji', 20, 380, 70, 135, emo(T.air, 0.6, 0.8));
    place('house', 70, 330, 190, 205, () => ({ c: pick(PAL.body), r: pick(PAL.roof), d: pick(PAL.door), w: '#bfe6ff', ch: Math.random() < 0.5 }));
    for (let i = 0, n = N(3, 4); i < n; i++) place('tree', 20, 380, 170, 215, () => ({ c: pick(PAL.tree), s: rnd(0.8, 1.1), ap: Math.random() < 0.5 }), 50);
    for (let i = 0, n = N(7, 9) + extra; i < n; i++) place('flower', 12, 388, 222, 292, col('flower'));
    for (let i = 0, n = N(2, 3); i < n; i++) place('mush', 15, 385, 225, 292, () => ({ c: pick(PAL.mush), dt: true, s: rnd(0.85, 1.15) }));
    for (let i = 0, n = N(4, 5) + (extra >> 1); i < n; i++) place('emoji', 15, 385, 225, 292, emo(T.ground));
  } else if (theme === 'castle') {
    for (let i = 0; i < 3; i++) place('cloud', 30, 370, 26, 90, () => ({ c: '#ffffff', s: rnd(0.75, 1.1) }), 60);
    for (let i = 0, n = N(3, 4); i < n; i++) place('star', 15, 385, 18, 110, () => ({ c: pick(PAL.star), s: rnd(0.8, 1.2) }));
    for (let i = 0, n = N(3, 4); i < n; i++) place('balloon', 20, 380, 50, 140, col('balloon'));
    place('castle', 200, 200, 205, 205, () => ({ s: 1, r: pick(['#9b7bff', '#ff6fae', '#4fc3f7']), f: pick(PAL.flag), fl: true, d: '#8a5aa8', w: '#bfe6ff' }));
    for (let i = 0; i < 2; i++) place('tree', i ? 320 : 25, i ? 375 : 80, 200, 222, () => ({ c: pick(PAL.tree), s: rnd(0.8, 1), ap: Math.random() < 0.5 }), 50);
    for (let i = 0, n = N(7, 9) + extra; i < n; i++) place('flower', 12, 388, 226, 292, col('flower'));
    for (let i = 0, n = N(2, 3); i < n; i++) place('mush', 15, 385, 228, 292, () => ({ c: pick(PAL.mush), dt: true, s: rnd(0.85, 1.15) }));
    for (let i = 0, n = N(4, 5) + (extra >> 1); i < n; i++) place('emoji', 15, 385, 228, 292, emo(T.ground));
  } else {
    for (let i = 0, n = N(7, 9); i < n; i++) place('bubble', 10, 390, 15, 230, () => ({ s: rnd(0.8, 1.5) }), 20);
    for (let i = 0, n = N(5, 6) + extra; i < n; i++) place('emoji', 20, 380, 45, 235, emo(T.air, 0.85, 1.25), 34);
    for (let i = 0, n = N(5, 6); i < n; i++) place('weed', 10, 390, 262, 296, () => ({ c: pick(PAL.weed), s: rnd(0.8, 1.2) }), 30);
    for (let i = 0, n = N(3, 4); i < n; i++) place('star', 15, 385, 258, 290, () => ({ c: pick(PAL.star), s: rnd(0.8, 1.1) }));
    for (let i = 0, n = N(3, 4) + (extra >> 1); i < n; i++) place('emoji', 15, 385, 268, 296, emo(T.ground, 0.75, 1));
  }
  /* 땅 위 물건은 아래(앞)에 있을수록 나중에 그려요 */
  const skyKinds = new Set(['sun', 'cloud', 'balloon', 'star', 'bubble']);
  A = objs.sort((a, b) => (skyKinds.has(a.k) && theme !== 'sea' ? -1 : a.y) - (skyKinds.has(b.k) && theme !== 'sea' ? -1 : b.y));
  B = A.map(o => Object.assign({}, o));
  makeDiffs(Math.min(3 + lv, 7));
  found = new Set(); hint = null; misses = []; hintUsed = false;
  paintLeft();
  App.setScore(`${lv + 1}단계`);
};
const OPS = {
  remove: o => SMALL.has(o.k) ? (o.gone = true, reg(o)) : null,
  color: o => {
    const p = PAL[o.k];
    if (p) { o.c = other(p, o.c); return reg(o); }
    if (o.k === 'house') {
      const part = pick(['roof', 'door', 'body', 'win', 'ch']), s = o.s;
      if (part === 'roof') { o.r = other(PAL.roof, o.r); return { x: o.x, y: o.y - 52 * s, r: 24 * s }; }
      if (part === 'door') { o.d = other(PAL.door, o.d); return { x: o.x, y: o.y - 11 * s, r: 15 * s }; }
      if (part === 'body') { o.c = other(PAL.body, o.c); return reg(o); }
      if (part === 'win') { o.w = '#ffe680'; return { x: o.x, y: o.y - 27 * s, r: 28 * s }; }
      o.ch = !o.ch; return { x: o.x + 17 * s, y: o.y - 62 * s, r: 15 * s };
    }
    if (o.k === 'castle') {
      const s = o.s;
      if (Math.random() < 0.5) { o.fl = false; return { x: o.x + 7 * s, y: o.y - 138 * s, r: 18 * s }; }
      o.d = other(['#8a5aa8', '#ff6fae', '#3d7be0', '#5cb85c'], o.d); return { x: o.x, y: o.y - 14 * s, r: 18 * s };
    }
    return null;
  },
  size: o => {
    if (!['emoji', 'flower', 'mush', 'tree', 'star', 'balloon', 'weed'].includes(o.k)) return null;
    const a = reg(o); o.s *= Math.random() < 0.5 ? 1.5 : 0.62; const b = reg(o);
    return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, r: Math.max(a.r, b.r) + 4 };
  },
  swap: o => o.k === 'emoji' ? (o.e = other([...THEMES[theme].ground, ...THEMES[theme].air].filter(e => e !== o.e), o.e), reg(o)) : null,
  detail: o => {
    if (o.k === 'tree') { o.ap = !o.ap; return reg(o); }
    if (o.k === 'mush') { o.dt = !o.dt; return reg(o); }
    return null;
  }
};
const makeDiffs = n => {
  diffs = [];
  const okRegion = rg => rg.x > 4 && rg.x < LW - 4 && rg.y > 4 && rg.y < LH - 4 && diffs.every(d => Math.hypot(d.x - rg.x, d.y - rg.y) > d.r + rg.r + 4);
  const idx = App.shuffle([...B.keys()]);
  let guard = 0;
  while (diffs.length < n && guard++ < 400) {
    if (Math.random() < 0.18) {
      /* 새로 생긴 친구 */
      const T = THEMES[theme];
      const o = { k: 'emoji', e: pick(theme === 'sea' ? T.air : T.ground), s: rnd(0.65, 0.85), x: rnd(20, 380), y: theme === 'sea' ? rnd(50, 230) : rnd(235, 292), fx: false };
      const rg = reg(o);
      if (okRegion(rg) && B.every(p => { const q = reg(p); return Math.hypot(q.x - rg.x, q.y - rg.y) > (q.r + rg.r) * 0.7; })) { o.add = true; B.push(o); diffs.push(rg); }
      continue;
    }
    const i = idx[guard % idx.length], o = B[i];
    if (o.touched) continue;
    const keys = App.shuffle(Object.keys(OPS));
    for (const k of keys) {
      const backup = Object.assign({}, o);
      const rg = OPS[k](o);
      if (rg && okRegion(rg)) { o.touched = true; diffs.push(rg); break; }
      Object.assign(o, backup); delete o.gone;
    }
  }
  /* 새로 생긴 친구도 앞뒤 순서 맞추기 */
  const add = B.filter(o => o.add); B = B.filter(o => !o.add);
  add.forEach(o => { const j = B.findIndex(p => p.y > o.y && !['sun', 'cloud', 'balloon', 'star', 'bubble'].includes(p.k)); B.splice(j < 0 ? B.length : j, 0, o); });
};

const bg = g => {
  if (theme === 'sea') {
    let gr = g.createLinearGradient(0, 0, 0, LH); gr.addColorStop(0, '#9fe6ff'); gr.addColorStop(1, '#3f95dd');
    g.fillStyle = gr; g.fillRect(0, 0, LW, LH);
    g.fillStyle = 'rgba(255,255,255,.14)';
    [60, 170, 290].forEach(x => { g.beginPath(); g.moveTo(x - 14, 0); g.lineTo(x + 14, 0); g.lineTo(x + 70, LH); g.lineTo(x + 10, LH); g.fill(); });
    g.fillStyle = '#ffe3a8'; g.beginPath(); g.moveTo(0, LH); g.lineTo(0, 262); g.quadraticCurveTo(100, 245, 200, 262); g.quadraticCurveTo(300, 278, 400, 255); g.lineTo(400, LH); g.fill();
    return;
  }
  const castle = theme === 'castle';
  let gr = g.createLinearGradient(0, 0, 0, 200);
  gr.addColorStop(0, castle ? '#ffc8e4' : '#8fd6ff'); gr.addColorStop(1, castle ? '#fff3fa' : '#e6f7ff');
  g.fillStyle = gr; g.fillRect(0, 0, LW, LH);
  if (castle) {
    g.lineWidth = 9;
    ['#ff8fb8', '#ffb35c', '#ffe066', '#8fe08a', '#7cc8ff', '#b79bff'].forEach((c, i) => { g.strokeStyle = c; g.beginPath(); g.arc(200, 215, 170 - i * 9, PI, 0); g.stroke(); });
  }
  g.fillStyle = castle ? '#c2edb0' : '#b5eaa0'; g.beginPath(); g.moveTo(0, 190); g.quadraticCurveTo(110, 150, 220, 180); g.quadraticCurveTo(320, 200, 400, 165); g.lineTo(400, LH); g.lineTo(0, LH); g.fill();
  g.fillStyle = castle ? '#9fe08a' : '#8fdc7a'; g.beginPath(); g.moveTo(0, 215); g.quadraticCurveTo(150, 195, 260, 212); g.quadraticCurveTo(340, 222, 400, 205); g.lineTo(400, LH); g.lineTo(0, LH); g.fill();
};
const render = (C, list, t) => {
  const g = C.x, d = Math.min(window.devicePixelRatio || 1, 2), k = C.w / LW;
  g.setTransform(d * k, 0, 0, d * k, 0, 0);
  bg(g);
  list.forEach(o => { if (!o.gone) D[o.k](g, o); });
  g.lineWidth = 3.5;
  diffs.forEach((rg, i) => {
    if (found.has(i)) { g.strokeStyle = '#ff2f7a'; g.beginPath(); g.arc(rg.x, rg.y, rg.r + 3, 0, PI * 2); g.stroke(); }
  });
  if (hint && hint.t > 0) {
    const rg = diffs[hint.i]; g.strokeStyle = `rgba(255,200,0,${0.5 + 0.5 * Math.sin(t * 10)})`; g.lineWidth = 5;
    g.beginPath(); g.arc(rg.x, rg.y, rg.r + 6, 0, PI * 2); g.stroke();
  }
  misses.forEach(m => { if (m.p !== C) return; g.globalAlpha = Math.min(1, m.t * 2); g.fillStyle = '#ff4f6a'; g.font = '22px Jua, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('✕', m.x, m.y); g.globalAlpha = 1; });
};

/* ---------- 누르기 ---------- */
const paintLeft = () => { leftEl.textContent = `다른 곳 ${diffs.length}개 중 ${found.size}개 찾았어요`; };
cvs.forEach(C => C.cv.addEventListener('pointerdown', e => {
  if (!playing || App.overlayOpen()) return;
  const p = C.pos(e), lx = p.x / C.w * LW, ly = p.y / C.h * LH;
  let bestI = -1, bestD = 1e9;
  diffs.forEach((rg, i) => { const dd = Math.hypot(rg.x - lx, rg.y - ly); if (!found.has(i) && dd < rg.r + 7 && dd < bestD) { bestD = dd; bestI = i; } });
  if (bestI >= 0) {
    found.add(bestI); if (hint && hint.i === bestI) hint = null;
    App.sfx('star');
    const sp = App.stagePos(e); App.say2d(sp.x, sp.y - 24, '찾았다!', '#ff4f9a');
    paintLeft();
    if (found.size === diffs.length) win();
  } else if (!diffs.some((rg, i) => found.has(i) && Math.hypot(rg.x - lx, rg.y - ly) < rg.r + 7)) {
    misses.push({ p: C, x: lx, y: ly, t: 0.7 });
    App.tone(220, 0.15, 'square', 0, 0.04);
  }
}));
hintBtn.addEventListener('click', () => {
  if (!playing) return;
  if (hintUsed) { App.toast('힌트는 한 그림에 한 번만!'); return; }
  const left = diffs.map((_, i) => i).filter(i => !found.has(i));
  if (!left.length) return;
  hintUsed = true; App.sfx('pop');
  hint = { i: pick(left), t: 2.2 };
});
const win = () => {
  playing = false; lv++;
  S.set('diff', { lv });
  App.sfx('win'); App.party(null, null, 80);
  setTimeout(() => {
    if (App.curName !== 'diff') return;
    App.overlay('다 찾았어요!', `다른 곳 ${diffs.length}개를 모두 찾았어요. 눈이 반짝반짝!`, '다음 그림', () => { build(); playing = true; });
  }, 900);
};

G.update = (dt, t) => {
  if (hint) { hint.t -= dt; if (hint.t <= 0) hint = null; }
  misses.forEach(m => { m.t -= dt; }); misses = misses.filter(m => m.t > 0);
  render(cvs[0], A, t); render(cvs[1], B, t);
};
/* 화면에 맞추기: 넓으면 옆으로, 좁으면 위아래로 */
const fit = () => {
  const w = G.root.clientWidth, h = G.root.clientHeight - 66;
  if (!w || h <= 0) return;
  const side = w / h >= 1.25;
  const pw = Math.floor(side ? Math.min((w - 44) / 2, (h - 16) * 4 / 3) : Math.min(w - 20, (h - 24) / 2 * 4 / 3));
  wrap.classList.toggle('stack', !side);
  pics.forEach(p => { p.style.width = pw + 'px'; p.style.height = Math.floor(pw * 3 / 4) + 'px'; });
  cvs.forEach(C => C.fit());
};
G.onResize = fit;
G.restore = () => { const d = S.get('diff'); lv = App.validLv(d && d.lv, 9999); };
G.enter = () => {
  build(); fit(); playing = false;
  App.tip('두 그림을 잘 보고 다른 곳을 콕 눌러요');
  App.overlay(`다른 그림 찾기 ${lv + 1}단계`, `똑같아 보이는 두 그림에서 달라진 곳 ${diffs.length}개를 찾아요. 색, 크기, 없어진 것, 새로 생긴 것까지 꼼꼼히! 어려우면 💡 힌트.`, '찾아볼게요!', () => { playing = true; });
};
G.exit = () => { playing = false; };
}
