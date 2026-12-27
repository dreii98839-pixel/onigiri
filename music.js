// Soft background tune for Catch the Onigiri. Load after the main script in catch.html.
(() => {
  // a bouncy five-note melody (Hz); 0 is a rest
  const TUNE = [523, 659, 784, 659, 880, 784, 659, 0, 587, 659, 784, 587, 523, 587, 523, 0];
  const BASS = [131, 110, 147, 98];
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
    tone(TUNE[step % TUNE.length], .28, .045, 'triangle');
    if (step % 4 === 0) tone(BASS[(step / 4) % BASS.length], .8, .035);
    step++;
    // gets a little faster as the round goes on
    timer = setTimeout(beat, 260 - (ROUND - time) * 2);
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
