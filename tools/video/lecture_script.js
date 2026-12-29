/* Sentences of the lecture, in order, from the slides: node lecture_script.js segs.json */
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
(async () => {
  const b = await chromium.launch(), p = await b.newPage(); await p.goto('file://' + path.join(__dirname, '../../presentations', process.env.DECK || 'index.html'));
  const L = await p.evaluate(() => SLIDES.flatMap((s, slide) => s.n.map((say, step) => ({ slide, step, say, en: s.en ? s.en[step] : CAP_EN[say], chapter: CH[s.c], ...(s.q && !step ? { think: 5 } : {}) }))));
  const miss = L.filter(x => !x.en).map(x => x.say); if (miss.length) throw new Error('no English for: ' + miss.join(' | '));
  fs.writeFileSync(process.argv[2], JSON.stringify(process.env.VIDEO_LANG === 'en' ? L.map(x => ({ ...x, say: x.en, ar: x.say })) : L)); fs.writeFileSync(path.join(__dirname, process.env.DECK ? 'story_en.txt' : 'lecture_en.txt'), L.map(x => x.en).join('\n') + '\n'); console.log(L.length, 'sentences'); await b.close();
})();
