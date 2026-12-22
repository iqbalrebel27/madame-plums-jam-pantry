// MADAME PLUM'S JAM PANTRY — input, loop, persistence, screenshot staging.
(function () {
  'use strict';
  var S = window.MPState, P = window.MPPuzzles, R = window.MPRender, A = window.MPAudio;
  var canvas = document.getElementById('game');
  var ctx = canvas.getContext('2d');
  var params = new URLSearchParams(location.search);
  var shot = parseInt(params.get('shot') || '0', 10);
  var fresh = params.has('fresh') || shot > 0;

  var SAVE_KEY = 'madame-plums-jam-pantry-v3'; // v3: hex rotation state
  var BEST_KEY = 'madame-plums-jam-pantry-best';

  var s = S.newState();
  var ui = {
    hoverId: null, focusId: null, overlay: null, keypadBuf: '',
    toast: '', toastUntil: 0, pulseId: null, pulseUntil: 0,
    jarWiggle: null, hexSpin: null, hoverBtn: null, muted: false, best: null, selectedItem: null
  };
  try { ui.best = JSON.parse(localStorage.getItem(BEST_KEY) || 'null'); } catch (e) { ui.best = null; }
  if (!fresh) {
    try {
      var saved = JSON.parse(localStorage.getItem(SAVE_KEY) || 'null');
      if (saved && !saved.won && saved.locks && saved.locks.length === 4)
        s = Object.assign(S.newState(), saved);
    } catch (e) { /* start fresh */ }
  }

  var t0 = performance.now();
  var fixedT = null; // screenshot staging freezes the clock

  function now() { return fixedT !== null ? fixedT : (performance.now() - t0) / 1000; }

  function save() {
    if (shot) return;
    try {
      if (s.won) localStorage.removeItem(SAVE_KEY);
      else localStorage.setItem(SAVE_KEY, JSON.stringify(s));
    } catch (e) { /* private mode */ }
  }

  function toast(msg, dur) {
    if (!msg) return;
    ui.toast = msg;
    ui.toastUntil = now() + (dur || 3.6);
  }

  function apply(ev) {
    if (!ev) return;
    if (ev.sfx && A.sfx[ev.sfx]) {
      if (ev.sfx === 'jar') A.sfx.jar(ev.jar);
      else A.sfx[ev.sfx]();
    }
    if (ev.sparkle) A.sfx.sparkle();
    if (ev.overlay) { ui.overlay = ev.overlay; if (ev.overlay === 'keypad') ui.keypadBuf = ''; }
    if (ev.pulse) { ui.pulseId = ev.pulse; ui.pulseUntil = now() + 2.6; }
    if (ev.hexSpin) ui.hexSpin = { id: ev.hexSpin, t0: now() };
    if (ev.msg) toast(ev.msg);
    if (ev.win) onWin();
    save();
  }

  function onWin() {
    var stars = S.starsFor(s);
    if (!ui.best || s.seconds < ui.best.seconds) {
      ui.best = { seconds: Math.floor(s.seconds), stars: stars };
      if (!shot) { try { localStorage.setItem(BEST_KEY, JSON.stringify(ui.best)); } catch (e) {} }
    }
    save();
  }

  function restart() {
    s = S.newState();
    ui.overlay = null; ui.keypadBuf = ''; ui.focusId = null; ui.pulseId = null;
    ui.selectedItem = null;
    toast('A new morning: new recipe ' + S.recipeNames(s) + ', bake at ' + S.tempOf(s) + '°, a fresh crust code…');
    save();
  }

  function hint() {
    if (s.won) return;
    s.hintsUsed++;
    ui.pulseId = S.objectiveFor(s);
    ui.pulseUntil = now() + 2.6;
    A.sfx.sparkle();
    toast('Hint (−★): ' + S.hintTextFor(s));
    save();
  }

  // ---------- hit testing ----------
  // Priority: small/precise targets first, cat before rug/oven overlap.
  var PRIORITY = S.PAWS.map(function (p) { return p.id; }).concat(
    ['keypad', 'dial', 'jar-plum', 'jar-apricot', 'jar-berry',
     'jar-lemon', 'jar-fig', 'jar-pear',
     'hex-bee', 'hex-flower', 'hex-clover', 'hex-sun', 'hex-berry', 'hex-moon',
     'recipe', 'chalkboard', 'teapot', 'cat', 'larder-door', 'back', 'door',
     'oven', 'pot', 'flour', 'window', 'cheese', 'lantern', 'barrel', 'rug']);
  function hotspotAt(x, y) {
    for (var i = 0; i < PRIORITY.length; i++) {
      var h = S.HOTSPOTS.filter(function (hh) { return hh.id === PRIORITY[i]; })[0];
      if (!h || (h.view !== s.view && h.view !== 'both')) continue;
      var r = R.hotspotRect(s, h);
      if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return h.id;
    }
    return null;
  }
  function slotAt(x, y) {
    for (var i = 0; i < s.inventory.length; i++) {
      var r = R.slotRect(i);
      if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return s.inventory[i];
    }
    return null;
  }
  function toCanvas(e) {
    var b = canvas.getBoundingClientRect();
    return {
      x: (e.clientX - b.left) * 1280 / b.width,
      y: (e.clientY - b.top) * 480 / b.height
    };
  }

  function activate(id, x) {
    A.sfx.unlock();
    if (id.indexOf('jar-') === 0) ui.jarWiggle = { id: id.slice(4), t0: now() };
    var opts = {};
    if (id === 'dial' && typeof x === 'number') opts.dir = x < 899 ? -1 : 1;
    apply(P.act(s, id, opts));
  }

  // Tray: first click selects (+ describes), second click on another
  // item combines, second click on the same item inspects/uses it.
  function slotActivate(itemId) {
    A.sfx.unlock();
    if (ui.selectedItem && ui.selectedItem !== itemId) {
      var first = ui.selectedItem;
      ui.selectedItem = null;
      apply(P.combine(s, first, itemId));
      return;
    }
    if (ui.selectedItem === itemId) {
      ui.selectedItem = null;
      apply(P.item(s, itemId));
      return;
    }
    ui.selectedItem = itemId;
    apply(P.item(s, itemId));
  }

  var dialDrag = null; // {x, y, moved} while dragging the oven dial
  function dialTempAt(p) {
    var deg = Math.atan2(p.y - 152, p.x - 899) * 180 / Math.PI;
    if (deg < 0) deg += 360;
    var v = (deg - 135) / 270 * 260;
    return Math.max(0, Math.min(260, Math.round(v / 20) * 20));
  }

  canvas.addEventListener('pointermove', function (e) {
    var p = toCanvas(e);
    if (dialDrag) {
      if (Math.hypot(p.x - dialDrag.x, p.y - dialDrag.y) > 6) dialDrag.moved = true;
      if (dialDrag.moved) {
        var temp = dialTempAt(p);
        if (temp !== s.dial) apply(P.setDial(s, temp, false));
      }
      canvas.style.cursor = 'grabbing';
      return;
    }
    if (ui.overlay === 'keypad') {
      var b = R.keypadButtons().filter(function (bb) {
        return p.x >= bb.x && p.x <= bb.x + bb.w && p.y >= bb.y && p.y <= bb.y + bb.h;
      })[0];
      ui.hoverBtn = b ? b.label : null;
      canvas.style.cursor = b ? 'pointer' : 'default';
      return;
    }
    ui.hoverId = ui.overlay ? null : hotspotAt(p.x, p.y);
    canvas.style.cursor = (ui.hoverId || slotAt(p.x, p.y) || s.won) ? 'pointer' : 'default';
  });

  canvas.addEventListener('pointerdown', function (e) {
    var p = toCanvas(e);
    A.sfx.unlock();
    if (s.won) { restart(); return; }
    if (ui.overlay === 'keypad') {
      var b = R.keypadButtons().filter(function (bb) {
        return p.x >= bb.x && p.x <= bb.x + bb.w && p.y >= bb.y && p.y <= bb.y + bb.h;
      })[0];
      if (b) { keypadPress(b.label); return; }
      if (p.x < 452 || p.x > 828 || p.y < 52 || p.y > 428) ui.overlay = null;
      return;
    }
    if (ui.overlay) { ui.overlay = null; return; }
    var item = slotAt(p.x, p.y);
    if (item) { slotActivate(item); return; }
    var id = hotspotAt(p.x, p.y);
    if (id === 'dial') { // drag to turn; a still click keeps −/+ stepping
      dialDrag = { x: p.x, y: p.y, moved: false };
      ui.focusId = 'dial';
      try { canvas.setPointerCapture(e.pointerId); } catch (err) {}
      return;
    }
    if (id) { ui.focusId = id; activate(id, p.x); }
  });

  canvas.addEventListener('pointerup', function (e) {
    if (!dialDrag) return;
    var p = toCanvas(e), wasDrag = dialDrag.moved;
    dialDrag = null;
    if (wasDrag) {
      if (s.dial !== S.tempOf(s))
        toast('Dial: ' + s.dial + '° — the card says ' + S.tempOf(s) + '°.');
      save();
    } else {
      activate('dial', p.x);
    }
  });
  canvas.addEventListener('pointercancel', function () { dialDrag = null; });

  function keypadPress(label) {
    A.sfx.unlock();
    if (label === 'C') { ui.keypadBuf = ''; A.sfx.click(); return; }
    if (label === '←') { ui.keypadBuf = ui.keypadBuf.slice(0, -1); A.sfx.click(); return; }
    var res = P.keypadDigit(s, ui.keypadBuf, label);
    ui.keypadBuf = res.buf;
    if (res.sfx) A.sfx[res.sfx]();
    if (res.sparkle) A.sfx.sparkle();
    if (res.msg) toast(res.msg);
    if (res.close) ui.overlay = null;
    save();
  }

  // ---------- keyboard ----------
  function focusOrder() {
    return S.HOTSPOTS.filter(function (h) {
      return h.view === s.view || h.view === 'both';
    }).map(function (h) { return h.id; });
  }
  function cycleFocus(dir) {
    var order = focusOrder();
    var i = order.indexOf(ui.focusId);
    i = i < 0 ? (dir > 0 ? 0 : order.length - 1)
              : (i + dir + order.length) % order.length;
    ui.focusId = order[i];
    A.sfx.click();
  }

  document.addEventListener('keydown', function (e) {
    var k = e.key;
    if (ui.overlay === 'keypad') {
      if (/^[0-9]$/.test(k)) { keypadPress(k); e.preventDefault(); return; }
      if (k === 'Backspace') { keypadPress('←'); e.preventDefault(); return; }
      if (k === 'Escape') { ui.overlay = null; return; }
      return;
    }
    if (ui.overlay) {
      if (k === 'Escape' || k === 'Enter' || k === ' ') { ui.overlay = null; e.preventDefault(); }
      return;
    }
    if (k === 'Tab') { cycleFocus(e.shiftKey ? -1 : 1); e.preventDefault(); }
    else if (k === 'ArrowRight' || k === 'ArrowDown') { cycleFocus(1); e.preventDefault(); }
    else if (k === 'ArrowLeft' || k === 'ArrowUp') { cycleFocus(-1); e.preventDefault(); }
    else if (k === 'Enter' || k === ' ') {
      if (s.won) restart();
      else if (ui.focusId) activate(ui.focusId, ui.focusId === 'dial' ? 950 : undefined);
      e.preventDefault();
    }
    else if ((k === '-' || k === '+' || k === '=') && ui.focusId === 'dial') {
      activate('dial', k === '-' ? 840 : 950); e.preventDefault();
    }
    else if (/^[1-6]$/.test(k)) {
      var trayItem = s.inventory[parseInt(k, 10) - 1];
      if (trayItem) slotActivate(trayItem);
    }
    else if (k === 'h' || k === 'H') hint();
    else if (k === 'r' || k === 'R') restart();
    else if (k === 'm' || k === 'M') {
      ui.muted = A.toggleMute();
      toast(ui.muted ? 'Sound off.' : 'Sound on.');
    }
    else if (k === 'Escape') { ui.focusId = null; }
  });

  // ---------- screenshot staging (?shot=1..4): real render, staged state ----------
  function stage(n) {
    s = S.newState();
    s.recipe = ['plum', 'apricot', 'berry']; s.bakeTemp = 180; s.doorCode = '4729';
    s.honeyOrder = ['bee', 'flower', 'clover'];
    // staged rotation puzzle: bee locked on its notch, flower + clover
    // visibly turned away from their chalkboard pictures
    s.hexTarget = { bee: 0, flower: 2, clover: 4, sun: 1, berry: 3, moon: 5 };
    s.hexRot = { bee: 0, flower: 5, clover: 1, sun: 3, berry: 0, moon: 2 };
    s.hexLocked = ['bee']; s.hexProgress = 1;
    s.started = true;
    fixedT = 12.4;
    ui.best = null; // staged shots show the counts line, not a verify-run best
    if (n >= 1) { // cover: LOCK 1 open, larder door waiting, quest = LOCK 2
      s.locks[0] = true; s.catSpot = 1; s.jarProgress = 3;
      s.spoonFound = true; s.treatFound = true;
      s.inventory = ['spoon', 'treat', 'mitt', 'key'];
      s.dial = 160; s.seconds = 83; s.windowOpen = true;
      s.paws = ['paw-sill', 'paw-poster', 'paw-rug'];
      ui.focusId = 'dial';
    }
    if (n === 2) { // the larder: LOCK 3 honeycomb mid-order, chalkboard clue
      s.view = 'larder'; s.lanternLit = true;
      s.locks[1] = true; s.ovenOpen = true; s.catSpot = 2; s.hexProgress = 1;
      s.inventory = ['spoon', 'mitt', 'key', 'loaf'];
      s.dial = 180; s.seconds = 141; s.windowOpen = true;
      s.paws = ['paw-sill', 'paw-poster', 'paw-rug', 'paw-crate'];
      ui.focusId = null; // progress badge on BEE shows the chain instead
    }
    if (n === 3) { // honey + loaf combined: glazed crust code, gingham overlay
      s.locks[1] = true; s.locks[2] = true; s.ovenOpen = true; s.catSpot = 3;
      s.hexProgress = 3; s.hexLocked = ['bee', 'flower', 'clover'];
      s.hexRot = { bee: 0, flower: 2, clover: 4, sun: 3, berry: 0, moon: 2 };
      s.combined = true;
      s.inventory = ['spoon', 'mitt', 'key', 'loaf'];
      s.loafInspected = true; s.dial = 180; s.seconds = 186; s.windowOpen = true;
      s.paws = ['paw-sill', 'paw-poster', 'paw-rug', 'paw-crate', 'paw-door'];
      ui.overlay = 'loaf'; ui.focusId = null;
    }
    if (n === 4) { // door open, confetti, 3 stars, 4-lock recap
      s.locks = [true, true, true, true]; s.ovenOpen = true; s.catSpot = 4;
      s.hexProgress = 3; s.hexLocked = ['bee', 'flower', 'clover'];
      s.hexRot = { bee: 0, flower: 2, clover: 4, sun: 3, berry: 0, moon: 2 };
      s.combined = true;
      s.inventory = ['spoon', 'mitt', 'key', 'loaf'];
      s.loafInspected = true; s.codeAccepted = true; s.dial = 180;
      s.windowOpen = true; s.paws = S.PAWS.map(function (p) { return p.id; });
      s.won = true; s.seconds = 214;
      ui.best = { seconds: 214, stars: 3 };
      ui.focusId = null; fixedT = 5.2;
    }
  }
  if (shot >= 1 && shot <= 4) stage(shot);

  // ---------- loop ----------
  var last = performance.now();
  function frame() {
    var t = now();
    if (!shot && s.started && !s.won) {
      var dt = Math.min(0.1, (performance.now() - last) / 1000);
      s.seconds += dt;
    }
    last = performance.now();
    R.draw(ctx, s, ui, t);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);

  // exposed for verify.mjs (real-input checks read this)
  window.__MP = {
    state: function () { return s; },
    ui: function () { return ui; },
    counts: { hotspots: S.HOTSPOTS.length, items: S.ITEMS.length, locks: 4,
              rooms: 2, hexes: S.HEXES.length, paws: S.PAWS.length },
    hotspotCenter: function (id) {
      var h = S.HOTSPOTS.filter(function (hh) { return hh.id === id; })[0];
      var r = R.hotspotRect(s, h);
      return { x: r.x + r.w / 2, y: r.y + r.h / 2 };
    },
    slotCenter: function (itemId) {
      var i = s.inventory.indexOf(itemId);
      if (i < 0) return null;
      var r = R.slotRect(i);
      return { x: r.x + r.w / 2, y: r.y + r.h / 2 };
    },
    keypadCenter: function (label) {
      var b = R.keypadButtons().filter(function (bb) { return bb.label === label; })[0];
      return b ? { x: b.x + b.w / 2, y: b.y + b.h / 2 } : null;
    }
  };
})();
