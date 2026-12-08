/* 시작: 버튼 연결, 주소(#snake 등)로 바로 가기 */
{
const $ = App.$;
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
$('loading').remove();
App.go(location.hash.slice(1) || 'menu');
App.start();
}
