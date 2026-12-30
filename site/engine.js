/* Echo Jump rules. Pure simulation, no drawing: the game, the tests and the
   level solver all run this same code. Units are tiles; y grows downwards;
   one step is 1/60 second. */
(function (root) {
const W = 12, H = 13, BW = .7, BH = .85;
const DT = 1 / 60, RUN = 4.8, G = 34.6, JUMP = 13.3, ACC = 60, AIR = 42, FALL = 16;
const COYOTE = 5, BUFFER = 7, LIFT = 2.6 * DT, WALK = 1.3 * DT, CAP = 60 * 120;
const bit = c => 1 << (c.toLowerCase().charCodeAt(0) - 97);

function parse(def) {
  const rows = def.map.slice();
  while (rows.length < H) rows.unshift('.'.repeat(W));
  const L = { def, solid: [], one: [], spikes: [], moss: [], doors: [], plates: [], beams: [], walkers: [], lifts: def.lifts || [], echoes: def.echoes };
  L.doorAt = {};
  for (let y = 0; y < H; y++) {
    if (rows[y].length !== W) throw Error(def.name + ' row ' + y + ' is ' + rows[y].length + ' wide');
    for (let x = 0; x < W; x++) {
      const c = rows[y][x], i = y * W + x;
      L.solid[i] = '#<>v'.includes(c); L.one[i] = c === '-';
      if (c === '^') L.spikes.push([x, y]);
      if (c === '~') L.moss[i] = true;
      if (c === 'S') L.start = [x + .15, y + 1 - BH];
      if (c === 'E') L.exit = [x, y];
      if (c === '*') L.shard = [x, y];
      if (/[abc]/.test(c)) L.plates.push({ x, y, b: bit(c), c });
      if (/[ABC]/.test(c)) { L.doors.push({ x, y, b: bit(c), c: c.toLowerCase() }); L.doorAt[i] = bit(c); }
      if ('<>v'.includes(c)) L.beams.push({ x, y, d: c, b: 0 });
      if (c === 'w') L.walkers.push({ x: x + .1, y: y + .3, d: 1 });
    }
  }
  // moss can also sit under other things: def.moss = [[x,y,w,h], ...]
  for (const [mx, my, mw, mh] of def.moss || []) for (let y = my; y < my + mh; y++) for (let x = mx; x < mx + mw; x++) if (!L.solid[y * W + x]) L.moss[y * W + x] = true;
  for (const k in def.beamLinks || {}) L.beams[k].b = bit(def.beamLinks[k]);
  return L;
}

// An echo is { fr: [x0,y0,x1,y1,...], ev: {frame: walkerIndex}, died }
const ex = (e, t) => e.fr[2 * Math.min(t, e.fr.length / 2 - 1)];
const ey = (e, t) => e.fr[2 * Math.min(t, e.fr.length / 2 - 1) + 1];

function start(L) {
  return { t: 0, x: L.start[0], y: L.start[1], vx: 0, vy: 0, ground: true, ride: -1, coy: 0, buf: 0, jh: false, air: 0,
    mask: 0, stay: 0, lifts: L.lifts.map(l => l.y0), wk: L.walkers.map(w => ({ x: w.x, y: w.y, d: w.d, on: true })), dead: '', won: false, shard: false, stomp: -1, jumped: false };
}
function clone(s) { const n = Object.assign({}, s); n.lifts = s.lifts.slice(); n.wk = s.wk.map(w => ({ x: w.x, y: w.y, d: w.d, on: w.on })); return n; }

function hitTile(L, s, x, y, w, h) {
  const x0 = Math.floor(x + 1e-6), x1 = Math.floor(x + w - 1e-6), y0 = Math.floor(y + 1e-6), y1 = Math.floor(y + h - 1e-6);
  if (x < -1e-6 || x + w > W + 1e-6 || y < -1e-6) return true;
  for (let j = y0; j <= y1 && j < H; j++) for (let i = x0; i <= x1; i++) {
    const k = j * W + i;
    if (L.solid[k]) return true;
    const b = L.doorAt[k]; if (b && !((s.mask | s.stay) & b)) return true;
  }
  return false;
}
const over = (ax, ay, aw, ah, bx, by, bw, bh) => ax < bx + bw && ax + aw > bx && ay < by + bh && ay + ah > by;

function beamEnd(L, s, b, echoes, t) {
  const vert = b.d === 'v', dir = b.d === '<' ? -1 : 1;
  let end;
  if (vert) {
    let y = b.y + 1; while (y < H && !hitTile(L, s, b.x + .4, y + .1, .2, .2)) y++;
    end = y;
    for (const e of echoes) { const x = ex(e, t), yy = ey(e, t); if (x < b.x + .5 && x + BW > b.x + .5 && yy + BH > b.y + 1 && yy < end) end = Math.max(b.y + 1, yy); }
  } else {
    let x = b.x + dir; while (x >= 0 && x < W && !hitTile(L, s, x + .4, b.y + .4, .2, .2)) x += dir;
    end = dir > 0 ? x : x + 1;
    for (const e of echoes) { const xx = ex(e, t), y = ey(e, t); if (y < b.y + .5 && y + BH > b.y + .5) {
      if (dir > 0) { if (xx + BW > b.x + 1 && xx < end) end = Math.max(b.x + 1, xx); }
      else if (xx < b.x && xx + BW > end) end = Math.min(b.x, xx + BW); } }
  }
  return end;
}

function step(L, s, echoes, inp) {
  if (s.dead || s.won) return s;
  const t0 = s.t, t = ++s.t; s.stomp = -1; s.jumped = false;
  // plates: any body, walker included, holds a plate down
  let mask = 0;
  for (const p of L.plates) {
    const on = (x, y, w, h) => over(x, y, w, h, p.x + .1, p.y + .8, .8, .25);
    let v = on(s.x, s.y, BW, BH);
    for (let i = 0; !v && i < echoes.length; i++) v = on(ex(echoes[i], t), ey(echoes[i], t), BW, BH);
    for (let i = 0; !v && i < s.wk.length; i++) v = s.wk[i].on && on(s.wk[i].x, s.wk[i].y, .8, .7);
    if (v) mask |= p.b;
  }
  // a door never closes on you
  let stay = 0;
  for (const d of L.doors) if (((s.mask | s.stay) & d.b) && over(s.x, s.y, BW, BH, d.x, d.y, 1, 1)) stay |= d.b;
  s.mask = mask; s.stay = stay;
  // lifts
  const liftPrev = s.lifts.slice();
  L.lifts.forEach((l, i) => { const go = mask & bit(l.link) ? l.y1 : l.y0, d = go - s.lifts[i]; s.lifts[i] += Math.abs(d) <= LIFT ? d : Math.sign(d) * LIFT; });
  // walkers turn at walls, ledges and echoes
  s.wk.forEach((w, i) => {
    if (!w.on) return;
    for (const e of echoes) if (e.ev && e.ev[t] === i) { w.on = false; return; }
    const nx = w.x + w.d * WALK, front = w.d > 0 ? nx + .8 : nx, fx = Math.floor(front), fy = Math.floor(w.y + .75);
    let turn = hitTile(L, s, nx, w.y, .8, .69) || !(L.solid[fy * W + fx] || L.one[fy * W + fx]);
    for (const e of echoes) { const x = ex(e, t); if (over(nx, w.y, .8, .7, x, ey(e, t), BW, BH) && (x + BW / 2 - w.x - .4) * w.d > 0) turn = true; }
    if (turn) w.d = -w.d; else w.x = nx;
  });
  // being carried by an echo or a lift
  if (s.ride >= 0) {
    let dx = 0, top;
    if (s.ride < 100) { const e = echoes[s.ride]; dx = ex(e, t) - ex(e, t0); top = ey(e, t); }
    else top = s.lifts[s.ride - 100];
    if (dx && !hitTile(L, s, s.x + dx, s.y, BW, BH)) s.x += dx;
    if (!hitTile(L, s, s.x, top - BH, BW, BH)) s.y = top - BH; else { s.ride = -1; }
  }
  // run
  const want = ((inp.r ? 1 : 0) - (inp.l ? 1 : 0)) * RUN, a = (s.ground ? ACC : AIR) * DT;
  s.vx += Math.max(-a, Math.min(a, want - s.vx));
  let nx = s.x + s.vx * DT;
  if (hitTile(L, s, nx, s.y, BW, BH)) {
    nx = s.vx > 0 ? Math.floor(nx + BW) - BW : Math.ceil(nx);
    if (hitTile(L, s, nx, s.y, BW, BH)) nx = s.x;
    s.vx = 0;
  }
  s.x = nx;
  // jump: full height unless it is a very quick tap
  if (inp.j && !s.jh) s.buf = BUFFER; else if (s.buf) s.buf--;
  s.coy = s.ground ? COYOTE : Math.max(0, s.coy - 1);
  if (s.buf && s.coy) { s.vy = -JUMP; s.buf = 0; s.coy = 0; s.ground = false; s.ride = -1; s.air = 1; s.jumped = true; }
  else if (s.air) { s.air++; if (!inp.j && s.air < 6 && s.vy < 0) { s.vy *= .6; s.air = 0; } else if (s.air > 6) s.air = 0; }
  s.jh = !!inp.j;
  // fall and land
  const f0 = s.y + BH, wasVy = s.vy;
  s.vy = Math.min(FALL, s.vy + G * DT);
  let ny = s.y + s.vy * DT;
  s.ground = false; const was = s.ride; s.ride = -1;
  if (s.vy < 0) {
    if (hitTile(L, s, s.x, ny, BW, BH)) { ny = Math.ceil(ny - 1e-6); if (hitTile(L, s, s.x, ny, BW, BH)) ny = s.y; s.vy = 0; }
  } else {
    let f1 = ny + BH, land = Infinity, ride = -1;
    if (hitTile(L, s, s.x, ny, BW, BH)) { const g = Math.floor(f1); if (g >= f0 - .3) land = g; }
    for (let x = Math.floor(s.x + 1e-6); x <= Math.floor(s.x + BW - 1e-6); x++) { const y = Math.floor(f1); if (y < H && L.one[y * W + x] && f0 <= y + 1e-6) land = Math.min(land, y); }
    for (let i = 0; i < echoes.length; i++) {
      const e = echoes[i], x = ex(e, t), top = ey(e, t), pt = ey(e, t0);
      if (x < s.x + BW - .06 && x + BW > s.x + .06 && (was === i || f0 <= pt + .02) && f1 >= top - 1e-6 && top < land) { land = top; ride = i; }
    }
    for (let i = 0; i < L.lifts.length; i++) {
      const l = L.lifts[i], top = s.lifts[i];
      if (l.x < s.x + BW - .06 && l.x + l.w > s.x + .06 && (was === 100 + i || f0 <= liftPrev[i] + .02) && f1 >= top - 1e-6 && top <= land) { land = top; ride = 100 + i; }
    }
    if (land < Infinity) { if (!hitTile(L, s, s.x, land - BH, BW, BH)) { ny = land - BH; s.ride = ride; } else ny = s.y; s.vy = 0; s.ground = true; }
  }
  s.y = ny;
  // danger
  const hx = s.x + .1, hw = BW - .2;
  for (const [x, y] of L.spikes) if (over(hx, s.y, hw, BH, x + .05, y + .4, .9, .6)) s.dead = 'spikes';
  for (const b of L.beams) if (!(b.b & s.mask)) {
    const end = beamEnd(L, s, b, echoes, t);
    if (b.d === 'v') { if (b.x + .5 > hx && b.x + .5 < hx + hw && s.y + BH > b.y + 1 && s.y + .08 < end) s.dead = 'beam'; }
    else if (s.y + .08 < b.y + .5 && s.y + BH - .05 > b.y + .5) { const lo = b.d === '>' ? b.x + 1 : end, hi = b.d === '>' ? end : b.x; if (hx < hi && hx + hw > lo) s.dead = 'beam'; }
  }
  s.wk.forEach((w, i) => {
    if (!w.on || !over(hx, s.y, hw, BH, w.x + .08, w.y + .05, .64, .65)) return;
    if (wasVy > 0 && f0 < w.y + .4) { w.on = false; s.stomp = i; s.vy = inp.j ? -14.5 : -10; s.ground = false; s.ride = -1; }
    else s.dead = 'walker';
  });
  if (s.y > H + .5) s.dead = 'fall';
  if (L.shard && !s.shard && over(s.x, s.y, BW, BH, L.shard[0] + .2, L.shard[1] + .2, .6, .6)) s.shard = true;
  if (!s.dead && over(s.x, s.y, BW, BH, L.exit[0] + .25, L.exit[1] + .15, .5, .85)) s.won = true;
  return s;
}
const muted = (L, s) => !!L.moss[Math.min(H - 1, Math.max(0, Math.floor(s.y + BH / 2))) * W + Math.floor(s.x + BW / 2)];

root.Echo = { W, H, BW, BH, CAP, parse, start, clone, step, ex, ey, beamEnd, muted, bit };
})(typeof module !== 'undefined' ? module.exports : window);
