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
    set('clean', save.clean, save.clean + '%', save.clean < 25 ? '#d9364f' : '#3fb2e8');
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

  // Simple bath button, so the Clean bar can be refilled
  const bath = document.createElement('button');
  bath.textContent = '🛁 Bath';
  bath.style.touchAction = 'manipulation';
  bath.onclick = () => {
    wake();
    save.clean = 100;
    save.cleanAt = Date.now();
    show();
    beep(500, 700, 900);
    burst(['🫧', '💧'], 8);
    act('love', 'Splish splash!');
  };
  $('feed').after(bath);

  show();
  setInterval(show, 60000);
})();
