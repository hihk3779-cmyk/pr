/* 게임별 순위: 판이 끝나면 점수를 올리고, 🏆 버튼으로 순위를 봐요.
   로그인이 없어서 이름 대신 가린 IP(예: 211.234.*.*)로 보여줘요. IP는 서버가 직접 읽어요. */
{
const $ = App.$, S = App.save;
const GAMES = [
  ['snake', '🌈', '꼬리잡기', '별'],
  ['eat', '🍰', '디저트', '점'],
  ['sky', '🦄', '하늘 여행', '점'],
  ['bubble', '🐠', '방울 팡팡', '점'],
  ['whack', '🐹', '햄찌 쏙쏙', '점'],
  ['word', '✏️', '낱말 공주', '👑']
];
const BY = Object.fromEntries(GAMES.map(g => [g[0], g]));
const MEDAL = ['🥇', '🥈', '🥉'];

/* 판이 끝날 때 부르는 App.best에 점수 올리기를 붙여요.
   올린 뒤 "다시 하기" 창이 뜨면 그 위에 순위를 보여줘요 */
const best = App.best;
App.best = (k, v) => {
  const r = best(k, v);
  if (BY[k] && Number.isInteger(v) && v > 0 && v <= 100000) {
    S.rpc('submit_score', { p_game: k, p_score: v }).catch(() => {}).then(() => afterGame(k, v));
  }
  return r;
};
const afterGame = (k, v, tries = 0) => setTimeout(() => {
  if (App.curName !== k || !$('saveDlg').hidden || !$('rankDlg').hidden) return;
  if ($('ov').hidden) { if (tries < 10) afterGame(k, v, tries + 1); return; }
  open(k, v);
}, 300);

/* 순위 창 */
let cur = 'snake', req = 0;
const tabs = $('rkTabs');
GAMES.forEach(([k, ic, name]) => {
  const b = document.createElement('button');
  b.dataset.g = k;
  b.innerHTML = `<i aria-hidden="true">${ic}</i>${name}`;
  b.addEventListener('click', () => { App.sfx('click'); show(k); });
  tabs.appendChild(b);
});
const unit = (k, n) => BY[k][3] === '별' ? `별 ${n}개` : BY[k][3] === '👑' ? `👑 ${n}` : `${n}점`;
const day = s => { const d = new Date(s); return `${d.getMonth() + 1}월 ${d.getDate()}일`; };

const show = async (k, just) => {
  cur = k;
  tabs.querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.g === k));
  const list = $('rkList'), msg = $('rkMsg'), mine = $('rkMine'), my = ++req;
  list.textContent = ''; msg.textContent = '순위를 불러오는 중…';
  mine.hidden = true; mine.textContent = '';
  try {
    const rows = await S.rpc('get_ranking', { p_game: k, p_limit: 10 });
    if (my !== req) return;
    msg.textContent = rows.length ? '' : '아직 기록이 없어요. 첫 번째 주인공이 되어 봐요!';
    let prev = 0, meLi = null;
    rows.forEach(r => {
      const rank = +r.rank;
      if (rank > prev + 1) { const gap = document.createElement('li'); gap.className = 'gap'; gap.setAttribute('aria-hidden', 'true'); gap.textContent = '⋮'; list.appendChild(gap); }
      prev = rank;
      const li = document.createElement('li');
      const n = document.createElement('span'); n.className = 'rn'; n.textContent = MEDAL[rank - 1] || rank;
      const ip = document.createElement('span'); ip.className = 'rip'; ip.textContent = r.ip;
      if (r.me) {
        li.className = 'me'; meLi = li;
        const tag = document.createElement('em'); tag.className = 'mytag'; tag.textContent = '⭐ 내 점수';
        ip.appendChild(tag);
      }
      const sc = document.createElement('b'); sc.textContent = unit(k, r.score);
      const d = document.createElement('small'); d.textContent = day(r.created_at);
      li.append(n, ip, sc, d);
      list.appendChild(li);
    });
    const me = rows.find(r => r.me);
    if (just != null || me) {
      mine.hidden = false;
      mine.textContent = (just != null ? `이번 판 ${unit(k, just)}! ` : '') +
        (me ? `내 최고 기록은 ${me.rank}등이에요${+me.rank <= 3 ? ' 🎉' : ''}` : '');
    }
    if (meLi) meLi.scrollIntoView({ block: 'nearest' });
  } catch (e) {
    if (my === req) msg.textContent = '순위를 불러오지 못했어요. 인터넷 연결을 확인해 주세요.';
  }
};

/* just: 방금 끝난 판의 점수 (게임이 끝나서 저절로 열 때) */
const open = (k, just) => {
  if (just == null && App.cur && App.cur.onHide) App.cur.onHide();
  $('rankDlg').hidden = false;
  show(k || (BY[App.curName] ? App.curName : cur), just);
  $('rkAgain').hidden = just == null;
  $('closeRank').focus({ preventScroll: true });
};
const close = () => {
  $('rankDlg').hidden = true; $('rkAgain').hidden = true;
  if (!$('ov').hidden) $('ovBtn').focus({ preventScroll: true });
};
$('rankBtn').addEventListener('click', () => { App.sfx('click'); open(); });
$('rkAgain').addEventListener('click', () => { App.sfx('click'); close(); $('ovBtn').click(); });
$('closeRank').addEventListener('click', () => { App.sfx('click'); close(); });
$('rankDlg').addEventListener('click', e => { if (e.target === $('rankDlg')) close(); });
window.addEventListener('keydown', e => { if (e.key === 'Escape' && !$('rankDlg').hidden) close(); });
}
