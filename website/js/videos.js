/* Section: videos, with English subtitles, clickable chapters and a searchable bilingual transcript */
const VIDEOS = window.D_VIDEOS || [];
SEC('videos', {
  t: 'الفيديوهات', g: 'شاهد',
  lead: 'فيديوهان بالعربية. الترجمة العربية مكتوبة داخل الصورة، والإنجليزية تُشغَّل من الزر. الصوت مولّد آليًا.',
  html: '<div id="z-l"></div>',
  mount(r) {
    const wrap = t => t.split(' ').reduce((a, w) => { const l = a[a.length - 1]; (l + ' ' + w).length > 58 ? a.push(w) : a[a.length - 1] = (l + ' ' + w).trim(); return a; }, ['']).join('\n');
    const clock = t => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;
    const card = (v, i) => `<section class="panel"><h3>${v.title}</h3><p class="small muted">${v.desc} المدة: <span class="mono">${v.length}</span></p>
      <video controls preload="metadata" playsinline poster="${v.poster}" src="${v.src}"></video>
      <p class="small" data-err hidden>تعذّر تحميل الفيديو. تأكد أن مجلد <code>videos</code> موجود بجانب مجلد <code>website</code>.</p>
      <div class="row"><button class="btn" data-en="${i}" aria-pressed="false">English subtitles</button></div>
      <details><summary>الفصول (${v.chapters.length})</summary><div class="links">${v.chapters.map(c => `<button class="ar" data-v="${i}" data-s="${c[0]}"><span class="mono">${c[1]}</span> ${c[2]}</button>`).join('')}</div></details>
      <details><summary>النص الكامل بالعربية والإنجليزية</summary><div><input type="search" data-q="${i}" placeholder="ابحث في الكلام / Search" aria-label="ابحث في نص الفيديو" style="width:100%;max-width:420px"><div class="script" id="z-${i}"></div></div></details></section>`;
    $('#z-l', r).innerHTML = VIDEOS.length ? VIDEOS.map(card).join('') : '<p>لم تُضف ملفات الفيديو إلى هذه النسخة.</p>';
    const vs = $$('video', r);
    const jump = root => $$('[data-s]', root).forEach(b => {
      b.onclick = () => { const v = vs[b.dataset.v]; v.currentTime = +b.dataset.s; v.play().catch(() => { }); v.scrollIntoView({ block: 'center' }); };
    });
    jump(r);
    vs.forEach((v, i) => {
      v.onerror = () => { v.nextElementSibling.hidden = false; };
      const t = v.addTextTrack('subtitles', 'English', 'en');
      VIDEOS[i].cues.forEach(c => { if (c[3]) { const q = new VTTCue(c[0], c[1], wrap(c[3])); q.snapToLines = false; q.line = 84; q.lineAlign = 'end'; t.addCue(q); } });
      t.mode = 'disabled';
      $(`[data-en="${i}"]`, r).onclick = e => { const on = t.mode !== 'showing'; t.mode = on ? 'showing' : 'disabled'; e.target.setAttribute('aria-pressed', on); };
    });
    const cues = (i, q) => {
      const box = $('#z-' + i, r);
      box.innerHTML = VIDEOS[i].cues.filter(c => !q || (c[2] + ' ' + (c[3] || '')).toLowerCase().includes(q)).map(c => `<button data-v="${i}" data-s="${c[0]}"><span class="mono">${clock(c[0])}</span> ${esc(c[2])}${c[3] ? `<small dir="ltr" lang="en">${esc(c[3])}</small>` : ''}</button>`).join('') || '<p class="muted">لا نتائج.</p>';
      jump(box);
    };
    $$('[data-q]', r).forEach(q => { cues(+q.dataset.q, ''); q.oninput = () => cues(+q.dataset.q, q.value.trim().toLowerCase()); });
  }
});
