/* 낱말 공주: 그림을 보고 바르게 쓴 낱말을 골라요. 10문제마다 왕관을 받아요. */
{
const G = App.make2d('word', '낱말 공주', 'g-word');
G.root.innerHTML = '<div class="wd-card"><div class="wd-emo"></div><p class="wd-q">바르게 쓴 낱말은 어느 것일까요?</p><div class="wd-choices"></div><div class="wd-prog"></div></div>';
const q = s => G.root.querySelector(s);
const emoEl = q('.wd-emo'), choicesEl = q('.wd-choices'), progEl = q('.wd-prog');
const WORDS = [
  ['🍓', '딸기', '딸끼', '달기'], ['🌈', '무지개', '무지게', '무지깨'], ['🐘', '코끼리', '코기리', '코끼이'],
  ['🎂', '케이크', '케잌', '케익'], ['🍫', '초콜릿', '초콜렛', '쪼콜릿'], ['🌸', '벚꽃', '벗꽃', '벚꼿'],
  ['🦕', '공룡', '공뇽', '곰룡'], ['🐧', '펭귄', '팽귄', '펭긘'], ['⛄', '눈사람', '눈싸람', '누사람'],
  ['🦔', '고슴도치', '고슴또치', '고숨도치'], ['🍉', '수박', '수밖', '쑤박'], ['🐢', '거북이', '거부기', '거북키'],
  ['🦄', '유니콘', '유니꼰', '유이콘'], ['👑', '왕관', '왕꽌', '앙관'], ['🐱', '고양이', '고양니', '고앙이'],
  ['🚲', '자전거', '자정거', '자전꺼'], ['🍑', '복숭아', '복숭와', '복승아'], ['🐝', '꿀벌', '꿀뻘', '굴벌'],
  ['🦉', '부엉이', '부엉히', '부헝이'], ['🧦', '양말', '얀말', '양멀'], ['🥕', '당근', '당끈', '단근'],
  ['🍇', '포도', '포또', '퍼도'], ['🎈', '풍선', '풍썬', '퐁선'], ['🐰', '토끼', '토기', '토끼이'],
  ['🦋', '나비', '나삐', '냐비'], ['🌻', '해바라기', '헤바라기', '해바래기'], ['🍪', '과자', '가자', '과쟈'],
  ['🐻', '곰돌이', '곰도리', '곰똘이'], ['🦒', '기린', '기릴', '길인'], ['🍦', '아이스크림', '아이스끄림', '아이쓰크림'],
  ['🎁', '선물', '성물', '선믈'], ['🦊', '여우', '여후', '녀우'], ['🌷', '튤립', '튜립', '튤닙'],
  ['🐿️', '다람쥐', '다람지', '다람쮜'], ['🧸', '곰인형', '고민형', '곰인녕']
];
const QN = 10;
let list = [], qi = 0, score = 0, tried = false, lock = false;

const speak = s => {
  if (App.muted || !window.speechSynthesis || !window.SpeechSynthesisUtterance) return;
  try { const u = new SpeechSynthesisUtterance(s); u.lang = 'ko-KR'; u.rate = 0.9; speechSynthesis.cancel(); speechSynthesis.speak(u); } catch (e) {}
};
const paintProg = () => {
  progEl.innerHTML = '';
  for (let i = 0; i < QN; i++) { const d = document.createElement('i'); d.className = i < qi ? 'on' : i === qi ? 'cur' : ''; progEl.appendChild(d); }
  App.setScore(`👑 ${score}`);
};
const show = () => {
  const [emo, right, ...wrong] = list[qi];
  tried = false; lock = false;
  emoEl.textContent = emo;
  emoEl.classList.remove('yay'); void emoEl.offsetWidth; emoEl.classList.add('in');
  choicesEl.innerHTML = '';
  App.shuffle([right, ...wrong]).forEach(w => {
    const b = document.createElement('button');
    b.className = 'wd-btn'; b.textContent = w;
    b.addEventListener('click', () => pick(b, w === right, right));
    choicesEl.appendChild(b);
  });
  paintProg();
};
const pick = (b, ok, right) => {
  if (lock || b.classList.contains('no') || App.overlayOpen()) return;
  if (ok) {
    lock = true;
    if (!tried) score++;
    b.classList.add('yes'); emoEl.classList.remove('in'); emoEl.classList.add('yay');
    App.sfx('star'); speak(right);
    const p = App.elPos(b); App.say2d(p.x, p.y - 30, tried ? '맞았어요!' : '딩동댕! 👑', '#ff4f9a');
    setTimeout(() => {
      if (App.curName !== 'word') return;
      qi++;
      if (qi >= QN) finish(); else show();
    }, 1100);
  } else {
    tried = true; b.classList.add('no');
    App.tone(240, 0.18, 'triangle', 0, 0.08);
  }
};
const start = () => { list = App.shuffle(WORDS.slice()).slice(0, QN); qi = 0; score = 0; show(); };
const finish = () => {
  qi = QN; paintProg();
  const best = App.best('word', score);
  App.sfx('win'); App.party(null, null, 90);
  const msg = score === QN ? '다 맞혔어요! 진짜 낱말 공주님!' : `${QN}문제 중 ${score}문제를 한 번에 맞혔어요!`;
  App.overlay(`왕관 ${score}개!`, `${msg} (최고 기록 ${best}개)`, '한 번 더', start);
};
G.enter = () => {
  App.tip('맞히면 낱말을 소리 내어 읽어 줘요');
  start();
  App.overlay('낱말 공주', '그림을 보고 바르게 쓴 낱말을 골라요. 한 번에 맞히면 왕관 👑을 받아요!', '시작!', null);
};
G.exit = () => { lock = true; try { if (window.speechSynthesis) speechSynthesis.cancel(); } catch (e) {} };
}
