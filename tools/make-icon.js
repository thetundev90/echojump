// Draws the app icon and launch screen from the game's own artwork. Needs Playwright. node tools/make-icon.js
const { chromium } = require('playwright'), path = require('path');
(async () => {
  const b = await chromium.launch(), p = await b.newPage(), A = path.join(__dirname, '../ios/App/App/Assets.xcassets');
  await p.goto('file://' + path.join(__dirname, '../site/index.html'));
  const shot = async (size, icon, files) => {
    await p.setViewportSize({ width: size, height: size });
    await p.evaluate(([n, icon]) => { document.body.innerHTML = '<canvas id="i" style="position:fixed;inset:0;width:100vw;height:100vh"></canvas>'; const c = document.getElementById('i'); c.width = c.height = n; Art.icon(c.getContext('2d'), n, icon); }, [size, icon]);
    for (const f of files) await p.screenshot({ path: path.join(A, f) });
  };
  await shot(1024, true, ['AppIcon.appiconset/AppIcon-512@2x.png']);
  await shot(2732, false, ['splash-2732x2732.png', 'splash-2732x2732-1.png', 'splash-2732x2732-2.png'].map(f => 'Splash.imageset/' + f));
  await b.close();
})();
