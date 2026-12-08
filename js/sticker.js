/* 담희 칭찬스티커: 66칸 스티커판. 붙이기와 떼기는 어른 비밀번호를 확인해야 해요.
   비밀번호는 코드에 그대로 두지 않고 해시값만 비교해요. */
{
const T = THREE, PI = Math.PI, $ = App.$;
const G = { title: '담희 칭찬스티커' };
const sc = G.scene = App.makeScene('#fff0f8', '#e8f4ff');
const cam = G.camera = App.cam(40);
const M = App.mesh;
const GOAL = 66, COLS = 11, ROWS = 6, GAP = 1.05;
const PIN_HASH = '5f3533cb750bf15806d40aced309647c850924227851c6cf86086b10a95e3db2';

/* ---------- 비밀번호 창 ---------- */
const sha = async s => {
  const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s));
  return Array.from(new Uint8Array(b), x => x.toString(16).padStart(2, '0')).join('');
};
let pin = '', pinResolve = null, fails = 0, lockUntil = 0;
const paintPin = () => { $('pinDots').innerHTML = [0, 1, 2, 3].map(i => `<i class="${i < pin.length ? 'on' : ''}"></i>`).join(''); };
const closePin = ok => { $('pinDlg').hidden = true; const r = pinResolve; pinResolve = null; if (r) r(ok); };
App.askPin = title => new Promise(res => {
  pin = ''; pinResolve = res; paintPin();
  $('pinTitle').textContent = title; $('pinMsg').textContent = '어른이 비밀번호 4자리를 눌러 주세요';
  $('pinDlg').hidden = false;
});
const check = async () => {
  if (Date.now() < lockUntil) { $('pinMsg').textContent = '잠깐! 조금 뒤에 다시 해 주세요'; pin = ''; paintPin(); return; }
  let ok = false;
  try { ok = (await sha('damhee-sticker:' + pin)) === PIN_HASH; } catch (e) { $('pinMsg').textContent = '이 브라우저에서는 비밀번호를 확인할 수 없어요'; }
  if (ok) { fails = 0; closePin(true); return; }
  fails++; pin = ''; paintPin();
  $('pinBox').classList.remove('shake'); void $('pinBox').offsetWidth; $('pinBox').classList.add('shake');
  App.sfx('bad');
  if (fails >= 5) { lockUntil = Date.now() + 30000; fails = 0; $('pinMsg').textContent = '5번 틀렸어요. 30초 뒤에 다시 해 주세요'; }
  else $('pinMsg').textContent = '비밀번호가 달라요. 다시 눌러 주세요';
};
$('pinPad').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  const k = b.dataset.k;
  if (k === 'back') pin = pin.slice(0, -1);
  else if (k === 'cancel') { closePin(false); return; }
  else if (pin.length < 4) { pin += k; App.sfx('click'); }
  paintPin();
  if (pin.length === 4) check();
});
window.addEventListener('keydown', e => {
  if ($('pinDlg').hidden) return;
  if (/^[0-9]$/.test(e.key) && pin.length < 4) { pin += e.key; paintPin(); if (pin.length === 4) check(); }
  else if (e.key === 'Backspace') { pin = pin.slice(0, -1); paintPin(); }
  else if (e.key === 'Escape') closePin(false);
  e.stopPropagation();
}, true);

/* ---------- 스티커판 ---------- */
const board = new T.Group(); sc.add(board);
const W = COLS * GAP + 0.9, H = ROWS * GAP + 1.9;
board.add(M(new T.BoxGeometry(W + 0.4, H + 0.4, 0.2), 0xffb3d6));
const inner = M(new T.BoxGeometry(W, H, 0.1), 0xfffaf2); inner.position.z = 0.12; board.add(inner);
const tc = document.createElement('canvas'); tc.width = 1024; tc.height = 128;
const tx = tc.getContext('2d');
const drawTitle = () => {
  tx.clearRect(0, 0, 1024, 128);
  tx.font = '76px Jua, sans-serif'; tx.textAlign = 'center'; tx.textBaseline = 'middle';
  tx.fillStyle = '#d9488a'; tx.fillText('담희 칭찬스티커', 512, 66);
  titleTex.needsUpdate = true;
};
const titleTex = new T.CanvasTexture(tc);
const title = new T.Mesh(new T.PlaneGeometry(W * 0.7, W * 0.7 / 8), new T.MeshBasicMaterial({ map: titleTex, transparent: true }));
title.position.set(0, H / 2 - 0.55, 0.18); board.add(title);
if (document.fonts) document.fonts.ready.then(drawTitle); drawTitle();

const slotGeo = new T.CylinderGeometry(0.4, 0.4, 0.04, 28);
const slotPos = i => new T.Vector3((i % COLS - (COLS - 1) / 2) * GAP, (ROWS - 1) / 2 * GAP - Math.floor(i / COLS) * GAP - 0.45, 0.2);
const numTex = n => {
  const c = document.createElement('canvas'); c.width = c.height = 64;
  const x = c.getContext('2d'); x.font = '34px Jua, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle';
  x.fillStyle = '#d7b9cc'; x.fillText(String(n), 32, 35);
  return new T.CanvasTexture(c);
};
for (let i = 0; i < GOAL; i++) {
  const s = M(slotGeo, (i + 1) % 11 === 0 ? 0xfff0b3 : 0xffe6f2); s.rotation.x = PI / 2; s.position.copy(slotPos(i)); board.add(s);
  const n = new T.Mesh(new T.PlaneGeometry(0.42, 0.42), new T.MeshBasicMaterial({ map: numTex(i + 1), transparent: true }));
  n.position.copy(slotPos(i)); n.position.z += 0.03; board.add(n);
}
[[-1, 0xffb3d6], [1, 0xc9b6ff]].forEach(([s, c]) => { const t = App.makeTree(c); t.position.set(s * (W / 2 + 2.4), -H / 2 - 0.5, -1); t.scale.setScalar(1.8); sc.add(t); });

const KINDS = [() => App.makeStar(), () => App.makeHeart(0xff5f9e), App.makeFlower, App.makeCrown, App.makeGem, () => App.makeStar(0xff9ccf), () => App.makeHeart(0xb38bff), App.makeCupcake];
const KSCALE = [0.62, 0.58, 0.95, 0.75, 0.75, 0.62, 0.58, 0.8];
let data = { list: [], boards: 0 };
let stickers = [], flying = [];
const makeSticker = (k, i) => {
  const m = KINDS[k](); m.scale.multiplyScalar(KSCALE[k]);
  m.position.copy(slotPos(i)); m.position.z += 0.35;
  m.userData.idx = i; m.userData.base = m.scale.x;
  m.traverse(o => { o.userData.idx = i; o.castShadow = false; });
  return m;
};
const rebuild = () => {
  stickers.forEach(s => board.remove(s)); stickers = [];
  data.list.forEach((s, i) => { const m = makeSticker(s.k, i); board.add(m); stickers.push(m); });
};
const store = () => App.save.set('stickers', { list: data.list.slice(), boards: data.boards });
G.restore = () => {
  const d = App.save.get('stickers');
  if (!d || typeof d !== 'object' || !Array.isArray(d.list)) return;
  data = {
    list: d.list.slice(0, GOAL).filter(s => s && Number.isInteger(s.k) && s.k >= 0 && s.k < KINDS.length)
      .map(s => ({ k: s.k, t: Number.isFinite(s.t) ? s.t : 0, r: typeof s.r === 'string' ? s.r.slice(0, 30) : '' })),
    boards: Number.isInteger(d.boards) && d.boards >= 0 ? d.boards : 0
  };
};

/* ---------- 패널 ---------- */
const REASONS = ['양치 잘했어요', '숙제 다 했어요', '방 정리했어요', '골고루 먹었어요', '인사 잘했어요', '사이좋게 놀았어요', '일찍 잤어요', '책 읽었어요'];
let reason = '';
const fmt = t => { const d = new Date(t); return `${d.getMonth() + 1}월 ${d.getDate()}일`; };
const render = () => {
  const n = data.list.length;
  $('stCount').textContent = `${n} / ${GOAL}`;
  $('stBar').style.width = (n / GOAL * 100) + '%';
  $('stLeft').textContent = n >= GOAL ? '66개를 다 모았어요! 정말 대단해요!' : `${GOAL - n}개 더 모으면 스티커판 완성!`;
  $('stBoards').textContent = data.boards ? `지금까지 완성한 스티커판: ${data.boards}판` : '';
  $('stReasons').innerHTML = REASONS.map(r => `<button class="chip ${reason === r ? 'on' : ''}" data-r="${r}">${r}</button>`).join('');
  const hist = $('stHist'); hist.textContent = '';
  data.list.slice(-8).reverse().forEach((s, j) => {
    const li = document.createElement('li');
    const b = document.createElement('b'); b.textContent = `${n - j}번`;
    const sp = document.createElement('span'); sp.textContent = `${s.t ? fmt(s.t) : ''}${s.r ? ' · ' + s.r : ''}`;
    li.append(b, sp); hist.append(li);
  });
  $('stHistWrap').hidden = !n;
  $('stAdd').textContent = n >= GOAL ? '새 스티커판 시작' : '스티커 붙이기';
  $('stRemove').disabled = !n;
};
$('stReasons').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  reason = reason === b.dataset.r ? '' : b.dataset.r; $('stNote').value = ''; App.sfx('click'); render();
});
$('stNote').addEventListener('input', () => { if ($('stNote').value) { reason = ''; render(); } });

const add = async () => {
  if (data.list.length >= GOAL) {
    if (!(await App.askPin('새 스티커판을 시작할까요?'))) return;
    data.boards++; data.list = []; store(); rebuild(); render();
    App.toast('새 스티커판이에요! 다시 모아 봐요'); return;
  }
  if (!(await App.askPin('칭찬스티커를 붙일까요?'))) return;
  const i = data.list.length;
  const r = ($('stNote').value.trim() || reason).slice(0, 30);
  const k = Math.floor(Math.random() * KINDS.length);
  data.list.push({ k, t: Date.now(), r });
  store();
  const m = makeSticker(k, i); board.add(m); stickers.push(m);
  const to = m.position.clone();
  m.position.set(to.x * 0.3, to.y * 0.3 - 1, 6); m.userData.fly = { from: m.position.clone(), to, k: 0 };
  flying.push(m);
  reason = ''; $('stNote').value = '';
  render();
  App.sfx('star');
  setTimeout(() => {
    App.confetti(sc, to.clone().add(new T.Vector3(0, 0, 0.5)), 30, 0.6);
    const n = data.list.length;
    if (n >= GOAL) { App.sfx('win'); App.flash(); App.confetti(sc, new T.Vector3(0, 0, 2), 160, 1.4); App.toast('와! 66개 다 모았어요! 최고예요!'); }
    else if (n % 11 === 0) { App.sfx('win'); App.toast(`${n}개 모았어요! 한 줄 완성!`); }
    else App.toast(r ? `${r}! 칭찬해요!` : '참 잘했어요!');
  }, 700);
};
const remove = async () => {
  if (!data.list.length) return;
  if (!(await App.askPin('마지막 스티커를 뗄까요?'))) return;
  data.list.pop(); store();
  const m = stickers.pop();
  if (m) { m.userData.off = 1; flying.push(m); }
  App.sfx('pop'); render();
  App.toast('스티커를 하나 뗐어요');
};
$('stAdd').addEventListener('click', add);
$('stRemove').addEventListener('click', remove);

/* 붙은 스티커를 누르면 언제, 왜 받았는지 알려줘요 */
const tap = e => {
  const hit = App.pick(e, cam, (() => { const a = []; stickers.forEach(s => s.traverse(o => { if (o.isMesh) a.push(o); })); return a; })())[0];
  if (!hit) return;
  const i = hit.object.userData.idx, s = data.list[i];
  if (!s) return;
  stickers[i].userData.pop = 1; App.sfx('pop');
  App.toast(`${i + 1}번 스티커${s.t ? ' · ' + fmt(s.t) : ''}${s.r ? ' · ' + s.r : ''}`);
};

G.update = (dt, t) => {
  for (let j = flying.length - 1; j >= 0; j--) {
    const m = flying[j], u = m.userData;
    if (u.off) {
      u.off -= dt * 1.5; m.position.z += dt * 4; m.position.y += dt * 2; m.rotation.z += dt * 6;
      m.scale.setScalar(Math.max(0.001, u.base * u.off));
      if (u.off <= 0) { board.remove(m); flying.splice(j, 1); }
      continue;
    }
    u.fly.k = Math.min(1, u.fly.k + dt * 1.4);
    const e = 1 - (1 - u.fly.k) ** 3;
    m.position.lerpVectors(u.fly.from, u.fly.to, e);
    m.rotation.y = (1 - e) * PI * 4;
    if (u.fly.k >= 1) { flying.splice(j, 1); m.userData.pop = 1; }
  }
  stickers.forEach((m, i) => {
    if (m.userData.fly && m.userData.fly.k < 1) return;
    m.userData.pop = Math.max(0, (m.userData.pop || 0) - dt * 2.5);
    m.scale.setScalar(m.userData.base * (1 + Math.sin(m.userData.pop * PI) * 0.35));
    m.rotation.y = Math.sin(t * 1.5 + i * 0.7) * 0.35;
  });
};
G.onResize = asp => {
  const tn = Math.tan(20 * PI / 180);
  const d = Math.max((H + 1.2) / (2 * tn), (W + 1.2) / (2 * tn * asp));
  cam.position.set(0, 0, d); cam.lookAt(0, 0, 0);
};
G.enter = () => {
  flying = []; rebuild(); render();
  App.canvas.addEventListener('pointerup', tap);
  App.tip('붙은 스티커를 누르면 언제 받았는지 볼 수 있어요');
};
G.exit = () => { App.canvas.removeEventListener('pointerup', tap); closePin(false); };
App.games.sticker = G;
}
