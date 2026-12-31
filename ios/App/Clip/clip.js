// The Echo Jump demo: two levels of the game. The first teaches the echo, the second makes you your own step.
// The rules come from site/engine.js, the levels from site/levels.js and the drawings from site/art.js.
{
const PICK = [1, 4], INK = '#3a0d25', PAD = 176, calm = matchMedia('(prefers-reduced-motion:reduce)').matches; // PICK: levels 2 and 5
const ROCK = Art.WORLDS[0];
let W = 0, H = 0, u = 30, OX = 0, top = 0, rows = 10, clock = 0, last = 0, debt = 0, G = null, shown = '', later = [];
const held = { l: 0, r: 0, j: 0 };
const after = (t, f) => { const mine = G; later.push({ t, f: () => G === mine && f() }); };
const tone = (f, to, len, vol, at = 0, type = 'triangle') => native.tone(f, to || f, len, type, vol, at);
const note = (n, base) => base * 2 ** (([0, 2, 4, 7, 9][n % 5] + 12 * Math.floor(n / 5)) / 12);
const bell = (f, at = 0) => [1, 2, 2.76, 5.4].forEach((m, i) => tone(f * m, 0, 1.6 / (i + 1), .2 / (i + 1.4), at, 'sine'));

function load(stage) {
  const def = LEVELS[PICK[stage]], L = Echo.parse(def); later = [];
  G = { stage, def, L, P: ROCK, echoes: [], time: 0, parts: [], doorA: L.doors.map(() => 0), face: 1, sq: 0, rt: null, ghost: null, tries: 0, note: '', bg: null };
  run(); fit(); tell();
}
function run() { G.s = Echo.start(G.L); G.rec = [G.s.x, G.s.y]; G.ev = {}; G.rt = null; G.gone = false; G.wait = 0; if (G.ghost) G.ghost.t = 0; }
const live = () => G.rt == null && !G.gone && !G.s.won && !G.end;
function rewind() { tone(700, 220, .3, .06, 0, 'sine'); G.ghost = null; G.rt = G.s.t; G.rv = Math.max(4, G.s.t / (calm ? 1 : 26)); }
function echo() {
  if (!live() || G.s.t < 6) return;
  if (G.echoes.length >= G.L.echoes) G.echoes.shift(); // the demo has no undo button, so the oldest echo makes room
  burst(G.s.x + .35, G.s.y + .43, Art.TINT[G.echoes.length % 4], 0, true);
  G.echoes.push({ fr: G.rec.slice(), ev: G.ev }); [0, 1, 2].forEach(i => tone(note(G.echoes.length * 2 + 5, 330), 0, .3, .2 / (i + 1), i * .1, 'sine')); native.buzz('heavy');
  if (G.echoes.length > 1) G.tries++; rewind(); tell();
}
function died() {
  const s = G.s; G.tries++; tone(330, 110, .25, .2); native.buzz('error'); burst(s.x + .35, Math.min(12.5, s.y + .4), '#ffd23f', 12); G.gone = true; G.wait = 26; tell();
}
function win() {
  bell(392); bell(523, .26); native.buzz('success'); const e = G.L.exit;
  for (let k = 0; k < 4; k++) after(k * .16, () => burst(e[0] + .5, e[1] + .4, '#fff', 0, true));
  after(1.3, () => { if (!G.stage) return load(1); G.end = true; tell(); });
}
function burst(x, y, col, n, ring) {
  if (ring) G.parts.push({ x, y, r: .3, col, ring: 1, vx: 0, vy: 0, life: 1 });
  if (!calm) for (let i = 0; i < n; i++) { const a = Math.random() * 6.3, v = 1 + Math.random() * 3; G.parts.push({ x, y, r: .05 + Math.random() * .09, col, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 2, life: 1 }); }
}
function tick() {
  const { s, L } = G;
  for (const p of G.parts) { p.x += p.vx / 60; p.y += p.vy / 60; if (p.ring) p.r += .05; else p.vy += .12; p.life -= p.ring ? .025 : .03; } G.parts = G.parts.filter(p => p.life > 0); G.sq *= .82;
  if (G.rt != null) { G.rt -= G.rv; if (G.rt <= 0) { run(); tell(); } else G.rt = Math.floor(G.rt); return; }
  if (G.gone) { if (--G.wait <= 0) rewind(); return; }
  if (s.won || s.t >= Echo.CAP) return;
  if (!G.begun && !held.l && !held.r && !held.j) return; G.begun = true;
  const g0 = s.ground, vy0 = s.vy, m0 = s.mask, st0 = s.shard, inp = { l: held.l && !held.r, r: held.r && !held.l, j: held.j };
  Echo.step(L, s, G.echoes, inp); G.rec.push(s.x, s.y); if (G.ghost) G.ghost.t++;
  if (inp.l) G.face = -1; if (inp.r) G.face = 1;
  if (s.jumped) { tone(330, 620, .13, .13); G.sq = -.16; }
  if (s.ground && !g0 && vy0 > 4) { G.sq = .2; tone(140, 80, .07, .12); burst(s.x + .35, s.y + .85, G.P.lip, 4); }
  if (s.mask !== m0) { tone(s.mask > m0 ? 520 : 390, 0, .06, .1, 0, 'square'); tell(); }
  if (s.shard && !st0) { [0, 2, 4, 7].forEach((n, i) => tone(note(n + 5, 392), 0, .25, .13, i * .06, 'sine')); burst(s.x + .35, s.y + .3, '#fff27a', 14); native.buzz('light'); }
  G.echoes.forEach((e, i) => { const t = s.t, y = k => Echo.ey(e, k); if (t > 2 && y(t - 1) - y(t) > .18 && y(t - 2) - y(t - 1) < .05) tone(note(i * 2 + 2, 440), note(i * 2 + 2, 660), .13, .05); });
  if (s.dead) died(); else if (s.won) { win(); tell(); }
}
function solution() { // the runs of a checked solution, up to the next one the player needs
  const sol = G.def.sol, k = Math.min(G.echoes.length, sol.length - 1), es = []; let fr;
  for (let r = 0; r <= k; r++) {
    const s = Echo.start(G.L), ev = {}; fr = [s.x, s.y];
    for (let q = 0; q < sol[r].length; q += 2) for (let n = 0; n < sol[r][q + 1] && !s.dead && !s.won; n++) { const c = sol[r][q]; Echo.step(G.L, s, es, { l: c & 1, r: c & 2, j: c & 4 }); fr.push(s.x, s.y); }
    if (r < k) es.push({ fr, ev });
  }
  return { es, fr, last: k === sol.length - 1 };
}
function hint() { if (!live()) return; const { es, fr, last } = solution(); G.echoes = es; G.shown = true; run(); G.ghost = { fr, t: 0, last }; G.begun = true; tell(); }

// ---- words
const holds = () => G.echoes.some(e => { const x = e.fr[e.fr.length - 2] + .35; return G.L.plates.some(p => x > p.x && x < p.x + 1); });
function advice() {
  if (G.s.won) return G.stage ? 'You were your own step.' : 'You held the door for yourself.';
  if (G.ghost) return G.ghost.last ? 'Follow the white bell home.' : 'Copy the white bell, then press Echo at the rings.';
  if (!G.stage) return holds() ? 'Your past self holds the door. Run to the big bell!' : G.s.mask ? 'Now press Echo. Your past self will stay on the plate.' : G.echoes.length ? 'That echo missed the plate. Stand on it, then press Echo.' : 'The door is shut. Stand on the round plate.';
  return G.echoes.length ? 'Jump onto your echo, then jump again.' : 'Too far for one jump. Jump, and press Echo in the air to leave a step.';
}
const wantsHelp = () => G.tries >= 2 && !G.ghost && live();
function tell() {
  const n = G.L.echoes, s = { left: String(G.stage + 1), leftText: 'of 2 levels', right: `${G.echoes.length} of ${n} echoes`, tip: advice() };
  s.buttons = Object.entries(keys()).map(([id, k]) => ({ id, label: k.label, x: k.x, y: k.y, w: k.w, h: k.h }));
  if (wantsHelp()) s.buttons.push({ id: 'help', label: 'Show me', ...helpSpot() });
  if (G.end) {
    const tidy = G.echoes.length <= G.def.par;
    s.end = { title: 'Bell rung!', stars: 1 + (tidy ? 1 : 0) + (G.s.shard ? 1 : 0), line: G.s.shard ? 'You even caught the star.' : 'The star above the pit is still waiting.',
      pitch: 'The full game has 20 levels in four worlds, with lifts, beams and echoes that carry you.', share: 'I had to jump on my past self to win this. Can you do it?' };
  }
  const text = JSON.stringify(s); if (text !== shown) native.ui(shown = text);
}

// ---- drawing
function keys() {
  const y = H - PAD + 14, h = PAD - 22, side = Math.min(140, W * .355), mid = W - side * 2 - 20;
  return { left: { label: 'Left', x: 0, y: y + 36, w: side / 2, h: h - 36 }, right: { label: 'Right', x: side / 2, y: y + 36, w: side / 2, h: h - 36 },
    echo: { label: 'Echo', x: side + 10, y, w: mid, h: h * .72 }, jump: { label: 'Jump', x: W - side, y: y + 36, w: side, h: h - 36 } };
}
const helpSpot = () => ({ x: W / 2 - 60, y: 12, w: 120, h: 44 });
function resize(w, h) { W = w; H = h; if (G) { fit(); tell(); } else load(0); }
function fit() {
  if (!W) return; const used = G.def.map.length + 2;
  u = Math.min(W / Echo.W, (H - PAD) / used); rows = Math.min(Echo.H, (H - PAD) / u); OX = (W - u * Echo.W) / 2; top = (Echo.H - rows) * u;
  G.bg = Art.backdrop(G.L, G.P, u, 1);
}
function draw(g) {
  g.save(); g.beginPath(); g.roundRect(OX, 0, u * Echo.W, rows * u, 18); g.clip();
  g.translate(OX, -top); G.time = calm ? 1 : clock; Art.frame(g, G, u); g.restore();
  const k = keys(), pad = { x: 0, y: k.left.y, w: k.left.w * 2, h: k.left.h };
  key(g, pad, 34, held.l || held.r); key(g, k.jump, 34, held.j);
  g.fillStyle = '#ffffff30'; for (const [on, q] of [[held.l, k.left], [held.r, k.right]]) if (on) { g.beginPath(); g.roundRect(q.x + 6, q.y + 6, q.w - 12, q.h - 12, 26); g.fill(); }
  arrow(g, k.left, Math.PI); arrow(g, k.right, 0); arrow(g, k.jump, -Math.PI / 2);
  const e = k.echo, ask = G.stage === 0 && G.s.mask && !holds() && live() || G.ghost && !G.ghost.last && G.ghost.t >= G.ghost.fr.length / 2, cx = e.x + e.w / 2, cy = e.y + e.h / 2, s = Math.min(e.w, e.h) * (ask && !calm ? 1.04 + Math.sin(clock * 9) * .05 : 1);
  g.fillStyle = '#d9912b'; bellShape(g, cx, cy + 6, s); g.fillStyle = ask ? '#fff3c4' : '#ffd23f'; bellShape(g, cx, cy, s);
  g.fillStyle = INK; g.font = `400 ${s * .27}px Bagel Fat One`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('Echo', cx, cy + s * .08);
  if (wantsHelp()) { const q = helpSpot(); g.fillStyle = '#fff'; g.beginPath(); g.roundRect(q.x, q.y, q.w, q.h, 22); g.fill(); g.fillStyle = INK; g.font = '400 20px Bagel Fat One'; g.fillText('Show me', q.x + q.w / 2, q.y + q.h / 2); }
}
function key(g, q, r, on) { g.fillStyle = INK; g.beginPath(); g.roundRect(q.x, q.y + 5, q.w, q.h - 5, r); g.fill(); g.fillStyle = ROCK.deep; g.beginPath(); g.roundRect(q.x, q.y + (on ? 4 : 0), q.w, q.h - 5, r); g.fill(); }
function arrow(g, q, a) { const s = 17; g.save(); g.translate(q.x + q.w / 2, q.y + q.h / 2 - 3); g.rotate(a); g.strokeStyle = '#fff'; g.lineWidth = 8; g.lineCap = g.lineJoin = 'round'; g.beginPath(); g.moveTo(-s * .4, -s * .8); g.lineTo(s * .45, 0); g.lineTo(-s * .4, s * .8); g.stroke(); g.restore(); }
function bellShape(g, x, y, s) { g.beginPath(); g.roundRect(x - s / 2, y - s / 2, s, s, [s * .46, s * .46, s * .2, s * .2]); g.fill(); }

// ---- touch: a thumb can slide between left and right
const fingers = new Map(), inside = (q, x, y, m = 14) => x >= q.x - m && x <= q.x + q.w + m && y >= q.y - m && y <= q.y + q.h + m;
function hold() { held.l = held.r = held.j = 0; for (const f of fingers.values()) if (f.k === 'jump') held.j = 1; else if (f.k === 'pad') held[f.x < keys().right.x ? 'l' : 'r'] = 1; }
function touch(phase, id, x, y) {
  if (phase === 'down') {
    const k = keys();
    if (wantsHelp() && inside(helpSpot(), x, y, 4)) return hint();
    if (inside(k.echo, x, y, 4)) return echo();
    fingers.set(id, { x, k: inside(k.jump, x, y) || y > H - PAD && x > W * .6 ? 'jump' : y > H - PAD ? 'pad' : '' });
  } else if (phase === 'move') { const f = fingers.get(id); if (f) f.x = x; } else fingers.delete(id);
  hold();
}
function act(id) {
  if (id === 'echo') echo(); else if (id === 'help') hint(); else if (id === 'again') load(1);
  else if (['left', 'right', 'jump'].includes(id)) { const k = { left: 'l', right: 'r', jump: 'j' }[id]; held[k] = 1; after(.35, () => { held[k] = 0; }); } // for VoiceOver
}
function step(dt) {
  clock += dt; for (const l of later) l.t -= dt; for (let due; (due = later.findIndex(l => l.t <= 0)) >= 0;) later.splice(due, 1)[0].f();
  const help = wantsHelp(); debt += dt; while (debt >= 1 / 60 - 1e-6) { debt -= 1 / 60; tick(); } if (help !== wantsHelp()) tell();
}
globalThis.Clip = {
  resize, frame(now) { const dt = Math.min(.1, Math.max(0, now - last)); last = now; step(dt); return record(W, H, draw); },
  touch, act, draw, step, get G() { return G; }, test: { held, echo, load }
};
}
