/* 저장: 이 기기(localStorage) + 인터넷(Supabase).
   기기마다 저장 코드(예: STAR-7K3P)가 있고, 다른 기기에서 그 코드를 넣으면 같은 기록으로 이어서 해요. */
{
const API = 'https://grvroodwlepnyytdwbqi.supabase.co/rest/v1/rpc/';
const KEY = 'sb_publishable_Ei3sqPMec5XJNJ8dVMZJWQ_rvY3PeqV'; // 공개용 키: 저장/불러오기, 점수 올리기/순위 함수만 부를 수 있어요
const AB = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const LS = 'pp-save', LC = 'pp-code';
const ls = {
  get: k => { try { return localStorage.getItem(k); } catch (e) { return null; } },
  set: (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} }
};
const newCode = () => {
  const a = new Uint8Array(8); crypto.getRandomValues(a);
  const s = Array.from(a, n => AB[n % 32]).join('');
  return s.slice(0, 4) + '-' + s.slice(4);
};
const normCode = s => {
  const t = String(s || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
  return t.length === 8 ? t.slice(0, 4) + '-' + t.slice(4) : '';
};

const S = App.save = { data: { v: 1, ts: 0 }, code: '', status: 'local', lastSync: 0, onStatus: null, normCode };
let saved = null;
try { saved = JSON.parse(ls.get(LS) || 'null'); } catch (e) {}
if (saved && typeof saved === 'object' && !Array.isArray(saved)) S.data = saved;
S.code = normCode(ls.get(LC)) || newCode();
ls.set(LC, S.code);

const setStatus = s => { S.status = s; if (S.onStatus) S.onStatus(s); };
const rpc = (fn, body, keepalive) => fetch(API + fn, {
  method: 'POST',
  headers: { apikey: KEY, 'Content-Type': 'application/json' },
  body: JSON.stringify(body),
  keepalive: !!keepalive
}).then(r => { if (!r.ok) throw new Error('http ' + r.status); return r.json(); });

S.rpc = rpc;

let timer = null;
S.get = k => S.data[k];
S.set = (k, v) => {
  S.data[k] = v; S.data.ts = Date.now();
  ls.set(LS, JSON.stringify(S.data));
  clearTimeout(timer); timer = setTimeout(() => S.push(), 1500);
};
S.push = keepalive => {
  clearTimeout(timer); timer = null;
  setStatus('saving');
  return rpc('save_game', { p_code: S.code, p_data: S.data }, keepalive)
    .then(() => { S.lastSync = Date.now(); setStatus('ok'); })
    .catch(() => setStatus('offline'));
};
S.flush = () => { if (timer) S.push(true); };

/* 시작할 때: 인터넷 기록과 이 기기 기록 중 더 최근 것을 써요 */
S.init = async () => {
  try {
    const r = await Promise.race([
      rpc('load_save', { p_code: S.code }),
      new Promise((_, no) => setTimeout(() => no(new Error('timeout')), 3500))
    ]);
    const remote = r && r.data && typeof r.data === 'object' ? r.data : null;
    const rts = remote ? +remote.ts || 0 : 0, lts = +S.data.ts || 0;
    if (remote && rts > lts) { S.data = remote; ls.set(LS, JSON.stringify(S.data)); S.lastSync = Date.now(); setStatus('ok'); }
    else if (lts > rts) S.push();
    else { S.lastSync = Date.now(); setStatus('ok'); }
  } catch (e) { setStatus('offline'); }
};

/* 다른 기기의 코드로 불러오기 */
S.loadCode = async input => {
  const c = normCode(input);
  if (!c) throw new Error('form');
  const r = await rpc('load_save', { p_code: c });
  if (!r || !r.data || typeof r.data !== 'object') throw new Error('none');
  S.code = c; S.data = r.data;
  ls.set(LC, c); ls.set(LS, JSON.stringify(S.data));
};
}
