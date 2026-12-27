// Room backgrounds: a Background button, a little shop, and a reveal animation when switching.
// Load after pets.js in pet.html.
(() => {
  const rect = (x, y, w, h, f, extra = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}" ${extra}/>`;
  const circ = (x, y, r, f, extra = '') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" ${extra}/>`;
  const path = (d, f, extra = '') => `<path d="${d}" fill="${f}" ${extra}/>`;
  const sky = (...c) => `<linearGradient id="s" x1="0" y1="0" x2="0" y2="1">${c.map((v, i) => `<stop offset="${i / (c.length - 1)}" stop-color="${v}"/>`).join('')}</linearGradient>` + rect(0, 0, 360, 480, 'url(#s)');
  const times = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
  const cloud = (x, y, k = 1) => `<g transform="translate(${x} ${y}) scale(${k})" opacity=".9">${circ(0, 0, 18, '#fff')}${circ(22, -8, 24, '#fff')}${circ(48, 0, 18, '#fff')}${rect(0, 0, 48, 18, '#fff')}</g>`;
  const rand = i => { const v = Math.sin(i * 12.9898 + 4.1) * 43758.5453; return v - Math.floor(v); };   // same scatter every time
  const stars = n => times(n, i => circ(rand(i) * 355, rand(i + 99) * 330, i % 9 ? 1.4 : 2.6, '#fff', `opacity="${.5 + i % 3 * .25}"`));
  
  const backgrounds = {
    bedroom: () => rect(0, 0, 360, 480, '#f6d9c9') + times(10, i => rect(i * 38 + 6, 0, 16, 390, '#f2cbb8'))
      + rect(30, 70, 130, 130, '#8a5a36', 'rx="8"') + rect(40, 80, 110, 110, '#bfe6ff') + cloud(60, 122, .7) + rect(92, 80, 6, 110, '#8a5a36') + rect(40, 132, 110, 6, '#8a5a36')
      + path('M26 64Q62 130 34 210L20 210V64Z', '#e0607b') + path('M164 64Q128 130 156 210L170 210V64Z', '#e0607b')
      + rect(0, 390, 360, 90, '#b9834f') + times(4, i => rect(0, 408 + i * 22, 360, 2, '#9a6a3c')),
    park: () => sky('#8fd0ff', '#d9f2ff') + circ(300, 66, 34, '#ffe27a') + cloud(36, 90) + cloud(210, 150, .7)
      + path('M0 330Q90 250 200 330T360 300V480H0Z', '#9ed57a') + path('M0 390Q120 340 240 385T360 370V480H0Z', '#78bf58')
      + [[38, 318], [322, 300]].map(([x, y]) => rect(x - 7, y, 14, 62, '#8a5a36') + circ(x, y - 14, 36, '#4f9a52') + circ(x - 20, y + 6, 24, '#5aa85a') + circ(x + 20, y + 4, 24, '#5aa85a')).join('')
      + times(16, i => circ((i * 71 + 15) % 350, 408 + (i * 29) % 64, 4, ['#fff', '#ffd34d', '#ff8fab'][i % 3])),
    beach: () => sky('#7fc8f0', '#fdebc8') + circ(72, 96, 36, '#fff0a8') + cloud(220, 90, .8) + rect(0, 270, 360, 120, '#3aa6c9')
      + times(4, i => path(`M0 ${292 + i * 26}q30 -9 60 0t60 0t60 0t60 0t60 0t60 0`, 'none', 'stroke="#bfeaf5" stroke-width="3" opacity=".7"'))
      + path('M0 372Q180 340 360 384V480H0Z', '#f2d59a') + path('M318 390Q300 280 322 190', 'none', 'stroke="#9a6a43" stroke-width="12" stroke-linecap="round"')
      + ['-40 -6', '-30 34', '34 -18', '40 26', '0 -40'].map(p => { const [x, y] = p.split(' ').map(Number); return path(`M322 190Q${322 + x} ${170 + y} ${322 + x * 1.7} ${196 + y}Q${322 + x * .7} ${196 + y * .6} 322 190Z`, '#3f9a58'); }).join('')
      + circ(60, 438, 24, '#ef5b72') + path('M60 414V462M36 438H84', 'none', 'stroke="#fff" stroke-width="5"'),
    night: () => sky('#0f1640', '#3b2f6b') + stars(60) + circ(288, 82, 34, '#fff3c4') + circ(274, 72, 30, '#1a1f4c')
      + times(9, i => rect(i * 42 - 6, 330 - (i * 37) % 80, 38, 160, '#1c1b3f') + times(3, j => rect(i * 42 + 3 + (j % 2) * 14, 350 - (i * 37) % 80 + j * 18, 8, 9, '#ffd76a')))
      + rect(0, 390, 360, 90, '#2a2350'),
    sakura: () => sky('#ffd6e4', '#fff3e8') + path('M110 330L180 214L250 330Z', '#8fa6c8') + path('M160 247L180 214L200 247L190 241L180 252L170 241Z', '#fff')
      + path('M0 330Q180 300 360 330V480H0Z', '#a9d18a') + path('M140 480L172 330H190L232 480Z', '#e6d3b3')
      + [[30, 120, 1], [330, 96, -1]].map(([x, y, s]) => path(`M${x} 400Q${x + s * 4} 260 ${x + s * 30} ${y + 50}`, 'none', 'stroke="#7a5238" stroke-width="16" stroke-linecap="round"')
        + times(11, i => circ(x + s * ((i * 37) % 90 - 10), y + (i * 29) % 90, 24 - i % 3 * 4, ['#ffb7c9', '#ffc9d8', '#ffa3bd'][i % 3]))).join('')
      + times(28, i => `<ellipse cx="${(i * 83 + 20) % 350}" cy="${200 + (i * 47) % 270}" rx="5" ry="3" fill="#ff9dba" transform="rotate(${i * 40} ${(i * 83 + 20) % 350} ${200 + (i * 47) % 270})"/>`),
    fuji: () => sky('#3d3a78', '#e8708a', '#ffc37a') + circ(180, 150, 62, '#ffe0a0') + path('M20 390L150 190Q180 170 210 190L340 390Z', '#4b4378')
      + path('M150 190Q180 170 210 190L238 233L214 222L196 244L178 224L158 242L144 222L122 233Z', '#fff4ee')
      + rect(0, 370, 360, 110, '#5a3f6e') + times(6, i => rect(40 + i * 46, 382 + (i % 3) * 14, 60, 4, '#ffb38a', 'opacity=".5" rx="2"'))
      + path('M16 390V300M70 390V300M2 300H84M10 320H76', 'none', 'stroke="#d64532" stroke-width="9"') + rect(0, 420, 360, 60, '#2f2748'),
    tatami: () => rect(0, 0, 360, 480, '#efe4c8') + rect(20, 60, 320, 290, '#fbf6e6', 'stroke="#6b4a35" stroke-width="10"')
      + times(7, i => rect(20 + i * 46, 60, 4, 290, '#6b4a35')) + times(5, i => rect(20, 60 + i * 58, 320, 4, '#6b4a35'))
      + rect(0, 0, 360, 34, '#6b4a35') + rect(0, 362, 360, 28, '#8a6247')
      + rect(0, 390, 360, 90, '#b9c47a') + [0, 180].map(x => rect(x, 390, 8, 90, '#3f5c3a')).join('') + rect(0, 434, 360, 6, '#3f5c3a'),
    terraces: () => sky('#9fdcff', '#eaf8ff') + cloud(40, 76, .8) + cloud(250, 118, .6)
      + path('M0 250L90 140L170 240L260 130L360 230V480H0Z', '#5f8f6a')
      + times(7, i => path(`M0 ${236 + i * 34}Q${90 + i % 2 * 60} ${204 + i * 34} 180 ${240 + i * 34}T360 ${232 + i * 34}V480H0Z`, ['#a7d65c', '#8cc44a'][i % 2], 'stroke="#7a6a3a" stroke-width="5"'))
      + path('M268 268L300 238L332 268Z', '#8a5a36') + rect(278, 268, 44, 22, '#b9834f') + rect(283, 290, 5, 16, '#6b4127') + rect(312, 290, 5, 16, '#6b4127'),
    mayon: () => sky('#7ec4ee', '#ffe9c2') + cloud(30, 80) + cloud(248, 112, .7) + path('M30 350L165 144Q180 130 195 144L330 350Z', '#5b7b86')
      + cloud(158, 128, .6) + path('M0 340Q100 312 200 344T360 332V480H0Z', '#6fae52') + rect(0, 372, 360, 40, '#4fb6d0') + path('M0 406Q180 388 360 412V480H0Z', '#8cc860')
      + [[26, 250], [336, 268]].map(([x, y]) => path(`M${x} 420Q${x - 8} 340 ${x} ${y}`, 'none', 'stroke="#8a5a36" stroke-width="10"')
        + [[-46, 8], [46, 8], [-30, -26], [30, -26], [0, -36]].map(([a, b]) => path(`M${x} ${y}Q${x + a * .6} ${y + b - 20} ${x + a} ${y + b + 12}Q${x + a * .4} ${y + b * .3} ${x} ${y}Z`, '#2f8a4a')).join('')).join(''),
    fiesta: () => sky('#8fd4ff', '#fff1cf')
      + path('M0 390V220L60 180L120 220V390Z', '#f3a15f') + path('M240 390V200L300 160L360 200V390Z', '#7fb6a4')
      + [[20, 250], [70, 250], [262, 232], [314, 232]].map(([x, y]) => rect(x, y, 30, 34, '#fbf3dc', 'stroke="#6b4127" stroke-width="4"') + rect(x + 13, y, 4, 34, '#6b4127')).join('')
      + [[40, 10], [110, 40], [180, 0]].map(([y, shift], r) => path(`M0 ${y}Q180 ${y + 56} 360 ${y}`, 'none', 'stroke="#7a5238" stroke-width="2"')
        + times(14, i => { const x = i * 27 + shift % 24, t = x / 360, yy = y + 112 * t * (1 - t); return path(`M${x} ${yy}h20l-10 24Z`, ['#d6343c', '#ffd34d', '#3f9a68', '#4f86b8'][(i + r) % 4]); })).join('')
      + rect(0, 390, 360, 90, '#c9b8a0') + times(9, i => rect(i * 44, 390, 2, 90, '#b3a18a')) + rect(0, 432, 360, 2, '#b3a18a'),
    shop: () => rect(0, 0, 360, 480, '#fff1d6') + times(10, i => rect(i * 36, 0, 36, 62, i % 2 ? '#fff' : '#c63d5a') + circ(i * 36 + 18, 62, 18, i % 2 ? '#fff' : '#c63d5a'))
      + rect(84, 94, 192, 46, '#24412f', 'rx="12"') + `<text x="180" y="125" text-anchor="middle" font-family="system-ui,sans-serif" font-size="25" font-weight="800" fill="#fff1d6">NORI DAILY</text>`
      + [196, 278].map(y => rect(16, y + 46, 328, 10, '#9a6a43', 'rx="3"') + times(6, i => path(`M${52 + i * 52} ${y}q8 0 22 34q4 12-10 12h-24q-14 0-10-12q14-34 22-34Z`, '#fffdf6', 'stroke="#d8c6a8" stroke-width="2"') + rect(42 + i * 52, y + 28, 20, 18, '#24412f'))).join('')
      + rect(0, 390, 360, 90, '#c29262') + times(8, i => rect(i * 48, 390, 24, 90, '#b4824f')),
    space: () => sky('#05071c', '#241a4a') + stars(90) + circ(78, 112, 40, '#f29a5a') + `<ellipse cx="78" cy="112" rx="68" ry="15" fill="none" stroke="#ffd9a0" stroke-width="6" transform="rotate(-16 78 112)"/>`
      + circ(302, 210, 24, '#6fc3d8') + circ(294, 202, 7, '#a9e0c0') + path('M0 392Q180 340 360 392V480H0Z', '#8b88a8')
      + [[50, 428, 18], [300, 446, 24], [120, 462, 11], [240, 408, 9]].map(([x, y, r]) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * .4}" fill="#6f6c8e"/>`).join('')
  };
  const picture = id => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 480" width="360" height="480">${backgrounds[id]()}</svg>`;

  const prices = { bedroom: 120, park: 100, beach: 150, night: 150, sakura: 200, fuji: 220, tatami: 180, terraces: 200, mayon: 220, fiesta: 180, shop: 160, space: 250 };
  const titles = { '': 'Green room', bedroom: 'Cozy bedroom', park: 'Sunny park', beach: 'Beach day', night: 'Starry night', sakura: 'Sakura garden',
    fuji: 'Mount Fuji', tatami: 'Tatami room', terraces: 'Rice terraces', mayon: 'Mayon view', fiesta: 'Fiesta street', shop: 'Nori Daily shop', space: 'Outer space' };
  const url = svg => `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
  const image = id => id ? url(picture(id)) : 'none';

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
