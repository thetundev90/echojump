// What the tests play. ScenesTests.swift runs this on the iPhone and tools/clip-scenes.js runs it in a browser, and the pictures must match.
// A scene with "end" is only played, to see that the demo can be finished.
var SIZE = [370, 610], T = 0, ops, luck = 7;
Math.random = () => (luck = luck * 16807 % 2147483647) / 2147483647;      // the same "chance" everywhere
var go = (seconds, bot) => { for (let i = 0; i < seconds * 60; i++) { T += 1 / 60; if (bot) bot(); ops = Clip.frame(T); } };
var until = (done, bot, most = 120) => { for (let i = 0; i < most * 60 && !done(); i++) go(1 / 60, bot); };
var play = i => { if (!i) Clip.resize(...SIZE); luck = 7; scenes[i].run(); return ops; };
var ready = () => { while (Clip.G.rt != null || Clip.G.gone) go(1 / 60); };
var run = keys => { const h = Clip.test.held; for (let q = 0; q < keys.length; q += 2) for (let n = 0; n < keys[q + 1]; n++) { const c = keys[q]; h.l = c & 1; h.r = c & 2; h.j = c & 4; go(1 / 60); } h.l = h.r = h.j = 0; };
var scenes = [
  { name: 'On the plate', run() { go(.5); run([2, 48, 0, 3]); } },
  { name: 'Holding the door', run() { Clip.act('echo'); ready(); run(LEVELS[1].sol[1].slice(0, 4)); } },
  { name: 'The leap', run() { run(LEVELS[1].sol[1].slice(4)); until(() => Clip.G.stage); go(1); } },
  { name: 'Showing how', run() { Clip.G.tries = 2; go(.1); Clip.act('help'); run(LEVELS[4].sol[0]); } },
  { name: 'The whole demo', end: 'Bell rung!', run() { Clip.act('echo'); ready(); run(LEVELS[4].sol[1]); go(3); } },
];
