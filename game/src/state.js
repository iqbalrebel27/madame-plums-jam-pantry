// MADAME PLUM'S JAM PANTRY — shared state, honest counts, quest + stars.
// One sunny room, 3 chained locks, 15 hotspots, 5 inventory finds.
(function (root) {
  'use strict';

  var W = 1280, H = 480;
  var RECIPE = ['plum', 'apricot', 'berry'];   // LOCK 1 jar order (recipe card)
  var BAKE_TEMP = 180;                          // LOCK 2 dial target (recipe card)
  var DOOR_CODE = '4729';                       // LOCK 3 keypad (loaf crust)
  var PAR_SECONDS = 180;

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

  // 15 hotspots — every clickable thing in the room, counted from this list.
  var HOTSPOTS = [
    { id: 'recipe', label: 'Recipe card',        rect: { x: 238, y: 76,  w: 232, h: 128 } },
    { id: 'jar-plum',    label: 'Plum jam jar',    rect: jarRect(0) },
    { id: 'jar-apricot', label: 'Apricot jam jar', rect: jarRect(1) },
    { id: 'jar-berry',   label: 'Berry jam jar',   rect: jarRect(2) },
    { id: 'jar-lemon',   label: 'Lemon jam jar',   rect: jarRect(3) },
    { id: 'jar-fig',     label: 'Fig jam jar',     rect: jarRect(4) },
    { id: 'jar-pear',    label: 'Pear jam jar',    rect: jarRect(5) },
    { id: 'dial',   label: 'Oven dial — click right +20°, left −20°', rect: { x: 831, y: 82,  w: 136, h: 136 } },
    { id: 'oven',   label: 'Oven door',          rect: { x: 788, y: 238, w: 222, h: 182 } },
    { id: 'keypad', label: 'Door keypad',        rect: { x: 1192, y: 176, w: 76, h: 132 } },
    { id: 'door',   label: 'Green pantry door',  rect: { x: 1026, y: 76, w: 160, h: 344 } },
    { id: 'cat',    label: 'Biscuit the cat',    rect: { x: 0, y: 0, w: 0, h: 0 } }, // rect follows cat spot
    { id: 'rug',    label: 'Braided rug',        rect: { x: 292, y: 382, w: 356, h: 38 } },
    { id: 'pot',    label: 'Jam pot',            rect: { x: 40, y: 262, w: 84, h: 56 } },
    { id: 'flour',  label: 'Flour sack',         rect: { x: 700, y: 332, w: 66, h: 88 } }
  ];

  // 5 inventory finds.
  var ITEMS = [
    { id: 'spoon', label: 'Jam spoon' },
    { id: 'treat', label: 'Cat treat' },
    { id: 'mitt',  label: 'Oven mitt' },
    { id: 'key',   label: 'Brass key' },
    { id: 'loaf',  label: 'Golden loaf' }
  ];

  // Biscuit moves one sunbeam per lock opened (visible progress).
  var CAT_SPOTS = [
    { x: 142, y: 420 },   // window sunbeam
    { x: 464, y: 420 },   // braided rug
    { x: 899, y: 420 },   // warm oven front
    { x: 1106, y: 420 }   // open doorway
  ];

  function newState() {
    return {
      locks: [false, false, false], // cupboard, oven, door
      jarProgress: 0,               // correct jars tapped in a row
      dial: 0,                      // oven temperature setting
      ovenOpen: false,
      codeAccepted: false,
      inventory: [],                // item ids, in find order
      loafInspected: false,
      spoonFound: false,
      treatFound: false,
      mistakes: 0,
      hintsUsed: 0,
      seconds: 0,
      started: false,
      won: false,
      catSpot: 0
    };
  }

  function has(s, item) { return s.inventory.indexOf(item) >= 0; }
  function give(s, item) { if (!has(s, item)) s.inventory.push(item); }
  function locksOpen(s) { return s.locks.filter(Boolean).length; }

  function questFor(s) {
    if (s.won) return 'You escaped Madame Plum’s pantry!';
    if (!s.locks[0]) return 'LOCK 1 · Tap the jam jars in recipe order';
    if (!s.locks[1]) return 'LOCK 2 · Set the oven dial to 180° and bake';
    if (!s.loafInspected) return 'LOCK 3 · Inspect the golden loaf in your tray';
    if (!s.codeAccepted) return 'LOCK 3 · Keypad the crust code, then use the brass key';
    return 'Code accepted — turn the brass key: click the door!';
  }

  // Next objective hotspot id (for the H hint pulse / cat / pot hints).
  function objectiveFor(s) {
    if (s.won) return 'door';
    if (!s.locks[0]) return 'jar-' + RECIPE[s.jarProgress];
    if (!s.locks[1]) return s.dial === BAKE_TEMP ? 'oven' : 'dial';
    if (!s.loafInspected) return 'keypad';
    if (!s.codeAccepted) return 'keypad';
    return 'door';
  }

  function hintTextFor(s) {
    if (s.won) return 'Biscuit purrs in the doorway. You did it!';
    if (!s.locks[0]) return 'Biscuit eyes the recipe card: plum, apricot, berry…';
    if (!s.locks[1] && s.dial !== BAKE_TEMP) return 'Biscuit sniffs the dial: “bake at 180°”, says the card.';
    if (!s.locks[1]) return '180°! Biscuit nods at the oven door — mind the heat, use the mitt.';
    if (!s.loafInspected) return 'Biscuit paws your tray: something is carved in that crust…';
    if (!s.codeAccepted) return 'Four digits from the crust, tapped on the door keypad.';
    return 'Now the brass key. Click the green door!';
  }

  // 3 stars: flawless & fast. −1 for any paid hint, −1 for 3+ mistakes or slow.
  function starsFor(s) {
    var stars = 3;
    if (s.hintsUsed > 0) stars--;
    if (s.mistakes >= 3 || s.seconds > PAR_SECONDS * 1.67) stars--;
    return Math.max(1, stars);
  }

  function fmtTime(sec) {
    sec = Math.max(0, Math.floor(sec));
    var m = Math.floor(sec / 60), ss = sec % 60;
    return (m < 10 ? '0' : '') + m + ':' + (ss < 10 ? '0' : '') + ss;
  }

  var api = {
    W: W, H: H, RECIPE: RECIPE, BAKE_TEMP: BAKE_TEMP, DOOR_CODE: DOOR_CODE,
    PAR_SECONDS: PAR_SECONDS, JARS: JARS, HOTSPOTS: HOTSPOTS, ITEMS: ITEMS,
    CAT_SPOTS: CAT_SPOTS, jarRect: jarRect, newState: newState, has: has,
    give: give, locksOpen: locksOpen, questFor: questFor,
    objectiveFor: objectiveFor, hintTextFor: hintTextFor,
    starsFor: starsFor, fmtTime: fmtTime
  };
  root.MPState = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
