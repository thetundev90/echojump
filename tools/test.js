// Plays the real page in phone-sized browsers. Needs Playwright. Usage: node tools/test.js [screenshot folder]
const { chromium } = require('playwright'), path = require('path'), out = process.argv[2] || '/tmp/echo-shots';
require('fs').mkdirSync(out, { recursive: true });
(async () => {
  const b = await chromium.launch(); let bad = 0; const ok = (c, m) => { console.log(c ? 'ok  ' : 'FAIL', m); if (!c) bad++; };
  const url = 'file://' + path.join(__dirname, '..', process.env.PAGE || 'site/index.html');
  const mk = async (w, h, touch = true) => { const c = await b.newContext({ viewport: { width: w, height: h }, hasTouch: touch, isMobile: touch, deviceScaleFactor: 1 }); await c.route(/^https?:/, r => r.abort()); const p = await c.newPage(); p.on('pageerror', e => ok(false, 'page error ' + e.message)); p.on('console', m => m.type() === 'error' && !/ERR_FAILED/.test(m.text()) && ok(false, m.text())); await p.goto(url); await p.waitForTimeout(300); return p; };
  const p = await mk(390, 664);
  await p.screenshot({ path: out + '/home.png' });
  // every level: feed the worked solution through the page itself, echo button included
  const res = await p.evaluate(async () => {
    const r = [];
    for (let i = 0; i < LEVELS.length; i++) {
      EJ.load(i); EJ.freeze(true); const G = EJ.G; G.begun = true;
      LEVELS[i].sol.forEach((run, k) => {
        for (let q = 0; q < run.length; q += 2) for (let n = 0; n < run[q + 1] && !G.gone && !G.s.won; n++) { const c = run[q]; EJ.held.l = c & 1; EJ.held.r = c & 2; EJ.held.j = c & 4; EJ.tick(); }
        EJ.held.l = EJ.held.r = EJ.held.j = 0; if (G.s.won) return;
        if (!G.gone) { EJ.freeze(false); EJ.saveEcho(); EJ.freeze(true); }
        let g = 0; while ((G.gone || G.rt != null) && g++ < 500) EJ.tick();
      });
      r.push([i + 1, G.s.won, G.echoes.length, G.L.def.par]);
    }
    return r;
  });
  for (const [i, w, n, par] of res) ok(w && n === par, `level ${i} finished in the page with ${n} echoes`);
  await p.waitForTimeout(1200); await p.screenshot({ path: out + '/win.png' });
  await p.evaluate(() => EJ.go('levels')); await p.screenshot({ path: out + '/levels.png' });
  // touch: walk to the plate in level 2, press Echo with a real touch, then walk through the door
  await p.evaluate(() => EJ.load(1)); await p.waitForTimeout(200); const cdp = await p.context().newCDPSession(p);
  const mid = async s => { const r = await p.locator(s).boundingBox(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; };
  const R = await mid('#pad i[data-d=r]'), EB = await mid('#echo'), J = await mid('#jump'), T = (type, pts) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pts });
  await T('touchStart', [{ ...R, id: 1 }]); await p.waitForFunction(() => EJ.G.s.mask); await T('touchEnd', []); await p.waitForTimeout(150); await p.screenshot({ path: out + '/plate.png' });
  await T('touchStart', [{ ...EB, id: 1 }]); await T('touchEnd', []); await p.waitForTimeout(900); ok(await p.evaluate(() => EJ.G.echoes.length === 1 && EJ.G.rt == null), 'touching Echo saves one echo and rewinds');
  await T('touchStart', [{ ...R, id: 1 }]); await p.waitForTimeout(300); await T('touchStart', [{ ...R, id: 1 }, { ...J, id: 2 }]); await p.waitForTimeout(150); ok(await p.evaluate(() => EJ.G.s.y < 11 && EJ.G.s.vx > 3), 'two thumbs run and jump at once'); await p.screenshot({ path: out + '/play.png' });
  await T('touchEnd', []); await T('touchStart', [{ ...R, id: 1 }]); await p.waitForFunction(() => EJ.G.s.won, null, { timeout: 5000 }).catch(() => {}); ok(await p.evaluate(() => EJ.G.s.won), 'level 2 won by touch'); await T('touchEnd', []);
  await p.reload(); await p.waitForTimeout(200); ok(/Continue/.test(await p.textContent('#play')), 'progress is kept after reopening');
  // pause, hint
  await p.evaluate(() => EJ.load(8)); await p.click('#menuBtn'); await p.screenshot({ path: out + '/pause.png' }); await p.click('text=Show me the first run'); await p.waitForTimeout(1500); ok(await p.evaluate(() => !!EJ.G.ghost), 'hint shows the ghost'); await p.screenshot({ path: out + '/hint.png' });
  for (const [n, k] of [[10, 0], [14, 0], [16, 1], [17, 0], [19, 1]]) { await p.evaluate(n => EJ.load(n - 1), n); if (k) await p.evaluate(() => { document.getElementById('menuBtn').click(); [...document.querySelectorAll('#shBtns button')][1].click(); }); await p.waitForTimeout(n === 19 ? 1500 : 900); await p.screenshot({ path: `${out}/lv${n}.png` }); }
  // layouts
  for (const [w, h, t] of [[360, 560], [320, 568], [390, 844], [430, 932], [844, 390], [667, 375], [820, 1180], [1280, 800, false]]) { const q = await mk(w, h, t !== false); await q.evaluate(() => EJ.load(19)); await q.waitForTimeout(250);
    const m = await q.evaluate(() => { const r = s => document.querySelector(s).getBoundingClientRect(), a = ['#view', '#pad', '#echo', '#jump', '#retry', '#tip'].map(r), bad = []; a.forEach((x, i) => { if (x.left < -1 || x.top < -1 || x.right > innerWidth + 1 || x.bottom > innerHeight + 1) bad.push('off' + i); a.forEach((y, j) => { if (j > i && x.left < y.right - 1 && y.left < x.right - 1 && x.top < y.bottom - 1 && y.top < x.bottom - 1) bad.push(i + 'x' + j); }); }); return [bad.join(), Math.round(a[0].width)]; });
    ok(!m[0], `${w}x${h} fits, board ${m[1]}px ${m[0]}`); await q.screenshot({ path: `${out}/fit-${w}.png` }); await q.context().close(); }
  await b.close(); console.log(bad ? bad + ' failed' : 'all passed'); process.exit(bad ? 1 : 0);
})();
