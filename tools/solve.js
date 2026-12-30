// Finds real button presses that finish a level, using the game's own rules.
const { Echo: E } = require('../site/engine.js');
const ACTS = [[0,0,0],[1,0,0],[0,1,0],[0,0,1],[1,0,1],[0,1,1]].map(([l,r,j]) => ({l,r,j}));
function key(L, s, tEnd) {
  let k = Math.round(s.x*6)+','+Math.round(s.y*6)+','+Math.round(s.vy/3)+','+Math.round(s.vx/3)+','+(s.jh?1:0)+(s.ground?1:0)+(s.shard?1:0)+(s.coy>0?1:0)+(s.stay);
  if (s.t < tEnd) k += 't'+Math.floor(s.t/10);
  for (const y of s.lifts) k += 'l'+Math.round(y*4);
  for (const w of s.wk) k += w.on ? 'w'+Math.round(w.x*3)+w.d : 'x';
  return k;
}
// explore from s0; test(state) -> true to stop. Returns {path,state} or null. visit(state,node) sees every node.
function search(L, echoes, s0, test, o = {}) {
  const n = o.macro || 6, max = o.max || 300000, tEnd = Math.max(0, ...echoes.map(e => e.fr.length/2)) + 1;
  const seen = new Set([key(L, s0, tEnd)]); let q = [{ s: s0, p: null, a: null, n: 0 }], count = 0;
  while (q.length) {
    const nx = [];
    for (const nd of q) for (const a of ACTS) {
      if (a.j && !nd.s.jh && !nd.s.ground && nd.s.coy <= 0 && nd.s.vy < 4) continue;
      const s = E.clone(nd.s); let used = 0, hit = false;
      for (let i = 0; i < n && !hit; i++) { E.step(L, s, echoes, a); used++; if (test && test(s)) hit = true; if (s.dead || s.won) break; }
      const node = { s, p: nd, a, n: used };
      if (hit) return { path: path(node), state: s };
      if (o.visit) o.visit(s, node);
      if (s.dead || s.won) continue;
      const k = key(L, s, tEnd); if (seen.has(k)) continue; seen.add(k); nx.push(node);
      if (++count > max) { if (o.warn) console.log('   search limit'); return null; }
    }
    q = nx;
  }
  return null;
}
function path(nd) { const out = []; while (nd.p) { for (let i=0;i<nd.n;i++) out.push(nd.a); nd = nd.p; } return out.reverse(); }
function record(L, echoes, inputs) {
  const s = E.start(L), fr = [s.x, s.y], ev = {};
  for (const a of inputs) { E.step(L, s, echoes, a); fr.push(s.x, s.y); if (s.stomp >= 0) ev[s.t] = s.stomp; if (s.dead || s.won) break; }
  return { echo: { fr, ev, died: s.dead }, s };
}
const near = (s, x, y, r) => Math.abs(s.x + E.BW/2 - x) < r && Math.abs(s.y + E.BH - y) < r;
// goals: 'E', '*', 'a' (stand on plate), [x,feetY] stand there, {air:[x,feetY]}, {die:[x,feetY]}, {wait:frames}, {jump:1}
function runPlan(L, echoes, goals) {
  let s = E.start(L), inputs = [];
  for (const g of goals) {
    if (g.wait) { for (let i=0;i<g.wait;i++) { inputs.push(ACTS[0]); E.step(L, s, echoes, ACTS[0]); } continue; }
    if (g.jump) { for (let i=0;i<g.jump;i++) { inputs.push(ACTS[3]); E.step(L, s, echoes, ACTS[3]); } continue; }
    const pl = typeof g === 'string' && L.plates.find(p => p.c === g);
    const test = g === 'E' ? s => s.won : g === '*' ? s => s.shard && !s.dead : pl ? s => !s.dead && s.ground && Math.abs(s.x+.35-pl.x-.5)<.35 && near(s, pl.x+.5, pl.y+1, .5) && Math.abs(s.vx)<2
      : g.die ? s => s.dead && s.dead !== 'fall' && near(s, ...g.die, g.r||.5) : g.air ? s => !s.dead && near(s, ...g.air, g.r||.3) : s => !s.dead && s.ground && near(s, ...g, .35) && Math.abs(s.vx)<2;
    const r = search(L, echoes, E.clone(s), test, { warn: 1 });
    if (!r) return { fail: 'cannot reach '+JSON.stringify(g) };
    inputs = inputs.concat(r.path); s = r.state;
  }
  return { inputs, s };
}
function solve(L, plan) {
  const echoes = [], runs = [];
  for (let i=0;i<plan.length;i++) {
    const r = runPlan(L, echoes, plan[i]); if (r.fail) return { fail: 'run '+(i+1)+': '+r.fail };
    runs.push(r.inputs);
    const rec = record(L, echoes, r.inputs);
    if (i === plan.length-1) return { won: rec.s.won, shard: rec.s.shard, echoes, runs, secs: rec.s.t/60 };
    if (!rec.s.dead && E.muted(L, rec.s)) return { fail: 'run '+(i+1)+' ends in moss' };
    if (rec.s.dead === 'fall') return { fail: 'fell' };
    echoes.push(rec.echo);
  }
}
// every distinct place (half-tile grid) an echo could be left, reached as fast as possible
function places(L, echoes, res = 2) {
  const m = new Map();
  search(L, echoes, E.start(L), null, { visit(s, nd) {
    if (s.won || s.dead === 'fall' || (!s.dead && E.muted(L, s))) return;
    const k = Math.round(s.x*res)+','+Math.round(s.y*res)+(s.ground?'g':'')+(s.dead?'d':''); if (!m.has(k)) m.set(k, nd);
  }, max: 150000 });
  return [...m.values()].map(nd => record(L, echoes, path(nd)).echo);
}
const wins = (L, echoes, o) => search(L, echoes, E.start(L), s => s.won, o);
module.exports = { E, search, record, runPlan, solve, places, wins };
