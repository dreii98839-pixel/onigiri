// Eating: the onigiri hops into the pet's hands, gets eaten bite by bite, then a happy chew and swallow.
// Load right after the main script in pet.html, so this has the last word on each frame.
(() => {
  const LENGTH = 3200;                         // ms
  const BITES = [1.0, 1.55, 2.1];              // when each chomp happens, in seconds
  // what each bite takes away: [x, y, radius] on the rice ball
  const HOLES = [[0, .07, .036], [-.04, .042, .038], [.036, .036, .046]];
  const smooth = v => { v = Math.max(0, Math.min(1, v)); return v * v * (3 - 2 * v); };
  const lerp = (a, b, k) => a + (b - a) * k;

  // the outline of a rounded rice ball, with the first n bites taken out
  function outline(n) {
    const corners = [[0, .042, .024], [.043, -.033, .024], [-.043, -.033, .024]];
    const points = [], steps = 96, middle = [0, -.018];
    for (let i = 0; i < steps; i++) {
      const a = i / steps * Math.PI * 2, dx = Math.sin(a), dy = Math.cos(a);
      // furthest point in this direction from the middle: the rounded triangle
      let lo = 0, hi = .2;
      for (let k = 0; k < 18; k++) {
        const r = (lo + hi) / 2, x = middle[0] + dx * r, y = middle[1] + dy * r;
        if (inside(x, y, corners)) lo = r; else hi = r;
      }
      let r = lo;
      for (const [hx, hy, size] of HOLES.slice(0, n)) {
        while (r > .012) {
          const x = middle[0] + dx * r - hx, y = middle[1] + dy * r - hy;
          if (Math.hypot(x, y) > size * (1 + .09 * Math.cos(Math.atan2(y, x) * 11))) break;   // tooth marks
          r -= .0015;
        }
      }
      points.push([middle[0] + dx * r, middle[1] + dy * r]);
    }
    return { points, middle };
  }
  // within "radius" of the triangle made by the three corners
  function inside(x, y, c) {
    let within = true;
    for (let i = 0; i < 3; i++) {
      const [ax, ay, radius] = c[i], [bx, by] = c[(i + 1) % 3], ex = bx - ax, ey = by - ay;
      const side = ex * (y - ay) - ey * (x - ax);
      if (side > 0) within = false;
      const k = Math.max(0, Math.min(1, ((x - ax) * ex + (y - ay) * ey) / (ex * ex + ey * ey)));
      if (Math.hypot(x - ax - ex * k, y - ay - ey * k) <= radius) return true;
    }
    return within;
  }
  // a soft, thick slice made from the outline
  function slab(n) {
    const { points, middle } = outline(n), N = points.length, all = [], faces = [];
    const rings = [[.82, .03], [.95, .025], [1, .012], [1, -.012], [.95, -.025], [.82, -.03]];
    for (const [s, z] of rings) for (const [x, y] of points) all.push([middle[0] + (x - middle[0]) * s, middle[1] + (y - middle[1]) * s, z]);
    for (let r = 0; r < rings.length - 1; r++) for (let i = 0; i < N; i++) {
      const a = r * N + i, b = r * N + (i + 1) % N;
      faces.push(a, a + N, b, b, a + N, b + N);
    }
    const front = all.push([middle[0], middle[1], .03]) - 1, back = all.push([middle[0], middle[1], -.03]) - 1, last = (rings.length - 1) * N;
    for (let i = 0; i < N; i++) {
      const j = (i + 1) % N;
      faces.push(front, i, j, back, last + j, last + i);
    }
    return mesh(THREE, { points: all, faces });
  }

  function makeKit() {
    const { front } = pet.userData, root = new THREE.Group();
    const paint = color => new THREE.MeshStandardMaterial({ color, roughness: .85, side: THREE.DoubleSide });
    const add = (parent, geo, color, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(geo, paint(color)); o.position.set(x, y, z); parent.add(o); return o; };
    const ball = r => new THREE.SphereGeometry(r, 16, 12);

    const food = new THREE.Group(); root.add(food);
    const stages = [0, 1, 2, 3].map(n => add(food, slab(n), '#fffdf4'));
    add(food, new THREE.BoxGeometry(.05, .045, .068), '#22352a', 0, -.038, 0);
    const plum = add(food, ball(.014), '#e0475f', 0, .002, .026); plum.scale.set(1, .9, .5);

    const mouth = new THREE.Group(); mouth.position.set(0, -.057, front(0, -.057) + .006); root.add(mouth);
    add(mouth, ball(.03), '#7a2430').scale.set(1, 1, .25);
    add(mouth, ball(.017), '#ff8a8a', 0, -.013, .006).scale.set(1.1, .7, .3);

    const cheeks = [-.11, .11].map(x => add(root, ball(.034), '#f4645a', x, -.062, front(x, -.062) - .004));
    const grain = add(root, ball(.009), '#ffffff', .055, -.072, front(.055, -.072) + .012); grain.scale.set(1.5, .8, .6);
    const crumbs = Array.from({ length: 24 }, (_, i) => add(root, ball(i % 3 ? .006 : .0085), i % 7 ? '#fffdf4' : '#e0475f'));
    pet.add(root);
    return { root, food, stages, mouth, cheeks, grain, crumbs, flying: [] };
  }

  let done = 0, started = 0, posed = null;
  const render = view.render.bind(view);
  view.render = (world, camera) => {
    const u = pet.userData, eating = action === 'eat';
    // put the arms back once the meal is over
    if (posed && (!eating || posed !== pet)) {
      posed.userData.arms.forEach(a => { a.position.set(...a.userData.rest); a.rotation.x = 0; });
      if (posed.userData.kit) posed.userData.kit.root.visible = false;
      posed = null;
    }
    if (snack) snack.visible = false;          // replaces the old little cone
    if (!eating) return render(world, camera);

    const kit = u.kit || (u.kit = makeKit()), now = performance.now();
    if (started !== from) { started = from; done = 0; kit.flying = []; }
    until = from + LENGTH; touched = now;
    const t = (now - from) / 1000;
    posed = pet; kit.root.visible = true;

    // ---- chomps: sound, crumbs and a word ----
    while (done < BITES.length && t >= BITES[done]) {
      done++;
      beep(190, 130);
      burst([done === 3 ? 'yum!' : 'nom!'], 1);
      for (let i = 0; i < 8; i++) kit.flying.push({ born: t, x: (Math.random() - .5) * .07, y: -.075, vx: (Math.random() - .5) * .5, vy: .1 + Math.random() * .35 });
      if (done === 1) $('say').textContent = 'Nom nom...';
    }
    if (done === 3 && t > 2.75 && $('say').textContent !== 'Yum! +10 EXP') {
      $('say').textContent = 'Yum! +10 EXP';
      beep(523, 659, 880); burst(['💗', '✨'], 8);
    }

    // how close we are to a chomp: 1 right on it
    const near = Math.max(0, ...BITES.map(b => 1 - Math.abs(t - b) / .16));
    const gape = Math.max(0, ...BITES.map(b => t < b ? smooth(1 - (b - t) / .3) : 0));   // mouth opening before it
    const chewing = t > BITES[0] + .08 && t < 2.75 && !gape;
    const chew = chewing ? Math.abs(Math.sin(t * 15)) : 0;
    const gulp = Math.max(0, 1 - Math.abs(t - 2.68) / .12);

    // ---- the rice ball: hops in, is held, lifts for each bite ----
    const arrive = smooth(t / .55), lift = Math.max(gape, near);
    kit.food.visible = t < BITES[2] + .28;
    kit.food.position.set(0, lerp(-.46, -.165, arrive) + Math.sin(arrive * Math.PI) * .13 + lift * .05, lerp(.34, .27, arrive) - lift * .012);
    kit.food.rotation.set(0, 0, (1 - arrive) * 5 + (arrive === 1 ? Math.sin(t * 9) * .04 * (1 - lift) : 0));
    const left = t < BITES[2] ? 1 : Math.max(0, 1 - (t - BITES[2]) / .28);                  // the last piece goes in
    kit.food.scale.setScalar(left);
    if (t >= BITES[2]) kit.food.position.y = lerp(-.115, -.07, 1 - left);
    kit.stages.forEach((o, i) => o.visible = i === Math.min(done, 3));

    // ---- arms hold it ----
    const hold = smooth((t - .15) / .4) * (1 - smooth((t - 2.35) / .35));
    u.arms.forEach(a => {
      const side = a.userData.side;
      const rest = a.userData.rest || (a.userData.rest = [a.position.x, a.position.y, a.position.z]);
      a.position.set(lerp(rest[0], side * .08, hold), lerp(rest[1], kit.food.position.y - .03, hold), lerp(rest[2], .15, hold));
      a.rotation.z = lerp(side * 1.15, side * .2, hold);
      a.rotation.x = -1.35 * hold;
      if (t > 2.75) a.rotation.z = side * (2.2 + Math.sin(t * 16) * .25);   // hooray
    });

    // ---- face ----
    const excited = t < BITES[0] - .05;        // wide eyes first, happy closed eyes while eating
    u.eyes.forEach(o => { o.visible = excited; o.scale.y = o.geometry.parameters.radius > .01 ? 1.3 : 1.15; });
    u.face?.arcs.forEach(o => o.visible = !excited);
    const open = Math.max(gape, excited ? smooth(t / .4) * .55 : 0);
    kit.mouth.visible = open > .08 || chewing;
    u.mouth.visible = !kit.mouth.visible;
    if (chewing) kit.mouth.scale.set(.55 + chew * .2, .12 + chew * .35, 1);
    else kit.mouth.scale.set(.6 + open * .65, open * 1.15 + .05, 1);
    const puff = done ? smooth((t - BITES[0]) / .2) * (1 - smooth((t - 2.65) / .25)) : 0;
    kit.cheeks.forEach((o, i) => { o.visible = puff > .05; const s = puff * (.95 + chew * .3 * (i ? 1 : .7)); o.scale.set(s * 1.1, s * .95, s * .28); });
    kit.grain.visible = done > 1;

    // ---- body: lean in, squash on each chomp, happy hop at the end ----
    pet.rotation.x = .13 * Math.max(gape, near);
    pet.scale.set(1 + near * .06 + gulp * .03, 1 - near * .07 - gulp * .05 + chew * .025, 1);
    pet.rotation.z = chewing ? Math.sin(t * 7.5) * .045 : 0;
    if (t > 2.75) pet.position.y += Math.abs(Math.sin((t - 2.75) * 9)) * .075 * Math.max(0, 1 - (t - 2.75) / .5);

    kit.crumbs.forEach((o, i) => {
      const c = kit.flying[i], age = c ? t - c.born : 9;
      o.visible = age < .7;
      if (o.visible) o.position.set(c.x + c.vx * age, c.y + c.vy * age - 1.1 * age * age, .29);
    });
    render(world, camera);
  };
})();
