// Screenshot dance for pet.html. Load it after the main script.
(() => {
  // [left arm, right arm, lean, dip, side step, left leg, right leg]
  // Arm angle: 0 = down, 1.57 = out, negative = across the body
  const poses = [
    [2.4, .6, .08, 0, 0, .25, .25], [-.6, -2.1, -.18, .05, 0, .25, .25],
    [1.5, 1.5, 0, .02, 0, .25, .25], [.45, 2.4, .1, 0, 0, .25, .25],
    [1.2, 1.5, .06, .05, .04, .6, .65], [1.35, 1.7, -.08, .06, .09, .1, .1],
    [1.15, 1.45, .05, .05, 0, .75, .4], [.9, 1.3, .12, .05, -.07, .35, .75]
  ];

  const button = document.createElement('button');
  button.style.cssText = 'grid-column:1/-1;touch-action:manipulation';
  document.querySelector('nav').insertBefore(button, $('puzzle'));
  button.onclick = () => {                              // tap to start, tap again to stop
    wake();
    if (action === 'dance') { action = 'idle'; until = 0; $('say').textContent = 'Tap your pet!'; }
    else act('dance', '🎵', Infinity);
  };

  // place a limb so that it swings from its top end
  const swing = (limb, side, angle, x, y, half, z) => {
    limb.rotation.z = side * angle;
    limb.position.set(side * (x + half * Math.sin(angle)), y - half * Math.cos(angle), z);
  };

  const render = view.render.bind(view);
  view.render = (world, camera) => {
    const dancing = action === 'dance', open = level() >= 5 || testing;
    button.disabled = !open;
    const label = !open ? '🔒 Dance at Level 5' : dancing ? '⏹ Stop dancing' : '💃 Dance';
    if (button.textContent !== label) button.textContent = label;

    const { arms } = pet.userData;
    const legs = pet.children.filter(c => c.geometry && c.geometry.type === 'CapsuleGeometry' && !arms.includes(c));
    [...arms, ...legs].forEach(limb => {                // remember, then restore, the resting place
      const rest = limb.userData.rest || (limb.userData.rest = { at: limb.position.clone(), turn: limb.rotation.z });
      limb.position.copy(rest.at);
      if (legs.includes(limb)) limb.rotation.z = rest.turn;
    });

    if (dancing) {
      const beat = Math.max(0, performance.now() - from) / 400, i = Math.floor(beat) % poses.length;
      let k = Math.min(1, (beat % 1) * 2.5); k = k * k * (3 - 2 * k);   // snap, then hold
      const before = poses[(i + poses.length - 1) % poses.length];
      const pose = before.map((v, n) => v + (poses[i][n] - v) * k);
      const forward = Math.max(pose[0], pose[1]) > 2 || Math.min(pose[0], pose[1]) < 0 ? .16 : .05;
      pet.rotation.set(0, 0, pose[2]);                  // replaces the old spin
      pet.position.set(pose[4], Math.abs(Math.sin(beat * Math.PI)) * .03 - pose[3], 0);
      arms.forEach((a, n) => { const s = a.userData.side; swing(a, s, pose[s < 0 ? 0 : 1], .09, -.19, .065, forward); });
      legs.forEach(l => { const s = Math.sign(l.userData.rest.at.x); swing(l, s, pose[s < 0 ? 5 : 6], .04, -.27, .05, 0); });
    }
    render(world, camera);
  };
})();

// Rename box built into the page (some phone browsers block pop-up prompts)
(() => {
  const box = document.createElement('div');
  box.style.cssText = 'position:fixed;inset:0;z-index:30;display:none;align-items:flex-start;justify-content:center;background:#0009;padding:18vh 20px';
  box.innerHTML = `<form style="background:var(--card);border-radius:22px;padding:18px;width:100%;max-width:340px;display:grid;gap:10px">
    <label for="newname"><b>Name your pet</b></label>
    <input id="newname" maxlength="12" autocomplete="off" enterkeyhint="done"
      style="font:18px system-ui;padding:12px;border-radius:12px;border:2px solid var(--plum);background:var(--bg);color:var(--ink);-webkit-user-select:text;user-select:text">
    <button type="submit" style="background:var(--plum);color:#fff;touch-action:manipulation">Save</button>
    <button type="button" id="nocancel" style="background:var(--bg);touch-action:manipulation">Cancel</button>
  </form>`;
  document.body.appendChild(box);
  const close = () => { $('newname').blur(); box.style.display = 'none'; };
  $('title').onclick = () => {
    box.style.display = 'flex';
    $('newname').value = petName();
    $('newname').focus();
    $('newname').select();
  };
  $('nocancel').onclick = close;
  box.querySelector('form').onsubmit = e => {
    e.preventDefault();
    const name = $('newname').value.trim().slice(0, 12);
    close();
    if (name) { save.names[save.pet] = name; show(); act('jump', 'I love my name!'); }
  };
})();

// Button wheel: big round buttons, swipe sideways, the middle one grows
(() => {
  const nav = document.querySelector('nav');
  nav.id = 'wheel';
  const style = document.createElement('style');
  style.textContent = `
    #wheel:not([hidden]) { display:flex; flex:none; gap:16px; overflow-x:auto; overflow-y:hidden; scroll-snap-type:x mandatory;
      scrollbar-width:none; align-items:center; padding:20px calc(50% - 39px) 24px }
    #wheel::-webkit-scrollbar { display:none }
    #wheel > :not([hidden]) { display:flex; flex:0 0 78px; width:78px; height:78px; border-radius:50%; border:4px solid #fff;
      align-items:center; justify-content:center; text-align:center; padding:4px; font-size:12px; line-height:1.25;
      scroll-snap-align:center; touch-action:pan-x; transition:scale .15s }
    #wheel > .mid { background:#ffd34d; color:#1f3327 }`;
  document.head.appendChild(style);
  const turn = () => {
    const box = nav.getBoundingClientRect();
    for (const b of nav.children) {
      const r = b.getBoundingClientRect();
      const far = Math.min(1, Math.abs(r.left + r.width / 2 - box.left - box.width / 2) / 94);
      b.style.scale = 1.35 - far * .45;
      b.classList.toggle('mid', far < .5);
    }
  };
  nav.addEventListener('scroll', turn);
  new ResizeObserver(turn).observe(nav);                  // also after Wardrobe or Shop closes
  requestAnimationFrame(() => { nav.scrollLeft = 94; turn(); });   // start on Feed
})();
