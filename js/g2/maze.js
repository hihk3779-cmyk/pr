/* 공주님 미로: 공주님을 성까지 데려가요. 보석도 주우면 좋아요. 미로는 점점 커져요. */
{
const G = App.make2d('maze', '공주님 미로', 'g-maze');
const C = App.canvas2d(G.root), x = C.x, S = App.save;
const N = 1, E = 2, SO = 4, W = 8;
const DIRS = { up: [N, 0, -1, SO], right: [E, 1, 0, W], down: [SO, 0, 1, N], left: [W, -1, 0, E] };
const LIST = Object.values(DIRS);
let lv = 0, cols = 5, rows = 5, cells = [], px = 0, py = 0, dx = 0, dy = 0, gems = [], got = 0, trail = new Set();
let playing = false, moveT = 0, hold = null, cs = 20, ox = 0, oy = 0, bump = 0;

const gen = () => {
  const n = Math.min(5 + lv, 16), asp = C.w / C.h;
  if (asp >= 1) { rows = n; cols = Math.round(n * Math.min(asp, 1.8)); }
  else { cols = n; rows = Math.round(n * Math.min(1 / asp, 1.8)); }
  cols = Math.max(4, Math.min(cols, Math.floor((C.w - 24) / 26)));
  rows = Math.max(4, Math.min(rows, Math.floor((C.h - 24) / 26)));
  cells = new Array(cols * rows).fill(0);
  const seen = new Uint8Array(cols * rows), st = [0]; seen[0] = 1;
  while (st.length) {
    const c = st[st.length - 1], cx = c % cols, cy = (c / cols) | 0;
    const opts = LIST.filter(([, ddx, ddy]) => { const nx = cx + ddx, ny = cy + ddy; return nx >= 0 && ny >= 0 && nx < cols && ny < rows && !seen[ny * cols + nx]; });
    if (!opts.length) { st.pop(); continue; }
    const [b, ddx, ddy, ob] = opts[App.ri(opts.length)];
    const n2 = (cy + ddy) * cols + cx + ddx;
    cells[c] |= b; cells[n2] |= ob; seen[n2] = 1; st.push(n2);
  }
  const pool = App.shuffle([...Array(cols * rows).keys()].filter(i => i > 1 && i < cols * rows - 2));
  gems = pool.slice(0, 3); got = 0;
  px = py = dx = dy = 0; trail = new Set([0]);
  layout();
};
const layout = () => {
  cs = Math.min((C.w - 24) / cols, (C.h - 24) / rows);
  ox = (C.w - cs * cols) / 2; oy = (C.h - cs * rows) / 2;
};
const can = d => !!(cells[py * cols + px] & d[0]);
const move = d => {
  if (!playing) return false;
  if (!can(d)) { bump = 0.15; return false; }
  px += d[1]; py += d[2];
  const c = py * cols + px;
  trail.add(c);
  App.tone(700 + ((px + py) % 5) * 60, 0.05, 'sine', 0, 0.06);
  const gi = gems.indexOf(c);
  if (gi >= 0) {
    gems.splice(gi, 1); got++;
    App.sfx('star');
    App.say2d(ox + (px + 0.5) * cs, oy + py * cs, '보석 ' + got + '개!', '#3d9fe8');
  }
  if (px === cols - 1 && py === rows - 1) win();
  return true;
};
const win = () => {
  playing = false; lv++;
  S.set('maze', { lv });
  App.sfx('win'); App.party(ox + (cols - 0.5) * cs, oy + (rows - 0.5) * cs, 80);
  setTimeout(() => {
    if (App.curName !== 'maze') return;
    App.overlay(`미로 ${lv}번 성공!`, `공주님이 성에 도착했어요! 보석 ${got}개를 주웠어요.`, '다음 미로', () => { gen(); playing = true; App.setScore(`미로 ${lv + 1}`); });
  }, 900);
};

/* 누르고 있으면 손가락 쪽으로 한 칸씩 걸어가요 */
const stepToward = () => {
  const tx = Math.floor((hold.x - ox) / cs), ty = Math.floor((hold.y - oy) / cs);
  const ddx = tx - px, ddy = ty - py;
  if (!ddx && !ddy) return;
  const hx = ddx > 0 ? DIRS.right : DIRS.left, vy = ddy > 0 ? DIRS.down : DIRS.up;
  const order = Math.abs(ddx) >= Math.abs(ddy) ? [ddx && hx, ddy && vy] : [ddy && vy, ddx && hx];
  for (const d of order) if (d && can(d)) { move(d); return; }
  bump = 0.15;
};
C.cv.addEventListener('pointerdown', e => {
  if (App.overlayOpen()) return;
  hold = C.pos(e); moveT = 0;
  try { C.cv.setPointerCapture(e.pointerId); } catch (er) {}
});
C.cv.addEventListener('pointermove', e => { if (hold) hold = C.pos(e); });
const release = () => { hold = null; };
C.cv.addEventListener('pointerup', release);
C.cv.addEventListener('pointercancel', release);
const KEYS = { ArrowUp: 'up', w: 'up', W: 'up', ArrowDown: 'down', s: 'down', S: 'down', ArrowLeft: 'left', a: 'left', A: 'left', ArrowRight: 'right', d: 'right', D: 'right' };
G.onKey = e => { const k = KEYS[e.key]; if (k) { e.preventDefault(); move(DIRS[k]); } };

const draw = t => {
  const w = C.w, h = C.h;
  const g = x.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, '#d9f7e0'); g.addColorStop(1, '#bfe9ff');
  x.fillStyle = g; x.fillRect(0, 0, w, h);
  x.fillStyle = '#fff8fc';
  x.beginPath(); x.roundRect ? x.roundRect(ox - 6, oy - 6, cs * cols + 12, cs * rows + 12, 14) : x.rect(ox - 6, oy - 6, cs * cols + 12, cs * rows + 12); x.fill();
  /* 지나온 길 */
  x.fillStyle = '#ffd1e6';
  trail.forEach(c => { x.beginPath(); x.arc(ox + (c % cols + 0.5) * cs, oy + (((c / cols) | 0) + 0.5) * cs, cs * 0.12, 0, 7); x.fill(); });
  /* 벽 */
  x.strokeStyle = '#a98bff'; x.lineCap = 'round'; x.lineWidth = Math.max(3, cs * 0.14);
  x.beginPath();
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const v = cells[r * cols + c], X = ox + c * cs, Y = oy + r * cs;
    if (!(v & N)) { x.moveTo(X, Y); x.lineTo(X + cs, Y); }
    if (!(v & W)) { x.moveTo(X, Y); x.lineTo(X, Y + cs); }
    if (c === cols - 1 && !(v & E)) { x.moveTo(X + cs, Y); x.lineTo(X + cs, Y + cs); }
    if (r === rows - 1 && !(v & SO)) { x.moveTo(X, Y + cs); x.lineTo(X + cs, Y + cs); }
  }
  x.stroke();
  gems.forEach((c, i) => App.emoji(x, '💎', ox + (c % cols + 0.5) * cs, oy + (((c / cols) | 0) + 0.5) * cs + Math.sin(t * 3 + i) * cs * 0.05, cs * 0.62));
  App.emoji(x, '🏰', ox + (cols - 0.5) * cs, oy + (rows - 0.5) * cs, cs * 0.8);
  const shake = bump > 0 ? Math.sin(bump * 80) * cs * 0.06 : 0;
  App.emoji(x, '👸', ox + (dx + 0.5) * cs + shake, oy + (dy + 0.5) * cs - Math.abs(Math.sin(t * 8)) * cs * 0.06, cs * 0.78);
};

G.update = (dt, t) => {
  dx += (px - dx) * Math.min(1, dt * 16);
  dy += (py - dy) * Math.min(1, dt * 16);
  bump = Math.max(0, bump - dt);
  moveT -= dt;
  if (hold && playing && moveT <= 0) { stepToward(); moveT = 0.13; }
  draw(t);
};
G.onResize = () => { C.fit(); layout(); };
G.restore = () => { const d = S.get('maze'); lv = App.validLv(d && d.lv, 999); };
G.enter = () => {
  C.fit(); gen(); playing = false;
  App.setScore(`미로 ${lv + 1}`);
  App.tip('화면을 누른 채로 가고 싶은 쪽을 가리켜요. 방향키도 돼요');
  App.overlay(`공주님 미로 ${lv + 1}`, '공주님 👸을 성 🏰까지 데려가요! 가고 싶은 쪽을 손가락으로 꾹 누르고 있으면 걸어가요. 보석 💎도 주워요.', '출발!', () => { playing = true; });
};
G.exit = () => { playing = false; hold = null; };
}
