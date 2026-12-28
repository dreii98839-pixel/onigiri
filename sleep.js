// When the pet naps and a bed or banig mat is in the room, it sleeps there, and a tap wakes it with a little routine.
// Load after care.js in pet.html.
(() => {
  // where things go while asleep: how much the furniture grows, the pet's spot, and the blanket
  const NAPS = {
    bed:   { grow: 1.5, floor: -.37,  pet: [-.09, -.085, .03], blanket: ['#6f8fd0', '#cfdcf6'] },
    banig: { grow: 1.55, floor: -.37, pet: [-.09, -.22, .03],  blanket: ['#c63d5a', '#f2d7a0'] }
  };

  const blankets = {};
  function blanket(id) {
    if (blankets[id]) return blankets[id];
    const [color, trim] = NAPS[id].blanket, g = new THREE.Group();
    const paint = c => new THREE.MeshStandardMaterial({ color: c, roughness: .9, side: THREE.DoubleSide });
    const add = (geo, c, x, sx, sy, sz, lie) => {
      const o = new THREE.Mesh(geo, paint(c)), holder = new THREE.Group();
      if (lie) o.rotation.z = Math.PI / 2;             // tubes lie along the pet
      holder.add(o); holder.scale.set(sx, sy, sz); holder.position.x = x; g.add(holder);
    };
    // a quilt draped from the chin to past the feet: x 0 is its top edge
    add(new THREE.CylinderGeometry(1, .72, 1, 40), color, .1, .2, .15, .185, true);
    add(new THREE.SphereGeometry(1, 32, 24), color, .2, .045, .108, .133);
    add(new THREE.CylinderGeometry(1, 1, 1, 40), trim, .012, .032, .156, .192, true);   // folded edge
    add(new THREE.CylinderGeometry(1, 1, 1, 40), trim, .14, .014, .134, .167, true);    // stripe
    scene.add(g);
    return (blankets[id] = g);
  }

  // ---- waking up: seconds since the tap ----
  const WAKE = 3.2;
  const clamp = v => Math.max(0, Math.min(1, v));
  const ease = v => (v = clamp(v), v * v * (3 - 2 * v));
  const span = (t, a, b) => clamp((t - a) / (b - a));                 // 0..1 while t goes from a to b
  const bump = (t, a, b) => Math.sin(span(t, a, b) * Math.PI);        // up and back down again

  let mark;
  function exclaim() {                                               // the "!" over a startled head
    if (mark) return mark;
    mark = new THREE.Group();
    const gold = () => new THREE.MeshStandardMaterial({ color: '#ffd34d', emissive: '#7a5200', roughness: .6 });
    const bar = new THREE.Mesh(new THREE.CylinderGeometry(.022, .011, .085, 20), gold()); bar.position.y = .045;
    const dot = new THREE.Mesh(new THREE.SphereGeometry(.016, 20, 16), gold()); dot.position.y = -.025;
    mark.add(bar, dot); scene.add(mark);
    return mark;
  }

  let snooze = 0, waking = -1, last = performance.now(), place = null, said = '';
  const say = text => { if (text !== said) { said = text; $('say').textContent = text; } };

  const render = view.render.bind(view);
  view.render = (world, camera) => {
    const now = performance.now(), dt = Math.min(.1, (now - last) / 1000); last = now;
    const piece = room.visible && ['bed', 'banig'].map(id => room.children.find(g => g.userData.id === id)).find(Boolean);
    for (const g of Object.values(blankets)) g.visible = false;
    if (mark) mark.visible = false;

    if (asleep && piece) {
      place = piece.userData.id; waking = -1; said = '';
      snooze = Math.min(1, snooze + dt / .8);                        // settles down smoothly
    } else if (snooze > .6 && waking < 0 && piece) {
      waking = 0; snooze = 0;                                        // tapped while sleeping: wake up properly
      beep(880, 1300);
    } else snooze = 0;
    if (waking >= 0) { waking += dt; if (waking > WAKE || !piece) waking = -1; }
    if (action === 'eat' || action === 'dance') waking = -1;     // feeding or dancing takes over
    if (!piece || (!snooze && waking < 0)) return render(world, camera);

    const t = Math.max(0, waking), up = waking >= 0;
    const k = up ? 1 : ease(snooze), nap = NAPS[place];
    const sit = ease(span(t, .55, 1.15)), hop = ease(span(t, 1.15, 1.75));
    const away = k * (1 - ease(span(t, 1.25, 1.9)));                 // how far the bed is from its corner
    const mix = (a, b, v) => a + (b - a) * v;

    const was = { x: piece.position.x, y: piece.position.y, z: piece.position.z, turn: piece.rotation.y, sx: piece.scale.x, sy: piece.scale.y, sz: piece.scale.z };
    piece.position.set(mix(was.x, 0, away), mix(was.y, nap.floor, away), mix(was.z, -.02, away));
    piece.rotation.y = mix(was.turn, 0, away);
    piece.scale.set(mix(was.sx, nap.grow, away), mix(was.sy, nap.grow, away), mix(was.sz, nap.grow, away));

    // lying -> startled -> sitting up -> hopping down -> standing
    const [x, y, z] = nap.pet, breathe = 1 + Math.sin(now / 1000) * .015;
    const jolt = bump(t, .02, .34) * .09 + bump(t, .34, .5) * .025;
    const stretch = ease(span(t, 1.85, 2.15)) * (1 - ease(span(t, 2.55, 2.8)));
    const size = mix(mix(mix(1, .58, k), .72, sit), 1, hop);
    pet.position.set(mix(mix(mix(0, x, k), x * .4, sit), 0, hop),
                     mix(mix(mix(0, y, k), y * .4 + .05, sit), 0, hop) + jolt + bump(t, 1.15, 1.75) * .12 + stretch * .02,
                     mix(mix(mix(0, z, k), .1, sit), 0, hop));
    const roll = mix(Math.PI / 2 * k, 0, sit) + bump(t, .05, .5) * .12;
    pet.rotation.set(-stretch * .12, up ? Math.sin((t - 2.75) * 24) * .45 * bump(t, 2.75, 3.1) : 0,
                     roll + Math.sin(t * 9) * .05 * stretch);
    const squash = bump(t, 1.72, 1.92) * .14;                        // lands on its feet
    pet.scale.set(size * (up ? 1 - stretch * .08 + squash : breathe),
                  size * (up ? 1 + stretch * .16 - squash : 1), size);

    const { eyes, arms, mouth } = pet.userData;
    const kept = arms.map(a => ({ shown: a.visible, turn: a.rotation.z, x: a.position.x, y: a.position.y, long: a.scale.y, rest: a.userData.rest && { x: a.userData.rest.at.x, y: a.userData.rest.at.y } }));
    const mouthX = mouth.scale.x;
    if (up) {
      const open = t < .55 ? 1.75 : stretch > .4 || bump(t, 2.82, 2.94) > .5 || bump(t, 2.98, 3.08) > .5 ? .12 : t < 1.85 ? .8 : 1;
      eyes.forEach(o => o.scale.y = open * (o.geometry.parameters.radius > .01 ? 1.15 : 1));
      if (t < .55) { mouth.scale.x = mouthX * .7; mouth.scale.y *= 2.2; }                  // "o!"
      else if (stretch > .1) { mouth.scale.x = mouthX * (1 + stretch * .15); mouth.scale.y *= 1 + stretch * 2.4; }   // yawn
      arms.forEach(a => {
        const flail = bump(t, .02, .5) * 1.6, hopUp = bump(t, 1.15, 1.75) * 1.1;
        a.rotation.z = a.userData.side * (1.15 + flail + hopUp + stretch * .75 + Math.sin(t * 22) * .08 * stretch);
        a.position.x += a.userData.side * stretch * .085;              // reach right out for the stretch
        a.position.y += stretch * .035;
        const rest = a.userData.rest;                                // dance.js puts arms here every frame
        if (rest) { rest.at.x += a.userData.side * stretch * .085; rest.at.y += stretch * .035; }
        a.scale.y *= 1 + stretch * .45;
      });
      say(t < .55 ? 'Huh?!' : t < 1.85 ? 'I\'m up, I\'m up!' : t < 2.75 ? '*yaaawn*' : 'Good morning!');
      if (t > .02 && t < .7) {
        const m = exclaim(), pop = ease(span(t, .02, .16)) * (1 - ease(span(t, .55, .7)));
        m.visible = true; m.position.set(pet.position.x - .02, pet.position.y + .23, .2);
        m.scale.setScalar(pop * (1 + bump(t, .16, .34) * .35)); m.rotation.z = Math.sin(t * 30) * .12;
      }
    } else if (k > .6) arms.forEach(a => a.visible = false);          // tucked under the blanket

    // the blanket flies off towards the feet when the pet sits up
    const fly = ease(span(t, .5, 1.05));
    const cover = blanket(place), seen = shadow.visible;
    cover.visible = k > .6 && fly < 1;
    cover.position.set(x + .072 + fly * .34, y - .035 + jolt * .5 + Math.sin(fly * Math.PI) * .14, z);
    cover.rotation.z = -fly * 1.3;
    cover.scale.set(1 - fly * .6, (up ? 1 : breathe) * (1 - fly * .5), 1 - fly * .4);
    shadow.visible = hop > .9;
    render(world, camera);

    // put everything back so the room is as it was
    shadow.visible = seen;
    mouth.scale.x = mouthX;
    arms.forEach((a, i) => { a.visible = kept[i].shown; a.rotation.z = kept[i].turn; a.position.x = kept[i].x; a.position.y = kept[i].y; a.scale.y = kept[i].long;
      if (kept[i].rest) { a.userData.rest.at.x = kept[i].rest.x; a.userData.rest.at.y = kept[i].rest.y; } });
    piece.position.set(was.x, was.y, was.z);
    piece.rotation.y = was.turn;
    piece.scale.set(was.sx, was.sy, was.sz);
  };
})();
