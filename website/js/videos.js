/* Section: videos (both subtitle languages are in the picture), clickable chapters and a searchable bilingual transcript */
const VIDEOS = window.D_VIDEOS || [];
SEC('videos', {
  t: 'الفيديوهات', g: 'شاهد',
  lead: 'ابدأ بالفيديو الأول، ثم اختر ما تريد. بالعربية، ثم النسخ الإنجليزية مع ترجمة عربية. الترجمة مكتوبة أسفل الصورة. الصوت مولّد آليًا.',
  html: '<div id="z-l"></div>',
  mount(r, sub) {
    const clock = t => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;
    const card = (v, i) => `<section class="panel"><h3>${v.title}</h3><p class="small muted">${v.desc} المدة: <span class="mono">${v.length}</span></p>
      <video controls preload="metadata" playsinline poster="${v.poster}" src="${v.src}"></video>
      <p class="small" data-err hidden>تعذّر تحميل الفيديو. تأكد أن مجلد <code>videos</code> موجود بجانب مجلد <code>website</code>.</p>
      <details><summary>الفصول (${v.chapters.length})</summary><div class="links">${v.chapters.map(c => `<button class="ar" data-v="${i}" data-s="${c[0]}"><span class="mono">${c[1]}</span> ${c[2]}</button>`).join('')}</div></details>
      <details><summary>النص الكامل بالعربية والإنجليزية</summary><div><input type="search" data-q="${i}" placeholder="ابحث في الكلام / Search" aria-label="ابحث في نص الفيديو" style="width:100%;max-width:420px"><div class="script" id="z-${i}"></div></div></details></section>`;
    $('#z-l', r).innerHTML = VIDEOS.length ? `<div class="row"><button class="btn" data-go="ar">بالعربية</button><button class="btn" data-go="en">بالإنجليزية مع ترجمة عربية</button></div>` + ['ar', 'en'].map(l => `<h2 id="z-${l}">${l === 'ar' ? 'بالعربية' : 'بالإنجليزية مع ترجمة عربية'}</h2>` + VIDEOS.map((v, i) => v.lang === l ? card(v, i) : '').join('')).join('') : '<p>لم تُضف ملفات الفيديو إلى هذه النسخة.</p>';
    const go = +(sub || 0); if (go) setTimeout(() => $$('video', r)[go]?.closest('section').scrollIntoView({ block: 'start' }), 60);
    const vs = $$('video', r);
    $$('[data-go]', r).forEach(b => b.onclick = () => $('#z-' + b.dataset.go, r).scrollIntoView({ block: 'start' }));
    const jump = root => $$('[data-s]', root).forEach(b => {
      b.onclick = () => { const v = vs[b.dataset.v]; v.currentTime = +b.dataset.s; v.play().catch(() => { }); v.scrollIntoView({ block: 'center' }); };
    });
    jump(r);
    vs.forEach((v, i) => {
      v.onerror = () => { v.nextElementSibling.hidden = false; };
    });
    const cues = (i, q) => {
      const box = $('#z-' + i, r);
      box.innerHTML = VIDEOS[i].cues.filter(c => !q || (c[2] + ' ' + (c[3] || '')).toLowerCase().includes(q)).map(c => `<button data-v="${i}" data-s="${c[0]}"><span class="mono">${clock(c[0])}</span> ${esc(c[2])}${c[3] ? `<small dir="ltr" lang="en">${esc(c[3])}</small>` : ''}</button>`).join('') || '<p class="muted">لا نتائج.</p>';
      jump(box);
    };
    $$('[data-q]', r).forEach(q => { cues(+q.dataset.q, ''); q.oninput = () => cues(+q.dataset.q, q.value.trim().toLowerCase()); });
  }
});
/* Home page: the story film ready to play, the others beside it */
const homeVideos = root => { const q = root.querySelector('.simple'); if (!q || !VIDEOS.length) return; const d = document.createElement('div'); d.className = 'vhome';
  const v = VIDEOS[0], en = VIDEOS.findIndex(x => x.lang === 'en'), pic = (x, i) => i && x.lang === 'ar' ? `<a href="#videos/${i}"><img src="${x.poster}" alt=""><span>${x.title}<small>${x.length} دقيقة</small></span></a>` : '';
  d.innerHTML = `<div><h2>${v.title}</h2><video controls preload="metadata" playsinline poster="${v.poster}" src="${v.src}"></video></div><div><h2>بقية الفيديوهات</h2><div class="vlist">${VIDEOS.map(pic).join('')}<a href="#videos/${en}"><img src="${VIDEOS[en].poster}" alt=""><span>النسخ الإنجليزية<small>مع ترجمة عربية</small></span></a></div></div>`; q.after(d); };
