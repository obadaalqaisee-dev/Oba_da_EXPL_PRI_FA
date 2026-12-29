/* Render lecture frames: node render_lecture.js segs.json outDir part parts   (DECK=story.html for the beginner film)
   Every sentence = one state; its entrance animation is sampled frame by frame (deterministic), then held. */
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const [, , segFile, out, part = 0, parts = 1, only = ''] = process.argv, ONLY = only && new Set(JSON.parse(fs.readFileSync(only))), FPS = 25, N = 15;
(async () => {
  const segs = JSON.parse(fs.readFileSync(segFile)), b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1920, height: 1080 } });
  await p.goto('file://' + path.join(__dirname, '../../presentations', process.env.DECK || 'index.html') + (process.env.VIDEO_LANG === 'en' ? '?lang=en' : '')); await p.evaluate(() => document.fonts.ready);
  const cdp = await p.context().newCDPSession(p), shot = async f => fs.writeFileSync(f, Buffer.from((await cdp.send('Page.captureScreenshot', { format: 'jpeg', quality: 93, optimizeForSpeed: true })).data, 'base64'));
  const last = segs[segs.length - 1].slide + 1, lo = Math.floor(last * part / parts), hi = Math.floor(last * (+part + 1) / parts);
  for (const [i, s] of segs.entries()) {
    if (s.slide < lo || s.slide >= hi) continue;
    const moving = await p.evaluate(({ i, k }) => { deckShow(i, k); const a = document.getAnimations(); a.forEach(x => { x.pause(); x.currentTime = 0; }); window._a = a; return a.length > 0; }, { i: s.slide, k: s.step });
    await p.evaluate(() => Promise.all([...document.images].map(i => i.decode().catch(() => 0))));
    if (ONLY && !ONLY.has(i)) { await p.evaluate(() => window._a.forEach(x => x.finish())); continue; }
    if (moving) for (let f = 0; f < N; f++) { await p.evaluate(t => new Promise(r => { window._a.forEach(x => { x.currentTime = t; }); requestAnimationFrame(() => requestAnimationFrame(r)); }), f * 1000 / FPS); await shot(path.join(out, `${String(i).padStart(4, '0')}_${String(f).padStart(2, '0')}.jpg`)); }
    await p.evaluate(() => { window._a.forEach(x => x.finish()); return new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))); }); await shot(path.join(out, `${String(i).padStart(4, '0')}_99.jpg`));
  }
  await b.close();
})();
