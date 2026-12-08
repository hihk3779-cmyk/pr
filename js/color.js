/* 유니콘 색칠하기: 하얀 3D 유니콘·공주 성을 콕콕 눌러 색칠해요 */
{
const T = THREE, PI = Math.PI, $ = App.$;
const G = { title: '유니콘 색칠하기' };
const sc = G.scene = App.makeScene('#fff0f8', '#e3f1ff');
const cam = G.camera = App.cam(40);

const floor = App.mesh(new T.CylinderGeometry(40, 40, 0.4, 48), 0xeedcff); floor.position.y = -0.6; sc.add(floor);
const ped = App.mesh(new T.CylinderGeometry(3.6, 3.9, 0.5, 48), 0xffe3f1); ped.position.y = -0.25; sc.add(ped);
const pedRim = App.mesh(new T.TorusGeometry(3.62, 0.08, 10, 64), 0xc9b6ff); pedRim.rotation.x = PI / 2; sc.add(pedRim);
[[-8, -6], [8, -7], [-11, -12], [12, -12]].forEach(([x, z], i) => {
  const c = App.makeCloud(); c.position.set(x, 5 + i, z); c.scale.setScalar(1.5); sc.add(c);
});

const holder = new T.Group(); sc.add(holder);
const models = { uni: App.makeUnicorn({ blank: true, wings: true }), castle: App.makeCastle(true) };
const lists = {};
Object.entries(models).forEach(([k, m]) => {
  App.outline(m);
  lists[k] = [];
  m.traverse(o => { if (o.isMesh && o.userData.part) { o.userData.bs = o.scale.clone(); lists[k].push(o); } });
  holder.add(m);
});
models.castle.scale.setScalar(0.85);
let cur = 'uni';
holder.rotation.y = -0.6;
models.castle.visible = false;

const PAL = [['#ff5a5f', '빨강'], ['#ff9f43', '주황'], ['#ffe14d', '노랑'], ['#a8e66b', '연두'], ['#3cc47c', '초록'], ['#74c7ff', '하늘'], ['#4a7dff', '파랑'], ['#a678ff', '보라'],
  ['#d6b8ff', '연보라'], ['#ff8cc6', '분홍'], ['#ff4fa0', '진분홍'], ['#ffc6a5', '살구'], ['#a8714a', '갈색'], ['#ffffff', '하양'], ['#b8b8c8', '회색'], ['#3a2e3f', '검정'], ['rainbow', '무지개']];
let color = '#ff8cc6', glitter = false, undo = [], rIdx = 0, spin = 0, hop = 0;

const jong = s => { const c = s.charCodeAt(s.length - 1) - 0xAC00; return c < 0 || c > 11171 ? 0 : c % 28; };
const eul = s => s + (jong(s) ? '을' : '를');
const ro = s => { const j = jong(s); return s + (j && j !== 8 ? '으로' : '로'); };
const nameOf = v => (PAL.find(p => p[0] === v) || ['', '이 색'])[1];

const renderPal = () => {
  $('cPal').innerHTML = PAL.map(([v, n]) => `<button class="dot ${v === 'rainbow' ? 'rainbow' : ''} ${color === v ? 'on' : ''}" style="--c:${v}" data-v="${v}" aria-label="${n}" title="${n}"></button>`).join('');
};
$('cPal').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  color = b.dataset.v; App.sfx('click'); renderPal();
  $('cHint').textContent = `${nameOf(color)} 물감을 골랐어요. 칠할 곳을 콕!`;
});
$('cGlitter').addEventListener('click', () => {
  glitter = !glitter; App.sfx(glitter ? 'star' : 'click');
  $('cGlitter').classList.toggle('on', glitter);
  $('cGlitter').setAttribute('aria-pressed', glitter);
  $('cGlitterState').textContent = glitter ? '켜짐' : '꺼짐';
});

const setMat = (m, hex, gl) => {
  m.material.color.set(hex);
  m.userData.gl = gl;
  if (!gl) m.material.emissive.setRGB(0, 0, 0);
};
/* 저장: 모형마다 칠한 색 목록 [색, 반짝이] */
const HEX = /^#[0-9a-f]{6}$/i;
const store = () => {
  const out = {};
  Object.keys(lists).forEach(k => { out[k] = lists[k].map(o => ["#" + o.material.color.getHexString(), o.userData.gl ? 1 : 0]); });
  App.save.set("color", out);
};
G.restore = () => {
  const d = App.save.get("color");
  if (!d || typeof d !== "object") return;
  Object.keys(lists).forEach(k => {
    const a = d[k];
    if (!Array.isArray(a) || a.length !== lists[k].length) return;
    a.forEach((v, i) => { if (Array.isArray(v) && HEX.test(v[0])) setMat(lists[k][i], v[0], !!v[1]); });
  });
};
const paint = (mesh, point) => {
  const part = mesh.userData.part;
  const group = lists[cur].filter(o => o.userData.part === part);
  undo.push(group.map(o => ({ o, c: '#' + o.material.color.getHexString(), gl: !!o.userData.gl })));
  if (undo.length > 40) undo.shift();
  if (color === 'rainbow') {
    if (group.length > 1) group.forEach((o, i) => setMat(o, App.RAINBOW[i % 6], glitter));
    else setMat(group[0], App.RAINBOW[rIdx++ % 6], glitter);
  } else group.forEach(o => setMat(o, color, glitter));
  group.forEach(o => { o.userData.pop = 1; });
  App.sfx(glitter ? 'star' : 'pop');
  App.confetti(sc, point, 12, 0.5);
  store();
  $('cHint').textContent = `${eul(part)} ${glitter ? '반짝반짝 ' : ''}${ro(nameOf(color))} 칠했어요!`;
};
const onTap = e => {
  const hit = App.pick(e, cam, lists[cur])[0];
  if (hit) paint(hit.object, hit.point);
};
const orbit = App.orbit(holder, onTap);

$('cModels').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  cur = b.dataset.m; App.sfx('click');
  [...$('cModels').children].forEach(x => x.classList.toggle('on', x === b));
  Object.entries(models).forEach(([k, m]) => { m.visible = k === cur; });
  undo = []; holder.rotation.y = -0.6;
  G.title = cur === 'uni' ? '유니콘 색칠하기' : '공주 성 색칠하기';
  $('gameTitle').textContent = G.title;
  $('cHint').textContent = '색을 고르고, 칠하고 싶은 곳을 콕 눌러요!';
  App.resize();
});
$('cUndo').addEventListener('click', () => {
  const last = undo.pop();
  if (!last) { App.toast('더 되돌릴 게 없어요'); return; }
  last.forEach(r => { setMat(r.o, r.c, r.gl); r.o.userData.pop = 1; });
  store();
  App.sfx('click');
});
$('cReset').addEventListener('click', () => {
  undo.push(lists[cur].map(o => ({ o, c: '#' + o.material.color.getHexString(), gl: !!o.userData.gl })));
  lists[cur].forEach(o => setMat(o, '#ffffff', false));
  store();
  App.sfx('click'); App.toast('새 도화지 준비 완료!');
});
$('cDone').addEventListener('click', () => {
  spin = 1; hop = 1; App.sfx('win'); App.flash();
  App.confetti(sc, new T.Vector3(0, 4, 1), 100, 1.2);
  App.toast('멋진 작품이에요!');
});

G.update = (dt, t) => {
  if (spin > 0) { const d = Math.min(spin, dt * 1.1); holder.rotation.y += d * PI * 2; spin -= d; }
  hop = Math.max(0, hop - dt * 1.2);
  holder.position.y = Math.abs(Math.sin(hop * PI * 3)) * hop * 0.8;
  lists[cur].forEach(o => {
    const u = o.userData;
    if (u.pop > 0) { u.pop = Math.max(0, u.pop - dt * 3.5); o.scale.copy(u.bs).multiplyScalar(1 + Math.sin(u.pop * PI) * 0.15); }
    if (u.gl) o.material.emissive.copy(o.material.color).multiplyScalar(0.2 + 0.22 * (Math.sin(t * 6 + o.id) + 1));
  });
  if (cur === 'uni') models.uni.userData.wings.forEach(w => { w.rotation.z = w.userData.side * Math.sin(t * 3) * 0.12; });
};
G.onResize = asp => {
  const f = Math.max(1, 1.05 / asp);
  if (cur === 'uni') { cam.position.set(0, 3.2, 10 * f); cam.lookAt(0, 2.1, 0); }
  else { cam.position.set(0, 5, 13.5 * f); cam.lookAt(0, 2.6, 0); }
};
G.enter = () => { renderPal(); orbit.on(); };
G.exit = () => { orbit.off(); };
App.games.color = G;
}
