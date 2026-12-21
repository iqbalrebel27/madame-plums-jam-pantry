// MADAME PLUM'S JAM PANTRY — puzzle chain logic (pure-ish: state in, events out).
// LOCK 1 jam-jar order -> mitt + brass key. LOCK 2 dial 180 + mitt -> loaf
// (crust code). LOCK 3 keypad code + brass key -> door.
(function (root) {
  'use strict';
  var S = root.MPState;

  // Returns { msg, sfx, overlay, pulse } — main.js renders/plays them.
  function act(s, id, opts) {
    opts = opts || {};
    if (s.won && id !== 'cat') return { msg: 'Biscuit is already sunbathing outside. Press R to play again.' };
    s.started = true;

    if (id.indexOf('jar-') === 0) return jar(s, id.slice(4));
    switch (id) {
      case 'recipe':
        return { overlay: 'recipe', sfx: 'click',
                 msg: 'Madame Plum’s card: PLUM → APRICOT → BERRY, bake at 180°.' };
      case 'dial': return dial(s, opts.dir || 1);
      case 'oven': return oven(s);
      case 'keypad':
        if (!s.locks[1]) return { msg: 'The keypad blinks: four digits. Where would Madame hide a code?', sfx: 'beep' };
        if (!s.loafInspected) return { overlay: 'keypad', sfx: 'beep', msg: 'Four digits… the loaf in your tray might know.' };
        return { overlay: 'keypad', sfx: 'beep' };
      case 'door': return door(s);
      case 'cat': return cat(s);
      case 'rug': return rug(s);
      case 'pot': return pot(s);
      case 'flour': return flour(s);
    }
    return {};
  }

  function jar(s, fruit) {
    if (s.locks[0]) return { msg: 'The cupboard is open — mitt and brass key are yours.', sfx: 'click' };
    var want = S.RECIPE[s.jarProgress];
    if (fruit === want) {
      s.jarProgress++;
      if (s.jarProgress >= S.RECIPE.length) {
        s.locks[0] = true; s.catSpot = 1;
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

  function dial(s, dir) {
    if (s.locks[1]) return { msg: 'The loaf is baked. The dial rests at 180°.', sfx: 'click' };
    s.dial = ((s.dial + dir * 20) % 260 + 260) % 260;
    if (s.dial === S.BAKE_TEMP)
      return { sfx: 'ding', msg: '180° — exactly as the card says. Open the oven (with the mitt!).' };
    return { sfx: 'dial', msg: 'Dial: ' + s.dial + '°' + (s.dial > S.BAKE_TEMP ? ' — too hot for jam bread.' : '') };
  }

  function oven(s) {
    if (s.locks[1]) return { msg: 'Warm and empty. The golden loaf is in your tray.', sfx: 'click' };
    if (!s.locks[0]) return { msg: 'The oven is hot and bare hands won’t do. Something in the cupboard could help…', sfx: 'wrong' };
    if (s.dial !== S.BAKE_TEMP) {
      return { sfx: 'wrong',
               msg: s.dial < S.BAKE_TEMP
                 ? 'You peek with the mitt: pale dough at ' + s.dial + '°. The card said 180°.'
                 : 'Smoke! ' + s.dial + '° would burn Madame’s loaf. Back to 180°.' };
    }
    s.locks[1] = true; s.ovenOpen = true; s.catSpot = 2;
    S.give(s, 'loaf');
    return { sfx: 'ding', sparkle: true,
             msg: 'Ding! A golden loaf, still warm. Click it in your tray to inspect.' };
  }

  function door(s) {
    if (s.won) return {};
    if (!s.codeAccepted)
      return { overlay: 'keypad', sfx: 'beep',
               msg: 'Locked tight: keypad first, then the brass key.' };
    if (!S.has(s, 'key'))
      return { sfx: 'wrong', msg: 'The padlock is open but the door needs the brass key from the cupboard.' };
    s.locks[2] = true; s.won = true; s.catSpot = 3;
    return { sfx: 'win', win: true, msg: 'The brass key turns — sunlight and garden air!' };
  }

  // Keypad overlay input. buf is the current digit string.
  function keypadDigit(s, buf, d) {
    if (buf.length >= 4) return { buf: buf };
    buf += d;
    if (buf.length < 4) return { buf: buf, sfx: 'beep' };
    if (buf === S.DOOR_CODE) {
      s.codeAccepted = true;
      return { buf: buf, sfx: 'clunk', close: true, sparkle: true,
               msg: '4729 — the padlock springs open! Now click the door with the brass key.' };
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

  // Inventory tray clicks.
  function item(s, id) {
    if (id === 'loaf') {
      s.loafInspected = true;
      return { overlay: 'loaf', sfx: 'sparkle',
               msg: 'Carved in the crust, plain as day: 4729.' };
    }
    if (id === 'mitt') return { sfx: 'click', msg: 'Thick quilted mitt — for hot oven doors.' };
    if (id === 'key') return { sfx: 'click', msg: 'Brass key. It fits the green door, after the keypad.' };
    if (id === 'spoon') return { sfx: 'click', msg: 'Jam spoon. Stir the pot for a steamy hint.' };
    if (id === 'treat') return { sfx: 'click', msg: 'A fish treat. Biscuit would trade a hint for this.' };
    return {};
  }

  root.MPPuzzles = { act: act, keypadDigit: keypadDigit, item: item };
  if (typeof module !== 'undefined' && module.exports) module.exports = root.MPPuzzles;
})(typeof window !== 'undefined' ? window : globalThis);
