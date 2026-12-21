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
check('15 hotspots / 5 items / 3 locks / 6 jars',
  S.HOTSPOTS.length === 15 && S.ITEMS.length === 5 && S.JARS.length === 6,
  S.HOTSPOTS.length + ' hotspots, ' + S.ITEMS.length + ' items, ' + S.JARS.length + ' jars');
check('hotspot ids unique', new Set(S.HOTSPOTS.map(h => h.id)).size === 15);
check('recipe order is plum/apricot/berry, bake 180, code 4 digits',
  S.RECIPE.join(',') === 'plum,apricot,berry' && S.BAKE_TEMP === 180 && S.DOOR_CODE.length === 4);
check('every jar has a hotspot', S.JARS.every(j => S.HOTSPOTS.some(h => h.id === 'jar-' + j.id)));
check('quest text follows state', (() => {
  const s = S.newState();
  const q1 = S.questFor(s);
  s.locks[0] = true; const q2 = S.questFor(s);
  s.locks[1] = true; const q3 = S.questFor(s);
  s.loafInspected = true; const q4 = S.questFor(s);
  s.codeAccepted = true; const q5 = S.questFor(s);
  s.won = true; const q6 = S.questFor(s);
  return [q1, q2, q3, q4, q5, q6].every((q, i, a) => a.indexOf(q) === i);
})());
check('stars: clean=3, hint=2, hint+mistakes=1', (() => {
  const s = S.newState(); s.seconds = 120;
  const a = S.starsFor(s); s.hintsUsed = 1; const b = S.starsFor(s);
  s.mistakes = 3; const c = S.starsFor(s);
  return a === 3 && b === 2 && c === 1;
})());

// ---- Puzzle chain in Node ----
{
  const s = S.newState();
  P.act(s, 'jar-lemon');
  check('wrong jar = mistake + reset', s.mistakes === 1 && s.jarProgress === 0);
  P.act(s, 'rug'); P.act(s, 'flour');
  check('spoon + treat found', S.has(s, 'spoon') && S.has(s, 'treat'));
  P.act(s, 'cat');
  check('treat traded to Biscuit', !S.has(s, 'treat'));
  P.act(s, 'jar-plum'); P.act(s, 'jar-apricot');
  const ev = P.act(s, 'jar-berry');
  check('LOCK 1 opens: mitt + brass key, cat moves',
    s.locks[0] && S.has(s, 'mitt') && S.has(s, 'key') && s.catSpot === 1 && !!ev.msg);
  P.act(s, 'oven');
  check('oven at 0° does not bake', !s.locks[1]);
  for (let i = 0; i < 9; i++) P.act(s, 'dial', { dir: 1 });
  check('dial reaches 180 after 9 clicks', s.dial === 180, String(s.dial));
  P.act(s, 'oven');
  check('LOCK 2 opens: golden loaf, cat moves', s.locks[1] && S.has(s, 'loaf') && s.catSpot === 2);
  const loafEv = P.item(s, 'loaf');
  check('loaf inspection reveals crust code', s.loafInspected && loafEv.overlay === 'loaf');
  let buf = '';
  for (const d of '1234') buf = P.keypadDigit(s, buf, d).buf;
  check('wrong code clears + mistake', buf === '' && !s.codeAccepted && s.mistakes === 2);
  for (const d of S.DOOR_CODE) buf = P.keypadDigit(s, buf, d).buf;
  check('crust code accepted', s.codeAccepted);
  P.act(s, 'door');
  check('LOCK 3: door opens, won, cat in doorway', s.locks[2] && s.won && s.catSpot === 3);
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
  let c = await center('jar-lemon'); await clickCanvas(c.x, c.y);
  c = await center('rug'); await clickCanvas(612, 398);           // spoon glint
  c = await center('flour'); await clickCanvas(c.x, c.y);
  c = await center('cat'); await clickCanvas(c.x, c.y + 40);      // trade treat
  for (const j of ['jar-plum', 'jar-apricot', 'jar-berry']) {
    c = await center(j); await clickCanvas(c.x, c.y);
  }
  let st = await state();
  check('browser: LOCK 1 via real jar clicks', st.locks[0] && st.inventory.includes('mitt')
    && st.inventory.includes('key') && st.mistakes === 1,
    'inventory=' + st.inventory.join(','));
  for (let i = 0; i < 9; i++) await clickCanvas(945, 152);       // dial +20 x9
  st = await state();
  check('browser: dial clicked to 180', st.dial === 180, String(st.dial));
  await clickCanvas(899, 338);                                    // oven door
  st = await state();
  check('browser: LOCK 2 via oven click', st.locks[1] && st.inventory.includes('loaf'));
  const loafSlot = await page.evaluate(() => window.__MP.slotCenter('loaf'));
  await clickCanvas(loafSlot.x, loafSlot.y);
  st = await state();
  const overlay1 = await page.evaluate(() => window.__MP.ui().overlay);
  check('browser: loaf click opens crust overlay', st.loafInspected && overlay1 === 'loaf');
  await page.keyboard.press('Escape');
  c = await center('keypad'); await clickCanvas(c.x, c.y);
  const overlay2 = await page.evaluate(() => window.__MP.ui().overlay);
  check('browser: keypad overlay opens', overlay2 === 'keypad');
  await page.keyboard.type('4729', { delay: 60 });
  await new Promise(r => setTimeout(r, 200));
  st = await state();
  check('browser: typed code accepted', st.codeAccepted === true);
  await clickCanvas(1060, 120);                                   // door (above cat)
  st = await state();
  check('browser: LOCK 3 door click wins', st.won === true && st.locks[2] === true);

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
  // Arrow-cycle to a jar and use it: focus order starts recipe, then jars.
  await page.keyboard.press('ArrowRight');                        // recipe
  await page.keyboard.press('ArrowRight');                        // jar-plum
  await page.keyboard.press('Enter');
  st = await state();
  check('keyboard: arrows+Enter taps plum jar', st.jarProgress === 1);

  check('0 console errors', errors.length === 0, errors.join(' | ') || 'clean');

  // Regenerate the 4 judge screenshots from the real render.
  const names = ['1-cover.jpg', '2-keypad.jpg', '3-loaf.jpg', '4-escape.jpg'];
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
