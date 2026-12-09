/* 별빛 점잇기: 1번부터 순서대로 점을 이으면 그림이 나타나요. */
{
const G = App.make2d('dots', '별빛 점잇기', 'g-dots');
const C = App.canvas2d(G.root), x = C.x, S = App.save, PI = Math.PI;
const poly = (n, f) => Array.from({ length: n }, (_, i) => f(i, i / n * PI * 2));
const SHAPES = [
  { name: '왕관', c: '#ffc93c', pts: [[-0.9, 0.6], [-0.9, -0.45], [-0.45, 0.05], [0, -0.75], [0.45, 0.05], [0.9, -0.45], [0.9, 0.6]],
    deco: d => { [[-0.45, 0.35, '#ff6fae'], [0, 0.35, '#6fc3ff'], [0.45, 0.35, '#7ee0a1']].forEach(([u, v, c]) => d.dot(u, v, 0.1, c)); } },
  { name: '보석', c: '#6fc3ff', pts: [[-0.85, -0.3], [-0.45, -0.75], [0, -0.75], [0.45, -0.75], [0.85, -0.3], [0.42, 0.25], [0, 0.85], [-0.42, 0.25]],
    deco: d => { d.line([[-0.85, -0.3], [0.85, -0.3]]); d.line([[-0.45, -0.75], [-0.2, -0.3], [0, 0.85], [0.2, -0.3], [0.45, -0.75]]); } },
  { name: '고양이', c: '#ffb36b', pts: [[-0.8, 0.25], [-0.85, -0.85], [-0.35, -0.5], [0.35, -0.5], [0.85, -0.85], [0.8, 0.25], [0.55, 0.7], [0, 0.85], [-0.55, 0.7]],
    deco: d => { d.dot(-0.35, 0, 0.09, '#4b2350'); d.dot(0.35, 0, 0.09, '#4b2350'); d.dot(0, 0.25, 0.07, '#ff6fae'); d.line([[-0.25, 0.42], [0, 0.32], [0.25, 0.42]]); } },
  { name: '별', c: '#ffd23f', pts: poly(10, (i, a) => { const rr = i % 2 ? 0.42 : 0.95, t = a - PI / 2; return [Math.cos(t) * rr, Math.sin(t) * rr + 0.06]; }),
    deco: d => { d.dot(-0.15, 0.05, 0.06, '#4b2350'); d.dot(0.15, 0.05, 0.06, '#4b2350'); d.line([[-0.12, 0.22], [0, 0.3], [0.12, 0.22]]); } },
  { name: '공주님 성', c: '#c9a8ff', pts: [[-0.9, 0.8], [-0.9, -0.55], [-0.6, -0.9], [-0.3, -0.55], [-0.3, -0.15], [0.3, -0.15], [0.3, -0.55], [0.6, -0.9], [0.9, -0.55], [0.9, 0.8]],
    deco: d => { d.rect(-0.2, 0.3, 0.4, 0.5, '#9b6bd9'); d.dot(-0.6, -0.3, 0.1, '#fff'); d.dot(0.6, -0.3, 0.1, '#fff'); } },
  { name: '물고기', c: '#ff8f4a', pts: [[0.9, 0], [0.5, -0.42], [0, -0.55], [-0.45, -0.28], [-0.95, -0.6], [-0.75, 0], [-0.95, 0.6], [-0.45, 0.28], [0, 0.55], [0.5, 0.42]],
    deco: d => { d.dot(0.5, -0.08, 0.09, '#4b2350'); d.line([[0.05, -0.35], [0.2, 0], [0.05, 0.35]]); } },
  { name: '하트', c: '#ff6fae', pts: poly(14, (i, t) => [16 * Math.sin(t) ** 3 / 17, -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) / 17 - 0.12]),
    deco: d => { d.dot(-0.4, -0.35, 0.1, 'rgba(255,255,255,.7)'); } },
  { name: '꽃', c: '#ff8cc6', pts: poly(20, (i, a) => { const t = a - PI / 2, rr = 0.6 + 0.35 * Math.cos(5 * a); return [Math.cos(t) * rr, Math.sin(t) * rr]; }),
    deco: d => { d.dot(0, 0, 0.26, '#ffd23f'); } }
];
const SKY = Array.from({ length: 60 }, () => [Math.random(), Math.random(), Math.random() * 6, 0.6 + Math.random() * 1.6]);
let lv = 0, shape = SHAPES[0], done = 0, complete = false, revealT = 0, dragging = false, cur = null, wrong = 0, cx = 0, cy = 0, sc = 100;

const P = i => { const [u, v] = shape.pts[i]; return [cx + u * sc, cy + v * sc]; };
const layout = () => { sc = Math.min(C.w, C.h) * 0.38; cx = C.w / 2; cy = C.h / 2 + 8; };
const hitR = () => Math.max(24, sc * 0.11);
const setup = () => { shape = SHAPES[lv % SHAPES.length]; done = 0; complete = false; revealT = 0; wrong = 0; App.setScore(`${lv + 1}번째 그림`); };
const tryHit = (p, isTap) => {
  if (complete || done >= shape.pts.length) return;
  const [nx, ny] = P(done);
  if (Math.hypot(p.x - nx, p.y - ny) < hitR()) {
    done++; wrong = 0;
    App.tone(523 * Math.pow(2, Math.min(done, 24) / 12), 0.15, 'triangle', 0, 0.1);
    if (done === shape.pts.length) finish();
  } else if (isTap) {
    wrong++;
    if (wrong === 2) App.toast(`${done + 1}번 점을 찾아봐요!`);
  }
};
const finish = () => {
  complete = true; dragging = false; cur = null;
  lv++; S.set('dots', { lv });
  App.sfx('win'); App.party(cx, cy, 80);
  setTimeout(() => {
    if (App.curName !== 'dots') return;
    App.overlay(`${shape.name} 완성!`, `짜잔! 점을 이었더니 반짝반짝 ${shape.name} 그림이 나타났어요.`, '다음 그림', setup);
  }, 1300);
};
C.cv.addEventListener('pointerdown', e => {
  if (App.overlayOpen()) return;
  dragging = true; cur = C.pos(e);
  try { C.cv.setPointerCapture(e.pointerId); } catch (er) {}
  tryHit(cur, true);
});
C.cv.addEventListener('pointermove', e => { if (!dragging) return; cur = C.pos(e); tryHit(cur, false); });
const up = () => { dragging = false; cur = null; };
C.cv.addEventListener('pointerup', up);
C.cv.addEventListener('pointercancel', up);

const deco = {
  dot: (u, v, r, c) => { x.fillStyle = c; x.beginPath(); x.arc(cx + u * sc, cy + v * sc, r * sc, 0, 7); x.fill(); },
  line: pts => { x.strokeStyle = 'rgba(75,35,80,.55)'; x.lineWidth = Math.max(2, sc * 0.025); x.beginPath(); pts.forEach(([u, v], i) => (i ? x.lineTo : x.moveTo).call(x, cx + u * sc, cy + v * sc)); x.stroke(); },
  rect: (u, v, w, h, c) => { x.fillStyle = c; x.fillRect(cx + u * sc, cy + v * sc, w * sc, h * sc); }
};
const draw = t => {
  const w = C.w, h = C.h;
  const g = x.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, '#2f2a7a'); g.addColorStop(1, '#7a5fd6');
  x.fillStyle = g; x.fillRect(0, 0, w, h);
  SKY.forEach(([u, v, ph, r]) => { x.globalAlpha = 0.4 + 0.6 * Math.abs(Math.sin(t + ph)); x.fillStyle = '#fff'; x.beginPath(); x.arc(u * w, v * h, r, 0, 7); x.fill(); });
  x.globalAlpha = 1;
  const n = shape.pts.length;
  x.lineCap = 'round'; x.lineJoin = 'round';
  if (complete) {
    revealT = Math.min(1, revealT + 0.03);
    x.globalAlpha = revealT;
    x.fillStyle = shape.c; x.beginPath();
    for (let i = 0; i < n; i++) { const [px, py] = P(i); i ? x.lineTo(px, py) : x.moveTo(px, py); }
    x.closePath(); x.fill();
    shape.deco(deco);
    x.globalAlpha = 1;
  }
  /* 이은 선 */
  x.strokeStyle = '#fff'; x.lineWidth = Math.max(4, sc * 0.03);
  x.shadowColor = '#ffe680'; x.shadowBlur = 12;
  x.beginPath();
  for (let i = 0; i < done; i++) { const [px, py] = P(i); i ? x.lineTo(px, py) : x.moveTo(px, py); }
  if (complete) x.closePath();
  else if (done > 0 && cur && dragging) x.lineTo(cur.x, cur.y);
  x.stroke();
  x.shadowBlur = 0;
  /* 점 */
  const r = Math.max(13, sc * 0.065);
  for (let i = 0; i < n; i++) {
    const [px, py] = P(i), isNext = i === done && !complete;
    const rr = isNext ? r * (1.15 + 0.15 * Math.sin(t * 6)) * (wrong >= 2 ? 1.3 : 1) : r;
    x.fillStyle = i < done ? '#ffd23f' : isNext ? '#ff6fae' : '#fff';
    x.beginPath(); x.arc(px, py, rr, 0, 7); x.fill();
    if (!complete) {
      x.fillStyle = i < done ? '#8a5a00' : isNext ? '#fff' : '#4b2350';
      x.font = `${Math.round(r * 1.1)}px Jua, sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle';
      x.fillText(i + 1, px, py + 1);
    }
  }
};
G.update = (dt, t) => draw(t);
G.onResize = () => { C.fit(); layout(); };
G.restore = () => { const d = S.get('dots'); lv = App.validLv(d && d.lv, 99999); };
G.enter = () => {
  C.fit(); layout(); setup();
  App.tip('1번 점부터 차례로 콕콕, 아니면 손가락으로 쭉 이어요');
  App.overlay('별빛 점잇기', '1번 점부터 순서대로 이어 보세요. 다 이으면 어떤 그림이 나올까요?', '시작!', null);
};
G.exit = () => { dragging = false; cur = null; };
}
