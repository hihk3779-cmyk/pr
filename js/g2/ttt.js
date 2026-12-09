/* 송송이랑 삼목: 하트와 발바닥을 번갈아 놓아 먼저 한 줄 세 개를 만들면 이겨요. */
{
const G = App.make2d('ttt', '송송이랑 삼목', 'g-ttt');
const S = App.save;
G.root.innerHTML = `
<div class="tt-score">
  <div class="me"><b>💖 담희</b><span class="tt-w">0</span></div>
  <div><b>비김</b><span class="tt-d">0</span></div>
  <div class="cat"><b>🐾 송송이</b><span class="tt-l">0</span></div>
</div>
<p class="tt-msg"></p>
<div class="tt-board"></div>
<button class="big tt-again" hidden>한 판 더!</button>`;
const q = s => G.root.querySelector(s);
const boardEl = q('.tt-board'), msgEl = q('.tt-msg'), again = q('.tt-again');
const LINES = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];
const MARK = { me: '💖', cat: '🐾' };
let b = Array(9).fill(''), turn = 'me', first = 'me', over = false, rec = { w: 0, d: 0, l: 0 }, aiTimer = null;

const cells = Array.from({ length: 9 }, (_, i) => {
  const c = document.createElement('button');
  c.className = 'tt-cell'; c.setAttribute('aria-label', `${i + 1}번 칸`);
  c.addEventListener('click', () => { if (turn === 'me' && !over && !b[i] && !App.overlayOpen()) place(i, 'me'); });
  boardEl.appendChild(c);
  return c;
});
const result = bd => {
  for (const L of LINES) { const [a, c, d] = L; if (bd[a] && bd[a] === bd[c] && bd[a] === bd[d]) return { who: bd[a], line: L }; }
  return bd.every(Boolean) ? { who: 'draw' } : null;
};
const paintRec = () => { q('.tt-w').textContent = rec.w; q('.tt-d').textContent = rec.d; q('.tt-l').textContent = rec.l; };
const say = s => { msgEl.textContent = s; };

/* 송송이 생각: 이길 수 있으면 이기고, 막아야 하면 대부분 막아요. 가끔은 실수도 해요. */
const winMove = who => {
  for (let i = 0; i < 9; i++) if (!b[i]) { b[i] = who; const r = result(b); b[i] = ''; if (r && r.who === who) return i; }
  return -1;
};
const aiPick = () => {
  let i = winMove('cat'); if (i >= 0) return i;
  i = winMove('me'); if (i >= 0 && Math.random() < 0.8) return i;
  if (!b[4] && Math.random() < 0.7) return 4;
  const free = [...Array(9).keys()].filter(k => !b[k]);
  const corners = free.filter(k => [0, 2, 6, 8].includes(k));
  const pool = corners.length && Math.random() < 0.6 ? corners : free;
  return pool[App.ri(pool.length)];
};
const place = (i, who) => {
  b[i] = who;
  cells[i].textContent = MARK[who]; cells[i].classList.add(who, 'put');
  App.tone(who === 'me' ? 784 : 523, 0.12, 'triangle', 0, 0.1);
  const r = result(b);
  if (r) return end(r);
  turn = who === 'me' ? 'cat' : 'me';
  if (turn === 'cat') { say('송송이가 생각 중이에요… 🐾'); aiTimer = setTimeout(() => { aiTimer = null; if (!over) place(aiPick(), 'cat'); }, 700); }
  else say('담희 차례예요! 💖를 놓을 칸을 콕');
};
const end = r => {
  over = true;
  if (r.line) r.line.forEach(k => cells[k].classList.add('line'));
  if (r.who === 'me') { rec.w++; say('담희가 이겼어요! 🎉'); App.sfx('win'); App.party(null, null, 80); }
  else if (r.who === 'cat') { rec.l++; say('송송이가 이겼어요! 다시 해 볼까요?'); App.sfx('bad'); }
  else { rec.d++; say('비겼어요! 둘 다 잘했어요'); App.sfx('pop'); }
  S.set('ttt', Object.assign({}, rec)); paintRec();
  again.hidden = false;
};
const newGame = () => {
  clearTimeout(aiTimer); aiTimer = null;
  b = Array(9).fill(''); over = false; again.hidden = true;
  cells.forEach(c => { c.textContent = ''; c.className = 'tt-cell'; });
  turn = first; first = first === 'me' ? 'cat' : 'me';
  if (turn === 'cat') { say('이번엔 송송이가 먼저! 🐾'); aiTimer = setTimeout(() => { aiTimer = null; place(aiPick(), 'cat'); }, 800); }
  else say('담희가 먼저! 💖를 놓을 칸을 콕');
};
again.addEventListener('click', () => { App.sfx('click'); newGame(); });
G.restore = () => {
  const d = S.get('ttt');
  if (d) rec = { w: App.validLv(d.w, 1e6), d: App.validLv(d.d, 1e6), l: App.validLv(d.l, 1e6) };
};
G.enter = () => {
  paintRec(); App.setScore(null);
  App.tip('가로, 세로, 대각선으로 세 개를 먼저 놓으면 이겨요');
  if (!b.some(Boolean) || over) newGame();
  else if (turn === 'cat') aiTimer = setTimeout(() => { aiTimer = null; if (!over) place(aiPick(), 'cat'); }, 700);
};
G.exit = () => { clearTimeout(aiTimer); aiTimer = null; };
}
