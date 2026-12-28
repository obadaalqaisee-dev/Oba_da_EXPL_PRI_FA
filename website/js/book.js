/* Section: the examiner's book. One question per spread: the examiner asks (with voice), you answer, then the page turns. */
SEC('book', {
  t: 'كتاب المناقش', g: 'تدرّب', h1: 'كتاب المناقش',
  lead: `أنا المناقش، وأنت أمام اللجنة. في كل صفحة سؤال بصوتي، تجيب عنه أولًا، ثم تفتح الصفحة المقابلة لترى الجواب النموذجي. ${DEFENSE.length} سؤالًا بالعربية والإنجليزية.`,
  html: `<div class="row"><button class="btn pri" id="b-mock">ابدأ مناقشة تجريبية (10 أسئلة)</button><button class="btn" id="b-toc">فهرس الكتاب</button><span class="seg" id="b-lang"><button data-l="both">عربي وEnglish</button><button data-l="ar">عربي</button><button data-l="en">English</button></span></div><p class="small muted">الصوت مولّد آليًا. رتّبت الأسئلة كما تسير المناقشة: من الفكرة العامة إلى أصعب الأسئلة عن الحدود.</p><div id="b-body"></div>`,
  mount(r) {
    const S = Store.d.defense, body = $('#b-body', r), chapters = [...new Set(DEFENSE.map(d => d[0]))];
    let at = Math.min(Store.d.page || 0, DEFENSE.length - 1), mock = null, open = false, t0 = 0, tick, lang = Store.d.lang || 'both';
    const au = new Audio(), stop = () => { clearTimeout(au.end); au.pause(); $$('[data-say]', r).forEach(b => b.setAttribute('aria-pressed', 'false')); };
    au.onended = stop;
    const ar = () => lang !== 'en', en = () => lang !== 'ar';
    const say = k => { const b = $(`[data-say=${k}]`, r), on = b && b.getAttribute('aria-pressed') === 'true'; stop(); if (on || !b) return; b.setAttribute('aria-pressed', 'true');
      const pack = window.D_VOICE; if (!pack) { au.src = `assets/voice/${at}_${k}.mp3`; au.play().catch(() => stop()); return; }
      /* online copy: all clips of one kind are packed in one file; D_VOICE holds [start, length] */
      const [from, len] = pack[k][at], go = u => { if (b.getAttribute('aria-pressed') !== 'true') return; au.src = u; au.currentTime = from; au.play().catch(() => stop()); clearTimeout(au.end); au.end = setTimeout(stop, len * 1000 + 350); };
      (pack.url ||= {})[k] ? go(pack.url[k]) : fetch(`assets/voice/${k}.mp3`).then(x => x.blob()).then(x => go(pack.url[k] = URL.createObjectURL(x))).catch(() => stop()); };
    const listen = (k, t) => `<button class="btn listen" data-say="${k}" aria-pressed="false">${t}</button>`;
    const points = q => [...q[2].replace(/[`*]/g, '').split(/(?<=[.؟])\s+(?=\S)/), q[5].replace(/[`*]/g, '')].map(x => x.trim()).filter(x => x.length > 8).slice(0, 5);

    const toc = () => {
      stop(); clearInterval(tick); mock = null;
      body.innerHTML = `<div class="book toc"><div class="page"><h2>فهرس الكتاب</h2><p class="muted">اضغط فصلًا لتبدأ منه. الشريط يبيّن ما أتقنته.</p>${chapters.map((c, i) => { const L = DEFENSE.map((q, j) => j).filter(j => DEFENSE[j][0] === c), k = L.filter(j => S[j] === 2).length; return `<button class="ch" data-p="${L[0]}"><b>${i + 1}</b><span>${c}<small>أتقنت ${k} من ${L.length}</small></span><i><u style="width:${k / L.length * 100}%"></u></i></button>`; }).join('')}</div></div>`;
      $$('[data-p]', body).forEach(b => b.onclick = () => { at = +b.dataset.p; page(); });
    };

    const page = (auto) => {
      stop(); clearInterval(tick); open = false; t0 = Date.now();
      const q = DEFENSE[at], e = DEFENSE_EN[at], n = chapters.indexOf(q[0]) + 1; if (!mock) { Store.d.page = at; Store.save(); }
      const pos = mock ? `السؤال ${mock.i + 1} من ${mock.L.length}` : `صفحة ${at + 1} من ${DEFENSE.length}`;
      body.innerHTML = `<div class="book"><section class="page ask"><header><span class="tag">${mock ? 'مناقشة تجريبية' : `الفصل ${n}: ${q[0]}`}</span>${q[6] ? '<span class="tag bad">سؤال صعب</span>' : ''}<span class="mono small muted" id="b-time" style="margin-inline-start:auto"></span></header>
        <p class="who">المناقش يسأل:</p>${ar() ? `<h2>${mi(q[1])}</h2>` : ''}${en() ? `<p class="en ${ar() ? '' : 'big'}" lang="en">${mi(e[0])}</p>` : ''}
        <div class="row">${ar() ? listen('qa', 'اسمع السؤال') : ''}${en() ? listen('qe', 'Listen') : ''}</div>
        <label class="small muted" for="b-note">أجب بصوت عالٍ، أو اكتب رؤوس أقلام:</label><textarea id="b-note" rows="4" placeholder="ما أول جملة ستقولها؟"></textarea>
        <button class="btn pri" id="b-open">انتهيت، افتح الجواب</button><footer>${pos}</footer></section>
        <section class="page ans" id="b-ans"><div class="closed"><b>؟</b><p>أجب أولًا، ثم افتح هذه الصفحة.</p></div></section></div>
        <div class="row pager">${mock ? '<button class="btn" id="b-quit">أنهِ المناقشة</button>' : `<button class="btn" id="b-prev" ${at ? '' : 'disabled'}>الصفحة السابقة</button>`}<span style="flex:1"></span><button class="btn pri" id="b-next">${mock ? (mock.i + 1 < mock.L.length ? 'السؤال التالي' : 'اعرض النتيجة') : 'الصفحة التالية'}</button></div>`;
      const limit = 90, show = () => { const s = Math.round((Date.now() - t0) / 1000), b = $('#b-time', r); if (!b) return clearInterval(tick); if (open) return; const left = limit - s; b.textContent = mock ? (left > 0 ? `${left} ث` : 'انتهى الوقت') : `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; b.style.color = mock && left < 15 ? 'var(--bad)' : ''; }; show(); tick = setInterval(show, 1000);
      $$('[data-say]', r).forEach(b => b.onclick = () => say(b.dataset.say));
      $('#b-open', r).onclick = reveal; $('#b-next', r).onclick = next;
      const p = $('#b-prev', r); if (p) p.onclick = () => { if (at) { at--; page(1); } };
      const z = $('#b-quit', r); if (z) z.onclick = report;
      if (auto) { body.firstElementChild.classList.add('turn'); say(ar() ? 'qa' : 'qe'); }
    };

    const reveal = () => {
      if (open) return; open = true; stop(); const q = DEFENSE[at], e = DEFENSE_EN[at], P = points(q); $('#b-open', r).disabled = true;
      $('#b-ans', r).innerHTML = `<header><span class="tag good">الجواب النموذجي</span></header>${ar() ? `<p class="model">${mi(q[2])}</p>` : ''}${en() ? `<p class="en" lang="en">${mi(e[1])}</p>` : ''}<div class="row">${ar() ? listen('aa', 'اسمع الجواب') : ''}${en() ? listen('ae', 'Listen') : ''}</div>
        ${ar() ? `<details><summary>لو سألك: اشرح أكثر</summary><div><p><strong>تقنيًا:</strong> ${mi(q[3])}</p><p><strong>مثال من مشروعك:</strong> ${mi(q[4])}</p></div></details>` : ''}
        <h3>قيّم جوابك: ما الذي ذكرته؟</h3><div class="ticks">${P.map((x, i) => `<label><input type="checkbox" data-t="${i}"> ${esc(x)}</label>`).join('')}</div><p id="b-score" aria-live="polite" class="small muted">علّم النقاط التي قلتها فعلًا.</p>`;
      $('#b-ans', r).classList.add('open'); $$('#b-ans [data-say]', r).forEach(b => b.onclick = () => say(b.dataset.say));
      const mark = () => { const k = $$('[data-t]:checked', r).length, s = k / P.length; S[at] = s >= .6 ? 2 : 1; if (mock) mock.R[mock.i] = s; Store.save(); $('#b-score', r).textContent = `${k} من ${P.length}. ` + (s >= .6 ? 'جواب مقنع. جرّب قوله مرة ثانية بثقة أكبر.' : k ? 'بداية جيدة. أعد صياغته مع النقاط الناقصة.' : 'لا بأس، اقرأ الجواب ثم قله بكلماتك.'); };
      if (mock) mock.R[mock.i] = 0; $$('[data-t]', r).forEach(b => b.onchange = mark);
      if (innerWidth < 1000) $('#b-ans', r).scrollIntoView({ block: 'start' });
    };

    const next = () => { if (mock) { if (mock.i + 1 < mock.L.length) { mock.i++; at = mock.L[mock.i]; page(1); } else report(); } else if (at + 1 < DEFENSE.length) { at++; page(1); } else toc(); };

    const start = () => {
      const pick = (L, n) => { const a = [...L], o = []; while (o.length < n && a.length) o.push(a.splice(Math.floor(Math.random() * a.length), 1)[0]); return o; };
      const all = DEFENSE.map((q, i) => i), hard = pick(all.filter(i => DEFENSE[i][6]), 4), easy = pick(all.filter(i => !DEFENSE[i][6]), 6);
      mock = { L: [...easy.sort((a, b) => a - b), ...hard], i: 0, R: [] }; at = mock.L[0]; page(1);
    };

    const report = () => {
      stop(); clearInterval(tick); const M = mock; mock = null; const done = M.L.filter((_, i) => M.R[i] != null).length, avg = done ? M.R.reduce((a, b) => a + (b || 0), 0) / M.L.length : 0;
      body.innerHTML = `<div class="book toc"><div class="page"><h2>نتيجة المناقشة التجريبية</h2><p class="num">${Math.round(avg * 100)}%</p><p>${done < M.L.length ? `أجبت عن ${done} من ${M.L.length}، وما تركته يُحسب صفرًا.` : avg >= .7 ? 'أداء قوي. ركّز على صياغة الجملة الأولى في كل جواب.' : 'راجع الأسئلة الأضعف في القائمة، ثم أعد المناقشة.'}</p>${tbl([{ t: 'السؤال', k: 0 }, { t: 'الفصل', k: 1 }, { t: 'تغطية النقاط', k: 2, n: 1 }, { t: '', k: 3, f: v => `<button class="btn" data-p="${v}">افتح الصفحة</button>` }], M.L.map((q, i) => [DEFENSE[q][1].replace(/[`*]/g, ''), DEFENSE[q][0], M.R[i] == null ? '—' : Math.round(M.R[i] * 100) + '%', q]))}<button class="btn pri" id="b-again">مناقشة جديدة</button></div></div>`;
      $$('[data-p]', body).forEach(b => b.onclick = () => { at = +b.dataset.p; page(); }); $('#b-again', r).onclick = start;
    };

    const lg = () => $$('#b-lang button', r).forEach(b => b.setAttribute('aria-pressed', b.dataset.l === lang));
    $$('#b-lang button', r).forEach(b => b.onclick = () => { lang = Store.d.lang = b.dataset.l; Store.save(); lg(); if ($('#b-open', r)) page(); });
    $('#b-mock', r).onclick = start; $('#b-toc', r).onclick = toc; lg(); page();
    addEventListener('hashchange', () => { stop(); clearInterval(tick); }, { once: true });
  }
});
