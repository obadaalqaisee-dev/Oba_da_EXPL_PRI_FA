/* Record video 1 in real time: node record_tour.js durations.json outDir from to
   durations.json: [seconds per step]. Needs the repository served on SITE (default http://localhost:8123). */
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const [, , durFile, out, from = 0, to = 1e9] = process.argv, SITE = process.env.SITE || 'http://localhost:8123';
(async () => {
  const dur = JSON.parse(fs.readFileSync(durFile)), b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1920, height: 1080 } }), errs = [];
  p.on('pageerror', e => errs.push(e.message)); await p.goto(SITE + '/tools/video/tour.html'); await p.waitForTimeout(3000);
  if (+from > 0) { await p.evaluate(() => { document.getElementById('ti').classList.add('off'); W().eval("Store.d.mode='full';Store.save()"); }); await p.waitForTimeout(800); }
  fs.mkdirSync(out, { recursive: true });
  const cdp = await p.context().newCDPSession(p), frames = [], marks = [];
  cdp.on('Page.screencastFrame', f => { const n = path.join(out, `${from}_${String(frames.length).padStart(6, '0')}.jpg`); frames.push([f.metadata.timestamp, path.basename(n)]); fs.writeFile(n, Buffer.from(f.data, 'base64'), () => { }); cdp.send('Page.screencastFrameAck', { sessionId: f.sessionId }).catch(() => { }); });
  await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 90, maxWidth: 1920, maxHeight: 1080, everyNthFrame: 2 });
  for (let i = +from; i < Math.min(dur.length, +to); i++) { const t = Date.now() / 1000; const over = await p.evaluate(([i, ms]) => play(i, ms), [i, dur[i] * 1000]).catch(e => { errs.push(`step ${i}: ${e.message.split('\n')[0]}`); return 0; }); marks.push([i, t, Date.now() / 1000]); if (over > 400) console.log(`step ${i} ran ${over} ms longer than its narration`); }
  await cdp.send('Page.stopScreencast'); await p.waitForTimeout(500);
  fs.writeFileSync(path.join(out, `part_${from}.json`), JSON.stringify({ frames, marks })); console.log(`steps ${from}-${to}: ${frames.length} frames`, errs.length ? errs : 'no errors'); await b.close();
})();
