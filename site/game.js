(() => {
const E = Echo, $ = id => document.getElementById(id), KEY = 'echojump1', PER = [6, 5, 5, 4];
let save = { done: {}, sound: true, music: true, shop: {}, hinted: [] }; // shop and hinted: iPhone app only
try { Object.assign(save, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) {}
const keep = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch (e) {} return window.Native ? Native.save(JSON.stringify(save)) : Promise.resolve(); };
const ads = window.Ads, shop = window.Shop; // iPhone app only, see ads.js and shop.js
const onward = f => ads ? ads.next(f) : f(); // leaving a finished level
const worldOf = i => { let w = 0; while (i >= PER[w]) i -= PER[w++]; return w; };
const count = b => (b & 1) + (b >> 1 & 1) + (b >> 2 & 1), passed = i => (save.done[i] || 0) & 1;
const frontier = () => { let n = 0; for (let i = 0; i < LEVELS.length; i++) if (passed(i)) n = i + 1; return n; };
const open = i => i <= frontier() + 1; // one stuck level never blocks the game
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
Sound.set({ on: save.sound, music: save.music });

let G = null, screen = 'home', held = { l: 0, r: 0, j: 0 }, last = 0, acc = 0, time = 0, paused = false, toastT;
const buzz = n => { if (window.Native) return Native.buzz(n); try { navigator.vibrate && navigator.vibrate(n); } catch (e) {} };

function go(name) { screen = name; if (ads) ads.home(name === 'home'); for (const s of ['home', 'levels', 'game']) $(s).hidden = s !== name; $('app').dataset.screen = name; if (name === 'levels') drawLevels(); if (name !== 'game') document.body.style.background = ''; closeSheet(); if (name === 'home') $('play').textContent = frontier() ? 'Continue' : 'Play'; }
function drawLevels() {
  let i = 0, stars = 0; const box = $('worlds'); box.textContent = ''; const f = Math.min(frontier(), LEVELS.length - 1);
  Art.WORLDS.forEach((P, w) => { const s = document.createElement('section'); s.className = 'world'; s.style.cssText = 'position:static;background:' + P.rock; const h = document.createElement('h3'), g = document.createElement('div'); h.textContent = P.name; s.append(h, g);
    for (let k = 0; k < PER[w]; k++, i++) { const n = i, b = document.createElement('button'), v = save.done[i] || 0; stars += count(v); b.className = 'lv' + (v ? ' done' : n === f ? ' next' : ''); b.disabled = !open(n); b.setAttribute('aria-label', `Level ${n + 1}, ${LEVELS[n].name}, ${count(v)} of 3 stars`); b.innerHTML = `${n + 1}<span class="pips">${[1, 2, 4].map(m => `<i class="${v & m ? 'on' : ''}"></i>`).join('')}</span>`; b.onclick = () => load(n); g.append(b); }
    box.append(s); });
  $('total').textContent = `${stars} of ${LEVELS.length * 3} stars`;
}

function load(i) {
  Sound.boot(); go('game'); const L = E.parse(LEVELS[i]), P = Art.WORLDS[worldOf(i)];
  G = { i, L, P, echoes: [], time: 0, parts: [], doorA: L.doors.map(() => 0), face: 1, sq: 0, rt: null, ghost: null, tries: 0 };
  Sound.set({ world: worldOf(i) }); $('toast').classList.remove('on');
  const r = document.documentElement.style; r.setProperty('--rock', P.rock); r.setProperty('--deep', P.deep); document.body.style.background = P.rock;
  $('lvName').textContent = `${i + 1}. ${L.def.name}`; $('tip').textContent = L.def.tip; run(); fit();
}
function run() { G.s = E.start(G.L); G.rec = [G.s.x, G.s.y]; G.ev = {}; G.rt = null; G.gone = false; G.wait = 0; acc = 0; if (G.ghost) G.ghost.t = 0; ui(); }
function ui() {
  const n = G.L.echoes, t = $('tray'); t.textContent = ''; for (let k = 0; k < n; k++) { const e = document.createElement('i'); if (k < G.echoes.length) { e.className = 'on'; e.style.background = Art.TINT[k % 4]; } t.append(e); }
  t.setAttribute('aria-label', `${G.echoes.length} of ${n} echoes used`); $('undo').disabled = !G.echoes.length; $('echo').classList.toggle('off', G.echoes.length >= n);
}
function toast(m) { const t = $('toast'); t.textContent = m; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 2200); }

function rewind() { Sound.back(); G.ghost = null; G.rt = G.s.t; G.rv = Math.max(4, G.s.t / (calm ? 1 : 26)); }
function pushEcho(died) { G.echoes.push({ fr: G.rec.slice(), ev: G.ev, died }); Sound.save(G.echoes.length); buzz(20); ui(); }
function saveEcho() {
  if (!live()) return; Sound.boot();
  if (G.echoes.length >= G.L.echoes) { Sound.no(); return toast('No echoes left. Remove one to make room.'); }
  if (E.muted(G.L, G.s)) { Sound.no(); return toast('Moss is too soft for an echo. Move out of it first.'); }
  if (G.s.t < 6) return;
  burst(G.s.x + .35, G.s.y + .43, Art.TINT[G.echoes.length % 4], 0, true); pushEcho(''); rewind();
}
function undo() { if (!live() || !G.echoes.length) return; G.echoes.pop(); ui(); rewind(); }
function retry() { if (live()) rewind(); }
const live = () => G && screen === 'game' && !paused && G.rt == null && !G.gone && !G.s.won;

function died() {
  const s = G.s, moss = E.muted(G.L, s), room = G.echoes.length < G.L.echoes; G.tries++;
  s.dead === 'beam' ? Sound.zap() : Sound.hurt(); buzz(60); burst(s.x + .35, Math.min(12.5, s.y + .4), '#ffd23f', 12);
  if (s.dead === 'fall') toast('Falling leaves no echo.');
  else if (!room) toast('No echoes left, so that run was not saved.');
  else if (moss) toast('Moss keeps no echo.');
  else pushEcho(s.dead);
  G.gone = true; G.wait = 26;
}
function win() {
  Sound.bell(392); setTimeout(() => Sound.bell(523, .16), 260); buzz([30, 40, 60]); for (let k = 0; k < 4; k++) setTimeout(() => G && burst(G.L.exit[0] + .5, G.L.exit[1] + .4, '#fff', 0, true), k * 160);
  const got = 1 | (G.echoes.length <= G.L.def.par ? 2 : 0) | (G.s.shard ? 4 : 0); save.done[G.i] = (save.done[G.i] || 0) | got; keep(); if (ads) ads.roundOver(); const mine = G; setTimeout(() => { if (G === mine && screen === 'game') winSheet(got); }, 900);
}
function burst(x, y, col, n, ring) { if (ring) G.parts.push({ x, y, r: .3, col, ring: 1, vx: 0, vy: 0, life: 1 }); for (let i = 0; i < n; i++) { const a = Math.random() * 6.3, v = 1 + Math.random() * 3; G.parts.push({ x, y, r: .05 + Math.random() * .09, col, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 2, life: 1 }); } }

function tick() {
  const { s, L } = G;
  for (const p of G.parts) { p.x += p.vx / 60; p.y += p.vy / 60; if (p.ring) p.r += .05; else p.vy += .12; p.life -= p.ring ? .025 : .03; } G.parts = G.parts.filter(p => p.life > 0); G.sq *= .82;
  if (G.rt != null) { G.rt -= G.rv; if (G.rt <= 0) run(); else G.rt = Math.floor(G.rt); return; }
  if (G.gone) { if (--G.wait <= 0) rewind(); return; }
  if (s.won) return;
  if (!G.begun && !held.l && !held.r && !held.j && !G.echoes.length && !G.ghost) return; G.begun = true;
  const g0 = s.ground, vy0 = s.vy, m0 = s.mask, st0 = s.shard, inp = { l: held.l && !held.r, r: held.r && !held.l, j: held.j };
  E.step(L, s, G.echoes, inp); if (s.t < E.CAP) G.rec.push(s.x, s.y); if (G.ghost) G.ghost.t++;
  if (s.stomp >= 0) { G.ev[s.t] = s.stomp; Sound.stomp(); burst(s.x + .35, s.y + 1, '#8a5cf0', 10); buzz(25); }
  if (inp.l) G.face = -1; if (inp.r) G.face = 1;
  if (s.jumped) { Sound.jump(); G.sq = -.16; }
  if (s.ground && !g0 && vy0 > 4) { G.sq = .2; Sound.land(); burst(s.x + .35, s.y + .85, G.P.lip, 4); }
  if (s.mask !== m0) Sound.plate(s.mask > m0);
  if (s.shard && !st0) { Sound.star(); burst(s.x + .35, s.y + .3, '#fff27a', 14); buzz(15); }
  // echoes sing their own jumps
  G.echoes.forEach((e, i) => { const t = s.t, y = k => E.ey(e, k); if (t > 2 && y(t - 1) - y(t) > .18 && y(t - 2) - y(t - 1) < .05) Sound.jump(i + 1); });
  if (G.i === 1) $('echo').classList.toggle('ask', !G.echoes.length && !!s.mask); else $('echo').classList.remove('ask');
  if (s.dead) died(); else if (s.won) win();
}

// one worked solution, replayed as a white ghost
function hint() {
  const sol = LEVELS[G.i].sol, k = Math.min(G.echoes.length, sol.length - 1), es = []; let fr;
  for (let r = 0; r <= k; r++) { const s = E.start(G.L), ev = {}; fr = [s.x, s.y]; for (let q = 0; q < sol[r].length; q += 2) for (let n = 0; n < sol[r][q + 1] && !s.dead && !s.won; n++) { const c = sol[r][q]; E.step(G.L, s, es, { l: c & 1, r: c & 2, j: c & 4 }); fr.push(s.x, s.y); if (s.stomp >= 0) ev[s.t] = s.stomp; } if (r < k) es.push({ fr, ev, died: s.dead }); }
  if (k) G.echoes = es; closeSheet(); run(); G.ghost = { fr, t: 0, last: k === sol.length - 1 }; G.begun = true;
  toast(G.ghost.last ? 'Follow the white bell home.' : `Copy the white bell, then leave echo ${k + 1} at the rings.`);
}

/* ---------- dialogs ---------- */
const STAR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l2.8 5.8 6.2.9-4.500 4.400 1.100 6.300L12 17.400 6.400 20.400l1.100-6.300L3 9.700l6.200-.9z"/></svg>';
function sheet(title, stars, text, btns) {
  paused = true; held.l = held.r = held.j = 0; paintPad(); $('shTitle').textContent = title; $('shText').textContent = text || ''; $('shStars').innerHTML = stars.map(([on, t]) => `<li class="${on ? 'on' : ''}">${STAR}${t}</li>`).join('');
  const b = $('shBtns'); b.textContent = ''; let row; for (const [label, fn, cls] of btns) { const e = document.createElement('button'); e.textContent = label; if (cls === 'go') e.className = 'go'; e.onclick = fn; if (cls === 'half') { if (!row) { row = document.createElement('div'); row.className = 'two'; b.append(row); } row.append(e); } else { row = null; b.append(e); } }
  $('sheet').hidden = false; b.querySelector('button').focus({ preventScroll: true });
}
function closeSheet() { $('sheet').hidden = true; paused = false; }
const par = n => n === 0 ? 'Finish without an echo' : `Finish with ${n} echo${n > 1 ? 'es' : ''} or fewer`;
function winSheet(got) {
  const lastOne = G.i === LEVELS.length - 1, all = got === 7;
  sheet(lastOne ? 'The canyon rings!' : all ? 'Perfect ring!' : 'Level complete', [[got & 1, 'Ring the bell'], [got & 2, par(G.L.def.par)], [got & 4, 'Bring the star home']], lastOne ? 'You finished every level. The stars you missed are waiting in the level list.' : '',
    [lastOne ? ['Choose a level', () => onward(() => go('levels')), 'go'] : ['Next level', () => onward(() => load(G.i + 1)), 'go'], ['Play again', () => onward(() => load(G.i)), 'half'], ['Levels', () => onward(() => go('levels')), 'half']]);
}
const showMe = () => G.echoes.length ? 'Show me the next run' : 'Show me the first run';
const needsHint = () => shop && !save.hinted.includes(G.i); // in the app, a hint opens one level's solution for good
function pause() {
  if (!G || screen !== 'game' || G.s.won) return; const v = save.done[G.i] || 0;
  sheet(G.L.def.name, [[v & 1, 'Ring the bell'], [v & 2, par(G.L.def.par)], [v & 4, 'Bring the star home']], '', [['Keep playing', closeSheet, 'go'],
    ...(needsHint() ? [] : [[showMe(), hint]]), ['Clear echoes', () => { G.echoes = []; closeSheet(); G.ghost = null; run(); }, 'half'], ['Levels', () => go('levels'), 'half'],
    [save.sound ? 'Sound on' : 'Sound off', e => { save.sound = !save.sound; Sound.set({ on: save.sound }); keep(); e.target.textContent = save.sound ? 'Sound on' : 'Sound off'; }, 'half'], [save.music ? 'Music on' : 'Music off', e => { save.music = !save.music; Sound.set({ music: save.music }); keep(); e.target.textContent = save.music ? 'Music on' : 'Music off'; }, 'half']]);
  if (needsHint()) { const box = document.createElement('div'), n = G.i; box.id = 'shHelp'; $('shBtns').firstChild.after(box); shop.offer(box, showMe(), () => { save.hinted.push(n); keep(); hint(); }); }
}

/* ---------- controls ---------- */
function paintPad() { for (const i of $('pad').children) i.classList.toggle('on', !!held[i.dataset.d]); $('jump').classList.toggle('on', !!held.j); }
let padId = null; const pad = $('pad');
const steer = e => { const r = pad.getBoundingClientRect(), right = e.clientX > r.left + r.width / 2 + 3; held.l = right ? 0 : 1; held.r = right ? 1 : 0; paintPad(); };
pad.addEventListener('pointerdown', e => { e.preventDefault(); Sound.boot(); padId = e.pointerId; try { pad.setPointerCapture(padId); } catch (x) {} steer(e); });
pad.addEventListener('pointermove', e => { if (e.pointerId === padId) steer(e); });
for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) pad.addEventListener(n, e => { if (e.pointerId === padId) { padId = null; held.l = held.r = 0; paintPad(); } });
const jb = $('jump'); jb.addEventListener('pointerdown', e => { e.preventDefault(); Sound.boot(); held.j = 1; try { jb.setPointerCapture(e.pointerId); } catch (x) {} paintPad(); });
for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) jb.addEventListener(n, () => { held.j = 0; paintPad(); });
$('echo').addEventListener('pointerdown', e => { e.preventDefault(); saveEcho(); });
$('echo').addEventListener('click', e => { if (e.detail === 0) saveEcho(); });
const KEYS = { ArrowLeft: 'l', KeyA: 'l', ArrowRight: 'r', KeyD: 'r', ArrowUp: 'j', KeyW: 'j', Space: 'j' };
addEventListener('keydown', e => { if (screen !== 'game' || !$('sheet').hidden) { if (e.code === 'Escape' && !$('sheet').hidden && !G.s.won) closeSheet(); return; } const k = KEYS[e.code]; if (k) { held[k] = 1; paintPad(); e.preventDefault(); Sound.boot(); } if (e.repeat) return; if (e.code === 'KeyE') saveEcho(); if (e.code === 'KeyR') retry(); if (e.code === 'KeyZ') undo(); if (e.code === 'Escape') pause(); });
addEventListener('keyup', e => { const k = KEYS[e.code]; if (k) { held[k] = 0; paintPad(); } });
addEventListener('blur', () => { held.l = held.r = held.j = 0; paintPad(); });
document.addEventListener('visibilitychange', () => { if (document.hidden && live() && G.begun) pause(); });
document.addEventListener('contextmenu', e => e.preventDefault());
document.addEventListener('gesturestart', e => e.preventDefault()); document.addEventListener('dblclick', e => e.preventDefault());
$('game').addEventListener('touchmove', e => e.preventDefault(), { passive: false });
$('menuBtn').onclick = pause; $('undo').onclick = undo; $('retry').onclick = retry;
$('play').onclick = () => load(Math.min(frontier(), LEVELS.length - 1)); $('toLevels').onclick = () => { Sound.boot(); go('levels'); };
document.querySelectorAll('[data-go]').forEach(b => b.onclick = () => go(b.dataset.go));

/* ---------- drawing loop ---------- */
const cv = $('view'), cx = cv.getContext('2d'); let u = 30, dpr = 1;
function fit() {
  if (!G || screen !== 'game') return; const g = $('game').getBoundingClientRect(), wide = g.width > g.height && g.height <= 560; let w, h;
  if (wide) { w = g.width - 380; h = g.height; } else { const top = $('tip').getBoundingClientRect().bottom - g.top, keys = $('keys').offsetHeight; w = Math.min(g.width, 640); h = g.height - top - keys - 150; }
  u = Math.max(14, Math.min(w / E.W, h / E.H)); dpr = Math.min(3, devicePixelRatio || 1); cv.style.width = u * E.W + 'px'; cv.style.height = u * E.H + 'px'; cv.width = Math.round(u * E.W * dpr); cv.height = Math.round(u * E.H * dpr); G.bg = Art.backdrop(G.L, G.P, u, dpr);
}
addEventListener('resize', fit); if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);
function loop(now) {
  const dt = Math.min(.1, (now - last) / 1000 || 0); last = now; time += dt;
  if (screen === 'home') Art.poster($('poster'), calm ? 1 : time);
  if (screen === 'game' && G && G.bg) { if (!paused) { acc += dt; while (acc >= 1 / 60) { acc -= 1 / 60; tick(); } } G.time = time; cx.setTransform(dpr, 0, 0, dpr, 0, 0); Art.frame(cx, G, u); }
  requestAnimationFrame(loop);
}
if (shop) { shop.start({ state: save.shop, keep }); ads.hush = q => Sound.set({ on: save.sound && !q, music: save.music && !q }); }
go('home'); requestAnimationFrame(loop);
window.EJ = { get G() { return G; }, load, held, tick, saveEcho, go, freeze(v) { paused = v; } }; // used by tools/test.js
})();
