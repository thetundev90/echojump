// Checks every level with the real rules, then writes site/levels.js with the worked solutions packed in.
const fs = require('fs'), path = require('path'), src = require('./levels-src.js'), S = require('./solve.js'), E = S.E;
const one = process.argv[2] && +process.argv[2] - 1, tmp = process.env.OUT || '/tmp/echo-levels';
fs.mkdirSync(tmp, { recursive: true });
const pack = r => { const o = []; for (const a of r) { const c = (a.l ? 1 : 0) | (a.r ? 2 : 0) | (a.j ? 4 : 0); if (o.length && o[o.length - 2] === c) o[o.length - 1]++; else o.push(c, 1); } return o; };
if (process.argv[2] === 'join') {
  const all = src.map((_, i) => JSON.parse(fs.readFileSync(`${tmp}/${i}.json`)));
  fs.writeFileSync(path.join(__dirname, '../site/levels.js'), '// Made by tools/make-levels.js from tools/levels-src.js. sol = button presses of a checked solution.\nconst LEVELS = [\n' + all.map(l => JSON.stringify(l)).join(',\n') + '\n];\nif (typeof module !== "undefined") module.exports = LEVELS;\n');
  console.log('wrote', all.length); process.exit();
}
const d = src[one], L = E.parse(d), a = S.solve(L, d.plan), b = S.solve(L, d.star);
if (a.fail || !a.won || a.echoes.length !== d.par) throw Error((one + 1) + ' par: ' + JSON.stringify(a.fail || a.echoes.length));
if (b.fail || !b.won || !b.shard || b.echoes.length > d.echoes) throw Error((one + 1) + ' star: ' + (b.fail || 'no star'));
if (d.par && S.wins(L, [])) throw Error('winnable without echoes');
const { plan, star, ...out } = d; out.sol = a.runs.map(pack);
fs.writeFileSync(`${tmp}/${one}.json`, JSON.stringify(out)); console.log(one + 1, d.name, 'ok', d.par, 'echoes;', 'star with', b.echoes.length);
