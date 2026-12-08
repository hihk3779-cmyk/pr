/* 송송이 키우기: 밥 주기, 놀아주기, 목욕, 약, 재우기, 쓰다듬기, 꾸미기.
   기분·배부름 같은 숫자는 시간이 지나면 조금씩 줄고, 저장돼서 다음에도 이어져요. */
{
const T = THREE, PI = Math.PI, $ = App.$;
const G = { title: '송송이 키우기' };
const sc = G.scene = App.makeScene('#ffe9f3', '#fff6e0');
const cam = G.camera = App.cam(42);
const M = App.mesh;
const S = (r, a = 20, b = 14) => new T.SphereGeometry(r, a, b);
const C = (a, b, h, s = 16, open = false) => new T.CylinderGeometry(a, b, h, s, 1, open);
const K = (r, h, s = 14) => new T.ConeGeometry(r, h, s);
const at = (m, x, y, z) => { m.position.set(x, y, z); return m; };
const put = (p, m) => { p.add(m); return m; };
const clamp = v => Math.max(0, Math.min(100, v));
const lights = sc.children.filter(o => o.isLight);
const baseI = lights.map(l => l.intensity);

/* ---------- 방 ---------- */
sc.add(at(M(new T.BoxGeometry(16, 0.2, 11), 0xf3d2a8), 0, -0.1, 0));
sc.add(at(M(C(2.6, 2.6, 0.03, 48), 0xffc2dc), 0, 0.02, 0.4));
sc.add(at(M(new T.BoxGeometry(16, 7, 0.2), 0xffe3ef), 0, 3.4, -5));
sc.add(at(M(new T.BoxGeometry(0.2, 7, 11), 0xfff0d9), -8, 3.4, 0));
sc.add(at(M(new T.BoxGeometry(2.8, 2.2, 0.12), 0xffffff), 2.5, 3.7, -4.86));
sc.add(at(M(new T.BoxGeometry(2.4, 1.8, 0.06), 0xbfe6ff), 2.5, 3.7, -4.79));
sc.add(at(M(new T.BoxGeometry(0.08, 1.8, 0.08), 0xffffff), 2.5, 3.7, -4.74));
sc.add(at(M(new T.BoxGeometry(2.4, 0.08, 0.08), 0xffffff), 2.5, 3.7, -4.74));
const wc = App.makeCloud(); wc.scale.setScalar(0.3); wc.position.set(2.1, 4.1, -4.7); sc.add(wc);
sc.add(at(M(new T.BoxGeometry(1.4, 1.4, 0.1), 0xc9a6ff), -3, 3.9, -4.86));
const ph = App.makeHeart(0xff6fae); ph.scale.setScalar(0.7); ph.position.set(-3, 3.9, -4.7); sc.add(ph);
const bed = new T.Group(); bed.position.set(-3.2, 0, -1.2); sc.add(bed);
const bedRing = M(new T.TorusGeometry(0.95, 0.32, 12, 32), 0xb79cff); bedRing.rotation.x = PI / 2; bedRing.position.y = 0.32; bed.add(bedRing);
bed.add(at(M(C(0.95, 0.95, 0.2, 32), 0xe2d6ff), 0, 0.12, 0));
const tower = new T.Group(); tower.position.set(4.4, 0, -2.2); sc.add(tower);
tower.add(at(M(new T.BoxGeometry(1.6, 0.2, 1.6), 0xc9a6ff), 0, 0.1, 0));
tower.add(at(M(C(0.18, 0.18, 2.8, 12), 0xe8c9a0), 0, 1.5, 0));
[1.5, 2.8].forEach(y => tower.add(at(M(C(0.8, 0.8, 0.16, 28), 0xffb3d6), 0, y, 0)));
tower.add(at(M(S(0.14), 0xffd23f), 0.6, 1.1, 0));

/* ---------- 송송이 ---------- */
const FUR = { cheese: [0xffb45e, '치즈'], white: [0xfffaf5, '하양'], gray: [0xb8b8c8, '회색'], black: [0x4a4050, '까망'] };
const ACC = [['ribbon', '리본', 1], ['bell', '방울 목걸이', 2], ['crown', '왕관', 3], ['flower', '꽃 머리띠', 4], ['none', '없음', 1]];
const RIB = [['#ff6fae', '분홍'], ['#ff4f6a', '빨강'], ['#7cc8ff', '하늘'], ['#b38bff', '보라'], ['#ffd23f', '노랑'], ['#3cc47c', '초록']];
const DEF = () => ({ hunger: 80, clean: 80, happy: 80, energy: 80, health: 100, sick: false, love: 0, fur: 'cheese', acc: 'ribbon', ribbon: '#ff6fae', sleeping: false, t: Date.now() });
let st = DEF();

const cat = new T.Group(); sc.add(cat);
const parts = {};
const furMats = [];
const furMesh = (geo) => { const m = M(geo, FUR[st.fur][0]); furMats.push(m.material); return m; };
const buildCat = () => {
  while (cat.children.length) cat.remove(cat.children[0]);
  furMats.length = 0;
  const W = 0xffffff;
  const body = new T.Group(); cat.add(body); parts.body = body;
  put(body, at(furMesh(S(0.7, 24, 18)), 0, 0.62, 0)).scale.set(0.85, 0.75, 1.1);
  put(body, at(M(S(0.42, 18, 14), W), 0, 0.62, 0.52)).scale.set(1, 1.05, 0.7);
  parts.legs = [[-0.3, 0.45], [0.3, 0.45], [-0.3, -0.45], [0.3, -0.45]].map(([x, z]) => {
    const p = new T.Group(); p.position.set(x, 0.45, z); cat.add(p);
    p.add(at(furMesh(C(0.13, 0.12, 0.4, 12)), 0, -0.2, 0));
    put(p, at(M(S(0.14, 12, 10), W), 0, -0.4, 0.02)).scale.set(1, 0.6, 1.2);
    return p;
  });
  const head = new T.Group(); head.position.set(0, 1.25, 0.55); cat.add(head); parts.head = head;
  put(head, furMesh(S(0.56, 26, 20))).scale.set(1.1, 0.95, 1);
  [-1, 1].forEach(s => head.add(at(M(S(0.16, 14, 10), W), s * 0.1, -0.12, 0.44)));
  head.add(at(M(S(0.12, 12, 10), W), 0, -0.2, 0.42));
  put(head, at(M(S(0.06, 10, 8), 0xff7aa8), 0, -0.03, 0.55)).scale.set(1.3, 0.8, 0.8);
  parts.eyesOpen = new T.Group(); parts.eyesShut = new T.Group(); head.add(parts.eyesOpen, parts.eyesShut);
  parts.cheeks = [];
  [-1, 1].forEach(s => {
    put(parts.eyesOpen, at(M(S(0.1, 14, 10), 0x2b1838), s * 0.21, 0.08, 0.49)).scale.set(1, 1.25, 0.6);
    parts.eyesOpen.add(at(M(S(0.035, 8, 6), W), s * 0.21 + 0.03, 0.13, 0.55));
    parts.eyesShut.add(at(M(new T.TorusGeometry(0.08, 0.02, 6, 12, PI), 0x2b1838), s * 0.21, 0.06, 0.52));
    const ck = at(M(S(0.07, 10, 8), 0xffa3c9), s * 0.34, -0.08, 0.42); ck.scale.set(1, 0.6, 0.4); head.add(ck); parts.cheeks.push(ck);
    const ear = new T.Group(); ear.position.set(s * 0.3, 0.42, 0); ear.rotation.z = -s * 0.35; head.add(ear);
    ear.add(furMesh(K(0.2, 0.38)));
    ear.add(at(M(K(0.12, 0.25), 0xffb3d1), 0, -0.02, 0.08));
    for (let i = 0; i < 3; i++) {
      const w = at(M(C(0.008, 0.008, 0.5, 4), 0x8a6a7a), s * 0.42, -0.08 - i * 0.05, 0.42);
      w.rotation.z = PI / 2 + s * (i - 1) * 0.15; w.castShadow = false; head.add(w);
    }
    put(head, at(M(new T.TorusGeometry(0.045, 0.012, 6, 10, PI), 0x8a4a5a), s * 0.045, -0.15, 0.54)).rotation.z = PI;
  });
  parts.eyesShut.visible = false;
  parts.tail = [];
  for (let i = 0; i < 7; i++) { const m = furMesh(S(0.11 - i * 0.005, 12, 10)); cat.add(m); parts.tail.push(m); }
  /* 아플 때 */
  parts.sick = new T.Group(); head.add(parts.sick);
  put(parts.sick, at(M(S(0.07, 10, 8), 0x9fdcff), 0.5, 0.35, 0.2)).scale.set(1, 1.4, 1);
  const th = new T.Group(); th.position.set(0.16, -0.2, 0.58); th.rotation.z = -1.1; parts.sick.add(th);
  th.add(at(M(C(0.025, 0.025, 0.35, 8), W), 0, 0.17, 0)); th.add(M(S(0.04, 8, 6), 0xff4f6a));
  /* 장식 */
  const acc = new T.Group(); cat.add(acc); parts.acc = acc;
  const rc = st.ribbon;
  if (st.acc === 'ribbon') {
    const b = new T.Group(); b.position.set(0.3, 0.45, 0.2); head.add(b);
    [-1, 1].forEach(s => { const c = M(K(0.12, 0.26, 10), rc); c.position.x = s * 0.12; c.rotation.z = s * PI / 2; b.add(c); });
    b.add(M(S(0.06, 8, 6), rc));
  } else if (st.acc === 'bell') {
    const col = M(new T.TorusGeometry(0.36, 0.05, 8, 28), rc); col.position.set(0, 0.98, 0.42); col.rotation.x = PI / 2 - 0.5; acc.add(col);
    acc.add(at(M(S(0.08, 10, 8), 0xffd23f, { emissive: new T.Color(0x553f00) }), 0, 0.82, 0.74));
  } else if (st.acc === 'crown') {
    const c = App.makeCrown(); c.scale.setScalar(0.55); c.position.set(0, 0.55, 0); head.add(c);
  } else if (st.acc === 'flower') {
    for (let i = 0; i < 9; i++) {
      const a = -PI / 2 + (i / 8) * PI;
      head.add(at(M(S(0.07, 8, 6), [0xff8cc6, 0xffe066, 0xffffff][i % 3]), Math.sin(a) * 0.5, 0.35 + Math.cos(a) * 0.05, Math.cos(a) * 0.15 - 0.05));
    }
  }
};

/* 소품: 밥그릇, 털실 공, 욕조, 약 */
const bowl = new T.Group(); bowl.position.set(1.6, 0, 1.7); bowl.visible = false; sc.add(bowl);
bowl.add(at(M(C(0.45, 0.32, 0.25, 24), 0x7cc8ff), 0, 0.13, 0));
let bowlFood = null;
const FOODS = {
  kibble: { name: '사료', hunger: 35, happy: 3, make: () => { const g = new T.Group(); for (let i = 0; i < 14; i++) g.add(at(M(S(0.07, 6, 5), 0xa8714a), (Math.random() - 0.5) * 0.5, 0.28 + Math.random() * 0.06, (Math.random() - 0.5) * 0.5)); return g; } },
  fish: { name: '생선', hunger: 45, happy: 8, make: () => { const g = new T.Group(); const b = M(S(0.2, 14, 10), 0x9fc7e6); b.scale.set(1.6, 0.7, 0.6); g.add(b); const t = M(K(0.14, 0.22, 6), 0x9fc7e6); t.position.x = -0.38; t.rotation.z = PI / 2; g.add(t); g.position.y = 0.36; return g; } },
  milk: { name: '우유', hunger: 20, happy: 5, health: 5, make: () => at(M(C(0.38, 0.38, 0.04, 24), 0xffffff), 0, 0.24, 0) },
  churu: { name: '츄르 간식', hunger: 10, happy: 15, make: () => { const g = new T.Group(); const s = M(new T.BoxGeometry(0.7, 0.08, 0.16), 0xff8cc6); s.rotation.y = 0.5; g.add(s); g.position.y = 0.32; return g; } }
};
const ball = new T.Group(); ball.visible = false; sc.add(ball);
ball.add(M(S(0.22, 16, 12), 0xff6fae));
[0, 1, 2].forEach(i => { const r = M(new T.TorusGeometry(0.22, 0.02, 6, 24), 0xffc2e0); r.rotation.set(i, i * 0.7, 0); ball.add(r); });
const tub = new T.Group(); tub.position.set(0, 0, 1.0); tub.visible = false; sc.add(tub);
tub.add(at(M(C(1.05, 0.9, 0.8, 32, true), 0xffffff, { side: T.DoubleSide }), 0, 0.4, 0));
tub.add(at(M(C(0.9, 0.9, 0.05, 32), 0xffffff), 0, 0.03, 0));
const rim = M(new T.TorusGeometry(1.05, 0.07, 8, 40), 0xff9ccf); rim.rotation.x = PI / 2; rim.position.y = 0.8; tub.add(rim);
tub.add(at(M(C(1.0, 1.0, 0.05, 32), 0x9fdcff, { transparent: true, opacity: 0.8 }), 0, 0.6, 0));
const bubbles = new T.Group(); sc.add(bubbles);
const bubbleGeo = S(0.13, 10, 8), bubbleMat = new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.85 });
const pill = new T.Group(); pill.visible = false; sc.add(pill);
pill.add(at(M(S(0.08, 10, 8), 0xff6fae), -0.08, 0, 0)); pill.add(at(M(S(0.08, 10, 8), 0xffffff), 0.08, 0, 0));
put(pill, at(M(C(0.08, 0.08, 0.16, 10), 0xffc2e0), 0, 0, 0)).rotation.z = PI / 2;

/* ---------- 상태와 행동 ---------- */
const HOME = new T.Vector3(0, 0, 0.2);
let mode = 'idle', busy = false, walkTo = null, onArrive = null, walkSpeed = 1.6;
let timer = 0, timerCb = null, happyT = 0, blinkT = 3, wanderT = 6, hop = 0, shake = 0, petAcc = 0, bathP = 0, saveT = 0, sayT = 0, zzzT = 0, warnedSick = false;
const level = () => Math.min(10, 1 + Math.floor(st.love / 12));
const addLove = n => {
  const before = level(); st.love += n;
  if (level() > before) { App.sfx('win'); App.toast(`송송이랑 더 친해졌어요! Lv.${level()}`); App.confetti(sc, new T.Vector3(cat.position.x, 2, cat.position.z), 60, 1); renderSub(); }
};
const store = () => { st.t = Date.now(); App.save.set('cat', Object.assign({}, st)); };
const after = (sec, cb) => { timer = sec; timerCb = cb; };
const goTo = (x, z, cb, speed = 1.6) => { walkTo = new T.Vector3(x, 0, z); onArrive = cb || null; walkSpeed = speed; mode = 'walk'; };
const say = (msg, sec = 2.5) => { $('catSay').textContent = msg; $('catSay').hidden = false; sayT = sec; };
const meow = () => { App.glide(480, 820, 0.14, 'triangle', 0.1); App.glide(820, 430, 0.3, 'triangle', 0.1, 0.13); };
const purr = () => App.tone(70, 0.35, 'sawtooth', 0, 0.035);
const finish = () => { busy = false; mode = 'idle'; renderActs(); store(); };
const head = (x, z) => { cat.rotation.y = Math.atan2(x - cat.position.x, z - cat.position.z); };

const refuse = () => {
  if (st.sleeping) { say('쿨쿨… 자는 중이에요. 깨워 줄까요?'); return true; }
  if (busy) { say('송송이가 지금 바빠요!'); return true; }
  return false;
};
const ACTIONS = {
  food: () => { if (!refuse()) { sub = sub === 'food' ? '' : 'food'; renderSub(); } },
  play: () => {
    if (refuse()) return;
    if (st.energy < 15) { say('너무 졸려요… 재워 주세요'); return; }
    busy = true; renderActs(); mode = 'play';
    let n = 0;
    ball.visible = true; ball.position.set(2.4, 0.22, 1.6);
    const next = () => {
      if (n++ >= 4) {
        ball.visible = false;
        st.happy = clamp(st.happy + 25); st.energy = clamp(st.energy - 12); st.hunger = clamp(st.hunger - 5);
        addLove(2); happyT = 2; say('재밌었다냥! 또 놀아요!'); App.sfx('star');
        goTo(HOME.x, HOME.z, finish); return;
      }
      const tx = (Math.random() - 0.5) * 5, tz = Math.random() * 2.2 - 0.6;
      ball.userData.to = new T.Vector3(tx, 0.22, tz); ball.userData.from = ball.position.clone(); ball.userData.k = 0;
      after(0.5, () => goTo(tx, tz - 0.5, () => { hop = 1; meow(); App.floatText(sc, new T.Vector3(tx, 2, tz), '♪', '#ff6fae'); after(0.4, next); }, 3.2));
    };
    next();
  },
  bath: () => {
    if (refuse()) return;
    busy = true; renderActs();
    tub.visible = true;
    goTo(tub.position.x, tub.position.z - 1.3, () => {
      cat.position.set(tub.position.x, 0.25, tub.position.z); cat.rotation.y = 0; hop = 1;
      mode = 'bath'; bathP = 0;
      say('송송이를 손가락으로 쓱쓱 문질러요!', 4);
      App.tip('송송이 위를 쓱쓱 문지르면 거품이 나요');
    });
  },
  med: () => {
    if (refuse()) return;
    if (!st.sick) { say('송송이는 안 아파요! 건강해요'); return; }
    busy = true; renderActs(); mode = 'med';
    pill.visible = true; pill.userData.k = 0;
    pill.userData.from = new T.Vector3(cat.position.x + 2, 2.5, cat.position.z + 2);
  },
  sleep: () => {
    if (st.sleeping) { wake(); return; }
    if (busy) { say('송송이가 지금 바빠요!'); return; }
    busy = true; renderActs();
    goTo(bed.position.x, bed.position.z, () => {
      cat.position.set(bed.position.x, 0.15, bed.position.z); cat.rotation.y = 0.6;
      st.sleeping = true; busy = false; mode = 'sleep'; renderActs(); store();
      say('잘 자, 송송아…');
    });
  },
  decor: () => { sub = sub === 'decor' ? '' : 'decor'; renderSub(); }
};
const wake = () => {
  st.sleeping = false; mode = 'idle'; store(); renderActs();
  cat.position.y = 0; meow(); hop = 1;
  say(st.energy > 80 ? '잘 잤다냥! 기운이 넘쳐요' : '아직 조금 졸려요…');
  goTo(HOME.x, HOME.z);
};
const feed = key => {
  const f = FOODS[key];
  if (refuse()) return;
  if (st.hunger > 92) { say('배불러요, 냥!'); return; }
  busy = true; sub = ''; renderSub(); renderActs();
  if (bowlFood) bowl.remove(bowlFood);
  bowlFood = f.make(); bowl.add(bowlFood); bowl.visible = true; App.sfx('pop');
  goTo(bowl.position.x, bowl.position.z - 0.95, () => {
    head(bowl.position.x, bowl.position.z); mode = 'eat';
    after(2.6, () => {
      bowl.visible = false;
      const hungry = st.hunger < 70;
      st.hunger = clamp(st.hunger + f.hunger); st.happy = clamp(st.happy + f.happy); if (f.health) st.health = clamp(st.health + f.health);
      if (hungry) addLove(1);
      happyT = 1.5; meow(); say(`${f.name} 맛있다냥!`);
      goTo(HOME.x, HOME.z, finish);
    });
  });
};

/* ---------- 패널 ---------- */
const STATS = [['hunger', '배부름', '#ff9a4d'], ['clean', '깨끗함', '#5cc8ff'], ['happy', '기분', '#ff6fae'], ['energy', '기운', '#ffc93c'], ['health', '건강', '#3cc47c']];
$('catStats').innerHTML = STATS.map(([k, n, c]) => `<div class="stat"><span>${n}</span><div class="bar"><i id="cs-${k}" style="background:${c}"></i></div><b id="cn-${k}">0</b></div>`).join('');
const renderStats = () => {
  STATS.forEach(([k]) => { $('cs-' + k).style.width = st[k] + '%'; $('cn-' + k).textContent = Math.round(st[k]); });
  $('catLv').textContent = `친해진 정도 Lv.${level()}`;
  $('catLove').style.width = level() >= 10 ? '100%' : ((st.love % 12) / 12 * 100) + '%';
};
const renderActs = () => {
  $('catActs').querySelectorAll('button').forEach(b => {
    const a = b.dataset.a;
    b.classList.toggle('dim', (busy && a !== 'decor') || (st.sleeping && a !== 'sleep' && a !== 'decor'));
    if (a === 'sleep') b.textContent = st.sleeping ? '깨우기' : '재우기';
    if (a === 'med') b.classList.toggle('alert', !!st.sick);
  });
};
let sub = '';
const renderSub = () => {
  const el = $('catSub');
  if (sub === 'food') {
    el.innerHTML = `<p class="sublbl">무엇을 줄까요?</p><div class="opts">${Object.entries(FOODS).map(([k, f]) => `<button class="opt" data-food="${k}">${f.name}</button>`).join('')}</div>`;
  } else if (sub === 'decor') {
    const lv = level();
    el.innerHTML = `<p class="sublbl">장식 (친해지면 더 생겨요)</p><div class="opts">${ACC.map(([k, n, need]) => lv >= need
      ? `<button class="opt ${st.acc === k ? 'on' : ''}" data-acc="${k}">${n}</button>`
      : `<button class="opt locked" data-need="${need}">Lv.${need}에 열려요</button>`).join('')}</div>
      <p class="sublbl">장식 색</p><div class="sw">${RIB.map(([v, n]) => `<button class="dot ${st.ribbon === v ? 'on' : ''}" style="--c:${v}" data-rib="${v}" aria-label="${n}"></button>`).join('')}</div>
      <p class="sublbl">털 색</p><div class="opts">${Object.entries(FUR).map(([k, [, n]]) => `<button class="opt ${st.fur === k ? 'on' : ''}" data-fur="${k}">${n}</button>`).join('')}</div>`;
  } else el.innerHTML = '';
};
$('catActs').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; App.sfx('click'); ACTIONS[b.dataset.a](); });
$('catSub').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  const d = b.dataset;
  if (d.food) { feed(d.food); return; }
  if (d.need) { App.toast(`송송이랑 Lv.${d.need}까지 친해지면 열려요!`); return; }
  if (d.acc) st.acc = d.acc; else if (d.rib) st.ribbon = d.rib; else if (d.fur) st.fur = d.fur; else return;
  App.sfx('pop'); buildCat(); renderSub(); store(); hop = 1;
  App.confetti(sc, new T.Vector3(cat.position.x, 1.8, cat.position.z), 14, 0.5);
});

/* ---------- 만지기: 콕(야옹), 쓱쓱(쓰다듬기 / 목욕 거품) ---------- */
const catMeshes = () => { const a = []; cat.traverse(o => { if (o.isMesh) a.push(o); }); return a; };
let down = null, last = null;
const pd = e => { down = { x: e.clientX, y: e.clientY, moved: 0 }; last = { x: e.clientX, y: e.clientY }; };
const pm = e => {
  if (!down) return;
  const d = Math.hypot(e.clientX - last.x, e.clientY - last.y); last = { x: e.clientX, y: e.clientY }; down.moved += d;
  if (down.moved < 10) return;
  const hit = App.pick(e, cam, catMeshes())[0];
  if (mode === 'bath') {
    bathP = Math.min(100, bathP + d * 0.12);
    if (Math.random() < d * 0.04) {
      const b = new T.Mesh(bubbleGeo, bubbleMat); const p = hit ? hit.point : cat.position.clone().add(new T.Vector3(0, 1, 0));
      b.position.set(p.x + (Math.random() - 0.5) * 0.4, p.y + Math.random() * 0.3, p.z + (Math.random() - 0.5) * 0.4);
      b.scale.setScalar(0.5 + Math.random()); bubbles.add(b);
      if (Math.random() < 0.3) App.tone(900 + Math.random() * 600, 0.05, 'sine', 0, 0.04);
    }
    say(`거품 거품… ${Math.round(bathP)}%`, 1);
    if (bathP >= 100) bathDone();
    return;
  }
  if (hit && !busy && !st.sleeping) {
    petAcc += d;
    if (petAcc > 70) {
      petAcc = 0; purr(); happyT = 1;
      st.happy = clamp(st.happy + 2);
      App.floatText(sc, hit.point.clone().add(new T.Vector3(0, 0.6, 0)), '♥', '#ff4f8f');
      if (Math.random() < 0.15) addLove(1);
      if (Math.random() < 0.2) say(['골골골…', '기분 좋다냥', '더 쓰다듬어 줘요'][Math.floor(Math.random() * 3)]);
    }
  }
};
const pu = e => {
  if (down && down.moved < 10) {
    const hit = App.pick(e, cam, catMeshes())[0];
    if (hit) {
      if (st.sleeping) { say('쿨쿨… 깨우려면 깨우기 버튼을 눌러요'); }
      else if (mode !== 'bath') {
        meow(); hop = 1;
        say(st.sick ? '에취! 몸이 안 좋아요…' : ['냐옹!', '안녕! 나는 송송이야', '놀아줘요!', '오늘도 예쁘다냥', '사랑해요 ♥'][Math.floor(Math.random() * 5)]);
      }
    }
  }
  down = null;
};
const bathDone = () => {
  mode = 'shake'; shake = 1.2; App.sfx('win');
  bubbles.clear();
  App.confetti(sc, new T.Vector3(cat.position.x, 1.4, cat.position.z), 40, 0.8);
  st.clean = 100; st.happy = clamp(st.happy + 5); addLove(2); happyT = 2;
  say('반짝반짝 깨끗해졌다냥!'); App.tip('송송이를 콕 누르거나 쓱쓱 쓰다듬어 보세요');
  after(1.3, () => { tub.visible = false; cat.position.y = 0; hop = 1; goTo(HOME.x, HOME.z, finish); });
};

/* ---------- 시간에 따라 변하기 ---------- */
const tickStats = (min, offline) => {
  const k = offline ? 1 / 6 : 1;
  if (st.sleeping) { st.energy = clamp(st.energy + 25 * min * k); st.hunger = clamp(st.hunger - 1 * min * k); }
  else { st.energy = clamp(st.energy - 1.5 * min * k); st.hunger = clamp(st.hunger - 2.5 * min * k); }
  st.clean = clamp(st.clean - 1.2 * min * k);
  st.happy = clamp(st.happy - (st.sick ? 4 : 2) * min * k);
  if (offline) { ['hunger', 'clean', 'happy', 'energy'].forEach(s => { st[s] = Math.max(st[s], 30); }); return; }
  if (st.hunger < 25 || st.clean < 20) st.health = clamp(st.health - 3 * min);
  else if (!st.sick) st.health = clamp(st.health + 1 * min);
  if (!st.sick && st.health < 45) { st.sick = true; warnedSick = false; renderActs(); }
};
const mood = () => {
  if (st.sleeping) return '쿨쿨… 꿈속에서 생선을 먹는 중';
  if (st.sick) return '아파요… 약을 주세요';
  const low = STATS.filter(([k]) => k !== 'health').map(([k]) => [k, st[k]]).sort((a, b) => a[1] - b[1])[0];
  if (low[1] < 30) return { hunger: '배고파요… 밥 주세요 냥', clean: '몸이 근질근질해요. 목욕하고 싶어요', happy: '심심해요! 놀아줘요', energy: '졸려요… 재워 주세요' }[low[0]];
  return '송송이는 행복해요 ♥';
};

G.restore = () => {
  const d = App.save.get('cat');
  if (!d || typeof d !== 'object') return;
  const n = DEF();
  ['hunger', 'clean', 'happy', 'energy', 'health', 'love', 't'].forEach(k => { if (Number.isFinite(d[k])) n[k] = k === 'love' || k === 't' ? Math.max(0, d[k]) : clamp(d[k]); });
  n.sick = !!d.sick; n.sleeping = !!d.sleeping;
  if (FUR[d.fur]) n.fur = d.fur;
  if (ACC.some(a => a[0] === d.acc)) n.acc = d.acc;
  if (RIB.some(r => r[0] === d.ribbon)) n.ribbon = d.ribbon;
  st = n;
};

let away = 0;
G.update = (dt, t) => {
  tickStats(dt / 60, false);
  saveT += dt; if (saveT > 15) { saveT = 0; store(); }
  if (st.sick && !warnedSick) { warnedSick = true; App.sfx('bad'); App.toast('송송이가 아파요! 약을 주세요'); }
  if (timer > 0) { timer -= dt; if (timer <= 0 && timerCb) { const f = timerCb; timerCb = null; f(); } }

  if (mode === 'walk' && walkTo) {
    const d = walkTo.clone().sub(cat.position); d.y = 0;
    const dist = d.length();
    if (dist < 0.05) { mode = 'idle'; walkTo = null; const f = onArrive; onArrive = null; if (f) f(); }
    else {
      d.normalize(); cat.position.addScaledVector(d, Math.min(dist, walkSpeed * dt));
      let a = Math.atan2(d.x, d.z) - cat.rotation.y; a = Math.atan2(Math.sin(a), Math.cos(a));
      cat.rotation.y += a * Math.min(1, dt * 10);
    }
  }
  const walking = mode === 'walk';
  parts.legs.forEach((p, i) => { p.rotation.x = walking ? Math.sin(t * 14 + (i % 3 ? 0 : PI)) * 0.6 : 0; });
  if (mode === 'eat') { parts.head.rotation.x = 0.4 + Math.sin(t * 12) * 0.15; if (bowlFood) bowlFood.scale.setScalar(Math.max(0.05, timer / 2.6)); if (Math.random() < dt * 2) App.floatText(sc, new T.Vector3(bowl.position.x, 1.6, bowl.position.z), '냠', '#ff8f4a'); }
  else parts.head.rotation.x += ((st.sleeping ? 0.3 : 0) - parts.head.rotation.x) * Math.min(1, dt * 6);
  if (ball.visible && ball.userData.to) { const u = ball.userData; u.k = Math.min(1, u.k + dt * 1.6); ball.position.lerpVectors(u.from, u.to, 1 - (1 - u.k) ** 2); ball.rotation.x += dt * 8; }
  if (mode === 'med' && pill.visible) {
    const u = pill.userData; u.k = Math.min(1, u.k + dt);
    const to = parts.head.getWorldPosition(new T.Vector3()); to.y -= 0.15;
    pill.position.lerpVectors(u.from, to, u.k); pill.position.y += Math.sin(u.k * PI) * 1.2; pill.rotation.z += dt * 10;
    if (u.k >= 1) {
      pill.visible = false; st.sick = false; st.health = Math.max(st.health, 75); addLove(2);
      shake = 0.6; App.sfx('star'); App.toast('약 먹고 다 나았어요!'); say('쓴 약도 잘 먹었다냥!');
      App.confetti(sc, to, 30, 0.6); renderActs(); finish();
    }
  }
  /* 몸짓 */
  hop = Math.max(0, hop - dt * 2.5);
  shake = Math.max(0, shake - dt);
  const baseY = mode === 'bath' || mode === 'shake' ? 0.25 : st.sleeping ? 0.15 : 0;
  if (!walking || mode !== 'walk') cat.position.y = baseY + Math.sin(hop * PI) * 0.45;
  parts.body.scale.y = 1 + Math.sin(t * (st.sleeping ? 1.5 : 3)) * 0.02;
  cat.rotation.z = shake > 0 ? Math.sin(t * 40) * 0.25 * shake : 0;
  const wag = st.sleeping ? 0.3 : happyT > 0 ? 2.2 : 1;
  parts.tail.forEach((m, i) => {
    m.position.set(Math.sin(t * 3 * wag + i * 0.5) * i * 0.035 * wag, 0.75 + i * 0.13 - (i > 4 ? (i - 4) * 0.04 : 0), -0.75 - i * 0.09 + (i > 4 ? (i - 4) * 0.08 : 0));
  });
  happyT = Math.max(0, happyT - dt);
  blinkT -= dt; if (blinkT < -0.13) blinkT = 2.5 + Math.random() * 3;
  const shut = st.sleeping || happyT > 0 || blinkT < 0;
  parts.eyesOpen.visible = !shut; parts.eyesShut.visible = shut;
  parts.eyesShut.children.forEach(m => { m.rotation.z = st.sleeping || blinkT < 0 ? PI : 0; });
  parts.sick.visible = !!st.sick && !st.sleeping;
  parts.cheeks.forEach(c => c.material.color.set(st.sick ? 0xb8e0a0 : 0xffa3c9));
  if (st.sleeping) { zzzT -= dt; if (zzzT < 0) { zzzT = 1.6; App.floatText(sc, new T.Vector3(cat.position.x + 0.4, 2.2, cat.position.z), 'Zzz', '#7457d9'); } }
  /* 가끔 혼자 돌아다니기 */
  if (mode === 'idle' && !busy && !st.sleeping) {
    wanderT -= dt;
    if (wanderT < 0) { wanderT = 6 + Math.random() * 6; goTo((Math.random() - 0.5) * 3, Math.random() * 1.6 - 0.4); }
  }
  bubbles.children.forEach(b => { b.position.y += dt * 0.15; });
  /* 밤/낮 */
  const k = st.sleeping ? 0.55 : 1;
  lights.forEach((l, i) => { l.intensity += (baseI[i] * k - l.intensity) * Math.min(1, dt * 2); });
  /* 말풍선, 숫자 */
  sayT -= dt;
  if (sayT < 0) { $('catSay').textContent = mood(); sayT = 3; }
  away += dt; if (away > 0.4) { away = 0; renderStats(); }
};
G.onResize = asp => {
  const d = Math.max(8, 6.5 / asp);
  cam.position.set(0, 2.9, d); cam.lookAt(0, 1.1, 0);
};
G.onHide = () => store();

G.enter = () => {
  const mins = (Date.now() - (st.t || Date.now())) / 60000;
  if (mins > 0.2) tickStats(Math.min(mins, 60 * 24 * 3), true);
  buildCat();
  cat.position.copy(st.sleeping ? new T.Vector3(bed.position.x, 0.15, bed.position.z) : HOME); cat.rotation.set(0, st.sleeping ? 0.6 : 0, 0);
  mode = st.sleeping ? 'sleep' : 'idle'; busy = false; walkTo = null; timer = 0; sub = '';
  [bowl, ball, tub, pill].forEach(o => { o.visible = false; }); bubbles.clear();
  renderActs(); renderSub(); renderStats(); store();
  $('catSay').hidden = false;
  say(mins > 5 ? '송송이가 기다렸어요! 보고 싶었다냥' : '안녕! 나는 송송이야', 3);
  App.tip('송송이를 콕 누르거나 쓱쓱 쓰다듬어 보세요');
  const el = App.canvas;
  el.addEventListener('pointerdown', pd); el.addEventListener('pointermove', pm);
  el.addEventListener('pointerup', pu); el.addEventListener('pointercancel', pu);
};
G.exit = () => {
  if (mode === 'bath') { st.clean = Math.max(st.clean, Math.round(bathP)); }
  store();
  const el = App.canvas;
  el.removeEventListener('pointerdown', pd); el.removeEventListener('pointermove', pm);
  el.removeEventListener('pointerup', pu); el.removeEventListener('pointercancel', pu);
};
App.games.cat = G;
}
