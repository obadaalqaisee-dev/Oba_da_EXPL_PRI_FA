/* Live tour of the real website: every step clicks / drags the real controls while a sentence is spoken. */
const Z = 1.28, fr = document.getElementById('fr'), cu = document.getElementById('cu'), W = () => fr.contentWindow, D = () => W().document;
let cx = 960, cy = 500; const zz = ms => new Promise(r => setTimeout(r, ms)), ease = t => t < .5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2;
const anim = (ms, f) => new Promise(r => { const t0 = performance.now(), go = n => { const t = Math.min(1, (n - t0) / ms); f(ease(t)); t < 1 ? requestAnimationFrame(go) : r(); }; requestAnimationFrame(go); });
const put = (x, y) => { cx = x; cy = y; cu.style.transform = `translate(${x}px,${y}px)`; }; put(cx, cy);
const el = (s, i = 0) => { const e = D().querySelectorAll(s)[i]; if (!e) throw new Error('tour: missing ' + s + ' #' + i); return e; };
const mid = e => { const r = e.getBoundingClientRect(); return [(r.left + r.width / 2) * Z, (r.top + Math.min(r.height / 2, 300)) * Z]; };
const moveTo = (x, y, ms = 650) => { const a = cx, b = cy; return anim(ms, t => put(a + (x - a) * t, b + (y - b) * t)); };
async function see(s, i, top = 130, ms = 900) { const e = typeof s === 'string' ? el(s, i) : s, y = W().scrollY, r = e.getBoundingClientRect(), max = D().documentElement.scrollHeight - W().innerHeight, to = Math.max(0, Math.min(max, y + r.top - top)); if (Math.abs(to - y) > 6) await anim(ms, t => W().scrollTo({ top: y + (to - y) * t, behavior: 'instant' })); return e; }
async function vis(e) { const r = e.getBoundingClientRect(); if (r.top < 80 || r.bottom > W().innerHeight - 20) await see(e, 0, Math.max(100, W().innerHeight / 2 - r.height / 2), 700); }
async function hov(s, i, ms) { const e = el(s, i); await vis(e); await moveTo(...mid(e), ms); e.dispatchEvent(new (W().PointerEvent)('pointermove', { bubbles: true, clientX: cx / Z, clientY: cy / Z })); return e; }
async function clk(s, i) { await hov(s, i); const e = el(s, i), R = document.getElementById('ri'); R.style.left = cx + 'px'; R.style.top = cy + 'px'; R.animate([{ opacity: 1, transform: 'scale(.3)' }, { opacity: 0, transform: 'scale(1.200)' }], 450); await zz(120); e.dispatchEvent(new (W().MouseEvent)('click', { bubbles: true, clientX: cx / Z, clientY: cy / Z })); await zz(250); }
async function drag(s, to, ms = 1800, i) { const e = el(s, i); await vis(e); const a = +e.value, mn = +e.min, mx = +e.max, pos = v => { const r = e.getBoundingClientRect(); return [(r.left + 8 + (r.width - 16) * (v - mn) / (mx - mn)) * Z, (r.top + r.height / 2) * Z]; }; await moveTo(...pos(a), 500); await anim(ms, t => { e.value = a + (to - a) * t; e.dispatchEvent(new (W().Event)('input', { bubbles: true })); put(...pos(+e.value)); }); }
async function type(s, txt) { const e = await hov(s); e.focus(); e.value = ''; for (const c of txt) { e.value += c; e.dispatchEvent(new (W().Event)('input', { bubbles: true })); await zz(70); } }
async function pick(s, v) { const e = await hov(s); e.value = v; e.dispatchEvent(new (W().Event)('change', { bubbles: true })); await zz(150); }
const nav = async id => { const e = el(`#nav a[data-id=${id}]`); e.scrollIntoView({ block: 'nearest' }); await moveTo(...mid(e), 600); await clk(`#nav a[data-id=${id}]`); await zz(300); };
const h2 = (n, top) => { const L = [...D().querySelectorAll('main h2')].filter(e => !e.closest('.simple')); return see(L[n], 0, top || 100); };
const C = (t, a) => a.map((x, i) => ({ c: t, say: x[0], run: x[1], first: !i }));
const STEPS = [
...C('البداية', [
 ['أهلًا بك. هذه جولة سريعة في الموقع بشكله الجديد.', async () => { }],
 ['أول ما تفتحه يبدأ درس من تسع خطوات. في كل شاشة فكرة واحدة، وشيء تجربه بيدك.', async () => { document.getElementById('ti').classList.add('off'); await zz(500); await hov('.path li', 4); await zz(900); await clk('#l-w button', 0); await zz(900); await clk('#l-w button', 2); }]]),
...C('الدرس', [
 ['اضغط زر التالي لتنتقل. وهنا تضغط أي رقم على الآلة لتعرف معناه.', async () => { await clk('.lnav .pri'); await zz(500); await clk('.choice button', 4); await zz(900); await clk('.choice button', 5); }],
 ['وفي خطوة التعلم تخمّن أنت: هل تعطلت الآلة أم لا؟', async () => { await clk('.lnav .pri'); await zz(700); await clk('#l-g [data-a="1"]', 0); }],
 ['وفي خطوة الغابة تضغط هذا الزر، فتركب أداة جديدة، ويختفي الخطر أمامك.', async () => { W().location.hash = 'start/5'; await zz(700); await clk('#l-n'); await zz(1200); await hov('#l-s'); }],
 ['وفي آخر خطوة تجد القصة كاملة، ونصًا قصيرًا تقوله بصوتك في المناقشة.', async () => { W().location.hash = 'start/9'; await zz(600); await hov('.story li', 2); await zz(900); await see('.speech', 0, 120); }]]),
...C('الأقسام', [
 ['وعندما تريد التفاصيل، افتح كل الأقسام واختر موضوعًا.', async () => { W().scrollTo(0, 0); await clk('#menu'); await zz(500); await clk('#side summary', 0); await zz(500); await clk('#nav a[data-id=evaluation]'); }],
 ['كل قسم يبدأ بصندوق أصفر: الفكرة، ومثال من الحياة، وأهم شيء تتذكره.', async () => { await hov('.simple .idea'); await zz(1200); await hov('.simple .grid p', 0); await zz(700); await hov('.simple .grid p', 1); }],
 ['ثم موضوع واحد في كل شاشة، وفوقه سطر يقول لك ماذا تفعل. هنا مثلًا نحرك العتبة.', async () => { await clk('.pnav .pri'); await zz(500); await drag('#e-t', .1, 2600); }],
 ['والمواضيع المتقدمة وحدها في شاشة اختيارية. تستطيع تخطيها.', async () => { await clk('.ptabs button', 4); await zz(400); await hov('details.deep:not([hidden]) summary', 0); }],
 ['وفي النهاية أسئلة قصيرة تتأكد بها من فهمك.', async () => { await clk('.pnav .pri'); await zz(400); await hov('#quiz .opt', 1); }]]),
...C('المناقشة', [
 ['وقبل المناقشة افتح كتاب المناقش. فيه 80 سؤالًا، تختار الجواب ثم ترى الشرح.', async () => { W().location.hash = 'book'; await zz(600); await clk('.opt[data-o="0"]'); await zz(700); await see('.book', 0, 90); await hov('.model'); }],
 ['ابدأ الآن بالخطوة الأولى، ولا تستعجل. بالتوفيق.', async () => { const t = document.getElementById('ti'); W().location.hash = 'start/1'; await zz(1800); t.innerHTML = '<h1>ابدأ بالخطوة الأولى</h1><p>الصوت مولّد آليًا بنموذج Supertonic 3</p>'; t.classList.remove('off'); }]])];
document.getElementById('ti').innerHTML = '<h1>جولة سريعة في الموقع</h1><p>كيف تدرس مشروعك خطوة خطوة</p>';
let EN = []; fetch('tour_en.txt').then(r => r.text()).then(t => { EN = t.trim().split('\n'); });
const says = () => STEPS.map(s => s.say);
async function play(i, ms) { const s = STEPS[i], t = performance.now(); document.getElementById('cp').innerHTML = `<p>${s.say.replace(/\s+([.،])/g, '$1')}</p><p class="e" lang="en">${EN[i]}</p>`; document.getElementById('cn').textContent = s.c; await s.run(); const left = ms - (performance.now() - t); if (left > 0) await zz(left); return Math.round(-left); }
