// All drawing. Nothing here affects the rules.
const Art = (() => {
  const E = Echo, W = E.W, H = E.H, TAU = Math.PI * 2;
  const WORLDS = [
    { name: 'Morning canyon', sky: ['#6fd6d0', '#e9f7c4'], far: ['#4fb9b8', '#2f9a9f'], sun: '#fffbe0', rock: '#b02f5b', deep: '#7e1c44', lip: '#ff8f5e', band: ['#c64064', '#9a2450'] },
    { name: 'Noon terraces', sky: ['#38b0ee', '#c8f0ff'], far: ['#2c93d6', '#1f77bd'], sun: '#ffffff', rock: '#d9542b', deep: '#8e2d18', lip: '#ffcf52', band: ['#ea6d3a', '#bd4322'] },
    { name: 'Dusk mines', sky: ['#7a2f7e', '#ff9d6b'], far: ['#8f3f86', '#5f2a70'], sun: '#ffe08a', rock: '#3d2c74', deep: '#241850', lip: '#9b86ff', band: ['#4b3889', '#322361'] },
    { name: 'Starlit summit', sky: ['#132060', '#3d6bc4'], far: ['#27479a', '#1b3480'], sun: '#eaf4ff', rock: '#19716f', deep: '#0c4448', lip: '#8df2c0', band: ['#22857f', '#135c5e'] },
  ];
  const TINT = ['#c9fff1', '#ffc4e6', '#d9ccff', '#ffe0b0'], INK = '#3a0d25';
  const LINK = { a: '#ff5fa2', b: '#3fd0ff', c: '#b6f04a' };
  const rnd = n => { const x = Math.sin(n * 127.1) * 43758.5453; return x - Math.floor(x); };

  function sky(c, w, h, P, at = [.72, .3]) {
    const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, P.sky[0]); g.addColorStop(1, P.sky[1]); c.fillStyle = g; c.fillRect(0, 0, w, h);
    const sx = w * at[0], sy = h * at[1], r = Math.min(w, h) * .11;
    c.strokeStyle = P.sun; for (let i = 1; i < 6; i++) { c.globalAlpha = .34 - i * .055; c.lineWidth = r * .22; c.beginPath(); c.arc(sx, sy, r * (1 + i * .85), 0, TAU); c.stroke(); }
    c.globalAlpha = 1; c.fillStyle = P.sun; c.beginPath(); c.arc(sx, sy, r, 0, TAU); c.fill();
    if (P === WORLDS[3]) for (let i = 0; i < 40; i++) { c.globalAlpha = .4 + rnd(i) * .6; c.fillRect(rnd(i + 50) * w, rnd(i + 90) * h * .6, 2, 2); }
    c.globalAlpha = 1;
    P.far.forEach((col, k) => {
      c.fillStyle = col; c.beginPath(); c.moveTo(0, h); const n = 5 + k * 2, sw = w / n;
      for (let i = -1; i <= n; i++) { const top = h * (.5 + k * .17 + rnd(i * 3 + k * 17 + P.name.length) * .2), x = i * sw + sw * .3 * rnd(i + k); c.lineTo(x, h * (.72 + k * .12)); c.lineTo(x + sw * .14, top); c.lineTo(x + sw * .8, top); c.lineTo(x + sw * .95, h * (.72 + k * .12)); }
      c.lineTo(w, h); c.fill();
    });
  }
  // rock with rounded corners, strata and a bright lip
  function rock(c, u, P, solid, cols, rows) {
    const o = document.createElement('canvas'); o.width = c.canvas.width; o.height = c.canvas.height; const r = o.getContext('2d');
    r.setTransform(c.getTransform()); r.fillStyle = P.rock;
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) if (solid(x, y)) {
      const n = !solid(x, y - 1), s = !solid(x, y + 1), a = !solid(x - 1, y), b = !solid(x + 1, y), q = u * .26, e = .6;
      r.beginPath(); r.roundRect(x * u - (a ? 0 : e), y * u - (n ? 0 : e), u + (a ? 0 : e) + (b ? 0 : e), u + (n ? 0 : e) + (s ? 0 : e), [n && a ? q : 0, n && b ? q : 0, s && b ? q : 0, s && a ? q : 0]); r.fill();
    }
    r.globalCompositeOperation = 'source-atop';
    for (let i = 0; i < rows * 1.4; i++) {
      const y = i * u * .74 + u * .5, th = u * (.12 + rnd(i) * .2); r.fillStyle = P.band[i % 2]; r.beginPath(); r.moveTo(0, y);
      for (let x = 0; x <= cols; x += .5) r.lineTo(x * u, y + Math.sin(x * .9 + i * 2) * u * .1); for (let x = cols; x >= 0; x -= .5) r.lineTo(x * u, y + th + Math.sin(x * .7 + i) * u * .1); r.fill();
    }
    r.fillStyle = P.lip;
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) if (solid(x, y) && !solid(x, y - 1)) {
      r.fillRect(x * u - .5, y * u, u + 1, u * .15);
      for (let k = 0; k < 3; k++) { const w = u / 3; r.beginPath(); r.ellipse(x * u + w * (k + .5), y * u + u * .14, w * .52, u * (.06 + rnd(x * 7 + y * 3 + k) * .12), 0, 0, TAU); r.fill(); }
    }
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(o, 0, 0); c.restore();
  }

  // The hero: a small walking bell. (x, y) is between the feet.
  const BELL = new Path2D('M-.35-.1C-.24-.24-.29-.42-.25-.55C-.2-.8 .2-.8 .25-.55C.29-.42 .24-.24 .35-.1Z');
  function ding(c, x, y, u, o = {}) {
    c.save(); c.translate(x, y); c.scale(u, u); if (o.tilt) { c.translate(0, -.4); c.rotate(o.tilt); c.translate(0, .4); }
    const q = o.sq || 0; c.scale(1 + q, 1 - q); if (o.alpha) c.globalAlpha = o.alpha;
    const col = o.col || '#ffd23f', sh = o.shade || '#e89a2c', f = o.face || 1, step = Math.sin((o.run || 0) * 14) * (o.run ? .09 : 0);
    c.fillStyle = INK; for (const s of [-1, 1]) { c.beginPath(); c.ellipse(s * .15 + step * s, -.05 - Math.max(0, step * s) * .8, .1, .06, 0, 0, TAU); c.fill(); }
    c.lineWidth = .06; c.strokeStyle = INK; c.lineJoin = 'round';
    c.beginPath(); c.arc(0, -.8, .055, 0, TAU); c.stroke();
    c.fillStyle = col; c.fill(BELL); c.save(); c.clip(BELL); c.fillStyle = sh; c.fillRect(-.4, -.21, .8, .07); c.beginPath(); c.ellipse(-f * .32, -.4, .16, .5, 0, 0, TAU); c.fill(); c.restore(); c.stroke(BELL);
    const ex = f * .06;
    if (o.shut) { c.lineWidth = .045; for (const s of [-1, 1]) { c.beginPath(); c.arc(ex + s * .1, -.46, .045, .2, Math.PI - .2); c.stroke(); } }
    else { for (const s of [-1, 1]) { c.fillStyle = INK; c.beginPath(); c.ellipse(ex + s * .1, -.47, .045, o.blink ? .01 : .075, 0, 0, TAU); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(ex + s * .1 + .015, -.5, .018, 0, TAU); c.fill(); } }
    c.restore();
  }
  function rings(c, x, y, r, col, n, a) { c.strokeStyle = col; for (let i = 0; i < n; i++) { c.globalAlpha = a * (1 - i / n); c.beginPath(); c.arc(x, y, r * (1 + i * .45), 0, TAU); c.stroke(); } c.globalAlpha = 1; }
  function star(c, x, y, r, col) { c.beginPath(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - Math.PI / 2, q = i % 2 ? r * .52 : r; c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } c.closePath(); c.fillStyle = col; c.fill(); c.stroke(); }
  function sign(c, k, x, y, r) { c.beginPath(); if (k === 'a') c.arc(x, y, r, 0, TAU); else if (k === 'b') c.rect(x - r * .85, y - r * .85, r * 1.7, r * 1.7); else { c.moveTo(x, y - r); c.lineTo(x + r, y + r * .8); c.lineTo(x - r, y + r * .8); } c.fill(); }
  function bigBell(c, x, y, u, swing) {
    c.save(); c.translate(x, y); c.scale(u, u); c.lineJoin = 'round'; c.lineCap = 'round';
    c.strokeStyle = INK; c.lineWidth = .17; c.beginPath(); c.moveTo(-.41, 0); c.lineTo(-.41, -1.28); c.lineTo(.41, -1.28); c.lineTo(.41, 0); c.stroke();
    c.strokeStyle = '#fff'; c.lineWidth = .07; c.stroke();
    c.translate(0, -1.2); c.rotate(swing); c.scale(.82, .9); c.fillStyle = INK; c.beginPath(); c.arc(-swing * .3, .88, .1, 0, TAU); c.fill();
    c.fillStyle = '#fff3c4'; c.strokeStyle = INK; c.lineWidth = .06; c.beginPath(); c.moveTo(-.42, .84); c.bezierCurveTo(-.26, .6, -.36, .1, 0, .08); c.bezierCurveTo(.36, .1, .26, .6, .42, .84); c.closePath(); c.fill(); c.stroke();
    c.strokeStyle = '#ffb02e'; c.lineWidth = .08; c.beginPath(); c.moveTo(-.25, .62); c.lineTo(.25, .62); c.stroke(); c.restore();
  }

  function backdrop(L, P, u, dpr) {
    const cv = document.createElement('canvas'); cv.width = W * u * dpr; cv.height = H * u * dpr; const c = cv.getContext('2d'); c.scale(dpr, dpr);
    sky(c, W * u, H * u, P);
    L.moss.forEach((m, i) => { if (!m) return; const x = i % W, y = Math.floor(i / W); c.fillStyle = 'rgba(38,140,70,.42)'; c.fillRect(x * u, y * u, u + .5, u + .5); });
    L.moss.forEach((m, i) => { if (!m) return; const x = i % W, y = Math.floor(i / W); for (let k = 0; k < 4; k++) { c.fillStyle = k % 2 ? 'rgba(150,230,110,.55)' : 'rgba(30,110,60,.5)'; c.beginPath(); c.arc((x + rnd(i * 4 + k)) * u, (y + rnd(i * 9 + k)) * u, u * (.05 + rnd(i + k) * .08), 0, TAU); c.fill(); }
      if (!L.moss[i + W]) for (let k = 0; k < 5; k++) { c.fillStyle = 'rgba(38,140,70,.6)'; c.beginPath(); c.ellipse((x + .1 + k * .2) * u, (y + 1) * u, u * .1, u * (.08 + rnd(i + k) * .16), 0, 0, TAU); c.fill(); } });
    rock(c, u, P, (x, y) => x < 0 || x >= W ? L.solid[Math.min(H - 1, Math.max(0, y)) * W + Math.max(0, Math.min(W - 1, x))] : y >= H ? !!L.solid[(H - 1) * W + x] : y < 0 ? true : L.solid[y * W + x], W, H);
    L.one.forEach((m, i) => { if (!m) return; const x = i % W, y = Math.floor(i / W); c.fillStyle = P.deep; c.fillRect(x * u, y * u + u * .1, u, u * .16); c.fillStyle = P.lip; c.fillRect(x * u, y * u, u, u * .15); });
    c.lineJoin = 'round'; for (const [x, y] of L.spikes) for (let k = 0; k < 3; k++) { c.beginPath(); c.moveTo((x + k / 3) * u, (y + 1) * u); c.lineTo((x + k / 3 + 1 / 6) * u, (y + .36) * u); c.lineTo((x + (k + 1) / 3) * u, (y + 1) * u); c.closePath(); c.fillStyle = k % 2 ? '#e6eef5' : '#fff'; c.fill(); c.strokeStyle = INK; c.lineWidth = u * .05; c.stroke(); }
    return cv;
  }

  function frame(c, G, u) {
    const { L, s, echoes, P, time } = G, px = v => v * u, ti = G.rt == null ? s.t : G.rt;
    c.drawImage(G.bg, 0, 0, W * u, H * u);
    const linkOn = b => s.mask & b;
    // doors
    L.doors.forEach((d, i) => {
      const open = (s.mask | s.stay) & d.b ? 1 : 0; G.doorA[i] += (open - G.doorA[i]) * .3; const a = G.doorA[i], h = 1 - a * .86;
      c.fillStyle = INK; c.fillRect(px(d.x + .12), px(d.y), px(.76), px(h)); c.fillStyle = LINK[d.c]; c.fillRect(px(d.x + .19), px(d.y), px(.62), px(Math.max(0, h - .04)));
      if (a < .5) { c.fillStyle = '#fff'; sign(c, d.c, px(d.x + .5), px(d.y + .5), px(.17)); }
    });
    // plates
    for (const p of L.plates) { const on = linkOn(p.b), y = p.y + 1 - (on ? .06 : .17); c.fillStyle = INK; c.beginPath(); c.roundRect(px(p.x + .04), px(y - .04), px(.92), px(p.y + 1.02 - y), px(.08)); c.fill(); c.fillStyle = LINK[p.c]; c.beginPath(); c.roundRect(px(p.x + .1), px(y), px(.8), px(.12), px(.05)); c.fill(); c.fillStyle = '#fff'; sign(c, p.c, px(p.x + .5), px(p.y + 1.32), px(.15)); }
    // lifts
    L.lifts.forEach((l, i) => { const y = s.lifts[i]; c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = px(.05); c.setLineDash([px(.12), px(.16)]); c.beginPath(); c.moveTo(px(l.x + l.w / 2), px(l.y1)); c.lineTo(px(l.x + l.w / 2), px(l.y0)); c.stroke(); c.setLineDash([]);
      c.fillStyle = INK; c.beginPath(); c.roundRect(px(l.x + .02), px(y), px(l.w - .04), px(.36), px(.12)); c.fill(); c.fillStyle = LINK[l.link]; c.beginPath(); c.roundRect(px(l.x + .08), px(y + .05), px(l.w - .16), px(.2), px(.07)); c.fill(); c.fillStyle = '#fff'; sign(c, l.link, px(l.x + l.w / 2), px(y + .15), px(.1)); });
    // star, bell
    c.strokeStyle = INK; c.lineWidth = px(.06); c.lineJoin = 'round';
    if (L.shard && !s.shard) star(c, px(L.shard[0] + .5), px(L.shard[1] + .5 + Math.sin(time * 3) * .06), px(.36), '#fff27a');
    bigBell(c, px(L.exit[0] + .5), px(L.exit[1] + 1), u, s.won ? Math.sin(time * 14) * .5 : Math.sin(time * 1.6) * .05);
    // walkers
    s.wk.forEach(w => { if (!w.on) return; const x = px(w.x + .4), y = px(w.y + .7), k = Math.sin(time * 12) * .06; c.save(); c.translate(x, y); c.scale(u * w.d, u); c.fillStyle = INK; c.beginPath(); c.ellipse(-.18 + k, -.04, .13, .07, 0, 0, TAU); c.ellipse(.18 - k, -.04, .13, .07, 0, 0, TAU); c.fill();
      c.beginPath(); c.moveTo(-.4, -.08); c.lineTo(-.36, -.42); c.lineTo(-.14, -.68); c.lineTo(.2, -.64); c.lineTo(.39, -.36); c.lineTo(.4, -.08); c.closePath(); c.fillStyle = '#8a5cf0'; c.fill(); c.lineWidth = .06; c.stroke(); c.fillStyle = '#fff'; c.beginPath(); c.ellipse(.04, -.36, .09, .1, 0, 0, TAU); c.ellipse(.25, -.36, .08, .1, 0, 0, TAU); c.fill(); c.fillStyle = INK; c.beginPath(); c.arc(.07, -.34, .04, 0, TAU); c.arc(.27, -.34, .04, 0, TAU); c.fill(); c.beginPath(); c.moveTo(-.08, -.52); c.lineTo(.14, -.42); c.moveTo(.36, -.52); c.lineTo(.18, -.42); c.stroke(); c.restore(); });
    // hint: where a worked solution leaves the next echo
    if (G.ghost) { const g = G.ghost, n = g.fr.length / 2, k = Math.min(n - 1, g.t); c.strokeStyle = '#fff'; c.lineWidth = px(.07); c.setLineDash([px(.05), px(.2)]); c.lineCap = 'round'; c.beginPath(); for (let i = 0; i < n; i += 4) c.lineTo(px(g.fr[2 * i] + .35), px(g.fr[2 * i + 1] + .45)); c.stroke(); c.setLineDash([]); ding(c, px(g.fr[2 * k] + .35), px(g.fr[2 * k + 1] + .85), u, { col: '#fff', shade: '#fff', alpha: .75 }); if (k === n - 1 && !g.last) rings(c, px(g.fr[2 * k] + .35), px(g.fr[2 * k + 1] + .43), px(.6), '#fff', 3, .9); c.globalAlpha = 1; }
    // echoes
    echoes.forEach((e, i) => { const n = e.fr.length / 2, k = Math.min(n - 1, Math.max(0, ti)), x = E.ex(e, k), y = E.ey(e, k), pv = E.ex(e, Math.max(0, k - 1)), end = ti >= n - 1 && G.rt == null, vx = x - pv; if (Math.abs(vx) > .01) e.face = Math.sign(vx);
      if (end) { c.lineWidth = px(.045); rings(c, px(x + .35), px(y + .43), px(.56), TINT[i % 4], 2, .75); }
      ding(c, px(x + .35), px(y + .85), u, { col: TINT[i % 4], shade: '#ffffff', alpha: end ? 1 : .82, face: e.face || 1, shut: end, run: !end && Math.abs(vx) > .01 ? time : 0 }); });
    // beams
    for (const b of L.beams) {
      const off = b.b & s.mask, col = b.b ? LINK[String.fromCharCode(97 + Math.log2(b.b))] : '#ff4338', dir = b.d;
      if (!off) { const end = E.beamEnd(L, s, b, echoes, ti), fl = 1 + Math.sin(time * 40) * .12; const line = (w, k) => { c.strokeStyle = k; c.lineWidth = px(w); c.lineCap = 'round'; c.beginPath(); if (dir === 'v') { c.moveTo(px(b.x + .5), px(b.y + .9)); c.lineTo(px(b.x + .5), px(end)); } else { c.moveTo(px(dir === '>' ? b.x + .9 : b.x + .1), px(b.y + .5)); c.lineTo(px(end), px(b.y + .5)); } c.stroke(); };
        c.globalAlpha = .35; line(.42 * fl, col); c.globalAlpha = 1; line(.2, col); line(.08, '#fff'); c.fillStyle = '#fff'; c.beginPath(); c.arc(dir === 'v' ? px(b.x + .5) : px(end), dir === 'v' ? px(end) : px(b.y + .5), px(.13 * fl), 0, TAU); c.fill(); }
      c.fillStyle = INK; c.beginPath(); c.arc(px(b.x + .5), px(b.y + .5), px(.4), 0, TAU); c.fill(); c.fillStyle = off ? '#8a7a86' : col; c.beginPath(); c.arc(px(b.x + .5), px(b.y + .5), px(.27), 0, TAU); c.fill(); if (b.b) { c.fillStyle = '#fff'; sign(c, String.fromCharCode(97 + Math.log2(b.b)), px(b.x + .5), px(b.y + .5), px(.12)); }
    }
    // hero
    if (G.rt != null) { const k = Math.max(0, Math.min(G.rec.length / 2 - 1, G.rt)); ding(c, px(G.rec[2 * k] + .35), px(G.rec[2 * k + 1] + .85), u, { alpha: .8 }); }
    else if (!G.gone) ding(c, px(s.x + .35), px(s.y + .85), u, { face: G.face, sq: G.sq, run: s.ground && Math.abs(s.vx) > .5 ? time : 0, blink: time % 3.1 < .1, tilt: s.ground ? 0 : s.vx * .025 });
    for (const p of G.parts) { c.globalAlpha = Math.max(0, p.life); c.fillStyle = p.col; if (p.ring) { c.strokeStyle = p.col; c.lineWidth = px(.1) * p.life; c.beginPath(); c.arc(px(p.x), px(p.y), px(p.r), 0, TAU); c.stroke(); } else { c.beginPath(); c.arc(px(p.x), px(p.y), px(p.r), 0, TAU); c.fill(); } } c.globalAlpha = 1;
    if (G.rt != null) { c.fillStyle = 'rgba(255,255,255,.22)'; for (let i = 0; i < 7; i++) c.fillRect(0, ((i * 173 + time * 900) % (H * 40)) / 40 * u, W * u, px(.06 + (i % 3) * .06)); }
  }

  // start screen: the hero on its own echoes
  function poster(cv, time) {
    const w = cv.clientWidth, h = cv.clientHeight, d = Math.min(3, devicePixelRatio || 1); if (!w) return; const c = cv.getContext('2d');
    if (!cv.bg || cv.bw !== w || cv.bh !== h) {
      cv.width = w * d; cv.height = h * d; cv.bw = w; cv.bh = h; const b = document.createElement('canvas'); b.width = cv.width; b.height = cv.height; const k = b.getContext('2d'); k.scale(d, d); sky(k, w, h, WORLDS[0], [.5, .46]);
      const u = cv.u = Math.min(w / 6.5, h / 11), cols = Math.ceil(w / u) + 1, rows = Math.ceil(h / u) + 1, g = cv.g = Math.floor(rows * .66), L = cv.left = Math.floor((w / u - 6) / 2); rock(k, u, WORLDS[0], (x, y) => y >= g || (x >= L + 5 && y >= g - 3) || y < 0 && false, cols, rows); cv.bg = b;
    }
    const u = cv.u, g = cv.g, L = cv.left; c.setTransform(d, 0, 0, d, 0, 0); c.drawImage(cv.bg, 0, 0, w, h); c.lineWidth = 2;
    const X = L + 3.7, bob = Math.abs(Math.sin(time * 2.6)), top = g - .85 * 2;
    ding(c, u * X, u * g, u, { col: TINT[0], shade: '#fff', shut: true }); ding(c, u * (X + .05), u * (g - .85), u, { col: TINT[1], shade: '#fff', shut: true });
    c.lineWidth = u * .05; rings(c, u * X, u * (g - 1.3), u * .7, '#fff', 3, .5);
    ding(c, u * X, u * (top - bob * 1.1), u, { sq: bob < .15 ? .12 : -.05, blink: time % 3.3 < .1 });
    const wx = L + .8 + ((time * .8) % 2); ding(c, u * wx, u * g, u, { col: TINT[2], shade: '#fff', alpha: .8, run: time });
    bigBell(c, u * (L + 5.75), u * (g - 3), u * 1.05, Math.sin(time * 1.6) * .1);
  }
  // app icon (full scene) and launch screen (just the bell on rock colour)
  function icon(c, n, full) {
    if (!full) { c.fillStyle = WORLDS[0].rock; c.fillRect(0, 0, n, n); ding(c, n / 2, n * .54, n * .11); return; }
    const g = c.createLinearGradient(0, 0, 0, n); g.addColorStop(0, '#48c9c6'); g.addColorStop(1, '#d9f5c6'); c.fillStyle = g; c.fillRect(0, 0, n, n);
    c.lineWidth = n * .035; rings(c, n * .5, n * .47, n * .3, '#fffbe0', 5, .75);
    ding(c, n * .27, n * .93, n * .62, { col: TINT[0], shade: '#fff', shut: true }); ding(c, n * .73, n * .93, n * .62, { col: TINT[1], shade: '#fff', shut: true });
    ding(c, n * .5, n * .8, n * .82);
  }
  return { WORLDS, TINT, backdrop, frame, poster, icon };
})();
