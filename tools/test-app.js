// Checks the app-only parts with a stand-in for the iPhone's storage and vibration. node tools/test-app.js
const { chromium } = require('playwright'), path = require('path'), mocks = require('./mock-ads'), out = process.argv[2];
const mock = `window.capacitorExports = { registerPlugin: n => ({
  Preferences: { async get({ key }) { return { value: sessionStorage['p-' + key] ?? null }; }, async set({ key, value }) { sessionStorage['p-' + key] = value; } },
  Haptics: { async impact(o) { (window.taps ||= []).push(o.style); } }, AdMob: ${mocks.ads}, NativePurchases: ${mocks.store} })[n] };`;
(async () => {
  const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) process.exitCode = 1; };
  const b = await chromium.launch(), p = await (await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true })).newPage(), web = [];
  p.on('pageerror', e => ok(false, 'page error ' + e.message)); p.on('request', r => { if (!r.url().startsWith('file:')) web.push(r.url()); });
  await p.route('**/capacitor.js', r => r.fulfill({ contentType: 'text/javascript', body: mock }));
  await p.goto('file://' + path.join(__dirname, '../www/index.html')); await p.waitForFunction(() => window.EJ);
  await p.evaluate(() => { EJ.load(0); const s = LEVELS[0].sol[0]; EJ.G.begun = true; for (let q = 0; q < s.length; q += 2) for (let n = 0; n < s[q + 1]; n++) { EJ.held.l = s[q] & 1; EJ.held.r = s[q] & 2; EJ.held.j = s[q] & 4; EJ.tick(); } });
  ok(await p.evaluate(() => EJ.G.s.won && taps.includes('HEAVY')), 'winning vibrates');
  await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForFunction(() => window.EJ);
  ok(await p.textContent('#play') === 'Continue', 'progress survives iOS clearing web storage'); ok(!web.length, 'the app loads nothing from the internet');
  const ev = (f, a) => p.evaluate(f, a), log = s => ev(s => AD.log.some(l => l.startsWith(s)), s), last = () => ev(() => AD.log.at(-1)), shot = async n => out && p.screenshot({ path: path.join(out, n + '.png') });
  // Ads and the shop
  const win = () => ev(() => { const s = LEVELS[0].sol[0]; EJ.load(0); EJ.G.begun = true; for (let q = 0; q < s.length; q += 2) for (let n = 0; n < s[q + 1]; n++) { EJ.held.l = s[q] & 1; EJ.held.r = s[q] & 2; EJ.held.j = s[q] & 4; EJ.tick(); } });
  p.setDefaultTimeout(8000); await p.waitForTimeout(300); await shot('home'); ok(await log('banner ca-app-pub-3940256099942544/2934735716 test=true npa=true'), 'a test banner on the start screen');
  await p.tap('#play'); ok(await last() === 'hide', 'no banner in a level'); await p.tap('#menuBtn'); await shot('pause');
  ok(/3 left/.test(await p.innerText('#shHelp')), 'a hint is offered in the pause menu'); await p.locator('#shHelp button').first().tap(); await p.waitForFunction(() => EJ.G.ghost); ok(await ev(() => Shop.state.n) === 2, 'it shows the way and is used up');
  await p.tap('#menuBtn'); ok(!await p.locator('#shHelp').count() && /Show me/.test(await p.innerText('#shBtns')), 'the solution of that level stays open'); await p.locator('#shBtns button', { hasText: 'Levels' }).tap();
  await ev(() => { Shop.state.n = 0; EJ.load(2); }); await p.tap('#menuBtn'); await shot('pause-none'); await p.locator('#shHelp button', { hasText: 'Watch a video' }).tap(); await p.waitForFunction(() => EJ.G.ghost); ok(await log('video'), 'a video gives a hint too');
  await ev(() => { const d = Date.now; Date.now = () => d() + 180000; Ads.roundOver(); Ads.roundOver(); }); await win(); await p.waitForSelector('#sheet:not([hidden])'); await p.tap('text=Next level'); await p.waitForFunction(() => EJ.G.i === 1); ok(await log('full screen'), 'a full-screen ad between levels, then the next level');
  await ev(() => EJ.go('home'));
  await p.tap('#shopBtn'); await shot('shop'); ok(await last() === 'hide' && /1,99 €/.test(await p.innerText('.app-window')), 'the shop hides the banner and shows Apple prices');
  await ev(() => { Shop.state.n = 0; }); await p.tap('[data-buy=five]'); await p.waitForTimeout(100); ok(await ev(() => Shop.state.n) === 5, 'a pack is added once although Apple reports it twice');
  await p.tap('[data-buy=plus]'); await p.waitForTimeout(100); await p.tap('[data-close]'); await p.reload(); await p.waitForFunction(() => window.EJ); await p.waitForTimeout(300); ok(await ev(() => Shop.state.plus && Shop.state.n === 5 && !AD.log.some(l => l.startsWith('banner'))), 'purchases survive a restart, and Plus removes the banner');
  await p.tap('#adInfo'); ok(/Report an ad/.test(await p.innerText('.app-window')), 'privacy policy and ad report are in the app'); await p.tap('[data-close]');
  await ev(() => EJ.load(3)); await p.tap('#menuBtn'); ok(/free with Plus/.test(await p.innerText('#shHelp')), 'Plus has unlimited hints'); ok(!web.length, 'still nothing from the internet');
  await b.close();
})();
