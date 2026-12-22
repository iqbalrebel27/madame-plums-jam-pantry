// MADAME PLUM'S JAM PANTRY — all drawing: one bright frame, big readable
// objects, brown outlines, storybook gradients. No assets, canvas only.
(function (root) {
  'use strict';
  var S = root.MPState;
  var OUT = '#6d3f1d';           // warm brown outline everywhere
  var PLUM = '#5b2160', PLUM2 = '#7b2d8b', CREAM = '#fff6e3';
  var SERIF = 'Georgia, "Times New Roman", serif';
  var SANS = 'system-ui, "Segoe UI", sans-serif';

  function rr(c, x, y, w, h, r) {
    r = Math.min(r, w / 2, h / 2);
    c.beginPath();
    c.moveTo(x + r, y);
    c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
    c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r);
    c.closePath();
  }
  function circ(c, x, y, r) { c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); }
  function ell(c, x, y, rx, ry) { c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); }
  function fillStroke(c, fill, lw) {
    if (fill) { c.fillStyle = fill; c.fill(); }
    c.lineWidth = lw || 3; c.strokeStyle = OUT; c.stroke();
  }
  function grad(c, x0, y0, x1, y1, stops) {
    var g = c.createLinearGradient(x0, y0, x1, y1);
    stops.forEach(function (s) { g.addColorStop(s[0], s[1]); });
    return g;
  }
  function text(c, str, x, y, font, color, align) {
    c.font = font; c.fillStyle = color; c.textAlign = align || 'center';
    c.textBaseline = 'middle'; c.fillText(str, x, y);
  }
  function pill(c, x, y, w, h, fill) { rr(c, x, y, w, h, h / 2); fillStroke(c, fill, 2.5); }

  // ---------- fruit + item icons ----------
  function drawFruit(c, id, x, y, r) {
    c.save(); c.translate(x, y);
    if (id === 'plum' || id === 'fig') {
      circ(c, 0, r * 0.12, r * 0.82);
      fillStroke(c, grad(c, -r, -r, r, r, [[0, id === 'plum' ? '#a04bb5' : '#7a558f'], [1, id === 'plum' ? '#5b2160' : '#3f2a52']]), 2.5);
      c.beginPath(); c.moveTo(0, -r * 0.62); c.quadraticCurveTo(r * 0.1, -r * 0.1, 0, r * 0.7);
      c.strokeStyle = 'rgba(255,255,255,.45)'; c.lineWidth = 2.5; c.stroke();
      leaf(c, r * 0.32, -r * 0.78, r * 0.55, -0.5);
    } else if (id === 'apricot') {
      circ(c, 0, r * 0.1, r * 0.85);
      fillStroke(c, grad(c, -r, -r, r, r, [[0, '#ffb35c'], [1, '#e06a1b']]), 2.5);
      c.beginPath(); c.moveTo(0, -r * 0.7); c.quadraticCurveTo(r * 0.28, 0, 0, r * 0.85);
      c.strokeStyle = 'rgba(150,70,10,.55)'; c.lineWidth = 2.5; c.stroke();
      leaf(c, r * 0.3, -r * 0.8, r * 0.55, -0.5);
    } else if (id === 'berry') {
      [[-0.42, 0.25], [0.42, 0.25], [0, -0.28], [-0.2, 0.62], [0.25, 0.62]].forEach(function (p) {
        circ(c, p[0] * r, p[1] * r, r * 0.46);
        fillStroke(c, grad(c, p[0] * r - r / 2, p[1] * r - r / 2, p[0] * r + r / 2, p[1] * r + r / 2,
          [[0, '#e84a72'], [1, '#9c1038']]), 2);
        circ(c, p[0] * r - r * 0.14, p[1] * r - r * 0.16, r * 0.1);
        c.fillStyle = 'rgba(255,255,255,.75)'; c.fill();
      });
      leaf(c, 0, -r * 0.82, r * 0.6, 0.2);
    } else if (id === 'lemon') {
      c.rotate(-0.5); ell(c, 0, 0, r * 0.95, r * 0.68);
      fillStroke(c, grad(c, -r, -r, r, r, [[0, '#ffe066'], [1, '#e8a90c']]), 2.5);
      circ(c, -r * 0.95, 0, r * 0.18); fillStroke(c, '#f2c531', 2);
      circ(c, r * 0.95, 0, r * 0.18); fillStroke(c, '#f2c531', 2);
    } else if (id === 'pear') {
      c.beginPath();
      c.moveTo(0, -r * 0.85);
      c.bezierCurveTo(r * 0.55, -r * 0.8, r * 0.5, -r * 0.2, r * 0.78, r * 0.3);
      c.bezierCurveTo(r * 0.95, r * 0.85, r * 0.45, r * 0.98, 0, r * 0.98);
      c.bezierCurveTo(-r * 0.45, r * 0.98, -r * 0.95, r * 0.85, -r * 0.78, r * 0.3);
      c.bezierCurveTo(-r * 0.5, -r * 0.2, -r * 0.55, -r * 0.8, 0, -r * 0.85);
      fillStroke(c, grad(c, -r, -r, r, r, [[0, '#c4e06a'], [1, '#7ba62e']]), 2.5);
      c.beginPath(); c.moveTo(0, -r * 0.85); c.quadraticCurveTo(r * 0.12, -r * 1.15, r * 0.3, -r * 1.2);
      c.strokeStyle = '#6d3f1d'; c.lineWidth = 3.5; c.stroke();
      leaf(c, r * 0.42, -r * 1.05, r * 0.5, -0.4);
    }
    c.restore();
  }
  function leaf(c, x, y, r, rot) {
    c.save(); c.translate(x, y); c.rotate(rot || 0);
    c.beginPath(); c.moveTo(0, 0);
    c.quadraticCurveTo(r * 0.7, -r * 0.75, r * 1.35, -r * 0.1);
    c.quadraticCurveTo(r * 0.65, r * 0.5, 0, 0);
    fillStroke(c, '#5d9c46', 2);
    c.restore();
  }

  function drawItem(c, id, x, y, s) { // s = half-size
    c.save(); c.translate(x, y);
    if (id === 'spoon') {
      c.rotate(0.6);
      ell(c, 0, -s * 0.55, s * 0.42, s * 0.55); fillStroke(c, grad(c, -s, -s, s, s, [[0, '#e8edf2'], [1, '#9fb2c4']]), 2.5);
      ell(c, 0, -s * 0.55, s * 0.26, s * 0.38); c.fillStyle = '#7b2d8b'; c.fill();
      rr(c, -s * 0.09, -s * 0.05, s * 0.18, s * 1.05, s * 0.09); fillStroke(c, '#c3d2e0', 2.5);
    } else if (id === 'treat') {
      c.beginPath(); // fish biscuit
      c.moveTo(-s * 0.95, 0);
      c.quadraticCurveTo(-s * 0.2, -s * 0.72, s * 0.45, -s * 0.3);
      c.lineTo(s * 0.95, -s * 0.75); c.lineTo(s * 0.8, 0); c.lineTo(s * 0.95, s * 0.75);
      c.lineTo(s * 0.45, s * 0.3);
      c.quadraticCurveTo(-s * 0.2, s * 0.72, -s * 0.95, 0);
      fillStroke(c, grad(c, -s, -s, s, s, [[0, '#e8a94e'], [1, '#b96f1e']]), 2.5);
      circ(c, -s * 0.55, -s * 0.12, s * 0.09); c.fillStyle = OUT; c.fill();
      c.beginPath(); c.moveTo(s * 0.1, -s * 0.4); c.quadraticCurveTo(s * 0.3, 0, s * 0.1, s * 0.4);
      c.strokeStyle = 'rgba(109,63,29,.6)'; c.lineWidth = 2.5; c.stroke();
    } else if (id === 'mitt') {
      c.beginPath();
      c.moveTo(-s * 0.55, s * 0.95); c.lineTo(-s * 0.55, -s * 0.25);
      c.quadraticCurveTo(-s * 0.55, -s * 0.95, 0, -s * 0.95);
      c.quadraticCurveTo(s * 0.55, -s * 0.95, s * 0.55, -s * 0.3);
      c.quadraticCurveTo(s * 0.95, -s * 0.05, s * 0.8, s * 0.35);
      c.quadraticCurveTo(s * 0.68, s * 0.6, s * 0.55, s * 0.5);
      c.lineTo(s * 0.55, s * 0.95); c.closePath();
      fillStroke(c, grad(c, -s, -s, s, s, [[0, '#e85d4a'], [1, '#b73324']]), 2.5);
      rr(c, -s * 0.6, s * 0.62, s * 1.2, s * 0.36, 4); fillStroke(c, CREAM, 2.5);
      drawFruit(c, 'plum', 0, -s * 0.32, s * 0.34);
    } else if (id === 'key') {
      c.rotate(-0.5);
      circ(c, -s * 0.55, 0, s * 0.42);
      c.lineWidth = s * 0.2; c.strokeStyle = '#c9930a'; c.stroke();
      c.lineWidth = 2; c.strokeStyle = OUT;
      circ(c, -s * 0.55, 0, s * 0.52); c.stroke();
      circ(c, -s * 0.55, 0, s * 0.32); c.stroke();
      rr(c, -s * 0.15, -s * 0.11, s * 1.1, s * 0.22, s * 0.1); fillStroke(c, '#e8b64c', 2.5);
      rr(c, s * 0.55, s * 0.08, s * 0.2, s * 0.42, 3); fillStroke(c, '#e8b64c', 2.5);
      rr(c, s * 0.85, s * 0.08, s * 0.2, s * 0.3, 3); fillStroke(c, '#e8b64c', 2.5);
    } else if (id === 'loaf') {
      drawLoaf(c, 0, 0, s * 1.05, false);
    } else if (id === 'honey') {
      // honey jar with dipper
      rr(c, -s * 0.62, -s * 0.45, s * 1.24, s * 1.3, s * 0.28);
      fillStroke(c, grad(c, 0, -s, 0, s, [[0, '#ffcf4d'], [1, '#e08a0c']]), 2.5);
      c.fillStyle = 'rgba(255,255,255,.4)';
      rr(c, -s * 0.45, -s * 0.3, s * 0.24, s * 0.95, s * 0.12); c.fill();
      rr(c, -s * 0.68, -s * 0.72, s * 1.36, s * 0.34, s * 0.14);
      fillStroke(c, '#8a5527', 2.5);
      c.save(); c.translate(s * 0.42, -s * 0.95); c.rotate(0.6);
      rr(c, -s * 0.07, -s * 0.55, s * 0.14, s * 0.6, s * 0.07);
      fillStroke(c, '#c98a4b', 2);
      [-0.02, 0.16, 0.34].forEach(function (o) {
        ell(c, 0, o * s, s * 0.3, s * 0.13); fillStroke(c, '#f2a90c', 2);
      });
      c.restore();
      drawHexIcon(c, 'bee', 0, s * 0.22, s * 0.42);
    }
    c.restore();
  }

  function drawLoaf(c, x, y, s, carved, code) {
    c.save(); c.translate(x, y);
    c.beginPath();
    c.moveTo(-s, s * 0.55);
    c.quadraticCurveTo(-s * 1.05, -s * 0.55, -s * 0.45, -s * 0.72);
    c.quadraticCurveTo(0, -s * 0.95, s * 0.45, -s * 0.72);
    c.quadraticCurveTo(s * 1.05, -s * 0.55, s, s * 0.55);
    c.quadraticCurveTo(0, s * 0.8, -s, s * 0.55);
    fillStroke(c, grad(c, 0, -s, 0, s, [[0, '#f2b95c'], [0.6, '#dd8f2e'], [1, '#b96f1e']]), 3);
    c.strokeStyle = 'rgba(255,240,200,.85)'; c.lineWidth = Math.max(2, s * 0.07); c.lineCap = 'round';
    [-0.5, 0, 0.5].forEach(function (p) {
      c.beginPath(); c.moveTo(p * s - s * 0.16, -s * 0.52);
      c.quadraticCurveTo(p * s, -s * 0.34, p * s + s * 0.16, -s * 0.52); c.stroke();
    });
    if (carved) {
      text(c, code || '4729', 0, s * 0.22, '800 ' + Math.round(s * 0.62) + 'px ' + SERIF, '#7a4413');
      text(c, code || '4729', 0, s * 0.22 - 2, '800 ' + Math.round(s * 0.62) + 'px ' + SERIF, 'rgba(255,230,180,.55)');
    }
    c.restore();
  }

  function drawPadlock(c, x, y, s, open) {
    c.save(); c.translate(x, y);
    c.beginPath();
    if (open) { c.arc(s * 0.45, -s * 0.55, s * 0.52, Math.PI * 0.95, Math.PI * 2.15); }
    else { c.arc(0, -s * 0.42, s * 0.52, Math.PI, 0); }
    c.lineWidth = s * 0.24; c.strokeStyle = '#8a8f98'; c.stroke();
    c.lineWidth = 2; c.strokeStyle = OUT;
    rr(c, -s * 0.78, -s * 0.45, s * 1.56, s * 1.35, s * 0.22);
    fillStroke(c, grad(c, 0, -s, 0, s, [[0, '#f2c94c'], [1, '#c9930a']]), 3);
    circ(c, 0, s * 0.12, s * 0.2); c.fillStyle = '#6d4a05'; c.fill();
    rr(c, -s * 0.09, s * 0.12, s * 0.18, s * 0.42, s * 0.08); c.fillStyle = '#6d4a05'; c.fill();
    c.restore();
  }

  // ---------- Biscuit the cat (big, apron, tail wag, blink) ----------
  function drawCat(c, x, yBase, t, happy) {
    var wag = Math.sin(t * 2.2) * 10;
    var blink = (t % 3.7) > 3.52;
    c.save(); c.translate(x, yBase);
    ell(c, 0, -4, 62, 10); c.fillStyle = 'rgba(109,63,29,.25)'; c.fill();
    // tail
    c.beginPath(); c.moveTo(38, -26);
    c.quadraticCurveTo(86, -30, 82 + wag, -78);
    c.lineWidth = 17; c.lineCap = 'round'; c.strokeStyle = '#e8862e'; c.stroke();
    c.beginPath(); c.moveTo(80 + wag * 0.8, -62);
    c.quadraticCurveTo(84 + wag, -72, 82 + wag, -80);
    c.lineWidth = 17; c.strokeStyle = '#fff1dd'; c.stroke();
    // body
    ell(c, 0, -46, 47, 48);
    fillStroke(c, grad(c, -40, -95, 40, 0, [[0, '#f7a94b'], [1, '#e07f24']]), 3);
    // stripes on sides
    c.strokeStyle = 'rgba(160,80,15,.65)'; c.lineWidth = 5; c.lineCap = 'round';
    [-1, 1].forEach(function (sgn) {
      [-70, -52, -34].forEach(function (yy) {
        c.beginPath(); c.moveTo(sgn * 44, yy); c.quadraticCurveTo(sgn * 34, yy + 4, sgn * 27, yy + 2); c.stroke();
      });
    });
    // apron
    c.beginPath();
    c.moveTo(-27, -78); c.lineTo(27, -78); c.lineTo(34, -8);
    c.quadraticCurveTo(0, 2, -34, -8); c.closePath();
    fillStroke(c, grad(c, 0, -80, 0, 0, [[0, '#fffaf0'], [1, '#ffe3c2']]), 2.5);
    rr(c, -15, -36, 30, 22, 5); fillStroke(c, '#ffd9ec', 2);
    drawFruit(c, 'plum', 0, -25, 9);
    c.beginPath(); c.moveTo(-27, -78); c.quadraticCurveTo(0, -92, 27, -78);
    c.strokeStyle = '#c21847'; c.lineWidth = 5; c.stroke();
    // paws
    [-26, 26].forEach(function (px) {
      ell(c, px, -6, 17, 9); fillStroke(c, '#fff1dd', 2.5);
      c.strokeStyle = 'rgba(160,80,15,.6)'; c.lineWidth = 2;
      [-6, 5].forEach(function (o) {
        c.beginPath(); c.moveTo(px + o, -12); c.lineTo(px + o, -4); c.stroke();
      });
    });
    // head
    var hy = -122;
    [-1, 1].forEach(function (sgn) { // ears
      c.beginPath();
      c.moveTo(sgn * 14, hy - 26); c.lineTo(sgn * 38, hy - 52); c.lineTo(sgn * 42, hy - 14);
      c.closePath(); fillStroke(c, '#f09a3e', 3);
      c.beginPath();
      c.moveTo(sgn * 22, hy - 26); c.lineTo(sgn * 35, hy - 43); c.lineTo(sgn * 37, hy - 19);
      c.closePath(); c.fillStyle = '#ffb3c2'; c.fill();
    });
    circ(c, 0, hy, 40);
    fillStroke(c, grad(c, -35, hy - 40, 35, hy + 40, [[0, '#fbb25e'], [1, '#ee8f2e']]), 3);
    c.strokeStyle = 'rgba(160,80,15,.7)'; c.lineWidth = 4.5; c.lineCap = 'round';
    [-14, 0, 14].forEach(function (o) {
      c.beginPath(); c.moveTo(o, hy - 38); c.lineTo(o * 0.8, hy - 26); c.stroke();
    });
    ell(c, 0, hy + 17, 21, 14); c.fillStyle = '#fff6e8'; c.fill();
    // eyes
    [-16, 16].forEach(function (ex) {
      if (blink || happy) {
        c.beginPath(); c.arc(ex, hy - 2, 7, Math.PI * 1.08, Math.PI * 1.92);
        c.strokeStyle = '#4a2a10'; c.lineWidth = 3.5; c.stroke();
      } else {
        ell(c, ex, hy - 4, 6.5, 8.5); c.fillStyle = '#2e5d33'; c.fill();
        ell(c, ex, hy - 4, 3, 6); c.fillStyle = '#1c1408'; c.fill();
        circ(c, ex - 2, hy - 8, 2.2); c.fillStyle = '#fff'; c.fill();
      }
    });
    // nose + mouth
    c.beginPath(); c.moveTo(-5, hy + 10); c.lineTo(5, hy + 10); c.lineTo(0, hy + 16); c.closePath();
    c.fillStyle = '#e85d7a'; c.fill(); c.lineWidth = 1.8; c.strokeStyle = OUT; c.stroke();
    c.beginPath(); c.arc(-6, hy + 15, 6, 0.15 * Math.PI, 0.85 * Math.PI);
    c.arc(6, hy + 15, 6, 0.15 * Math.PI, 0.85 * Math.PI);
    c.strokeStyle = '#7a4413'; c.lineWidth = 2.5; c.stroke();
    // whiskers
    c.strokeStyle = 'rgba(255,255,255,.9)'; c.lineWidth = 2;
    [-1, 1].forEach(function (sgn) {
      [-4, 3, 10].forEach(function (o) {
        c.beginPath(); c.moveTo(sgn * 24, hy + 8 + o * 0.6);
        c.lineTo(sgn * 52, hy + 4 + o * 1.5); c.stroke();
      });
    });
    // chef bow
    c.save(); c.translate(26, hy - 34); c.rotate(0.35);
    ell(c, -11, 0, 12, 7); fillStroke(c, '#c21847', 2);
    ell(c, 11, 0, 12, 7); fillStroke(c, '#c21847', 2);
    circ(c, 0, 0, 5.5); fillStroke(c, '#9c1038', 2);
    c.restore();
    c.restore();
  }

  function drawMadame(c, x, y, s) { // s = head radius
    c.save(); c.translate(x, y);
    circ(c, 0, -s * 0.92, s * 0.42); fillStroke(c, '#8a8f98', 2.5);      // bun
    drawFruit(c, 'plum', s * 0.34, -s * 1.05, s * 0.3);
    circ(c, 0, 0, s); fillStroke(c, grad(c, -s, -s, s, s, [[0, '#ffd9b8'], [1, '#f2b98a']]), 3);
    c.beginPath(); c.arc(0, -s * 0.18, s * 0.98, Math.PI * 1.02, Math.PI * 1.98);
    c.quadraticCurveTo(0, -s * 0.55, -s * 0.98, -s * 0.18); c.closePath();
    c.fillStyle = '#a8adb5'; c.fill(); c.lineWidth = 2.5; c.strokeStyle = OUT; c.stroke();
    [-0.36, 0.36].forEach(function (o) { // glasses
      circ(c, o * s, s * 0.02, s * 0.3);
      c.fillStyle = 'rgba(255,255,255,.35)'; c.fill();
      c.lineWidth = 3; c.strokeStyle = '#5b2160'; c.stroke();
      circ(c, o * s, s * 0.02, s * 0.07); c.fillStyle = '#33200f'; c.fill();
    });
    c.beginPath(); c.moveTo(-s * 0.06, s * 0.02); c.lineTo(s * 0.06, s * 0.02);
    c.strokeStyle = '#5b2160'; c.lineWidth = 3; c.stroke();
    circ(c, -s * 0.58, s * 0.38, s * 0.17); c.fillStyle = 'rgba(232,93,122,.55)'; c.fill();
    circ(c, s * 0.58, s * 0.38, s * 0.17); c.fillStyle = 'rgba(232,93,122,.55)'; c.fill();
    c.beginPath(); c.arc(0, s * 0.34, s * 0.34, 0.15 * Math.PI, 0.85 * Math.PI);
    c.strokeStyle = '#9c4a1b'; c.lineWidth = 3.5; c.lineCap = 'round'; c.stroke();
    c.restore();
  }

  // ---------- room pieces ----------
  // low-contrast wood grain: texture without clutter
  function woodGrain(c, x, y, w, h, vertical) {
    c.save(); rr(c, x, y, w, h, 6); c.clip();
    c.strokeStyle = 'rgba(109,63,29,.28)'; c.lineWidth = 1.8;
    var n = Math.floor((vertical ? w : h) / 16);
    for (var i = 1; i <= n; i++) {
      var o = i * 16 + ((i * 37) % 7) - 3;
      c.beginPath();
      if (vertical) {
        c.moveTo(x + o, y);
        c.bezierCurveTo(x + o + 4, y + h * 0.33, x + o - 4, y + h * 0.66, x + o, y + h);
      } else {
        c.moveTo(x, y + o);
        c.bezierCurveTo(x + w * 0.33, y + o + 3, x + w * 0.66, y + o - 3, x + w, y + o);
      }
      c.stroke();
    }
    c.restore();
  }

  function drawRoom(c, s, t) {
    // wall: cream with soft vertical wallpaper stripes + tiny plum dots
    c.fillStyle = grad(c, 0, 60, 0, 368, [[0, '#fff6e0'], [1, '#ffdfae']]);
    c.fillRect(0, 60, 1280, 308);
    c.fillStyle = 'rgba(232,182,76,.13)';
    for (var sx = 0; sx < 1280; sx += 64) c.fillRect(sx, 60, 30, 308);
    c.fillStyle = 'rgba(194,24,71,.10)';
    for (var dx = 32; dx < 1280; dx += 64)
      for (var dy = 96; dy < 340; dy += 64) { circ(c, dx, dy, 3); c.fill(); }
    // wainscot with inset panels
    c.fillStyle = '#f7c873'; c.fillRect(0, 344, 1280, 24);
    c.fillStyle = OUT; c.fillRect(0, 342, 1280, 3); c.fillRect(0, 366, 1280, 4);
    c.strokeStyle = 'rgba(109,63,29,.45)'; c.lineWidth = 2;
    for (var px = 18; px < 1240; px += 106) { rr(c, px, 349, 88, 14, 4); c.stroke(); }
    // floor planks with grain + knots
    c.fillStyle = grad(c, 0, 368, 0, 420, [[0, '#d99a58'], [1, '#b97a3e']]);
    c.fillRect(0, 368, 1280, 52);
    woodGrain(c, 0, 368, 1280, 52, false);
    c.strokeStyle = 'rgba(109,63,29,.55)'; c.lineWidth = 2;
    for (var fx = 60; fx < 1280; fx += 120) {
      c.beginPath(); c.moveTo(fx, 370); c.lineTo(fx - 26, 420); c.stroke();
    }
    c.beginPath(); c.moveTo(0, 394); c.lineTo(1280, 394); c.stroke();
    c.strokeStyle = 'rgba(109,63,29,.5)';
    [[210, 382], [560, 408], [880, 384], [1180, 406]].forEach(function (k) {
      ell(c, k[0], k[1], 9, 4.5); c.stroke();
      ell(c, k[0], k[1], 4, 2); c.stroke();
    });
  }

  function drawWindow(c, t, s) {
    // sunbeam first (under furniture)
    c.beginPath();
    c.moveTo(44, 96); c.lineTo(196, 120); c.lineTo(316, 420); c.lineTo(52, 420);
    c.closePath(); c.fillStyle = 'rgba(255,214,90,.40)'; c.fill();
    c.beginPath();
    c.moveTo(60, 96); c.lineTo(150, 108); c.lineTo(230, 420); c.lineTo(90, 420);
    c.closePath(); c.fillStyle = 'rgba(255,226,130,.30)'; c.fill();

    rr(c, 26, 78, 172, 176, 10); fillStroke(c, '#fffaf0', 4);
    c.save(); rr(c, 38, 90, 148, 152, 6); c.clip();
    c.fillStyle = grad(c, 0, 90, 0, 242, [[0, '#8fd8f7'], [1, '#dff6ff']]);
    c.fillRect(38, 90, 148, 152);
    // sun
    c.save(); c.translate(76, 126);
    c.strokeStyle = '#f2a90c'; c.lineWidth = 4; c.lineCap = 'round';
    for (var i = 0; i < 8; i++) {
      var a = i * Math.PI / 4 + t * 0.05;
      c.beginPath();
      c.moveTo(Math.cos(a) * 26, Math.sin(a) * 26);
      c.lineTo(Math.cos(a) * 36, Math.sin(a) * 36); c.stroke();
    }
    circ(c, 0, 0, 22); fillStroke(c, grad(c, -20, -20, 20, 20, [[0, '#ffe066'], [1, '#f7b733']]), 3);
    circ(c, -7, -3, 3); c.fillStyle = '#7a4413'; c.fill();
    circ(c, 7, -3, 3); c.fill();
    c.beginPath(); c.arc(0, 3, 8, 0.15 * Math.PI, 0.85 * Math.PI);
    c.strokeStyle = '#7a4413'; c.lineWidth = 2.5; c.stroke();
    c.restore();
    ell(c, 148, 118, 30, 13); c.fillStyle = 'rgba(255,255,255,.92)'; c.fill();
    ell(c, 128, 126, 22, 10); c.fill();
    c.beginPath(); c.moveTo(38, 242); c.quadraticCurveTo(90, 186, 140, 220);
    c.quadraticCurveTo(168, 200, 186, 216); c.lineTo(186, 242); c.closePath();
    c.fillStyle = '#8fce62'; c.fill();
    c.beginPath(); c.moveTo(38, 242); c.quadraticCurveTo(80, 208, 128, 232);
    c.lineTo(186, 242); c.closePath(); c.fillStyle = '#6db84a'; c.fill();
    c.restore();
    c.strokeStyle = '#fffaf0'; c.lineWidth = 8;
    c.beginPath(); c.moveTo(112, 90); c.lineTo(112, 242); c.stroke();
    c.beginPath(); c.moveTo(38, 166); c.lineTo(186, 166); c.stroke();
    c.strokeStyle = OUT; c.lineWidth = 2;
    c.beginPath(); c.moveTo(108, 90); c.lineTo(108, 242); c.moveTo(116, 90); c.lineTo(116, 242); c.stroke();
    // gingham curtains
    var cw = (s && s.windowOpen) ? 17 : 30;
    [-1, 1].forEach(function (sgn) {
      var cx = sgn < 0 ? 26 : 198 - cw;
      c.save(); rr(c, cx, 74, cw, 128, 8); c.clip();
      c.fillStyle = '#fff'; c.fillRect(cx, 74, cw, 128);
      c.fillStyle = 'rgba(194,24,71,.55)';
      for (var gy = 74; gy < 202; gy += 14) c.fillRect(cx, gy, cw, 7);
      for (var gx = 0; gx < cw; gx += 14) c.fillRect(cx + gx, 74, 7, 128);
      c.restore();
      rr(c, cx, 74, cw, 128, 8); c.lineWidth = 3; c.strokeStyle = OUT; c.stroke();
      circ(c, cx + cw / 2, 196, 6); fillStroke(c, '#e8b64c', 2);
    });
    if (s && s.windowOpen) { // garden bird on the sill, hint singer
      c.save(); c.translate(132, 250);
      ell(c, 0, -13, 15, 11); fillStroke(c, grad(c, -14, -24, 14, 0, [[0, '#7ec8f2'], [1, '#3a86c4']]), 2.5);
      circ(c, 12, -24, 9); fillStroke(c, '#a8dcf7', 2.5);
      c.beginPath(); c.moveTo(20, -24); c.lineTo(30, -20); c.lineTo(20, -17); c.closePath();
      fillStroke(c, '#f2a90c', 2);
      circ(c, 14, -26, 2.4); c.fillStyle = '#1c1408'; c.fill();
      ell(c, -3, -14, 9, 6); fillStroke(c, '#2e6ea8', 2);
      c.beginPath(); c.moveTo(-13, -16); c.lineTo(-27, -26); c.lineTo(-24, -10); c.closePath();
      fillStroke(c, '#3a86c4', 2);
      c.strokeStyle = '#7a4413'; c.lineWidth = 2.5;
      c.beginPath(); c.moveTo(-3, -3); c.lineTo(-3, 0); c.moveTo(5, -3); c.lineTo(5, 0); c.stroke();
      text(c, '♪', 34, -38 + Math.sin(t * 3) * 3, '800 19px ' + SANS, '#3a86c4');
      c.restore();
    }
    rr(c, 18, 250, 188, 14, 5); fillStroke(c, '#fffaf0', 3);          // sill
    // plant on sill
    c.save(); c.translate(172, 250);
    c.beginPath(); c.moveTo(-15, 0); c.lineTo(15, 0); c.lineTo(11, -24); c.lineTo(-11, -24); c.closePath();
    fillStroke(c, '#c94f30', 2.5);
    leaf(c, -4, -26, 17, -2.4); leaf(c, 2, -30, 19, -1.7); leaf(c, 8, -25, 15, -0.9);
    c.restore();
    // tiny jam jar on sill
    c.save(); c.translate(52, 250);
    rr(c, -11, -30, 22, 30, 5); fillStroke(c, '#7b2d8b', 2.5);
    rr(c, -12, -37, 24, 9, 3); fillStroke(c, '#e8b64c', 2);
    c.restore();
  }

  function drawPoster(c, s) {
    // recipe card: one big readable clue (title, 3 fruits, temperature)
    rr(c, 238, 76, 232, 128, 8); fillStroke(c, '#fffaf0', 4);
    rr(c, 246, 84, 216, 112, 6); c.lineWidth = 2; c.strokeStyle = '#e8b64c'; c.stroke();
    drawMadame(c, 284, 142, 32);
    text(c, 'Madame Plum’s', 394, 100, '700 20px ' + SERIF, PLUM);
    text(c, 'JAM BREAD', 394, 124, '800 25px ' + SERIF, '#c21847');
    var seq = S.recipeOf(s);
    seq.forEach(function (f, i) {
      var fx = 350 + i * 46;
      circ(c, fx, 156, 25); fillStroke(c, '#fff', 2.5);
      drawFruit(c, f, fx, 154, 21);
      text(c, f.toUpperCase(), fx, 192, '800 11.5px ' + SANS, PLUM);
      if (i < 2) text(c, '→', fx + 23, 156, '800 18px ' + SANS, OUT);
    });
    // one calm focal object right of the card: the pantry clock,
    // hands creeping with your escape time (breathing room, no clutter)
    var cx = 588, cy = 134;
    circ(c, cx, cy + 4, 58); c.fillStyle = 'rgba(109,63,29,.18)'; c.fill();
    circ(c, cx, cy, 58); fillStroke(c, grad(c, cx - 58, cy - 58, cx + 58, cy + 58,
      [[0, '#a86a34'], [1, '#7d4c20']]), 3.5);
    circ(c, cx, cy, 48); fillStroke(c, '#fffaf0', 2.5);
    for (var hI = 0; hI < 12; hI++) {
      var ha = hI * Math.PI / 6, big = hI % 3 === 0;
      c.beginPath();
      c.moveTo(cx + Math.cos(ha) * (big ? 36 : 41), cy + Math.sin(ha) * (big ? 36 : 41));
      c.lineTo(cx + Math.cos(ha) * 45, cy + Math.sin(ha) * 45);
      c.lineWidth = big ? 4 : 2.5; c.strokeStyle = PLUM; c.stroke();
    }
    drawFruit(c, 'plum', cx, cy + 26, 11);
    var mins = 55 + s.seconds / 60, hrs = 11 + mins / 60;
    c.lineCap = 'round';
    c.beginPath(); c.moveTo(cx, cy);
    c.lineTo(cx + Math.cos((hrs % 12) / 12 * Math.PI * 2 - Math.PI / 2) * 26,
             cy + Math.sin((hrs % 12) / 12 * Math.PI * 2 - Math.PI / 2) * 26);
    c.lineWidth = 6; c.strokeStyle = '#4a2a10'; c.stroke();
    c.beginPath(); c.moveTo(cx, cy);
    c.lineTo(cx + Math.cos((mins % 60) / 60 * Math.PI * 2 - Math.PI / 2) * 38,
             cy + Math.sin((mins % 60) / 60 * Math.PI * 2 - Math.PI / 2) * 38);
    c.lineWidth = 4; c.strokeStyle = '#c21847'; c.stroke();
    circ(c, cx, cy, 5); fillStroke(c, '#e8b64c', 2);
    pill(c, 522, 196, 132, 24, '#ffe9a8');
    text(c, 'bake at ' + S.tempOf(s) + '°', 588, 209, '800 15px ' + SANS, '#7a4413');
  }

  function drawShelfCupboard(c, s, t, ui) {
    // cupboard body
    rr(c, 238, 330, 452, 90, 8);
    fillStroke(c, grad(c, 0, 330, 0, 420, [[0, '#b97a3e'], [1, '#96602a']]), 3.5);
    woodGrain(c, 238, 330, 452, 90, false);
    if (!s.locks[0]) {
      [248, 468].forEach(function (dx) {
        rr(c, dx, 340, 212, 70, 6);
        fillStroke(c, grad(c, 0, 340, 0, 410, [[0, '#d99a58'], [1, '#b97a3e']]), 3);
        rr(c, dx + 14, 350, 184, 50, 5); c.lineWidth = 2.5; c.strokeStyle = 'rgba(109,63,29,.7)'; c.stroke();
      });
      circ(c, 446, 375, 7); fillStroke(c, '#e8b64c', 2.5);
      circ(c, 482, 375, 7); fillStroke(c, '#e8b64c', 2.5);
      drawPadlock(c, 464, 378, 21, false);
      text(c, 'LOCK 1', 464, 348, '800 13px ' + SANS, '#fff3d9');
    } else {
      rr(c, 248, 340, 432, 70, 6); fillStroke(c, '#5d3a17', 3);
      c.fillStyle = 'rgba(255,190,80,.35)'; c.fillRect(248, 340, 432, 70);
      // empty shelf silhouettes + check
      [300, 380, 540, 620].forEach(function (jx) {
        rr(c, jx, 372, 34, 34, 6); c.fillStyle = 'rgba(255,246,227,.28)'; c.fill();
        c.lineWidth = 2; c.strokeStyle = 'rgba(255,246,227,.5)'; c.stroke();
      });
      circ(c, 464, 375, 24); fillStroke(c, '#5d9c46', 3);
      c.beginPath(); c.moveTo(452, 375); c.lineTo(461, 385); c.lineTo(478, 364);
      c.lineWidth = 6; c.lineCap = 'round'; c.strokeStyle = '#fff'; c.stroke();
      // swung-open doors
      c.beginPath(); c.moveTo(238, 332); c.lineTo(196, 348); c.lineTo(196, 412); c.lineTo(238, 418); c.closePath();
      fillStroke(c, '#c98a4b', 3);
      c.beginPath(); c.moveTo(690, 332); c.lineTo(718, 348); c.lineTo(718, 412); c.lineTo(690, 418); c.closePath();
      fillStroke(c, '#c98a4b', 3);
    }
    // shelf board
    rr(c, 230, 316, 468, 16, 5);
    fillStroke(c, grad(c, 0, 316, 0, 332, [[0, '#c98a4b'], [1, '#96602a']]), 3);
    woodGrain(c, 230, 316, 468, 16, false);
    // jars
    S.JARS.forEach(function (jar, i) {
      var r = S.jarRect(i);
      var wig = (ui.jarWiggle && ui.jarWiggle.id === jar.id)
        ? Math.sin((t - ui.jarWiggle.t0) * 26) * Math.max(0, 1 - (t - ui.jarWiggle.t0) * 2.2) * 0.09 : 0;
      c.save();
      c.translate(r.x + r.w / 2, r.y + r.h); c.rotate(wig); c.translate(-r.w / 2, -r.h);
      rr(c, 2, 14, r.w - 4, r.h - 14, 10);
      fillStroke(c, grad(c, 0, 14, 0, r.h, [[0, jar.jam], [1, jar.jam]]), 3);
      c.fillStyle = 'rgba(255,255,255,.28)'; rr(c, 8, 22, 12, r.h - 36, 6); c.fill();
      c.fillStyle = 'rgba(255,255,255,.35)';
      [[46, 30], [52, 48], [44, 66]].forEach(function (b) { circ(c, b[0], b[1], 2.6); c.fill(); });
      // label
      rr(c, 3, 36, r.w - 6, 46, 6); fillStroke(c, '#fffaf0', 2);
      drawFruit(c, jar.id, r.w / 2, 52, 14);
      text(c, jar.label, r.w / 2, 74, '800 ' + (jar.label.length > 5 ? 11 : 12.5) + 'px ' + SANS, PLUM);
      // gingham lid
      c.save(); rr(c, -1, 0, r.w + 2, 18, 6); c.clip();
      c.fillStyle = '#fff'; c.fillRect(-1, 0, r.w + 2, 18);
      c.fillStyle = jar.lid;
      for (var gx = -1; gx < r.w + 2; gx += 12) c.fillRect(gx, 0, 6, 18);
      c.fillRect(-1, 6, r.w + 2, 6);
      c.restore();
      rr(c, -1, 0, r.w + 2, 18, 6); c.lineWidth = 2.5; c.strokeStyle = OUT; c.stroke();
      c.restore();
      // sequence progress badge on tapped-correct jars
      var step = S.recipeOf(s).indexOf(jar.id);
      if (!s.locks[0] && step >= 0 && step < s.jarProgress) {
        circ(c, r.x + r.w - 4, r.y + 2, 13); fillStroke(c, '#5d9c46', 2.5);
        text(c, String(step + 1), r.x + r.w - 4, r.y + 3, '800 14px ' + SANS, '#fff');
      }
    });
  }

  function drawCounter(c, s, t) {
    rr(c, 20, 312, 198, 16, 5);
    fillStroke(c, grad(c, 0, 312, 0, 328, [[0, '#c98a4b'], [1, '#96602a']]), 3);
    [34, 192].forEach(function (lx) {
      rr(c, lx, 328, 14, 92, 4); fillStroke(c, '#a86a34', 2.5);
    });
    rr(c, 28, 376, 182, 10, 4); fillStroke(c, '#b97a3e', 2.5);
    woodGrain(c, 20, 312, 198, 16, false);
    // gingham cloth draped on the counter edge (texture, calm colours)
    c.save(); rr(c, 30, 328, 178, 34, 5); c.clip();
    c.fillStyle = '#fffaf0'; c.fillRect(30, 328, 178, 34);
    c.fillStyle = 'rgba(194,24,71,.28)';
    for (var gy2 = 328; gy2 < 362; gy2 += 14) c.fillRect(30, gy2, 178, 7);
    for (var gx2 = 30; gx2 < 208; gx2 += 14) c.fillRect(gx2, 328, 7, 34);
    c.restore();
    rr(c, 30, 328, 178, 34, 5); c.lineWidth = 2.5; c.strokeStyle = OUT; c.stroke();
    // jam pot
    c.save(); c.translate(82, 312);
    steam(c, -12, -58, t, 0); steam(c, 10, -58, t, 2.1);
    c.beginPath();
    c.moveTo(-38, -44); c.lineTo(38, -44); c.lineTo(32, 0); c.lineTo(-32, 0); c.closePath();
    fillStroke(c, grad(c, -38, 0, 38, 0, [[0, '#8a4a8f'], [0.5, '#a86ab0'], [1, '#6d3572']]), 3);
    ell(c, 0, -44, 38, 9); fillStroke(c, '#5b2160', 3);
    ell(c, -6, -45, 20, 5); c.fillStyle = '#9c4bb5'; c.fill();
    [-1, 1].forEach(function (sgn) {
      c.beginPath(); c.arc(sgn * 40, -32, 9, sgn < 0 ? Math.PI * 0.5 : Math.PI * 1.5,
        sgn < 0 ? Math.PI * 1.5 : Math.PI * 0.5, sgn > 0);
      c.lineWidth = 5; c.strokeStyle = '#4a1e52'; c.stroke();
    });
    drawFruit(c, 'plum', 0, -20, 13);
    c.restore();
    // teapot
    c.save(); c.translate(172, 312);
    steam(c, -34, -52, t, 4.2);
    ell(c, 0, -24, 31, 25);
    fillStroke(c, grad(c, -30, -50, 30, 0, [[0, '#ffb3c2'], [1, '#e85d7a']]), 3);
    c.beginPath(); c.moveTo(-26, -34); c.quadraticCurveTo(-46, -44, -40, -58);
    c.quadraticCurveTo(-30, -52, -22, -42); c.closePath(); fillStroke(c, '#e85d7a', 2.5);
    c.beginPath(); c.arc(30, -28, 15, -Math.PI * 0.45, Math.PI * 0.55);
    c.lineWidth = 6; c.strokeStyle = '#c94f6e'; c.stroke();
    ell(c, 0, -48, 15, 6); fillStroke(c, '#fffaf0', 2.5);
    circ(c, 0, -55, 6); fillStroke(c, '#c21847', 2);
    drawFruit(c, 'berry', 0, -24, 12);
    c.restore();
  }
  function steam(c, x, y, t, phase) {
    c.save(); c.translate(x, y);
    c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = 4; c.lineCap = 'round';
    var w = Math.sin(t * 2 + phase) * 4;
    c.beginPath(); c.moveTo(0, 0);
    c.bezierCurveTo(-7 + w, -12, 7 - w, -22, w, -36);
    c.stroke(); c.restore();
  }

  function drawFlour(c, s) {
    c.save(); c.translate(655, 420);
    ell(c, 0, -3, 40, 8); c.fillStyle = 'rgba(109,63,29,.25)'; c.fill();
    c.beginPath();
    c.moveTo(-30, 0); c.quadraticCurveTo(-38, -52, -20, -72);
    c.lineTo(20, -72); c.quadraticCurveTo(38, -52, 30, 0); c.closePath();
    fillStroke(c, grad(c, -35, -75, 35, 0, [[0, '#fff3d9'], [1, '#e8cf9f']]), 3);
    c.beginPath(); c.moveTo(-20, -72); c.quadraticCurveTo(0, -92, 20, -72);
    c.quadraticCurveTo(0, -62, -20, -72); fillStroke(c, '#f7e3ba', 2.5);
    rr(c, -16, -76, 32, 9, 4); fillStroke(c, '#c94f30', 2);
    text(c, 'FLOUR', 0, -44, '800 15px ' + SERIF, '#8a5527');
    // wheat stalk
    c.strokeStyle = '#d9a03c'; c.lineWidth = 3; c.lineCap = 'round';
    c.beginPath(); c.moveTo(0, -12); c.lineTo(0, -34); c.stroke();
    [-1, 1].forEach(function (sgn) {
      [-30, -22].forEach(function (yy) {
        c.beginPath(); c.moveTo(0, yy + 6);
        c.quadraticCurveTo(sgn * 11, yy, sgn * 12, yy - 8); c.stroke();
      });
    });
    if (!s.treatFound) { // sparkle hint that something hides here
      c.fillStyle = '#f2a90c';
      star4(c, 30, -80, 8);
    }
    c.restore();
  }
  function star4(c, x, y, r) {
    c.beginPath();
    c.moveTo(x, y - r); c.quadraticCurveTo(x, y, x + r, y);
    c.quadraticCurveTo(x, y, x, y + r); c.quadraticCurveTo(x, y, x - r, y);
    c.quadraticCurveTo(x, y, x, y - r); c.fill();
  }

  function drawOven(c, s, t) {
    // tile back panel
    rr(c, 788, 76, 222, 162, 10); fillStroke(c, '#fffaf0', 3.5);
    c.strokeStyle = 'rgba(232,182,76,.5)'; c.lineWidth = 2;
    for (var tx = 788 + 37; tx < 1010; tx += 37) {
      c.beginPath(); c.moveTo(tx, 80); c.lineTo(tx, 234); c.stroke();
    }
    for (var ty = 76 + 40; ty < 238; ty += 40) {
      c.beginPath(); c.moveTo(792, ty); c.lineTo(1006, ty); c.stroke();
    }
    // dial
    var cx = 899, cy = 152, R = 60;
    circ(c, cx, cy, R + 7); fillStroke(c, '#e8b64c', 3);
    circ(c, cx, cy, R); fillStroke(c, grad(c, cx - R, cy - R, cx + R, cy + R, [[0, '#ffffff'], [1, '#ffe9c9']]), 3);
    // green arc at the recipe temperature
    var target = S.tempOf(s);
    function ang(v) { return (135 + v / 260 * 270) * Math.PI / 180; }
    c.beginPath(); c.arc(cx, cy, R - 9, ang(target - 12), ang(target + 12));
    c.lineWidth = 9; c.strokeStyle = '#5d9c46'; c.stroke();
    for (var v = 0; v <= 260; v += 20) {
      var a = ang(v), big = v % 60 === 0;
      c.beginPath();
      c.moveTo(cx + Math.cos(a) * (R - (big ? 16 : 11)), cy + Math.sin(a) * (R - (big ? 16 : 11)));
      c.lineTo(cx + Math.cos(a) * (R - 4), cy + Math.sin(a) * (R - 4));
      c.lineWidth = big ? 3.5 : 2; c.strokeStyle = v === target ? '#3e7d2c' : OUT; c.stroke();
      if (big || v === target) {
        text(c, String(v), cx + Math.cos(a) * (R - 30), cy + Math.sin(a) * (R - 30),
          (v === target ? '800 17px ' : '700 14px ') + SANS, v === target ? '#3e7d2c' : '#7a5527');
      }
    }
    text(c, '°C', cx, cy + 34, '800 15px ' + SANS, '#b96f1e');
    // needle
    var na = ang(s.dial);
    c.beginPath(); c.moveTo(cx - Math.cos(na) * 12, cy - Math.sin(na) * 12);
    c.lineTo(cx + Math.cos(na) * (R - 18), cy + Math.sin(na) * (R - 18));
    c.lineWidth = 6; c.lineCap = 'round'; c.strokeStyle = '#c21847'; c.stroke();
    circ(c, cx, cy, 10); fillStroke(c, '#7a4413', 2.5);
    // − / + hints
    circ(c, cx - R - 2, cy + 44, 13); fillStroke(c, '#fffaf0', 2.5);
    text(c, '−', cx - R - 2, cy + 45, '800 18px ' + SANS, PLUM);
    circ(c, cx + R + 2, cy + 44, 13); fillStroke(c, '#fffaf0', 2.5);
    text(c, '+', cx + R + 2, cy + 45, '800 18px ' + SANS, PLUM);
    text(c, 'OVEN', cx, 94, '800 15px ' + SERIF, '#b96f1e');

    // stovetop + body
    rr(c, 782, 236, 234, 18, 6); fillStroke(c, '#4a3a30', 3);
    [838, 960].forEach(function (bx) {
      ell(c, bx, 245, 30, 6); c.fillStyle = '#2e241d'; c.fill();
      ell(c, bx, 245, 17, 3.5); c.fillStyle = s.dial > 0 ? '#e86a2e' : '#57453a'; c.fill();
    });
    rr(c, 788, 254, 222, 166, 10);
    fillStroke(c, grad(c, 0, 254, 0, 420, [[0, '#fffaf0'], [1, '#ffe3ba']]), 3.5);
    rr(c, 806, 264, 186, 12, 6); fillStroke(c, '#c3d2e0', 2.5);   // handle
    [820, 978].forEach(function (kx) {
      circ(c, kx, 292, 9); fillStroke(c, '#e8b64c', 2.5);
    });
    // oven window
    rr(c, 826, 290, 146, 96, 12);
    var heat = Math.min(1, s.dial / S.tempOf(s));
    fillStroke(c, grad(c, 0, 290, 0, 386,
      [[0, heat > 0 ? '#7a3410' : '#3a3f4a'], [1, heat > 0 ? '#c25e14' : '#23262e']]), 3.5);
    if (heat > 0) {
      var flick = 0.75 + Math.sin(t * 7) * 0.08;
      var g = c.createRadialGradient(899, 350, 8, 899, 350, 85);
      g.addColorStop(0, 'rgba(255,190,80,' + (0.85 * heat * flick) + ')');
      g.addColorStop(1, 'rgba(255,120,30,0)');
      c.fillStyle = g; rr(c, 826, 290, 146, 96, 12); c.fill();
    }
    if (s.dial >= S.tempOf(s) - 40 || s.locks[1]) drawLoaf(c, 899, 348, 42, false);
    c.fillStyle = 'rgba(255,255,255,.20)';
    c.beginPath(); c.moveTo(842, 386); c.lineTo(886, 290); c.lineTo(914, 290); c.lineTo(870, 386);
    c.closePath(); c.fill();
    if (s.ovenOpen) { // door swung down, warm spill
      c.beginPath(); c.moveTo(826, 386); c.lineTo(972, 386); c.lineTo(1002, 420); c.lineTo(796, 420);
      c.closePath(); fillStroke(c, '#ffe3ba', 3);
      rr(c, 850, 392, 98, 18, 8); c.fillStyle = 'rgba(255,170,60,.55)'; c.fill();
    }
    text(c, s.locks[1] ? 'LOCK 2 ✓' : 'LOCK 2', 899, 406, '800 14px ' + SANS,
      s.locks[1] ? '#3e7d2c' : '#b96f1e');
  }

  function drawDoor(c, s, t) {
    rr(c, 1018, 68, 176, 352, 10); fillStroke(c, '#fffaf0', 4);
    if (s.won) {
      // garden through the open door
      c.save(); rr(c, 1034, 84, 144, 336, 6); c.clip();
      c.fillStyle = grad(c, 0, 84, 0, 420, [[0, '#8fd8f7'], [0.55, '#dff6ff'], [1, '#b5e48c']]);
      c.fillRect(1034, 84, 144, 336);
      circ(c, 1146, 128, 24); fillStroke(c, '#ffe066', 3);
      ell(c, 1078, 140, 30, 13); c.fillStyle = 'rgba(255,255,255,.95)'; c.fill();
      c.beginPath(); c.moveTo(1034, 420); c.quadraticCurveTo(1070, 300, 1050, 250);
      c.lineTo(1178, 250); c.quadraticCurveTo(1140, 320, 1178, 420); c.closePath();
      c.fillStyle = '#8fce62'; c.fill();
      c.beginPath(); c.moveTo(1092, 420); c.lineTo(1100, 300); c.lineTo(1122, 300); c.lineTo(1142, 420);
      c.closePath(); c.fillStyle = '#f2d8a0'; c.fill();
      var fc = ['#c21847', '#f28c28', '#7b2d8b', '#fff', '#e85d7a'];
      for (var i = 0; i < 14; i++) {
        var fx = 1046 + (i * 37) % 124, fy = 300 + (i * 53) % 108;
        circ(c, fx, fy, 5); c.fillStyle = fc[i % 5]; c.fill();
        circ(c, fx, fy, 2); c.fillStyle = '#ffe066'; c.fill();
      }
      c.restore();
      // door panel swung inward (left, angled)
      c.beginPath(); c.moveTo(1034, 84); c.lineTo(986, 112); c.lineTo(986, 420); c.lineTo(1034, 420);
      c.closePath();
      fillStroke(c, grad(c, 986, 0, 1034, 0, [[0, '#256b41'], [1, '#2e7d4f']]), 3.5);
      circ(c, 1010, 150, 17); fillStroke(c, '#bfe8ff', 3);
      circ(c, 1000, 268, 8); fillStroke(c, '#e8b64c', 2.5);
    } else {
      rr(c, 1034, 84, 144, 336, 6);
      fillStroke(c, grad(c, 1034, 84, 1178, 420, [[0, '#37965e'], [1, '#22663d']]), 3.5);
      woodGrain(c, 1034, 84, 144, 336, true);
      // round window
      circ(c, 1106, 148, 37); fillStroke(c, '#fffaf0', 5);
      circ(c, 1106, 148, 31);
      fillStroke(c, grad(c, 0, 117, 0, 179, [[0, '#8fd8f7'], [1, '#dff6ff']]), 2);
      circ(c, 1092, 136, 11); c.fillStyle = '#ffe066'; c.fill();
      c.beginPath(); c.moveTo(1078, 172); c.quadraticCurveTo(1106, 148, 1134, 166);
      c.lineTo(1134, 179); c.lineTo(1078, 179); c.closePath();
      c.fillStyle = '#8fce62'; c.fill();
      c.strokeStyle = '#fffaf0'; c.lineWidth = 5;
      c.beginPath(); c.moveTo(1106, 117); c.lineTo(1106, 179); c.stroke();
      // panels
      [[1050, 206, 112, 86], [1050, 308, 112, 96]].forEach(function (p) {
        rr(c, p[0], p[1], p[2], p[3], 8);
        c.lineWidth = 3; c.strokeStyle = 'rgba(20,70,40,.8)'; c.stroke();
        rr(c, p[0] + 8, p[1] + 8, p[2] - 16, p[3] - 16, 6);
        c.lineWidth = 2; c.strokeStyle = 'rgba(255,255,255,.28)'; c.stroke();
      });
      circ(c, 1058, 262, 10); fillStroke(c, '#e8b64c', 2.5);       // knob
      rr(c, 1048, 272, 20, 30, 5); fillStroke(c, '#c9930a', 2);      // plate
      drawPadlock(c, 1132, 268, 20, s.codeAccepted);
      text(c, 'LOCK 4', 1106, 398, '800 14px ' + SANS, '#d9f2c9');
    }
    // keypad wall box
    rr(c, 1192, 176, 76, 132, 10);
    fillStroke(c, grad(c, 0, 176, 0, 308, [[0, '#4a1e52'], [1, '#33133a']]), 3);
    text(c, 'KEYPAD', 1230, 192, '800 12px ' + SANS, '#ffd9ec');
    rr(c, 1202, 202, 56, 26, 5); fillStroke(c, '#123524', 2);
    text(c, s.codeAccepted ? 'OPEN' : '••••', 1230, 216, '800 15px ' + SANS,
      s.codeAccepted ? '#7be382' : '#b5e48c');
    for (var r2 = 0; r2 < 4; r2++) for (var col = 0; col < 3; col++) {
      circ(c, 1214 + col * 16, 242 + r2 * 16, 6);
      c.fillStyle = '#fff6e3'; c.fill();
      c.lineWidth = 1.8; c.strokeStyle = OUT; c.stroke();
    }
  }

  function drawRugSpoon(c, s, t) {
    var rings = ['#7b2d8b', '#fff3d9', '#f28c28', '#fff3d9', '#c21847'];
    rings.forEach(function (col, i) {
      ell(c, 464, 403, 190 - i * 26, 20 - i * 3.4);
      c.fillStyle = col; c.fill();
      c.lineWidth = 2; c.strokeStyle = 'rgba(109,63,29,.55)'; c.stroke();
    });
    c.strokeStyle = 'rgba(255,243,217,.9)'; c.lineWidth = 2.5; c.lineCap = 'round';
    for (var fr = -2; fr <= 2; fr++) {
      c.beginPath(); c.moveTo(282, 403 + fr * 6); c.lineTo(264, 405 + fr * 7); c.stroke();
      c.beginPath(); c.moveTo(646, 403 + fr * 6); c.lineTo(664, 405 + fr * 7); c.stroke();
    }
    if (!s.spoonFound) {
      c.save(); c.translate(612, 398); c.rotate(0.5);
      ell(c, 0, -14, 9, 13); fillStroke(c, '#dfe7ef', 2);
      ell(c, 0, -14, 5, 8); c.fillStyle = '#7b2d8b'; c.fill();
      rr(c, -2.5, -3, 5, 24, 2.5); fillStroke(c, '#c3d2e0', 2);
      c.restore();
      c.fillStyle = '#fff';
      star4(c, 600, 378 + Math.sin(t * 3) * 2, 9);
      star4(c, 626, 388 + Math.cos(t * 3.4) * 2, 6);
    }
  }

  function drawPawPrint(c, x, y, scale, fill, alpha) {
    c.save(); c.translate(x, y); c.scale(scale, scale); c.globalAlpha = alpha;
    ell(c, 0, 4, 8.5, 6.5); c.fillStyle = fill; c.fill();
    c.lineWidth = 1.6; c.strokeStyle = OUT; c.stroke();
    [[-9, -4], [0, -8], [9, -4]].forEach(function (o) {
      ell(c, o[0], o[1], 3.6, 4.6); c.fillStyle = fill; c.fill(); c.stroke();
    });
    c.restore();
  }
  function drawPaws(c, s, t) {
    S.PAWS.forEach(function (p, i) {
      if (p.view !== s.view) return;
      var got = s.paws && s.paws.indexOf(p.id) >= 0;
      if (got) drawPawPrint(c, p.x, p.y, 1.05, '#7b2d8b', 0.95);
      else {
        drawPawPrint(c, p.x, p.y, 1.05, '#f2c531', 0.75 + Math.sin(t * 2.6 + i * 1.3) * 0.2);
        c.fillStyle = '#fff';
        star4(c, p.x + 13, p.y - 12 + Math.sin(t * 3 + i) * 2, 5.5);
      }
    });
  }

  // ---------- larder door (in the pantry) + the larder room ----------
  function hexPath(c, x, y, r) {
    c.beginPath();
    for (var i = 0; i < 6; i++) {
      var a = Math.PI / 3 * i - Math.PI / 2;
      var px = x + Math.cos(a) * r, py = y + Math.sin(a) * r;
      if (i === 0) c.moveTo(px, py); else c.lineTo(px, py);
    }
    c.closePath();
  }

  // The gold notch on a hex rim: angle step 0 = top vertex, each click
  // turns it one vertex clockwise. Match it to the chalkboard picture.
  function drawNotch(c, x, y, r, step) {
    var a = Math.PI / 3 * step - Math.PI / 2;
    var nx = x + Math.cos(a) * r, ny = y + Math.sin(a) * r;
    circ(c, nx, ny, Math.max(6, r * 0.2));
    fillStroke(c, grad(c, nx - 8, ny - 8, nx + 8, ny + 8,
      [[0, '#ffe066'], [1, '#e08a0c']]), 2.5);
    circ(c, nx, ny, Math.max(2.5, r * 0.08));
    c.fillStyle = '#7a4413'; c.fill();
  }

  // Curved "click to rotate" arrow around a hex.
  function drawRotateArrow(c, x, y, r, color) {
    c.save();
    c.strokeStyle = color; c.lineWidth = 4; c.lineCap = 'round';
    c.beginPath(); c.arc(x, y, r, -Math.PI * 0.85, -Math.PI * 0.25); c.stroke();
    var a = -Math.PI * 0.25;
    var ax = x + Math.cos(a) * r, ay = y + Math.sin(a) * r;
    c.beginPath();
    c.moveTo(ax + 9, ay - 2); c.lineTo(ax - 4, ay - 9); c.lineTo(ax - 2, ay + 7);
    c.closePath(); c.fillStyle = color; c.fill();
    c.restore();
  }

  function drawHexIcon(c, id, x, y, r) {
    c.save(); c.translate(x, y);
    if (id === 'bee') {
      ell(c, -r * 0.42, -r * 0.55, r * 0.42, r * 0.24);
      c.fillStyle = 'rgba(255,255,255,.85)'; c.fill();
      c.lineWidth = 2; c.strokeStyle = OUT; c.stroke();
      ell(c, r * 0.42, -r * 0.55, r * 0.42, r * 0.24); c.fill(); c.stroke();
      ell(c, 0, 0, r * 0.78, r * 0.62);
      fillStroke(c, grad(c, -r, -r, r, r, [[0, '#ffe066'], [1, '#f2a90c']]), 2.5);
      c.save(); ell(c, 0, 0, r * 0.78, r * 0.62); c.clip();
      c.fillStyle = '#4a2a10';
      [-0.38, 0.02, 0.42].forEach(function (o) { c.fillRect(o * r - r * 0.11, -r, r * 0.22, r * 2); });
      c.restore();
      circ(c, -r * 0.52, -r * 0.18, r * 0.1); c.fillStyle = '#1c1408'; c.fill();
    } else if (id === 'flower') {
      for (var i = 0; i < 6; i++) {
        var a = i * Math.PI / 3;
        ell(c, Math.cos(a) * r * 0.52, Math.sin(a) * r * 0.52, r * 0.4, r * 0.4);
        fillStroke(c, '#ff8fab', 2);
      }
      circ(c, 0, 0, r * 0.36); fillStroke(c, '#ffe066', 2.5);
      circ(c, -r * 0.12, -r * 0.06, r * 0.07); c.fillStyle = OUT; c.fill();
      circ(c, r * 0.12, -r * 0.06, r * 0.07); c.fill();
    } else if (id === 'clover') {
      [[0, -0.45], [-0.45, 0.12], [0.45, 0.12]].forEach(function (p) {
        circ(c, p[0] * r, p[1] * r, r * 0.42); fillStroke(c, '#5d9c46', 2.5);
        circ(c, p[0] * r - r * 0.13, p[1] * r - r * 0.13, r * 0.12);
        c.fillStyle = 'rgba(255,255,255,.55)'; c.fill();
      });
      c.beginPath(); c.moveTo(0, r * 0.3); c.quadraticCurveTo(r * 0.15, r * 0.75, r * 0.4, r * 0.95);
      c.lineWidth = r * 0.14; c.lineCap = 'round'; c.strokeStyle = '#3e7d2c'; c.stroke();
    } else if (id === 'sun') {
      c.strokeStyle = '#f2a90c'; c.lineWidth = r * 0.16; c.lineCap = 'round';
      for (var k = 0; k < 8; k++) {
        var aa = k * Math.PI / 4;
        c.beginPath();
        c.moveTo(Math.cos(aa) * r * 0.68, Math.sin(aa) * r * 0.68);
        c.lineTo(Math.cos(aa) * r * 0.98, Math.sin(aa) * r * 0.98); c.stroke();
      }
      circ(c, 0, 0, r * 0.62);
      fillStroke(c, grad(c, -r, -r, r, r, [[0, '#ffe066'], [1, '#f7b733']]), 2.5);
      circ(c, -r * 0.2, -r * 0.1, r * 0.09); c.fillStyle = '#7a4413'; c.fill();
      circ(c, r * 0.2, -r * 0.1, r * 0.09); c.fill();
      c.beginPath(); c.arc(0, r * 0.08, r * 0.28, 0.15 * Math.PI, 0.85 * Math.PI);
      c.strokeStyle = '#7a4413'; c.lineWidth = 2.5; c.stroke();
    } else if (id === 'berry') {
      drawFruit(c, 'berry', 0, 0, r * 0.95);
    } else if (id === 'moon') {
      c.beginPath(); c.arc(0, 0, r * 0.8, Math.PI * 0.35, Math.PI * 1.65);
      c.quadraticCurveTo(r * 0.55, 0, Math.cos(Math.PI * 0.35) * r * 0.8, Math.sin(Math.PI * 0.35) * r * 0.8);
      c.closePath();
      fillStroke(c, grad(c, -r, -r, r, r, [[0, '#ffe9a8'], [1, '#f2c531']]), 2.5);
      c.fillStyle = '#f2a90c'; star4(c, r * 0.55, -r * 0.55, r * 0.3);
      star4(c, r * 0.8, r * 0.25, r * 0.2);
    }
    c.restore();
  }

  function drawLarderDoor(c, s, t) {
    // arched plum door between the utensils and the oven tile
    c.save();
    c.beginPath();
    c.moveTo(706, 344); c.lineTo(706, 118);
    c.quadraticCurveTo(706, 72, 745, 72);
    c.quadraticCurveTo(784, 72, 784, 118);
    c.lineTo(784, 344); c.closePath();
    fillStroke(c, grad(c, 706, 72, 784, 344, [[0, '#8a4a8f'], [1, '#5b2160']]), 3.5);
    c.beginPath();
    c.moveTo(716, 344); c.lineTo(716, 122);
    c.quadraticCurveTo(716, 84, 745, 84);
    c.quadraticCurveTo(774, 84, 774, 122);
    c.lineTo(774, 344); c.closePath();
    c.lineWidth = 2.5; c.strokeStyle = 'rgba(255,233,201,.6)'; c.stroke();
    woodGrain(c, 706, 72, 78, 272, true);
    // honeycomb window
    hexPath(c, 745, 138, 28); fillStroke(c, '#ffcf4d', 3);
    hexPath(c, 745, 138, 19); c.lineWidth = 2; c.strokeStyle = 'rgba(122,68,19,.7)'; c.stroke();
    drawHexIcon(c, 'bee', 745, 138, 16);
    // BIG hanging sign, wider than the door, cream on plum with a gold
    // rim — readable even in a 320px thumbnail
    c.strokeStyle = '#e8b64c'; c.lineWidth = 3;
    c.beginPath(); c.moveTo(716, 168); c.lineTo(708, 182);
    c.moveTo(774, 168); c.lineTo(782, 182); c.stroke();
    rr(c, 690, 182, 110, 40, 10);
    fillStroke(c, grad(c, 0, 182, 0, 222, [[0, '#fffdf6'], [1, '#ffe9c9']]), 3.5);
    rr(c, 695, 187, 100, 30, 7); c.lineWidth = 2; c.strokeStyle = '#e8b64c'; c.stroke();
    text(c, 'LARDER →', 745, 203, '800 21px ' + SANS, PLUM);
    pill(c, 696, 228, 84, 30, s.locks[2] ? '#5d9c46' : '#f2a90c');
    text(c, s.locks[2] ? 'LOCK 3 ✓' : 'LOCK 3 →', 738, 244, '800 14px ' + SANS, '#fff');
    circ(c, 772, 292, 8); fillStroke(c, '#e8b64c', 2.5);   // knob
    // warm light spilling under the door
    c.beginPath(); c.moveTo(708, 344); c.lineTo(782, 344); c.lineTo(796, 366); c.lineTo(694, 366);
    c.closePath(); c.fillStyle = 'rgba(255,207,77,' + (0.35 + Math.sin(t * 2.4) * 0.08) + ')'; c.fill();
    c.restore();
  }

  function drawLarder(c, s, t, ui) {
    // bright stone-and-cream larder (never a dark cellar)
    c.fillStyle = grad(c, 0, 60, 0, 368, [[0, '#fff8e6'], [1, '#ffe3ba']]);
    c.fillRect(0, 60, 1280, 308);
    c.strokeStyle = 'rgba(200,150,90,.35)'; c.lineWidth = 2;
    for (var wy = 108; wy < 368; wy += 52) {
      c.beginPath(); c.moveTo(0, wy); c.lineTo(1280, wy); c.stroke();
    }
    for (var wx = 60; wx < 1280; wx += 120) {
      c.beginPath(); c.moveTo(wx, 60); c.lineTo(wx, 368); c.stroke();
    }
    c.fillStyle = 'rgba(180,130,80,.20)';
    for (var spx = 24; spx < 1280; spx += 58)
      for (var spy = 84; spy < 360; spy += 52)
        { circ(c, spx + ((spy * 7) % 23), spy + ((spx * 3) % 17), 2.4); c.fill(); }
    c.fillStyle = grad(c, 0, 368, 0, 420, [[0, '#e8c9a0'], [1, '#cfa06e']]);
    c.fillRect(0, 368, 1280, 52);
    c.strokeStyle = 'rgba(109,63,29,.45)';
    for (var fx = 0; fx < 1280; fx += 106) {
      c.beginPath(); c.moveTo(fx, 368); c.lineTo(fx - 18, 420); c.stroke();
    }
    c.beginPath(); c.moveTo(0, 394); c.lineTo(1280, 394); c.stroke();
    // hanging herbs + garlic along the top
    for (var hi = 0; hi < 7; hi++) {
      var hx2 = 190 + hi * 150;
      c.strokeStyle = 'rgba(109,63,29,.7)'; c.lineWidth = 2.5;
      c.beginPath(); c.moveTo(hx2, 60); c.lineTo(hx2, 82); c.stroke();
      if (hi % 2 === 0) { leaf(c, hx2 - 4, 86, 20, 2.3); leaf(c, hx2 + 4, 90, 22, 1.1); }
      else {
        ell(c, hx2, 96, 11, 15); fillStroke(c, '#fff6e8', 2);
        c.strokeStyle = 'rgba(180,140,90,.8)'; c.lineWidth = 1.8;
        c.beginPath(); c.moveTo(hx2, 82); c.lineTo(hx2, 110); c.stroke();
      }
    }
    // back door (arch, pantry glow)
    c.beginPath();
    c.moveTo(24, 420); c.lineTo(24, 210);
    c.quadraticCurveTo(24, 152, 81, 152);
    c.quadraticCurveTo(138, 152, 138, 210);
    c.lineTo(138, 420); c.closePath();
    fillStroke(c, grad(c, 24, 152, 138, 420, [[0, '#ffe9a8'], [1, '#f7c873']]), 3.5);
    rr(c, 34, 236, 94, 34, 9); fillStroke(c, '#fffaf0', 2.5);
    text(c, '← PANTRY', 81, 254, '800 16px ' + SANS, PLUM);
    drawFruit(c, 'plum', 81, 198, 20);
    text(c, 'sunny side', 81, 306, 'italic 700 14px ' + SERIF, '#7a4413');
    text(c, 'that way', 81, 326, 'italic 700 14px ' + SERIF, '#7a4413');

    // chalkboard: the rotation target pictures (gold notch angle per hex)
    rr(c, 162, 92, 276, 208, 12); fillStroke(c, '#8a5527', 4);
    woodGrain(c, 162, 92, 276, 208, false);
    rr(c, 174, 104, 252, 184, 8); fillStroke(c, '#2e5d4f', 2.5);
    // chalk smudges
    c.fillStyle = 'rgba(255,255,255,.07)';
    [[240, 140, 52, 16], [360, 250, 64, 18], [280, 272, 44, 12]].forEach(function (sm) {
      ell(c, sm[0], sm[1], sm[2], sm[3]); c.fill();
    });
    drawMadame(c, 210, 146, 27);
    text(c, 'ROTATE THE', 344, 126, '800 21px ' + SERIF, '#ffe9c9');
    text(c, 'HONEY HEXES ⟳', 344, 150, '800 21px ' + SERIF, '#ffd94d');
    S.honeyOf(s).forEach(function (id, i) {
      var cx2 = 222 + i * 80;
      var locked = S.hexIsLocked(s, id);
      hexPath(c, cx2, 208, 34);
      fillStroke(c, locked ? '#b5e48c' : '#fffaf0', 2.5);
      // icon turned to its TARGET angle, exactly as it must end up
      c.save(); c.translate(cx2, 206);
      c.rotate(S.hexTargetOf(s, id) * Math.PI / 3);
      drawHexIcon(c, id, 0, 0, 21);
      c.restore();
      drawNotch(c, cx2, 208, 34, S.hexTargetOf(s, id));
      text(c, id.toUpperCase(), cx2, 258, '800 12.5px ' + SANS, '#ffe9c9');
      if (locked) {
        circ(c, cx2 + 28, 180, 12); fillStroke(c, '#5d9c46', 2);
        text(c, '✓', cx2 + 28, 181, '800 13px ' + SANS, '#fff');
      }
    });
    text(c, 'click a hex to turn it — match the gold notch!',
      300, 282, 'italic 700 14px ' + SERIF, '#ffd9ec');
    // crates + sacks under the chalkboard
    [[176, 336, 118, 84, '#c98a4b'], [306, 352, 124, 68, '#b97a3e']].forEach(function (b) {
      rr(c, b[0], b[1], b[2], b[3], 7); fillStroke(c, b[4], 3);
      c.strokeStyle = 'rgba(109,63,29,.65)'; c.lineWidth = 2.5;
      c.beginPath(); c.moveTo(b[0], b[1]); c.lineTo(b[0] + b[2], b[1] + b[3]);
      c.moveTo(b[0] + b[2], b[1]); c.lineTo(b[0], b[1] + b[3]); c.stroke();
    });
    text(c, 'PLUMS', 235, 380, '800 15px ' + SERIF, '#fff3d9');
    [206, 235, 264].forEach(function (px) { drawFruit(c, 'plum', px, 328, 15); });
    text(c, 'OATS', 368, 388, '800 15px ' + SERIF, '#fff3d9');

    // honeycomb cabinet (LOCK 3) — the centrepiece
    rr(c, 452, 96, 416, 288, 16);
    fillStroke(c, grad(c, 0, 96, 0, 384, [[0, '#a86a34'], [1, '#7d4c20']]), 4);
    woodGrain(c, 452, 96, 416, 288, true);
    rr(c, 466, 110, 388, 260, 12); fillStroke(c, '#fff3d9', 2.5);
    pill(c, 552, 100, 216, 32, s.locks[2] ? '#5d9c46' : PLUM);
    text(c, s.locks[2] ? '✓ LOCK 3 · HONEYCOMB' : '🔒 LOCK 3 · HONEYCOMB',
      660, 117, '800 16px ' + SANS, '#fff');
    S.HEXES.forEach(function (hx) {
      var isChalk = S.honeyOf(s).indexOf(hx.id) >= 0;
      var locked = S.hexIsLocked(s, hx.id);
      var cyHex = hx.y + 8;
      // soft shadow + hex tile (honeycomb cells behind for texture)
      hexPath(c, hx.x + 3, cyHex + 5, 52);
      c.fillStyle = 'rgba(109,63,29,.20)'; c.fill();
      hexPath(c, hx.x, cyHex, 52);
      fillStroke(c, grad(c, hx.x - 50, hx.y - 44, hx.x + 50, hx.y + 60,
        [[0, '#ffffff'], [1, locked ? '#b5e48c' : hx.fill]]), 3);
      hexPath(c, hx.x, cyHex, 43);
      c.lineWidth = 2;
      c.strokeStyle = locked ? 'rgba(62,125,44,.8)' : 'rgba(180,120,30,.55)';
      c.stroke();
      // the picture itself turns with each click (spin eases in)
      var rot = S.hexRotOf(s, hx.id);
      var spin = 0;
      if (ui && ui.hexSpin && ui.hexSpin.id === hx.id) {
        var age = Math.min(1, Math.max(0, (t - ui.hexSpin.t0) / 0.28));
        spin = -(1 - age) * (1 - age) * Math.PI / 3;
      }
      c.save(); c.translate(hx.x, hx.y - 4);
      c.rotate(rot * Math.PI / 3 + spin);
      drawHexIcon(c, hx.id, 0, 0, 26);
      c.restore();
      if (isChalk && !s.locks[2]) {
        drawNotch(c, hx.x, cyHex, 52, rot);
        if (!locked) drawRotateArrow(c, hx.x, cyHex, 60, 'rgba(194,24,71,.85)');
      }
      text(c, hx.label, hx.x, hx.y + 40, '800 13px ' + SANS, PLUM);
      if (locked) {
        circ(c, hx.x + 40, hx.y - 34, 14); fillStroke(c, '#5d9c46', 2.5);
        text(c, '✓', hx.x + 40, hx.y - 33, '800 15px ' + SANS, '#fff');
      }
    });
    if (s.locks[2]) { // cabinet open: honey jar gone to the tray
      circ(c, 660, 252, 34); fillStroke(c, '#5d9c46', 3);
      c.beginPath(); c.moveTo(644, 252); c.lineTo(656, 266); c.lineTo(680, 236);
      c.lineWidth = 7; c.lineCap = 'round'; c.strokeStyle = '#fff'; c.stroke();
    }
    text(c, s.locks[2] ? 'Madame’s honeycomb cabinet — open!' : '⟳ click a hex to turn it · match the gold notch', 660, 400, '800 15px ' + SANS, '#7a4413');

    // right shelves: cheese, honey, jam
    [150, 222].forEach(function (sy) {
      rr(c, 884, sy + 44, 376, 14, 5);
      fillStroke(c, grad(c, 0, sy + 44, 0, sy + 58, [[0, '#c98a4b'], [1, '#96602a']]), 3);
    });
    // cheese wheels
    [[936, 150, 40], [1030, 158, 32]].forEach(function (w) {
      circ(c, w[0], w[1], w[2]);
      fillStroke(c, grad(c, w[0] - w[2], w[1] - w[2], w[0] + w[2], w[1] + w[2],
        [[0, '#ffe066'], [1, '#f2b733']]), 3);
      c.beginPath(); c.moveTo(w[0], w[1]);
      c.lineTo(w[0] + w[2], w[1] - w[2] * 0.35); c.lineTo(w[0] + w[2] * 0.72, w[1] + w[2] * 0.62);
      c.closePath(); c.fillStyle = '#fff3d9'; c.fill();
      c.lineWidth = 2.5; c.strokeStyle = OUT; c.stroke();
      [[-0.4, -0.3], [0.05, 0.42], [-0.55, 0.3]].forEach(function (o) {
        circ(c, w[0] + o[0] * w[2], w[1] + o[1] * w[2], w[2] * 0.14);
        c.fillStyle = 'rgba(200,140,20,.55)'; c.fill();
      });
    });
    pill(c, 884, 104, 92, 24, '#fffaf0');
    text(c, 'CHEESE', 930, 117, '800 13px ' + SANS, PLUM);
    // honey + jam jars on shelves
    [[1104, 152], [1156, 152]].forEach(function (p) {
      drawItem(c, 'honey', p[0], p[1], 25);
    });
    pill(c, 1088, 104, 84, 24, '#fffaf0');
    text(c, 'HONEY', 1130, 117, '800 13px ' + SANS, PLUM);
    S.JARS.forEach(function (jar, i) {
      var jx = 916 + i * 60;
      rr(c, jx - 20, 226, 40, 40, 8); fillStroke(c, jar.jam, 2.5);
      rr(c, jx - 21, 218, 42, 11, 4); fillStroke(c, jar.lid, 2);
      drawFruit(c, jar.id, jx, 246, 13);
    });
    pill(c, 884, 176, 70, 24, '#fffaf0');
    text(c, 'JAM', 919, 189, '800 13px ' + SANS, PLUM);
    // barrels
    [[1136, 420], [1224, 420]].forEach(function (b) {
      c.save(); c.translate(b[0], b[1]);
      c.beginPath();
      c.moveTo(-42, 0); c.quadraticCurveTo(-52, -58, -38, -112);
      c.lineTo(38, -112); c.quadraticCurveTo(52, -58, 42, 0); c.closePath();
      fillStroke(c, grad(c, -50, -112, 50, 0, [[0, '#c98a4b'], [0.5, '#a86a34'], [1, '#8a5527']]), 3);
      [-96, -56, -16].forEach(function (by) {
        c.beginPath(); c.moveTo(-46, by); c.quadraticCurveTo(0, by + 7, 46, by);
        c.lineWidth = 6; c.strokeStyle = '#5b3a17'; c.stroke();
      });
      ell(c, 0, -112, 38, 9); fillStroke(c, '#d99a58', 2.5);
      c.restore();
    });
    text(c, 'PICKLES', 1136, 362, '800 13px ' + SERIF, '#ffe9c9');
    text(c, 'VINEGAR', 1224, 362, '800 13px ' + SERIF, '#ffe9c9');
    // brass lantern (toggle)
    c.strokeStyle = 'rgba(109,63,29,.8)'; c.lineWidth = 3;
    c.beginPath(); c.moveTo(1210, 60); c.lineTo(1210, 84); c.stroke();
    if (s.lanternLit) {
      var lg = c.createRadialGradient(1210, 128, 8, 1210, 128, 110);
      lg.addColorStop(0, 'rgba(255,214,90,.75)'); lg.addColorStop(1, 'rgba(255,214,90,0)');
      c.fillStyle = lg; circ(c, 1210, 128, 110); c.fill();
    }
    rr(c, 1188, 96, 44, 62, 10);
    fillStroke(c, s.lanternLit ? '#ffe9a8' : '#e8dcc0', 3);
    circ(c, 1210, 128, 13); fillStroke(c, s.lanternLit ? '#f2a90c' : '#c9b896', 2.5);
    rr(c, 1182, 84, 56, 14, 6); fillStroke(c, '#8a5527', 2.5);
    rr(c, 1182, 156, 56, 12, 6); fillStroke(c, '#8a5527', 2.5);
    // room sign
    pill(c, 560, 64, 200, 30, '#fffaf0');
    text(c, '✦ THE LARDER ✦', 660, 80, '800 16px ' + SERIF, PLUM);
  }

  // ---------- HUD ----------
  function drawBanner(c, s, ui) {
    c.fillStyle = grad(c, 0, 0, 0, 60, [[0, PLUM2], [1, PLUM]]);
    c.fillRect(0, 0, 1280, 60);
    c.fillStyle = '#e8b64c'; c.fillRect(0, 58, 1280, 3);
    drawFruit(c, 'plum', 32, 30, 20);
    text(c, 'MADAME PLUM’S', 58, 20, '800 23px ' + SERIF, '#ffe9c9', 'left');
    text(c, 'JAM PANTRY', 58, 44, '800 23px ' + SERIF, '#ffd9ec', 'left');
    // quest pill (short quest strings keep the type big at thumbnail size)
    var quest = S.questFor(s);
    var fs = 21;
    c.font = '800 ' + fs + 'px ' + SANS;
    while (c.measureText(quest).width > 416 && fs > 14) {
      fs--; c.font = '800 ' + fs + 'px ' + SANS;
    }
    pill(c, 262, 8, 446, 44, '#fffaf0');
    text(c, quest, 485, 31, '800 ' + fs + 'px ' + SANS, PLUM);
    // timer
    pill(c, 722, 12, 84, 36, '#33133a');
    text(c, '⏱ ' + S.fmtTime(s.seconds), 764, 31, '800 17px ' + SANS, '#ffe9c9');
    // 4 lock pills (lock 3 is the larder branch — reachable any time)
    for (var i = 0; i < 4; i++) {
      var x = 816 + i * 112;
      var done = s.locks[i];
      var current = !done && (i === 2 || s.locks.slice(0, i).every(Boolean));
      pill(c, x, 12, 104, 36, done ? '#5d9c46' : current ? '#f2a90c' : '#8a7a8f');
      text(c, (done ? '✓ ' : '🔒 ') + 'LOCK ' + (i + 1), x + 52, 31,
        '800 15px ' + SANS, '#fff');
    }
  }

  function slotRect(i) { return { x: 122 + i * 92, y: 426, w: 84, h: 48 }; }

  function drawTray(c, s, ui, t) {
    c.fillStyle = grad(c, 0, 420, 0, 480, [[0, '#4a1e52'], [1, '#33133a']]);
    c.fillRect(0, 420, 1280, 60);
    c.fillStyle = '#e8b64c'; c.fillRect(0, 420, 1280, 3);
    text(c, 'INVENTORY', 64, 440, '800 15px ' + SANS, '#ffe9c9');
    text(c, 'click 2 to combine', 64, 460, '600 11.5px ' + SANS, '#d9b8e0');
    for (var i = 0; i < 6; i++) {
      var r = slotRect(i), itemId = s.inventory[i];
      if (itemId) {
        var glow = (itemId === 'loaf' && !s.combined && s.locks[1] && !s.won) ||
                   (itemId === 'honey' && !s.combined && S.has(s, 'loaf') && !s.won);
        if (glow) {
          rr(c, r.x - 4, r.y - 4, r.w + 8, r.h + 8, 14);
          c.fillStyle = 'rgba(255,214,90,' + (0.55 + Math.sin(t * 4) * 0.25) + ')'; c.fill();
        }
        rr(c, r.x, r.y, r.w, r.h, 11); fillStroke(c, '#fffaf0', 2.5);
        if (ui.selectedItem === itemId) {
          rr(c, r.x - 3, r.y - 3, r.w + 6, r.h + 6, 13);
          c.lineWidth = 4; c.strokeStyle = '#f2a90c'; c.stroke();
          pill(c, r.x + 8, r.y - 13, 68, 18, '#f2a90c');
          text(c, 'COMBINE?', r.x + 42, r.y - 3, '800 10.5px ' + SANS, '#fff');
        }
        drawItem(c, itemId, r.x + 20, r.y + 24, 16);
        if (itemId === 'loaf' && s.combined) { // honey glaze drips
          c.fillStyle = 'rgba(242,169,12,.85)';
          ell(c, r.x + 20, r.y + 14, 15, 6); c.fill();
          ell(c, r.x + 12, r.y + 20, 4, 7); c.fill();
          ell(c, r.x + 27, r.y + 21, 4, 8); c.fill();
        }
        var label = (itemId === 'loaf' && s.combined) ? 'Honey loaf'
          : S.ITEMS.filter(function (it) { return it.id === itemId; })[0].label;
        var words = label.split(' ');
        text(c, words[0], r.x + 59, r.y + 16, '800 12.5px ' + SANS, PLUM);
        text(c, words.slice(1).join(' '), r.x + 59, r.y + 33, '800 12.5px ' + SANS, PLUM);
      } else {
        rr(c, r.x, r.y, r.w, r.h, 11);
        c.fillStyle = 'rgba(255,246,227,.10)'; c.fill();
        c.setLineDash([6, 5]); c.lineWidth = 2; c.strokeStyle = 'rgba(255,233,201,.55)'; c.stroke();
        c.setLineDash([]);
        text(c, 'empty', r.x + r.w / 2, r.y + 25, '600 13px ' + SANS, 'rgba(255,233,201,.6)');
      }
    }
    text(c, 'Tab focus · Enter use · 1–6 tray · H hint · R restart',
      682, 440, '700 13.5px ' + SANS, '#ffe9c9', 'left');
    var best = ui.best
      ? 'Best: ' + S.fmtTime(ui.best.seconds) + ' · ' + '★'.repeat(ui.best.stars) + '☆'.repeat(3 - ui.best.stars)
      : '2 rooms · 4 locks · 35 hotspots · new secrets every morning';
    text(c, best, 682, 462, '600 13px ' + SANS, '#d9b8e0', 'left');
    // paw-print collection (6/6 forgives a paid hint)
    var pawCount = s.paws ? s.paws.length : 0;
    text(c, 'PAWS ' + pawCount + '/6', 1196, 437, '800 13px ' + SANS, '#ffe9c9');
    S.PAWS.forEach(function (p, i) {
      var got = s.paws && s.paws.indexOf(p.id) >= 0;
      drawPawPrint(c, 1118 + i * 27, 460, 0.95, got ? '#f2c531' : 'rgba(255,246,227,.28)', 1);
    });
  }

  // ---------- overlays ----------
  function overlayPanel(c, x, y, w, h, title) {
    c.fillStyle = 'rgba(51,19,58,.45)'; c.fillRect(0, 0, 1280, 480);
    // gingham tablecloth border, scalloped edge, dotted cream centre
    rr(c, x - 10, y - 10, w + 20, h + 20, 26);
    c.save(); c.clip();
    c.fillStyle = '#fff'; c.fillRect(x - 10, y - 10, w + 20, h + 20);
    c.fillStyle = 'rgba(194,24,71,.5)';
    for (var gy = y - 10; gy < y + h + 10; gy += 22) c.fillRect(x - 10, gy, w + 20, 11);
    for (var gx = x - 10; gx < x + w + 10; gx += 22) c.fillRect(gx, y - 10, 11, h + 20);
    c.restore();
    rr(c, x - 10, y - 10, w + 20, h + 20, 26);
    c.lineWidth = 4; c.strokeStyle = OUT; c.stroke();
    for (var sx = x + 14; sx < x + w - 6; sx += 28) {
      circ(c, sx, y - 10, 7); fillStroke(c, '#fffaf0', 2);
      circ(c, sx, y + h + 10, 7); fillStroke(c, '#fffaf0', 2);
    }
    rr(c, x, y, w, h, 20); fillStroke(c, grad(c, 0, y, 0, y + h, [[0, '#fffdf6'], [1, '#ffe9c9']]), 3);
    c.save(); rr(c, x, y, w, h, 20); c.clip();
    c.fillStyle = 'rgba(232,182,76,.18)';
    for (var dx = x + 22; dx < x + w; dx += 44)
      for (var dy = y + 22; dy < y + h; dy += 44) { circ(c, dx, dy, 3.2); c.fill(); }
    c.restore();
    rr(c, x + 12, y + 12, w - 24, h - 24, 15);
    c.setLineDash([8, 6]); c.lineWidth = 2.5; c.strokeStyle = 'rgba(123,45,139,.55)'; c.stroke();
    c.setLineDash([]);
    // corner fruit ornaments
    drawFruit(c, 'plum', x + 30, y + 32, 17);
    drawFruit(c, 'berry', x + w - 30, y + 32, 17);
    drawFruit(c, 'lemon', x + 30, y + h - 30, 15);
    drawFruit(c, 'pear', x + w - 30, y + h - 30, 15);
    // ribbon title
    c.font = '800 26px ' + SERIF;
    var tw = c.measureText(title).width + 64;
    pill(c, x + w / 2 - tw / 2, y + 14, tw, 42, PLUM);
    text(c, title, x + w / 2, y + 36, '800 26px ' + SERIF, '#ffe9c9');
    text(c, 'Esc or click outside to close', x + w / 2, y + h - 20, '600 13px ' + SANS, '#a8763e');
  }

  function drawRecipeOverlay(c, s) {
    overlayPanel(c, 330, 62, 620, 356, 'Madame Plum’s Jam Bread');
    drawMadame(c, 432, 196, 62);
    text(c, '“Tap my jars in order,', 432, 292, 'italic 700 17px ' + SERIF, '#7a4413');
    text(c, 'then bake it golden!”', 432, 316, 'italic 700 17px ' + SERIF, '#7a4413');
    var seq = S.recipeOf(s);
    seq.forEach(function (f, i) {
      var fx = 580 + i * 118;
      circ(c, fx, 176, 46); fillStroke(c, '#fff', 3);
      drawFruit(c, f, fx, 172, 34);
      text(c, f.toUpperCase(), fx, 238, '800 16px ' + SANS, PLUM);
      circ(c, fx - 38, 140, 15); fillStroke(c, '#c21847', 2.5);
      text(c, String(i + 1), fx - 38, 141, '800 16px ' + SANS, '#fff');
      if (i < 2) text(c, '→', fx + 59, 176, '800 30px ' + SANS, OUT);
    });
    pill(c, 540, 282, 330, 52, '#ffe9a8');
    text(c, '🌡 bake at ' + S.tempOf(s) + '°', 705, 309, '800 27px ' + SANS, '#7a4413');
    text(c, '…then honey from the larder (LOCK 3) glazes the crust code open.',
      640, 362, 'italic 600 15.5px ' + SERIF, '#a8763e');
  }

  function keypadButtons() {
    var btns = [];
    var labels = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', '←'];
    labels.forEach(function (lab, i) {
      btns.push({ label: lab, x: 512 + (i % 3) * 92, y: 202 + Math.floor(i / 3) * 50, w: 80, h: 42 });
    });
    return btns;
  }

  function drawKeypadOverlay(c, s, ui) {
    overlayPanel(c, 452, 52, 376, 376, 'Green Door Keypad');
    rr(c, 512, 104, 256, 62, 12); fillStroke(c, '#123524', 3.5);
    for (var i = 0; i < 4; i++) {
      var ch = ui.keypadBuf[i] || '·';
      text(c, ch, 556 + i * 56, 136, '800 42px ' + SANS, ui.keypadBuf[i] ? '#7be382' : '#3e7d5a');
    }
    if (s.loafInspected) {
      pill(c, 532, 172, 216, 26, '#ffe9a8');
      drawLoaf(c, 556, 185, 15, false);
      text(c, 'crust code: ' + S.codeOf(s), 652, 186, '800 15px ' + SANS, '#7a4413');
    } else {
      text(c, 'four digits — where would Madame hide them?',
        640, 186, 'italic 600 14.5px ' + SERIF, '#a8763e');
    }
    keypadButtons().forEach(function (b) {
      var hot = ui.hoverBtn === b.label;
      rr(c, b.x, b.y, b.w, b.h, 12);
      fillStroke(c, hot ? '#ffd9ec' : '#fff', 2.5);
      text(c, b.label, b.x + b.w / 2, b.y + b.h / 2 + 1, '800 24px ' + SANS, PLUM);
    });
  }

  function drawLoafOverlay(c, s) {
    overlayPanel(c, 330, 62, 620, 356, 'The Honey-Glazed Loaf');
    drawMadame(c, 408, 150, 40);
    text(c, '“I carve my secrets', 408, 208, 'italic 700 15px ' + SERIF, '#7a4413');
    text(c, 'where everyone', 408, 230, 'italic 700 15px ' + SERIF, '#7a4413');
    text(c, 'can see them.”', 408, 252, 'italic 700 15px ' + SERIF, '#7a4413');
    S.recipeOf(s).forEach(function (f, i) {
      drawFruit(c, f, 872, 128 + i * 62, 24);
      text(c, f.toUpperCase(), 872, 162 + i * 62, '800 11px ' + SANS, PLUM);
    });
    drawLoaf(c, 640, 222, 112, true, S.codeOf(s));
    // honey glaze dripping over the crust
    c.fillStyle = 'rgba(242,169,12,.8)';
    ell(c, 640, 152, 82, 20); c.fill();
    [[578, 176, 26], [626, 184, 36], [672, 178, 30], [706, 168, 20]].forEach(function (d) {
      ell(c, d[0], d[1], 9, d[2] / 2); c.fill();
    });
    drawItem(c, 'honey', 548, 150, 30);
    drawHexIcon(c, 'bee', 742, 140, 24);
    S.codeOf(s).split('').forEach(function (d, i) {
      var x = 556 + i * 56;
      rr(c, x, 310, 44, 48, 10); fillStroke(c, '#123524', 3);
      text(c, d, x + 22, 335, '800 32px ' + SANS, '#7be382');
    });
    text(c, 'Carved in the crust, plain as day — Madame’s door code.',
      640, 382, 'italic 700 16px ' + SERIF, '#7a4413');
  }

  function drawWin(c, s, ui, t) {
    // confetti (deterministic seeds, animated fall)
    var cols = ['#c21847', '#f28c28', '#f2c531', '#5d9c46', '#7b2d8b', '#4aa3df'];
    for (var i = 0; i < 130; i++) {
      var seed = (i * 2654435761) % 1000 / 1000;
      var seed2 = (i * 40503) % 1000 / 1000;
      var x = seed * 1280 + Math.sin(t * 2 + i) * 14;
      var y = ((seed2 * 560 + t * (46 + seed * 60)) % 560) - 40;
      c.save(); c.translate(x, y); c.rotate(t * (1 + seed * 2) + i);
      c.fillStyle = cols[i % 6];
      if (i % 3 === 0) { circ(c, 0, 0, 5); c.fill(); }
      else c.fillRect(-6, -3.5, 12, 7);
      c.restore();
    }
    rr(c, 320, 94, 516, 272, 26);
    c.save(); c.clip();
    c.fillStyle = '#fff'; c.fillRect(320, 94, 516, 272);
    c.fillStyle = 'rgba(194,24,71,.45)';
    for (var gy = 94; gy < 366; gy += 22) c.fillRect(320, gy, 516, 11);
    for (var gx = 320; gx < 836; gx += 22) c.fillRect(gx, 94, 11, 272);
    c.restore();
    rr(c, 320, 94, 516, 272, 26);
    c.lineWidth = 4; c.strokeStyle = OUT; c.stroke();
    rr(c, 330, 104, 496, 252, 22);
    c.fillStyle = 'rgba(255,250,240,.97)'; c.fill();
    c.lineWidth = 3; c.strokeStyle = OUT; c.stroke();
    drawFruit(c, 'plum', 362, 136, 18);
    drawFruit(c, 'berry', 794, 136, 18);
    drawHexIcon(c, 'bee', 362, 326, 18);
    drawHexIcon(c, 'flower', 794, 326, 18);
    text(c, '🎉 YOU ESCAPED!', 578, 146, '800 40px ' + SERIF, PLUM);
    var stars = S.starsFor(s);
    for (var k = 0; k < 3; k++) {
      text(c, k < stars ? '★' : '☆', 514 + k * 64, 198, '56px ' + SANS,
        k < stars ? '#f2a90c' : '#d9c9a8');
    }
    text(c, 'Time ' + S.fmtTime(s.seconds) + '  ·  Hints ' + s.hintsUsed +
      '  ·  Mistakes ' + s.mistakes + '  ·  Paws ' + (s.paws ? s.paws.length : 0) + '/6',
      578, 244, '700 18px ' + SANS, '#7a4413');
    text(c, ui.best ? 'Best: ' + S.fmtTime(ui.best.seconds) + ' · ' +
      '★'.repeat(ui.best.stars) + '☆'.repeat(3 - ui.best.stars) : '',
      578, 270, '600 16px ' + SANS, '#a8763e');
    text(c, 'jars ✓  ' + S.tempOf(s) + '° loaf ✓  honeycomb ✓  crust ' + S.codeOf(s) + ' ✓',
      578, 292, '800 14.5px ' + SANS, '#3e7d2c');
    pill(c, 458, 306, 240, 42, '#5d9c46');
    text(c, '↻ New morning (R)', 578, 328, '800 18px ' + SANS, '#fff');
  }

  // ---------- main draw ----------
  function hotspotRect(s, h) {
    if (h.id === 'cat') {
      var p = s.view === 'larder' ? S.CAT_LARDER : S.CAT_SPOTS[s.catSpot];
      return { x: p.x - 60, y: p.y - 178, w: 120, h: 178 };
    }
    if (h.id === 'tray') return { x: 122, y: 426, w: 544, h: 48 };
    return h.rect;
  }

  function draw(c, s, ui, t) {
    if (s.view === 'larder') {
      drawLarder(c, s, t, ui);
    } else {
      drawRoom(c, s, t);
      drawWindow(c, t, s);
      drawPoster(c, s);
      drawShelfCupboard(c, s, t, ui);
      drawCounter(c, s, t);
      drawFlour(c, s);
      drawOven(c, s, t);
      drawLarderDoor(c, s, t);
      drawDoor(c, s, t);
      drawRugSpoon(c, s, t);
    }
    drawPaws(c, s, t);
    // light pool under Biscuit + the cat (he follows you between rooms)
    var cp = s.view === 'larder' ? S.CAT_LARDER : S.CAT_SPOTS[s.catSpot];
    ell(c, cp.x, 414, 84, 13); c.fillStyle = 'rgba(255,220,110,.5)'; c.fill();
    drawCat(c, cp.x, 420, t, s.won);

    drawBanner(c, s, ui);
    drawTray(c, s, ui, t);

    // hint pulse
    if (ui.pulseId && t < ui.pulseUntil) {
      var ph = ui.pulseId === 'tray' ? { id: 'tray' }
        : S.HOTSPOTS.filter(function (h) { return h.id === ui.pulseId; })[0];
      if (ph) {
        var pr = hotspotRect(s, ph);
        var k = 1 - (ui.pulseUntil - t) / 2.6;
        for (var ring = 0; ring < 2; ring++) {
          var rr2 = ((k * 2 + ring * 0.5) % 1);
          rr(c, pr.x - 6 - rr2 * 16, pr.y - 6 - rr2 * 16,
            pr.w + 12 + rr2 * 32, pr.h + 12 + rr2 * 32, 16);
          c.lineWidth = 4; c.strokeStyle = 'rgba(242,169,12,' + (0.9 - rr2 * 0.8) + ')'; c.stroke();
        }
      }
    }
    // focus ring (keyboard)
    if (ui.focusId && !ui.overlay && !s.won) {
      var fh = S.HOTSPOTS.filter(function (h) { return h.id === ui.focusId; })[0];
      if (fh) {
        var fr = hotspotRect(s, fh);
        rr(c, fr.x - 5, fr.y - 5, fr.w + 10, fr.h + 10, 14);
        c.setLineDash([9, 6]); c.lineWidth = 3.5; c.strokeStyle = '#f2a90c'; c.stroke();
        c.setLineDash([]);
        drawLabel(c, fh.label, fr.x + fr.w / 2, fr.y - 16);
      }
    }
    // hover label
    if (ui.hoverId && ui.hoverId !== ui.focusId && !ui.overlay && !s.won) {
      var hh = S.HOTSPOTS.filter(function (h) { return h.id === ui.hoverId; })[0];
      if (hh) {
        var hr = hotspotRect(s, hh);
        drawLabel(c, hh.label, hr.x + hr.w / 2, hr.y - 16);
      }
    }
    // toast
    if (ui.toast && t < ui.toastUntil) {
      c.font = '700 17px ' + SANS;
      var tw = Math.min(1080, c.measureText(ui.toast).width + 44);
      var alpha = Math.min(1, (ui.toastUntil - t) / 0.4);
      c.save(); c.globalAlpha = alpha;
      pill(c, 640 - tw / 2, 68, tw, 38, PLUM);
      text(c, ui.toast, 640, 88, '700 17px ' + SANS, '#fff6e3');
      c.restore();
    }

    if (ui.overlay === 'recipe') drawRecipeOverlay(c, s);
    else if (ui.overlay === 'keypad') drawKeypadOverlay(c, s, ui);
    else if (ui.overlay === 'loaf') drawLoafOverlay(c, s);
    if (s.won) drawWin(c, s, ui, t);
  }

  function drawLabel(c, label, cx, y) {
    c.font = '700 15px ' + SANS;
    var w = c.measureText(label).width + 26;
    var x = Math.max(8, Math.min(1280 - w - 8, cx - w / 2));
    var yy = Math.max(66, y - 15);
    pill(c, x, yy, w, 30, 'rgba(51,19,58,.92)');
    text(c, label, x + w / 2, yy + 16, '700 15px ' + SANS, '#ffe9c9');
  }

  root.MPRender = { draw: draw, hotspotRect: hotspotRect, slotRect: slotRect, keypadButtons: keypadButtons };
})(typeof window !== 'undefined' ? window : globalThis);
