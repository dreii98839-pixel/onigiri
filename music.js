// Soft background tune for Catch the Onigiri. Load after the main script in catch.html.
(() => {
  // four different phrases of 16 beats (Hz); 0 is a rest
  const PHRASES = [
    [523, 0, 659, 784, 0, 659, 880, 0, 784, 0, 659, 523, 587, 0, 0, 0],
    [880, 784, 0, 659, 0, 784, 1047, 0, 0, 880, 784, 0, 659, 587, 659, 0],
    [392, 0, 440, 523, 0, 0, 587, 659, 0, 523, 0, 440, 523, 0, 0, 0],
    [659, 659, 0, 587, 0, 523, 0, 784, 880, 0, 1047, 880, 784, 0, 0, 0]
  ];
  const BASS = [[131, 110, 87, 98], [87, 98, 131, 110], [110, 87, 131, 98], [87, 98, 82, 110]];
  let order = [0, 1, 2, 3];
  let audio, timer, step = 0, caught = 0, muted = false;
  try { muted = localStorage.getItem('onigiri-mute') === '1'; } catch {}

  function tone(freq, length, volume, type = 'sine') {
    if (!freq || muted || !audio) return;
    const o = audio.createOscillator(), g = audio.createGain(), t = audio.currentTime;
    o.type = type;
    o.frequency.value = freq;
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(volume, t + .02);
    g.gain.exponentialRampToValueAtTime(.001, t + length);
    o.connect(g).connect(audio.destination);
    o.start(t);
    o.stop(t + length);
  }

  function beat() {
    if (!playing) return stop();
    // shuffle the phrases after each full pass, so the tune keeps changing
    if (step && step % 64 === 0) order.sort(() => Math.random() - .5);
    const part = order[Math.floor(step / 16) % 4], pass = Math.floor(step / 64);
    const note = PHRASES[part][step % 16];
    tone(note, .35, .04, pass % 2 ? 'sine' : 'triangle');
    // an occasional sparkle above the melody
    if (note && Math.random() < .12) tone(note * 2, .15, .015);
    if (step % 4 === 0) tone(BASS[part][(step % 16) / 4], .9, .03);
    step++;
    // gets a little faster as the round goes on
    timer = setTimeout(beat, Math.max(140, 260 - time));
  }
  function stop() { clearTimeout(timer); }

  $('play').addEventListener('click', () => {
    audio ||= new (window.AudioContext || window.webkitAudioContext)();
    audio.resume();
    stop();
    step = 0;
    caught = 0;
    beat();
  });

  // a tiny chime for each catch
  const oldHud = hud;
  hud = function () {
    oldHud();
    if (score > caught) tone(1047 + (score % 5) * 110, .18, .05);
    caught = score;
  };

  const button = document.createElement('button');
  button.style.cssText = 'border:0;background:none;font-size:20px';
  const label = () => {
    button.textContent = muted ? '🔇' : '🔊';
    button.setAttribute('aria-label', muted ? 'Turn sound on' : 'Turn sound off');
  };
  button.onclick = () => {
    muted = !muted;
    try { localStorage.setItem('onigiri-mute', muted ? '1' : '0'); } catch {}
    label();
  };
  label();
  document.querySelector('header').appendChild(button);

  document.addEventListener('visibilitychange', () => {
    if (audio) document.hidden ? audio.suspend() : audio.resume();
  });
})();
