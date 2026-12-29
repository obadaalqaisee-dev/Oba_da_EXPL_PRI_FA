/* Video 1: the project's own application, recorded live, for teammates who are new to the project.
   node app_tour.js script > steps.json                     (sentences for narrate.py and build_tour.py)
   VIDEO_LANG=en before any of these: English application, voice and cards, with Arabic subtitles.
   node app_tour.js record durations.json outDir [from to]  (needs the API on 8000, the SHAP worker and Streamlit on 8501, empty database)
   node app_tour.js dry outDir [first step]                 (fast run, one screenshot per step) */
const fs = require('fs'), path = require('path');
const wait = ms => new Promise(r => setTimeout(r, ms));
const EN = process.env.VIDEO_LANG === 'en', WORDS = require('./app_words_en.json');
const T = t => EN ? (t === 'متوسط' ? /^medium$/i : WORDS.screen[t] || t) : t;             // the same label on the English screen
let p, F;                                                   // shell page, application frame
const key = k => F.locator(`.st-key-${k}`).first();          // a re-render can show two copies for a moment
const btn = k => key(k).locator('button:enabled').first();
const text = t => F.getByText(T(t), { exact: false }).locator('visible=true').first();
const tab = i => F.locator('[role=tab]').nth(i);

async function centre(l) { let b = null; for (let k = 0; k < 12 && !b; k++) { b = await l.boundingBox().catch(() => null); if (!b) await wait(250); }   // the page may be re-rendering
  return [b.x + b.width / 2, b.y + Math.min(b.height / 2, 200)]; }
async function move(x, y, ms = 650) { await p.evaluate(([x, y, ms]) => moveTo_(x, y, ms), [x, y, ms]); }
/* scroll the application smoothly until the element sits `top` pixels below its upper edge */
async function see(l, top = 120, ms = 900) {
  await l.waitFor({ state: 'visible', timeout: 15000 });
  await l.evaluate((e, [top, ms]) => new Promise(done => {
    setTimeout(done, ms + 800);
    let s = e.parentElement; while (s && !(s.scrollHeight > s.clientHeight + 4 && /auto|scroll/.test(getComputedStyle(s).overflowY))) s = s.parentElement;
    if (!s) return done(); const a = s.scrollTop, to = Math.max(0, Math.min(s.scrollHeight - s.clientHeight, a + e.getBoundingClientRect().top - s.getBoundingClientRect().top - top)), t0 = performance.now();
    const go = n => { const t = Math.min(1, (n - t0) / ms), k = t < .5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2; s.scrollTop = a + (to - a) * k; t < 1 ? requestAnimationFrame(go) : done(); }; requestAnimationFrame(go);
  }), [top, ms]);
}
async function hov(l, ms) { await l.waitFor({ state: 'visible', timeout: 15000 }); await move(...await centre(l), ms); }
async function clk(l) { await hov(l); await p.evaluate(() => ring_()); await wait(120); await l.evaluate(e => { e.focus(); e.click(); }); /* the frame is scaled, so click the element, not a point */ await wait(250); }
/* open a page; Streamlit can drop a click while it is re-rendering, so confirm and repeat */
async function open(i) { await clk(tab(i)); for (let k = 0; k < 6 && await tab(i).getAttribute('aria-selected') !== 'true'; k++) { await wait(500); if (await tab(i).getAttribute('aria-selected') !== 'true') await tab(i).evaluate(e => e.click()); } await wait(500); }
async function type(k, v) { const i = key(k).locator('input').first(); await clk(i); await i.fill(''); await i.pressSequentially(v, { delay: 110 }); await i.press('Enter'); await wait(700); }
const card = h => p.evaluate(h => card_(h), EN ? h.replace(/(^|>)([^<>]+)(?=<|$)/g, (m, a, x) => a + (WORDS.cards[x] || x)) : h);
const off = () => p.evaluate(() => card_(''));
const boxes = (h, L, on = -1) => card(`<h1>${h}</h1><div class="bx">${L.map((x, i) => `<div class="${on === i ? 'on' : ''}"><b>${x[0]}</b><span>${x[1]}</span></div>`).join('')}</div>`);
const FLOW = [['القراءات', 'ست قيم من الآلة'], ['FastAPI', 'الخادم'], ['Random Forest', 'هل ستتعطل؟'], ['مستوى الخطر', 'منخفض، متوسط، مرتفع'], ['SHAP', 'لماذا؟']];

/* [chapter, [Arabic, English, action], ...]. Vowel marks guide the voice only; captions drop them. */
const CH = [
  ['الفكرة', 
    ['أهلًا بكم. في هذا الفيديو نشرح مشروعنا من الصِّفر: نظام التنبؤ بأعطال الآلات وتقييم المخاطر.', 'Welcome. This video explains our project from scratch: machine failure prediction and risk assessment.', async () => card('<h1>نظام التنبؤ بأعطال الآلات<br>وتقييم المخاطر</h1><p>شرح المشروع من الصفر</p>')],
    ['تخيّل مصنعًا فيه آلات تعمل طوال اليوم. إذا تعطّلت آلة فجأة، توقّف الإنتاج وخسر المصنع.', 'Picture a factory whose machines run all day. If one fails suddenly, production stops and money is lost.', async () => boxes('المشكلة', [['آلة تعمل', 'كل شيء طبيعي'], ['عطل مفاجئ', 'لم يتوقعه أحد'], ['توقف الإنتاج', 'خسارة وقت ومال']], 1)],
    ['فكرتنا بسيطة: نقرأ حالة الآلة الآن، ونتوقّع العُطل قبل أن يحدث، فيفحصها الفنّي في الوقت المناسب.', 'Our idea is simple: read the machine\'s condition now, predict the failure early, and let a technician inspect it in time.', async () => boxes('الفكرة', [['نقرأ', 'حالة الآلة الآن'], ['نتوقع', 'هل تقترب من عطل؟'], ['نفحص', 'قبل أن تتوقف']])],
    ['هذا يشبه الطبيب. يقيس حرارتك وضغطك، ثم يقول: أنت بخير، أو تحتاج إلى فحص.', 'It is like a doctor who measures your temperature and blood pressure, then says you are fine or need a check-up.', async () => boxes('مثل الطبيب', [['قياسات', 'حرارة وضغط'], ['خبرة', 'من حالات سابقة'], ['نصيحة', 'بخير، أو تحتاج إلى فحص']])]],
  ['ماذا نقيس؟',
    ['يحتاج النظام إلى ست قراءات فقط: نوع المنتج، وحرارة الهواء، وحرارة العملية، وسرعة الدوران، والعزم، وتآكل الأداة.', 'The system needs only six readings: product type, air temperature, process temperature, rotational speed, torque and tool wear.', async () => card('<h1>ست قراءات</h1><div class="bx six"><div><b>النوع</b><span>L أو M أو H</span></div><div><b>حرارة الهواء</b><span>K</span></div><div><b>حرارة العملية</b><span>K</span></div><div><b>سرعة الدوران</b><span>rpm</span></div><div><b>العزم</b><span>Nm</span></div><div><b>تآكل الأداة</b><span>min</span></div></div>')],
    ['العزم هو قوة التدوير، وتآكل الأداة هو عدد الدقائق التي عملتها الأداة منذ تركيبها.', 'Torque is the turning force. Tool wear is how many minutes the tool has been in use.', async () => boxes('كلمتان مهمتان', [['العزم', 'قوة التدوير'], ['تآكل الأداة', 'دقائق عمل الأداة']])],
    ['من أين تعلّم النظام؟ من بيانات اسمها AI4I 2020، فيها 10,000 سجل، منها 339 عُطلًا فقط.', 'Where did it learn? From a dataset called AI4I 2020: 10,000 records, of which only 339 are failures.', async () => boxes('من أين تعلّم؟', [['10,000', 'سجل'], ['339', 'عطلًا فقط'], ['3.39%', 'نسبة الأعطال']], 1)],
    ['ونقولها بصراحة: هذه بيانات اصطناعية للبحث، وليست من مصنع حقيقي.', 'To be clear: this is synthetic research data, not data from a real factory.', async () => boxes('تنبيه مهم', [['بيانات اصطناعية', 'للبحث والتعلم'], ['ليست من مصنع', 'لذلك لا نَعِد بالأداء نفسه في الواقع']], 1)]],
  ['كيف يعمل؟',
    ['مسار النظام خمس خطوات. تصل القراءات أولًا إلى الخادم المبني بأداة FastAPI.', 'The system works in five steps. First, the readings reach the server, built with FastAPI.', async () => { await boxes('مسار النظام', FLOW, 0); await wait(2600); await boxes('مسار النظام', FLOW, 1); }],
    ['ثم يفحصها نموذج Random Forest. وهو 400 شجرة قرار، كل شجرة تعطي رأيها، ونأخذ المتوسط.', 'Then the Random Forest model checks them: 400 decision trees, each gives an opinion, and we take the average.', async () => boxes('مسار النظام', FLOW, 2)],
    ['النتيجة رقم بين صفر وواحد. إذا بلغ 0.45 أو أكثر، نتوقّع عُطلًا.', 'The result is a number between zero and one. At 0.45 or more, we predict a failure.', async () => boxes('درجة النموذج', [['أقل من 0.45', 'لا عطل متوقع'], ['0.45 فأكثر', 'عطل متوقع']], 1)],
    ['ومن الرقم نفسه نحدد الخطر: أقل من 0.10 منخفض، وحتى 0.45 متوسط، وما فوق ذلك مرتفع.', 'The same number sets the risk: below 0.10 is low, up to 0.45 is medium, and above that is high.', async () => card('<h1>مستوى الخطر</h1><div class="bx"><div class="g"><b>منخفض</b><span>أقل من 0.10</span></div><div class="y"><b>متوسط</b><span>من 0.10 حتى 0.45</span></div><div class="r"><b>مرتفع</b><span>0.45 فأكثر</span></div></div>')],
    ['وأخيرًا، تشرح أداة SHAP السبب: أي قراءة رفعت الدرجة، وأي قراءة خفّضتها.', 'Finally, SHAP explains why: which reading raised the score and which lowered it.', async () => boxes('مسار النظام', FLOW, 4)]],
  ['فتح التطبيق',
    ['والآن نفتح التطبيق نفسه. هذه الواجهة مبنية بأداة Streamlit، وتعمل بالعربية والإنجليزية.', 'Now let us open the application itself. This interface is built with Streamlit and works in Arabic and English.', async () => { await off(); await hov(key('pm_language'), 1200); }],
    ['في الأعلى ست صفحات: نظرة عامة، وتوقّع حالة آلة، والمراقبة المباشرة، والحالات الشاذة، والإحصاءات، وحول المشروع.', 'At the top are six pages: overview, machine prediction, live monitoring, anomalies, statistics and about.', async () => { for (let i = 0; i < 6; i++) { await hov(tab(i), 550); await wait(500); } }]],
  ['توقّع حالة آلة',
    ['نبدأ بصفحة التوقّع. هنا تُدخل القراءات الست بنفسك، ولا يُحفظ شيء، فجرّب كما تريد.', 'We start with the prediction page. You enter the six readings yourself. Nothing is saved, so experiment freely.', async () => { await open(1); await wait(800); await hov(btn('demo_normal_preset')); }],
    ['هذه آلة في وضع طبيعي: العزم 40، والأداة عملت 100 دقيقة. نضغط زر التوقّع.', 'This machine is in a normal state: torque is 40 and the tool has worked 100 minutes. We press predict.', async () => { await hov(key('demo_torque').locator('input')); await wait(1200); await hov(key('demo_tool_wear').locator('input')); await wait(1200); await clk(btn('demo_predict')); }],
    ['النتيجة: لا عُطل، والخطر منخفض. وكل القراءات ضمن النطاق الذي تدرّب عليه النموذج.', 'The result: no failure, low risk. All readings are within the range the model was trained on.', async () => { await see(text('نتيجة العرض التوضيحي'), 40); await hov(text('مستوى الخطورة التجريبي')); await wait(1500); await hov(text('فحص نطاق المدخلات')); }],
    ['نجرّب الآن حِملًا مرتفعًا: العزم 60، والأداة قديمة، عملت 230 دقيقة.', 'Now a heavy load: torque is 60 and the tool is old, with 230 minutes of work.', async () => { await see(key('demo_high_load_preset'), 60); await clk(btn('demo_high_load_preset')); await wait(900); await hov(key('demo_torque').locator('input')); await wait(900); await hov(key('demo_tool_wear').locator('input')); }],
    ['انظروا إلى الفرق. الدرجة 0.95، والنموذج يتوقّع عُطلًا، والخطر مرتفع.', 'Look at the difference. The score is 0.95, the model predicts failure and the risk is high.', async () => { await clk(btn('demo_predict')); await text('0.9520').waitFor({ timeout: 15000 }); await see(text('نتيجة العرض التوضيحي'), 40); await hov(text('0.9520')); await wait(1500); await hov(text('مستوى الخطورة التجريبي')); }],
    ['ويكتب النظام نصيحة واضحة: أعطِ الأولوية لفحص الآلة، وخطّط لاستبدال الأداة.', 'The system writes clear advice: prioritise inspecting the machine and plan to replace the tool.', async () => { await hov(text('أعطِ الأولوية لفحص الآلة')); }]],
  ['كشف الشذوذ',
    ['أسفل النتيجة فحص ثانٍ مستقل اسمه كشف الشذوذ. يسأل سؤالًا مختلفًا: هل هذه القراءة غريبة؟', 'Below is a second, independent check called anomaly detection. It asks a different question: is this reading strange?', async () => { await see(F.getByText(T('كشف الشذوذ'), { exact: true }).locator('visible=true').first(), 60); await hov(text('حالة الشذوذ')); }],
    ['يستخدم خوارزمية Local Outlier Factor، وهي تقارن القراءة بأقرب 35 قراءة سليمة تشبهها.', 'It uses the Local Outlier Factor algorithm, which compares the reading with its 35 nearest healthy readings.', async () => { await hov(text('درجة الشذوذ')); await wait(1500); await hov(text('عتبة الشذوذ')); }],
    ['وانتبهوا: قراءة غريبة لا تعني عُطلًا بالضرورة. لذلك نعرض النتيجتين منفصلتين.', 'Note: a strange reading does not always mean a failure, so we show the two results separately.', async () => { await hov(text('لا يعني بالضرورة وجود عطل')); }]],
  ['لماذا هذا القرار؟',
    ['والآن السؤال الأهم: لماذا توقّع النموذج عُطلًا؟ نضغط زر التفسير.', 'Now the key question: why did the model predict a failure? We press the explain button.', async () => { await see(key('demo_explain_shap'), 260); await clk(btn('demo_explain_shap')); }],
    ['الأحمر يدفع نحو العُطل، والأزرق يدفع بعيدًا عنه. السبب الأول هو العزم، ثم تآكل الأداة.', 'Red pushes toward failure, blue pushes away. The first cause is torque, then tool wear.', async () => { const g = key('demo_prediction_shap'); await see(g, 40); await wait(400); const b = await g.boundingBox(); await move(b.x + b.width * .55, b.y + b.height * .27); await wait(2600); await move(b.x + b.width * .5, b.y + b.height * .35); }],
    ['تذكّروا أن SHAP يفسّر قرار النموذج، ولا يثبت السبب الفيزيائي داخل الآلة.', 'Remember: SHAP explains the model\'s decision. It does not prove the physical cause inside the machine.', async () => { await hov(text('يفسر SHAP مخرجات النموذج')); }],
    ['وفي الأسفل مراجعة صيانة بخطوات محددة، ويمكن تحميل تقرير PDF بالنتيجة.', 'At the bottom is a maintenance review with concrete steps, and you can download the result as a PDF report.', async () => { await see(F.getByText(T('مراجعة الصيانة')).locator('visible=true').last(), 200); await wait(1800); await hov(F.getByText(T('تجهيز تقرير PDF')).locator('visible=true').first()); }]],
  ['نجرّب معًا',
    ['لنجرّب شيئًا: نخفّض العزم إلى 40 ونترك الأداة القديمة كما هي.', 'Let us try something: lower the torque to 40 and leave the old tool as it is.', async () => { await see(key('demo_high_load_preset'), 60); await type('demo_torque', '40'); await clk(btn('demo_predict')); }],
    ['اختفى توقّع العُطل، لكن الخطر بقي متوسطًا، لأن الأداة تجاوزت 200 دقيقة.', 'The failure prediction is gone, but the risk stays medium because the tool has passed 200 minutes.', async () => { await see(text('نتيجة العرض التوضيحي'), 40); await hov(text('مستوى الخطورة التجريبي')); await wait(1200); await hov(F.getByText(T('متوسط'), { exact: true }).locator('visible=true').first()); }],
    ['هذه قاعدة أمان أضفناها، لأن النموذج وحده ضعيف في توقّع أعطال تآكل الأداة.', 'This is a safety rule we added, because the model alone is weak at predicting tool wear failures.', async () => { await hov(text('بلغ تآكل الأداة')); }]],
  ['المراقبة المباشرة',
    ['في المصنع لا أحد يُدخل الأرقام يدويًا، بل تصل من المستشعرات. هذه صفحة المراقبة المباشرة.', 'In a factory nobody types numbers. They arrive from sensors. This is the live monitoring page.', async () => { await see(tab(0), 200); await open(2); }],
    ['ليس لدينا مستشعر حقيقي، لذلك نشغّل محاكيًا لخمس آلات.', 'We have no physical sensor, so we run a simulator of five machines.', async () => { await clk(btn('start_simulation')); }],
    ['الآن تصل القراءات كل بضع ثوانٍ، ويفحص النظام كل قراءة فور وصولها.', 'Readings now arrive every few seconds, and the system checks each one as it arrives.', async () => { await text('أحدث قراءة لكل آلة').waitFor({ timeout: 30000 }); await see(text('أحدث قراءة لكل آلة'), 60); await hov(text('أحدث قراءة لكل آلة')); }],
    ['وهذه الرسوم تعرض الحرارة والسرعة والعزم والتآكل، بخط لكل آلة.', 'These charts show temperature, speed, torque and wear, with one line per machine.', async () => { await see(key('live_comparison_chart').first(), 60, 1300); await hov(key('live_comparison_chart').first()); }],
    ['نولّد الآن قراءة شاذة لنرى ماذا يفعل النظام.', 'Now we generate an unusual reading to see how the system reacts.', async () => { await see(key('live_simulation_controls'), 120, 1100); await clk(btn('generate_anomaly_reading')); }],
    ['ظهر تنبيه فورًا في أعلى الصفحة، وسُجّلت الحالة في قاعدة البيانات.', 'An alert appears at once at the top of the page, and the case is stored in the database.', async () => { await see(tab(0), 200); await hov(key('notification_view_anomaly')); }]],
  ['الحالات الشاذة',
    ['نضغط عرض الحالة، فينتقل بنا إلى صفحة الحالات الشاذة.', 'We press view case, which takes us to the anomalies page.', async () => { await clk(btn('notification_view_anomaly')); await F.locator('[class*="st-key-show_shap_"]').first().waitFor({ timeout: 20000 }); }],
    ['هنا تفاصيل الحالة: أي آلة، ومتى، وما قراءاتها، وهل توقّع النموذج عُطلًا.', 'Here are the details: which machine, when, its readings, and whether the model predicted a failure.', async () => { await F.locator('[class*="st-key-show_shap_"]').first().waitFor({ timeout: 20000 }); await see(F.locator('[class*="st-key-show_shap_"]').first(), 620, 1500); }],
    ['ونطلب تفسير SHAP. يحسبه برنامج منفصل في الخلفية، حتى لا تتأخر القراءات الجديدة.', 'We request the SHAP explanation. A separate background program computes it, so new readings are never delayed.', async () => { await clk(F.locator('[class*="st-key-show_shap_"] button').first()); await F.locator('[class*="st-key-anomaly_failure_shap_"], [class*="st-key-anomaly_detector_shap_"]').first().waitFor({ timeout: 60000 }); }],
    ['وصل التفسير. نعرف الآن سبب الغرابة، وسبب توقّع النموذج، كل واحد وحده.', 'The explanation is here. We now know why it is strange and what drove the prediction, each on its own.', async () => { await see(F.locator('[class*="st-key-anomaly_detector_shap_"], [class*="st-key-anomaly_failure_shap_"]').first(), 80, 1200); }],
    ['وعندما يراجعها الفنّي، يضغط زر التأكيد، فيعرف الجميع أنها قيد المتابعة.', 'When a technician has reviewed it, they press acknowledge, so everyone knows it is being handled.', async () => { const a = F.locator('[class*="st-key-acknowledge_"] button:enabled').first(); await see(a, 300, 1200); await clk(a); }]],
  ['الإحصاءات',
    ['صفحة الإحصاءات تجمع كل الحالات: كم حالة، وكم منها حرج، وكيف توزّع الخطر.', 'The statistics page summarises every case: how many, how many are critical, and how the risk is distributed.', async () => { await see(tab(0), 200); await open(4); await wait(1500); await see(key('statistics_outcome'), 260, 1500); }],
    ['أما صفحة النظرة العامة، فتلخّص حالة كل الآلات والتنبيهات في مكان واحد.', 'The overview page summarises every machine and alert in one place.', async () => { await see(tab(0), 200); await open(0); }],
    ['وأخيرًا صفحة حول المشروع، وفيها بنية النظام والنماذج ونتائج الاختبار وحدوده. راجعوها قبل المناقشة.', 'Finally, the about page holds the system architecture, the models, the test results and their limits. Review it before the defence.', async () => { await see(tab(0), 200); await open(5); await wait(1200); await see(text('بنية النظام'), 40, 1300); await wait(1300); await see(text('التقييم خارج التشغيل'), 330, 1600).catch(() => { }); }]],
  ['هل النتائج جيدة؟',
    ['اختبرنا النموذج على 2,000 سجل لم يَرَها من قبل، وفيها 68 عُطلًا.', 'We tested the model on 2,000 records it had never seen, containing 68 failures.', async () => boxes('الاختبار النهائي', [['2,000', 'سجل جديد'], ['68', 'عطلًا حقيقيًا فيها']])],
    ['اكتشف 56 عُطلًا، وفاته 12، وأعطى إنذارين كاذبين فقط.', 'It caught 56 failures, missed 12, and raised only two false alarms.', async () => card('<h1>النتيجة</h1><div class="bx"><div class="g"><b>56</b><span>عطلًا اكتشفه</span></div><div class="r"><b>12</b><span>عطلًا فاته</span></div><div class="y"><b>2</b><span>إنذار كاذب</span></div></div>')],
    ['نقطة ضعفه الواضحة أعطال تآكل الأداة: اكتشف واحدًا من عشرة، لأن لحظة فشلها شبه عشوائية.', 'Its clear weakness is tool wear failures: it caught one in ten, because the moment they fail is nearly random.', async () => boxes('نقطة الضعف', [['1 من 10', 'أعطال تآكل الأداة'], ['الحل', 'تنبيه عند 200 دقيقة']], 0)]],
  ['الأدوات',
    ['نلخّص الأدوات. لغة Python للكود، ومكتبة scikit-learn للنموذج، وأداة SHAP للتفسير.', 'A summary of the tools: Python for the code, scikit-learn for the model and SHAP for explanations.', async () => boxes('الأدوات', [['Python', 'لغة البرمجة'], ['scikit-learn', 'النموذج'], ['SHAP', 'التفسير']])],
    ['وخادم FastAPI للخدمة، وواجهة Streamlit للمستخدم، وقاعدة SQLite للحفظ، وأداة Docker للتشغيل.', 'FastAPI for the server, Streamlit for the interface, SQLite for storage and Docker to run it all.', async () => boxes('الأدوات', [['FastAPI', 'الخادم'], ['Streamlit', 'الواجهة'], ['SQLite', 'الحفظ'], ['Docker', 'التشغيل']])]],
  ['الخلاصة',
    ['الخلاصة في جملة: ست قراءات تدخل، فيخرج توقّع، ومستوى خطر، وسبب، ونصيحة.', 'In one sentence: six readings go in; a prediction, a risk level, a reason and advice come out.', async () => boxes('الخلاصة', [['ست قراءات', 'تدخل'], ['توقع', 'عطل أو لا'], ['خطر', 'ثلاثة مستويات'], ['سبب ونصيحة', 'للفني']])],
    ['النظام يساعد الفنّي ولا يحل محله، وقبل استخدامه في مصنع يحتاج إلى بيانات حقيقية.', 'The system helps the technician and does not replace them. Before factory use it needs real data.', async () => boxes('تذكّر', [['يساعد الفني', 'ولا يحل محله'], ['نموذج أكاديمي', 'يحتاج إلى بيانات حقيقية']])],
    ['شكرًا لكم. الآن تستطيعون شرح المشروع بكلماتكم.', 'Thank you. You can now explain the project in your own words.', async () => card('<h1>شكرًا لكم</h1><p>الآن اشرح المشروع بكلماتك</p>')]],
];
const STEPS = CH.flatMap(([c, ...L]) => L.map(([say, en, run]) => ({ chapter: c, say, en, run })));
const plain = t => t.replace(/[\u064b-\u0652]/g, '');

async function run(mode, durations, out, from = 0, to = 1e9) {
  const { chromium } = require('playwright'), b = await chromium.launch(), errs = [];
  p = await b.newPage({ viewport: { width: 1920, height: 1080 } }); p.setDefaultTimeout(9000); fs.mkdirSync(out, { recursive: true });
  await p.goto('http://localhost:8123/tools/video/app_tour.html' + (EN ? '?lang=en' : '')); F = p.frameLocator('#fr'); await tab(5).waitFor({ timeout: 40000 });
  await key('pm_language').getByText(T('العربية')).evaluate(e => e.click()); await wait(3500); await card('<h1></h1>'); await wait(600);
  const frames = [], marks = []; let cdp;
  if (mode === 'record') {
    cdp = await p.context().newCDPSession(p);
    cdp.on('Page.screencastFrame', f => { const n = `${from}_${String(frames.length).padStart(6, '0')}.jpg`; frames.push([f.metadata.timestamp, n]); fs.writeFile(path.join(out, n), Buffer.from(f.data, 'base64'), () => { }); cdp.send('Page.screencastFrameAck', { sessionId: f.sessionId }).catch(() => { }); });
    await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 90, maxWidth: 1920, maxHeight: 1080, everyNthFrame: 1 });
  }
  for (const [i, s] of STEPS.entries()) {
    if (i < from || i >= to) continue; if (from && i === from) await off();
    const t = Date.now(); await p.evaluate(([a, e]) => cap_(a, e), EN ? [s.en, plain(s.say)] : [plain(s.say), s.en]);
    try { await Promise.race([s.run(), new Promise((_, no) => setTimeout(() => no(new Error('step took over 70 s')), 70000))]); } catch (e) { errs.push(`step ${i}: ${e.message.split('\n')[0]}`); console.log('ERR', i, e.message.split('\n')[0]); }
    const spent = Date.now() - t;
    if (mode === 'record') { const need = durations[i] * 1000 + 550; if (spent > need + 400) console.log(`step ${i} ran ${spent - need} ms longer than its narration`); await wait(Math.max(0, need - spent)); marks.push([i, t / 1000, Date.now() / 1000]); }
    else { await wait(500); await p.screenshot({ path: path.join(out, `${String(i).padStart(2, '0')}.jpg`), type: 'jpeg', quality: 70 }); console.log(i, spent, 'ms'); }
  }
  if (cdp) { await cdp.send('Page.stopScreencast'); await wait(500); fs.writeFileSync(path.join(out, `part_${from}.json`), JSON.stringify({ frames, marks })); }
  await btn('stop_simulation').click({ timeout: 1500 }).catch(() => { });
  console.log('finished', STEPS.length, 'steps', frames.length, 'frames', errs.length ? errs : 'no errors'); await b.close();
}

const [, , mode, a, c] = process.argv;
if (mode === 'script') console.log(JSON.stringify(STEPS.map(({ chapter, say, en }) => EN ? { chapter, say: en, en, ar: plain(say) } : { chapter, say, en }), null, 1));
else if (mode === 'dry') run('dry', null, a, +c || 0);
else if (mode === 'record') run('record', JSON.parse(fs.readFileSync(a)), c, +(process.argv[5] || 0), +(process.argv[6] || 1e9));
