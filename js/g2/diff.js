/* 다른 그림 찾기: 두 그림에서 달라진 곳을 모두 찾아요. 단계가 올라가면 그림이 커져요. */
{
const G = App.make2d('diff', '다른 그림 찾기', 'g-diff');
const S = App.save;
G.root.innerHTML = '<div class="df-wrap"><div class="df-pane" data-p="0"></div><div class="df-pane" data-p="1"></div></div><div class="df-bar"><span class="df-left"></span><button class="small df-hint">💡 힌트</button></div>';
const wrap = G.root.querySelector('.df-wrap'), panes = [...G.root.querySelectorAll('.df-pane')];
const leftEl = G.root.querySelector('.df-left'), hintBtn = G.root.querySelector('.df-hint');
const LV = [[4, 3, 3], [4, 4, 4], [5, 4, 5], [5, 5, 6], [6, 5, 7]];
const THEMES = [
  ['🍰', '🍩', '🍭', '🍬', '🧁', '🍪', '🍓', '🍒', '🍦', '🍫', '🍉', '🍇'],
  ['🐱', '🐶', '🐰', '🐻', '🐼', '🦊', '🐸', '🐷', '🐥', '🐨', '🦄', '🐹'],
  ['👑', '💎', '🎀', '💄', '👗', '👠', '🌸', '🌷', '🌹', '💖', '⭐', '🌙'],
  ['🐠', '🐟', '🐙', '🦀', '🐳', '🐬', '🐚', '🐡', '🦑', '🐢', '🦈', '🐋']
];
let lv = 0, cols = 4, rows = 3, A = [], B = [], diffs = new Set(), found = new Set(), hintUsed = false, playing = false;

const build = () => {
  const [c, r, k] = LV[Math.min(lv, LV.length - 1)];
  cols = c; rows = r;
  const n = c * r, th = THEMES[App.ri(THEMES.length)];
  A = Array.from({ length: n }, () => th[App.ri(th.length)]);
  B = A.slice();
  diffs = new Set(App.shuffle([...Array(n).keys()]).slice(0, k));
  diffs.forEach(i => {
    if (Math.random() < 0.3) B[i] = '';
    else { let e; do { e = th[App.ri(th.length)]; } while (e === A[i]); B[i] = e; }
  });
  found = new Set(); hintUsed = false;
  const rot = A.map(() => App.ri(31) - 15);
  panes.forEach((p, pi) => {
    p.innerHTML = '';
    p.style.gridTemplateColumns = `repeat(${cols}, var(--cs))`;
    (pi ? B : A).forEach((e, i) => {
      const b = document.createElement('button');
      b.className = 'df-cell'; b.dataset.i = i;
      b.innerHTML = `<span style="transform:rotate(${rot[i]}deg)">${e}</span>`;
      b.setAttribute('aria-label', e ? '그림 칸' : '빈 칸');
      p.appendChild(b);
    });
  });
  paintLeft(); fit();
  App.setScore(`${lv + 1}단계`);
};
const paintLeft = () => { leftEl.textContent = `다른 곳 ${diffs.size}개 중 ${found.size}개 찾았어요`; };
const cellsAt = i => panes.map(p => p.children[i]);
const check = (i, el) => {
  if (!playing || found.has(i) || App.overlayOpen()) return;
  if (diffs.has(i)) {
    found.add(i);
    cellsAt(i).forEach(c => c.classList.add('found'));
    App.sfx('star');
    const p = App.elPos(el); App.say2d(p.x, p.y - 20, '찾았다!', '#ff4f9a');
    paintLeft();
    if (found.size === diffs.size) win();
  } else {
    el.classList.remove('nope'); void el.offsetWidth; el.classList.add('nope');
    App.tone(220, 0.15, 'square', 0, 0.04);
  }
};
panes.forEach(p => p.addEventListener('pointerdown', e => {
  const c = e.target.closest('.df-cell');
  if (c) check(+c.dataset.i, c);
}));
hintBtn.addEventListener('click', () => {
  if (!playing) return;
  if (hintUsed) { App.toast('힌트는 한 그림에 한 번만!'); return; }
  const left = [...diffs].filter(i => !found.has(i));
  if (!left.length) return;
  hintUsed = true; App.sfx('pop');
  const cs = cellsAt(left[App.ri(left.length)]);
  cs.forEach(c => c.classList.add('hint'));
  setTimeout(() => cs.forEach(c => c.classList.remove('hint')), 1800);
});
const win = () => {
  playing = false; lv++;
  S.set('diff', { lv });
  App.sfx('win'); App.party(null, null, 80);
  setTimeout(() => {
    if (App.curName !== 'diff') return;
    App.overlay('다 찾았어요!', `다른 곳 ${diffs.size}개를 모두 찾았어요. 눈이 반짝반짝!`, '다음 그림', () => { build(); playing = true; });
  }, 900);
};

/* 화면 크기에 맞춰 칸 크기 정하기: 넓으면 옆으로, 좁으면 위아래로 */
const fit = () => {
  const w = G.root.clientWidth, h = G.root.clientHeight - 70;
  if (!w || h <= 0) return;
  const side = w / h >= 1.15;
  const cs = side ? Math.min((w - 70) / (2 * cols), (h - 30) / rows) : Math.min((w - 40) / cols, (h - 50) / (2 * rows));
  wrap.classList.toggle('stack', !side);
  G.root.style.setProperty("--cs", Math.max(28, Math.min(118, Math.floor(cs))) + "px");
};
G.onResize = fit;
G.restore = () => { const d = S.get('diff'); lv = App.validLv(d && d.lv, 9999); };
G.enter = () => {
  build(); playing = false;
  App.tip('두 그림을 잘 보고 다른 곳을 콕 눌러요');
  App.overlay(`다른 그림 찾기 ${lv + 1}단계`, `똑같아 보이는 두 그림에서 달라진 곳 ${diffs.size}개를 찾아요. 어려우면 💡 힌트!`, '찾아볼게요!', () => { playing = true; });
};
G.exit = () => { playing = false; };
}
