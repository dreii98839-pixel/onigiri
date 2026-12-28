// Fit different phone shapes: every button stays reachable, pages scroll when they must,
// and the pet screen can be made smaller. Load after the other scripts.
(() => {
  const style = document.createElement('style');
  style.textContent = `
    /* a swipe that starts on a button may scroll the page (hold-and-drag controls are left alone) */
    button:where(:not(#shower, #soap, #dry)) { touch-action: manipulation }
    #wheel > *, #clothes button, #types button, #scenes .row button { touch-action: manipulation !important }
    canvas[width="360"][height="440"] { max-width: 50vh; max-width: 50dvh; margin-inline: auto }
    @media (max-height: 700px) {
      body > main:not(:has(#stage, #field)) { gap: 8px }
      #stand { padding-top: 40px !important; padding-bottom: 34px !important }
      #arena { padding-top: 56px !important }
    }

    /* pet screen */
    main:has(#stage) { overflow: hidden auto; overscroll-behavior: contain }
    main:has(#stage) > * { flex-shrink: 0 }
    main > #stage { flex: 1 0 0; min-height: 250px }

    .size-1 header { padding: 4px 12px; border-radius: 18px }
    .size-1 h1 { font-size: 17px }
    .size-1 .stat { margin-top: 0; font-size: 11px }
    .size-1 .stat div { height: 7px }
    .size-1 .stat svg { width: 17px; height: 17px }
    .size-1 header small { font-size: 11px }
    .size-1 #say { padding: 2px 12px; font-size: 14px }
    .size-1 main > #stage { min-height: 210px }
    .size-1 #wheel:not([hidden]) { padding: 11px calc(50% - 32px) 13px; margin-top: -38px; gap: 14px }
    .size-1 #wheel > :not([hidden]) { flex-basis: 64px; width: 64px; height: 64px; font-size: 10px !important; padding-bottom: 7px !important }
    .size-1 #shop, .size-1 #wardrobe { padding: 8px; gap: 6px }

    .size-2 header { padding: 3px 10px; border-radius: 14px }
    .size-2 h1 { font-size: 15px }
    .size-2 .stat { margin-top: -2px; font-size: 10px; grid-template-columns: 68px 1fr 38px }
    .size-2 .stat div { height: 5px }
    .size-2 .stat svg { width: 14px; height: 14px }
    .size-2 header small { display: none }
    .size-2 #say { padding: 1px 10px; font-size: 12px; margin-bottom: 2px }
    .size-2 main > #stage { min-height: 180px }
    .size-2 #wheel:not([hidden]) { padding: 9px calc(50% - 26px) 10px; margin-top: -26px; gap: 12px }
    .size-2 #wheel > :not([hidden]) { flex-basis: 52px; width: 52px; height: 52px; font-size: 9px !important; padding-bottom: 5px !important; border-width: 3px }
    .size-2 #shop, .size-2 #wardrobe { padding: 6px; gap: 4px }
    .size-2 #shop button, .size-2 #wardrobe button, .size-2 #bathbar #shower { font-size: 12px }
    .size-2 #bathbar button { width: 62px; height: 62px }
    .size-2 #bathbar #shower { width: 78px; height: 78px }

    #sizer { position: absolute; top: 8px; left: 8px; z-index: 5; width: 40px; height: 40px; padding: 0; border-radius: 50%; font-size: 17px }
    #stage.bath #sizer { display: none }`;
  document.head.appendChild(style);

  const stage = document.getElementById('stage');
  if (!stage) return;                              // mini games only need the rules above

  const names = ['Normal', 'Small', 'Smallest'];
  let chosen = null;
  try { chosen = localStorage.getItem('onigiri-size'); } catch {}
  const button = document.createElement('button');
  button.id = 'sizer'; button.textContent = '🔍';
  stage.appendChild(button);

  // with no choice saved, pick by the height of this screen
  const level = () => chosen !== null && names[chosen] ? +chosen : innerHeight < 620 ? 2 : innerHeight < 780 ? 1 : 0;
  let shown;
  function apply() {
    const n = level();
    if (n === shown) return;
    shown = n;
    document.documentElement.classList.toggle('size-1', n === 1);
    document.documentElement.classList.toggle('size-2', n === 2);
    button.setAttribute('aria-label', `Button size: ${names[n]}. Tap to change`);
    // smaller buttons sit closer together, so line the wheel up on Feed again
    requestAnimationFrame(() => {
      const wheel = document.getElementById('wheel'), items = wheel ? [...wheel.children].filter(e => e.offsetParent) : [];
      if (items.length > 1) wheel.scrollLeft = items[1].offsetLeft - items[0].offsetLeft;
    });
  }
  button.onclick = () => {
    chosen = String((level() + 1) % 3);
    try { localStorage.setItem('onigiri-size', chosen); } catch {}
    apply();
    const say = document.getElementById('say');
    if (say) say.textContent = `Size: ${names[+chosen]}`;
  };
  addEventListener('resize', apply);
  apply();
})();
