// Shared "better graphics" for the six mini games. Only changes how things look, never scores or coins.
(() => {
const page = location.pathname.split('/').pop().replace('.html', '');
const url = (w, h, body) => `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMid slice">${body}</svg>`)}")`;
const O = 'stroke="#3a2a20" stroke-width="3" stroke-linejoin="round"';
// faint Japanese wave pattern over the same dark green
const waves = url(60, 30, `<g fill="none" stroke="#a8d8a0" stroke-opacity=".09" stroke-width="1.5">${[[0,30],[60,30],[30,15],[0,0],[60,0],[30,45]].map(([x,y]) => [28,20,12].map(r => `<circle cx="${x}" cy="${y}" r="${r}"/>`).join('')).join('')}</g>`);
const lantern = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0-40V-22" stroke="#3a2a20" stroke-width="3"/><ellipse rx="22" ry="25" fill="#e2483d" ${O}/><path d="M-20-9H20M-22 3H22M-19 14H19" stroke="#b12f2a" stroke-width="2"/><path d="M-10-27h20v6h-20zM-10 21h20v6h-20z" fill="#3a2a20"/><ellipse cx="-9" cy="-8" rx="5" ry="10" fill="#fff" opacity=".3"/></g>`;
const planks = (y, h) => `<rect y="${y}" width="360" height="${h}" fill="#c8915c"/><rect y="${y}" width="360" height="12" fill="#e3b481"/>${[36,66,96,126].map(d => `<path d="M0 ${y+d}H360" stroke="#8a5a33" stroke-opacity=".45" stroke-width="2"/>`).join('')}`;

let css = `
body { background: #16231b ${waves} !important; background-size: 60px 30px !important }
header { background: linear-gradient(#34503d,#233628) !important; border: 2px solid #5d8468; box-shadow: 0 4px 0 #0e1811; font-size: 18px }
h1 { text-shadow: 0 3px 0 #0006 }
main button:not(#board button, header button), main a { box-shadow: inset 0 2px 0 #ffffff30, 0 4px 0 #0b130e; background-image: linear-gradient(#ffffff14, #0000 60%) }
main button:not(#board button):active, main a:active { transform: translateY(3px); box-shadow: 0 1px 0 #0b130e }
#play, #pat, #double, .row .on, #panel #play { background-color: #d2415f !important; text-shadow: 0 2px 0 #0005 }
`;
if (page === 'puzzle') css += `
#board { border-radius: 14px; padding: 12px; border: 3px solid #5a3820; box-shadow: inset 0 0 14px #0009, 0 8px 0 #3d2514;
  background: repeating-linear-gradient(92deg,#a86f42 0 14px,#96603a 14px 17px,#b47b4c 17px 34px) }
#board button { box-shadow: inset 0 2px 0 #fff8, inset 0 -3px 0 #0003, 0 3px 5px #0007 }
#peek { border: 6px solid #fffaf0; box-sizing: content-box; transform: rotate(-4deg); box-shadow: 0 5px 12px #0008 }
#coins { background: #27392d; border: 2px solid #5d8468; border-radius: 99px; padding: 5px 14px; font-weight: 700 }`;
if (page === 'perfect') css += `
#stage { border: 5px solid #7a4d2b; background: ${url(360, 420, `<rect width="360" height="420" fill="#f9ecd2"/>
  ${Array.from({ length: 48 }, (_, i) => `<rect x="${(i%8)*46+1}" y="${Math.floor(i/8)*46+1}" width="44" height="44" rx="4" fill="${i%3 ? '#fdf4e2' : '#f4e3c2'}"/>`).join('')}
  <g transform="translate(34 36)"><rect width="100" height="92" rx="8" fill="#9fd6f5" ${O}/><circle cx="72" cy="28" r="14" fill="#ffd34d"/><path d="M2 90q25-42 50-12 22-22 46 0v12z" fill="#7cb865"/><path d="M50 0V92M0 46H100" stroke="#3a2a20" stroke-width="4"/></g>
  <path d="M224 70h112" stroke="#7a4d2b" stroke-width="8"/><g fill="#7fb4a0" ${O}><path d="M238 40h26v28h-26z"/><path d="M276 34h22v34h-22z"/></g><circle cx="320" cy="54" r="13" fill="#c63d5a" ${O}/>
  ${planks(290, 130)}<g transform="translate(62 262)"><rect width="236" height="66" rx="8" fill="#d8b56a" ${O}/>${Array.from({ length: 14 }, (_, i) => `<path d="M${14+i*16} 3v60" stroke="#a8843f" stroke-width="3"/>`).join('')}</g>`)} center / cover !important }
#stage svg { filter: drop-shadow(0 10px 6px #0005) }
#msg, #note { background: #fffaf0ee; border-radius: 99px; padding: 2px 16px; position: relative } #msg { border: 3px solid #c63d5a; margin-top: 14px } #note { font-size: 14px; margin-top: 6px }
#meter { height: 40px; border: 3px solid #fffaf0; box-shadow: inset 0 4px 8px #0008 }
#zone { background: linear-gradient(#9cf0a4,#3fb04f); box-shadow: 0 0 14px #7dff8a }
#cursor { width: 10px; margin-left: -5px; border-radius: 99px; background: linear-gradient(#fff,#ffd34d) }`;
if (page === 'bento') css += `
#stand { border: 5px solid #7a4d2b !important; padding: 46px 14px 50px !important; position: relative; overflow: hidden; justify-content: center; gap: 10px !important;
  background: ${url(360, 130, planks(0, 130))} bottom / 100% 58px no-repeat, ${url(360, 420, `<rect width="360" height="420" fill="#2d3a5e"/>${Array.from({ length: 30 }, (_, i) => `<circle cx="${(i*97)%360}" cy="${60+(i*53)%260}" r="${1+i%2}" fill="#fff6c9"/>`).join('')}<circle cx="296" cy="120" r="22" fill="#fff3b8"/>${lantern(38, 118)}${lantern(322, 208, .85)}`)} center / cover !important }
#stand::before { content: ''; position: absolute; left: 0; right: 0; top: 0; height: 46px; background: repeating-linear-gradient(90deg,#d2415f 0 36px,#fffaf0 36px 72px);
  -webkit-mask: linear-gradient(#000 0 0) top / 100% 32px no-repeat, radial-gradient(circle at 18px 0, #000 17px, #0000 18px) 0 32px / 36px 18px repeat-x; mask: linear-gradient(#000 0 0) top / 100% 32px no-repeat, radial-gradient(circle at 18px 0, #000 17px, #0000 18px) 0 32px / 36px 18px repeat-x }
#who { width: 76px; height: 76px; margin: auto; display: grid; place-items: center; background: #fffaf0; border: 4px solid #f59b38; border-radius: 50%; font-size: 44px !important }
#msg { background: #fffaf0; border-radius: 99px; margin: auto; padding: 4px 20px; position: relative }
#order { background: linear-gradient(#8a2f2f,#6d2222); border: 4px solid #3a1a14; border-radius: 16px; padding: 8px; margin: auto; min-width: 200px; position: relative }
#note { color: #fffaf0; font-size: 13px; position: relative }
#time { border: 2px solid #fffaf0; background: #0006 !important; position: relative } #time i { background: linear-gradient(#ffd34d,#f07b2a) !important }
#keys button { background-color: #fff3da !important; color: #3a2a20; border: 3px solid #b9814b }`;
if (page === 'rps') css += `
#arena { border: 5px solid #e0a82e; position: relative; overflow: hidden; color: #fffaf0 !important; padding-top: 70px !important;
  background: ${url(360, 500, `<defs><radialGradient id="g" cx=".5" cy=".45" r=".6"><stop stop-color="#8a5bb0"/><stop offset="1" stop-color="#2a1a44"/></radialGradient></defs><rect width="360" height="500" fill="url(#g)"/>
  <g fill="#fff" opacity=".08">${Array.from({ length: 12 }, (_, i) => `<path d="M180 220L${180+400*Math.cos(i*Math.PI/6)} ${220+400*Math.sin(i*Math.PI/6)}L${180+400*Math.cos(i*Math.PI/6+.25)} ${220+400*Math.sin(i*Math.PI/6+.25)}Z"/>`).join('')}</g>
  <path d="M0 0H52Q20 190 46 330L0 370ZM360 0H308Q340 190 314 330L360 370Z" fill="#c2324a" ${O}/>${planks(410, 90)}
  <path d="M0 14Q180 62 360 14" fill="none" stroke="#3a2a20" stroke-width="2"/>${lantern(92, 62, .6)}${lantern(180, 72, .6)}${lantern(268, 62, .6)}`)} center / cover !important }
.duel { align-items: flex-end; position: relative } .duel > div > div:first-child, .duel #face { display: inline-block }
.duel > div { width: 128px; background: radial-gradient(#fffdf5,#f6e2b8); color: #3a2a20; border: 4px solid #e0a82e; border-radius: 24px; padding: 10px 4px; box-shadow: 0 8px 0 #0004 }
.duel > div:first-child { border-color: #4caf50 } .duel::after { content: 'VS'; position: absolute; left: 50%; top: 42%; translate: -50% -50%; font: 900 34px ui-rounded, system-ui; color: #ffd34d; text-shadow: 0 4px 0 #3a2a20 }
#msg { font-size: 26px !important; text-shadow: 0 3px 0 #0009; position: relative } #msg + p { background: #0007; border-radius: 14px; padding: 8px; font-size: 13px; position: relative }
#moves button { background-color: #fff3da !important; color: #3a2a20; border: 3px solid #b9814b }`;
if (page === 'catch') css += `#field { border: 4px solid #fffaf0; box-shadow: 0 6px 0 #0006 }`;
if (page === 'matcha') css += `canvas { border: 5px solid #7a4d2b; box-sizing: border-box } h1 { box-shadow: 0 5px 0 #0006; text-shadow: none } #bar { border: 2px solid #fffaf0 } #bar i { background: linear-gradient(#b9e86a,#4f9a2e) !important }`;
const style = document.createElement('style'); style.textContent = css; document.head.append(style);

const oval = (x, y, rx, ry, fill) => { c.fillStyle = fill; c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, 7); c.fill(); };
const poly = (fill, pts, line) => { c.fillStyle = fill; c.beginPath(); c.moveTo(...pts[0]); pts.slice(1).forEach(p => p.length === 4 ? c.quadraticCurveTo(...p) : c.lineTo(...p)); c.closePath(); c.fill(); if (line) { c.strokeStyle = line; c.lineWidth = 3; c.lineJoin = 'round'; c.stroke(); } };
const grad = (y0, y1, a, b) => { const g = c.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, a); g.addColorStop(1, b); return g; };

if (page === 'catch') {
  draw = function () {
    const t = performance.now() / 1000;
    c.fillStyle = grad(0, h, '#6fb9ee', '#ffe0c4'); c.fillRect(0, 0, w, h);
    oval(w * .8, h * .14, 44, 44, '#fff3b855'); oval(w * .8, h * .14, 28, 28, '#ffe177');
    for (const [x, y, s] of [[.18, .1, 1], [.62, .3, .8], [.3, .46, .6]]) { const cx = (w * x + t * 8 * s) % (w + 120) - 40; for (const [dx, dy, r] of [[-24, 4, 16], [0, -6, 24], [26, 4, 18]]) oval(cx + dx * s, h * y + dy * s, r * s, r * s, '#ffffffdd'); }
    // mountain
    poly('#7d93c4', [[w * .02, h - 60], [w * .42, h - 250], [w * .58, h - 250], [w * .98, h - 60]]);
    poly('#fff', [[w * .31, h - 198], [w * .42, h - 250], [w * .58, h - 250], [w * .69, h - 198], [w * .6, h - 212], [w * .52, h - 190], [w * .45, h - 214], [w * .38, h - 195]]);
    poly('#a5cf7d', [[0, h - 90], [w * .3, h - 135, w * .62, h - 75], [w * .85, h - 40, w, h - 105], [w, h], [0, h]]);
    poly('#7cb058', [[0, h - 50], [w * .3, h - 80, w * .55, h - 42], [w * .8, h - 15, w, h - 58], [w, h], [0, h]]);
    // cherry tree
    poly('#7a4d35', [[-4, h - 40], [14, h - 120, 10, h - 170], [26, h - 170], [28, h - 90, 46, h - 40]]);
    for (const [x, y, r] of [[2, -185, 34], [40, -172, 28], [14, -218, 28], [48, -210, 18]]) oval(x, h + y, r, r, '#f7a8bd');
    for (const [x, y, r] of [[6, -196, 18], [38, -184, 12], [18, -228, 12]]) oval(x, h + y, r, r, '#ffc7d5');
    for (let i = 0; i < 9; i++) oval((i * 83 + t * 14) % w, (i * 137 + t * 34) % (h - 60), 5, 3, '#f7a8bdcc');
    items.forEach(i => { if (i.y > 20) oval(i.x * w, h - 22, 10 + 22 * i.y / h, 4 + 3 * i.y / h, '#0002'); onigiri(i.x * w, i.y, 1.3, i.bad, i.turn); });
    // woven basket (same rim position and width as before)
    const x = basket * w, top = h - 62;
    oval(x, top + 47, 54, 8, '#0003'); oval(x, top, 54, 10, '#5a3820');
    const body = [[x - 52, top], [x, top + 14, x + 52, top], [x + 40, top + 44], [x, top + 52, x - 40, top + 44]];
    poly(grad(top, top + 48, '#dca765', '#a86b36'), body, '#5a3820');
    c.save(); c.clip(); for (let r = 0; r < 4; r++) for (let k = 0; k < 10; k++) { c.fillStyle = (r + k) % 2 ? '#0002' : '#fff3'; c.fillRect(x - 55 + k * 11, top + 7 + r * 11, 10, 9); } c.restore();
    c.strokeStyle = '#e8bd7c'; c.lineWidth = 7; c.lineCap = 'round'; c.beginPath(); c.moveTo(x - 52, top); c.quadraticCurveTo(x, top + 14, x + 52, top); c.stroke();
    if (pop > 0) { c.font = '900 30px ui-rounded, system-ui'; c.textAlign = 'center'; c.lineWidth = 5; c.strokeStyle = '#fff'; c.strokeText('+1', x, top - 16 - (.5 - pop) * 60); c.fillStyle = '#d2415f'; c.fillText('+1', x, top - 16 - (.5 - pop) * 60);
      for (let i = 0; i < 6; i++) oval(x + Math.cos(i) * (70 - pop * 90), top - 8 + Math.sin(i) * (40 - pop * 50), pop * 8, pop * 8, '#ffd34d'); }
    if (flash > 0) { c.fillStyle = `rgba(217,54,79,${flash})`; c.fillRect(0, 0, w, h); }
  };
  draw();
}

if (page === 'matcha') {
  bowl = function () {
    // wall with a paper window, a scroll and a flower, then the wooden table
    c.fillStyle = '#ead7ad'; c.fillRect(0, 0, 360, 110);
    c.fillStyle = '#fffaf0'; c.fillRect(14, 8, 100, 92);
    c.strokeStyle = '#7a4d2b'; c.lineWidth = 3; for (let i = 0; i <= 4; i++) { c.beginPath(); c.moveTo(14 + i * 25, 8); c.lineTo(14 + i * 25, 100); c.moveTo(14, 8 + i * 23); c.lineTo(114, 8 + i * 23); c.stroke(); }
    c.fillStyle = '#fffaf0'; c.fillRect(278, 4, 46, 88); c.fillStyle = '#7a4d2b'; c.fillRect(272, 2, 58, 7); c.fillRect(272, 90, 58, 7);
    words('一', 301, 38, 22); words('期', 301, 62, 22); words('茶', 301, 84, 20);
    c.fillStyle = grad(100, 440, '#d8a36c', '#a96f40'); c.fillRect(0, 100, 360, 340);
    c.fillStyle = '#f0c692'; c.fillRect(0, 100, 360, 9);
    c.strokeStyle = '#7a4d2b55'; c.lineWidth = 2; for (let y = 145; y < 440; y += 52) { c.beginPath(); c.moveTo(0, y); c.bezierCurveTo(90, y - 8, 250, y + 9, 360, y - 3); c.stroke(); }
    c.fillStyle = '#b8344f'; c.beginPath(); c.roundRect(62, 244, 236, 132, 14); c.fill();
    c.strokeStyle = '#ffd98a'; c.lineWidth = 2; c.setLineDash([6, 5]); c.strokeRect(70, 252, 220, 116); c.setLineDash([]);
    oval(180, 348, 96, 15, '#0004');
    const g = c.createLinearGradient(92, 0, 268, 0); g.addColorStop(0, '#2f4866'); g.addColorStop(.35, '#6f97bd'); g.addColorStop(1, '#2c425e');
    shape(g, () => { c.moveTo(92, 275); c.quadraticCurveTo(102, 350, 140, 352); c.lineTo(220, 352); c.quadraticCurveTo(258, 350, 268, 275); c.closePath(); });
    for (const x of [128, 180, 232]) { for (let a = 0; a < 5; a++) oval(x + Math.cos(a * 1.257) * 7, 327 + Math.sin(a * 1.257) * 7, 4.5, 4.5, '#ffd9e2'); oval(x, 327, 3, 3, '#ffd34d'); }
    oval(180, 275, 90, 39, '#3a2a20'); oval(180, 275, 86, 36, '#fffaf0'); oval(180, 280, 74, 28, '#efe2c8');
    if (water > 0) { oval(180, 281, 42 + water * 36, 14 + water * 16, froth > .7 ? '#a8d672' : '#5f9e3f'); oval(165, 275, 14 + water * 14, 4 + water * 4, '#ffffff30'); }
    else if (sift > 0) oval(180, 290, 12 + sift * 34, 5 + sift * 10, '#6fae3f');
    for (let i = 0; i < froth * 50; i++) oval(180 + Math.sin(i * 7) * 62, 281 + Math.cos(i * 11) * 20, 2 + i % 3, 2 + i % 3, '#e4f7c4');
    if (water > .2) { const t = performance.now() / 500; c.strokeStyle = '#ffffff99'; c.lineWidth = 4; c.lineCap = 'round'; for (const x of [150, 185, 218]) { c.beginPath(); c.moveTo(x, 248); c.bezierCurveTo(x - 14 + Math.sin(t + x) * 6, 232, x + 14, 220, x + Math.sin(t + x) * 8, 200); c.stroke(); } }
  };
}
})();
