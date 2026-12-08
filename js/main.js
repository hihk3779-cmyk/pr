/* 시작: 버튼 연결, 저장 창, 주소(#snake 등)로 바로 가기 */
{
const $ = App.$, S = App.save;
document.querySelectorAll('[data-go]').forEach(b => b.addEventListener('click', () => { App.sfx('click'); App.go(b.dataset.go); }));
$('homeBtn').addEventListener('click', () => { App.sfx('click'); App.go('menu'); });
$('muteBtn').addEventListener('click', () => {
  App.muted = !App.muted;
  $('muteBtn').classList.toggle('off', App.muted);
  $('muteBtn').setAttribute('aria-label', App.muted ? '소리 켜기' : '소리 끄기');
  if (!App.muted) App.sfx('click');
});
window.addEventListener('keydown', e => { if (App.cur && App.cur.onKey && !App.overlayOpen()) App.cur.onKey(e, false); });
window.addEventListener('keyup', e => { if (App.cur && App.cur.onKey && App.cur.onKey.length > 1) App.cur.onKey(e, true); });
window.addEventListener('hashchange', () => {
  const n = location.hash.slice(1) || 'menu';
  if (n !== App.curName) App.go(n);
});

/* 화면을 떠날 때: 하던 판을 멈추고 저장 */
const hide = () => { if (App.cur && App.cur.onHide) App.cur.onHide(); S.flush(); };
document.addEventListener('visibilitychange', () => { if (document.hidden) hide(); });
window.addEventListener('pagehide', hide);

/* 저장 창 */
const STATUS = {
  ok: '☁ 인터넷에 저장됐어요',
  saving: '저장하는 중…',
  offline: '인터넷이 안 돼서 이 기기에만 저장했어요. 연결되면 다시 올려요.',
  local: ''
};
const paintStatus = s => {
  $('saveDot').className = 'sdot ' + s;
  $('syncState').textContent = STATUS[s] || '';
  $('saveBtn').title = STATUS[s] || '';
};
S.onStatus = paintStatus;
const openSave = () => {
  if (App.cur && App.cur.onHide) App.cur.onHide();
  $('myCode').textContent = S.code;
  $('loadMsg').textContent = '';
  $('codeIn').value = '';
  paintStatus(S.status);
  $('saveDlg').hidden = false;
  if (S.status === 'offline') S.push();
  $('closeSave').focus({ preventScroll: true });
};
const closeSave = () => { $('saveDlg').hidden = true; };
$('saveBtn').addEventListener('click', () => { App.sfx('click'); openSave(); });
$('closeSave').addEventListener('click', () => { App.sfx('click'); closeSave(); });
$('saveDlg').addEventListener('click', e => { if (e.target === $('saveDlg')) closeSave(); });
window.addEventListener('keydown', e => { if (e.key === 'Escape' && !$('saveDlg').hidden) closeSave(); });
$('copyCode').addEventListener('click', () => {
  const done = () => App.toast('코드를 복사했어요!');
  try {
    navigator.clipboard.writeText(S.code).then(done, () => App.toast('코드를 종이에 적어 두세요: ' + S.code));
  } catch (e) { App.toast('코드를 종이에 적어 두세요: ' + S.code); }
});
$('codeIn').addEventListener('input', e => {
  const t = e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8);
  e.target.value = t.length > 4 ? t.slice(0, 4) + '-' + t.slice(4) : t;
});
const loadCode = async () => {
  const v = $('codeIn').value;
  if (!S.normCode(v)) { $('loadMsg').textContent = '코드는 영어와 숫자 8개예요. 예: ABCD-1234'; return; }
  if (S.normCode(v) === S.code) { $('loadMsg').textContent = '지금 쓰고 있는 코드예요!'; return; }
  $('loadMsg').textContent = '불러오는 중…';
  try {
    await S.loadCode(v);
    $('loadMsg').textContent = '불러왔어요! 잠깐만 기다려요…';
    App.sfx('star');
    setTimeout(() => location.reload(), 700);
  } catch (e) {
    $('loadMsg').textContent = e.message === 'none'
      ? '그 코드로 저장된 기록이 없어요. 다시 확인해 주세요.'
      : '불러오지 못했어요. 인터넷 연결을 확인해 주세요.';
  }
};
$('loadCode').addEventListener('click', loadCode);
$('codeIn').addEventListener('keydown', e => { if (e.key === 'Enter') loadCode(); });

/* 시작: 저장된 기록을 먼저 가져온 뒤 게임을 열어요 */
(async () => {
  await S.init();
  paintStatus(S.status);
  Object.values(App.games).forEach(g => { if (g.restore) { try { g.restore(); } catch (e) {} } });
  $('loading').remove();
  App.go(location.hash.slice(1) || 'menu');
  App.start();
})();
}
