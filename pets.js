// Choosing a pet: first-time picker, cardboard unboxing and Other Pets. Load after the main script.
(() => {
  const PRICE = 15;                                           // QR codes for each extra pet

  // redeem.html counts verified QR codes in save.claimed; each new one is also one stamp
  function countCodes() {
    const fresh = (save.claimed || 0) - (save.claims || 0);
    if (fresh > 0) { save.claims = save.claimed; save.stamps = (save.stamps || 0) + fresh; }
  }
  // if a code is redeemed in another tab while the pet is open, pick it up instead of saving over it
  addEventListener('storage', e => {
    if (e.key !== KEY || !e.newValue) return;
    try { Object.assign(save, JSON.parse(e.newValue)); show(); } catch {}
  });

  const style = document.createElement('style');
  style.textContent = `
    .over { position: fixed; inset: 0; z-index: 30; background: var(--bg); color: var(--ink); overflow: auto; text-align: center }
    .sheet { max-width: 430px; min-height: 100%; margin: auto; display: flex; flex-direction: column; gap: 10px;
      padding: calc(16px + env(safe-area-inset-top)) 16px calc(16px + env(safe-area-inset-bottom)) }
    .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 8px }
    .grid button { display: flex; flex-direction: column; align-items: center; padding: 6px; border: 3px solid transparent; border-radius: 18px; font-size: 14px }
    .grid img { width: 96px; height: 96px }
    .grid small { font-size: 11px; color: #c98a00 }
    .grid button[aria-pressed=true] { border-color: #ffd34d }
    .grid .lock img { filter: grayscale(1) brightness(.55) }
    .sheet .go { background: var(--plum); color: #fff }
    #unbox { background: #16231b; overflow: hidden }
    #unbox canvas { width: 100%; height: 100%; object-fit: contain }
    #unbox button { position: absolute; left: 50%; bottom: calc(14px + env(safe-area-inset-bottom)); transform: translateX(-50%); width: min(300px, 80%); background: #c63d5a; color: #fff }`;
  document.head.appendChild(style);

  // small pictures of the eight characters, drawn once with the game's own 3D shapes
  let pictures;
  function portraits() {
    if (pictures) return pictures;
    const studio = new THREE.Scene(), eye = new THREE.PerspectiveCamera(35, 1, .1, 10);
    const r = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    r.outputEncoding = THREE.sRGBEncoding; r.setSize(480, 480, false);
    const lamp = new THREE.DirectionalLight('#fff', .6); lamp.position.set(-1, 2, 2);
    studio.add(lamp, new THREE.HemisphereLight('#fff', '#b8a894', .8));
    eye.position.set(0, -.04, 1.45);
    pictures = cast.map(c => {
      const friend = makeFriend(c); studio.add(friend); r.render(studio, eye);
      const url = r.domElement.toDataURL(); studio.remove(friend); return url;
    });
    r.dispose?.(); r.forceContextLoss?.();
    return pictures;
  }

  const nav = document.querySelector('nav');
  function overlay(id) {
    const o = document.createElement('div');
    o.className = 'over'; o.id = id; nav.hidden = true; document.body.appendChild(o);
    return o;
  }
  const close = o => { o.remove(); nav.hidden = false; touched = performance.now(); asleep = false; };
  const nameOf = i => save.names[i] || names[i];
  function card(i, note, locked, onclick) {
    const b = document.createElement('button');
    b.className = locked ? 'lock' : '';
    b.innerHTML = `<img alt="" src="${portraits()[i]}"><b></b><small></small>`;
    b.querySelector('b').textContent = nameOf(i);
    b.querySelector('small').textContent = note;
    b.onclick = () => onclick(b);
    return b;
  }

  // ---- first visit: pick a buddy ----
  function picker() {
    const o = overlay('picker');
    o.innerHTML = '<div class="sheet"><h2>Choose your buddy</h2><p>Pick one. It is yours for free.</p><div class="grid"></div><button class="go" disabled>Tap a buddy</button></div>';
    const go = o.querySelector('.go');
    let pick;
    cast.forEach((_, i) => o.querySelector('.grid').appendChild(card(i, '', false, b => {
      wake(); beep(600, 800); pick = i;
      o.querySelectorAll('.grid button').forEach(x => x.setAttribute('aria-pressed', x === b));
      go.disabled = false; go.textContent = 'Choose ' + nameOf(i);
    })));
    go.onclick = () => {
      wake(); save.chosen = true; save.pet = pick; save.pets[pick] = true; build(); show();
      o.remove(); unbox(pick);
    };
  }

  // ---- the chosen pet jumps out of a cardboard box ----
  function unbox(i) {
    const o = overlay('unbox');
    o.innerHTML = '<canvas width="720" height="1280"></canvas><button hidden>Start playing</button>';
    const c = o.querySelector('canvas').getContext('2d'), done = o.querySelector('button');
    c.scale(2, 2);
    done.onclick = () => { close(o); act('jump', `Hi, I am ${nameOf(i)}!`, 1800); };

    const sprite = document.createElement('canvas');
    const img = new Image();
    img.onload = () => {                                      // trim the empty space around the pet
      sprite.width = img.width; sprite.height = img.height;
      const s = sprite.getContext('2d'); s.drawImage(img, 0, 0);
      const data = s.getImageData(0, 0, img.width, img.height).data;
      let x0 = img.width, y0 = img.height, x1 = 0, y1 = 0;
      for (let y = 0; y < img.height; y++) for (let x = 0; x < img.width; x++) if (data[(y * img.width + x) * 4 + 3] > 20) {
        x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
      }
      if (x1 > x0) {
        const cut = s.getImageData(x0, y0, x1 - x0 + 1, y1 - y0 + 1);
        sprite.width = cut.width; sprite.height = cut.height; s.putImageData(cut, 0, 0);
      }
      start = performance.now(); requestAnimationFrame(frame);
    };
    img.src = portraits()[i];

    const poly = (color, ...points) => {
      c.beginPath(); points.forEach(([x, y], k) => k ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath();
      c.fillStyle = color; c.fill(); c.strokeStyle = '#7d5a36'; c.lineWidth = 2; c.stroke();
    };
    const A = [52, 450], B = [196, 450], C = [196, 556], D = [52, 556], E = [246, 420], F = [246, 526], G = [102, 420];
    const flap = (a, b, shut, open, t, color) => {
      const dx = shut[0] + (open[0] - shut[0]) * t, dy = shut[1] + (open[1] - shut[1]) * t;
      poly(color, a, b, [b[0] + dx, b[1] + dy], [a[0] + dx, a[1] + dy]);
    };
    const back = t => {
      poly('#6e4e30', A, B, E, G);
      if (t > .02) { flap(G, E, [-25, 15], [4, -58], t, '#cfa06f'); flap(A, G, [72, 0], [-40, -30], t, '#b98a5a'); }
    };
    const front = t => {
      poly('#c29262', A, B, C, D); poly('#a87b4f', B, E, F, C);
      c.fillStyle = '#d9b98c'; c.fillRect(112, 450, 24, 106);                  // packing tape
      c.fillStyle = c.strokeStyle = '#6b4a2a'; c.lineWidth = 3;
      for (const x of [66, 80]) {                                              // "this way up" arrows
        c.beginPath(); c.moveTo(x, 536); c.lineTo(x, 514); c.stroke();
        c.beginPath(); c.moveTo(x - 6, 518); c.lineTo(x, 508); c.lineTo(x + 6, 518); c.fill();
      }
      c.font = 'bold 10px system-ui'; c.textAlign = 'center';
      c.fillText('NORI', 164, 512); c.fillText('DAILY', 164, 524);
      flap(E, B, [-72, 0], [46, -12], t, '#c99b6b'); flap(A, B, [25, -15], [-6, 46], t, '#d6a979');
      if (t < .02) { poly('#d2a576', A, B, E, G); poly('#d9b98c', [112, 450], [136, 450], [186, 420], [162, 420]); }
    };

    let start, stage = 0;
    function frame(now) {
      if (!o.isConnected) return;
      const t = (now - start) / 1000, open = Math.max(0, Math.min(1, (t - .9) / .35));
      c.fillStyle = '#16231b'; c.fillRect(0, 0, 360, 640);
      const glow = c.createRadialGradient(180, 330, 0, 180, 330, 190);
      glow.addColorStop(0, '#585326'); glow.addColorStop(1, '#16231b');
      c.fillStyle = glow; c.fillRect(0, 0, 360, 640);
      c.fillStyle = '#1d2e23'; c.fillRect(0, 520, 360, 120);
      c.fillStyle = '#eef3e6'; c.textAlign = 'center'; c.font = 'bold 26px system-ui';
      c.fillText(t > 2.4 ? `Meet ${nameOf(i)}!` : 'Opening your box...', 180, 66);
      const shake = t < .9 ? Math.sin(t * 40) * 4 * t / .9 : 0;
      c.save(); c.translate(shake, 0); back(open); c.restore();

      const j = Math.max(0, Math.min(1, (t - 1.25) / 1.35));  // one jump, like the AR page
      let x = 150 + 112 * j, y = 462 + 126 * j - Math.sin(j * Math.PI) * 250, angle = Math.sin(j * Math.PI * 4) * .2;
      if (j === 1) { y -= Math.abs(Math.sin((t - 2.6) * 6)) * 22; angle = Math.sin(t * 5) * .07; }
      const h = 170 * (.25 + .75 * Math.min(1, j * 2.2)), w = h * sprite.width / sprite.height;
      const jumper = () => { c.save(); c.translate(x, y - h / 2); c.rotate(-angle); c.drawImage(sprite, -w / 2, -h / 2, w, h); c.restore(); };
      const box = () => { c.save(); c.translate(shake, 0); front(open); c.restore(); };
      if (t <= 1.25) box(); else if (j < .3) { jumper(); box(); } else { box(); jumper(); }

      if (stage === 0 && t > 1.25) { stage = 1; beep(400, 600, 900); }
      if (t > 2.6) {
        if (stage === 1) { stage = 2; done.hidden = false; beep(523, 659, 784, 1047); }
        if (t < 8) for (let k = 0; k < 46; k++) {             // confetti
          c.fillStyle = ['#ffd34d', '#ff6f86', '#7fc8f0', '#8fe08f'][k % 4];
          c.fillRect((k * 83) % 340 + 10, 90 + (k * 47) % 120 + (t - 2.6) * (70 + k % 5 * 18), 5, 10);
        }
      }
      requestAnimationFrame(frame);
    }
  }

  // ---- Other Pets ----
  function others() {
    const o = overlay('others');
    o.innerHTML = '<div class="sheet"><h2>🐾 Other Pets</h2><p class="stamps"></p><div class="grid"></div><p class="note" role="status"></p><button>⬅ Back to pet</button></div>';
    o.querySelector('.sheet > button').onclick = () => close(o);
    const draw = () => {
      o.querySelector('.stamps').textContent = testing ? '🧪 Test mode: everything unlocked' : `🎟️ QR stamps: ${save.stamps || 0} of ${PRICE}`;
      o.querySelector('.grid').replaceChildren(...cast.map((_, i) => {
        const owned = testing || save.pets[i];
        return card(i, i === save.pet ? '✓ With you' : owned ? 'Tap to play' : `🎟️ ${PRICE} codes`, !owned, () => {
          wake();
          if (!owned) {
            if ((save.stamps || 0) < PRICE) {
              beep(220, 180);
              return o.querySelector('.note').textContent = `${PRICE - (save.stamps || 0)} more QR codes to unlock ${nameOf(i)}.`;
            }
            if (!confirm(`Use ${PRICE} QR stamps to unlock ${nameOf(i)}?`)) return;
            save.stamps -= PRICE; save.pets[i] = true;
          }
          save.pet = i; build(); show(); beep(500, 700); close(o); act('jump', `Hi, I am ${nameOf(i)}!`);
        });
      }));
    };
    draw();
  }

  const unlocked = () => testing || (save.claims || 0) >= 1;
  $('swap').onclick = () => {
    wake();
    if (!unlocked()) { beep(220, 180); return act('shake', 'Claim 1 QR code to meet the others!', 2000); }
    others();
  };

  save.pets = save.pets || {};
  const oldShow = show;
  show = function () {
    countCodes();
    oldShow();
    const label = unlocked() ? '🐾 Other Pets' : '🔒 Other Pets';
    if ($('swap').textContent !== label) $('swap').textContent = label;
  };
  show();
  if (!save.chosen) picker();
})();
