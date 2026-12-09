/* 햄찌 쏙쏙: 구멍에서 쏙 나오는 햄스터를 콕! 꿀벌은 누르면 따끔해요. 30초 도전. */
{
const G = App.make2d('whack', '햄찌 쏙쏙', 'g-whack');
G.root.innerHTML = '<div class="tbar"><i></i></div><div class="wk-grid"></div>';
const bar = G.root.querySelector('.tbar i'), grid = G.root.querySelector('.wk-grid');
const TIME = 30;
const KINDS = [{ e: '🐹', pts: 1, w: 7 }, { e: '🐰', pts: 1, w: 3 }, { e: '🌟', pts: 3, w: 1.2 }, { e: '🐝', pts: -2, w: 2.2 }];
const pick = () => { const s = KINDS.reduce((a, k) => a + k.w, 0); let r = Math.random() * s; for (const k of KINDS) { r -= k.w; if (r <= 0) return k; } return KINDS[0]; };
let score = 0, time = TIME, running = false, spawnT = 0;

const holes = [];
for (let i = 0; i < 9; i++) {
  const el = document.createElement('div');
  el.className = 'hole';
  el.innerHTML = '<div class="mole"><span></span></div>';
  grid.appendChild(el);
  const o = { el, face: el.querySelector('span'), up: false, t: 0, kind: null, hit: false };
  el.addEventListener('pointerdown', e => { e.preventDefault(); whack(o); });
  holes.push(o);
}
const popUp = o => {
  o.kind = pick(); o.up = true; o.hit = false;
  o.t = Math.max(0.65, 1.35 - (TIME - time) * 0.022);
  o.face.textContent = o.kind.e;
  o.el.classList.remove('hit');
  o.el.classList.add('up');
};
const down = o => { o.up = false; o.el.classList.remove('up'); };
const whack = o => {
  if (!running || !o.up || o.hit || App.overlayOpen()) return;
  o.hit = true; o.t = 0.3; o.el.classList.add('hit');
  const p = App.elPos(o.el);
  score = Math.max(0, score + o.kind.pts); App.setScore(`${score}점`);
  if (o.kind.pts < 0) { App.sfx('bad'); App.say2d(p.x, p.y - 40, '앗 따끔! -2', '#5a6a8a'); }
  else { App.sfx(o.kind.pts > 1 ? 'star' : 'pop'); App.say2d(p.x, p.y - 40, '+' + o.kind.pts, o.kind.pts > 1 ? '#e0a514' : '#ff4f9a'); }
};
const reset = () => { score = 0; time = TIME; spawnT = 0.5; holes.forEach(down); bar.style.width = '100%'; App.setScore('0점'); };
const start = () => { reset(); running = true; };
const end = () => {
  running = false; holes.forEach(down);
  const best = App.best('whack', score);
  App.sfx('win'); App.party(null, null, 70);
  setTimeout(() => {
    if (App.curName === 'whack' && !running) App.overlay('쏙쏙 끝!', `${score}점! (최고 기록 ${best}점)`, '한 번 더', start);
  }, 700);
};
const pause = () => {
  if (!running) return;
  running = false; holes.forEach(down);
  App.overlay('잠깐 쉬는 중', `지금 ${score}점, ${Math.ceil(time)}초 남았어요.`, '계속하기', () => { running = true; });
};
G.onHide = pause;

G.update = dt => {
  if (!running) return;
  time -= dt;
  bar.style.width = Math.max(0, time / TIME * 100) + '%';
  bar.classList.toggle('low', time < 6);
  spawnT -= dt;
  if (spawnT <= 0) {
    const free = holes.filter(o => !o.up);
    if (free.length) popUp(free[App.ri(free.length)]);
    spawnT = Math.max(0.35, 0.8 - (TIME - time) * 0.012) * App.rand(0.7, 1.2);
  }
  holes.forEach(o => { if (o.up) { o.t -= dt; if (o.t <= 0) down(o); } });
  if (time <= 0) end();
};
/* 키보드 숫자판: 7 8 9 / 4 5 6 / 1 2 3 */
const KEYMAP = [6, 7, 8, 3, 4, 5, 0, 1, 2];
G.onKey = e => { const n = +e.key; if (n >= 1 && n <= 9) whack(holes[KEYMAP[n - 1]]); };
G.enter = () => {
  reset();
  App.tip('나온 친구를 콕! 꿀벌은 누르지 마요');
  App.overlay('햄찌 쏙쏙', '구멍에서 쏙 나오는 햄스터와 토끼를 콕 눌러요! 🌟는 3점. 꿀벌 🐝은 누르면 따끔해요.', '시작!', start);
};
G.exit = () => { running = false; holes.forEach(down); };
}
