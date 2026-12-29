/* Contact sheet of the film: node check.js outDir [timeline.json] */
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
(async () => { const [, , out, tl] = process.argv; fs.mkdirSync(out, { recursive: true }); const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1920, height: 1080 } }); p.on('pageerror', e => console.log('ERR', e.message)); await p.goto('file://' + path.join(__dirname, 'film.html')); await p.evaluate(() => Promise.all([400, 500, 600, 700].map(w => document.fonts.load(w + ' 40px Plex', 'اب'))));
  if (tl) await p.evaluate(t => { TL = t; }, JSON.parse(fs.readFileSync(tl)).lines); const T = await p.evaluate(() => TL); let n = 0;
  for (const [a, z] of T) for (const k of [.45, .97]) { await p.evaluate(t => frame(t), a + (z - a) * k); await p.screenshot({ path: path.join(out, String(n++).padStart(2, '0') + '.jpg'), type: 'jpeg', quality: 80 }); } console.log(n); await b.close(); })();
