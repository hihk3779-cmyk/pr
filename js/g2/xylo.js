/* 무지개 실로폰: 자유롭게 치거나, 반짝이는 막대를 따라 동요를 연주해요. */
{
const G = App.make2d('xylo', '무지개 실로폰', 'g-xylo');
const S = App.save;
G.root.innerHTML = '<div class="xy-songs"></div><div class="xy-lyric"></div><div class="xy-bars"></div>';
const songsEl = G.root.querySelector('.xy-songs'), lyricEl = G.root.querySelector('.xy-lyric'), barsEl = G.root.querySelector('.xy-bars');
const NOTES = ['도', '레', '미', '파', '솔', '라', '시', '도'];
const FREQ = [523.25, 587.33, 659.25, 698.46, 783.99, 880, 987.77, 1046.5];
const COLORS = ['#ff5a7a', '#ff9a3c', '#ffcf2e', '#5fcf6a', '#35c3dc', '#4f8ff0', '#a678f0', '#ff7ec8'];
const SONGS = [
  { id: 'star', name: '반짝반짝 작은별', lyric: ['반짝반짝작은별', '아름답게비치네', '동쪽하늘에서도', '서쪽하늘에서도', '반짝반짝작은별', '아름답게비치네'],
    notes: [[0, 0, 4, 4, 5, 5, 4], [3, 3, 2, 2, 1, 1, 0], [4, 4, 3, 3, 2, 2, 1], [4, 4, 3, 3, 2, 2, 1], [0, 0, 4, 4, 5, 5, 4], [3, 3, 2, 2, 1, 1, 0]] },
  { id: 'school', name: '학교종', lyric: ['학교종이땡땡땡', '어서모이자', '선생님이우리를', '기다리신다'],
    notes: [[4, 4, 5, 5, 4, 4, 2], [4, 4, 2, 2, 1], [4, 4, 5, 5, 4, 4, 2], [4, 2, 1, 2, 0]] },
  { id: 'plane', name: '비행기', lyric: ['떴다떴다비행기', '날아라날아라', '높이높이날아라', '우리비행기'],
    notes: [[2, 1, 0, 1, 2, 2, 2], [1, 1, 1, 2, 4, 4], [2, 1, 0, 1, 2, 2, 2], [1, 1, 2, 1, 0]] },
  { id: 'rabbit', name: '산토끼', lyric: ['산토끼토끼야', '어디를가느냐', '깡충깡충뛰면서', '어디를가느냐'],
    notes: [[4, 2, 2, 4, 2, 0], [1, 2, 1, 0, 2, 4], [7, 4, 7, 4, 7, 4, 2], [4, 1, 3, 2, 1, 0]] }
];
SONGS.forEach(s => { s.flat = s.notes.flat(); s.syl = s.lyric.map(l => Array.from(l)); });

let song = null, pos = 0, demoTimers = [], done = [];
const bars = NOTES.map((n, i) => {
  const b = document.createElement('button');
  b.className = 'xbar'; b.style.setProperty('--c', COLORS[i]); b.style.setProperty('--h', (100 - i * 6) + '%');
  b.innerHTML = `<span>${n}</span>`; b.setAttribute('aria-label', n);
  barsEl.appendChild(b);
  return b;
});

const ring = i => {
  const b = bars[i];
  b.classList.remove('hit'); void b.offsetWidth; b.classList.add('hit');
};
const sound = i => {
  App.tone(FREQ[i], 1.1, 'sine', 0, 0.17);
  App.tone(FREQ[i] * 2, 0.35, 'triangle', 0, 0.04);
};
const play = (i, byUser) => {
  sound(i); ring(i);
  const p = App.elPos(bars[i]);
  App.say2d(p.x, p.y - bars[i].offsetHeight / 2 - 10, '♪', COLORS[i]);
  if (!byUser || !song) return;
  stopDemo();
  if (i === song.flat[pos]) {
    pos++;
    paintLyric();
    if (pos >= song.flat.length) finish();
  }
};
const finish = () => {
  if (!done.includes(song.id)) { done.push(song.id); S.set('xylo', { done: done.slice() }); }
  App.sfx('win'); App.party(null, null, 80);
  const s = song;
  setTimeout(() => {
    if (App.curName !== 'xylo') return;
    App.overlay('연주 성공!', `'${s.name}'를 끝까지 연주했어요. 정말 멋져요!`, '한 번 더', () => choose(s), '다른 노래', () => choose(null));
  }, 900);
  paintSongs();
};

const paintSongs = () => {
  songsEl.innerHTML = '';
  const add = (label, on, fn, cls) => {
    const b = document.createElement('button');
    b.className = 'chip' + (on ? ' on' : '') + (cls ? ' ' + cls : ''); b.textContent = label;
    b.addEventListener('click', () => { App.sfx('click'); fn(); });
    songsEl.appendChild(b);
  };
  add('자유 연주', !song, () => choose(null));
  SONGS.forEach(s => add((done.includes(s.id) ? '⭐ ' : '') + s.name, song === s, () => choose(s)));
  if (song) add('▶ 들려줘요', false, demo, 'demo');
};
const paintLyric = () => {
  bars.forEach(b => b.classList.remove('next'));
  if (!song) {
    lyricEl.innerHTML = '<p class="xy-free">막대를 콕 눌러 보세요. 손가락으로 쓱 훑으면 도레미파솔라시도!</p>';
    return;
  }
  lyricEl.innerHTML = '';
  let k = 0;
  song.syl.forEach((line, li) => {
    const row = document.createElement('div'); row.className = 'xy-line';
    line.forEach((ch, ci) => {
      const n = song.notes[li][ci], s = document.createElement('span');
      s.innerHTML = `<b>${ch}</b><small>${NOTES[n]}</small>`;
      if (k < pos) { s.className = 'ok'; s.style.setProperty('--c', COLORS[n]); }
      else if (k === pos) { s.className = 'cur'; s.style.setProperty('--c', COLORS[n]); }
      row.appendChild(s); k++;
    });
    lyricEl.appendChild(row);
  });
  if (pos < song.flat.length) bars[song.flat[pos]].classList.add('next');
  const cur = lyricEl.querySelector('.cur');
  if (cur) cur.scrollIntoView({ block: 'nearest', inline: 'nearest' });
};
const choose = s => { stopDemo(); song = s; pos = 0; paintSongs(); paintLyric(); };

/* 들려주기: 막대가 저절로 연주돼요 */
const stopDemo = () => { demoTimers.forEach(clearTimeout); demoTimers = []; };
const demo = () => {
  stopDemo(); pos = 0; paintLyric();
  let at = 300;
  song.notes.forEach((line, li) => {
    line.forEach((n, ci) => {
      const k = song.notes.slice(0, li).reduce((a, l) => a + l.length, 0) + ci;
      demoTimers.push(setTimeout(() => { play(n, false); pos = k + 1; paintLyric(); }, at));
      at += ci === line.length - 1 ? 760 : 430;
    });
  });
  demoTimers.push(setTimeout(() => { pos = 0; paintLyric(); App.toast('이제 담희 차례예요!'); }, at + 300));
};

/* 누르기 + 훑기 */
let down = false;
bars.forEach((b, i) => {
  b.addEventListener('pointerdown', e => {
    e.preventDefault(); down = true;
    if (b.hasPointerCapture && b.hasPointerCapture(e.pointerId)) b.releasePointerCapture(e.pointerId);
    play(i, true);
  });
  b.addEventListener('pointerenter', () => { if (down) play(i, true); });
});
window.addEventListener('pointerup', () => { down = false; });
window.addEventListener('pointercancel', () => { down = false; });
const KEYS = '12345678', KEYS2 = 'asdfghjk';
G.onKey = e => {
  if (e.repeat) return;
  const k = e.key.toLowerCase();
  let i = KEYS.indexOf(k); if (i < 0) i = KEYS2.indexOf(k);
  if (i >= 0 && k.length === 1) play(i, true);
};
G.restore = () => {
  const d = S.get('xylo');
  done = d && Array.isArray(d.done) ? d.done.filter(id => SONGS.some(s => s.id === id)) : [];
};
G.enter = () => {
  App.tip('숫자 1~8 키로도 칠 수 있어요');
  choose(song);
};
G.exit = () => { stopDemo(); down = false; };
}
