/* 2D 놀이 공통: 게임 화면 상자, 캔버스, 반짝 효과(색종이·떠오르는 글자) */
{
const $ = App.$, stage = $('stage');
const EMO = '"Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';
App.EMO = EMO;

/* 2D 게임 등록: 무대 위를 덮는 상자 하나를 만들어 줘요 */
App.make2d = (name, title, cls) => {
  const root = document.createElement('div');
  root.className = 'g2' + (cls ? ' ' + cls : '');
  root.dataset.show = name; root.hidden = true;
  stage.insertBefore(root, $('hearts'));
  const G = { title, root };
  App.games[name] = G;
  return G;
};
/* 옆(폰은 아래) 패널에 이 게임 칸 만들기 */
App.addPanel = name => {
  const p = $('panel');
  p.dataset.show += ' ' + name;
  const box = document.createElement('div');
  box.className = 'pbox'; box.dataset.show = name; box.hidden = true;
  p.appendChild(box);
  return box;
};
App.canvas2d = parent => {
  const cv = document.createElement('canvas');
  parent.appendChild(cv);
  const x = cv.getContext('2d');
  const o = {
    cv, x, w: 1, h: 1,
    fit() {
      const r = cv.getBoundingClientRect(), d = Math.min(window.devicePixelRatio || 1, 2);
      if (!r.width || !r.height) return;
      o.w = r.width; o.h = r.height;
      cv.width = Math.round(o.w * d); cv.height = Math.round(o.h * d);
      x.setTransform(d, 0, 0, d, 0, 0);
    },
    pos(e) { const r = cv.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; }
  };
  return o;
};
App.emoji = (x, ch, px, py, size) => {
  x.font = `${Math.max(1, Math.round(size))}px ${EMO}`;
  x.textAlign = 'center'; x.textBaseline = 'middle';
  x.fillText(ch, px, py);
};
App.rand = (a, b) => a + Math.random() * (b - a);
App.ri = n => Math.floor(Math.random() * n);
App.shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = App.ri(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
App.stagePos = e => { const r = stage.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
App.elPos = el => { const r = el.getBoundingClientRect(), s = stage.getBoundingClientRect(); return { x: r.left + r.width / 2 - s.left, y: r.top + r.height / 2 - s.top }; };
App.validLv = (v, max) => Number.isInteger(v) && v >= 0 && v <= max ? v : 0;

/* 떠오르는 글자 (+1, 찾았다! 같은 것) */
App.say2d = (px, py, text, color = '#ff4f9a') => {
  const s = document.createElement('span');
  s.className = 'pop2'; s.textContent = text;
  s.style.left = px + 'px'; s.style.top = py + 'px'; s.style.color = color;
  stage.appendChild(s);
  const rm = () => s.remove();
  s.addEventListener('animationend', rm);
  setTimeout(rm, 1500);
};

/* 색종이: 무대 위 투명 캔버스에 그려요 */
const fx = document.createElement('canvas');
fx.id = 'fx2'; fx.setAttribute('aria-hidden', 'true');
stage.appendChild(fx);
const fc = fx.getContext('2d');
let parts = [], fw = 0, fh = 0, fd = 1, dirty = false;
const fitFx = () => {
  const r = stage.getBoundingClientRect();
  fd = Math.min(window.devicePixelRatio || 1, 2); fw = r.width; fh = r.height;
  fx.width = Math.round(fw * fd); fx.height = Math.round(fh * fd);
};
new ResizeObserver(fitFx).observe(stage);
const COLS = ['#ff6fae', '#ffc93c', '#9b7bff', '#46cdb4', '#6fc3ff', '#ff9a5a'];
App.party = (px, py, n = 50, power = 1) => {
  if (!fw) fitFx();
  if (px == null) { px = fw / 2; py = fh / 2; }
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2, s = (120 + Math.random() * 320) * power;
    parts.push({ x: px, y: py, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 260 * power, r: Math.random() * 6, vr: (Math.random() - 0.5) * 12, c: COLS[i % 6], life: 1.1 + Math.random() * 0.7, w: 7 + Math.random() * 6 });
  }
};
App.after = dt => {
  if (!parts.length) { if (dirty) { fc.setTransform(1, 0, 0, 1, 0, 0); fc.clearRect(0, 0, fx.width, fx.height); dirty = false; } return; }
  dirty = true;
  fc.setTransform(fd, 0, 0, fd, 0, 0); fc.clearRect(0, 0, fw, fh);
  for (let i = parts.length - 1; i >= 0; i--) {
    const p = parts[i];
    p.life -= dt; p.vy += 700 * dt; p.vx *= 0.99;
    p.x += p.vx * dt; p.y += p.vy * dt; p.r += p.vr * dt;
    if (p.life <= 0 || p.y > fh + 30) { parts.splice(i, 1); continue; }
    fc.save(); fc.globalAlpha = Math.min(1, p.life * 2);
    fc.translate(p.x, p.y); fc.rotate(p.r); fc.fillStyle = p.c;
    fc.fillRect(-p.w / 2, -p.w / 3, p.w, p.w * 0.66);
    fc.restore();
  }
};
}
