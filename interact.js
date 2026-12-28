// Eyes that follow your finger, petting, cuddling, double-tap tricks, and sound with a soft tune.
// Load this last in pet.html.
(() => {
  const HOLD_MS = 500, DOUBLE_MS = 320, SPIN_LEVEL = 3, FLIP_LEVEL = 5;
  const canvas = view.domElement;
  canvas.style.touchAction = 'none';                  // so dragging on the pet does not scroll the page

  // ---- Sound on / off (same setting as Catch the Onigiri) ----
  let muted = false;
  try { muted = localStorage.getItem('onigiri-mute') === '1'; } catch {}
  const oldBeep = beep;
  beep = function (...notes) { if (!muted) oldBeep(...notes); };

  const TUNE = [523, 0, 659, 0, 784, 659, 0, 0, 587, 0, 698, 0, 880, 784, 0, 0,
                523, 0, 659, 0, 784, 1047, 0, 0, 880, 784, 659, 0, 587, 523, 0, 0];
  const BASS = [131, 175, 147, 196];
  let step = 0, timer;
  function tone(freq, length, volume) {
    if (!freq) return;
    const o = ctx.createOscillator(), v = ctx.createGain(), t = ctx.currentTime;
    o.type = 'sine'; o.frequency.value = freq;
    v.gain.setValueAtTime(0, t);
    v.gain.linearRampToValueAtTime(volume, t + .04);
    v.gain.exponentialRampToValueAtTime(.001, t + length);
    o.connect(v); v.connect(ctx.destination); o.start(t); o.stop(t + length);
  }
  function music() {
    clearTimeout(timer);
    if (muted || !ctx || document.hidden) return;
    tone(TUNE[step % TUNE.length], .5, .025);
    if (step % 8 === 0) tone(BASS[(step / 8) % BASS.length], 1.6, .02);
    step++;
    timer = setTimeout(music, 330);
  }
  // phones only allow sound after a touch, so the tune starts with the first one
  let started = false;
  addEventListener('pointerup', () => {
    if (started || muted) return;
    started = true; wake(); music();
  });
  document.addEventListener('visibilitychange', () => { if (started) music(); });

  const sound = document.createElement('button');
  sound.style.cssText = 'position:absolute;top:8px;right:8px;z-index:4;width:40px;height:40px;padding:0;border-radius:50%;font-size:18px;touch-action:manipulation';
  const label = () => {
    sound.textContent = muted ? '🔇' : '🔊';
    sound.setAttribute('aria-label', muted ? 'Turn sound on' : 'Turn sound off');
  };
  sound.onpointerup = e => e.stopPropagation();
  sound.onclick = () => {
    muted = !muted;
    try { localStorage.setItem('onigiri-mute', muted ? '1' : '0'); } catch {}
    label(); started = true; wake(); music();
  };
  label();
  $('stage').appendChild(sound);

  // ---- Eyes follow the finger ----
  let look = { x: 0, y: 0 }, lookUntil = 0, eyeX = 0, eyeY = 0;
  const clamp = v => Math.max(-1, Math.min(1, v));
  function watch(e) {
    const box = canvas.getBoundingClientRect();
    look = { x: clamp((e.clientX - box.left - box.width / 2) / (box.width * .35)),
             y: clamp((box.top + box.height * .45 - e.clientY) / (box.height * .3)) };
    lookUntil = performance.now() + 1500;
  }
  addEventListener('pointerdown', watch);
  addEventListener('pointermove', watch);

  // ---- Touching the pet: tap, double tap, drag to pet, hold to cuddle ----
  let press = null, lastTap = 0, taps = [], trick = 0;
  function cuddle() {
    if (!press || press.petting) return;
    press.cuddling = true;
    act('love', 'Mmm... cuddles!', 700);
    beep(523, 659); burst(['💗'], 3);
    let beats = 0;
    press.loop = setInterval(() => {
      action = 'love'; until = touched = performance.now() + 700;
      if (++beats % 3 === 0) burst(['💗'], 2);
    }, 250);
  }
  // ---- Which part of the pet is under the finger? null when the touch misses the pet ----
  const ray = new THREE.Raycaster(), spot = new THREE.Vector2();
  const shown = o => !o || (o.visible && shown(o.parent));          // hidden faces and props do not count
  function partAt(e) {
    const box = canvas.getBoundingClientRect();
    spot.set((e.clientX - box.left) / box.width * 2 - 1, 1 - (e.clientY - box.top) / box.height * 2);
    pet.updateMatrixWorld();
    ray.setFromCamera(spot, cam);
    const hit = ray.intersectObject(pet, true).find(h => shown(h.object));
    if (!hit) return null;
    const y = pet.worldToLocal(hit.point.clone()).y;              // height on the pet itself
    return y > -.14 ? 'head' : y > -.27 ? 'body' : 'feet';
  }
  function tap(part) {
    const now = performance.now();
    taps = taps.filter(t => now - t < 2000).concat(now);
    if (taps.length > 5) { beep(220, 180); return act('shake', 'Hey, that is too many pokes!', 1500); }
    if (now - lastTap < DOUBLE_MS) {                  // double tap: tricks
      lastTap = 0;
      const canSpin = testing || level() >= SPIN_LEVEL, canFlip = testing || level() >= FLIP_LEVEL;
      if (!canSpin) { beep(660, 880); return act('giggle', `I learn a trick at level ${SPIN_LEVEL}!`, 1500); }
      const flip = canFlip && trick++ % 2 === 1;
      beep(523, 784, 1047); burst(['✨'], 8);
      return act(flip ? 'flip' : 'spin', flip ? 'Backflip!' : 'Wheee!', 1100);
    }
    lastTap = now;
    if (part === 'head') { beep(660, 880); burst(['💗'], 4); act('love', 'I like head pats!'); }
    else if (part === 'body') { beep(880, 990, 880); act('giggle', 'Hehe, that tickles!'); }
    else { beep(300, 600); act('jump', 'Boing!'); }
  }
  canvas.onpointerdown = e => {
    const part = partAt(e);
    if (!part) return;                                // the room around the pet does nothing
    wake();
    if (asleep) { beep(330, 440); return act('jump', 'Oh! I was napping.'); }
    canvas.setPointerCapture(e.pointerId);
    press = { part, x: e.clientX, y: e.clientY, lastX: e.clientX, lastY: e.clientY, travel: 0 };
    press.hold = setTimeout(cuddle, HOLD_MS);
  };
  canvas.onpointermove = e => {
    if (!press || press.cuddling) return;
    press.travel += Math.hypot(e.clientX - press.lastX, e.clientY - press.lastY);
    press.lastX = e.clientX; press.lastY = e.clientY;
    if (press.travel < 30 || !partAt(e)) return;     // only strokes on the pet count
    clearTimeout(press.hold);
    const now = performance.now();
    if (!press.petting) { press.petting = true; press.hearts = 0; act('love', 'That feels nice...', 700); beep(660, 880); }
    action = 'love'; until = touched = now + 700;
    if (now - press.hearts > 350) { press.hearts = now; burst(['💗'], 1); }
  };
  function release(e) {
    if (!press) return;
    clearTimeout(press.hold); clearInterval(press.loop);
    if (e.type === 'pointerup' && !press.petting && !press.cuddling) tap(press.part);
    press = null;
  }
  canvas.onpointerup = canvas.onpointercancel = canvas.onlostpointercapture = release;

  // ---- Applied just before each frame is drawn ----
  const render = view.render.bind(view);
  view.render = (world, camera) => {
    const { eyes, front } = pet.userData, watching = !asleep && performance.now() < lookUntil;
    eyeX += ((watching ? look.x * .016 : 0) - eyeX) * .25;
    eyeY += ((watching ? look.y * .012 : 0) - eyeY) * .25;
    eyes.forEach(o => {
      const rest = o.userData.home || (o.userData.home = { x: o.position.x, y: o.position.y, z: o.position.z });
      const x = rest.x + eyeX, y = rest.y + eyeY;
      o.position.set(x, y, rest.z + front(x, y) - front(rest.x, rest.y) + .002);
    });

    const k = Math.min(1, (performance.now() - from) / 1000), ease = k * k * (3 - 2 * k), hop = Math.sin(k * Math.PI);
    if (action === 'spin') { pet.rotation.set(0, ease * Math.PI * 4, 0); pet.position.y += hop * .08; }
    if (action === 'flip') {                          // turns around the middle of the body
      const turn = -ease * Math.PI * 2, mid = -.04;
      pet.rotation.set(turn, 0, 0);
      pet.position.set(0, mid - mid * Math.cos(turn) + hop * .17, -mid * Math.sin(turn));
    }
    render(world, camera);
  };
})();
