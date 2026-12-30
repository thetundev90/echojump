// Checks the app-only parts with a stand-in for the iPhone's storage and vibration. node tools/test-app.js
const { chromium } = require('playwright'), path = require('path');
const mock = `window.capacitorExports = { registerPlugin: n => ({
  Preferences: { async get({ key }) { return { value: sessionStorage['p-' + key] ?? null }; }, async set({ key, value }) { sessionStorage['p-' + key] = value; } },
  Haptics: { async impact(o) { (window.taps ||= []).push(o.style); } } })[n] };`;
(async () => {
  const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) process.exitCode = 1; };
  const b = await chromium.launch(), p = await (await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true })).newPage(), out = [];
  p.on('pageerror', e => ok(false, 'page error ' + e.message)); p.on('request', r => { if (!r.url().startsWith('file:')) out.push(r.url()); });
  await p.route('**/capacitor.js', r => r.fulfill({ contentType: 'text/javascript', body: mock }));
  await p.goto('file://' + path.join(__dirname, '../www/index.html')); await p.waitForFunction(() => window.EJ);
  await p.evaluate(() => { EJ.load(0); const s = LEVELS[0].sol[0]; EJ.G.begun = true; for (let q = 0; q < s.length; q += 2) for (let n = 0; n < s[q + 1]; n++) { EJ.held.l = s[q] & 1; EJ.held.r = s[q] & 2; EJ.held.j = s[q] & 4; EJ.tick(); } });
  ok(await p.evaluate(() => EJ.G.s.won && taps.includes('HEAVY')), 'winning vibrates');
  await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForFunction(() => window.EJ);
  ok(await p.textContent('#play') === 'Continue', 'progress survives iOS clearing web storage'); ok(!out.length, 'the app loads nothing from the internet');
  await b.close();
})();
