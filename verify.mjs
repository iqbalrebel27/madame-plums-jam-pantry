// MADAME PLUM'S JAM PANTRY — verification: honest counts, puzzle chain,
// real headless-browser input to a win, keyboard, screenshot regeneration,
// dossier determinism.
import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { createRequire } from 'node:module';
import { homedir, tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const require = createRequire(import.meta.url);
const S = require(join(here, 'game/src/state.js'));
const P = require(join(here, 'game/src/puzzles.js'));

let pass = 0, fail = 0;
function check(name, ok, detail) {
  console.log((ok ? 'PASS' : 'FAIL') + '  ' + name + (detail ? '  — ' + detail : ''));
  ok ? pass++ : fail++;
}

// ---- Honest counts from code ----
check('35 hotspots / 6 items / 4 locks / 2 rooms / 6 jars / 6 hexes / 6 paw prints',
  S.HOTSPOTS.length === 35 && S.ITEMS.length === 6 && S.JARS.length === 6
    && S.HEXES.length === 6 && S.PAWS.length === 6 && S.newState().locks.length === 4
    && S.HOTSPOTS.some(h => h.view === 'larder') && S.HOTSPOTS.some(h => h.view === 'pantry'),
  S.HOTSPOTS.length + ' hotspots, ' + S.ITEMS.length + ' items, ' + S.JARS.length
    + ' jars, ' + S.HEXES.length + ' hexes, ' + S.PAWS.length + ' paws');
check('hotspot ids unique', new Set(S.HOTSPOTS.map(h => h.id)).size === 35);
check('every morning is new: 200 sampled mornings, valid + varied recipe/temp/hex-notch/code', (() => {
  const seen = new Set(); let ok = true;
  for (let i = 0; i < 200; i++) {
    const m = S.freshMorning();
    ok = ok && m.recipe.length === 3 && new Set(m.recipe).size === 3
      && m.recipe.every(id => S.JARS.some(j => j.id === id))
      && m.honeyOrder.length === 3 && new Set(m.honeyOrder).size === 3
      && m.honeyOrder.every(id => S.HEXES.some(h => h.id === id))
      && S.HEXES.every(hx => Number.isInteger(m.hexTarget[hx.id]) && m.hexTarget[hx.id] >= 0 && m.hexTarget[hx.id] < 6
        && Number.isInteger(m.hexRot[hx.id]) && m.hexRot[hx.id] >= 0 && m.hexRot[hx.id] < 6)
      && m.honeyOrder.every(id => m.hexRot[id] !== m.hexTarget[id])
      && S.BAKE_TEMPS.includes(m.bakeTemp) && /^[0-9]{4}$/.test(m.doorCode);
    seen.add(m.recipe.join(',') + '|' + m.bakeTemp + '|' + m.honeyOrder.map(id => id + m.hexTarget[id]).join(',') + '|' + m.doorCode);
  }
  return ok && seen.size > 190;
})());
check('every jar + hex has a hotspot',
  S.JARS.every(j => S.HOTSPOTS.some(h => h.id === 'jar-' + j.id))
  && S.HEXES.every(hx => S.HOTSPOTS.some(h => h.id === 'hex-' + hx.id)));
check('quest text follows state (incl. larder + combine stages)', (() => {
  const s = S.newState();
  const q1 = S.questFor(s);
  s.locks[0] = true; const q2 = S.questFor(s);
  s.locks[1] = true; const q3 = S.questFor(s);
  s.locks[2] = true; const q4 = S.questFor(s);
  s.combined = true; const q5 = S.questFor(s);
  s.codeAccepted = true; const q6 = S.questFor(s);
  s.won = true; const q7 = S.questFor(s);
  return [q1, q2, q3, q4, q5, q6, q7].every((q, i, a) => a.indexOf(q) === i)
    && q3.includes('Rotate') && q4.includes('COMBINE');
})());
check('stars: clean=3, hint=2, hint+mistakes=1, 6 paws forgive the hint', (() => {
  const s = S.newState(); s.seconds = 120;
  const a = S.starsFor(s); s.hintsUsed = 1; const b = S.starsFor(s);
  s.mistakes = 3; const c = S.starsFor(s);
  s.mistakes = 0; s.paws = S.PAWS.map(p => p.id); const d = S.starsFor(s);
  return a === 3 && b === 2 && c === 1 && d === 3;
})());

// ---- Puzzle chain in Node ----
{
  const s = S.newState();
  s.recipe = ['fig', 'lemon', 'pear']; s.bakeTemp = 200; s.doorCode = '8316';
  s.honeyOrder = ['moon', 'bee', 'sun'];
  s.hexTarget = { bee: 2, flower: 0, clover: 0, sun: 5, berry: 0, moon: 3 };
  s.hexRot = { bee: 0, flower: 0, clover: 0, sun: 3, berry: 0, moon: 1 };
  s.hexLocked = []; s.hexProgress = 0;
  // Branch first: larder + LOCK 3 before LOCK 1/2 (non-linear).
  P.act(s, 'larder-door');
  check('larder branch opens before LOCK 1', s.view === 'larder' && !s.locks[0]);
  const decoyEv = P.act(s, 'hex-flower');
  check('decoy hex spins freely, no mistake, no lock',
    s.mistakes === 0 && s.hexRot.flower === 1 && s.hexLocked.length === 0 && !!decoyEv.msg);
  P.act(s, 'hex-moon');
  check('chalk hex rotates 60° per click, not yet on notch',
    s.hexRot.moon === 2 && s.hexLocked.length === 0 && !s.locks[2]);
  P.act(s, 'chalkboard'); P.act(s, 'cheese'); P.act(s, 'barrel'); P.act(s, 'lantern');
  check('chalkboard/cheese/barrel/lantern respond, lantern lit', s.lanternLit === true);
  P.act(s, 'paw-crate');
  for (const hx of s.honeyOrder) {
    const clicks = (s.hexTarget[hx] - s.hexRot[hx] + 6) % 6;
    for (let i = 0; i < clicks; i++) P.act(s, 'hex-' + hx);
  }
  check('all 3 chalk hexes locked on their notches', s.hexLocked.length === 3 && s.hexProgress === 3);
  P.act(s, 'hex-bee');
  check('locked hex stays locked (no rotating away)', s.hexRot.bee === s.hexTarget.bee);
  check('LOCK 3 opens first: honey jar, still no mitt/loaf',
    s.locks[2] && S.has(s, 'honey') && !s.locks[0] && !s.locks[1]);
  P.act(s, 'back');
  check('back to pantry', s.view === 'pantry');
  P.act(s, 'jar-plum');
  check('wrong jar = mistake + reset', s.mistakes === 1 && s.jarProgress === 0);
  P.act(s, 'rug'); P.act(s, 'flour');
  check('spoon + treat found', S.has(s, 'spoon') && S.has(s, 'treat'));
  P.act(s, 'cat');
  check('treat traded to Biscuit', !S.has(s, 'treat'));
  P.act(s, 'paw-rug'); P.act(s, 'paw-rug'); P.act(s, 'window'); P.act(s, 'teapot');
  check('paws collected once per room, window opens, tea forgives one mistake',
    s.paws.length === 2 && s.windowOpen === true && s.mistakes === 0 && s.teaDrunk === true);
  P.act(s, 'jar-fig'); P.act(s, 'jar-lemon');
  const ev = P.act(s, 'jar-pear');
  check('LOCK 1 opens: mitt + brass key',
    s.locks[0] && S.has(s, 'mitt') && S.has(s, 'key') && !!ev.msg);
  P.act(s, 'oven');
  check('oven at 0° does not bake', !s.locks[1]);
  P.setDial(s, 120, false);
  check('drag setDial snaps to 120', s.dial === 120, String(s.dial));
  for (let i = 0; i < 4; i++) P.act(s, 'dial', { dir: 1 });
  check('dial clicks from 120 to the card 200', s.dial === 200, String(s.dial));
  P.act(s, 'oven');
  check('LOCK 2 opens: golden loaf', s.locks[1] && S.has(s, 'loaf'));
  const blankEv = P.item(s, 'loaf');
  check('uncombined loaf crust is blank (no code yet)',
    !s.loafInspected && !blankEv.overlay && !!blankEv.msg);
  const badEv = P.combine(s, 'spoon', 'loaf');
  check('spoon+loaf does not combine into code', !s.combined && !!badEv.msg);
  const combEv = P.combine(s, 'honey', 'loaf');
  check('COMBINE honey+loaf: glazed, honey consumed, code overlay',
    s.combined && s.loafInspected && !S.has(s, 'honey') && combEv.overlay === 'loaf');
  let buf = '';
  for (const d of '1234') buf = P.keypadDigit(s, buf, d).buf;
  check('wrong code clears + mistake', buf === '' && !s.codeAccepted && s.mistakes === 1);
  for (const d of s.doorCode) buf = P.keypadDigit(s, buf, d).buf;
  check('crust code accepted', s.codeAccepted);
  P.act(s, 'door');
  check('LOCK 4: door opens, won, cat in doorway',
    s.locks[3] && s.locks.every(Boolean) && s.won && s.catSpot === 4);
}

// ---- Headless browser: real input, 0 console errors, screenshots ----
const chromeCandidates = [
  join(homedir(), '.cache/puppeteer/chrome/linux-158.0.8127.88/chrome-linux64/chrome'),
  join(homedir(), '.cache/puppeteer/chrome-headless-shell/linux-158.0.8127.88/chrome-headless-shell-linux64/chrome-headless-shell'),
];
const executablePath = chromeCandidates.find(p => existsSync(p));
let puppeteer = null;
for (const p of [join(homedir(), 'workspace/makefun-check/pc-tools/node_modules/puppeteer-core'),
                 join(here, 'node_modules/puppeteer-core')]) {
  if (existsSync(p)) { puppeteer = require(p); break; }
}
check('headless browser available', !!executablePath && !!puppeteer, executablePath || 'none');

function jpegSize(buf) {
  let i = 2;
  while (i < buf.length - 9) {
    if (buf[i] !== 0xff) { i++; continue; }
    const marker = buf[i + 1];
    if (marker >= 0xc0 && marker <= 0xcf && marker !== 0xc4 && marker !== 0xc8 && marker !== 0xcc) {
      return { h: buf.readUInt16BE(i + 5), w: buf.readUInt16BE(i + 7) };
    }
    i += 2 + buf.readUInt16BE(i + 2);
  }
  return null;
}

if (executablePath && puppeteer) {
  const browser = await puppeteer.launch({
    executablePath, headless: 'new',
    args: ['--no-sandbox', '--disable-dev-shm-usage'],
  });
  const page = await browser.newPage();
  await page.setViewport({ width: 1320, height: 640, deviceScaleFactor: 1 });
  const errors = [];
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('pageerror', e => errors.push(String(e)));
  const url = 'file://' + join(here, 'game/index.html');

  async function clickCanvas(x, y) {
    const box = await page.evaluate(() => {
      const b = document.getElementById('game').getBoundingClientRect();
      return { left: b.left, top: b.top, width: b.width, height: b.height };
    });
    await page.mouse.click(box.left + x * box.width / 1280, box.top + y * box.height / 480);
    await new Promise(r => setTimeout(r, 90));
  }
  const state = () => page.evaluate(() => JSON.parse(JSON.stringify(window.__MP.state())));
  const center = id => page.evaluate(i => window.__MP.hotspotCenter(i), id);

  // Full playthrough with real clicks
  await page.goto(url + '?fresh=1', { waitUntil: 'load' });
  await new Promise(r => setTimeout(r, 400));
  let st0 = await state();
  // Branch first (non-linear): larder LOCK 3 before LOCK 1/2, real clicks.
  let c0 = await center('larder-door'); await clickCanvas(c0.x, c0.y);
  let stB = await state();
  check('browser: larder door opens second room', stB.view === 'larder' && !stB.locks[0]);
  const decoyHex = ['bee','flower','clover','sun','berry','moon'].find(hx => !st0.honeyOrder.includes(hx));
  c0 = await center('hex-' + decoyHex); await clickCanvas(c0.x, c0.y);
  stB = await state();
  check('browser: decoy hex rotates, no mistake, LOCK 3 still shut',
    stB.hexRot[decoyHex] === (st0.hexRot[decoyHex] + 1) % 6 && stB.mistakes === 0 && !stB.locks[2]);
  c0 = await center('paw-crate'); await clickCanvas(c0.x, c0.y);
  c0 = await center('chalkboard'); await clickCanvas(c0.x, c0.y);
  for (const hx of st0.honeyOrder) {
    const clicks = (st0.hexTarget[hx] - st0.hexRot[hx] + 6) % 6;
    c0 = await center('hex-' + hx);
    for (let i = 0; i < clicks; i++) await clickCanvas(c0.x, c0.y);
  }
  stB = await state();
  check('browser: LOCK 3 via real hex ROTATION clicks to chalkboard notches (' + st0.honeyOrder.join(',') + ')',
    stB.locks[2] && stB.inventory.includes('honey') && !stB.locks[0] && !stB.locks[1],
    'inventory=' + stB.inventory.join(','));
  c0 = await center('back'); await clickCanvas(c0.x, c0.y);
  stB = await state();
  check('browser: back door returns to pantry', stB.view === 'pantry');
  const wrongJar = ['plum','apricot','berry','lemon','fig','pear'].find(j => j !== st0.recipe[0]);
  let c = await center('jar-' + wrongJar); await clickCanvas(c.x, c.y);
  c = await center('paw-rug'); await clickCanvas(c.x, c.y);
  c = await center('teapot'); await clickCanvas(c.x, c.y);
  c = await center('rug'); await clickCanvas(612, 398);           // spoon glint
  c = await center('flour'); await clickCanvas(c.x, c.y);
  c = await center('cat'); await clickCanvas(c.x, c.y + 40);      // trade treat
  for (const j of st0.recipe) {
    c = await center('jar-' + j); await clickCanvas(c.x, c.y);
  }
  let st = await state();
  check('browser: LOCK 1 via real jar clicks (recipe ' + st0.recipe.join('>') + '), paws + tea worked',
    st.locks[0] && st.inventory.includes('mitt') && st.inventory.includes('key')
    && st.mistakes === 0 && st.paws.length === 2 && st.teaDrunk === true,
    'inventory=' + st.inventory.join(','));
  // Drag the dial to 120, then click-step to the card temperature.
  {
    const box = await page.evaluate(() => {
      const b = document.getElementById('game').getBoundingClientRect();
      return { left: b.left, top: b.top, width: b.width, height: b.height };
    });
    const pt = (x, y) => [box.left + x * box.width / 1280, box.top + y * box.height / 480];
    const ang120 = (135 + 120 / 260 * 270) * Math.PI / 180;
    const [sx, sy] = pt(899 + 46, 152);
    const [ex, ey] = pt(899 + Math.cos(ang120) * 46, 152 + Math.sin(ang120) * 46);
    await page.mouse.move(sx, sy); await page.mouse.down();
    await page.mouse.move((sx + ex) / 2, (sy + ey) / 2, { steps: 6 });
    await page.mouse.move(ex, ey, { steps: 6 });
    await page.mouse.up();
    await new Promise(r => setTimeout(r, 120));
  }
  st = await state();
  check('browser: dial drag lands on 120', st.dial === 120, String(st.dial));
  const steps = (st0.bakeTemp - 120) / 20;
  for (let i = 0; i < Math.abs(steps); i++) await clickCanvas(steps > 0 ? 945 : 853, 152);
  st = await state();
  check('browser: dial stepped to card temp ' + st0.bakeTemp, st.dial === st0.bakeTemp, String(st.dial));
  await clickCanvas(899, 338);                                    // oven door
  st = await state();
  check('browser: LOCK 2 via oven click', st.locks[1] && st.inventory.includes('loaf'));
  const loafSlot = await page.evaluate(() => window.__MP.slotCenter('loaf'));
  await clickCanvas(loafSlot.x, loafSlot.y);          // select loaf (blank crust)
  st = await state();
  const sel1 = await page.evaluate(() => window.__MP.ui().selectedItem);
  check('browser: loaf click selects it, crust still blank',
    sel1 === 'loaf' && !st.combined && !st.loafInspected);
  const honeySlot = await page.evaluate(() => window.__MP.slotCenter('honey'));
  await clickCanvas(honeySlot.x, honeySlot.y);        // combine loaf + honey
  st = await state();
  const overlay1 = await page.evaluate(() => window.__MP.ui().overlay);
  check('browser: COMBINE tray clicks glaze loaf, code overlay opens',
    st.combined && st.loafInspected && !st.inventory.includes('honey') && overlay1 === 'loaf');
  await page.keyboard.press('Escape');
  c = await center('keypad'); await clickCanvas(c.x, c.y);
  const overlay2 = await page.evaluate(() => window.__MP.ui().overlay);
  check('browser: keypad overlay opens', overlay2 === 'keypad');
  await page.keyboard.type(st0.doorCode, { delay: 60 });
  await new Promise(r => setTimeout(r, 200));
  st = await state();
  check('browser: typed code accepted', st.codeAccepted === true);
  await clickCanvas(1060, 120);                                   // door (above cat)
  st = await state();
  check('browser: LOCK 4 door click wins, all 4 locks open',
    st.won === true && st.locks.length === 4 && st.locks.every(Boolean));

  // Keyboard play on a fresh page
  await page.goto(url + '?fresh=1', { waitUntil: 'load' });
  await new Promise(r => setTimeout(r, 350));
  await page.keyboard.press('Tab');                               // focus recipe
  await page.keyboard.press('Enter');
  const overlay3 = await page.evaluate(() => window.__MP.ui().overlay);
  check('keyboard: Tab+Enter opens recipe overlay', overlay3 === 'recipe');
  await page.keyboard.press('Escape');
  await page.keyboard.press('h');
  st = await state();
  check('keyboard: H spends a hint', st.hintsUsed === 1);
  await page.keyboard.press('r');
  st = await state();
  check('keyboard: R restarts clean', st.hintsUsed === 0 && !st.locks[0] && st.inventory.length === 0);
  // Arrow-cycle to the first recipe jar and use it.
  st = await state();
  const jarIdx = ['plum','apricot','berry','lemon','fig','pear'].indexOf(st.recipe[0]);
  for (let i = 0; i < jarIdx + 2; i++) await page.keyboard.press('ArrowRight');
  await page.keyboard.press('Enter');
  st = await state();
  check('keyboard: arrows+Enter taps first recipe jar (' + st.recipe[0] + ')', st.jarProgress === 1);

  const counts = await page.evaluate(() => window.__MP.counts);
  check('browser counts honest: 35 hotspots / 6 items / 4 locks / 2 rooms / 6 hexes / 6 paws',
    counts.hotspots === 35 && counts.items === 6 && counts.locks === 4
    && counts.rooms === 2 && counts.hexes === 6 && counts.paws === 6,
    JSON.stringify(counts));
  check('0 console errors', errors.length === 0, errors.join(' | ') || 'clean');

  // Regenerate the 4 judge screenshots from the real render.
  const names = ['1-cover.jpg', '2-larder.jpg', '3-loaf.jpg', '4-escape.jpg'];
  for (let n = 1; n <= 4; n++) {
    await page.goto(url + '?shot=' + n, { waitUntil: 'load' });
    await new Promise(r => setTimeout(r, 450));
    const el = await page.$('#game');
    await el.screenshot({ path: join(here, 'screenshots', names[n - 1]), type: 'jpeg', quality: 88 });
  }
  for (const name of names) {
    const p = join(here, 'screenshots', name);
    const buf = readFileSync(p);
    const dim = jpegSize(buf);
    check('screenshot ' + name + ' 1280x480 <=256KiB',
      dim && dim.w === 1280 && dim.h === 480 && buf.length <= 262144,
      (dim ? dim.w + 'x' + dim.h : 'no-dim') + ' ' + Math.round(buf.length / 1024) + 'KiB');
  }
  await browser.close();
}

// ---- main.ts dossier determinism (2 runs byte-identical) ----
{
  const dirs = [mkdtempSync(join(tmpdir(), 'plum-a-')), mkdtempSync(join(tmpdir(), 'plum-b-'))];
  for (const d of dirs) {
    execFileSync(process.execPath, [join(here, 'main.ts')], {
      env: { ...process.env, MAKEFUN_OUTPUT_DIR: d }, stdio: 'pipe',
    });
  }
  const a = readFileSync(join(dirs[0], 'dossier.json'));
  const b = readFileSync(join(dirs[1], 'dossier.json'));
  check('dossier byte-identical across 2 runs', a.equals(b), a.length + ' bytes');
  check('output holds game + 4 screenshots',
    existsSync(join(dirs[0], 'game/index.html')) &&
    readdirSync(join(dirs[0], 'screenshots')).filter(f => f.endsWith('.jpg')).length === 4);
  const total = readdirSync(join(here, 'game/src'))
    .reduce((sum, f) => sum + statSync(join(here, 'game/src', f)).size, 0);
  console.log('game/src total ' + Math.round(total / 1024) + 'KiB');
}

console.log('\nVERIFY ' + pass + '/' + (pass + fail) + (fail ? ' — FAILURES PRESENT' : ' — ALL PASS'));
process.exit(fail ? 1 : 0);
