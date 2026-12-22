// MADAME PLUM'S JAM PANTRY — puzzle logic (pure-ish: state in, events out).
// 2 rooms, 4 locks, one branch: the larder is open all morning, so
// LOCK 3 (honeycomb ROTATION: click hexes to turn them 60° until each
// gold notch matches the chalkboard -> honey jar) can be cracked
// before LOCK 1 (tap jam jars in recipe order -> mitt + brass key)
// and LOCK 2 (oven dial -> loaf). Three different mechanics.
// Combine honey + loaf in the tray to glaze the crust code open, then
// LOCK 4: keypad code + brass key -> door. Side finds: spoon, treat,
// teapot (forgives a mistake), window bird, cheese, barrels, lantern,
// 6 paw prints across both rooms.
(function (root) {
  'use strict';
  var S = root.MPState;

  // Returns { msg, sfx, overlay, pulse } — main.js renders/plays them.
  function act(s, id, opts) {
    opts = opts || {};
    if (s.won && id !== 'cat') return { msg: 'Biscuit is already sunbathing outside. Press R to play again.' };
    s.started = true;

    if (id.indexOf('jar-') === 0) return jar(s, id.slice(4));
    if (id.indexOf('hex-') === 0) return hex(s, id.slice(4));
    if (id.indexOf('paw-') === 0) return paw(s, id);
    switch (id) {
      case 'recipe':
        return { overlay: 'recipe', sfx: 'click',
                 msg: 'Madame Plum’s card: ' + S.recipeNames(s) + ', bake at ' + S.tempOf(s) + '°.' };
      case 'larder-door':
        s.view = 'larder';
        return { sfx: 'clunk', msg: 'The larder! Cheese, barrels — and Madame’s honeycomb cabinet (LOCK 3).' };
      case 'back':
        s.view = 'pantry';
        return { sfx: 'clunk', msg: 'Back in the sunny pantry. Biscuit trots after you.' };
      case 'chalkboard':
        return { sfx: 'click', pulse: 'hex-' + S.nextHex(s),
                 msg: 'Chalked in Madame’s hand: rotate ' + S.honeyNames(s) +
                      ' until each gold notch matches its picture.' };
      case 'cheese':
        return { sfx: 'pop', msg: 'A wheel of plum-rind cheese. Biscuit pretends not to care. Hint: ' + S.hintTextFor(s) };
      case 'barrel':
        return { sfx: 'clunk', pulse: s.paws.indexOf('paw-crate') < 0 ? 'paw-crate' : undefined,
                 msg: 'Pickle barrels, plum vinegar… and jammy paw prints on the crate beside them.' };
      case 'lantern':
        s.lanternLit = !s.lanternLit;
        return { sfx: 'sparkle',
                 msg: s.lanternLit ? 'The brass lantern flares gold — every hex label glows.'
                                   : 'Lantern out. The larder stays sunny-side up.' };
      case 'dial': return dial(s, opts.dir || 1);
      case 'oven': return oven(s);
      case 'keypad':
        if (!s.locks[1]) return { msg: 'The keypad blinks: four digits. Where would Madame hide a code?', sfx: 'beep' };
        if (!s.combined) return { overlay: 'keypad', sfx: 'beep',
          msg: 'Four digits… the loaf’s crust is blank. It wants a honey glaze (larder, LOCK 3).' };
        return { overlay: 'keypad', sfx: 'beep' };
      case 'door': return door(s);
      case 'cat': return cat(s);
      case 'rug': return rug(s);
      case 'pot': return pot(s);
      case 'flour': return flour(s);
      case 'window': return windowAct(s);
      case 'teapot': return teapot(s);
    }
    return {};
  }

  function jar(s, fruit) {
    if (s.locks[0]) return { msg: 'The cupboard is open — mitt and brass key are yours.', sfx: 'click' };
    var want = S.recipeOf(s)[s.jarProgress];
    if (fruit === want) {
      s.jarProgress++;
      if (s.jarProgress >= S.recipeOf(s).length) {
        s.locks[0] = true; if (s.catSpot < 1) s.catSpot = 1;
        S.give(s, 'mitt'); S.give(s, 'key');
        return { sfx: 'clunk', sparkle: true,
                 msg: 'Click! The jam cupboard swings open: oven mitt + brass key!' };
      }
      return { sfx: 'jar', jar: fruit,
               msg: '♪ ' + fruit + '… (' + s.jarProgress + '/3) The cupboard hums.' };
    }
    s.mistakes++; s.jarProgress = 0;
    return { sfx: 'wrong', msg: 'Thunk. Wrong jar — the cupboard resets. Check the recipe card.' };
  }

  // LOCK 3: ROTATION pattern-matching (not tap-order). Clicking a hex
  // turns it 60° clockwise; a chalk hex locks with a click when its
  // gold notch reaches the angle pictured on the chalkboard. All 3
  // chalk hexes locked -> honey jar. Decoy hexes spin freely.
  function hex(s, id) {
    if (s.locks[2]) return { msg: 'The honeycomb cabinet stands open, sweet and empty.', sfx: 'click' };
    if (!s.hexRot) s.hexRot = {};
    if (!s.hexLocked) s.hexLocked = [];
    if (S.hexIsLocked(s, id))
      return { sfx: 'click', msg: 'The ' + id + ' hex sits locked on its notch. (' +
               s.hexLocked.length + '/3)' };
    s.hexRot[id] = (S.hexRotOf(s, id) + 1) % 6;
    var isChalk = S.honeyOf(s).indexOf(id) >= 0;
    if (!isChalk)
      return { sfx: 'dial', hexSpin: id,
               msg: 'The ' + id + ' hex spins freely — the chalkboard only names ' +
                    S.honeyNames(s) + '.' };
    if (s.hexRot[id] === S.hexTargetOf(s, id)) {
      s.hexLocked.push(id);
      s.hexProgress = s.hexLocked.length;
      if (s.hexLocked.length >= S.honeyOf(s).length) {
        s.locks[2] = true; if (s.catSpot < 3) s.catSpot = 3;
        S.give(s, 'honey');
        return { sfx: 'clunk', sparkle: true, hexSpin: id,
                 msg: 'Buzz-click! All three notches match — the honeycomb swings open: Madame’s honey!' };
      }
      return { sfx: 'jar', jar: 'berry', hexSpin: id,
               msg: 'Click! The ' + id + ' notch matches the chalkboard. (' +
                    s.hexLocked.length + '/3)' };
    }
    var away = (S.hexTargetOf(s, id) - s.hexRot[id] + 6) % 6;
    return { sfx: 'dial', hexSpin: id,
             msg: 'The ' + id + ' hex turns… its gold notch is ' + away +
                  (away === 1 ? ' click' : ' clicks') + ' from the chalkboard picture.' };
  }

  function dial(s, dir) {
    return setDial(s, ((s.dial + dir * 20) % 260 + 260) % 260, true);
  }

  // Dragging the dial lands here too (snapped to 20° steps by main.js).
  function setDial(s, temp, announce) {
    if (s.locks[1]) return { msg: 'The loaf is baked. The dial rests at ' + S.tempOf(s) + '°.', sfx: 'click' };
    s.dial = Math.max(0, Math.min(260, Math.round(temp / 20) * 20));
    if (s.dial === S.tempOf(s))
      return { sfx: 'ding', msg: S.tempOf(s) + '° — exactly as the card says. Open the oven (with the mitt!).' };
    if (!announce) return { sfx: 'dial' };
    return { sfx: 'dial', msg: 'Dial: ' + s.dial + '°' + (s.dial > S.tempOf(s) ? ' — too hot for jam bread.' : '') };
  }

  function oven(s) {
    if (s.locks[1]) return { msg: 'Warm and empty. The golden loaf is in your tray.', sfx: 'click' };
    if (!s.locks[0]) return { msg: 'The oven is hot and bare hands won’t do. Something in the cupboard could help…', sfx: 'wrong' };
    if (s.dial !== S.tempOf(s)) {
      return { sfx: 'wrong',
               msg: s.dial < S.tempOf(s)
                 ? 'You peek with the mitt: pale dough at ' + s.dial + '°. The card said ' + S.tempOf(s) + '°.'
                 : 'Smoke! ' + s.dial + '° would burn Madame’s loaf. Back to ' + S.tempOf(s) + '°.' };
    }
    s.locks[1] = true; s.ovenOpen = true; if (s.catSpot < 2) s.catSpot = 2;
    S.give(s, 'loaf');
    return { sfx: 'ding', sparkle: true,
             msg: s.locks[2]
               ? 'Ding! A golden loaf. Now combine it with the honey in your tray!'
               : 'Ding! A golden loaf, still warm. Its crust is blank — it wants honey from the larder.' };
  }

  function door(s) {
    if (s.won) return {};
    if (!s.codeAccepted)
      return { overlay: 'keypad', sfx: 'beep',
               msg: 'Locked tight: keypad first, then the brass key.' };
    if (!S.has(s, 'key'))
      return { sfx: 'wrong', msg: 'The padlock is open but the door needs the brass key from the cupboard.' };
    s.locks[3] = true; s.won = true; s.catSpot = 4; s.view = 'pantry';
    return { sfx: 'win', win: true, msg: 'The brass key turns — sunlight and garden air!' };
  }

  // Keypad overlay input. buf is the current digit string.
  function keypadDigit(s, buf, d) {
    if (buf.length >= 4) return { buf: buf };
    buf += d;
    if (buf.length < 4) return { buf: buf, sfx: 'beep' };
    if (buf === S.codeOf(s)) {
      s.codeAccepted = true;
      return { buf: buf, sfx: 'clunk', close: true, sparkle: true,
               msg: S.codeOf(s) + ' — the padlock springs open! Now click the door with the brass key.' };
    }
    s.mistakes++;
    return { buf: '', sfx: 'wrong', msg: 'Bzzzt. Wrong code — the keypad clears.' };
  }

  function cat(s) {
    if (S.has(s, 'treat')) {
      s.inventory = s.inventory.filter(function (i) { return i !== 'treat'; });
      return { sfx: 'purr', pulse: S.objectiveFor(s),
               msg: 'Biscuit gobbles the treat and stares pointedly… follow the glow!' };
    }
    return { sfx: 'meow', msg: S.hintTextFor(s) };
  }

  function rug(s) {
    if (!s.spoonFound) {
      s.spoonFound = true; S.give(s, 'spoon');
      return { sfx: 'sparkle', msg: 'Under the rug: Madame’s jam spoon, still sticky.' };
    }
    return { sfx: 'click', msg: 'Just braided wool and a few crumbs now.' };
  }

  function pot(s) {
    if (S.has(s, 'spoon'))
      return { sfx: 'stir', msg: 'You stir the plum jam. Steam curls into a hint: ' + S.hintTextFor(s) };
    return { sfx: 'click', msg: 'Plum jam, bubbling gently. You’d need a spoon to stir it.' };
  }

  function flour(s) {
    if (!s.treatFound) {
      s.treatFound = true; S.give(s, 'treat');
      return { sfx: 'pop', msg: 'Poof! Behind the flour sack: a fish-shaped cat treat.' };
    }
    return { sfx: 'click', msg: 'Flour, a wheat stalk, and Biscuit’s paw prints.' };
  }

  function paw(s, id) {
    if (!s.paws) s.paws = [];
    if (s.paws.indexOf(id) >= 0)
      return { sfx: 'click', msg: 'Biscuit’s paw print — already in your collection (' + s.paws.length + '/6).' };
    s.paws.push(id);
    if (s.paws.length >= S.PAWS.length)
      return { sfx: 'sparkle', sparkle: true,
               msg: 'All 6 paw prints, both rooms! Biscuit forgives a paid hint — your stars are safe.' };
    return { sfx: 'sparkle', msg: 'A jammy paw print! Collected ' + s.paws.length + '/6 — Biscuit has been everywhere.' };
  }

  function windowAct(s) {
    s.windowOpen = !s.windowOpen;
    if (s.windowOpen)
      return { sfx: 'sparkle', msg: 'Curtains open! A garden bird chirps a hint: ' + S.hintTextFor(s) };
    return { sfx: 'click', msg: 'Curtains closed. The pantry glows amber again.' };
  }

  function teapot(s) {
    if (!s.teaDrunk && s.mistakes > 0) {
      s.teaDrunk = true; s.mistakes--;
      return { sfx: 'stir', msg: 'Berry tea, still warm. One mistake forgiven — Madame never counts a first spill.' };
    }
    if (s.teaDrunk)
      return { sfx: 'click', msg: 'The teapot is empty. Biscuit licked the saucer clean.' };
    return { sfx: 'stir', msg: 'Berry tea steams a hint: ' + S.hintTextFor(s) + ' (It forgives one mistake.)' };
  }

  // Inventory tray clicks (single item inspect).
  function item(s, id) {
    if (id === 'loaf') {
      if (s.combined) {
        s.loafInspected = true;
        return { overlay: 'loaf', sfx: 'sparkle',
                 msg: 'Honey-glazed and gleaming: ' + S.codeOf(s) + ' carved in the crust.' };
      }
      return { sfx: 'click',
               msg: S.has(s, 'honey')
                 ? 'Blank crust. Click the honey jar, then click this loaf to glaze it.'
                 : 'Blank crust. Madame glazes her secrets with larder honey (LOCK 3).' };
    }
    if (id === 'honey') return { sfx: 'click',
      msg: S.has(s, 'loaf') ? 'Madame’s honey. Now click the loaf to glaze it.'
                            : 'Madame’s honey. It glazes a loaf beautifully — once you bake one.' };
    if (id === 'mitt') return { sfx: 'click', msg: 'Thick quilted mitt — for hot oven doors.' };
    if (id === 'key') return { sfx: 'click', msg: 'Brass key. It fits the green door, after the keypad.' };
    if (id === 'spoon') return { sfx: 'click', msg: 'Jam spoon. Stir the pot for a steamy hint.' };
    if (id === 'treat') return { sfx: 'click', msg: 'A fish treat. Biscuit would trade a hint for this.' };
    return {};
  }

  // Combine two tray items (click one, then the other; keys 1–6 too).
  function combine(s, a, b) {
    var pair = [a, b].sort().join('+');
    if (pair === 'honey+loaf') {
      if (s.combined) return { sfx: 'click', msg: 'Already glazed and gleaming.' };
      s.inventory = s.inventory.filter(function (i) { return i !== 'honey'; });
      s.combined = true; s.loafInspected = true;
      return { overlay: 'loaf', sfx: 'sparkle', sparkle: true,
               msg: 'Honey over warm crust — digits bloom: ' + S.codeOf(s) + '!' };
    }
    if (pair === 'loaf+spoon')
      return { sfx: 'stir', msg: 'Jam smears the crust, but no digits. Madame glazes with honey, not jam.' };
    if (pair === 'honey+spoon')
      return { sfx: 'stir', msg: 'A honeyed spoon. Biscuit approves; the loaf would approve more.' };
    if (pair === 'loaf+mitt')
      return { sfx: 'click', msg: 'You hold the warm loaf in the mitt. Still blank — it wants honey.' };
    if (pair === 'key+mitt')
      return { sfx: 'click', msg: 'The key vanishes into the mitt. Biscuit is not impressed.' };
    var la = labelOf(a), lb = labelOf(b);
    return { sfx: 'click', msg: la + ' + ' + lb + ' don’t go together. Biscuit shakes his head.' };
  }
  function labelOf(id) {
    var it = S.ITEMS.filter(function (i) { return i.id === id; })[0];
    return it ? it.label : id;
  }

  root.MPPuzzles = { act: act, keypadDigit: keypadDigit, item: item,
                     combine: combine, setDial: setDial };
  if (typeof module !== 'undefined' && module.exports) module.exports = root.MPPuzzles;
})(typeof window !== 'undefined' ? window : globalThis);
