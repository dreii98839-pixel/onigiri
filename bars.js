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
    .stat b { font-weight: 400; text-align: right }
    .stat span { display: flex; align-items: center; gap: 5px; white-space: nowrap }
    .stat svg { width: 20px; height: 20px; flex: none }`;
  document.head.appendChild(style);

  // cute-face icons: a star, an onigiri and a water drop
  const ICONS = {
    exp: "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 48 48'><path d='M24 4l6 12 13 2-9.5 9 2.3 13L24 34l-11.8 6 2.3-13L5 18l13-2Z' fill='#ffd34d' stroke='#3a2a20' stroke-width='2.4' stroke-linejoin='round' stroke-linecap='round'/><g fill='#3a2a20'><circle cx='19.5' cy='23' r='1.8'/><circle cx='28.5' cy='23' r='1.8'/></g><path d='M21.3 26.15q2.7 2.7 5.4 0' fill='none' stroke='#3a2a20' stroke-width='1.62' stroke-linecap='round'/><g fill='#f4483f' opacity='.55'><circle cx='15.9' cy='26.15' r='2.16'/><circle cx='32.1' cy='26.15' r='2.16'/></g></svg>",
    hunger: "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 48 48'><path d='M24 6C30 6 44 28 43 35S33 43 24 43 6 42 5 35 18 6 24 6Z' fill='#fffaf0' stroke='#3a2a20' stroke-width='2.4' stroke-linejoin='round' stroke-linecap='round'/><g fill='#3a2a20'><circle cx='19' cy='24' r='2'/><circle cx='29' cy='24' r='2'/></g><path d='M21 27.5q3 3 6 0' fill='none' stroke='#3a2a20' stroke-width='1.8' stroke-linecap='round'/><g fill='#f4483f' opacity='.55'><circle cx='15' cy='27.5' r='2.4'/><circle cx='33' cy='27.5' r='2.4'/></g><path d='M17 34h14v9H17Z' fill='#2f4a38' stroke='#3a2a20' stroke-width='2.4' stroke-linejoin='round' stroke-linecap='round'/></svg>",
    clean: "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 48 48'><path d='M24 4C30 14 39 22 39 30a15 15 0 0 1-30 0C9 22 18 14 24 4Z' fill='#56c1ee' stroke='#3a2a20' stroke-width='2.4' stroke-linejoin='round' stroke-linecap='round'/><g fill='#3a2a20'><circle cx='19' cy='29' r='2'/><circle cx='29' cy='29' r='2'/></g><path d='M21 32.5q3 3 6 0' fill='none' stroke='#3a2a20' stroke-width='1.8' stroke-linecap='round'/><g fill='#f4483f' opacity='.55'><circle cx='15' cy='32.5' r='2.4'/><circle cx='33' cy='32.5' r='2.4'/></g></svg>",
  };

  const rows = {};
  const box = document.createElement('div');
  for (const [key, label] of [['exp', 'EXP'], ['hunger', 'Hunger'], ['clean', 'Clean']]) {
    const row = document.createElement('div');
    row.className = 'stat';
    row.innerHTML = `<span>${ICONS[key]}${label}</span><div role="progressbar" aria-label="${key}"><i></i></div><b></b>`;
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
  const bathroom = new THREE.Group(), tub = new THREE.Group(), water = new THREE.Group();
  tub.scale.x = 1.08; bathroom.add(tub, water); bathroom.visible = water.visible = false; scene.add(bathroom);

  // tub
  const shape = [[0, -.385], [.2, -.385], [.25, -.36], [.28, -.2]].map(([r, y]) => new THREE.Vector2(r, y));
  add(tub, new THREE.LatheGeometry(shape, 48), '#f4f4f4').scale.z = .62;
  const rim = add(tub, new THREE.TorusGeometry(.28, .018, 12, 64), '#dbe3e8', 0, -.2);
  rim.rotation.x = Math.PI / 2; rim.scale.y = .62;
  for (const x of [-.17, .17]) add(tub, ball(.028), '#d9a93a', x, -.385, .1);
  // bubbles on the rim
  [-.21, -.16, -.1, .09, .15, .2].forEach((x, i) =>
    add(tub, ball(.022 + (i % 3) * .008), '#ffffff', x, -.19, .62 * Math.sqrt(.28 * .28 - x * x)));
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
    if (showering) rinse(now);
    requestAnimationFrame(frame);
  }

  function bathe(on) {
    showering = false;
    bathroom.visible = on; room.visible = shadow.visible = !on;
    $('stage').classList.toggle('bath', on);
    nav.hidden = on; bar.hidden = !on;
    $('say').textContent = on ? 'Bath time!' : 'Tap your pet!';
    if (on) { $('say').textContent = 'Scrub me with the soap!'; last = performance.now(); requestAnimationFrame(frame); }
  }

  // Soap: pick it up and rub it on the pet to make suds, then shower them off
  style.textContent += `
    #soap { position: absolute; right: 5%; bottom: 9%; width: 70px; height: 46px; padding: 0; z-index: 4; border: 3px solid #fff;
      border-radius: 16px; background: linear-gradient(160deg, #ffd3e0, #f58aac); color: #fff; font: 800 13px ui-rounded, system-ui;
      box-shadow: 0 4px 8px #0004; touch-action: none; cursor: grab }
    #soap.held { scale: 1.15; rotate: -12deg; cursor: grabbing }
    .sud { position: absolute; width: var(--size); height: var(--size); margin: calc(var(--size) / -2); border-radius: 50%;
      pointer-events: none; z-index: 3; border: 1px solid #cfeaf5; animation: sud .25s ease-out;
      background: radial-gradient(circle at 32% 28%, #fff 0 22%, #eefaffee 45%, #c9e9f7cc) }
    .sud.gone { transition: translate .5s ease-in, opacity .5s; translate: 0 70px; opacity: 0 }
    @keyframes sud { from { scale: .2 } }
    #stage:not(.bath) #soap, #stage:not(.bath) .sud { display: none }`;

  const soap = document.createElement('button');
  soap.id = 'soap'; soap.textContent = 'SOAP'; soap.setAttribute('aria-label', 'Soap: drag it over your pet');
  $('stage').appendChild(soap);

  const suds = () => [...document.querySelectorAll('.sud:not(.gone)')];
  // where the pet shows above the tub, in pixels inside the pet box
  function petArea() {
    const h = $('stage').clientHeight, w = $('stage').clientWidth;
    const at = y => (1 - new THREE.Vector3(0, y, .14).project(cam).y) / 2 * h;
    const top = at(.31), bottom = at(-.2);
    return { x: w / 2, y: (top + bottom) / 2, rx: (bottom - top) * .42, ry: (bottom - top) / 2 };
  }

  let held = null, travel = 0;
  function lather(x, y) {
    const area = petArea();
    if (((x - area.x) / area.rx) ** 2 + ((y - area.y) / area.ry) ** 2 > 1) return false;
    const all = suds();
    if (all.length >= 70) all[0].remove();
    const sud = document.createElement('span');
    sud.className = 'sud';
    sud.style.left = x + Math.random() * 28 - 14 + 'px';
    sud.style.top = y + Math.random() * 28 - 14 + 'px';
    sud.style.setProperty('--size', 16 + Math.random() * 24 + 'px');
    $('stage').appendChild(sud);
    if (Math.random() < .2) beep(700 + Math.random() * 500);
    return true;
  }
  soap.onpointerdown = e => {
    e.preventDefault(); wake();
    soap.setPointerCapture(e.pointerId);
    const box = soap.getBoundingClientRect();
    held = { x: e.clientX, y: e.clientY, dx: e.clientX - box.left - box.width / 2, dy: e.clientY - box.top - box.height / 2 };
    soap.classList.add('held');
    $('say').textContent = 'Scrub scrub!';
  };
  soap.onpointermove = e => {
    if (!held) return;
    touched = performance.now(); asleep = false;
    soap.style.translate = `${e.clientX - held.x}px ${e.clientY - held.y}px`;
    travel += Math.hypot(e.movementX, e.movementY) || 6;
    if (travel < 12) return;
    travel = 0;
    const stage = $('stage').getBoundingClientRect();
    if (lather(e.clientX - held.dx - stage.left, e.clientY - held.dy - stage.top)) $('say').textContent = 'So many bubbles!';
  };
  soap.onpointerup = soap.onpointercancel = soap.onlostpointercapture = () => {
    held = null; soap.style.translate = ''; soap.classList.remove('held');
  };

  let rinsedAt = 0;
  function rinse(now) {
    if (now - rinsedAt < 70) return;
    rinsedAt = now;
    const all = suds();
    if (!all.length) return;
    // the water washes from the top down
    const sud = all.reduce((a, b) => parseFloat(a.style.top) < parseFloat(b.style.top) ? a : b);
    sud.classList.add('gone');
    setTimeout(() => sud.remove(), 500);
    if (all.length === 1) { $('say').textContent = 'Squeaky clean!'; beep(523, 659, 784); burst(['✨'], 10); }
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

// Onigiri-shaped buttons with custom icons instead of emojis
(() => {
  const ICONS = {"Feed": "<path d='M24 6C30 6 43 27 42 34S33 42 24 42 7 41 6 34 18 6 24 6Z' fill='#fffaf0' stroke='#3a2a20' stroke-width='2.2' stroke-linejoin='round'/><path d='M17 30h14v12H17Z' fill='#2f4a38' stroke='#3a2a20' stroke-width='2.2' stroke-linejoin='round'/>", "Talk": "<path d='M8 9h32a3 3 0 013 3v18a3 3 0 01-3 3H22l-10 8v-8H8a3 3 0 01-3-3V12a3 3 0 013-3Z' fill='#8fd0ff' stroke='#3a2a20' stroke-width='2.2' stroke-linejoin='round'/><path d='M14 19h4v4h-4ZM22 19h4v4h-4ZM30 19h4v4h-4Z' fill='#3a2a20' stroke='#3a2a20' stroke-width='2.2' stroke-linejoin='round'/>", "Bathroom": "<path d='M5 25h38v5a11 11 0 01-11 11H16A11 11 0 015 30Z' fill='#ffffff' stroke='#3a2a20' stroke-width='2.2' stroke-linejoin='round'/><path d='M14 18a5 5 0 1010 0 5 5 0 10-10 0ZM26 13a4 4 0 108 0 4 4 0 10-8 0Z' fill='#8fd0ff' stroke='#3a2a20' stroke-width='2.2' stroke-linejoin='round'/>", "Dance": "<path d='M18 10l22-5v27a6 5 0 11-4-5V14l-14 3v20a6 5 0 11-4-5Z' fill='#ffd34d' stroke='#3a2a20' stroke-width='2.2' stroke-linejoin='round'/>", "Wardrobe": "<path d='M16 7l-12 8 5 9 5-3v20h20V21l5 3 5-9-12-8c-3 6-13 6-16 0Z' fill='#f28ba0' stroke='#3a2a20' stroke-width='2.2' stroke-linejoin='round'/>", "Furniture": "<path d='M11 12h26a3 3 0 013 3v9H8v-9a3 3 0 013-3ZM5 23h7v7h24v-7h7v14H5ZM8 37h5v5H8ZM35 37h5v5h-5Z' fill='#e0a266' stroke='#3a2a20' stroke-width='2.2' stroke-linejoin='round'/>", "Games": "<path d='M14 14h20a11 11 0 0111 11v6a7 7 0 01-12 4l-3-3H18l-3 3a7 7 0 01-12-4v-6a11 11 0 0111-11Z' fill='#b9a3f0' stroke='#3a2a20' stroke-width='2.2' stroke-linejoin='round'/><path d='M12 21h4v4h4v4h-4v4h-4v-4H8v-4h4ZM33 21h4v4h-4ZM29 27h4v4h-4Z' fill='#3a2a20' stroke='#3a2a20' stroke-width='2.2' stroke-linejoin='round'/>", "Swap": "<path d='M10 14h22V7l11 10-11 10v-7H10ZM38 34H16v7L5 31l11-10v7h22Z' fill='#9fd37a' stroke='#3a2a20' stroke-width='2.2' stroke-linejoin='round'/>"};
  // which icon goes on a button, judged by its label
  const KINDS = [['Feed', /feed/i], ['Talk', /talk/i], ['Bathroom', /bath/i], ['Dance', /danc|hungry/i],
    ['Wardrobe', /wardrobe|wear|dress|outfit|cloth/i], ['Furniture', /furni|room|store|shop/i],
    ['Games', /game|puzzle|play|catch/i], ['Swap', /swap|switch|change|friend|pet/i]];
  const url = body => `url("data:image/svg+xml,${encodeURIComponent(body)}")`;
  const rice = url("<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><path d='M50 3C64 3 98 58 97 74S78 97 50 97 4 90 3 74 36 3 50 3Z' fill='#fffaf0' stroke='#c63d5a' stroke-width='3'/></svg>");

  const style = document.createElement('style');
  style.textContent = `
    nav .rice { background: ${rice} center / 100% 100% no-repeat !important; border: 0 !important; border-radius: 0 !important;
      box-shadow: none !important; color: #3a2a20 !important; text-decoration: none; display: flex; flex-direction: column; align-items: center;
      justify-content: flex-end; padding: 0 4px 9px !important; font-size: 11px !important; line-height: 1.1 }
    nav .rice::before { content: ''; width: 36%; aspect-ratio: 1; flex: none; background: var(--icon) center / contain no-repeat }
    nav .rice:disabled { opacity: .5 }`;
  document.head.appendChild(style);

  const nav = document.querySelector('nav');
  const options = { childList: true, subtree: true, characterData: true };
  const watcher = new MutationObserver(paint);
  function paint() {
    watcher.disconnect();
    nav.querySelectorAll('button, a').forEach(button => {
      const kind = KINDS.find(([, words]) => words.test(button.textContent));
      if (!kind) return;              // unknown buttons stay as they are
      button.classList.add('rice');
      button.style.setProperty('--icon', url(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 48 48'>${ICONS[kind[0]]}</svg>`));
      // hide the emoji without changing the button's text, so the game's own code still matches it
      const first = button.firstChild;
      const emoji = first && first.nodeType === 3 && first.textContent.match(/^[\p{Extended_Pictographic}\u{FE0F}\u{200D}]+\s*/u);
      if (emoji) {
        const hide = document.createElement('span');
        hide.hidden = true;
        hide.textContent = emoji[0];
        first.textContent = first.textContent.slice(emoji[0].length);
        button.prepend(hide);
      }
    });
    watcher.observe(nav, options);    // the game rewrites labels, so repaint when it does
  }
  paint();
})();
