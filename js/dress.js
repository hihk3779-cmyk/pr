/* 공주님 옷입히기: 무대 위 3D 공주님에게 드레스, 머리, 왕관, 소품 고르기 */
{
const T = THREE, PI = Math.PI, $ = App.$;
const G = { title: '공주님 옷입히기' };
const sc = G.scene = App.makeScene('#ffd1e8', '#e9dcff');
const cam = G.camera = App.cam(40);

/* 무대 */
const floor = App.mesh(new T.CylinderGeometry(40, 40, 0.4, 48), 0xe6d0ff); floor.position.y = -0.2; sc.add(floor);
const stageM = App.mesh(new T.CylinderGeometry(2, 2.2, 0.4, 48), 0xffb8da); stageM.position.y = 0.2; sc.add(stageM);
const rimM = App.mesh(new T.TorusGeometry(2.02, 0.08, 10, 64), 0xffd23f); rimM.rotation.x = PI / 2; rimM.position.y = 0.4; sc.add(rimM);
const bulbs = [];
for (let i = 0; i < 16; i++) {
  const a = i / 16 * PI * 2;
  const b = App.mesh(new T.SphereGeometry(0.09, 10, 8), 0xffffff, { emissive: new T.Color(0xffe680) });
  b.position.set(Math.sin(a) * 2.12, 0.22, Math.cos(a) * 2.12); sc.add(b); bulbs.push(b);
}
const castle = App.makeCastle(false); castle.position.set(-6, 0, -13); castle.scale.setScalar(1.1); sc.add(castle);
const rb = App.makeRainbow(5.5); rb.position.set(5, 0, -14); sc.add(rb);
[[-9, -6, 0xffb3d6], [8, -7, 0xc9b6ff], [-4, -9, 0x9fe3c0], [11, -11, 0xffd27a]].forEach(([x, z, c]) => {
  const t = App.makeTree(c); t.position.set(x, 0, z); t.scale.setScalar(1.4); sc.add(t);
});
const sparkles = [];
for (let i = 0; i < 26; i++) {
  const s = App.makeStar(i % 3 ? 0xffd23f : 0xff8cc6); s.scale.setScalar(0.12 + Math.random() * 0.1); s.castShadow = false;
  const a = Math.random() * PI * 2, r = 2.6 + Math.random() * 2.5;
  s.position.set(Math.sin(a) * r, Math.random() * 6, Math.cos(a) * r - 1);
  s.userData.sp = 0.4 + Math.random() * 0.6;
  sc.add(s); sparkles.push(s);
}

const holder = new T.Group(); holder.position.y = 0.4; sc.add(holder);

/* 고를 것들 */
const DCOL = [['#ff8cc6', '분홍'], ['#8fd3ff', '하늘'], ['#b996ff', '보라'], ['#ffe27a', '노랑'], ['#8ee8c8', '민트'], ['#ff6b7a', '빨강'], ['#ffffff', '하양'], ['#ffb98a', '복숭아'], ['#7a8cff', '파랑'], ['#ffd1e8', '연분홍']];
const HCOL = [['#8a5a3c', '갈색'], ['#ffd86b', '금발'], ['#2e2230', '검정'], ['#ff9ccf', '분홍'], ['#8fd3ff', '하늘'], ['#b48cff', '보라'], ['#e0563f', '빨강'], ['#ecebf5', '은색']];
const SCOL = [['#ff8cc6', '분홍'], ['glass', '유리 구두'], ['#ff4f6a', '빨강'], ['#ffd23f', '금색'], ['#ffffff', '하양'], ['#9b7bff', '보라']];
const SKIN = [['#ffe0cc', '밝은 피부'], ['#f5c6a0', '살구 피부'], ['#d9a074', '갈색 피부'], ['#a86c48', '진한 피부']];
const CATS = [
  { k: 'dress', name: '드레스', opts: [['ball', '공주 드레스'], ['mini', '짧은 원피스'], ['mermaid', '인어 드레스']] },
  { k: 'dressColor', name: '드레스 색', colors: DCOL },
  { k: 'deco', name: '무늬', opts: [['none', '없음'], ['dots', '땡땡이'], ['stars', '별'], ['hearts', '하트'], ['lace', '레이스']] },
  { k: 'hair', name: '머리 모양', opts: [['long', '긴 머리'], ['twin', '양갈래'], ['bun', '똥머리'], ['bob', '단발']] },
  { k: 'hairColor', name: '머리 색', colors: HCOL },
  { k: 'crown', name: '머리 장식', opts: [['tiara', '티아라'], ['crown', '왕관'], ['flower', '꽃 화관'], ['ribbon', '리본'], ['none', '없음']] },
  { k: 'item', name: '손에 들기', opts: [['wand', '요술봉'], ['bouquet', '꽃다발'], ['balloon', '하트 풍선'], ['none', '없음']] },
  { k: 'shoes', name: '구두', colors: SCOL },
  { k: 'skin', name: '피부색', colors: SKIN }
];
const st = { dress: 'ball', dressColor: '#ff8cc6', deco: 'stars', hair: 'long', hairColor: '#8a5a3c', crown: 'tiara', item: 'wand', shoes: 'glass', skin: '#ffe0cc' };
let legacy = null; // 예전 버전이 이 기기에만 저장한 옷
try { legacy = JSON.parse(localStorage.getItem('pp-dress') || 'null'); } catch (e) {}

let pr = null, pop = 0, spin = 0, tab = 0;
const rebuild = (store = true) => {
  const ry = holder.rotation.y;
  if (pr) holder.remove(pr);
  pr = App.makePrincess(st);
  holder.add(pr); holder.rotation.y = ry; pop = 1;
  if (store) App.save.set('dress', Object.assign({}, st));
};
/* 저장된 옷: 목록에 있는 값만 받아요 */
G.restore = () => {
  const d = App.save.get('dress') || legacy;
  if (!d || typeof d !== 'object') return;
  CATS.forEach(c => { if ((c.colors || c.opts).some(o => o[0] === d[c.k])) st[c.k] = d[c.k]; });
};

const renderTabs = () => {
  $('dTabs').innerHTML = CATS.map((c, i) => `<button data-i="${i}" class="${i === tab ? 'on' : ''}">${c.name}</button>`).join('');
};
const renderOpts = () => {
  const c = CATS[tab], el = $('dOpts');
  if (c.colors) {
    el.className = 'sw';
    el.innerHTML = c.colors.map(([v, n]) => `<button class="dot ${st[c.k] === v ? 'on' : ''}" style="--c:${v === 'glass' ? 'linear-gradient(135deg,#e6f7ff,#9fdcff)' : v}" data-v="${v}" aria-label="${n}" title="${n}"></button>`).join('');
  } else {
    el.className = 'opts';
    el.innerHTML = c.opts.map(([v, n]) => `<button class="opt ${st[c.k] === v ? 'on' : ''}" data-v="${v}">${n}</button>`).join('');
  }
};
$('dTabs').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  tab = +b.dataset.i; App.sfx('click'); renderTabs(); renderOpts();
});
$('dOpts').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  st[CATS[tab].k] = b.dataset.v; App.sfx('pop'); rebuild(); renderOpts();
  App.confetti(sc, new T.Vector3(0, 3, 0.5), 12, 0.5);
});
const rnd = a => a[Math.floor(Math.random() * a.length)];
$('dRandom').addEventListener('click', () => {
  CATS.forEach(c => { if (c.k !== 'skin') st[c.k] = rnd(c.colors || c.opts)[0]; });
  rebuild(); renderOpts(); App.sfx('star'); App.toast('새 옷 완성!');
  App.confetti(sc, new T.Vector3(0, 3, 0.5), 30, 0.7);
});
$('dPhoto').addEventListener('click', () => {
  App.flash(); App.sfx('win'); spin = 1;
  App.confetti(sc, new T.Vector3(0, 4, 0.5), 90, 1.1);
  App.toast('찰칵! 정말 예뻐요!');
});

const orbit = App.orbit(holder);
G.update = (dt, t) => {
  if (spin > 0) { const d = Math.min(spin, dt * 1.2); holder.rotation.y += d * PI * 2; spin -= d; }
  pop = Math.max(0, pop - dt * 3);
  if (pr) {
    pr.scale.setScalar(1 + Math.sin(pop * PI) * 0.06);
    pr.rotation.z = Math.sin(t * 1.5) * 0.025;
    if (pr.userData.balloon) pr.userData.balloon.position.y = 1.45 + Math.sin(t * 2) * 0.06;
  }
  bulbs.forEach((b, i) => { b.material.emissive.setHSL(((i / 16) + t * 0.15) % 1, 1, (Math.sin(t * 4 + i) + 1) * 0.2 + 0.15); });
  sparkles.forEach(s => { s.position.y += s.userData.sp * dt; s.rotation.y += dt * 2; if (s.position.y > 6.5) s.position.y = 0; });
};
G.onResize = asp => {
  const d = Math.max(8.2, 6.4 / asp);
  cam.position.set(0, 2.9, d);
  cam.lookAt(0, 2.1, 0);
};
G.enter = () => { if (!pr) rebuild(false); renderTabs(); renderOpts(); orbit.on(); };
G.exit = () => { orbit.off(); };
App.games.dress = G;
}
