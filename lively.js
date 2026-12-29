// Little bursts of life while the pet is idle: it walks out and back, plays peek-a-boo, rides a balloon and blows bubbles.
// Load after sleep.js in pet.html.
(() => {
  const clamp = v => Math.max(0, Math.min(1, v));
  const ease = v => (v = clamp(v), v * v * (3 - 2 * v));
  const span = (t, a, b) => clamp((t - a) / (b - a));
  const bump = (t, a, b) => Math.sin(span(t, a, b) * Math.PI);

  // ---- things some moves play with (made the first time they are needed) ----
  const made = [];
  const piece = (geo, color) => new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color, roughness: .7 }));
  const ball = (color, x, y, z) => { const o = piece(new THREE.SphereGeometry(1, 16, 12), color); o.scale.set(x, y, z); return o; };
  function prop(build) {
    let g;
    return () => { if (!g) { g = build(); scene.add(g); made.push(g); } g.visible = true; return g; };
  }
  const balloon = prop(() => {
    const g = new THREE.Group(), skin = new THREE.Group();
    skin.add(ball('#e8465f', .062, .076, .062));
    const knot = ball('#c22f48', .014, .012, .014); knot.position.y = -.078;
    const shine = ball('#ffd9de', .012, .022, .006); shine.position.set(-.024, .028, .058);
    skin.add(knot, shine);
    const string = piece(new THREE.CylinderGeometry(.0028, .0028, 1, 6), '#f3ead8');
    g.add(skin, string); g.userData = { skin, string };
    return g;
  });
  const confetti = prop(() => {
    const g = new THREE.Group();
    for (let i = 0; i < 18; i++) g.add(ball(['#e8465f', '#ffd34d', '#6fb7ff', '#7ccf7a'][i % 4], .013, .013, .006));
    return g;
  });
  const wand = prop(() => {
    const g = new THREE.Group();
    const ring = piece(new THREE.TorusGeometry(.036, .008, 10, 28), '#e0567a'); ring.position.y = .09;
    const stick = piece(new THREE.CylinderGeometry(.008, .008, .12, 8), '#e0567a'); stick.position.y = -.01;
    g.add(ring, stick);
    return g;
  });
  const bubbles = [0, 1, 2, 3, 4, 5].map(() => prop(() => {          // a thin rim and a glint read as a bubble
    const g = new THREE.Group();
    const rim = piece(new THREE.TorusGeometry(1, .09, 8, 36), '#bfe9ff');
    const glint = ball('#ffffff', .2, .28, .06); glint.position.set(-.42, .42, .2);
    const skin = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 18), new THREE.MeshStandardMaterial({ color: '#bfe9ff', transparent: true, opacity: .22, depthWrite: false }));
    skin.userData.seeThrough = true;
    g.add(rim, glint, skin);
    return g;
  }));
  const sparks = [0, 1, 2, 3, 4, 5].map(() => prop(() => {
    const g = new THREE.Group();
    for (let i = 0; i < 7; i++) g.add(ball('#e8f8ff', .008, .02, .005));
    return g;
  }));
  // each bubble: [blown at, popped at, where it drifts to (x, y), size]
  const BLOWN = [[1, 3.7, -.21, .02, .05], [1.35, 4.35, .22, .12, .042], [1.7, 5, -.19, .24, .045],
                 [2.05, 5.6, .2, .28, .038], [2.4, 3.2, .26, -.12, .03], [2.8, 6.3, 0, -.045, .065]];

  // a path through [time, x, y] points, gliding from one to the next
  const path = (t, points) => {
    let i = 1; while (i < points.length - 1 && t > points[i][0]) i++;
    const [t0, x0, y0] = points[i - 1], [t1, x1, y1] = points[i], k = ease(span(t, t0, t1));
    return [x0 + (x1 - x0) * k, y0 + (y1 - y0) * k];
  };

  // one step of a walk: the foot slides back while it is on the floor, then lifts and swings forward
  const STEP = .052;
  const stepFoot = (phase, amount) => {
    const k = ((phase / (Math.PI * 2)) % 1 + 1) % 1;
    return k < .5 ? [STEP * (1 - 4 * k) * amount, 0] : [STEP * (4 * k - 3) * amount, Math.sin((k - .5) * Math.PI * 2) * .036 * amount];
  };
  const walking = (travelled, amount) => {               // feet that keep pace with the floor covered
    const phase = travelled / (STEP * 1.75) * Math.PI;
    return { phase, feet: [stepFoot(phase + Math.PI, amount), stepFoot(phase, amount)], bob: Math.abs(Math.sin(phase)) * .02 * amount };
  };

  // each move gets the seconds since it began and how far is "off the screen", and returns the pose.
  // feet: [left, right], each [how far forward, how high].
  const moves = {
    walk: { time: 8.4, say: [[0, 'I\'ll take a little walk.'], [3.8, '...'], [6.6, 'I\'m back!']], pose(t, off) {
      const out = span(t, .6, 3.6), back = span(t, 4, 7);
      const x = t < 3.8 ? off * out : -off * (1 - back);
      const going = ease(span(t, .55, .8)) * (1 - ease(span(t, 6.8, 7.05)));
      const turn = ease(span(t, .1, .6)) * (1 - ease(span(t, 7, 7.45)));
      const w = walking(off * (out + back), going);
      const wave = ease(span(t, 7.45, 7.65)) * (1 - ease(span(t, 8, 8.2)));
      return {
        x, y: w.bob, ry: turn * 1.2, rz: -.16 * going + Math.sin(w.phase) * .035 * going,
        feet: w.feet,
        stride: -Math.cos(w.phase) * .75 * going, arms: 1.15 - going * .8, wave,
        eyes: t > 7.7 && t < 8.05 ? .12 : 1
      };
    } },
    peek: { time: 5, holdAt: 2.4, ask: 'Tap my head!', say: [[0, 'Catch me if you can!'], [1.8, 'Peek-a-boo!'], [3.3, 'Hehe, you found me!']], pose(t, off, half, waited) {
      const leave = span(t, .4, 1.3), lean = ease(span(t, 1.6, 1.9)) * (1 - ease(span(t, 2.9, 3.15))), back = span(t, 3.3, 4.4);
      let x = -off * leave;                                                   // slips out to the left
      if (t >= 1.45) x = off - lean * (off - half - .02);                     // pokes in from the right
      if (t >= 3.3) x = off * (1 - back);                                     // and strolls back
      const going = Math.max(ease(span(t, .35, .5)) * (1 - span(t, 1.3, 1.4)), ease(span(t, 3.3, 3.45)) * (1 - ease(span(t, 4.3, 4.5))));
      const w = walking(off * (leave + back), going);
      return {
        x, y: w.bob + bump(t, 4.55, 4.9) * .08, ry: -going * 1.2, rz: .16 * going + Math.sin(w.phase) * .035 * going + lean * .42 + lean * Math.sin((t + waited) * 11) * .05,
        feet: w.feet, stride: -Math.cos(w.phase) * .75 * going,
        arms: 1.15 + lean * Math.abs(Math.sin((t + waited) * 9)) * 1.2 + bump(t, 4.55, 4.9) * 1.2,
        eyes: lean > .5 && (t + waited) % 3 > 2.85 ? .12 : 1          // blinks while it waits
      };
    } },
    balloon: { time: 7.4, say: [[0, 'A balloon!'], [1.5, 'Got it!'], [2.3, 'I\'m flying!'], [4.55, 'POP!'], [5.3, 'Oof!'], [6.3, 'Hehehe!']], pose(t) {
      const grab = ease(span(t, .9, 1.5)), rise = ease(span(t, 1.8, 3)), fall = span(t, 4.55, 5.05);
      const lift = rise * .11 * (1 - fall * fall), drift = Math.sin((t - 1.8) * 1.9) * .06 * rise * (1 - ease(span(t, 4.55, 5)));
      const floating = rise * (1 - span(t, 4.55, 4.7)), land = bump(t, 5.05, 5.55), giggle = span(t, 6.3, 6.5) * (1 - span(t, 7, 7.3));
      const x = drift, y = lift + Math.sin(t * 4) * .012 * floating;
      const hand = [x + .2, y - .17];
      const [bx, by] = t < 1.5 ? path(t, [[0, .34, .56], [1.5, .255, .15]]) : [hand[0] + .055 + Math.sin(t * 2.3) * .012, hand[1] + .32];
      const g = balloon(), { skin, string } = g.userData;
      skin.position.set(bx, by, .12); skin.visible = t < 4.55;
      const to = t < 1.5 ? [bx - .02, by - .24] : hand;
      const dx = to[0] - bx, dy = to[1] - (by - .08), long = Math.hypot(dx, dy);
      string.visible = t < 4.7;
      string.position.set(bx + dx / 2, by - .08 + dy / 2, .12); string.scale.y = long; string.rotation.z = Math.atan2(dx, -dy);
      if (t >= 4.55 && t < 5.5) {                                    // bits of balloon
        const c = confetti(), k = t - 4.55, px = hand[0] + .055, py = .28;
        c.children.forEach((o, i) => {
          const a = i / 18 * Math.PI * 2, v = .2 + (i % 3) * .1;
          o.position.set(px + Math.cos(a) * v * k, py + Math.sin(a) * v * k - .45 * k * k, .2);
          o.rotation.z = a + k * 9;
        });
      }
      const kick = Math.sin(t * 7) * floating;
      return {
        x, y: y - land * .035, rz: -drift * 1.4 + Math.sin(t * 2) * .05 * floating, sx: 1 + land * .14, sy: 1 - land * .17,
        feet: [[kick * .05, .02 * floating], [-kick * .05, .02 * floating]],
        arms: 1.15 + bump(t, 5.05, 5.6) * 1 + giggle * Math.abs(Math.sin(t * 14)) * .8, raise: grab * (1 - ease(span(t, 4.55, 4.8))),
        eyes: t > 4.55 && t < 5.1 ? 1.7 : land > .2 || giggle > .5 ? .12 : 1, lookUp: t < 1.6 ? 1 : 0,
        ry: giggle * Math.sin(t * 16) * .15
      };
    } },
    bubbles: { time: 7.6, say: [[0, 'Bubbles!'], [1, 'Fwoooo...'], [3.45, 'Pop!'], [4.35, 'Pop pop!'], [5.65, 'Ooh, a big one...'], [6.3, 'Hehe! My nose!']], pose(t) {
      const holding = ease(span(t, .2, .7)) * (1 - ease(span(t, 2.95, 3.25)));
      if (holding > .5) {
        const w = wand(); w.position.set(.14, -.15, .27); w.rotation.z = .75;
      }
      let puff = 0;
      BLOWN.forEach(([born, popped, x, y, r], i) => {
        puff += bump(t, born - .15, born + .2);
        if (t >= born && t < popped) {
          const k = ease(span(t, born, born + 1.3)), from = [.075, -.085];
          const g = bubbles[i](), size = r * (.3 + .7 * span(t, born, born + .5));
          g.position.set(from[0] + (x - from[0]) * k + Math.sin(t * 3 + i * 2) * .012 * (i < 5 || t < 5.8 ? 1 : 0),
                         from[1] + (y - from[1]) * k + Math.sin(t * 2.4 + i) * .012, .28);
          g.scale.set(size, size, size);
        } else if (t >= popped && t < popped + .28) {
          const g = sparks[i](), k = (t - popped) / .28;
          g.position.set(x, y, .3);
          g.children.forEach((o, n) => {
            const a = n / 7 * Math.PI * 2, d = r * (.7 + k * .9);
            o.position.set(Math.cos(a) * d, Math.sin(a) * d, 0); o.rotation.z = a - Math.PI / 2;
            o.scale.y = .02 * (1 - k * .7);
          });
        }
      });
      // hop up to pop them: left, right, left, right
      const hops = [[3.7, -.09], [4.35, .09], [5, -.08], [5.6, .08]];
      let x = 0, y = 0, lean = 0, up = 0;
      for (const [at, side] of hops) {
        const b = bump(t, at - .35, at + .25);
        x += side * b; y += .09 * b; lean -= side * 1.4 * b; up += b;
      }
      const nose = span(t, 6.3, 6.45) * (1 - span(t, 7, 7.3)), shake = Math.sin(t * 24) * nose;
      return {
        x, y: y + nose * Math.abs(Math.sin(t * 9)) * .02, rz: lean, ry: shake * .12,
        feet: [[0, up * .02], [0, up * .02]], puff: Math.min(1, puff),
        arms: 1.15 + up * 1.4 + nose * .5, raise: holding * .25,
        eyes: nose > .5 ? .12 : t > 5.7 && t < 6.3 ? 1.4 : 1.1, lookUp: t > 3 && t < 6.3 ? 1 : 0
      };
    } }
  };

  let move = null, waited = 0, tapped = false, began = 0, wait = performance.now() + 8000, turnOf = 0, last = performance.now();
  const queue = Object.keys(moves);
  const pause = () => 50000 + Math.random() * 40000;  // only now and then: 50 to 90 seconds apart
  const DROWSY = 8000;                                // nothing starts this close to nap time

  // while it is waiting, a tap on the pet answers the game instead of doing the usual reaction
  const ray = new THREE.Raycaster(), spot = new THREE.Vector2();
  const shown = o => !o || (o.visible && shown(o.parent));
  addEventListener('pointerdown', e => {
    const m = move && moves[move];
    if (!m || !m.holdAt || tapped || e.target !== view.domElement) return;
    const box = view.domElement.getBoundingClientRect();
    spot.set((e.clientX - box.left) / box.width * 2 - 1, 1 - (e.clientY - box.top) / box.height * 2);
    pet.updateMatrixWorld();
    ray.setFromCamera(spot, cam);
    const hit = ray.intersectObject(pet, true).find(h => shown(h.object));
    if (!hit) return;                                      // the room around the pet does nothing
    e.stopPropagation();
    wake();
    if (waited > 0 && pet.worldToLocal(hit.point.clone()).y > -.14) {
      tapped = true; began = performance.now() - m.holdAt * 1000; touched = performance.now();
      beep(660, 990); burst(['💗'], 5);
    } else { beep(300, 260); $('say').textContent = m.ask; }
  }, true);

  const render = view.render.bind(view);
  view.render = (world, camera) => {
    const now = performance.now(), away = now - last > 1000, dt = Math.min(.1, (now - last) / 1000); last = now;
    made.forEach(g => g.visible = false);
    window.petMoving = false;                       // surprises wait while a move is playing
    // only when nothing else is going on
    const free = !away && action === 'idle' && !asleep && room.visible
      && !document.querySelector('nav').hidden                 // a menu is open (wardrobe, furniture, backgrounds...)
      && !$('stage').classList.contains('bath') && !document.querySelector('.found');
    // a tap or a menu stops a move; let things settle for a few seconds before anything starts
    if (!free) { move = null; wait = Math.max(wait, now + 5000); return render(world, camera); }
    if (!move) {
      // only while wide awake: it has to be over well before nap time (30s without a touch)
      if (now < wait || now + moves[queue[turnOf % queue.length]].time * 1000 > touched + 30000 - DROWSY) return render(world, camera);
      move = queue[turnOf++ % queue.length]; began = now; waited = 0; tapped = false;
      wait = now + pause();                           // counted from the start, even if a tap cuts it short
    }
    const m = moves[move];
    let t = (now - began) / 1000;
    if (m.holdAt && !tapped && t >= m.holdAt) {            // stays put until its head is tapped
      began = now - m.holdAt * 1000; t = m.holdAt;
      waited += dt; touched = now;                         // and does not doze off while waiting
    }
    if (t > m.time) { move = null; return render(world, camera); }
    window.petMoving = true;

    const line = waited > 2 && !tapped ? m.ask : m.say.filter(s => t >= s[0]).pop()[1];
    if ($('say').textContent !== line) $('say').textContent = line;
    const half = Math.tan(17.5 * Math.PI / 180) * cam.position.z * cam.aspect, off = half + .42;
    const p = { x: 0, y: 0, rx: 0, ry: 0, rz: 0, sx: 1, sy: 1, stride: 0, arms: 1.15, raise: 0, wave: 0, lookUp: 0, eyes: 1, puff: 0, feet: [[0, 0], [0, 0]], ...m.pose(t, off, half, waited) };

    pet.position.set(p.x, p.y, 0);
    const order = pet.rotation.order;
    pet.rotation.order = 'ZYX';                    // so a lean stays a lean whichever way the pet faces
    pet.rotation.set(p.rx, p.ry, p.rz);
    pet.scale.set(p.sx, p.sy, p.sx);
    const { eyes, arms, mouth } = pet.userData, lips = [mouth.scale.x, mouth.scale.y];
    if (p.puff > .3) { mouth.scale.x *= .6; mouth.scale.y *= 1 + p.puff; }
    const legs = pet.children.filter(c => c.geometry && c.geometry.type === 'CapsuleGeometry' && !arms.includes(c));
    eyes.forEach(o => o.scale.y = p.eyes * (o.geometry.parameters.radius > .01 ? 1.15 : 1));
    const turned = arms.map(a => a.rotation.z), moved = [];
    // dance.js puts limbs back on their resting spot each frame, so move that spot and restore it after
    const shift = (limb, x, y, z) => {
      const at = limb.userData.rest ? limb.userData.rest.at : limb.position;
      moved.push([at, at.x, at.y, at.z]);
      at.x += x; at.y += y; at.z += z;
    };
    for (const a of arms) {
      const s = a.userData.side, waving = s > 0 ? p.wave : 0, holding = s > 0 ? p.raise : 0;
      a.rotation.z = s * (p.arms + waving * (1.3 + Math.sin(t * 16) * .45) + holding * .75);
      a.rotation.x = -s * p.stride * .8;
      shift(a, s * (waving * .06 + holding * .06), waving * .04 + holding * .02, s * p.stride * .05);
    }
    for (const l of legs) {                        // the pet's own legs, swinging from the hip
      const i = l.position.x < 0 ? 0 : 1, [forward, up] = p.feet[i], angle = -Math.atan2(forward, .09);
      l.rotation.x = angle;
      shift(l, 0, .09 * (1 - Math.cos(angle)) + up, -.09 * Math.sin(angle));
    }
    const gaze = eyes.map(o => o.position.y);
    eyes.forEach(o => o.position.y += .008 * p.lookUp);
    const sx = shadow.position.x;
    shadow.position.x = p.x;
    render(world, camera);

    shadow.position.x = sx;
    pet.rotation.order = order;
    mouth.scale.x = lips[0]; mouth.scale.y = lips[1];
    eyes.forEach((o, i) => o.position.y = gaze[i]);
    moved.reverse().forEach(([at, x, y, z]) => { at.x = x; at.y = y; at.z = z; });
    arms.forEach((a, i) => { a.rotation.x = 0; a.rotation.z = turned[i]; });
    legs.forEach(l => l.rotation.x = 0);
  };
})();
