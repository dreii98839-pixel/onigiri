// Wet pet after a shower, a towel to dry it, and mold with stink when it is very dirty.
// Load after bars.js in pet.html.
(() => {
  const MOLDY = 30, VERY_MOLDY = 15;          // clean bar levels
  const DRY_ALONE_MS = 120000;                // left alone, the pet drips dry in 2 minutes

  // [x, y, size] — on the head, and on the body
  const MOLD = [[-.1, .07, .03], [.085, .1, .024], [.135, -.085, .026], [-.045, -.215, .022], [-.135, -.075, .022], [.03, .16, .028], [.05, -.25, .018]];
  const DROPS = [[-.07, .14], [.1, .06], [-.14, -.02], [.035, .1], [.145, -.08], [-.1, -.1], [.0, .2], [-.03, -.2], [.06, -.24], [-.05, .03], [.06, -.075], [-.12, .08]];
  const HEAD = -.14;                          // below this height it is the body

  function build() {
    const { front } = pet.userData;
    const paint = (color, more) => new THREE.MeshStandardMaterial({ color, roughness: .8, side: THREE.DoubleSide, ...more });
    const surface = (x, y) => y > HEAD ? front(x, y) : .086;
    const add = (parent, geo, material, x, y, z) => { const o = new THREE.Mesh(geo, material); o.position.set(x, y, z); parent.add(o); return o; };
    const ball = r => new THREE.SphereGeometry(r, 14, 10);
    const group = () => { const g = new THREE.Group(); pet.add(g); return g; };

    // fuzzy patches: a few flat blobs with darker and lighter specks
    const greens = ['#7c9a4a', '#5f7d3a', '#9ab565'].map(c => paint(c));
    const mold = MOLD.map(([x, y, size], n) => {
      const g = group(), z = surface(x, y);
      g.position.set(x, y, z);
      for (let i = 0; i < 9; i++) {
        const a = i * 2.4 + n, far = size * (i ? .35 + (i % 3) * .3 : 0), r = size * (i ? .34 + (i % 4) * .07 : .65);
        add(g, ball(r), greens[i % 3], Math.cos(a) * far, Math.sin(a) * far, .002 + (i % 3) * .002).scale.set(1, .9, .35);
      }
      for (let i = 0; i < 5; i++) add(g, ball(size * .09), greens[1], Math.cos(i * 1.9) * size * .5, Math.sin(i * 1.9) * size * .5, .012);
      return g;
    });

    // three wavy stink lines above the head
    const smell = paint('#a9c46a', { transparent: true, opacity: .8 });
    const stink = [-.13, 0, .13].map((x, n) => {
      const g = group(), points = [], faces = [];
      for (let i = 0; i <= 20; i++) {
        const y = i / 20 * .13, wave = Math.sin(i / 20 * Math.PI * 2.4 + n) * .022, thin = .009 * Math.sin((i + 1) / 22 * Math.PI);
        points.push([wave - thin, y, 0], [wave + thin, y, 0]);
        if (i) { const a = i * 2 - 2; faces.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
      }
      add(g, mesh(THREE, { points, faces }), smell, 0, 0, 0);
      g.userData = { x, y: n === 1 ? .31 : .23 };
      g.position.set(x, g.userData.y, .06);
      return g;
    });
    const fly = paint('#2b2b2b'), wing = paint('#eef6ff', { transparent: true, opacity: .8 });
    const flies = [0, 1].map(() => {
      const g = group();
      add(g, ball(.011), fly, 0, 0, 0).scale.set(1.3, 1, 1);
      for (const s of [-1, 1]) add(g, ball(.009), wing, s * .008, .011, 0).scale.set(.8, 1.2, .3);
      return g;
    });

    // water: beads sitting on the pet, and drips falling off it
    const water = paint('#8fcdf5', { transparent: true, opacity: .85, roughness: .15 }), shine = paint('#ffffff');
    const bead = (g, size) => {
      add(g, ball(size), water, 0, 0, 0).scale.set(1, 1.3, .55);
      add(g, new THREE.ConeGeometry(size * .72, size * 1.3, 12), water, 0, size * 1.35, 0).scale.z = .55;
      add(g, ball(size * .26), shine, -size * .3, size * .2, size * .55);
    };
    const beads = DROPS.map(([x, y], n) => {
      const g = group();
      g.position.set(x, y, surface(x, y) + .008);
      bead(g, .012 + (n % 3) * .003);
      return g;
    });
    const drips = [[-.16, -.09], [.16, -.1], [-.06, -.28], [.07, -.29], [0, -.12]].map(([x, y], n) => {
      const g = group();
      g.userData = { x, y, offset: n / 5 };
      g.position.set(x, y, .15);
      bead(g, .011);
      return g;
    });
    [...stink, ...flies].forEach(g => g.children.forEach(o => o.raycast = () => {}));
    return { mold, stink, flies, beads, drips };
  }

  // ---- how dirty and how wet ----
  let showering = false, last = performance.now(), dried = 0;
  save.wet ??= 0;
  const inBath = () => $('stage').classList.contains('bath');

  const render = view.render.bind(view);
  view.render = (world, camera) => {
    const u = pet.userData, kit = u.care || (u.care = build()), now = performance.now(), s = now / 1000;
    const dt = Math.min(.1, (now - last) / 1000); last = now;
    if (showering) save.wet = 100;
    else if (save.wet > 0) save.wet = Math.max(0, save.wet - dt * 100000 / DRY_ALONE_MS);

    const dirt = save.wet ? 0 : save.clean < VERY_MOLDY ? 2 : save.clean < MOLDY ? 1 : 0;
    kit.mold.forEach((o, i) => o.visible = dirt === 2 || (dirt === 1 && i < 3));
    kit.stink.forEach((o, i) => {
      o.visible = dirt === 2 || (dirt === 1 && i !== 1);
      o.position.set(o.userData.x + Math.sin(s * 2 + i) * .012, o.userData.y + (s * .05 + i * .3) % .05, .06);
    });
    kit.flies.forEach((o, i) => {
      o.visible = dirt === 2;
      const a = s * (2.6 + i) + i * 3;
      o.position.set(Math.cos(a) * .22, .14 + Math.sin(a * 1.7) * .06 - i * .1, .1 + Math.sin(a) * .1);
    });
    const beads = Math.ceil(save.wet / 100 * kit.beads.length);
    kit.beads.forEach((o, i) => o.visible = i < beads);
    kit.drips.forEach((o, i) => {
      const k = (s * .9 + o.userData.offset) % 1;
      o.visible = save.wet > 40 && !(showering && i === 4);
      o.position.set(o.userData.x, o.userData.y - k * k * .14, .15);
      o.scale.setScalar(1 - k * .5);
    });
    towel.hidden = !inBath();                  // the towel stays in the bathroom
    render(world, camera);
  };

  // ---- the towel: drag it over the pet to dry it ----
  const art = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 80 92'><path d='M8 10Q40 2 72 10L70 74Q40 82 10 74Z' fill='#fff3da' stroke='#c63d5a' stroke-width='3.5' stroke-linejoin='round'/><path d='M10 56Q40 64 70 56M10 66Q40 74 70 66' fill='none' stroke='#c63d5a' stroke-width='5'/><path d='M10 22Q40 15 70 22' fill='none' stroke='#f28ba0' stroke-width='4'/><path d='M14 77v9M24 79v9M34 80v9M46 80v9M56 79v9M66 77v9' stroke='#c63d5a' stroke-width='3' stroke-linecap='round'/></svg>`;
  const style = document.createElement('style');
  style.textContent = `
    #stage .decor.towel { display: none }           /* the towel you can pick up takes its place */
    #dry { position: absolute; left: 3%; top: 40%; width: 70px; height: 82px; padding: 0; border: 0; border-radius: 0; z-index: 4; box-shadow: none;
      background: url("data:image/svg+xml,${encodeURIComponent(art)}") center / contain no-repeat; filter: drop-shadow(0 4px 4px #0004); touch-action: none; cursor: grab }
    #dry:active { transform: none; box-shadow: none }
    #dry.held { scale: 1.2; rotate: 10deg; cursor: grabbing }
    #dry[hidden] { display: none }`;
  document.head.appendChild(style);
  const towel = document.createElement('button');
  towel.id = 'dry'; towel.hidden = true; towel.setAttribute('aria-label', 'Towel: drag it over your pet to dry it');
  $('stage').appendChild(towel);

  // is this spot (pixels inside the pet box) on the pet?
  function onPet(x, y) {
    const h = $('stage').clientHeight, w = $('stage').clientWidth;
    const at = v => (1 - new THREE.Vector3(0, v, .14).project(cam).y) / 2 * h;
    const top = at(.31), bottom = at(-.3), ry = (bottom - top) / 2;
    return ((x - w / 2) / (ry * .85)) ** 2 + ((y - top - ry) / ry) ** 2 <= 1;
  }
  let held = null;
  towel.onpointerdown = e => {
    e.preventDefault(); wake();
    towel.setPointerCapture(e.pointerId);
    const box = towel.getBoundingClientRect();
    held = { x: e.clientX, y: e.clientY, lastX: e.clientX, lastY: e.clientY, dx: e.clientX - box.left - box.width / 2, dy: e.clientY - box.top - box.height / 2 };
    towel.classList.add('held');
    $('say').textContent = save.wet > 0 ? 'Dry me please!' : 'I am already dry!';
  };
  towel.onpointermove = e => {
    if (!held) return;
    touched = performance.now(); asleep = false;
    towel.style.translate = `${e.clientX - held.x}px ${e.clientY - held.y}px`;
    const moved = Math.hypot(e.clientX - held.lastX, e.clientY - held.lastY);
    held.lastX = e.clientX; held.lastY = e.clientY;
    const stage = $('stage').getBoundingClientRect();
    if (!onPet(e.clientX - held.dx - stage.left, e.clientY - held.dy - stage.top) || save.wet <= 0) return;
    save.wet = Math.max(0, save.wet - moved * .12);              // about a few good rubs
    if (now() - dried > 450) { dried = now(); $('say').textContent = 'Rub rub!'; beep(500, 620); }
    if (save.wet === 0) {
      release(); $('say').textContent = 'All dry and cozy!';
      beep(523, 659, 784, 1047); burst(['✨', '💗'], 12); show();
    }
  };
  const now = () => performance.now();
  function release() { held = null; towel.style.translate = ''; towel.classList.remove('held'); }
  towel.onpointerup = towel.onpointercancel = towel.onlostpointercapture = () => { if (held) { release(); show(); } };

  $('shower').addEventListener('pointerdown', () => { showering = true; });
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture'])
    $('shower').addEventListener(type, () => { if (showering) { showering = false; save.wet = 100; show(); $('say').textContent = 'Brr, I am wet! Use the towel.'; } });
  $('back').addEventListener('click', () => { showering = false; });
})();
