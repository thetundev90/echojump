// All sound is made here from plain tones. No audio files.
const Sound = (() => {
  let ac, out, wet, on = true, music = true, timer, beat = 0, next = 0, world = 0;
  function boot() {
    if (ac) { if (ac.state !== 'running') ac.resume(); return; }
    const C = window.AudioContext || window.webkitAudioContext; if (!C) return;
    ac = new C(); out = ac.createGain(); out.gain.value = .5; out.connect(ac.destination);
    wet = ac.createDelay(1); wet.delayTime.value = .27; const fb = ac.createGain(); fb.gain.value = .38; wet.connect(fb); fb.connect(wet); wet.connect(out);
    next = ac.currentTime + .1; timer = setInterval(sched, 90); ac.resume();
  }
  function tone(f, o = {}) {
    if (!ac || !on && !o.m) return;
    const t = o.at || ac.currentTime, g = ac.createGain(), v = ac.createOscillator(), d = o.d || .15;
    v.type = o.w || 'triangle'; v.frequency.setValueAtTime(f, t); if (o.to) v.frequency.exponentialRampToValueAtTime(o.to, t + d);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(o.v || .2, t + .006); g.gain.exponentialRampToValueAtTime(.0005, t + d);
    v.connect(g); g.connect(out); if (o.e) { const s = ac.createGain(); s.gain.value = o.e; g.connect(s); s.connect(wet); }
    v.start(t); v.stop(t + d + .02);
  }
  const N = [0, 2, 4, 7, 9], note = (n, base) => base * 2 ** ((N[((n % 5) + 5) % 5] + 12 * Math.floor(n / 5)) / 12);
  const lines = [[0,2,4,2,5,4,2,-1],[0,4,2,5,7,5,4,2],[0,-1,2,-2,1,-1,3,1],[4,7,5,9,7,5,4,2]], bases = [262, 294, 196, 247];
  function sched() {
    if (!ac || ac.state !== 'running') return;
    if (next < ac.currentTime) next = ac.currentTime + .05;
    while (next < ac.currentTime + .25) {
      if (music && !document.hidden) {
        const l = lines[world], b = bases[world], bar = Math.floor(beat / 8);
        if ((beat * 5 + bar * 3) % 8 < 4) tone(note(l[beat % 8] + (bar % 4 === 3 ? 1 : 0), b), { at: next, d: .32, v: .05, w: 'sine', e: .6, m: 1 });
        if (beat % 4 === 0) tone(note([0, -2, 1, -1][bar % 4], b / 4), { at: next, d: .5, v: .1, w: 'triangle', m: 1 });
      }
      beat++; next += .21;
    }
  }
  const bell = (f, v = .22) => [1, 2, 2.76, 5.4].forEach((m, i) => tone(f * m, { d: 1.6 / (i + 1), v: v / (i + 1.4), w: 'sine', e: .5 }));
  return { boot, bell, tone,
    set(o) { if ('on' in o) on = o.on; if ('music' in o) music = o.music; if ('world' in o) world = o.world; },
    jump(k = 0) { tone(note(k * 2, k ? 440 : 330), { to: note(k * 2, k ? 660 : 620), d: .13, v: k ? .05 : .13, e: k ? .4 : 0 }); },
    land() { tone(140, { to: 80, d: .07, v: .12 }); },
    save(k) { [0, 1, 2].forEach(i => tone(note(k * 2 + 5, 330), { at: ac && ac.currentTime + i * .1, d: .3, v: .2 / (i + 1), w: 'sine', e: .5 })); },
    plate(down) { tone(down ? 520 : 390, { d: .06, v: .1, w: 'square' }); },
    zap() { tone(900, { to: 90, d: .28, v: .13, w: 'sawtooth' }); }, hurt() { tone(330, { to: 110, d: .25, v: .2 }); },
    stomp() { tone(180, { to: 520, d: .16, v: .2 }); }, star() { [0, 2, 4, 7].forEach((n, i) => tone(note(n + 5, 392), { at: ac && ac.currentTime + i * .06, d: .25, v: .13, w: 'sine', e: .3 })); },
    no() { tone(160, { d: .1, v: .15, w: 'square' }); }, back() { tone(700, { to: 220, d: .3, v: .06, w: 'sine' }); } };
})();
