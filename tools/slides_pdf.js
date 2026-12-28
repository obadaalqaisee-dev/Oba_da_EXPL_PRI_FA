/* Export the lecture slides to PDF: node tools/slides_pdf.js */
const { chromium } = require('playwright'), path = require('path');
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1920, height: 1080 } }), root = path.join(__dirname, '../presentations');
  await p.goto('file://' + root + '/index.html');
  await p.evaluate(() => document.fonts.ready);
  await p.evaluate(() => {
    const box = document.createElement('div');
    for (let i = 0; i < SLIDES.length; i++) {
      deckShow(i, SLIDES[i].n.length - 1, true);
      const c = document.getElementById('stage').cloneNode(true);
      c.style.cssText = 'transform:none;position:relative;break-after:page;';
      c.querySelectorAll('.in').forEach(e => e.classList.remove('in'));
      c.querySelector('footer').textContent = '';
      box.append(c);
    }
    document.body.replaceChildren(box);
    document.documentElement.style.cssText = document.body.style.cssText = 'overflow:visible;height:auto';
  });
  await p.evaluate(() => Promise.all([...document.images].map(i => i.decode().catch(() => 0))));
  await p.pdf({ path: root + '/lecture_slides.pdf', width: '1920px', height: '1080px', printBackground: true });
  await b.close();
})();
