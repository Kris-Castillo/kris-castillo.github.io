// The block castle (Castillo). Edit the boxes below to change its shape.
window.CastleScene = function (canvas, cursor, phone) {
  const T = THREE, W = 0, G = 1, D = 2, BLUE = 3, COL = ['#dfe1e4', '#8f959d', '#16181c', '#2f86f0'].map(c => new T.Color(c));
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), out = t => 1 - Math.pow(1 - t, 4);
  let seed = 11; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const list = [], box = (x, y, z, w, h, d, c = W) => list.push({ p: [x, y + h / 2, z], s: [w, h, d], c });
  // Kris's own design: a square wall, corner blocks, one tall keep and a blue door
  box(0, 0, 3.56, 1.5, 1.62, .16, BLUE);                                            // the door: the header cursor, always first
  for (const s of [-1, 1]) { box(s * 1.75, 0, 2.65, 3.5, 2, 1.7); box(s * 2.65, 0, 0, 1.7, 2, 3.6); }  // front and side walls
  box(0, 0, -2.65, 7, 2, 1.7);                                                      // back wall
  for (const x of [-1, 1]) for (const z of [-1, 1]) box(x * 2.6, 2, z * 2.6, 1.8, 1.5, 1.8);  // corner blocks
  box(0, 2, 2.7, 1.5, 1.05, 1.6);                                                   // block over the door
  box(.1, 0, -.1, 3, 2.7, 3); box(.1, 2.7, -.1, 3, 2.6, 3);                          // the keep
  const KEEP = list.length - 1;                                                     // its top block has the window cut into it
  box(-1.55, 0, -.75, 1, 4.3, 1.7);                                                 // step beside it
  for (const x of [-1, 1]) for (const z of [-1, 1]) box(.1 + x * .95, 5.3, -.1 + z * .95, 1.1, .95, 1.1);
  const N = list.length;

  let R; try { R = new T.WebGLRenderer({ canvas, antialias: true, alpha: true }); } catch (e) { return null; }
  R.shadowMap.enabled = true; R.shadowMap.type = T.PCFShadowMap; R.shadowMap.autoUpdate = false; R.setClearColor(0, 0);
  const S = new T.Scene(), cam = new T.PerspectiveCamera(26, 1, .1, 300);
  S.environment = new T.PMREMGenerator(R).fromScene(new T.RoomEnvironment(), .04).texture; S.environmentIntensity = .4;
  S.add(new T.HemisphereLight('#fff', '#6d7178', .5));
  const sun = new T.DirectionalLight('#fff', 2.1); sun.position.set(9, 16, 12); sun.castShadow = true; sun.shadow.mapSize.setScalar(phone ? 1024 : 2048); sun.shadow.bias = -.0004; sun.shadow.normalBias = .04;
  Object.assign(sun.shadow.camera, { left: -13, right: 13, top: 13, bottom: -13, far: 60 }); S.add(sun);
  const floorM = new T.ShadowMaterial({ opacity: .4 }), floor = new T.Mesh(new T.PlaneGeometry(200, 200), floorM); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; S.add(floor);
  const glow = new T.PointLight('#4d9bff', 0, 7, 1.6); S.add(glow);
  const mat = new T.MeshStandardMaterial({ roughness: .55 }), ROUND = .035, geo = new T.RoundedBoxGeometry(1, 1, 1, 3, ROUND);
  // keeps the rounded corners the same size however a block is stretched
  mat.onBeforeCompile = sh => { sh.vertexShader = sh.vertexShader
    .replace('#include <beginnormal_vertex>', 'vec3 bs = vec3(length(instanceMatrix[0].xyz), length(instanceMatrix[1].xyz), length(instanceMatrix[2].xyz)); vec3 objectNormal = normal * bs;')
    .replace('#include <begin_vertex>', `float br = min(${ROUND}, min(bs.x, min(bs.y, bs.z)) * .4); vec3 core = clamp(position, -${.5 - ROUND}, ${.5 - ROUND}); vec3 off = (position - core) / ${ROUND}; vec3 transformed = (sign(core) * (bs * .5 - br) + off * br) / bs;`); };
  const mesh = new T.InstancedMesh(geo, mat, N); mesh.castShadow = mesh.receiveShadow = true; mesh.frustumCulled = false; S.add(mesh);
  const blue = new T.Mesh(geo, new T.MeshBasicMaterial({ color: COL[BLUE], toneMapped: false })); S.add(blue);
  const c = new T.Color(); list.forEach((b, i) => { mesh.setColorAt(i, COL[b.c]); b.d = rnd(); b.a = new T.Vector3(rnd() - .5, rnd() - .5, rnd() - .5).normalize(); b.push = 0; });
  // the window: a hole cut in the keep's front, with real depth and a pane set at the back
  const WIN = { w: .72, h: 1.15, y: .075, deep: .55 }, keepM = new T.MeshStandardMaterial({ roughness: .55 }), DARK = new T.Color('#121417'), GLOW = new T.Color('#f4f8ff');
  keepM.onBeforeCompile = sh => {
    sh.vertexShader = sh.vertexShader.replace('void main() {', 'varying vec3 vCut; void main() { vCut = position;');
    sh.fragmentShader = sh.fragmentShader.replace('void main() {', `varying vec3 vCut; void main() { if (vCut.z > 1.4 && abs(vCut.x) < ${WIN.w / 2} && abs(vCut.y - ${WIN.y}) < ${WIN.h / 2}) discard;`); };
  const keep = new T.Mesh(new T.RoundedBoxGeometry(3, 2.6, 3, 3, ROUND), keepM); keep.castShadow = keep.receiveShadow = true; S.add(keep);
  const inner = new T.Mesh(new T.RoundedBoxGeometry(WIN.w, WIN.h, WIN.deep, 1, .0005), new T.MeshStandardMaterial({ roughness: .7, side: 1 })); inner.position.set(0, WIN.y, 1.5 - WIN.deep / 2); keep.add(inner);
  const pane = new T.Mesh(new T.RoundedBoxGeometry(WIN.w, WIN.h, .02, 1, .0005), new T.MeshBasicMaterial({ toneMapped: false })); pane.position.set(0, WIN.y, 1.5 - WIN.deep + .02); keep.add(pane);

  let vw, vh, sr; const o = new T.Object3D(), q = new T.Quaternion(), v = new T.Vector3(), v2 = new T.Vector3(), ray = new T.Raycaster(), ptr = new T.Vector2(9, 9), mid = new T.Vector3(0, 2.5, 0);
  let posed = null;
  const resize = () => { const w = canvas.clientWidth, h = canvas.clientHeight; if (w === vw && h === vh) return; vw = w; vh = h; R.setPixelRatio(Math.min(devicePixelRatio || 1, phone ? 1.5 : 1.75)); R.setSize(vw, vh, false); };
  // slot: the box on the page it sits in. intro 0..1 drops the blocks in. p 0..1 pulls it apart.
  // fly 0..1 moves the header cursor to the door. power 0..1 lights the castle up.
  function render({ slot, intro = 1, p = 0, fly = 1, power = 0, turn = 0 }, time, dt, calm, light) {
    // positions are measured from the canvas, which scrolls with the page on phones
    const cr = canvas.getBoundingClientRect(), box = slot.getBoundingClientRect(); sr = { left: box.left - cr.left, top: box.top - cr.top, width: box.width, height: box.height }; let moving = false;
    const az = .42 + p * .75 * (turn || 1) + (calm ? 0 : Math.sin(time * .35) * .05), el = .36 + p * .1, wide = 10.6, fit = Math.min(sr.width / wide, sr.height / 9.4);
    const d = vh / fit / (2 * Math.tan(cam.fov * Math.PI / 360));
    cam.aspect = vw / vh; cam.position.set(mid.x + Math.sin(az) * Math.cos(el) * d, mid.y + Math.sin(el) * d, mid.z + Math.cos(az) * Math.cos(el) * d); cam.lookAt(mid);
    cam.setViewOffset(vw, vh, vw / 2 - (sr.left + sr.width / 2), vh / 2 - (sr.top + sr.height / 2), vw, vh); cam.updateMatrixWorld();
    mat.color.set(light ? '#dde0e5' : '#ffffff'); keepM.color.copy(COL[W]).multiply(mat.color); inner.material.color.copy(keepM.color).multiplyScalar(.8); inner.material.emissive.copy(GLOW).multiplyScalar(power * .3); pane.material.color.copy(DARK).lerp(GLOW, power); sun.intensity = 1.75 - power * (light ? .25 : .6); S.environmentIntensity = .4 - power * (light ? .04 : .1); floorM.opacity = (light ? .3 : .45) * (1 - p); ray.setFromCamera(ptr, cam);
    const spread = p * p * (3 - 2 * p);
    list.forEach((b, i) => {
      let [x, y, z] = b.p; q.identity();
      if (spread) { x += x * spread * .5; y += (y - 1) * spread * .7 + b.d * spread * 1.2; z += z * spread * .9; q.setFromAxisAngle(b.a, spread * .5); }
      if (intro < 1) {
        if (i) { const g = out(clamp((intro - (y / 6 * .5 + b.d * .14)) / .3)); y += (1 - g) * (9 + b.d * 7); x += (1 - g) * b.a.x * 5; z += (1 - g) * b.a.z * 5; q.multiply(o.quaternion.setFromAxisAngle(b.a, (1 - g) * 2)); if (g <= 0) y += 60; }
        }
        if (!i && fly < 1) { // the header cursor flies down and lands as the door
          const r = cursor.getBoundingClientRect(), t = fly, g = t < .5 ? 4 * t * t * t : 1 - Math.pow(2 - 2 * t, 3) / 2;
          v.set((r.left - cr.left + r.width / 2) / vw * 2 - 1, 1 - (r.top - cr.top + r.height / 2) / vh * 2, .5).unproject(cam).sub(cam.position).normalize().multiplyScalar(d * .8).add(cam.position);
          x = v.x + (x - v.x) * g; y = v.y + (y - v.y) * g + Math.sin(g * Math.PI) * 1.2; z = v.z + (z - v.z) * g;
        }
      let want = 0; if (!calm && ptr.x < 5 && intro >= 1) { const r2 = ray.ray.distanceSqToPoint(v.set(x, y, z)); want = r2 < 2.6 ? (1 - r2 / 2.6) ** 2 : 0; }
      b.push += (want - b.push) * Math.min(1, dt * (want > b.push ? 9 : 2.6));
      if (b.push > .002) { moving = true; ray.ray.closestPointToPoint(v.set(x, y, z), v2); v.sub(v2).normalize(); x += v.x * b.push * .5; y += v.y * b.push * .4; z += v.z * b.push * .5 + b.push * .3; }
      o.position.set(x, y, z); o.quaternion.copy(q); o.scale.set(...b.s); if (!i) { const g = .38 + .62 * clamp((fly - .35) / .65); o.scale.set(b.s[0] * g, b.s[1] * g, b.s[2]); }
      if (!i) { blue.position.copy(o.position); blue.quaternion.copy(q); blue.scale.copy(o.scale); const beat = calm || fly < 1 || power > .1 ? 1 : clamp(.5 + Math.sin(time * 2.6) * 1.6), on = beat; blue.material.color.copy(COL[BLUE]).multiplyScalar(.65 + .5 * on); glow.position.set(x, y, z + .9); glow.intensity = fly > 0 ? 6 * on : 0; o.scale.setScalar(.0001); }
      if (i === KEEP) { keep.position.copy(o.position); keep.quaternion.copy(q); o.scale.setScalar(.0001); }
      o.updateMatrix(); mesh.setMatrixAt(i, o.matrix);
    });
    // shadows are only redrawn while blocks are moving
    const pose = intro + '|' + fly + '|' + spread; if (moving || pose !== posed) { R.shadowMap.needsUpdate = true; posed = moving ? null : pose; }
    mesh.instanceMatrix.needsUpdate = true; blue.visible = fly > 0; R.render(S, cam);
  }
  resize(); return { render, resize, pointer: (x, y) => ptr.set(x, y) };
};
