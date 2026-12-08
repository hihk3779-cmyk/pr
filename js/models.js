/* 3D 모형: 유니콘, 공주님, 공주 성, 디저트, 구름, 나무, 무지개 */
{
const T = THREE, M = App.mesh, PI = Math.PI;
const S = (r, a = 20, b = 14) => new T.SphereGeometry(r, a, b);
const C = (rt, rb, h, s = 16, open = false) => new T.CylinderGeometry(rt, rb, h, s, 1, open);
const K = (r, h, s = 16) => new T.ConeGeometry(r, h, s);
const at = (m, x, y, z, part) => { m.position.set(x, y, z); if (part) m.userData.part = part; return m; };
App.RAINBOW = [0xff7eb6, 0xffa95c, 0xffe066, 0x7ee0a1, 0x7cc8ff, 0xb38bff];

/* 하트·별 모양 */
const heartShape = () => {
  const s = new T.Shape();
  s.moveTo(0, -0.55);
  s.bezierCurveTo(-0.05, -0.45, -0.6, -0.15, -0.6, 0.15);
  s.bezierCurveTo(-0.6, 0.45, -0.3, 0.6, 0, 0.35);
  s.bezierCurveTo(0.3, 0.6, 0.6, 0.45, 0.6, 0.15);
  s.bezierCurveTo(0.6, -0.15, 0.05, -0.45, 0, -0.55);
  return s;
};
const starShape = (o = 0.55, i = 0.24, n = 5) => {
  const s = new T.Shape();
  for (let k = 0; k < n * 2; k++) {
    const r = k % 2 ? i : o, a = k / (n * 2) * PI * 2 + PI / 2;
    if (k) s.lineTo(Math.cos(a) * r, Math.sin(a) * r); else s.moveTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  return s;
};
const EXT = { depth: 0.18, bevelEnabled: true, bevelSize: 0.06, bevelThickness: 0.06, bevelSegments: 3, curveSegments: 16 };
const HEART = new T.ExtrudeGeometry(heartShape(), EXT); HEART.center();
const STAR = new T.ExtrudeGeometry(starShape(), EXT); STAR.center();
App.makeHeart = (c = 0xff5f9e) => M(HEART, c);
App.makeStar = (c = 0xffd23f) => M(STAR, c, { emissive: new T.Color(c).multiplyScalar(0.25) });

/* ---------- 유니콘 (앞쪽 = +z) ---------- */
App.makeUnicorn = (o = {}) => {
  const g = new T.Group(), b = o.blank;
  const col = v => b ? 0xffffff : v;
  const add = (m, x, y, z, part) => { g.add(at(m, x, y, z, part)); return m; };
  const W = 0xffffff;

  add(M(S(1, 26, 18), W), 0, 1.7, 0, '몸').scale.set(0.95, 0.85, 1.3);

  const legs = [];
  [[-0.42, 0.72], [0.42, 0.72], [-0.42, -0.78], [0.42, -0.78]].forEach(([x, z]) => {
    const p = new T.Group(); p.position.set(x, 1.4, z); g.add(p);
    p.add(at(M(C(0.2, 0.17, 1.15, 12), W), 0, -0.6, 0, '다리'));
    p.add(at(M(C(0.2, 0.23, 0.22, 12), col(0xc9a6ff)), 0, -1.25, 0, '발굽'));
    legs.push(p);
  });

  const neck = add(M(S(0.45, 16, 12), W), 0, 2.55, 0.95, '몸');
  neck.scale.set(1, 1.5, 1); neck.rotation.x = 0.5;
  add(M(S(0.62, 26, 18), W), 0, 3.25, 1.35, '머리').scale.set(1, 0.95, 1.1);
  add(M(S(0.44, 20, 14), col(0xffeaf4)), 0, 3.0, 1.85, '코').scale.set(1, 0.8, 0.9);

  [-1, 1].forEach(s => {
    add(M(S(0.11, 12, 10), 0x2b1838), s * 0.33, 3.33, 1.84).scale.set(1, 1.2, 1);
    add(M(S(0.04, 8, 6), 0xffffff), s * 0.33 + 0.04, 3.39, 1.94);
    add(M(S(0.1, 12, 8), 0xff9ccc), s * 0.45, 3.08, 1.78).scale.set(1, 0.6, 0.5);
    add(M(S(0.035, 8, 6), 0x9a6a8a), s * 0.14, 3.03, 2.24);
    const ear = add(M(K(0.15, 0.42, 10), W), s * 0.32, 3.82, 1.2, '머리');
    ear.rotation.z = -s * 0.3;
  });

  const horn = add(M(K(0.14, 0.85, 18), col(0xffd23f)), 0, 4.13, 1.64, '뿔');
  horn.rotation.x = 0.45;

  const mane = [[0, 3.9, 1.12, 0.22], [0, 3.78, 0.85, 0.28], [0, 3.48, 0.62, 0.3], [0, 3.12, 0.46, 0.3], [0, 2.76, 0.32, 0.28], [0, 2.4, 0.2, 0.25],
    [0.18, 3.6, 0.72, 0.2], [-0.18, 3.6, 0.72, 0.2], [0.18, 3.0, 0.42, 0.2], [-0.18, 3.0, 0.42, 0.2]];
  mane.forEach(([x, y, z, r], i) => add(M(S(r, 16, 12), col(App.RAINBOW[i % 6])), x, y, z, '갈기'));

  const tail = [[0, 2.05, -1.3, 0.3], [0, 1.85, -1.62, 0.32], [0, 1.55, -1.82, 0.3], [0, 1.2, -1.88, 0.26], [0, 0.9, -1.8, 0.2]];
  tail.forEach(([x, y, z, r], i) => add(M(S(r, 16, 12), col(App.RAINBOW[i % 6])), x, y, z, '꼬리'));

  const wings = [];
  if (o.wings) {
    const ws = new T.Shape();
    ws.moveTo(0, 0);
    ws.bezierCurveTo(0.4, 0.9, 1.4, 1.3, 2.0, 1.1);
    ws.bezierCurveTo(1.7, 0.8, 1.8, 0.6, 1.5, 0.5);
    ws.bezierCurveTo(1.6, 0.25, 1.3, 0.1, 1.1, 0.05);
    ws.bezierCurveTo(1.1, -0.2, 0.7, -0.3, 0.5, -0.25);
    ws.bezierCurveTo(0.3, -0.3, 0.1, -0.2, 0, 0);
    const wg = new T.ExtrudeGeometry(ws, { depth: 0.06, bevelEnabled: true, bevelSize: 0.04, bevelThickness: 0.03, bevelSegments: 2, curveSegments: 12 });
    [-1, 1].forEach(s => {
      const w = M(wg, col(0xffd1ea), { side: T.DoubleSide });
      at(w, s * 0.7, 2.3, 0.15, '날개');
      w.scale.x = s; w.rotation.y = s * 0.5;
      w.userData.side = s;
      g.add(w); wings.push(w);
    });
  }
  g.userData.legs = legs;
  g.userData.wings = wings;
  return g;
};

/* ---------- 공주님 ---------- */
const PROF = {
  ball: [[0, 0.24], [1.02, 0.24], [1.0, 0.32], [0.82, 0.72], [0.55, 1.2], [0.36, 1.55], [0.3, 1.78], [0, 1.78]],
  mini: [[0, 1.08], [0.68, 1.08], [0.6, 1.2], [0.38, 1.5], [0.3, 1.78], [0, 1.78]],
  mermaid: [[0, 0.2], [0.66, 0.2], [0.6, 0.26], [0.3, 0.62], [0.29, 0.95], [0.34, 1.45], [0.3, 1.78], [0, 1.78]]
};
const rAt = (prof, y) => {
  for (let i = 1; i < prof.length - 2; i++) {
    const [r0, y0] = prof[i], [r1, y1] = prof[i + 1];
    if (y >= Math.min(y0, y1) && y <= Math.max(y0, y1)) return r0 + (r1 - r0) * ((y - y0) / ((y1 - y0) || 1));
  }
  return 0.3;
};
App.makePrincess = st => {
  const g = new T.Group();
  const add = (m, x, y, z, parent = g) => { parent.add(at(m, x, y, z)); return m; };
  const dc = st.dressColor, skin = st.skin, hc = st.hairColor;
  const prof = PROF[st.dress] || PROF.ball;

  /* 치마 */
  const skirt = M(new T.LatheGeometry(prof.map(([r, y]) => new T.Vector2(r, y)), 40), dc, { side: T.DoubleSide });
  g.add(skirt);
  const hemY = prof[1][1], hemR = prof[1][0], topY = prof[prof.length - 1][1];
  const decoC = dc === '#ffffff' ? '#ff8cc6' : '#ffffff';
  if (st.deco === 'lace') {
    [[hemY + 0.04, hemR + 0.02], [hemY + 0.2, rAt(prof, hemY + 0.2) + 0.02]].forEach(([y, r]) => {
      const ring = add(M(new T.TorusGeometry(r, 0.05, 8, 48), '#ffffff'), 0, y, 0); ring.rotation.x = PI / 2;
    });
    const belt = add(M(new T.TorusGeometry(0.3, 0.05, 8, 32), decoC), 0, 1.78, 0); belt.rotation.x = PI / 2;
  } else if (st.deco !== 'none') {
    const n = st.dress === 'mini' ? 18 : 34, y0 = hemY + 0.12, y1 = topY - 0.25;
    for (let i = 0; i < n; i++) {
      const y = y0 + (i / n) * (y1 - y0), a = i * 2.4, r = rAt(prof, y) + 0.015;
      let m;
      if (st.deco === 'dots') m = M(S(0.055, 10, 8), decoC);
      else if (st.deco === 'stars') { m = M(STAR, '#ffd23f'); m.scale.setScalar(0.17); }
      else { m = M(HEART, decoC); m.scale.setScalar(0.15); }
      m.position.set(Math.sin(a) * r, y, Math.cos(a) * r);
      m.lookAt(m.position.x * 2, y, m.position.z * 2);
      g.add(m);
    }
  }

  /* 몸 */
  add(M(C(0.24, 0.29, 0.5, 20), dc), 0, 2.02, 0);
  [-1, 1].forEach(s => add(M(S(0.17, 14, 10), dc), s * 0.34, 2.2, 0));
  add(M(C(0.08, 0.09, 0.2, 10), skin), 0, 2.33, 0);
  [-1, 1].forEach(s => {
    add(M(C(0.07, 0.06, 1.0, 10), skin), s * 0.13, 0.62, 0);
    const shoe = st.shoes === 'glass' ? M(S(0.11, 14, 10), '#bfe9ff', { transparent: true, opacity: 0.75 }) : M(S(0.11, 14, 10), st.shoes);
    add(shoe, s * 0.13, 0.08, 0.06).scale.set(1, 0.6, 1.5);
  });
  /* 팔과 손에 든 것 */
  [-1, 1].forEach(s => {
    const p = new T.Group(); p.position.set(s * 0.36, 2.2, 0); p.rotation.z = s * 0.45; g.add(p);
    add(M(C(0.065, 0.055, 0.62, 10), skin), 0, -0.33, 0, p);
    add(M(S(0.08, 10, 8), skin), 0, -0.68, 0, p);
    if (s === 1 && st.item !== 'none') {
      const it = new T.Group(); it.position.set(0, -0.68, 0.04); it.rotation.z = -0.12; p.add(it);
      if (st.item === 'wand') {
        add(M(C(0.025, 0.025, 0.8, 8), '#ffffff'), 0, 0.3, 0, it);
        add(App.makeStar(0xffd23f), 0, 0.78, 0, it).scale.setScalar(0.32);
      } else if (st.item === 'bouquet') {
        add(M(K(0.16, 0.42, 14), '#a8e6b8'), 0, 0.02, 0, it).rotation.x = PI;
        [[0, 0.3, 0, '#ff6fae'], [0.1, 0.26, 0.05, '#ffe066'], [-0.1, 0.26, 0.04, '#ffffff'], [0.05, 0.27, -0.08, '#b38bff'], [-0.06, 0.32, -0.04, '#ff9a5a']]
          .forEach(([x, y, z, c]) => add(M(S(0.085, 10, 8), c), x, y, z, it));
      } else if (st.item === 'balloon') {
        add(M(C(0.008, 0.008, 1.3, 4), '#ffffff'), 0, 0.65, 0, it);
        const b = add(App.makeHeart(0xff5f9e), 0, 1.45, 0, it); b.scale.setScalar(0.5);
        g.userData.balloon = b;
      }
    }
  });

  /* 얼굴 */
  add(M(S(0.5, 28, 20), skin), 0, 2.83, 0);
  [-1, 1].forEach(s => {
    add(M(S(0.075, 12, 10), '#3a2340'), s * 0.18, 2.83, 0.46).scale.set(1, 1.35, 0.6);
    add(M(S(0.03, 8, 6), '#ffffff'), s * 0.18 + 0.03, 2.88, 0.51);
    add(M(S(0.07, 10, 8), '#ffb0cf'), s * 0.3, 2.7, 0.4).scale.set(1, 0.55, 0.4);
  });
  add(M(new T.TorusGeometry(0.08, 0.018, 6, 16, PI), '#d94a6a'), 0, 2.68, 0.475).rotation.z = PI;

  /* 머리카락 */
  const cap = M(new T.SphereGeometry(0.545, 28, 18, 0, PI * 2, 0, PI * 0.6), hc, { side: T.DoubleSide });
  add(cap, 0, 2.86, -0.02).rotation.x = -0.55;
  [[-0.22, 3.13, 0.36, 0.15], [0, 3.18, 0.38, 0.16], [0.22, 3.13, 0.36, 0.15]].forEach(([x, y, z, r]) => add(M(S(r, 14, 10), hc), x, y, z).scale.set(1, 0.8, 0.7));
  if (st.hair === 'long') {
    add(M(S(0.5, 22, 16), hc), 0, 2.4, -0.26).scale.set(1.08, 1.55, 0.6);
    [-1, 1].forEach(s => add(M(S(0.16, 12, 10), hc), s * 0.44, 2.45, 0.02).scale.set(1, 2.6, 0.9));
  } else if (st.hair === 'twin') {
    [-1, 1].forEach(s => {
      [[0.56, 2.95, 0.2], [0.66, 2.68, 0.22], [0.7, 2.4, 0.2], [0.68, 2.14, 0.16]].forEach(([x, y, r]) => add(M(S(r, 14, 10), hc), s * x, y, -0.05));
      add(M(S(0.08, 10, 8), '#ff6fae'), s * 0.5, 3.06, -0.05);
    });
  } else if (st.hair === 'bun') {
    add(M(S(0.27, 18, 14), hc), 0, 3.42, -0.12);
    add(M(new T.TorusGeometry(0.2, 0.05, 8, 24), '#ff6fae'), 0, 3.24, -0.1).rotation.x = PI / 2;
  } else {
    add(M(S(0.55, 22, 16), hc), 0, 2.72, -0.12).scale.set(1.05, 0.8, 0.85);
    [-1, 1].forEach(s => add(M(S(0.2, 12, 10), hc), s * 0.43, 2.66, 0.08).scale.set(1, 1.4, 1));
  }

  /* 머리 장식 */
  const gold = '#ffd23f';
  if (st.crown === 'tiara') {
    add(M(new T.TorusGeometry(0.32, 0.035, 8, 24, PI), gold), 0, 3.25, 0.18).rotation.x = -0.5;
    add(M(S(0.07, 12, 10), '#ff5fa0'), 0, 3.55, 0.05);
    [-1, 1].forEach(s => add(M(S(0.05, 10, 8), '#7cc8ff'), s * 0.22, 3.45, 0.08));
  } else if (st.crown === 'crown') {
    const cr = new T.Group(); cr.position.set(0, 3.42, -0.02); cr.rotation.x = -0.15; g.add(cr);
    add(M(C(0.26, 0.24, 0.2, 24, true), gold, { side: T.DoubleSide }), 0, 0, 0, cr);
    for (let i = 0; i < 6; i++) {
      const a = i / 6 * PI * 2;
      add(M(K(0.06, 0.18, 8), gold), Math.sin(a) * 0.25, 0.18, Math.cos(a) * 0.25, cr);
      add(M(S(0.04, 8, 6), App.RAINBOW[i]), Math.sin(a) * 0.27, 0, Math.cos(a) * 0.27, cr);
    }
  } else if (st.crown === 'flower') {
    const fr = new T.Group(); fr.position.set(0, 3.2, 0); fr.rotation.x = -0.25; g.add(fr);
    const fc = ['#ff8cc6', '#ffe066', '#ffffff', '#c8a8ff'];
    for (let i = 0; i < 12; i++) {
      const a = i / 12 * PI * 2;
      add(M(S(0.085, 10, 8), fc[i % 4]), Math.sin(a) * 0.42, 0, Math.cos(a) * 0.42, fr);
      add(M(S(0.035, 6, 6), '#ffb13d'), Math.sin(a) * 0.5, 0, Math.cos(a) * 0.5, fr);
    }
  } else if (st.crown === 'ribbon') {
    [-1, 1].forEach(s => add(M(K(0.14, 0.32, 12), '#ff4f7a'), s * 0.17, 3.42, -0.12).rotation.z = s * PI / 2);
    add(M(S(0.07, 10, 8), '#ff4f7a'), 0, 3.42, -0.12);
  }
  return g;
};

/* ---------- 공주 성 ---------- */
App.makeCastle = blank => {
  const g = new T.Group();
  const c = v => blank ? 0xffffff : v;
  const add = (m, x, y, z, part) => { g.add(at(m, x, y, z, part)); return m; };
  add(M(C(4.2, 4.4, 0.3, 40), c(0x9fe3b5)), 0, 0.15, 0, '땅');
  add(M(new T.BoxGeometry(4, 2, 2.4), c(0xfff0f7)), 0, 1.3, 0, '성벽');
  for (let i = 0; i < 6; i++) add(M(new T.BoxGeometry(0.38, 0.35, 0.38), c(0xfff0f7)), -1.5 + i * 0.6, 2.47, 1.0, '성벽');
  add(M(C(0.85, 0.85, 4.4, 26), c(0xffe3f1)), 0, 2.5, -0.5, '큰 탑');
  add(M(K(1.1, 1.8, 26), c(0xb38bff)), 0, 5.6, -0.5, '지붕');
  const flagShape = new T.Shape([new T.Vector2(0, 0), new T.Vector2(0.5, 0.15), new T.Vector2(0, 0.3)]);
  const flagGeo = new T.ExtrudeGeometry(flagShape, { depth: 0.03, bevelEnabled: false });
  const pole = (x, y, z) => {
    add(M(C(0.025, 0.025, 0.7, 6), 0xffffff), x, y, z);
    add(M(flagGeo, c(0xffd23f), { side: T.DoubleSide }), x + 0.02, y + 0.03, z, '깃발');
  };
  pole(0, 6.75, -0.5);
  [[-2, 1.2], [2, 1.2], [-2, -1.2], [2, -1.2]].forEach(([x, z]) => {
    add(M(C(0.55, 0.55, 3.2, 22), c(0xffd6ec)), x, 1.9, z, '탑');
    add(M(K(0.75, 1.4, 22), c(0xb38bff)), x, 4.2, z, '지붕');
    pole(x, 5.2, z);
    if (z > 0) add(M(C(0.18, 0.18, 0.08, 16), c(0x7cc8ff)), x, 2.6, z + 0.53, '창문').rotation.x = PI / 2;
  });
  add(M(C(0.22, 0.22, 0.08, 16), c(0x7cc8ff)), 0, 3.6, 0.36, '창문').rotation.x = PI / 2;
  [-1, 1].forEach(s => add(M(C(0.2, 0.2, 0.08, 16), c(0x7cc8ff)), s * 1.05, 1.55, 1.21, '창문').rotation.x = PI / 2);
  add(M(new T.BoxGeometry(0.9, 1.1, 0.12), c(0xff7eb6)), 0, 0.85, 1.22, '문');
  add(M(new T.CylinderGeometry(0.45, 0.45, 0.12, 20, 1, false, -PI / 2, PI), c(0xff7eb6)), 0, 1.4, 1.22, '문').rotation.x = -PI / 2;
  add(App.makeHeart(c(0xff5f9e)), 0, 2.05, 1.27, '하트').scale.setScalar(0.4);
  return g;
};

/* ---------- 디저트와 고추 ---------- */
App.makeCupcake = () => {
  const g = new T.Group();
  g.add(at(M(C(0.36, 0.26, 0.42, 16), 0x8fd3ff), 0, -0.15, 0));
  g.add(at(M(S(0.4), 0xff9ccf), 0, 0.12, 0)); g.children[1].scale.set(1, 0.75, 1);
  g.add(at(M(S(0.26), 0xffc2e2), 0, 0.33, 0)); g.children[2].scale.set(1, 0.8, 1);
  g.add(at(M(S(0.1), 0xff3d5a), 0, 0.53, 0));
  return g;
};
App.makeDonut = () => {
  const g = new T.Group();
  const b = M(new T.TorusGeometry(0.3, 0.17, 12, 24), 0xe8b07a); b.rotation.x = PI / 2; g.add(b);
  const i = M(new T.TorusGeometry(0.3, 0.175, 12, 24), 0xff8cc6); i.rotation.x = PI / 2; i.scale.set(1, 1, 0.6); i.position.y = 0.06; g.add(i);
  for (let k = 0; k < 9; k++) {
    const a = k / 9 * PI * 2, s = M(new T.BoxGeometry(0.12, 0.04, 0.04), App.RAINBOW[k % 6]);
    s.position.set(Math.cos(a) * 0.3, 0.17, Math.sin(a) * 0.3); s.rotation.y = a * 3; g.add(s);
  }
  return g;
};
App.makeCandy = () => {
  const g = new T.Group();
  g.add(M(S(0.26), 0xff6fae));
  const stripe = M(new T.TorusGeometry(0.26, 0.04, 8, 24), 0xffffff); stripe.rotation.y = PI / 2; g.add(stripe);
  [-1, 1].forEach(s => { const w = M(K(0.2, 0.32, 12), 0xffd6ec); w.position.x = s * 0.4; w.rotation.z = s * PI / 2; g.add(w); });
  return g;
};
App.makeStrawberry = () => {
  const g = new T.Group();
  const b = M(S(0.3), 0xff4d6d); b.scale.set(1, 1.2, 1); g.add(b);
  for (let i = 0; i < 5; i++) {
    const a = i / 5 * PI * 2, l = M(K(0.07, 0.26, 6), 0x4ccf73);
    l.position.set(Math.sin(a) * 0.12, 0.33, Math.cos(a) * 0.12); l.rotation.set(Math.cos(a) * 1.2, 0, -Math.sin(a) * 1.2); g.add(l);
  }
  for (let i = 0; i < 10; i++) {
    const a = i * 2.4, y = -0.2 + (i % 4) * 0.12, r = Math.sqrt(Math.max(0, 1 - (y / 0.36) ** 2)) * 0.3;
    g.add(at(M(S(0.025, 6, 4), 0xffe066), Math.sin(a) * r, y, Math.cos(a) * r));
  }
  return g;
};
App.makeIceCream = () => {
  const g = new T.Group();
  const c = M(K(0.25, 0.7, 16), 0xe9b872); c.rotation.x = PI; c.position.y = -0.32; g.add(c);
  g.add(at(M(S(0.27), 0x8ee8c8), 0, 0.08, 0));
  g.add(at(M(S(0.24), 0xff9ccf), 0, 0.36, 0));
  g.add(at(M(S(0.08), 0xff3d5a), 0, 0.6, 0));
  return g;
};
App.makeChili = () => {
  const g = new T.Group();
  const b = M(K(0.2, 0.9, 14), 0xe8312f); b.rotation.z = PI * 0.9; g.add(b);
  const st = M(C(0.04, 0.06, 0.2, 8), 0x3fae5a); st.position.set(-0.05, 0.5, 0); st.rotation.z = 0.4; g.add(st);
  [-1, 1].forEach(s => g.add(at(M(S(0.04, 8, 6), 0x2b1838), s * 0.07, 0.15, 0.15)));
  return g;
};

App.makeCrown = () => {
  const g = new T.Group(), gold = 0xffd23f;
  g.add(M(C(0.42, 0.38, 0.32, 24, true), gold, { side: T.DoubleSide }));
  for (let i = 0; i < 5; i++) {
    const a = i / 5 * PI * 2;
    g.add(at(M(K(0.1, 0.28, 8), gold), Math.sin(a) * 0.4, 0.28, Math.cos(a) * 0.4));
    g.add(at(M(S(0.06, 8, 6), App.RAINBOW[i]), Math.sin(a) * 0.4, 0.44, Math.cos(a) * 0.4));
  }
  g.add(at(M(S(0.09, 10, 8), 0xff5fa0), 0, 0, 0.42));
  return g;
};
App.makeFlower = () => {
  const g = new T.Group();
  for (let i = 0; i < 6; i++) {
    const a = i / 6 * PI * 2, p = M(S(0.17, 12, 10), 0xff8cc6);
    p.position.set(Math.cos(a) * 0.26, Math.sin(a) * 0.26, 0); p.scale.set(1, 1, 0.5); g.add(p);
  }
  g.add(at(M(S(0.15, 12, 10), 0xffd23f), 0, 0, 0.06));
  return g;
};
App.makeGem = () => {
  const m = M(new T.OctahedronGeometry(0.45, 0), 0x9b7bff, { emissive: new T.Color(0x2e1f70) });
  m.scale.set(1, 1.3, 1);
  return m;
};

/* ---------- 배경 소품 ---------- */
App.makeCloud = () => {
  const g = new T.Group();
  [[0, 0, 0, 0.8], [0.8, -0.1, 0, 0.6], [-0.8, -0.1, 0, 0.6], [0.4, 0.4, 0, 0.55], [-0.35, 0.35, 0.1, 0.5]]
    .forEach(([x, y, z, r]) => { const m = M(S(r, 16, 12), 0xffffff); m.castShadow = false; g.add(at(m, x, y, z)); });
  return g;
};
App.makeTree = (c = 0xffb3d6) => {
  const g = new T.Group();
  g.add(at(M(C(0.13, 0.18, 1.2, 10), 0xc08a5a), 0, 0.6, 0));
  [[0, 1.6, 0, 0.7], [0.45, 1.35, 0.1, 0.45], [-0.45, 1.4, -0.1, 0.5], [0, 2.1, 0, 0.45]]
    .forEach(([x, y, z, r]) => g.add(at(M(S(r, 16, 12), c), x, y, z)));
  return g;
};
App.makeRainbow = (R = 3) => {
  const g = new T.Group();
  App.RAINBOW.forEach((c, i) => g.add(M(new T.TorusGeometry(R - i * 0.22, 0.12, 8, 56, PI), c)));
  g.children.forEach(m => { m.castShadow = false; });
  return g;
};

/* 색칠공부 테두리선 */
App.outline = (root, k = 1.05) => {
  const mat = new T.MeshBasicMaterial({ color: 0x5a2d5f, side: T.BackSide });
  const list = [];
  root.traverse(o => { if (o.isMesh && o.userData.part) list.push(o); });
  list.forEach(o => {
    const l = new T.Mesh(o.geometry, mat);
    l.scale.setScalar(k); l.raycast = () => {};
    o.add(l);
  });
};
}
