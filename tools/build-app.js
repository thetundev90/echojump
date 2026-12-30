// Makes www/, the copy of the game that goes inside the iPhone app. Run with: npm run build
const fs = require('fs'), path = require('path'), at = (...p) => path.join(__dirname, '..', ...p);
fs.rmSync(at('www'), { recursive: true, force: true }); fs.cpSync(at('site'), at('www'), { recursive: true });
fs.copyFileSync(at('node_modules/@capacitor/core/dist/capacitor.js'), at('www/capacitor.js'));
let html = fs.readFileSync(at('site/index.html'), 'utf8'); const tag = '<script src="game.js"></script>';
if (!html.includes(tag)) throw new Error('index.html changed, cannot find ' + tag);
fs.writeFileSync(at('www/index.html'), html.replace(tag, '<script src="capacitor.js"></script>\n<script src="native.js"></script>'));
console.log('www/ is ready');
