// Only in the iPhone app: keeps progress in the app's own settings store (iOS may clear
// a web page's storage), adds vibration, then starts the game.
(async () => {
  const plug = n => capacitorExports.registerPlugin(n), Prefs = plug('Preferences'), Haptics = plug('Haptics'), KEY = 'echojump1';
  let writing = Promise.resolve();
  window.Native = {
    save(json) { writing = writing.then(() => Prefs.set({ key: KEY, value: json })).catch(() => {}); return writing; },
    buzz(n) { const strong = Array.isArray(n) || n >= 50; Haptics.impact({ style: strong ? 'HEAVY' : 'LIGHT' }).catch(() => {}); }
  };
  try { const { value } = await Prefs.get({ key: KEY }); if (value) localStorage.setItem(KEY, value); } catch (e) {}
  const s = document.createElement('script'); s.src = 'game.js'; s.onload = () => Ads.start(); document.body.append(s);
})();
