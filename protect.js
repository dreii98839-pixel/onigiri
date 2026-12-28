// Discourages copying: no selecting, copying, right-click or long-press saving, or dragging pictures out.
// It cannot make a website impossible to copy; it only stops the easy ways.
(() => {
  const style = document.createElement('style');
  style.textContent = `
    * { -webkit-user-select: none; user-select: none; -webkit-touch-callout: none }
    img, svg, canvas { -webkit-user-drag: none }
    input, textarea { -webkit-user-select: text; user-select: text; -webkit-touch-callout: default }`;
  document.head.appendChild(style);

  const typing = e => e.target instanceof Element && e.target.closest('input, textarea');
  for (const type of ['copy', 'cut', 'contextmenu', 'dragstart', 'selectstart'])
    document.addEventListener(type, e => { if (!typing(e)) e.preventDefault(); }, true);

  // keyboard shortcuts for copy, save, view source and print
  document.addEventListener('keydown', e => {
    if ((e.ctrlKey || e.metaKey) && 'acsup'.includes(e.key.toLowerCase()) && !typing(e)) e.preventDefault();
  }, true);
})();
