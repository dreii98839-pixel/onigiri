// More furniture, furniture types with a swipe wheel, and one of each type in the room.
// Load right after the main script in pet.html.
(() => {
  // type: [icon, name]
  const types = {
    all: ['🏠', 'All'], chair: ['🪑', 'Chairs'], table: ['🍵', 'Tables'], bed: ['🛏️', 'Beds'], mat: ['🟫', 'Mats'],
    storage: ['📺', 'Shelf & TV'], light: ['💡', 'Lights'], wall: ['🖼️', 'Wall'], plant: ['🪴', 'Plants'], toy: ['🧸', 'Toys']
  };
  // id: [label (new pieces only), price, type, side -1..1, y, z, turn, size]
  const list = {
    sofa:    [null, 0, 'chair',  -.78, -.4, -.24, .5, .9],
    peacock: ['🪑 Peacock chair', 230, 'chair', -.8, -.4, -.26, .35, .8],
    table:   ['🫖 Tea table', 130, 'table', .66, -.4, .07, -.3, .65],
    kotatsu: ['🍊 Kotatsu', 240, 'table', .66, -.4, .06, -.3, .62],
    bed:     ['🛏️ Cozy bed', 220, 'bed', -.68, -.4, -.08, .9, .62],
    rug:     [null, 0, 'mat', 0, -.402, -.04, 0, 1],
    banig:   ['🧶 Banig mat', 90, 'mat', 0, -.402, -.03, 0, 1],
    shelf:   [null, 0, 'storage', .66, .25, -.35, -.2, 1],
    tv:      ['📺 Little TV', 250, 'storage', .8, -.4, -.24, -.55, .72],
    fish:    ['🐠 Fish tank', 180, 'storage', .8, -.4, -.24, -.5, .75],
    lamp:    [null, 0, 'light', .86, -.4, -.34, 0, 1],
    lantern: ['🏮 Paper lantern', 110, 'light', .08, .43, -.35, 0, .65],
    parol:   ['⭐ Parol', 120, 'light', .08, .42, -.35, 0, .65],
    picture: [null, 0, 'wall', -.7, .3, -.35, .2, 1],
    clock:   ['🕒 Onigiri clock', 90, 'wall', -.66, .3, -.35, .2, .8],
    capiz:   ['🪟 Capiz window', 180, 'wall', -.62, .3, -.38, .2, .8],
    plant:   [null, 0, 'plant', .74, -.4, -.1, 0, 1],
    bonsai:  ['🌳 Bonsai tree', 80, 'plant', .8, -.4, -.1, -.2, .7],
    sakura:  ['🌸 Sakura tree', 200, 'plant', .84, -.4, -.14, -.2, .72],
    toys:    ['🧸 Toy box', 140, 'toy', -.64, -.4, .08, .35, .58],
    daruma:  ['🔴 Daruma', 70, 'toy', -.64, -.4, .08, .3, .58],
    neko:    ['🐱 Lucky cat', 150, 'toy', -.64, -.4, .08, .3, .62],
    sungka:  ['🐚 Sungka board', 140, 'toy', -.6, -.4, .08, .25, .55],
    jeepney: ['🚙 Toy jeepney', 250, 'toy', -.6, -.4, .08, .45, .55]
  };

  Object.assign(models, {
    table(g) {   // tea table with a pot and cups
    part(g, cushion(.3, .03, .2, .012), '#b9834f', 0, .11, 0);
    for (const x of [-.12, .12]) for (const z of [-.07, .07]) part(g, tube(.014, .012, .095), '#8a5f39', x, .048, z);
    part(g, globe(.045), '#7fb6a4', -.03, .165, 0).scale.set(1, .85, 1);
    part(g, tube(.02, .024, .012), '#5e9685', -.03, .205, 0); part(g, globe(.009), '#5e9685', -.03, .218, 0);
    part(g, tube(.006, .011, .05), '#7fb6a4', .022, .17, 0).rotation.z = -.9;
    part(g, new THREE.TorusGeometry(.024, .006, 10, 24), '#7fb6a4', -.078, .165, 0);
    for (const x of [.075, .12]) { part(g, tube(.019, .015, .032), '#fff6ea', x, .142, .045); part(g, tube(.014, .014, .002), '#9bb85a', x, .159, .045); }
  },
    bed(g) {
    part(g, cushion(.4, .05, .22, .016), '#8a5f39', 0, .04, 0);
    part(g, cushion(.04, .2, .23, .018), '#9a6a43', -.2, .1, 0);
    part(g, cushion(.37, .065, .2, .028), '#fff6ea', .005, .09, 0);
    part(g, cushion(.23, .05, .212, .022), '#6f8fd0', .075, .12, 0);
    part(g, cushion(.035, .056, .214, .016), '#cfdcf6', -.04, .122, 0);
    part(g, cushion(.09, .05, .15, .024), '#ffc9d4', -.12, .14, 0).rotation.z = -.15;
  },
    tv(g) {
    part(g, cushion(.32, .09, .12, .014), '#9a6a43', 0, .055, 0);
    for (const x of [-.13, .13]) part(g, tube(.012, .009, .02), '#6b4a35', x, .008, .03);
    for (const x of [-.075, .075]) part(g, globe(.008), '#f3d9a4', x, .055, .064);
    part(g, cushion(.24, .17, .06, .022), '#3b4250', 0, .19, -.01);
    part(g, cushion(.2, .13, .012, .005), '#8fd3f0', 0, .19, .021);
    for (const [x, y, r] of [[0, .205, .03], [-.022, .175, .028], [.022, .175, .028], [0, .175, .034]]) part(g, globe(r), '#fff6ea', x, y, .026).scale.z = .15;
    part(g, cushion(.032, .028, .004, .001), '#24412f', 0, .158, .034);
    for (const x of [-.014, .014]) part(g, globe(.006), '#3a1a14', x, .187, .034);
    for (const s of [-1, 1]) { part(g, tube(.004, .004, .09), '#c9ced6', s * .028, .31, -.01).rotation.z = -s * .6; part(g, globe(.01), '#e0607b', s * .054, .348, -.01); }
  },
    fish(g) {   // fish tank on a stand
    part(g, cushion(.24, .1, .13, .016), '#9a6a43', 0, .05, 0);
    part(g, cushion(.22, .025, .115, .008), '#4a5568', 0, .113, 0);
    part(g, cushion(.205, .14, .09, .025), '#8fd8ee', 0, .195, 0);
    part(g, cushion(.19, .02, .1, .007), '#e7c98a', 0, .133, .004);
    part(g, cushion(.22, .02, .115, .008), '#4a5568', 0, .272, 0);
    for (const [x, y, c, s] of [[-.04, .22, '#f57c18', 1], [.045, .18, '#ef5b72', -1]]) {
      part(g, globe(.024), c, x, y, .05).scale.set(1.3, .85, .4);
      part(g, tube(0, .018, .028), c, x - s * .038, y, .05).rotation.z = -s * Math.PI / 2;
      part(g, globe(.005), '#1a0f0c', x + s * .015, y + .006, .062);
    }
    for (const [x, h] of [[-.08, .06], [.085, .085], [.065, .05]]) part(g, globe(.014), '#4f9a58', x, .14 + h / 2, .048).scale.set(.6, h / .028, .3);
    for (const [x, y] of [[0, .235], [.012, .255]]) part(g, globe(.006), '#ffffff', x, y, .052);
  },
    clock(g) {   // onigiri-shaped wall clock
    const tri = (grow, color, z, depth) => {   // rounded onigiri outline: discs along the edges of a triangle
      const c = [[0, .07], [-.07, -.048], [.07, -.048]];
      c.forEach(([ax, ay], i) => { const [bx, by] = c[(i + 1) % 3];
        for (let k = 0; k < 24; k++) part(g, tube(grow, grow, depth), color, ax + (bx - ax) * k / 24, ay + (by - ay) * k / 24, z).rotation.x = Math.PI / 2; });
      part(g, tube(.06, .06, depth), color, 0, -.01, z).rotation.x = Math.PI / 2;
    };
    tri(.045, '#c63d5a', 0, .03); tri(.031, '#fff6ea', .012, .016);
    part(g, cushion(.008, .072, .006, .002), '#2b2b2b', 0, .032, .028);
    part(g, cushion(.008, .056, .006, .002), '#2b2b2b', .02, .012, .029).rotation.z = -1.05;
    part(g, globe(.009), '#c63d5a', 0, 0, .033);
    part(g, cushion(.07, .04, .006, .002), '#24412f', 0, -.06, .022);
  },
    lantern(g) {   // hanging paper lantern
    part(g, tube(.004, .004, .1), '#6b4a35', 0, .18, 0);
    part(g, tube(.045, .045, .025), '#3a2a22', 0, .12, 0);
    part(g, globe(.1), '#ff7a5c', 0, .02, 0, '#a83218').scale.set(1, 1.05, 1);
    for (const y of [-.045, .02, .085]) part(g, new THREE.TorusGeometry(Math.sqrt(.01 - ((y - .02) / 1.05) ** 2) + .001, .003, 8, 40), '#ffd34d', 0, y, 0).rotation.x = Math.PI / 2;
    part(g, tube(.045, .045, .025), '#3a2a22', 0, -.085, 0);
    part(g, tube(.008, .022, .075), '#ffd34d', 0, -.135, 0);
  },
    bonsai(g) {
    part(g, cushion(.17, .055, .11, .015), '#4f6f96', 0, .032, 0);
    part(g, cushion(.15, .012, .095, .004), '#6b4a35', 0, .064, 0);
    part(g, tube(.016, .028, .09), '#8a5f39', -.01, .11, 0).rotation.z = .35;
    part(g, tube(.01, .016, .09), '#8a5f39', -.002, .18, 0).rotation.z = -.45;
    for (const [x, y, z, r] of [[.035, .235, 0, .06], [-.06, .17, .01, .045], [.08, .18, -.01, .04], [-.01, .265, -.01, .04]])
      part(g, globe(r), '#5f9e52', x, y, z).scale.set(1.2, .7, 1);
    for (const [x, y] of [[.02, .255], [.065, .235], [-.07, .185], [.09, .19]]) part(g, globe(.008), '#ffb3c4', x, y, .055);
  },
    toys(g) {   // toy box
    part(g, cushion(.24, .12, .14, .018), '#4f86b8', 0, .06, 0);
    part(g, cushion(.255, .025, .15, .008), '#ffd34d', 0, .128, 0);
    part(g, globe(.022), '#ffd34d', 0, .06, .072).scale.set(1, 1, .25);
    part(g, globe(.055), '#ef5b72', -.06, .18, 0);
    part(g, new THREE.TorusGeometry(.055, .008, 8, 32), '#fff6ea', -.06, .18, 0).rotation.x = 1.2;
    part(g, cushion(.065, .065, .065, .01), '#6fa35c', .05, .172, .01).rotation.z = .35;
    part(g, globe(.033), '#c99b6b', .02, .2, -.045); for (const x of [-.004, .044]) part(g, globe(.014), '#c99b6b', x, .23, -.045);
  },
    kotatsu(g) {   // heated table with its quilt and a bowl of mikan
    part(g, tube(.15, .21, .1), '#c6506a', 0, .05, 0);
    part(g, tube(.152, .152, .014), '#f3d9a4', 0, .103, 0);
    part(g, cushion(.29, .028, .23, .012), '#9a6a43', 0, .124, 0);
    part(g, tube(.07, .045, .035), '#4f6f96', 0, .155, 0);
    for (const [x, y, z] of [[-.028, .185, 0], [.028, .185, .005], [0, .188, -.025], [0, .215, 0]]) { part(g, globe(.03), '#ff9a2a', x, y, z); part(g, globe(.007), '#4f9a58', x, y + .03, z); }
  },
    daruma(g) {
    part(g, globe(.1), '#d6343c', 0, .1, 0).scale.set(1, 1.05, .95);
    part(g, globe(.065), '#fff1e6', 0, .128, .056).scale.set(1.05, .85, .72);
    for (const x of [-.027, .027]) { part(g, globe(.018), '#ffffff', x, .132, .102); part(g, globe(.009), '#1a0f0c', x, .132, .119);
      part(g, cushion(.038, .01, .01, .003), '#1a0f0c', x, .158, .101).rotation.z = x > 0 ? .25 : -.25; }
    part(g, cushion(.05, .007, .008, .002), '#1a0f0c', 0, .1, .103);
    part(g, cushion(.03, .05, .01, .004), '#ffd34d', 0, .045, .096);
    for (const x of [-.055, .055]) part(g, cushion(.012, .065, .01, .004), '#ffd34d', x, .06, .079).rotation.z = x > 0 ? -.35 : .35;
  },
    neko(g) {   // lucky cat waving
    part(g, cushion(.17, .025, .13, .01), '#c63d5a', 0, .012, 0);
    part(g, globe(.065), '#fffaf2', 0, .085, 0).scale.set(1, 1.1, .85);
    part(g, globe(.068), '#fffaf2', 0, .2, 0).scale.set(1.08, .92, .9);
    for (const s of [-1, 1]) { part(g, tube(0, .025, .045), '#fffaf2', s * .048, .262, 0).rotation.z = -s * .4; part(g, tube(0, .012, .026), '#ff9fb0', s * .047, .258, .016).rotation.z = -s * .4;
      part(g, globe(.008), '#2a1a14', s * .027, .208, .061); part(g, globe(.013), '#ff9fb0', s * .048, .185, .052).scale.z = .3;
      part(g, globe(.022), '#fffaf2', s * .028, .045, .058); }
    part(g, globe(.007), '#e0607b', 0, .19, .064);
    part(g, tube(.047, .047, .014), '#d6343c', 0, .148, .003); part(g, globe(.018), '#ffd34d', 0, .137, .052);
    part(g, cushion(.034, .12, .034, .016), '#fffaf2', .082, .175, .012).rotation.z = -.2; part(g, globe(.024), '#fffaf2', .095, .235, .014);
    part(g, globe(.033), '#ffd34d', -.035, .09, .058).scale.set(.8, 1.15, .25);
  },
    sakura(g) {   // little cherry blossom tree
    part(g, tube(.06, .045, .07), '#4f6f96', 0, .035, 0);
    part(g, tube(.015, .024, .2), '#7a5238', 0, .16, 0);
    for (const s of [-1, 1]) part(g, tube(.007, .012, .11), '#7a5238', s * .04, .24, 0).rotation.z = -s * .8;
    for (const [x, y, z, r, c] of [[0, .33, 0, .075, '#ffb7c9'], [-.085, .28, .01, .058, '#ffc9d8'], [.085, .285, -.01, .06, '#ffa9c0'], [-.04, .355, .02, .05, '#ffd5e0'], [.05, .35, .01, .048, '#ffc9d8']]) part(g, globe(r), c, x, y, z);
    for (const [x, y] of [[-.03, .33], [.04, .3], [-.095, .29], [.095, .3], [.01, .375]]) part(g, globe(.012), '#ff7a9c', x, y, .078);
    for (const [x, z] of [[.09, .06], [-.1, .04], [.05, .09]]) part(g, globe(.012), '#ffb7c9', x, .006, z).scale.y = .3;
  },
    parol(g) {   // Christmas star lantern with tassels
    const star = (r, color, z, thick) => {
      part(g, tube(r * .42, r * .42, thick), color, 0, 0, z).rotation.x = Math.PI / 2;
      for (let k = 0; k < 5; k++) { const a = k / 5 * Math.PI * 2;
        const p = part(g, tube(0, r * .33, r * .72), color, -Math.sin(a) * r * .64, Math.cos(a) * r * .64, z); p.rotation.z = a; p.scale.z = thick / (r * .66); }
    };
    star(.15, '#d6343c', 0, .03); star(.105, '#ffd34d', .014, .02); star(.06, '#3f9a68', .024, .016);
    part(g, globe(.026), '#fff6cc', 0, 0, .034, '#ffe08a').scale.z = .5;
    part(g, new THREE.TorusGeometry(.158, .006, 8, 48), '#ffd34d', 0, 0, -.006);
    for (const x of [-.105, .105]) { part(g, globe(.018), '#ffd34d', x, -.145, 0); for (const dx of [-.014, 0, .014]) part(g, tube(.004, .006, .085), '#f58aac', x + dx, -.2, 0); }
  },
    sungka(g) {   // shell game board on a small stand
    for (const x of [-.13, .13]) part(g, cushion(.035, .07, .11, .008), '#6b4127', x, .035, 0);
    part(g, cushion(.42, .045, .14, .02), '#9a5f34', 0, .09, 0);
    for (const x of [-.175, .175]) part(g, globe(.028), '#5a361f', x, .112, 0).scale.set(1, .18, 1.4);
    for (let i = 0; i < 7; i++) for (const z of [-.032, .032]) { const x = -.114 + i * .038;
      part(g, globe(.016), '#5a361f', x, .113, z).scale.y = .15;
      for (const [dx, dz] of [[-.005, -.003], [.006, .002], [0, .007]]) part(g, globe(.0055), '#fff4df', x + dx, .119, z + dz); }
  },
    peacock(g) {   // rattan peacock chair
    part(g, tube(.055, .085, .045), '#b9854a', 0, .022, 0); part(g, tube(.085, .05, .075), '#c99a5b', 0, .08, 0);
    part(g, tube(.11, .1, .028), '#b9854a', 0, .128, 0); part(g, cushion(.15, .035, .13, .016), '#d6546a', 0, .155, .01);
    const cy = .3, z = -.07;
    for (const r of [.15, .115, .06]) part(g, new THREE.TorusGeometry(r, .009, 10, 48), '#c99a5b', 0, cy, z);
    for (let k = 0; k < 14; k++) { const a = k / 14 * Math.PI * 2; part(g, tube(.0045, .0045, .15), '#d9ae70', -Math.sin(a) * .075, cy + Math.cos(a) * .075, z).rotation.z = a; }
    part(g, globe(.03), '#b9854a', 0, cy, z).scale.z = .4;
    for (const x of [-.095, .095]) part(g, tube(.012, .012, .09), '#b9854a', x, .18, 0);
  },
    capiz(g) {   // capiz shell window
    part(g, cushion(.33, .27, .03, .006), '#6b4127', 0, 0, 0);
    for (const x of [-.079, .079]) {
      part(g, cushion(.145, .238, .012, .003), '#8a5a36', x, 0, .016);
      for (let i = 0; i < 4; i++) for (let j = 0; j < 6; j++)
        part(g, cushion(.029, .033, .006, .002), (i + j) % 3 ? '#fbf3dc' : '#e9f1e4', x - .0495 + i * .033, -.095 + j * .038, .024);
    }
    part(g, cushion(.37, .028, .065, .008), '#8a5a36', 0, -.148, .018);
    part(g, tube(.026, .019, .04), '#d97b52', .11, -.114, .03);
    for (const [x, y] of [[.095, -.082], [.125, -.083], [.11, -.066]]) part(g, globe(.018), '#6fa35c', x, y, .03);
  },
    jeepney(g) {   // toy jeepney
    part(g, cushion(.27, .085, .14, .018), '#d6343c', -.025, .09, 0);
    part(g, cushion(.085, .065, .125, .022), '#c9ced6', .145, .078, 0);
    for (const x of [-.14, .09]) for (const z of [-.055, .055]) part(g, cushion(.012, .075, .012, .003), '#c9ced6', x, .165, z);
    for (const x of [-.12, -.07, -.02, .03]) part(g, cushion(.038, .048, .134, .006), '#8fd3f0', x, .155, 0);
    part(g, cushion(.3, .032, .155, .014), '#4f86b8', -.025, .213, 0);
    part(g, cushion(.09, .022, .11, .008), '#ffd34d', .03, .238, 0);
    for (const [y, c] of [[.105, '#ffd34d'], [.078, '#fff6ea']]) part(g, cushion(.25, .011, .145, .003), c, -.025, y, 0);
    for (const x of [-.11, .12]) for (const z of [-.074, .074]) { part(g, tube(.038, .038, .026), '#232323', x, .04, z).rotation.x = Math.PI / 2;
      part(g, tube(.015, .015, .03), '#e5e8ee', x, .04, z).rotation.x = Math.PI / 2; }
    for (const z of [-.035, .035]) part(g, globe(.012), '#fff2a8', .19, .085, z);
    for (const z of [-.014, 0, .014]) part(g, cushion(.004, .04, .006, .001), '#5a6270', .189, .07, z);
    part(g, globe(.014), '#ffd34d', .165, .122, 0);
  },
    banig(g) {   // woven mat with a pillow
    part(g, cushion(.42, .012, .28, .005), '#e2bd74', 0, .006, 0);
    const colors = ['#c63d5a', '#3f9a68', '#7a4fa0', '#e2bd74'];
    for (let i = 0; i < 10; i++) for (let j = 0; j < 6; j++) {
      const edge = i === 0 || i === 9 || j === 0 || j === 5;
      if (edge || (i + j) % 2 === 0) part(g, cushion(.036, .014, .04, .002), edge ? colors[(i + j) % 3] : colors[(i * 2 + j) % 4 === 0 ? 0 : 1], -.18 + i * .04, .007, -.11 + j * .044);
    }
    part(g, cushion(.085, .05, .17, .024), '#fff6ea', -.13, .04, 0);
    part(g, cushion(.02, .054, .174, .009), '#c63d5a', -.13, .04, 0);
  }
  });
  for (const [id, item] of Object.entries(list)) {
    const [label, price, type, side, y, z, turn, size] = item;
    if (label) furniture[id] = { label, price };
    furniture[id].type = type;
    spots[id] = { side, y, z, turn, size };
  }

  // keep the furniture at the edges on every screen shape
  arrange = function () {
    for (const g of room.children) {
      const { side, y, z, turn, size } = spots[g.userData.id];
      const half = Math.tan(17.5 * Math.PI / 180) * (cam.position.z - z) * cam.aspect;
      const fit = Math.min(1, half / .5) * size;
      g.position.set(side * half, y, z);
      g.rotation.y = turn;
      g.scale.set(fit, fit, g.userData.id === 'rug' ? fit * .75 : fit);
    }
  };

  // ---- the shop: swipe the wheel to choose a type ----
  const style = document.createElement('style');
  style.textContent = `
    #types { display: flex; gap: 10px; overflow-x: auto; scroll-snap-type: x mandatory; scrollbar-width: none; align-items: center; padding: 6px calc(50% - 29px) }
    #types::-webkit-scrollbar { display: none }
    #shop #types button { flex: 0 0 58px; width: 58px; height: 58px; border-radius: 50%; border: 3px solid #fff; padding: 0; font-size: 10px; line-height: 1.2;
      scroll-snap-align: center; touch-action: pan-x; transition: scale .15s }
    #types button span { display: block; font-size: 20px }
    #shop #types button.mid { background: #ffd34d; color: #1f3327; scale: 1.1 }
    #shop { gap: 6px; padding: 10px }
    #shop > b { display: none }
    #shop button { padding: 10px 6px }
    #shop #furniture { max-height: 15vh; overflow-y: auto; align-content: start }
    #shop #furniture button { font-size: 13px; padding: 8px 4px }`;
  document.head.appendChild(style);

  $('shop').querySelector('small').textContent = 'One of each type fits in your room, and one place to sleep.';
  const wheel = document.createElement('div');
  wheel.id = 'types'; wheel.setAttribute('aria-label', 'Swipe to choose a type of furniture');
  $('furniture').before(wheel);
  let chosen = 'all';
  const centre = b => wheel.scrollTo({ left: b.offsetLeft - wheel.offsetLeft - (wheel.clientWidth - b.offsetWidth) / 2, behavior: 'smooth' });
  function mark() {
    for (const b of wheel.children) {
      b.classList.toggle('mid', b.dataset.type === chosen);
      b.setAttribute('aria-pressed', false);
    }
  }
  function choose(type) {
    if (type === chosen) return;
    chosen = type; mark(); shelf(); $('furniture').scrollTop = 0;
  }
  for (const [type, [icon, name]] of Object.entries(types)) {
    const b = document.createElement('button');
    b.dataset.type = type;
    b.innerHTML = `<span>${icon}</span>${name}`;
    b.onclick = () => { wake(); choose(type); centre(b); };
    wheel.appendChild(b);
  }
  let settle;
  wheel.onscroll = () => {
    clearTimeout(settle);
    settle = setTimeout(() => {
      const box = wheel.getBoundingClientRect(), mid = box.left + box.width / 2;
      const off = b => Math.abs(b.getBoundingClientRect().left + b.offsetWidth / 2 - mid);
      choose([...wheel.children].reduce((a, b) => off(b) < off(a) ? b : a).dataset.type);
    }, 90);
  };

  // placing a piece puts away the other one of the same type; the bed and the banig mat also replace each other
  const sleepers = ['bed', 'banig'];
  if (save.home.bed && save.home.banig) save.home.banig = false;          // older saves could have both out
  function place(id) {
    for (const other in save.home) if (furniture[other]?.type === furniture[id].type) save.home[other] = false;
    if (sleepers.includes(id)) for (const other of sleepers) if (other in save.home) save.home[other] = false;
    save.home[id] = true;
  }
  shelf = function () {
    const items = Object.entries(furniture).filter(([, item]) => chosen === 'all' || item.type === chosen);
    $('furniture').replaceChildren(...items.map(([id, item]) => {
      const b = document.createElement('button'), owned = id in save.home;
      b.textContent = item.label + (owned ? (save.home[id] ? ' · In room' : ' · Stored') : ' · 🪙 ' + item.price);
      b.setAttribute('aria-pressed', !!save.home[id]);
      b.onclick = () => {
        wake();
        const top = $('furniture').scrollTop;
        if (!owned) {
          if (save.coins < item.price) { beep(220, 180); return act('shake', `I need ${item.price - save.coins} more coins.`, 1800); }
          save.coins -= item.price; place(id); beep(700, 900, 1100); burst(['✨'], 10);
          act('love', 'I love my new room!');
        } else if (save.home[id]) save.home[id] = false;
        else place(id);
        show(); shelf(); $('furniture').scrollTop = top;
      };
      return b;
    }));
  };
  mark();
  show();
})();
