// Changes the app's name everywhere, and the bundle id if you give one (only before the first upload to Apple).
// node tools/rename.js "New Name" [com.example.newname]
const fs = require('fs'), path = require('path'), at = p => path.join(__dirname, '..', p), [name, id] = process.argv.slice(2);
if (!name || /[<>&"']/.test(name) || (id && !/^[A-Za-z0-9.-]+$/.test(id))) { console.log('Usage: node tools/rename.js "New Name" [bundle.id]'); process.exit(1); }
const cfg = JSON.parse(fs.readFileSync(at('capacitor.config.json'))), old = cfg.appName, oldId = cfg.appId;
const sub = (f, a, b) => { const s = fs.readFileSync(at(f), 'utf8'); if (!s.includes(a)) throw new Error(`${f}: cannot find ${a}`); fs.writeFileSync(at(f), s.split(a).join(b)); };
sub('site/index.html', old, name); sub('ios/App/App/Info.plist', `<string>${old}</string>`, `<string>${name}</string>`); sub('capacitor.config.json', `"${old}"`, `"${name}"`);
if (id) { sub('capacitor.config.json', `"${oldId}"`, `"${id}"`); sub('ios/App/App.xcodeproj/project.pbxproj', oldId, id); }
console.log(`${old} is now ${name}` + (id ? ` (${id})` : ''));
