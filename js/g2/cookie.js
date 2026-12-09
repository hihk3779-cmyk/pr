/* 쿠키 꾸미기: 쿠키 모양과 아이싱 색을 고르고, 토핑을 콕콕 올려요. 꾸민 쿠키는 저장돼요. */
{
const G = App.make2d('cookie', '쿠키 꾸미기', 'g-cookie');
const C = App.canvas2d(G.root), x = C.x, S = App.save;
const P = App.addPanel('cookie');
P.innerHTML = `
<p class="sublbl">쿠키 모양</p><div class="opts ck-shapes"></div>
<p class="sublbl">아이싱 색</p><div class="sw ck-icing"></div>
<p class="sublbl">토핑을 고르고 쿠키를 콕!</p><div class="stamps ck-tops"></div>
<div class="row"><button class="small ck-undo">되돌리기</button><button class="small ck-new">새 쿠키</button><button class="big ck-done">완성!</button></div>
<p class="sync ck-box"></p>`;
const q = s => P.querySelector(s);
const SHAPES = [['circle', '동그라미'], ['heart', '하트'], ['star', '별'], ['bear', '곰돌이']];
const ICING = [['none', '#efc27a', '없음'], ['pink', '#ffb3d6'], ['white', '#fffaf3'], ['choco', '#8a5a3c'], ['mint', '#a8ecd4'], ['lemon', '#fff09a'], ['lav', '#d6c4ff'], ['sky', '#bfe6ff']];
const TOPS = ['🍓', '🍒', '⭐', '💖', '🌸', '🍬', '🍫', '🌈', 'spr', 'chip'];
const SPR = ['#ff6fae', '#ffc93c', '#6fc3ff', '#7ee0a1', '#b38bff', '#fff'];
const MAXI = 300;
let st = { shape: 'circle', icing: 'pink', items: [], made: 0 }, top = '🍓', gid = 0, dirty = true, R = 100, cx = 0, cy = 0;

/* 쿠키 모양 (100 크기 기준) */
const paths = {};
{
  let p = new Path2D(); p.arc(0, 0, 100, 0, Math.PI * 2); paths.circle = p;
  p = new Path2D(); p.moveTo(0, 92); p.bezierCurveTo(-60, 45, -108, 5, -100, -40); p.bezierCurveTo(-94, -96, -24, -104, 0, -56);
  p.bezierCurveTo(24, -104, 94, -96, 100, -40); p.bezierCurveTo(108, 5, 60, 45, 0, 92); p.closePath(); paths.heart = p;
  p = new Path2D();
  for (let i = 0; i < 10; i++) { const r = i % 2 ? 52 : 106, a = i / 10 * Math.PI * 2 - Math.PI / 2; i ? p.lineTo(Math.cos(a) * r, Math.sin(a) * r + 8) : p.moveTo(Math.cos(a) * r, Math.sin(a) * r + 8); }
  p.closePath(); paths.star = p;
  p = new Path2D(); p.arc(0, 12, 86, 0, Math.PI * 2); p.moveTo(-32, -62); p.arc(-62, -62, 30, 0, Math.PI * 2); p.moveTo(92, -62); p.arc(62, -62, 30, 0, Math.PI * 2); paths.bear = p;
}
const hitCtx = document.createElement('canvas').getContext('2d');
const inside = (u, v) => hitCtx.isPointInPath(paths[st.shape], u * 100, v * 100);
const icingColor = () => (ICING.find(i => i[0] === st.icing) || ICING[0])[1];

const draw = () => {
  const w = C.w, h = C.h;
  x.fillStyle = '#fff3f8'; x.fillRect(0, 0, w, h);
  x.fillStyle = 'rgba(255,143,190,.16)';
  for (let i = 0; i < w; i += 48) x.fillRect(i, 0, 24, h);
  for (let j = 0; j < h; j += 48) x.fillRect(0, j, w, 24);
  /* 접시 */
  x.fillStyle = 'rgba(120,60,90,.12)'; x.beginPath(); x.ellipse(cx, cy + R * 0.12, R * 1.42, R * 1.3, 0, 0, 7); x.fill();
  x.fillStyle = '#fff'; x.beginPath(); x.arc(cx, cy, R * 1.38, 0, 7); x.fill();
  x.strokeStyle = '#ffd1e6'; x.lineWidth = 5; x.beginPath(); x.arc(cx, cy, R * 1.2, 0, 7); x.stroke();
  /* 쿠키 */
  x.save(); x.translate(cx, cy); x.scale(R / 100, R / 100);
  const path = paths[st.shape];
  x.lineJoin = 'round';
  x.fillStyle = '#e8b062'; x.save(); x.translate(0, 6); x.fill(path); x.restore();
  /* 테두리를 먼저 굵게 그리고 위에 칠하면, 겹친 곳(곰돌이 귀) 안쪽 선이 안 보여요 */
  x.strokeStyle = '#d99a4c'; x.lineWidth = 14; x.stroke(path);
  x.fillStyle = '#f3c983'; x.fill(path);
  if (st.icing !== 'none') {
    x.save(); x.scale(0.84, 0.84);
    x.strokeStyle = 'rgba(255,255,255,.6)'; x.lineWidth = 10; x.stroke(path);
    x.fillStyle = icingColor(); x.fill(path); x.restore();
  }
  x.restore();
  /* 토핑 */
  st.items.forEach(it => {
    const px = cx + it.u * R, py = cy + it.v * R;
    x.save(); x.translate(px, py); x.rotate(it.r);
    if (it.k === 'spr') { x.strokeStyle = it.c; x.lineCap = 'round'; x.lineWidth = R * 0.035; x.beginPath(); x.moveTo(-R * 0.04, 0); x.lineTo(R * 0.04, 0); x.stroke(); }
    else if (it.k === 'chip') { x.fillStyle = '#5a3420'; x.beginPath(); x.arc(0, 0, R * 0.05, 0, 7); x.fill(); x.fillStyle = 'rgba(255,255,255,.25)'; x.beginPath(); x.arc(-R * 0.015, -R * 0.015, R * 0.018, 0, 7); x.fill(); }
    else App.emoji(x, it.k, 0, 0, R * 0.24 * (it.s || 1));
    x.restore();
  });
  dirty = false;
};
const save = () => S.set('cookie', { shape: st.shape, icing: st.icing, made: st.made, items: st.items.slice(-MAXI) });
const add = (u, v) => {
  const g = ++gid;
  if (top === 'spr' || top === 'chip') {
    const n = top === 'spr' ? 10 : 5;
    for (let i = 0; i < n; i++) {
      const a = Math.random() * 6.28, d = Math.random() * 0.17, uu = u + Math.cos(a) * d, vv = v + Math.sin(a) * d;
      if (inside(uu, vv)) st.items.push({ k: top, u: uu, v: vv, r: Math.random() * 6.28, c: SPR[App.ri(SPR.length)], g });
    }
  } else st.items.push({ k: top, u, v, r: (Math.random() - 0.5) * 0.6, s: App.rand(0.9, 1.15), g });
  if (st.items.length > MAXI) st.items = st.items.slice(-MAXI);
  App.sfx('pop'); dirty = true; save();
};
C.cv.addEventListener('pointerdown', e => {
  if (App.overlayOpen()) return;
  const p = C.pos(e), u = (p.x - cx) / R, v = (p.y - cy) / R;
  if (!inside(u, v)) { App.toast('쿠키 위를 콕 눌러요!'); return; }
  add(u, v);
});

/* 패널 */
const paint = () => {
  const sh = q('.ck-shapes'); sh.innerHTML = '';
  SHAPES.forEach(([k, label]) => {
    const b = document.createElement('button'); b.className = 'opt' + (st.shape === k ? ' on' : ''); b.textContent = label;
    b.addEventListener('click', () => {
      if (st.shape === k) return;
      App.sfx('click'); st.shape = k;
      st.items = st.items.filter(it => inside(it.u, it.v));
      dirty = true; save(); paint();
    });
    sh.appendChild(b);
  });
  const ic = q('.ck-icing'); ic.innerHTML = '';
  ICING.forEach(([k, c, label]) => {
    const b = document.createElement('button'); b.className = 'dot' + (st.icing === k ? ' on' : '');
    b.style.setProperty('--c', c); b.setAttribute('aria-label', label || k);
    if (k === 'none') b.textContent = '✕';
    b.addEventListener('click', () => { App.sfx('click'); st.icing = k; dirty = true; save(); paint(); });
    ic.appendChild(b);
  });
  const tp = q('.ck-tops'); tp.innerHTML = '';
  TOPS.forEach(k => {
    const b = document.createElement('button'); b.className = 'stamp' + (top === k ? ' on' : '');
    b.textContent = k === 'spr' ? '🎊' : k === 'chip' ? '🟤' : k;
    b.setAttribute('aria-label', k === 'spr' ? '스프링클' : k === 'chip' ? '초코칩' : k);
    b.title = k === 'spr' ? '스프링클' : k === 'chip' ? '초코칩' : '';
    b.addEventListener('click', () => { App.sfx('click'); top = k; paint(); });
    tp.appendChild(b);
  });
  q('.ck-box').textContent = st.made ? `쿠키 상자에 쿠키가 ${st.made}개 있어요 🍪` : '';
};
q('.ck-undo').addEventListener('click', () => {
  App.sfx('click');
  if (!st.items.length) return;
  const g = st.items[st.items.length - 1].g;
  st.items = g == null ? st.items.slice(0, -1) : st.items.filter(it => it.g !== g);
  dirty = true; save();
});
const fresh = () => { st.items = []; dirty = true; save(); App.sfx('pop'); };
q('.ck-new').addEventListener('click', () => {
  App.sfx('click');
  if (!st.items.length) return fresh();
  App.overlay('새 쿠키를 만들까요?', '지금 꾸민 토핑이 모두 사라져요.', '새로 만들기', fresh, '그대로 두기', null);
});
q('.ck-done').addEventListener('click', () => {
  st.made++; save(); paint();
  App.sfx('win'); App.party(cx, cy, 80);
  App.overlay('맛있는 쿠키 완성!', `쿠키 상자에 넣었어요. 지금까지 쿠키 ${st.made}개를 만들었어요!`, '계속 꾸미기', null, '새 쿠키', fresh);
});

G.update = () => { if (dirty) draw(); };
G.onResize = () => {
  C.fit();
  R = Math.min(C.w, C.h) * 0.32; cx = C.w / 2; cy = C.h / 2;
  dirty = true;
};
G.restore = () => {
  const d = S.get('cookie');
  if (!d || typeof d !== 'object') return;
  if (SHAPES.some(s => s[0] === d.shape)) st.shape = d.shape;
  if (ICING.some(i => i[0] === d.icing)) st.icing = d.icing;
  st.made = App.validLv(d.made, 1e6);
  const ok = n => typeof n === 'number' && isFinite(n) && Math.abs(n) < 2;
  st.items = Array.isArray(d.items) ? d.items.filter(it => it && TOPS.includes(it.k) && ok(it.u) && ok(it.v)).slice(-MAXI).map(it => ({ k: it.k, u: it.u, v: it.v, r: +it.r || 0, s: +it.s || 1, c: SPR.includes(it.c) ? it.c : SPR[0], g: it.g })) : [];
  gid = st.items.reduce((a, it) => Math.max(a, +it.g || 0), 0);
};
G.enter = () => {
  paint(); dirty = true;
  App.tip('토핑을 고르고 쿠키 위를 콕콕 눌러요');
};
}
