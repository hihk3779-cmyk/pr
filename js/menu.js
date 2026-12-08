/* 첫 화면: 구름 섬 위의 날개 유니콘과 공주 성 */
{
const T = THREE;
const G = { title: '반짝반짝 담희 공주 놀이터' };
const sc = G.scene = App.makeScene('#ffc6e3', '#cfe8ff');
const cam = G.camera = App.cam(42);

const island = new T.Group(); sc.add(island);
const ground = App.mesh(new T.CylinderGeometry(6.5, 5.2, 1, 48), 0xb5efc8); ground.position.y = -0.5; island.add(ground);
const under = App.makeCloud(); under.scale.set(5, 1.4, 4); under.position.y = -2.1; island.add(under);

const castle = App.makeCastle(false); castle.scale.setScalar(0.72); castle.position.set(-1.8, 0, -2.4); island.add(castle);
const uni = App.makeUnicorn({ wings: true }); uni.scale.setScalar(0.72); uni.position.set(1.8, 0, 1.2); uni.rotation.y = -0.6; island.add(uni);
const rb = App.makeRainbow(6.2); rb.position.set(0, 0, -4.5); island.add(rb);
[[4.5, -1.5, 0xffb3d6], [-4.6, 1.2, 0xc9b6ff], [3.4, 3.4, 0x9fe3c0], [-3.2, -3.8, 0xffd27a]].forEach(([x, z, c]) => {
  const t = App.makeTree(c); t.position.set(x, 0, z); t.scale.setScalar(0.9); island.add(t);
});

const floaters = [];
for (let i = 0; i < 16; i++) {
  const m = i % 2 ? App.makeHeart(App.RAINBOW[i % 6]) : App.makeStar(0xffd23f);
  m.scale.setScalar(0.35 + Math.random() * 0.25);
  const a = i / 16 * Math.PI * 2, r = 7 + Math.random() * 3;
  m.userData.base = new T.Vector3(Math.cos(a) * r, 2 + Math.random() * 5, Math.sin(a) * r);
  m.userData.ph = Math.random() * 6;
  sc.add(m); floaters.push(m);
}
const clouds = [];
for (let i = 0; i < 5; i++) {
  const c = App.makeCloud(); const a = i / 5 * Math.PI * 2;
  c.position.set(Math.cos(a) * 16, 7 + (i % 2) * 2, Math.sin(a) * 16); c.scale.setScalar(1.3);
  sc.add(c); clouds.push(c);
}

let dist = 15;
G.onResize = asp => { dist = asp < 1 ? 15 / Math.max(asp, 0.5) * 0.8 : 15; };
G.update = (dt, t) => {
  const a = t * 0.12;
  cam.position.set(Math.sin(a) * dist, 7.5, Math.cos(a) * dist);
  cam.lookAt(0, -0.6, 0);
  uni.position.y = Math.abs(Math.sin(t * 2.2)) * 0.35;
  uni.userData.wings.forEach(w => { w.rotation.z = w.userData.side * Math.sin(t * 7) * 0.25; });
  floaters.forEach(m => {
    const u = m.userData;
    m.position.set(u.base.x, u.base.y + Math.sin(t * 1.5 + u.ph) * 0.4, u.base.z);
    m.rotation.y = t + u.ph;
  });
  clouds.forEach((c, i) => { c.position.y = 7 + (i % 2) * 2 + Math.sin(t + i) * 0.3; });
};
App.games.menu = G;
}
