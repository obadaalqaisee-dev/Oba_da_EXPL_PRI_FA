# نتائج الاختبار

اختبار المتصفح (Chromium عبر Playwright): **179 من 179 نجح**. اختبار تطابق النماذج مع Python: **9 من 9**.

شُغّلت أيضًا اختبارات المشروع الأصلي في بيئة runtime وdev: 1022 نجح، و4 تُخطّي لمكتبات اختيارية غير مثبتة، ولا فشل.

لم يُختبر: متصفحات غير Chromium، وأجهزة هاتف حقيقية (اختُبر مقاس 390 و768 و1920 بكسل)، وتفسير Qwen 3 لأنه يحتاج مفتاح Groq.

| النتيجة | الفحص | التفاصيل |
|---|---|---|
| نجح | normal preset is LOW |  |
| نجح | tab opens: home |  |
| نجح | overstrain preset scored by the real forest | score 0.9813 |
| نجح | 400 tree cells |  |
| نجح | tab opens: architecture |  |
| نجح | histogram for every feature | 8/8 |
| نجح | tab opens: data |  |
| نجح | sliders and type change the score |  |
| نجح | tab opens: models |  |
| نجح | engineered feature recomputed |  |
| نجح | SMOTE generates points |  |
| نجح | tab opens: evaluation |  |
| نجح | SMOTE reset |  |
| نجح | every component explains itself (run) | 11/11 |
| نجح | tab opens: shap |  |
| نجح | leakage exercise |  |
| نجح | tab opens: anomaly |  |
| نجح | tab opens: modes |  |
| نجح | every component explains itself (train) | 11/11 |
| نجح | tab opens: risk |  |
| نجح | reading journey animates |  |
| نجح | removal mode dims dependents |  |
| نجح | relationship chips navigate |  |
| نجح | tab opens: engineering |  |
| نجح | tab opens: testing |  |
| نجح | tree click opens tree 58 |  |
| نجح | file chip opens explorer |  |
| نجح | tab opens: tech |  |
| نجح | tab opens: limits |  |
| نجح | tab opens: files |  |
| نجح | tab opens: docs |  |
| نجح | tab opens: book |  |
| نجح | tab opens: cards |  |
| نجح | tab opens: glossary |  |
| نجح | tab opens: explain |  |
| نجح | tab opens: defense |  |
| نجح | tab opens: exam |  |
| نجح | tab opens: videos |  |
| نجح | next button |  |
| نجح | previous button |  |
| نجح | validation at 0.45 | 1449/0/10/41 |
| نجح | test at 0.45 | 1930/2/12/56 |
| نجح | test-set warning shown |  |
| نجح | click places a point |  |
| نجح | tree path drawn |  |
| نجح | threshold slider changes the matrix | 1849/83/6/62 |
| نجح | k slider |  |
| نجح | confusion cells list records |  |
| نجح | chart tooltip |  |
| نجح | metric switch |  |
| نجح | click on chart sets threshold | 0.47 |
| نجح | real LOF flags odd temperature gap only |  |
| نجح | V2 table switches |  |
| نجح | beta slider |  |
| نجح | typical-looking failure |  |
| نجح | additivity shown: base + sum = score | 0.981283 = 0.981283 |
| نجح | policy: both |  |
| نجح | policy: detector down still records failure |  |
| نجح | stale result flagged |  |
| نجح | all algorithm cards | 10/10 |
| نجح | recomputed exactly | 0.546708 = 0.546708 |
| نجح | full coalition equals the score |  |
| نجح | dependence scatter |  |
| نجح | project SHAP plots load |  |
| نجح | 0.05 is LOW |  |
| نجح | tool-life check raises to MEDIUM |  |
| نجح | test groups |  |
| نجح | at the threshold is HIGH |  |
| نجح | docker services |  |
| نجح | five failure modes |  |
| نجح | test table: TWF 1 of 10 |  |
| نجح | HIGH band follows the threshold |  |
| نجح | validation table |  |
| نجح | band chart toggles |  |
| نجح | technologies listed |  |
| نجح | limit expands |  |
| نجح | request risk / ok | HTTP 200 |
| نجح | request risk / bad | HTTP 422 |
| نجح | request risk / range | HTTP 422 |
| نجح | request risk / key | HTTP 401 |
| نجح | request risk / sha | HTTP 503 |
| نجح | request explain / ok | HTTP 200 |
| نجح | request live / ok | HTTP 201 |
| نجح | request live / sha | HTTP 201 |
| نجح | request meta / ok | HTTP 200 |
| نجح | request meta / sha | HTTP 503 |
| نجح | request risk / odd | HTTP 200 |
| نجح | endpoint filter |  |
| نجح | eight tables |  |
| نجح | worker stopped: jobs wait |  |
| نجح | critical first |  |
| نجح | live readings unaffected |  |
| نجح | all tracked files listed | 655 ملف |
| نجح | book opens on a question |  |
| نجح | answer page starts closed |  |
| نجح | search by function opens file |  |
| نجح | nine answers |  |
| نجح | empty state |  |
| نجح | important filter | 65 ملف |
| نجح | dependency graph navigates |  |
| نجح | every file has an explanation |  |
| نجح | all 320 voice clips play | 320/320 |
| نجح | deep link |  |
| نجح | question voice button toggles |  |
| نجح | answer opens in both languages |  |
| نجح | five documentation chapters |  |
| نجح | 13 report diagrams load | 13  |
| نجح | self-check scores |  |
| نجح | next page |  |
| نجح | table of contents |  |
| نجح | chapter opens |  |
| نجح | English-only book |  |
| نجح | docs deep link |  |
| نجح | diagram zoom |  |
| نجح | zoom closes |  |
| نجح | simple summary in all 15 sections | 15 |
| نجح | advanced parts collapsed by default | 16 parts |
| نجح | full mode opens every part |  |
| نجح | chosen mode is remembered |  |
| نجح | requirement links to its file |  |
| نجح | mock defense of 10 ends with a report | 38% |
| نجح | search finds files |  |
| نجح | 50+ defense questions | 80 |
| نجح | every question is translated |  |
| نجح | question search |  |
| نجح | flashcard flips and counts |  |
| نجح | quiz home |  |
| نجح | English only |  |
| نجح | cards reset |  |
| نجح | answer reveals |  |
| نجح | enter opens result | #files/src/monitoring_store.py |
| نجح | search finds sections |  |
| نجح | escape closes |  |
| نجح | self-rating saved |  |
| نجح | review filter |  |
| نجح | glossary filter |  |
| نجح | hard filter | 26 |
| نجح | quiz architecture |  |
| نجح | topic filter |  |
| نجح | random question |  |
| نجح | explain asks for text |  |
| نجح | explain rubric |  |
| نجح | model explanation |  |
| نجح | quiz data |  |
| نجح | quiz models |  |
| نجح | quiz evaluation |  |
| نجح | final exam scored |  |
| نجح | weak section suggested |  |
| نجح | timer runs |  |
| نجح | model answers satisfy their own rubric | 10/10 |
| نجح | quiz shap |  |
| نجح | quiz anomaly |  |
| نجح | quiz modes |  |
| نجح | quiz risk |  |
| نجح | quiz engineering |  |
| نجح | quiz testing |  |
| نجح | quiz tech |  |
| نجح | quiz limits |  |
| نجح | quiz files |  |
| نجح | quiz docs |  |
| نجح | progress 15 / 15 |  |
| نجح | progress survives reload |  |
| نجح | manual toggle |  |
| نجح | wrong answer explained |  |
| نجح | reset asks first |  |
| نجح | reset |  |
| نجح | no horizontal overflow at 390px |  |
| نجح | no missing images or broken links |  |
| نجح | two videos registered |  |
| نجح | videos load in the browser | 11.0 min, 49.6 min |
| نجح | transcript and chapters |  |
| نجح | transcript search | 4 |
| نجح | video file exists: video_1_website_walkthrough.mp4 | 29.1 MB |
| نجح | video file exists: video_2_complete_project_explanation.mp4 | 70.2 MB |
| نجح | mobile menu at 390px |  |
| نجح | no horizontal overflow at 768px |  |
| نجح | mobile menu at 768px |  |
| نجح | no horizontal overflow at 1920px |  |
| نجح | no console errors or failed requests |  |
