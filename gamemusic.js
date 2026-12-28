// A different looping tune for each mini game (Catch the Onigiri has its own in music.js).
// Plays only while a round is on, and follows the same sound setting as the rest of the game.
(() => {
  const page = location.pathname.split('/').pop().replace('.html', '');
  // melody: MIDI note numbers, one per half beat, 0 is a rest. bass: one note per bar (8 half beats)
  const TUNES = {
    puzzle: { bpm: () => 116, lead: 'triangle', sparkle: true, drums: 'x...h...x.h.h...',
      active: () => !solved(), bass: [48, 45, 41, 43, 48, 45, 50, 43],
      melody: [72,0,76,79, 0,76,72,0,  69,0,72,76, 0,72,69,0,  65,69,72,0, 77,0,76,74,  71,0,74,79, 0,77,74,0,
               76,76,0,79, 84,0,79,0,  81,0,76,0, 72,74,76,0,  74,0,77,81, 0,77,74,0,  79,77,74,71, 72,0,0,0] },
    perfect: { bpm: () => 138, lead: 'square', drums: 'x.h.s.h.x.x.s.hh',
      active: () => playing, bass: [43, 43, 40, 40, 36, 36, 38, 38],
      melody: [67,0,67,71, 74,0,71,0,  76,74,71,0, 74,0,0,0,  64,0,67,71, 76,0,74,0,  71,69,67,0, 69,0,0,0,
               72,0,72,76, 79,0,76,0,  79,81,79,76, 74,0,71,0,  74,0,74,78, 81,0,78,0,  79,0,74,0, 67,0,0,0] },
    bento: { bpm: () => Math.min(200, 148 + served * 3), lead: 'square', drums: 'xhshxhshxhshxxss',   // faster every order
      active: () => playing, bass: [45, 41, 48, 43, 45, 41, 43, 40],
      melody: [69,72,76,72, 81,0,76,0,  77,76,72,69, 77,0,72,0,  67,72,76,79, 76,0,72,0,  71,74,79,74, 83,0,79,0,
               81,81,0,79, 76,0,72,74,  77,0,81,77, 76,74,72,0,  74,71,67,71, 74,76,77,79,  80,0,76,0, 71,0,68,0] },
    matcha: { bpm: () => 108, lead: 'pluck', drums: 'x..h..h.x.h...h.',
      active: () => step !== 'idle' && step !== 'done', bass: [50, 45, 47, 45, 50, 52, 47, 45],
      melody: [74,76,79,0, 81,0,79,76,  81,0,86,83, 81,0,0,0,  83,81,79,0, 76,0,79,81,  76,0,74,71, 74,0,0,0,
               86,0,83,81, 83,86,88,0,  88,86,83,0, 81,0,83,0,  79,81,83,86, 83,81,79,76,  79,0,76,0, 74,0,0,0] },
    rps: { bpm: () => 150, lead: 'sawtooth', drums: 'x.h.s.hxx.hxs.h.',
      active: () => !$('moves').hidden, bass: [40, 40, 36, 38, 40, 40, 45, 47],
      melody: [76,0,76,79, 0,76,83,0,  82,83,79,76, 74,0,76,0,  72,0,72,76, 79,0,76,72,  74,0,78,81, 78,74,73,74,
               76,79,83,88, 0,86,83,0,  86,83,79,76, 79,0,76,0,  81,0,81,84, 88,0,84,81,  83,0,87,0, 90,0,87,83] }
  };
  const tune = TUNES[page];
  if (!tune) return;

  let audio, noise, step = 0, next = 0, muted = false;
  try { muted = localStorage.getItem('onigiri-mute') === '1'; } catch {}
  const hz = n => 440 * 2 ** ((n - 69) / 12);

  function tone(note, at, length, volume, type) {
    const o = audio.createOscillator(), g = audio.createGain();
    o.type = type === 'pluck' ? 'triangle' : type; o.frequency.value = hz(note);
    g.gain.setValueAtTime(0, at);
    g.gain.linearRampToValueAtTime(volume, at + .008);
    g.gain.exponentialRampToValueAtTime(.0005, at + length);
    o.connect(g).connect(audio.destination);
    o.start(at); o.stop(at + length);
  }
  function hit(kind, at) {
    const g = audio.createGain(), length = kind === 'x' ? .12 : kind === 's' ? .1 : .04;
    g.gain.setValueAtTime(kind === 'x' ? .09 : kind === 's' ? .04 : .018, at);
    g.gain.exponentialRampToValueAtTime(.0005, at + length);
    g.connect(audio.destination);
    if (kind === 'x') {                                   // kick: a falling low note
      const o = audio.createOscillator();
      o.frequency.setValueAtTime(140, at); o.frequency.exponentialRampToValueAtTime(45, at + length);
      o.connect(g); o.start(at); o.stop(at + length);
    } else {                                              // snare and hi-hat: filtered noise
      const s = audio.createBufferSource(), f = audio.createBiquadFilter();
      s.buffer = noise; f.type = 'highpass'; f.frequency.value = kind === 's' ? 1800 : 7000;
      s.connect(f).connect(g); s.start(at); s.stop(at + length);
    }
  }
  function play(at, beat) {
    const i = step % tune.melody.length, note = tune.melody[i], root = tune.bass[Math.floor(i / 8)];
    const loud = tune.lead === 'square' || tune.lead === 'sawtooth' ? .018 : .05;
    if (note) tone(note, at, beat * (tune.lead === 'pluck' ? 3 : 1.7), loud, tune.lead);
    if (note && tune.sparkle && i % 8 === 0) tone(note + 12, at, beat * 2, .012, 'sine');
    if (i % 2 === 0) tone(root + (i % 4 ? 12 : 0), at, beat * 1.6, .055, 'triangle');   // bouncing bass
    const drum = tune.drums[i % tune.drums.length];
    if (drum !== '.') hit(drum, at);
    step++;
  }
  // notes are booked slightly ahead so the beat stays steady while the game is busy
  setInterval(() => {
    if (!audio || audio.state !== 'running') return;
    if (muted || document.hidden || !tune.active()) { next = 0; step = 0; return; }
    if (next < audio.currentTime) next = audio.currentTime + .05;
    while (next < audio.currentTime + .15) { const beat = 30 / tune.bpm(); play(next, beat); next += beat; }
  }, 40);

  // phones only allow sound after a touch
  function wake() {
    if (!audio) {
      const Audio = window.AudioContext || window.webkitAudioContext;
      if (!Audio) return;
      audio = new Audio();
      noise = audio.createBuffer(1, audio.sampleRate / 4, audio.sampleRate);
      const data = noise.getChannelData(0);
      for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    }
    audio.resume();
  }
  addEventListener('pointerdown', wake);
  addEventListener('click', wake);
  document.addEventListener('visibilitychange', () => { if (audio) document.hidden ? audio.suspend() : audio.resume(); });

  const button = document.createElement('button'), header = document.querySelector('header');
  button.style.cssText = 'flex:none;border:0;background:none;box-shadow:none;padding:0;font-size:20px;line-height:1;width:auto;'
    + (header ? '' : 'position:fixed;z-index:5;right:6px;top:calc(6px + env(safe-area-inset-top))');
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
  (header || document.body).appendChild(button);
})();
