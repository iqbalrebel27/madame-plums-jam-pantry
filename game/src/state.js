// MADAME PLUM'S JAM PANTRY — shared state, honest counts, quest + stars.
// 2 sunny rooms (pantry + larder), 4 locks, 35 hotspots, 6 inventory
// finds, 6 hidden paw prints. The larder branch is open all morning:
// LOCK 3 (honeycomb ROTATION: click a hex to turn it 60°, match its
// gold notch to the chalkboard picture) can be cracked before
// LOCK 1/2 — a different mechanic from LOCK 1's tap-the-jars-in-order.
// Every morning is new: recipe trio from 6 jars (120 orders), bake
// temperature (160/180/200), honeycomb trio from 6 hexes with fresh
// target notch angles, and a fresh 4-digit crust code — all shown in
// the rooms themselves.
(function (root) {
  'use strict';

  var W = 1280, H = 480;
  var RECIPE = ['plum', 'apricot', 'berry'];   // staged/default recipe
  var HONEY_ORDER = ['bee', 'flower', 'clover']; // staged/default hex order
  var BAKE_TEMP = 180;                          // staged/default temperature
  var BAKE_TEMPS = [160, 180, 200];
  var DOOR_CODE = '4729';                       // staged/default crust code
  var PAR_SECONDS = 240;

  var JARS = [
    { id: 'plum',    label: 'PLUM',    jam: '#7b2d8b', lid: '#e8b64c' },
    { id: 'apricot', label: 'APRICOT', jam: '#f28c28', lid: '#c94f30' },
    { id: 'berry',   label: 'BERRY',   jam: '#c21847', lid: '#7b2d8b' },
    { id: 'lemon',   label: 'LEMON',   jam: '#f2c531', lid: '#5d9c46' },
    { id: 'fig',     label: 'FIG',     jam: '#5b3a6e', lid: '#e8b64c' },
    { id: 'pear',    label: 'PEAR',    jam: '#9fbf3b', lid: '#c94f30' }
  ];

  // Jar geometry: shelf x248..670, jars sit on the board at y=318.
  function jarRect(i) { return { x: 248 + i * 72, y: 224, w: 62, h: 94 }; }

  // 6 honeycomb hexes in the larder cabinet (LOCK 3).
  var HEXES = [
    { id: 'bee',    label: 'BEE',    x: 540, y: 188, fill: '#ffd94d' },
    { id: 'flower', label: 'FLOWER', x: 660, y: 188, fill: '#ffb3c2' },
    { id: 'clover', label: 'CLOVER', x: 780, y: 188, fill: '#b5e48c' },
    { id: 'sun',    label: 'SUN',    x: 540, y: 302, fill: '#ffe9a8' },
    { id: 'berry',  label: 'BERRY',  x: 660, y: 302, fill: '#f7a8bc' },
    { id: 'moon',   label: 'MOON',   x: 780, y: 302, fill: '#c9d7f7' }
  ];
  function hexRect(hx) { return { x: hx.x - 54, y: hx.y - 54, w: 108, h: 108 }; }

  // 6 paw prints Biscuit left across both rooms (side collection).
  var PAWS = [
    { id: 'paw-sill',   label: 'Paw print on the sill',    x: 214, y: 258, view: 'pantry' },
    { id: 'paw-poster', label: 'Paw print on the poster',  x: 254, y: 92,  view: 'pantry' },
    { id: 'paw-door',   label: 'Paw print on the door',    x: 1066, y: 330, view: 'pantry' },
    { id: 'paw-rug',    label: 'Paw print on the rug',     x: 306, y: 400, view: 'pantry' },
    { id: 'paw-crate',  label: 'Paw print on the crate',   x: 420, y: 330, view: 'larder' },
    { id: 'paw-shelf',  label: 'Paw print on the shelf',   x: 1240, y: 104, view: 'larder' }
  ];

  // 35 hotspots — every clickable thing in both rooms, counted here.
  var PANTRY_HOTSPOTS = [
    { id: 'recipe', label: 'Recipe card',        rect: { x: 238, y: 76,  w: 232, h: 128 } },
    { id: 'jar-plum',    label: 'Plum jam jar',    rect: jarRect(0) },
    { id: 'jar-apricot', label: 'Apricot jam jar', rect: jarRect(1) },
    { id: 'jar-berry',   label: 'Berry jam jar',   rect: jarRect(2) },
    { id: 'jar-lemon',   label: 'Lemon jam jar',   rect: jarRect(3) },
    { id: 'jar-fig',     label: 'Fig jam jar',     rect: jarRect(4) },
    { id: 'jar-pear',    label: 'Pear jam jar',    rect: jarRect(5) },
    { id: 'larder-door', label: 'Larder door — LOCK 3 honeycomb, open all morning',
      rect: { x: 688, y: 64, w: 102, h: 282 } },
    { id: 'dial',   label: 'Oven dial — drag it, or click − / +', rect: { x: 831, y: 82,  w: 136, h: 136 } },
    { id: 'oven',   label: 'Oven door',          rect: { x: 788, y: 238, w: 222, h: 182 } },
    { id: 'keypad', label: 'Door keypad',        rect: { x: 1192, y: 176, w: 76, h: 132 } },
    { id: 'door',   label: 'Green pantry door',  rect: { x: 1026, y: 76, w: 160, h: 344 } },
    { id: 'cat',    label: 'Biscuit the cat', view: 'both',
      rect: { x: 0, y: 0, w: 0, h: 0 } }, // rect follows cat/view
    { id: 'rug',    label: 'Braided rug',        rect: { x: 292, y: 382, w: 356, h: 38 } },
    { id: 'pot',    label: 'Jam pot',            rect: { x: 40, y: 262, w: 84, h: 56 } },
    { id: 'flour',  label: 'Flour sack',         rect: { x: 622, y: 332, w: 66, h: 88 } },
    { id: 'window', label: 'Sunny window',       rect: { x: 26, y: 78, w: 172, h: 176 } },
    { id: 'teapot', label: 'Berry teapot',       rect: { x: 138, y: 252, w: 68, h: 60 } }
  ].map(function (h) { h.view = h.view || 'pantry'; return h; });

  var LARDER_HOTSPOTS = [
    { id: 'back', label: 'Back to the pantry', rect: { x: 20, y: 150, w: 122, h: 270 } },
    { id: 'chalkboard', label: 'Honey chalkboard', rect: { x: 162, y: 92, w: 276, h: 208 } },
    { id: 'cheese', label: 'Cheese shelf', rect: { x: 884, y: 104, w: 190, h: 118 } },
    { id: 'barrel', label: 'Pickle barrels', rect: { x: 1086, y: 298, w: 164, h: 122 } },
    { id: 'lantern', label: 'Brass lantern', rect: { x: 1172, y: 72, w: 76, h: 108 } }
  ].concat(HEXES.map(function (hx) {
    return { id: 'hex-' + hx.id, label: 'Honeycomb hex: ' + hx.label, rect: hexRect(hx) };
  })).map(function (h) { h.view = 'larder'; return h; });

  var HOTSPOTS = PANTRY_HOTSPOTS.concat(LARDER_HOTSPOTS,
    PAWS.map(function (p) {
      return { id: p.id, label: p.label, view: p.view,
               rect: { x: p.x - 16, y: p.y - 16, w: 32, h: 32 } };
    }));

  // 6 inventory finds. Honey + loaf combine in the tray.
  var ITEMS = [
    { id: 'spoon', label: 'Jam spoon' },
    { id: 'treat', label: 'Cat treat' },
    { id: 'mitt',  label: 'Oven mitt' },
    { id: 'key',   label: 'Brass key' },
    { id: 'loaf',  label: 'Golden loaf' },
    { id: 'honey', label: 'Honey jar' }
  ];

  // Biscuit moves one sunbeam per lock opened (visible progress).
  var CAT_SPOTS = [
    { x: 142, y: 420 },   // window sunbeam
    { x: 735, y: 420 },   // flour-sack sunbeam (jar labels stay readable)
    { x: 899, y: 420 },   // warm oven front
    { x: 1006, y: 420 },  // by the green door, honey on his whiskers
    { x: 1106, y: 420 }   // open doorway
  ];
  var CAT_LARDER = { x: 1012, y: 420 }; // Biscuit follows you into the larder

  function shuffled(ids) {
    var a = ids.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var k = Math.floor(Math.random() * (i + 1));
      var tmp = a[i]; a[i] = a[k]; a[k] = tmp;
    }
    return a;
  }

  function freshMorning() {
    var honeyOrder = shuffled(HEXES.map(function (h) { return h.id; })).slice(0, 3);
    // Rotation puzzle: each chalk hex has a target notch angle (0-5,
    // 60° steps) pictured on the chalkboard, and starts turned away
    // from it by 1-5 steps. Decoy hexes start at a random angle.
    var hexTarget = {}, hexRot = {};
    HEXES.forEach(function (hx) {
      hexTarget[hx.id] = Math.floor(Math.random() * 6);
      hexRot[hx.id] = honeyOrder.indexOf(hx.id) >= 0
        ? (hexTarget[hx.id] + 1 + Math.floor(Math.random() * 5)) % 6
        : Math.floor(Math.random() * 6);
    });
    return {
      recipe: shuffled(JARS.map(function (j) { return j.id; })).slice(0, 3),
      honeyOrder: honeyOrder,
      hexTarget: hexTarget, hexRot: hexRot,
      bakeTemp: BAKE_TEMPS[Math.floor(Math.random() * BAKE_TEMPS.length)],
      doorCode: String(1000 + Math.floor(Math.random() * 9000))
    };
  }

  function newState() {
    var m = freshMorning();
    return {
      recipe: m.recipe, honeyOrder: m.honeyOrder,
      hexTarget: m.hexTarget, hexRot: m.hexRot, hexLocked: [],
      bakeTemp: m.bakeTemp, doorCode: m.doorCode,
      view: 'pantry',               // 'pantry' | 'larder' — branch freely
      locks: [false, false, false, false], // cupboard, oven, honeycomb, door
      jarProgress: 0,               // correct jars tapped in a row
      hexProgress: 0,               // chalk hexes rotated onto their notch
      dial: 0,                      // oven temperature setting
      ovenOpen: false,
      codeAccepted: false,
      combined: false,              // honey + loaf combined in the tray
      lanternLit: false,
      inventory: [],                // item ids, in find order
      loafInspected: false,
      spoonFound: false,
      treatFound: false,
      paws: [],                     // collected paw-print ids (of 6)
      teaDrunk: false,              // teapot forgives one mistake, once
      windowOpen: false,            // curtains + garden bird
      mistakes: 0,
      hintsUsed: 0,
      seconds: 0,
      started: false,
      won: false,
      catSpot: 0
    };
  }

  function recipeOf(s) { return (s && s.recipe && s.recipe.length === 3) ? s.recipe : RECIPE; }
  function honeyOf(s) { return (s && s.honeyOrder && s.honeyOrder.length === 3) ? s.honeyOrder : HONEY_ORDER; }
  function tempOf(s) { return (s && BAKE_TEMPS.indexOf(s.bakeTemp) >= 0) ? s.bakeTemp : BAKE_TEMP; }
  function codeOf(s) { return (s && /^[0-9]{4}$/.test(s.doorCode || '')) ? s.doorCode : DOOR_CODE; }
  function recipeNames(s) {
    return recipeOf(s).map(function (id) { return id.toUpperCase(); }).join(' → ');
  }
  function honeyNames(s) {
    return honeyOf(s).map(function (id) { return id.toUpperCase(); }).join(' · ');
  }
  // Rotation helpers (tolerant of older saves: defaults are angle 0).
  function hexTargetOf(s, id) {
    var v = s && s.hexTarget ? s.hexTarget[id] : 0;
    return (typeof v === 'number' && v >= 0 && v < 6) ? v : 0;
  }
  function hexRotOf(s, id) {
    var v = s && s.hexRot ? s.hexRot[id] : 0;
    return (typeof v === 'number' && v >= 0 && v < 6) ? v : 0;
  }
  function hexIsLocked(s, id) {
    return !!(s && s.hexLocked && s.hexLocked.indexOf(id) >= 0);
  }
  // First chalk hex not yet rotated onto its notch (objective target).
  function nextHex(s) {
    var order = honeyOf(s);
    for (var i = 0; i < order.length; i++)
      if (!hexIsLocked(s, order[i])) return order[i];
    return order[order.length - 1];
  }

  function has(s, item) { return s.inventory.indexOf(item) >= 0; }
  function give(s, item) { if (!has(s, item)) s.inventory.push(item); }
  function locksOpen(s) { return s.locks.filter(Boolean).length; }

  function questFor(s) {
    if (s.won) return 'You escaped the pantry!';
    if (!s.locks[0]) return 'LOCK 1 · Tap jars in recipe order';
    if (!s.locks[1]) return 'LOCK 2 · Dial to ' + tempOf(s) + '° · bake the loaf';
    if (!s.locks[2]) return 'LOCK 3 · Rotate larder hexes to match';
    if (!s.combined) return 'COMBINE · Honey + loaf in your tray';
    if (!s.codeAccepted) return 'LOCK 4 · Keypad code, then brass key';
    return 'Turn the brass key — click the door!';
  }

  // Next objective hotspot id (for the H hint pulse / cat / pot hints).
  // 'tray' is a pseudo-target: the inventory strip itself.
  function objectiveFor(s) {
    if (s.won) return 'door';
    if (!s.locks[0]) return s.view === 'larder' ? 'back' : 'jar-' + recipeOf(s)[s.jarProgress];
    if (!s.locks[1]) return s.view === 'larder' ? 'back' : (s.dial === tempOf(s) ? 'oven' : 'dial');
    if (!s.locks[2]) return s.view === 'larder' ? 'hex-' + nextHex(s) : 'larder-door';
    if (!s.combined) return 'tray';
    if (s.view === 'larder') return 'back';
    if (!s.codeAccepted) return 'keypad';
    return 'door';
  }

  function hintTextFor(s) {
    if (s.won) return 'Biscuit purrs in the doorway. You did it!';
    if (!s.locks[0]) return 'Biscuit eyes the recipe card: ' + recipeOf(s).join(', ') +
      '… (The larder door is open too — LOCK 3 waits there.)';
    if (!s.locks[1] && s.dial !== tempOf(s))
      return 'Biscuit sniffs the dial: “bake at ' + tempOf(s) + '°”, says the card.';
    if (!s.locks[1]) return tempOf(s) + '°! Biscuit nods at the oven door — mind the heat, use the mitt.';
    if (!s.locks[2]) return 'Through the larder door: click the ' +
      honeyOf(s).join(', ') + ' hexes to rotate them until each gold notch matches the chalkboard.';
    if (!s.combined) return 'Biscuit paws your tray: click the honey jar, then click the loaf. Glaze reveals secrets.';
    if (!s.codeAccepted) return 'Four digits from the honeyed crust, tapped on the door keypad.';
    return 'Now the brass key. Click the green door!';
  }

  // 3 stars: flawless & fast. −1 for a paid hint (all 6 paw prints
  // forgive it), −1 for 3+ mistakes or slow.
  function starsFor(s) {
    var stars = 3;
    if (s.hintsUsed > 0 && !(s.paws && s.paws.length >= PAWS.length)) stars--;
    if (s.mistakes >= 3 || s.seconds > PAR_SECONDS * 1.67) stars--;
    return Math.max(1, stars);
  }

  function fmtTime(sec) {
    sec = Math.max(0, Math.floor(sec));
    var m = Math.floor(sec / 60), ss = sec % 60;
    return (m < 10 ? '0' : '') + m + ':' + (ss < 10 ? '0' : '') + ss;
  }

  var api = {
    W: W, H: H, RECIPE: RECIPE, HONEY_ORDER: HONEY_ORDER,
    BAKE_TEMP: BAKE_TEMP, BAKE_TEMPS: BAKE_TEMPS,
    DOOR_CODE: DOOR_CODE, PAR_SECONDS: PAR_SECONDS, JARS: JARS, HEXES: HEXES,
    PAWS: PAWS, HOTSPOTS: HOTSPOTS, ITEMS: ITEMS, CAT_SPOTS: CAT_SPOTS,
    CAT_LARDER: CAT_LARDER, jarRect: jarRect, hexRect: hexRect,
    newState: newState, freshMorning: freshMorning,
    recipeOf: recipeOf, honeyOf: honeyOf, tempOf: tempOf, codeOf: codeOf,
    recipeNames: recipeNames, honeyNames: honeyNames,
    hexTargetOf: hexTargetOf, hexRotOf: hexRotOf, hexIsLocked: hexIsLocked,
    nextHex: nextHex,
    has: has, give: give, locksOpen: locksOpen, questFor: questFor,
    objectiveFor: objectiveFor, hintTextFor: hintTextFor,
    starsFor: starsFor, fmtTime: fmtTime
  };
  root.MPState = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
