// MADAME PLUM'S JAM PANTRY — tiny WebAudio synth (no assets, no network).
(function (root) {
  'use strict';
  var ctx = null, muted = false;

  function ensure() {
    if (!ctx) {
      var AC = root.AudioContext || root.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
    }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }

  function tone(freq, dur, type, gain, slideTo, delay) {
    if (muted) return;
    var ac = ensure(); if (!ac) return;
    var t0 = ac.currentTime + (delay || 0);
    var o = ac.createOscillator(), g = ac.createGain();
    o.type = type || 'sine';
    o.frequency.setValueAtTime(freq, t0);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(gain || 0.12, t0 + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g); g.connect(ac.destination);
    o.start(t0); o.stop(t0 + dur + 0.05);
  }

  var JAR_NOTES = { plum: 523.25, apricot: 659.25, berry: 783.99,
                    lemon: 587.33, fig: 440.0, pear: 698.46 };

  var sfx = {
    unlock: function () { ensure(); },
    click: function () { tone(660, 0.07, 'triangle', 0.08); },
    jar: function (id) { tone(JAR_NOTES[id] || 520, 0.28, 'sine', 0.14); tone((JAR_NOTES[id] || 520) * 2, 0.18, 'sine', 0.05); },
    wrong: function () { tone(160, 0.22, 'sawtooth', 0.07, 110); },
    dial: function () { tone(980, 0.05, 'square', 0.045); },
    ding: function () { tone(1568, 0.5, 'sine', 0.12); tone(2093, 0.4, 'sine', 0.06, null, 0.02); },
    beep: function () { tone(880, 0.09, 'square', 0.05); },
    clunk: function () { tone(140, 0.18, 'triangle', 0.16, 80); tone(2400, 0.06, 'square', 0.03); },
    creak: function () { tone(220, 0.45, 'sawtooth', 0.04, 330); },
    meow: function () { tone(620, 0.32, 'sine', 0.1, 880); tone(880, 0.25, 'sine', 0.08, 540, 0.22); },
    purr: function () { for (var i = 0; i < 6; i++) tone(90, 0.09, 'triangle', 0.1, 70, i * 0.11); },
    sparkle: function () { [1047, 1319, 1568].forEach(function (f, i) { tone(f, 0.25, 'sine', 0.09, null, i * 0.07); }); },
    win: function () { [523, 659, 784, 1047, 1319].forEach(function (f, i) { tone(f, 0.4, 'triangle', 0.13, null, i * 0.11); }); },
    stir: function () { tone(300, 0.3, 'sine', 0.06, 420); tone(420, 0.3, 'sine', 0.05, 300, 0.25); },
    pop: function () { tone(420, 0.1, 'sine', 0.12, 760); }
  };

  root.MPAudio = {
    sfx: sfx,
    toggleMute: function () { muted = !muted; return muted; },
    isMuted: function () { return muted; }
  };
})(typeof window !== 'undefined' ? window : globalThis);
