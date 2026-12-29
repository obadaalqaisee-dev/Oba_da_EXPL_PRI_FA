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
 ['أهلًا بكم. في هذا الفيديو نتجول معًا في منصة تعلم مشروع التنبؤ بأعطال الآلات وتقييم المخاطر.', async () => { }],
 ['سأفتح الأقسام أمامكم، وأضغط الأزرار، وأغير القيم. كل ما ترونه هو الموقع نفسه وهو يعمل.', async () => { await zz(400); document.getElementById('ti').classList.add('off'); await moveTo(1100, 420); }]]),
...C('الصفحة الرئيسية', [
 ['هذه الصفحة الرئيسية. على اليمين قراءات الآلة، وعلى اليسار شبكة من 400 مربع. كل مربع شجرة قرار حقيقية من نموذج المشروع.', async () => { await hov('#h-in'); await zz(1200); await hov('#h-f'); }],
 ['الآن الآلة في وضع طبيعي. الدرجة قريبة من الصفر والخطر منخفض. سأضغط مثال الحمل الزائد.', async () => { await hov('#h-r'); await zz(1800); await clk('[data-preset]', 1); }],
 ['تحولت معظم المربعات إلى البرتقالي. الدرجة أصبحت 0.98 والخطر عالٍ. النموذج يعمل داخل المتصفح، ونتائجه مطابقة لنسخة بايثون.', async () => { await hov('#h-s'); await zz(1500); await hov('#h-r'); }],
 ['لو خفضت العزم فقط، ماذا يحدث؟ راقبوا المربعات وهي تنطفئ.', async () => { await drag('#h-in-3', 38, 3200); }],
 ['وأسفلها تجدون المشكلة، ونتائج الاختبار الفعلية، وتحذيرًا صريحًا بأن البيانات اصطناعية.', async () => { await h2(0); await zz(1200); await h2(1); }],
 ['وهذا الزر يشغّل رحلة القراءة خطوة بخطوة من الآلة حتى التفسير.', async () => { await h2(2); await clk('#h-run'); }]]),
...C('التنقل', [
 ['قائمة الأقسام على اليمين. الدائرة بجانب كل قسم تمتلئ عندما تنهيه، والشريط في الأعلى يبين تقدمك.', async () => { W().scrollTo(0, 0); await hov('#nav a', 3); await zz(900); await hov('#pt'); }],
 ['وللبحث اضغط هنا أو استعمل اختصار لوحة المفاتيح. سأبحث عن كلمة threshold.', async () => { await clk('#searchbtn'); await type('#sr input', 'threshold'); }],
 ['ظهرت الملفات والمصطلحات والأسئلة المتعلقة بها. البحث يشمل كل محتوى المنصة.', async () => { await hov('#sr li', 2); await zz(900); await hov('#sr li', 5); await zz(1200); W().dispatchEvent(new (W().KeyboardEvent)('keydown', { key: 'Escape' })); }]]),
...C('ببساطة', [
 ['في بداية كل قسم صندوق اسمه ببساطة. فيه الفكرة بلغة سهلة، ومثال من الحياة، وأهم شيء تتذكره.', async () => { await nav('evaluation'); await hov('.simple .idea'); await zz(1500); await hov('.simple .grid p', 0); await zz(900); await hov('.simple .grid p', 1); }],
 ['والأجزاء المتقدمة مطوية تحت عنوان للتعمق. إذا أردت كل شيء مفتوحًا، اختر كل التفاصيل. وسنكمل الجولة هكذا.', async () => { await see('details.deep', 0, 250); await zz(1500); await see('main h1'); await clk('[data-mode=full]'); }]]),
...C('معمارية النظام', [
 ['ننتقل إلى معمارية النظام. هذا مسار التشغيل: من يرسل الطلب، ومن يحسب، ومن يخزن.', async () => { await nav('architecture'); await hov('#a-g'); }],
 ['أضغط سياسة الكشف. الأزرق يغذي هذا المكوّن، والأصفر يعتمد عليه. وفي الأسفل: ما هو، ولماذا نحتاجه، وماذا يستقبل وينتج.', async () => { await clk('.node[data-n=policy]'); await zz(1500); await see('#a-d', 0, 260); }],
 ['والآن السؤال الأجمل: ماذا لو حذفناه؟ أفعّل هذا الزر وأختار قاعدة البيانات، فيبهت كل ما يأتي بعدها.', async () => { await see('main h1'); await clk('#a-rm'); await clk('.node[data-n=db]'); }],
 ['وهناك أيضًا مسار التدريب، من ملف البيانات حتى الاختبار النهائي. وأي اسم ملف هنا يفتح شرحه مباشرة.', async () => { await clk('#a-rm'); await clk('#a-v button', 1); await clk('.node[data-n=thr]'); await zz(700); await hov('#a-d [data-file]'); }]]),
...C('البيانات والمعالجة', [
 ['قسم البيانات يبدأ بالأعمدة الأربعة عشر ودور كل عمود. الأخضر مدخل، والأحمر مستبعد.', async () => { await nav('data'); await see('#d-cols', 0, 110); }],
 ['ثم توزيع كل خاصية. هذا العزم: الأعطال بالبرتقالي على الطرفين. وأستطيع اختيار خاصية أخرى، مثل القدرة.', async () => { await h2(1); await hov('#d-h'); await zz(2200); await pick('#d-f', 'Power'); }],
 ['وهنا مختبر المعالجة. أحرك القراءة فتتغير الخصائص المهندسة، ثم القيم بعد التوحيد كما تصل إلى النموذج فعلًا.', async () => { await h2(4); await zz(600); await drag('#d-in-4', 60, 2600); }],
 ['ثم شرح تفاعلي لتقنية SMOTE. كل ضغطة تولّد عطلًا جديدًا بين عطلين حقيقيين. ويوضح القسم أنها ليست في النموذج النهائي.', async () => { await h2(6); await clk('#d-sm'); await clk('#d-sm'); await clk('#d-sm20'); }],
 ['وتمرين عن تسريب البيانات. إدخال عمود نوع العطل: تسريب أم لا؟ أجيب، فأحصل على الشرح فورًا.', async () => { await h2(7); await clk('[data-l="0"][data-a="1"]'); await zz(800); await clk('[data-l="2"][data-a="0"]'); }]]),
...C('نماذج التعلم الآلي', [
 ['في قسم النماذج يظهر النموذج المنشور وحده أولًا، بمعاملاته الحقيقية، حتى لا يختلط بنماذج التجارب.', async () => { await nav('models'); await hov('#m-hp'); }],
 ['وهنا ندخل إلى شجرة حقيقية. أغير رقم الشجرة، فأرى الأسئلة التي مرت بها القراءة حتى الورقة الأخيرة.', async () => { await h2(0); await drag('#m-t', 240, 3000); }],
 ['ثم مقارنة 13 نموذجًا. لو رتبناها حسب Accuracy لبدت كلها ممتازة. وبمقياس Average Precision يظهر الفرق الحقيقي.', async () => { await h2(1); await clk('#m-m button', 5); await zz(2200); await clk('#m-m button', 3); }],
 ['وبطاقة لكل خوارزمية: كيف تعمل، وكيف تتعلم، ومزاياها وعيوبها، ودورها في مشروعنا.', async () => { await h2(3); await clk('#m-c button', 4); await zz(900); await clk('#m-c button', 9); }]]),
...C('التقييم ومحاكي العتبة', [
 ['نصل إلى أهم قسم، وهو محاكي العتبة. نحن على بيانات التحقق، والعتبة 0.45 .', async () => { await nav('evaluation'); await hov('#e-t'); }],
 ['سأخفض العتبة إلى 0.05 . لاحظوا مصفوفة الالتباس: اكتشفنا أعطالًا أكثر، لكن الإنذارات الكاذبة قفزت.', async () => { await drag('#e-t', .05, 2600); await hov('.cm button', 1); }],
 ['والعكس عند 0.90 . لا إنذارات كاذبة، لكن أعطالًا أكثر تفلت منا. فكل عتبة لها ثمن.', async () => { await drag('#e-t', .9, 2400); await hov('.cm button', 2); }],
 ['أعود إلى 0.45 . وإذا ضغطت خانة الأعطال الفائتة تظهر سجلاتها. معظمها من نوع واحد: تآكل الأداة.', async () => { await clk('[data-t="0.45"]'); await clk('[data-c=fn]'); await see('#e-cm', 0, 120); await hov('#e-l td', 2); }],
 ['ويمكنني الانتقال إلى بيانات الاختبار. تظهر فورًا رسالة تنبه أن هذا للفهم فقط، لا لاختيار العتبة.', async () => { await see('main h1'); await clk('#e-s button', 1); await hov('#e-w'); }],
 ['وفي الأسفل نغير قيمة بيتا، ونرى كيف تتغير أفضل عتبة عندما نعطي اكتشاف الأعطال أهمية أكبر.', async () => { await h2(2); await drag('#e-b', 6, 2200); }]]),
...C('التفسير بـ SHAP', [
 ['قسم SHAP يجيب عن سؤال لماذا. هذا تفسير قراءة حمل زائد: نبدأ من المتوسط المرجعي، ثم يضيف العزم وتآكل الأداة أكبر دفعة نحو العطل.', async () => { await nav('shap'); await h2(1); await hov('#s-w rect', 1); await zz(1200); await hov('#s-w rect', 2); }],
 ['أغير القراءة إلى قدرة منخفضة، فيُحسب التفسير من جديد: 64 تشكيلة على 100 سجل مرجعي، في أقل من ثانية.', async () => { await clk('[data-preset]', 3); await hov('#s-ms'); }],
 ['وهذه الأزرار تشرح كيف تُبنى القيمة. أضيف العزم وحده، ثم السرعة، وأراقب كيف تتغير الدرجة المتوقعة.', async () => { await h2(2); await clk('#s-co button', 4); await zz(900); await clk('#s-co button', 3); }],
 ['ثم الرسوم الأصلية من المشروع مع طريقة قراءتها، وتوضيح لماذا نستعمل ExactExplainer.', async () => { await h2(4); await zz(1800); await h2(5); }]]),
...C('كشف الشذوذ', [
 ['في كشف الشذوذ أضغط في أي مكان من الرسم لأضع قراءة جديدة. الخطوط تصلها بأقرب جيرانها.', async () => { await nav('anomaly'); await h2(0); const g = async (x, y) => { const s = el('#n-g svg'), r = s.getBoundingClientRect(); await moveTo((r.left + r.width * x) * Z, (r.top + r.height * y) * Z); s.dispatchEvent(new (W().MouseEvent)('click', { bubbles: true, clientX: cx / Z, clientY: cy / Z })); }; await g(.75, .25); await zz(900); await g(.27, .42); }],
 ['وهنا الكاشف الحقيقي بجانب نموذج العطل. فرق حرارة غريب يجعل القراءة شاذة، ومع ذلك لا يتوقع النموذج عطلًا. سؤالان مختلفان.', async () => { await h2(1); await clk('[data-x]', 4); await hov('#n-o'); }],
 ['وهذه سياسة الكشف. أفعّل اعتراض كل نموذج، فأرى سبب السجل وشدته. وحتى لو توقف الكاشف يبقى إنذار العطل يعمل.', async () => { await h2(2); await clk('#n-a'); await clk('#n-f'); await zz(1000); await clk('#n-x'); }]]),
...C('أنماط العطل', [
 ['قسم أنماط العطل. لكل نمط قاعدته وموقعه على الرسم. هذا عطل القدرة، خارج الخطين المتقطعين. وهذا الإجهاد الزائد.', async () => { await nav('modes'); await hov('#o-s'); await zz(2000); await clk('#o-m button', 3); }],
 ['والجدول يعرض كم اكتشفنا من كل نمط. الصف المظلل هو نقطة الضعف: 1 من 10 في تآكل الأداة، ويشرح القسم السبب والحل.', async () => { await h2(1); await hov('#o-t tr.hl'); await zz(2000); await h2(2); }]]),
...C('تقييم المخاطر', [
 ['في تقييم المخاطر أحرك الدرجة، فينتقل المستوى من منخفض إلى متوسط إلى عالٍ، مع التوصية.', async () => { await nav('risk'); await drag('#r-s', .7, 3000); }],
 ['والآن درجة منخفضة، لكن الأداة عمرها 215 دقيقة. ارتفع المستوى إلى متوسط بسبب فحص عمر الأداة.', async () => { await drag('#r-s', .04, 1200); await drag('#r-w', 215, 1500); await hov('#r-o .lv'); }]]),
...C('الخلفية والـ API وقاعدة البيانات', [
 ['قسم الخلفية يتتبع طلبًا من الضغطة إلى الرد. أرسل قراءة صحيحة، فتمر على كل طبقة ويعود الرمز 200.', async () => { await nav('engineering'); await clk('#g-go'); await zz(2800); await hov('#g-st'); }],
 ['وإذا أرسلت عزمًا خارج الحدود يتوقف الطلب عند Pydantic بالرمز 422، ولا يصل إلى النموذج أبدًا.', async () => { await pick('#g-c', 'range'); await clk('#g-go'); await zz(1600); await hov('#g-r'); }],
 ['وهنا كل نقاط الخدمة مع بحث، ثم جداول قاعدة البيانات الثمانية، وأعمدة كل جدول.', async () => { await h2(3); await zz(1400); await h2(4); await clk('#g-tb button', 2); }],
 ['وهذه محاكاة لعامل SHAP. أوقفه وأضيف طلبين فينتظران. أشغله، فيبدأ بالطلب الحرج أولًا.', async () => { await h2(5); await clk('#w-p'); await clk('#w-w'); await clk('#w-c'); await zz(900); await clk('#w-p'); }],
 ['ثم لقطات حقيقية من تطبيق Streamlit وهو يعمل.', async () => { await h2(6); await zz(1200); await hov('#g-sh img', 1); }]]),
...C('مستكشف الملفات', [
 ['مستكشف الملفات يضم 655 ملفًا من المستودع. النقطة الملونة تعني ملفًا مهمًا له شرح كامل.', async () => { await nav('files'); await hov('.tree .imp', 3); }],
 ['أكتب اسم دالة، مثل decide، فيظهر الملف الذي يحويها. أفتحه، وأجد تسع إجابات: ما هو، ولماذا وُجد، ومن يستعمله.', async () => { await type('#f-q', 'decide'); await clk('.tree [data-f="src/detection_policy.py"]'); await zz(600); await hov('#f-d dl'); }],
 ['وفي الأسفل خريطة العلاقات. أضغط ملفًا في الخريطة فأنتقل إليه، وهكذا أتتبع المشروع كله.', async () => { await see('#f-g', 0, 160); await clk('#f-g .node:not(.sel)', 0); }]]),
...C('توثيق المشروع', [
 ['وهذا قسم التوثيق، وهو تقرير التخرج مشروحًا بالعربية فصلًا فصلًا، مع مخططاته الأصلية.', async () => { await nav('docs'); await zz(1200); await clk('#u-c button', 1); }],
 ['جدول المتطلبات يربط كل متطلب بالملف الذي ينفذه. وأي مخطط أضغطه يكبر على الشاشة كاملة.', async () => { await see('#u-1', 0, 100); await zz(2200); await see('#u-5', 0, 100); await clk('[data-zoom*=dfd1]'); }],
 ['وفي آخر تبويب مقارنة بين التقرير والكود، بالمواضع التي تحتاج تعديلًا قبل التسليم.', async () => { D().getElementById('zoom').classList.remove('on'); await see('main h1'); await clk('#u-c button', 4); await zz(500); await see('#u-0', 0, 110); }]]),
...C('التقنيات والاختبار والحدود', [
 ['قسم التقنيات يشرح كل أداة: لماذا اخترناها، وأين استعملناها، وما بديلها. والمقارنات معلَّمة حتى لا تختلط بالإنتاج.', async () => { await nav('tech'); await clk('#c-f button', 3); await zz(1200); await clk('#c-l summary', 1); }],
 ['وقسم الاختبار والنشر يعرض ملفات الاختبار وخدمات Docker الثلاث. ثم قسم الحدود، واقرؤوه جيدًا قبل المناقشة.', async () => { await nav('testing'); await zz(2200); await nav('limits'); await clk('#l-l summary', 2); }]]),
...C('التدريب والاختبارات', [
 ['في نهاية كل قسم أسئلة تحقق. أجيب، فأرى الصواب والشرح. وعند 60% فأكثر يُحتسب القسم مكتملًا.', async () => { await see('#quiz', 0, 100); await clk('#quiz .opt', 1); }],
 ['البطاقات التعليمية: أقرأ المصطلح، وأقول تعريفه، ثم أقلب البطاقة.', async () => { await nav('cards'); await zz(900); await clk('#k-c'); await zz(900); await clk('#k-yes'); }],
 ['وفي قسم اشرحها بنفسك أكتب شرحي، فيفحص هل ذكرت النقاط الأساسية. وهو فحص كلمات مفتاحية، لا ذكاء اصطناعي.', async () => { await nav('explain'); await type('#x-a', 'الآلات تتعطل فجأة، والنظام يقرأ العزم ويتوقع الخطر'); await clk('#x-c'); }]]),
...C('كتاب المناقش', [
 ['وهذا أهم قسم قبل يوم المناقشة: كتاب المناقش. في كل صفحة يطرح المناقش سؤالًا بصوته، بالعربية والإنجليزية.', async () => { await nav('book'); await zz(700); await hov('.ask h2'); await zz(1200); await hov('.ask .listen'); }],
 ['وتحت السؤال أربعة خيارات باللغتين. أختار جوابًا خاطئًا عمدًا، فيظهر بالأحمر، ويظهر الصحيح بالأخضر.', async () => { await zz(900); await clk('.opt[data-o="2"]'); await zz(600); await hov('.opt.yes'); }],
 ['وفي الصفحة المقابلة الجواب النموذجي بالعربية والإنجليزية، ثم الشرح التقني ومثال من المشروع.', async () => { await see('.book', 0, 90); await hov('.model'); await zz(900); await clk('#b-ans summary'); }],
 ['وفهرس الكتاب يعرض الفصول، وما أتقنته من كل فصل.', async () => { await see('main h1'); await clk('#b-toc'); await zz(300); await see('.toc', 0, 100); }],
 ['وعندما تستعد، ابدأ مناقشة تجريبية: عشرة أسئلة، آخرها الأصعب، ولكل سؤال 90 ثانية، ثم نتيجة كاملة.', async () => { await see('main h1'); await clk('#b-mock'); await zz(900); await hov('#b-time'); }],
 ['وإذا أردت قائمة سريعة للبحث والمراجعة، فالأسئلة كلها في هذا القسم.', async () => { await nav('defense'); await type('#v-q', 'SMOTE'); }],
 ['وبعدها الاختبار الشامل. في نهايته تعرف الأقسام التي عليك مراجعتها.', async () => { await nav('exam'); await clk('#q-x .opt', 0); await zz(500); await see('#q-x .q', 2, 150); }]]),
...C('الختام', [
 ['نصيحتي: قسمان كل يوم، مع أسئلتهما. وشاهدوا الفيديو الأول، ففيه شرح التطبيق نفسه.', async () => { await nav('home'); await see('#h-links', 0, 300); }],
 ['ثم تدربوا على الأسئلة بصوت عالٍ. بالتوفيق.', async () => { const t = document.getElementById('ti'); await zz(500); t.innerHTML = '<h1>بالتوفيق في المناقشة</h1><p>الصوت مولّد آليًا بنموذج Supertonic 3</p>'; t.classList.remove('off'); }]])];
document.getElementById('ti').innerHTML = '<h1>شرح النظام التفاعلي لمشروع<br>التنبؤ بأعطال الآلات وتقييم المخاطر</h1><p>جولة كاملة داخل المنصة</p>';
let EN = []; fetch('tour_en.txt').then(r => r.text()).then(t => { EN = t.trim().split('\n'); });
const says = () => STEPS.map(s => s.say);
async function play(i, ms) { const s = STEPS[i], t = performance.now(); document.getElementById('cp').innerHTML = `<p>${s.say.replace(/\s+([.،])/g, '$1')}</p><p class="e" lang="en">${EN[i]}</p>`; document.getElementById('cn').textContent = s.c; await s.run(); const left = ms - (performance.now() - t); if (left > 0) await zz(left); return Math.round(-left); }
