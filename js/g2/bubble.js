/* 바닷속 방울 팡팡: 올라오는 방울을 콕콕 터뜨려요. 40초 동안 최고 점수 도전! */
{
const G = App.make2d('bubble', '바닷속 방울 팡팡', 'g-sea');
const C = App.canvas2d(G.root), x = C.x;
const TIME = 40;
const KINDS = [
  { k: 'plain', w: 6, pts: 1 },
  { k: 'heart', w: 2, pts: 2, e: '💖' },
  { k: 'fish', w: 1.6, pts: 2, e: '🐠' },
  { k: 'star', w: 1.3, pts: 3, e: '⭐' },
  { k: 'puffer', w: 1.8, pts: -2, e: '🐡' }
];
const pickKind = () => { const s = KINDS.reduce((a, k) => a + k.w, 0); let r = Math.random() * s; for (const k of KINDS) { r -= k.w; if (r <= 0) return k; } return KINDS[0]; };
let bubs = [], rings = [], score = 0, time = TIME, running = false, spawnT = 0, idleT = 0;

const reset = () => { bubs = []; rings = []; score = 0; time = TIME; spawnT = 0.3; App.setScore('0점'); };
const spawn = any => {
  const k = any ? pickKind() : KINDS[0];
  const r = Math.min(C.w, C.h) * App.rand(0.06, 0.095);
  const speed = App.rand(55, 100) * Math.max(0.8, C.h / 650) * (1 + (TIME - time) / TIME * 0.7);
  bubs.push({ x: App.rand(r, C.w - r), dx: 0, y: C.h + r, r, vy: speed, ph: Math.random() * 6, k });
};
const start = () => { reset(); running = true; };
const end = () => {
  running = false;
  const best = App.best('bubble', score);
  App.sfx('win'); App.party(C.w / 2, C.h / 2, 80);
  setTimeout(() => {
    if (App.curName === 'bubble' && !running) App.overlay('팡팡 끝!', `${score}점! (최고 기록 ${best}점)`, '한 번 더', start);
  }, 800);
};
const pause = () => {
  if (!running) return;
  running = false;
  App.overlay('잠깐 쉬는 중', `지금 ${score}점, ${Math.ceil(time)}초 남았어요.`, '계속하기', () => { running = true; });
};
G.onHide = pause;

C.cv.addEventListener('pointerdown', e => {
  if (!running || App.overlayOpen()) return;
  const p = C.pos(e);
  for (let i = bubs.length - 1; i >= 0; i--) {
    const b = bubs[i];
    if (Math.hypot(p.x - b.dx, p.y - b.y) < b.r * 1.15) {
      bubs.splice(i, 1);
      rings.push({ x: b.dx, y: b.y, r: b.r, t: 0 });
      score = Math.max(0, score + b.k.pts); App.setScore(`${score}점`);
      if (b.k.pts < 0) { App.sfx('bad'); App.say2d(b.dx, b.y, '따끔! -2', '#5a6a8a'); }
      else { App.sfx(b.k.pts >= 3 ? 'star' : 'pop'); App.say2d(b.dx, b.y, '+' + b.k.pts, b.k.pts >= 3 ? '#e0a514' : '#ff4f9a'); }
      return;
    }
  }
});

const WEEDS = [[0.06, '#3fbf7f', 0.26], [0.12, '#6fd99a', 0.18], [0.87, '#3fbf7f', 0.22], [0.94, '#6fd99a', 0.3]];
const draw = t => {
  const w = C.w, h = C.h;
  const g = x.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, '#b8f0ff'); g.addColorStop(1, '#4f9fe0');
  x.fillStyle = g; x.fillRect(0, 0, w, h);
  x.fillStyle = 'rgba(255,255,255,.13)';
  for (let i = 0; i < 4; i++) {
    const cx = w * (0.12 + i * 0.26) + Math.sin(t * 0.3 + i) * 30;
    x.beginPath(); x.moveTo(cx - 26, 0); x.lineTo(cx + 26, 0); x.lineTo(cx + 120, h); x.lineTo(cx - 10, h); x.fill();
  }
  /* 모래와 해초 */
  x.fillStyle = '#ffe3a8'; x.beginPath(); x.moveTo(0, h); x.lineTo(0, h - 40);
  for (let i = 0; i < 8; i++) x.quadraticCurveTo(w * (i + 0.5) / 8, h - 54 + (i % 2) * 12, w * (i + 1) / 8, h - 40);
  x.lineTo(w, h); x.fill();
  x.lineCap = 'round'; x.lineJoin = 'round'; x.lineWidth = 10;
  WEEDS.forEach(([fx, c, hh], i) => {
    x.strokeStyle = c; x.beginPath();
    const bx = w * fx; x.moveTo(bx, h - 40);
    for (let s = 1; s <= 6; s++) x.lineTo(bx + Math.sin(t * 1.6 + s * 0.9 + i) * 10 * s / 6, h - 40 - h * hh * s / 6);
    x.stroke();
  });
  App.emoji(x, '🐚', w * 0.3, h - 24, 28);
  App.emoji(x, '🦀', w * 0.66, h - 26, 30);

  bubs.forEach(b => {
    b.dx = b.x + Math.sin(t * 2 + b.ph) * b.r * 0.25;
    const gr = x.createRadialGradient(b.dx - b.r * 0.35, b.y - b.r * 0.35, b.r * 0.08, b.dx, b.y, b.r);
    gr.addColorStop(0, 'rgba(255,255,255,.95)'); gr.addColorStop(0.35, 'rgba(255,255,255,.25)');
    gr.addColorStop(0.85, 'rgba(190,235,255,.3)'); gr.addColorStop(1, 'rgba(255,170,230,.75)');
    x.fillStyle = gr; x.beginPath(); x.arc(b.dx, b.y, b.r, 0, 7); x.fill();
    x.strokeStyle = 'rgba(255,255,255,.85)'; x.lineWidth = 2; x.stroke();
    if (b.k.e) App.emoji(x, b.k.e, b.dx, b.y + b.r * 0.06, b.r * 0.95);
  });
  rings.forEach(r => {
    const k = r.t / 0.4;
    x.globalAlpha = 1 - k; x.strokeStyle = '#fff'; x.lineWidth = 4;
    x.beginPath(); x.arc(r.x, r.y, r.r * (1 + k * 0.6), 0, 7); x.stroke();
    x.fillStyle = '#fff';
    for (let i = 0; i < 8; i++) { const a = i / 8 * 6.28; x.beginPath(); x.arc(r.x + Math.cos(a) * r.r * (1 + k), r.y + Math.sin(a) * r.r * (1 + k), 4, 0, 7); x.fill(); }
    x.globalAlpha = 1;
  });
  /* 남은 시간 막대 */
  const bw = Math.min(420, w * 0.6), bx = (w - bw) / 2;
  x.fillStyle = 'rgba(255,255,255,.85)'; x.beginPath(); x.roundRect ? x.roundRect(bx, 14, bw, 18, 9) : x.rect(bx, 14, bw, 18); x.fill();
  x.fillStyle = time < 8 ? '#ff6f8f' : '#ffc93c';
  const fwid = Math.max(0, bw - 6) * time / TIME;
  if (fwid > 0) { x.beginPath(); x.roundRect ? x.roundRect(bx + 3, 17, fwid, 12, 6) : x.rect(bx + 3, 17, fwid, 12); x.fill(); }
};

G.update = (dt, t) => {
  if (running) {
    time -= dt; spawnT -= dt;
    if (spawnT <= 0) { spawn(true); spawnT = Math.max(0.28, 0.55 - (TIME - time) * 0.006) * App.rand(0.7, 1.3); }
    if (time <= 0) { time = 0; end(); }
  } else {
    idleT -= dt;
    if (idleT <= 0 && bubs.length < 8) { spawn(false); idleT = 0.9; }
  }
  bubs.forEach(b => { b.y -= b.vy * dt * (running ? 1 : 0.45); });
  bubs = bubs.filter(b => b.y > -b.r * 1.5);
  rings.forEach(r => { r.t += dt; });
  rings = rings.filter(r => r.t < 0.4);
  draw(t);
};
G.onResize = () => C.fit();
G.enter = () => {
  C.fit(); reset();
  App.tip('올라오는 방울을 손가락으로 콕콕 눌러요');
  App.overlay('바닷속 방울 팡팡', '방울을 콕콕 눌러 터뜨려요! ⭐ 방울은 3점, 💖 🐠 방울은 2점. 가시 복어 🐡 방울은 따끔하니까 조심!', '시작!', start);
};
G.exit = () => { running = false; bubs = []; };
}
