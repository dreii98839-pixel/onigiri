// EXP, Hunger and Clean bars. Load this after the main script in pet.html.
(() => {
  const FOOD = 35;                 // hunger gained per meal
  const HUNGER_MS = 3 * 60000;     // lose 1% hunger every 3 minutes
  const CLEAN_MS = 6 * 60000;      // lose 1% clean every 6 minutes

  const style = document.createElement('style');
  style.textContent = `
    #track, #xp { display: none }
    .stat { display: grid; grid-template-columns: 82px 1fr 46px; align-items: center; gap: 8px; margin-top: 6px; font-size: 13px; text-align: left }
    .stat div { height: 12px; background: #8884; border-radius: 99px; overflow: hidden }
    .stat i { display: block; height: 100%; border-radius: 99px; transition: width .6s }
    .stat b { font-weight: 400; text-align: right }`;
  document.head.appendChild(style);

  const rows = {};
  const box = document.createElement('div');
  for (const [key, label] of [['exp', '⭐ EXP'], ['hunger', '🍙 Hunger'], ['clean', '🚿 Clean']]) {
    const row = document.createElement('div');
    row.className = 'stat';
    row.innerHTML = `<span>${label}</span><div role="progressbar" aria-label="${key}"><i></i></div><b></b>`;
    box.appendChild(row);
    rows[key] = row;
  }
  $('track').before(box);

  save.hunger ??= 60;
  save.clean ??= 100;
  save.hungerAt ??= Date.now();
  save.cleanAt ??= Date.now();

  // Drain the bars for the time that passed, even while the game was closed
  function drain(key, every) {
    const lost = Math.floor((Date.now() - save[key + 'At']) / every);
    if (lost > 0) {
      save[key] = Math.max(0, save[key] - lost);
      save[key + 'At'] += lost * every;
    }
  }

  function set(key, percent, text, color) {
    const fill = rows[key].querySelector('i');
    fill.style.width = percent + '%';
    fill.style.background = color;
    rows[key].querySelector('b').textContent = text;
    rows[key].querySelector('div').setAttribute('aria-valuenow', Math.round(percent));
  }

  function draw() {
    const xp = save.xp % 30;
    set('exp', xp / 30 * 100, xp + '/30', 'linear-gradient(90deg, #c63d5a, #ff9a76)');
    set('hunger', save.hunger, save.hunger + '%', save.hunger < 25 ? '#d9364f' : '#f59b38');
    set('clean', save.clean, Math.round(save.clean) + '%', save.clean < 25 ? '#d9364f' : '#3fb2e8');
  }

  // Redraw whenever the game updates itself
  const oldShow = show;
  show = function () {
    drain('hunger', HUNGER_MS);
    drain('clean', CLEAN_MS);
    oldShow();
    draw();
  };

  // Feeding: add hunger only if a food was really eaten
  const oldFeed = $('feed').onclick;
  $('feed').onclick = function (e) {
    drain('hunger', HUNGER_MS);
    const before = save.food;
    oldFeed.call(this, e);
    if (save.food < before) {
      save.hunger = Math.min(100, save.hunger + FOOD);
      show();
    }
  };

  // Bathroom: tiled wall, 3D bathtub and a hold-to-shower button
  style.textContent += `
    #stage.bath { background: linear-gradient(transparent 72%, #5d93a8 72%),
      repeating-linear-gradient(0deg, transparent 0 42px, #fff 42px 45px),
      repeating-linear-gradient(90deg, #bfe5ee 0 42px, #fff 42px 45px) }
    .decor { display: none; position: absolute; pointer-events: none }
    #stage.bath .decor { display: block }
    .mirror { left: 5%; top: 6%; width: 21%; height: 26%; border: 6px solid #9a6a43; border-radius: 50%; background: linear-gradient(135deg, #eefaff, #9fcbe0) }
    .towel { left: 4%; top: 41%; width: 13%; height: 23%; border-top: 8px solid #9a6a43; border-radius: 4px 4px 12px 12px; background: #f28ba0 }
    #bathbar { display: flex; justify-content: center; align-items: center; gap: 16px }
    #bathbar button { width: 82px; height: 82px; padding: 4px; border: 4px solid #fff; border-radius: 50%; font-size: 12px; flex: none }
    #bathbar #shower { width: 104px; height: 104px; font-size: 13px }
    #bathbar[hidden] { display: none }
    #bathbar #shower { background: #3fb2e8; color: #fff }`;

  const mat = color => new THREE.MeshStandardMaterial({ color, roughness: .5, side: THREE.DoubleSide });
  const add = (group, geo, color, x = 0, y = 0, z = 0) => {
    const o = new THREE.Mesh(geo, mat(color));
    o.position.set(x, y, z); group.add(o); return o;
  };
  const ball = r => new THREE.SphereGeometry(r, 20, 14);
  for (const name of ['mirror', 'towel']) {
    const d = document.createElement('span');
    d.className = 'decor ' + name;
    $('stage').prepend(d);
  }
  const bathroom = new THREE.Group(), tub = new THREE.Group(), foam = new THREE.Group(), water = new THREE.Group();
  tub.scale.x = 1.08; bathroom.add(tub, foam, water); bathroom.visible = water.visible = false; scene.add(bathroom);

  // tub
  const shape = [[0, -.385], [.2, -.385], [.25, -.36], [.28, -.2]].map(([r, y]) => new THREE.Vector2(r, y));
  add(tub, new THREE.LatheGeometry(shape, 48), '#f4f4f4').scale.z = .62;
  const rim = add(tub, new THREE.TorusGeometry(.28, .018, 12, 64), '#dbe3e8', 0, -.2);
  rim.rotation.x = Math.PI / 2; rim.scale.y = .62;
  for (const x of [-.17, .17]) add(tub, ball(.028), '#d9a93a', x, -.385, .1);
  // bubbles on the rim
  [-.21, -.16, -.1, .09, .15, .2].forEach((x, i) =>
    add(tub, ball(.022 + (i % 3) * .008), '#ffffff', x, -.19, .62 * Math.sqrt(.28 * .28 - x * x)));
  // foam on the head, grows while showering
  [[-.07, .17, .045], [-.012, .2, .05], [.05, .18, .042], [-.11, .08, .03], [.11, .085, .026]].forEach(([x, y, r]) =>
    add(foam, ball(r), '#ffffff', x, y, .13));
  // shower pipe and head
  add(bathroom, new THREE.CylinderGeometry(.01, .01, .6, 12), '#8fa3ad', .335, .04, -.05);
  add(bathroom, new THREE.CylinderGeometry(.01, .01, .155, 12), '#8fa3ad', .258, .34, -.05).rotation.z = Math.PI / 2;
  add(bathroom, new THREE.ConeGeometry(.055, .06, 24), '#aebfc7', .17, .32, -.02).rotation.z = -.5;
  const drops = Array.from({ length: 45 }, (_, i) => {
    const d = add(water, ball(.008), '#3f9fe0');
    d.scale.y = 2.2;
    d.userData = { offset: i / 45, x: Math.random() * .2 - .12, z: Math.random() * .16 - .03 };
    return d;
  });

  const nav = document.querySelector('nav');
  const bar = document.createElement('div');
  bar.id = 'bathbar'; bar.hidden = true;
  bar.innerHTML = '<button id="back">⬅<br>Back</button><button id="shower">🚿<br>Hold to shower</button>';
  nav.after(bar);

  let showering = false, last = 0;
  function frame(now) {
    if (!bathroom.visible) return;
    const dt = Math.min((now - last) / 1000, .1);
    last = now;
    water.visible = showering;
    if (showering) {
      touched = now; asleep = false;
      drops.forEach(d => {
        const k = (now / 700 + d.userData.offset) % 1;
        d.position.set(.16 + (d.userData.x - .12) * k, .29 - .47 * k * k, d.userData.z + .1 * k);
      });
      if (save.clean < 100) {
        save.clean = Math.min(100, save.clean + dt * 20);
        save.cleanAt = Date.now();
        if (save.clean === 100) { $('say').textContent = 'All clean!'; beep(523, 659, 784); burst(['✨'], 10); }
        show();
      }
    }
    foam.visible = foam.scale.x > .1;
    const size = showering ? Math.min(1, foam.scale.x + dt) : Math.max(.01, foam.scale.x - dt * .4);
    foam.scale.set(size, size, 1);
    requestAnimationFrame(frame);
  }

  function bathe(on) {
    showering = false;
    bathroom.visible = on; room.visible = shadow.visible = !on;
    $('stage').classList.toggle('bath', on);
    nav.hidden = on; bar.hidden = !on;
    $('say').textContent = on ? 'Bath time!' : 'Tap your pet!';
    if (on) { foam.scale.set(.01, .01, 1); last = performance.now(); requestAnimationFrame(frame); }
  }

  const bath = document.createElement('button');
  bath.textContent = '🛁 Bathroom';
  bath.style.touchAction = 'manipulation';
  bath.onclick = () => { wake(); bathe(true); };
  $('feed').after(bath);
  $('back').onclick = () => bathe(false);

  const stopShower = () => { showering = false; };
  $('shower').onpointerdown = e => {
    e.preventDefault(); wake(); showering = true;
    $('shower').setPointerCapture(e.pointerId);
    $('say').textContent = 'Splish splash!';
  };
  $('shower').onpointerup = $('shower').onpointercancel = $('shower').onlostpointercapture = stopShower;

  show();
  setInterval(show, 60000);
})();

// Bigger pet box: tighten the space around it
(() => {
  const style = document.createElement('style');
  style.textContent = `
    main { gap: 5px; padding: calc(6px + env(safe-area-inset-top)) 8px calc(6px + env(safe-area-inset-bottom)) }
    header { padding: 6px 14px }
    .stat { margin-top: 2px }
    .stat div { height: 10px }
    #say { padding: 5px 14px }
    #wheel:not([hidden]) { padding-top: 15px; padding-bottom: 15px }`;
  document.head.appendChild(style);
})();

// Keep the pet the size it was before the box grew
(() => {
  const size = (w, h) => h / Math.max(1.45, 1.05 * h / w);
  const render = view.render.bind(view);
  view.render = (world, camera) => {
    const w = $('stage').clientWidth, h = $('stage').clientHeight;
    const zoom = size(w - 16, h - 105) / size(w, h);
    if (Math.abs(camera.zoom - zoom) > .001) { camera.zoom = zoom; camera.updateProjectionMatrix(); }
    render(world, camera);
  };
})();

// Facial expressions: happy, surprised, angry, hungry and dirty
(() => {
  const ink = new THREE.MeshStandardMaterial({ color: '#2a1410', side: THREE.DoubleSide });
  function makeFace() {
    const { front } = pet.userData, g = new THREE.Group();
    const put = (geo, x, y) => {
      const o = new THREE.Mesh(geo, ink);
      o.position.set(x, y, front(x, y) + .008); g.add(o); return o;
    };
    const arc = r => new THREE.TorusGeometry(r, .005, 8, 24, Math.PI);
    const f = {
      arcs: [-.075, .075].map(x => put(arc(.022), x, -.025)),
      brows: [-.075, .075].map(x => put(new THREE.BoxGeometry(.042, .008, .006), x, .025)),
      frown: put(arc(.018), 0, -.068),
      round: put(new THREE.CircleGeometry(.018, 24), 0, -.062)
    };
    pet.add(g);
    return f;
  }
  const render = view.render.bind(view);
  view.render = (world, camera) => {
    const u = pet.userData, f = u.face || (u.face = makeFace());
    const mood = action === 'shake' ? 'angry' : action === 'jump' ? 'surprised'
      : ['love', 'giggle', 'dance', 'eat'].includes(action) ? 'happy'
      : asleep ? 'normal' : save.hunger < 50 ? 'hungry' : save.clean < 50 ? 'dirty' : 'normal';
    u.eyes.forEach(o => o.visible = mood !== 'happy');
    f.arcs.forEach(o => o.visible = mood === 'happy');
    const tilt = { angry: -.4, hungry: .4, dirty: 0 }[mood];
    f.brows.forEach((o, i) => { o.visible = tilt !== undefined; o.rotation.z = (i ? -1 : 1) * (tilt || 0); });
    f.frown.visible = ['angry', 'hungry', 'dirty'].includes(mood);
    f.round.visible = mood === 'surprised';
    u.mouth.visible = !f.frown.visible && !f.round.visible;
    render(world, camera);
  };
})();

// Sharper pet and a soft warm light
(() => {
  view.setPixelRatio(Math.min(devicePixelRatio, 3));
  const rim = new THREE.DirectionalLight('#ffd9a8', .25);
  rim.position.set(2, 1, -1); scene.add(rim);
})();

// Let the buttons sit slightly over the bottom of the pet box
(() => {
  const style = document.createElement('style');
  style.textContent = '#wheel:not([hidden]) { position: relative; z-index: 3; margin-top: -55px }';
  document.head.appendChild(style);
})();

// Free onigiri at Level 10, given once
(() => {
  const oldShow = show;
  show = function () {
    oldShow();
    // read the level the game itself is showing, e.g. "Level 5"
    const tag = [...document.querySelectorAll('header *')].find(e => /^Level \d+$/.test(e.textContent.trim()));
    if (tag && Number(tag.textContent.trim().slice(6)) >= 10 && !save.gift10) {
      save.gift10 = true;
      save.food += 1;
      oldShow();                    // save and update the Feed count
      $('say').textContent = 'Level 10! Free onigiri! 🍙';
      burst(['🍙', '✨'], 12);
    }
  };
  show();
})();
