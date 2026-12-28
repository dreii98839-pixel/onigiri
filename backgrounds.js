// Room backgrounds: a Background button, a little shop, and a reveal animation when switching.
// Load after pets.js in pet.html.
(() => {
  const prices = { bedroom: 120, beach: 150, living: 150, fiesta: 180, school: 180, hallway: 200 };
  const titles = { '': 'Green room', bedroom: 'Cozy room', beach: 'Beach day', living: 'Living room', fiesta: 'Fiesta street', school: 'School hallway', hallway: 'Front door' };
  const url = svg => `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;   // for the button icon
  const image = id => id ? `url("bg-${id}.jpg")` : 'none';

  const style = document.createElement('style');
  style.textContent = `
    #stage canvas { position: relative; z-index: 1 }
    #stage.glow::before { z-index: 1 }
    .backdrop { position: absolute; inset: 0; z-index: 0; pointer-events: none; background: center bottom / cover no-repeat }
    #stage.bath .backdrop, #stage.bath .wipe { display: none }
    .backdrop.enter { animation: reveal .9s cubic-bezier(.4, 0, .2, 1) both }
    @keyframes reveal { from { clip-path: circle(0% at 50% 65%); scale: 1.18 } to { clip-path: circle(120% at 50% 65%); scale: 1 } }
    .wipe { position: absolute; left: 50%; top: 65%; width: 40px; height: 40px; margin: -20px; border-radius: 50%; z-index: 2; pointer-events: none;
      border: 4px solid #fff; box-shadow: 0 0 18px #ffd34d, inset 0 0 18px #ffd34d; animation: ring .9s cubic-bezier(.4, 0, .2, 1) forwards }
    @keyframes ring { to { scale: 22; opacity: 0 } }
    #scenes { background: var(--card); border-radius: 22px; padding: 10px; display: grid; gap: 8px; text-align: center; min-width: 0 }
    #scenes[hidden] { display: none }
    #scenes small { opacity: .8 }
    #scenes .row { display: flex; gap: 8px; overflow-x: auto; scroll-snap-type: x proximity; scrollbar-width: none; padding: 2px }
    #scenes .row::-webkit-scrollbar { display: none }
    #scenes .row button { flex: 0 0 92px; padding: 4px 4px 6px; border-radius: 16px; border: 3px solid transparent; background: var(--bg);
      font-size: 11px; line-height: 1.3; scroll-snap-align: center; touch-action: pan-x }
    #scenes .row button[aria-pressed=true] { border-color: #ffd34d }
    #scenes .row i { display: block; height: 78px; border-radius: 10px; margin-bottom: 4px; background: center bottom / cover #243a2c }
    #scenes .row small { display: block; font-size: 10px }
    #scenes > button { background: var(--bg); padding: 10px; touch-action: manipulation }`;
  document.head.appendChild(style);

  // ---- showing the background ----
  let current = '', layer = null;
  function set(id, animate) {
    current = id;
    const old = layer;
    layer = null;
    if (id) {
      layer = document.createElement('div');
      layer.className = 'backdrop';
      layer.style.backgroundImage = image(id);
      if (old) old.after(layer); else $('stage').prepend(layer);
    }
    if (!animate) return old?.remove();
    if (layer) layer.classList.add('enter');
    else if (old) {                              // back to the green room: the old picture shrinks away
      old.classList.remove('enter');
      old.animate([{ clipPath: 'circle(120% at 50% 65%)' }, { clipPath: 'circle(0% at 50% 65%)' }], { duration: 900, easing: 'ease-in-out', fill: 'forwards' });
    }
    if (old) setTimeout(() => old.remove(), 920);
    const ring = document.createElement('span');
    ring.className = 'wipe';
    $('stage').appendChild(ring);
    setTimeout(() => ring.remove(), 950);
    burst(['✨'], 12);
  }

  // ---- the button and its menu ----
  const nav = document.querySelector('nav');
  const button = document.createElement('button');
  button.id = 'scenery'; button.textContent = 'Background';
  button.className = 'rice';                     // same onigiri shape as the other buttons
  button.style.setProperty('--icon', url("<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 48 48'><rect x='5' y='9' width='38' height='30' rx='5' fill='#bfe6ff' stroke='#3a2a20' stroke-width='2.4'/><circle cx='33' cy='18' r='4.5' fill='#ffd34d' stroke='#3a2a20' stroke-width='1.8'/><path d='M6 35 18 22l9 10 5-4 10 8v1q0 2-3 2H9q-3 0-3-2Z' fill='#6fae52' stroke='#3a2a20' stroke-width='2.2' stroke-linejoin='round'/></svg>"));
  nav.insertBefore(button, $('puzzle'));

  const panel = document.createElement('section');
  panel.id = 'scenes'; panel.hidden = true; panel.setAttribute('aria-label', 'Backgrounds');
  panel.innerHTML = '<small>Swipe, then tap a background.</small><div class="row"></div><button>Done</button>';
  $('shop').after(panel);
  const row = panel.querySelector('.row');

  const owns = id => !id || testing || !!save.bgs?.[id];
  function cards() {
    const left = row.scrollLeft;
    row.replaceChildren(...Object.entries(titles).map(([id, title]) => {
      const b = document.createElement('button'), used = (save.bg || '') === id;
      b.innerHTML = '<i></i><span></span><small></small>';
      if (id) b.querySelector('i').style.backgroundImage = image(id);
      b.querySelector('span').textContent = title;
      b.querySelector('small').textContent = used ? '✓ In use' : owns(id) ? 'Tap to use' : '🪙 ' + prices[id];
      b.setAttribute('aria-pressed', used);
      b.onclick = () => {
        wake();
        if ((save.bg || '') === id) return;
        if (!owns(id)) {
          if (save.coins < prices[id]) { beep(220, 180); return act('shake', `I need ${prices[id] - save.coins} more coins.`, 1800); }
          save.coins -= prices[id];
          save.bgs = { ...save.bgs, [id]: true };
        }
        save.bg = id; set(id, true); show(); cards();
        beep(523, 659, 784, 1047); act('jump', id ? `Wow, ${title}!` : 'Home sweet home!', 1500);
      };
      return b;
    }));
    row.scrollLeft = left;
  }
  const open = on => { panel.hidden = !on; nav.hidden = on; if (on) cards(); };
  button.onclick = () => { wake(); open(true); };
  panel.querySelector(':scope > button').onclick = () => open(false);

  // keep the picture matched to the save, for example after coming back from a game
  const oldShow = show;
  show = function () {
    oldShow();
    if ((save.bg || '') !== current) set(titles[save.bg] !== undefined ? save.bg : '', false);
  };
  show();
})();
