/* 풍선 셈놀이: 문제의 답이 적힌 풍선을 콕! 덧셈·뺄셈부터 구구단까지 6단계. */
{
const G = App.make2d('math', '풍선 셈놀이', 'g-math');
const S = App.save;
G.root.innerHTML = `
<div class="mt-pick"><h2>어떤 문제를 풀까요?</h2><div class="mt-stages"></div></div>
<div class="mt-play" hidden>
  <div class="mt-q"><button class="small mt-back">← 단계 고르기</button><b class="mt-text"></b><div class="mt-prog"></div></div>
  <div class="mt-field"></div>
</div>`;
const q = s => G.root.querySelector(s);
const pickEl = q('.mt-pick'), playEl = q('.mt-play'), stagesEl = q('.mt-stages'), textEl = q('.mt-text'), progEl = q('.mt-prog'), field = q('.mt-field');
const r = (a, b) => a + App.ri(b - a + 1);
const STAGES = [
  { name: '덧셈 (10까지)', gen: () => { const a = r(1, 9), b = r(1, 10 - a); return [`${a} + ${b}`, a + b]; } },
  { name: '뺄셈 (10까지)', gen: () => { const a = r(2, 10), b = r(1, a - 1); return [`${a} − ${b}`, a - b]; } },
  { name: '덧셈 뺄셈 (20까지)', gen: () => { if (Math.random() < 0.5) { const a = r(3, 17), b = r(2, 20 - a); return [`${a} + ${b}`, a + b]; } const a = r(10, 20), b = r(2, a - 1); return [`${a} − ${b}`, a - b]; } },
  { name: '두 자리 수 셈', gen: () => { if (Math.random() < 0.5) { const a = r(10, 79), b = r(5, 99 - a); return [`${a} + ${b}`, a + b]; } const a = r(20, 99), b = r(5, a - 5); return [`${a} − ${b}`, a - b]; } },
  { name: '구구단 2~5단', gen: () => { const a = r(2, 5), b = r(1, 9); return [`${a} × ${b}`, a * b]; } },
  { name: '구구단 6~9단', gen: () => { const a = r(6, 9), b = r(1, 9); return [`${a} × ${b}`, a * b]; } }
];
const QN = 10;
const COLORS = ['#ff6fae', '#ffb02e', '#4fc3f7', '#8bd36b', '#b388ff', '#ff8a65'];
let stars = [], stage = 0, qi = 0, miss = 0, ans = 0, balloons = [], lock = false, active = false;

const paintPick = () => {
  stagesEl.innerHTML = '';
  STAGES.forEach((s, i) => {
    const b = document.createElement('button');
    b.className = 'mt-stage';
    b.style.setProperty('--c', COLORS[i % COLORS.length]);
    b.innerHTML = `<b>${i + 1}단계</b><span>${s.name}</span><i>${'★'.repeat(stars[i] || 0)}${'☆'.repeat(3 - (stars[i] || 0))}</i>`;
    b.addEventListener('click', () => { App.sfx('click'); begin(i); });
    stagesEl.appendChild(b);
  });
};
const showPick = () => {
  active = false; clearBalloons();
  pickEl.hidden = false; playEl.hidden = true; paintPick();
  App.setScore(null);
};
const begin = i => {
  stage = i; qi = 0; miss = 0; active = true;
  pickEl.hidden = true; playEl.hidden = false;
  next();
};
const paintProg = () => {
  progEl.innerHTML = '';
  for (let i = 0; i < QN; i++) { const d = document.createElement('i'); if (i < qi) d.className = 'on'; progEl.appendChild(d); }
  App.setScore(`${qi} / ${QN}`);
};
const clearBalloons = () => { balloons.forEach(b => b.el.remove()); balloons = []; };
const next = () => {
  lock = false; clearBalloons(); paintProg();
  const [txt, a] = STAGES[stage].gen();
  ans = a; textEl.textContent = `${txt} = ?`;
  const set = new Set([a]);
  const mult = txt.includes('×');
  while (set.size < 4) {
    let d = a + (App.ri(2) ? 1 : -1) * r(1, mult ? 9 : 5);
    if (mult && Math.random() < 0.4) d = a + (App.ri(2) ? 1 : -1) * +txt.split(' ')[0];
    if (d >= 0) set.add(d);
  }
  const vals = App.shuffle([...set]), lanes = App.shuffle([0, 1, 2, 3]);
  const fh = field.clientHeight || 400;
  vals.forEach((v, i) => {
    const el = document.createElement('button');
    el.className = 'bl'; el.textContent = v;
    el.style.setProperty('--c', COLORS[(i + qi) % COLORS.length]);
    el.setAttribute('aria-label', `${v}`);
    field.appendChild(el);
    const b = { el, v, lane: lanes[i], y: fh * (0.35 + i * 0.14), vy: App.rand(28, 46), ph: Math.random() * 6, dead: false };
    el.addEventListener('pointerdown', e => { e.preventDefault(); tap(b); });
    balloons.push(b);
  });
};
const tap = b => {
  if (lock || b.dead || App.overlayOpen()) return;
  const p = App.elPos(b.el);
  if (b.v === ans) {
    lock = true; b.dead = true; b.el.classList.add('popd');
    App.sfx('pop'); App.sfx('star'); App.party(p.x, p.y, 24, 0.6);
    App.say2d(p.x, p.y - 30, '딩동댕!', '#ff4f9a');
    qi++;
    setTimeout(() => {
      if (!active) return;
      if (qi >= QN) finish(); else next();
    }, 700);
  } else {
    b.dead = true; b.el.classList.add('nope'); miss++;
    App.tone(240, 0.18, 'triangle', 0, 0.08);
    App.say2d(p.x, p.y - 30, '다시 해 봐요', '#7a5a80');
  }
};
const finish = () => {
  paintProg();
  const st = miss === 0 ? 3 : miss <= 2 ? 2 : 1;
  stars = STAGES.map((_, i) => stars[i] || 0);
  if (st > stars[stage]) { stars[stage] = st; S.set('math', { stars: stars.slice() }); }
  App.sfx('win'); App.party(null, null, 90);
  const last = stage === STAGES.length - 1;
  App.overlay('참 잘했어요!', `${STAGES[stage].name} 10문제 끝! 별 ${'★'.repeat(st)}${miss ? ` (틀린 것 ${miss}번)` : ' 하나도 안 틀렸어요!'}`,
    last ? '처음부터' : '다음 단계', () => begin(last ? 0 : stage + 1), '단계 고르기', showPick);
};
q('.mt-back').addEventListener('click', () => { App.sfx('click'); showPick(); });

G.update = (dt, t) => {
  if (!balloons.length) return;
  const fw = field.clientWidth, fh = field.clientHeight;
  const bw = Math.min(124, fw / 4.6);
  field.style.setProperty('--bw', bw + 'px');
  balloons.forEach(b => {
    b.y -= b.vy * dt;
    if (b.y < -bw * 2) b.y = fh + 10;
    const bx = (b.lane + 0.5) * fw / 4 - bw / 2 + Math.sin(t * 1.3 + b.ph) * bw * 0.12;
    b.el.style.transform = `translate(${bx}px, ${b.y}px) rotate(${Math.sin(t * 1.7 + b.ph) * 6}deg)`;
  });
};
G.restore = () => {
  const d = S.get('math');
  stars = d && Array.isArray(d.stars) ? STAGES.map((_, i) => App.validLv(d.stars[i], 3)) : [];
};
G.enter = () => {
  App.tip('답이 적힌 풍선을 콕 눌러요');
  showPick();
};
G.exit = () => { active = false; clearBalloons(); };
}
