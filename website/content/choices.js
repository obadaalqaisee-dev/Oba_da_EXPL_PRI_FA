/* Multiple-choice options, same order as DEFENSE. Each line: correct answer first, then three wrong ones; "Arabic | English".
   The book shuffles them. */
const CHOICES = `
يتنبأ بالعطل من ست قراءات، ويحدد الخطر، ويفسر السبب | Predicts failure from six readings, rates the risk and explains why
يصلح الآلات تلقائيًا عند حدوث العطل | Repairs machines automatically when they fail
يحسب تكلفة الصيانة السنوية للمصنع | Calculates a factory's yearly maintenance cost
يجدول مواعيد صيانة ثابتة لكل آلة | Sets fixed maintenance dates for every machine

يوازن بين التوقف المفاجئ والصيانة الزائدة | It balances sudden stops against excessive maintenance
يلغي الحاجة إلى الصيانة نهائيًا | It removes the need for maintenance entirely
يجعل الآلة تعمل بسرعة أعلى | It makes the machine run faster
يستبدل الفنيين بالكامل | It fully replaces technicians

النموذج جزء من نظام فيه خدمة وواجهة وقاعدة بيانات واختبارات | The model sits in a system with an API, dashboard, database and tests
النموذج مكتوب بلغة أسرع من Python | The model is written in a language faster than Python
النموذج يعيد تدريب نفسه كل ساعة | The model retrains itself every hour
النموذج يحقق دقة 100% | The model reaches 100% accuracy

AI4I 2020 من UCI، وفيها 10,000 سجل و339 عطلًا | AI4I 2020 from UCI: 10,000 records and 339 failures
بيانات حقيقية جمعناها من مصنع أردني | Real data we collected from a Jordanian factory
AI4I 2020، وفيها 2,000 سجل و68 عطلًا فقط | AI4I 2020 with only 2,000 records and 68 failures
بيانات صور حرارية للآلات | A set of thermal images of machines

بيانات الأعطال الصناعية المصنّفة نادرة وسرية | Labelled industrial failure data is rare and confidential
البيانات الحقيقية لا تصلح للتعلم الآلي | Real data cannot be used for machine learning
النموذج لا يقبل إلا البيانات الاصطناعية | The model only accepts synthetic data
البيانات الاصطناعية تثبت الأداء على الآلات الحقيقية | Synthetic data proves performance on real machines

لأنها تكشف الإجابة ولا تُعرف إلا بعد العطل | They reveal the answer and are known only after the failure
لأنها تحتوي على قيم مفقودة كثيرة | They contain many missing values
لأنها أعمدة نصية لا يفهمها النموذج | They are text columns the model cannot read
لأنها تبطئ التدريب | They slow the training down

65% تدريب و15% تحقق و20% اختبار | 65% training, 15% validation, 20% test
80% تدريب و20% اختبار دون تحقق | 80% training, 20% test, no validation
50% تدريب و25% تحقق و25% اختبار | 50% training, 25% validation, 25% test
كل البيانات للتدريب ثم الاختبار عليها نفسها | All data for training, then tested on the same data

تقسيم يحافظ على نسبة الأعطال في كل جزء | A split that keeps the failure rate in every part
تقسيم يضع كل الأعطال في التدريب | A split that puts all failures in training
تقسيم حسب ترتيب الزمن | A split by time order
تقسيم يساوي بين عدد الأعطال وعدد السليم | A split that equalises failed and healthy counts

وصول معلومات من الاختبار أو المستقبل إلى التدريب | Information from the test set or the future entering training
ضياع سجلات من قاعدة البيانات | Records being lost from the database
سرقة البيانات عبر الشبكة | Data being stolen over the network
وجود قيم متطرفة في القراءات | Outliers in the readings

قيد موثّق: السجلات المتجاورة متشابهة فقد تتحسن النتائج | A documented limitation: neighbouring rows are alike, so results may look better
لا، التقسيم العشوائي مثالي دائمًا | No, a random split is always ideal
نعم، ولذلك نتائجنا كلها باطلة | Yes, so all our results are invalid
لم نستخدم تقسيمًا عشوائيًا أصلًا | We did not use a random split at all

ثلاث ميزات مهندسة، ثم التوحيد، ثم ترميز النوع | Three engineered features, then scaling, then encoding the type
SMOTE ثم التوحيد ثم حذف العزم | SMOTE, then scaling, then dropping torque
تحويل القراءات إلى صور ثم تصغيرها | Turning readings into images, then resizing them
حذف القيم المتطرفة فقط | Removing outliers only

بقي لأن التصميم مشترك مع نماذج تحتاجه | It stayed because the design is shared with models that need it
لأن الغابة تفشل تمامًا بدونه | Because the forest fails completely without it
لأنه يزيد عدد الأعطال | Because it increases the number of failures
لأنه يحوّل الدرجة إلى احتمال معايَر | Because it turns the score into a calibrated probability

حتى لا نفرض مسافة رقمية بين L وM وH | To avoid imposing a numeric distance between L, M and H
لأن الأشجار لا تقبل الأرقام | Because trees do not accept numbers
لتقليل عدد الأعمدة | To reduce the number of columns
لإخفاء نوع الآلة عن المستخدم | To hide the machine type from the user

فرق الحرارة، والقدرة، وحاصل ضرب التآكل في العزم | Temperature difference, power, and wear times torque
عمر الآلة، والموقع، واسم المشغّل | Machine age, location and operator name
متوسط آخر عشر قراءات لكل آلة | The mean of each machine's last ten readings
نوع العطل ووقت حدوثه | The failure type and its time

يقرّبه بتقسيمات كثيرة، والميزة الجاهزة تختصرها في تقسيم | It approximates it with many splits; a ready feature needs just one
لا يستطيع إطلاقًا | It cannot do so at all
يجده دائمًا بالدقة نفسها | It always finds it with the same accuracy
يجده فقط إذا طبّقنا SMOTE | It finds it only with SMOTE

ليست تسريبًا، لكنها تناسب هذه البيانات الاصطناعية | They are not leakage, but they suit this synthetic dataset
نعم، لأنها تستخدم عمود الهدف | Yes, because they use the target column
نعم، لأنها محسوبة من بيانات الاختبار | Yes, because they are computed from the test set
ليست غشًا، ومكسبها مضمون على كل آلة حقيقية | No, and their gain is guaranteed on every real machine

إنشاء أمثلة اصطناعية للفئة النادرة بين مثال وجاره | Creating synthetic rare-class examples between a point and its neighbour
حذف أمثلة من الفئة الشائعة | Deleting examples of the common class
نسخ أمثلة الفئة النادرة كما هي | Copying rare-class examples unchanged
ضبط عتبة القرار تلقائيًا | Tuning the decision threshold automatically

لا، والندرة تعالجها العتبة المختارة بـ F2 | No; rarity is handled by the F2-selected threshold
نعم، على بيانات التدريب فقط | Yes, on training data only
نعم، على كل البيانات | Yes, on all the data
لا، لكنه يستخدم أوزان الفئات | No, but it uses class weights

قد ينشئ نقاطًا مستحيلة فيزيائيًا ويشوّه الدرجات | It may create physically impossible points and distort scores
يحذف قراءات الأعطال النادرة | It deletes the rare failure readings
يمنع حفظ النموذج | It prevents the model from being saved
يجعل النموذج يتجاهل نوع الآلة دائمًا | It always makes the model ignore the machine type

13 إعدادًا أولًا، ثم دراسة أوسع بتحقق متقاطع | 13 configurations first, then a wider cross-validated study
نموذجان فقط: Random Forest وLOF | Only two models: Random Forest and LOF
نماذج لغوية كبيرة فقط | Large language models only
نموذج واحد دون مقارنة | One model with no comparison

Random Forest مضبوط مع ثلاث ميزات مهندسة | A tuned Random Forest with three engineered features
CatBoost لأنه الأعلى في ROC-AUC | CatBoost, because it had the highest ROC-AUC
TabNet لأنه شبكة عصبية | TabNet, because it is a neural network
Random Forest مع SMOTE وعتبة 0.50 | Random Forest with SMOTE and a 0.50 threshold

لأن معيارنا Average Precision، وفيه الغابة أعلى | Our metric was Average Precision, where the forest scored higher
لأن CatBoost مدفوع الثمن | Because CatBoost is a paid product
لأن CatBoost لا يعمل مع Python | Because CatBoost does not work with Python
لأننا لم نجرّبه | Because we never tried it

مئات الأشجار تتعلم من عينات مختلفة ثم نأخذ متوسطها | Hundreds of trees learn from different samples and are averaged
شجرة واحدة عميقة جدًا | One very deep tree
أشجار متتابعة يصحح كل منها ما قبله | Trees in sequence, each correcting the previous one
يقارن القراءة بأقرب 35 جارًا | It compares a reading with its 35 nearest neighbours

Bagging أشجار مستقلة، وBoosting أشجار متتابعة تصحح الأخطاء | Bagging: independent trees; boosting: sequential, error-correcting trees
لا فرق، هما اسمان لشيء واحد | No difference; two names for one thing
Bagging للانحدار فقط وBoosting للتصنيف فقط | Bagging is for regression only, boosting for classification only
Bagging أشجار متتابعة وBoosting أشجار مستقلة | Bagging: sequential trees; boosting: independent trees

بـ Optuna: أربعون محاولة بتحقق متقاطع على التدريب | With Optuna: 40 trials, cross-validated on training data
يدويًا حسب نتيجة بيانات الاختبار | By hand, guided by the test result
استخدمنا القيم الافتراضية | We used the default values
سألنا نموذج Qwen عن أفضل القيم | We asked the Qwen model for the best values

تحديد العمق، والتحقق المتقاطع، ومجموعة اختبار منفصلة | Limited depth, cross-validation and a separate test set
زيادة عمق الأشجار بلا حد | Growing trees without a limit
التدريب على بيانات الاختبار أيضًا | Training on the test data as well
حذف عمود نوع الآلة | Dropping the machine type column

220 عطلًا فقط للتدريب، وحدود حادة تناسب الأشجار | Only 220 training failures, and sharp boundaries that suit trees
لأنها لا تقبل بيانات رقمية | Because they do not accept numeric data
لأننا لم نجرّب أيًّا منها | Because we did not try any
لأنها تحتاج إلى قاعدة PostgreSQL | Because they need PostgreSQL

نموذج لا يتنبأ بأي عطل يحقق 96.6% دقة | A model that never predicts a failure gets 96.6% accuracy
لأن Accuracy لا تُحسب للغابات | Because accuracy cannot be computed for forests
لأنها دائمًا أقل من Recall | Because it is always below recall
لأن البيانات متوازنة تمامًا | Because the data is perfectly balanced

الدقة 56 من 58 إنذارًا، والاستدعاء 56 من 68 عطلًا | Precision: 56 of 58 alarms; recall: 56 of 68 failures
الدقة 56 من 68، والاستدعاء 56 من 58 | Precision: 56 of 68; recall: 56 of 58
كلاهما 96.6% | Both are 96.6%
الدقة 12 من 68، والاستدعاء 2 من 58 | Precision: 12 of 68; recall: 2 of 58

لأن تفويت العطل أغلى من فحص زائد | Because a missed failure costs more than an extra inspection
لأن F2 تعطي وزنًا أكبر للدقة Precision | Because F2 gives more weight to precision
لأن F1 لا تُحسب للبيانات النادرة | Because F1 cannot be computed for rare classes
لأن F2 دائمًا أعلى رقمًا | Because F2 is always a higher number

لأنه يقيس جودة الإنذارات للفئة النادرة مباشرة | It directly measures alarm quality for the rare class
لأنه أسهل في الحساب | It is easier to compute
لأن ROC-AUC لا يعمل مع الغابات | ROC-AUC does not work with forests
لأنه يعطي دائمًا رقمًا أعلى | It always gives a higher number

TN 1930، FP 2، FN 12، TP 56 | TN 1,930, FP 2, FN 12, TP 56
TN 1930، FP 12، FN 2، TP 56 | TN 1,930, FP 12, FN 2, TP 56
TN 1932، FP 0، FN 0، TP 68 | TN 1,932, FP 0, FN 0, TP 68
TN 1449، FP 0، FN 10، TP 41 | TN 1,449, FP 0, FN 10, TP 41

متفائلة، لأن العتبة اختيرت على البيانات نفسها | Optimistic, because the threshold was chosen on that same data
دليل على أن النموذج لا يخطئ | Proof that the model never makes mistakes
خطأ في الكود لم نصلحه | A bug in the code that we never fixed
دليل على تسريب عمود الهدف | Proof that the target column leaked

الهامش واسع: من 71.6% إلى 89.6% لأن الأعطال 68 فقط | The margin is wide, 71.6% to 89.6%, with only 68 failures
الرقم دقيق تمامًا بلا هامش | The figure is exact with no margin
الهامش من 82% إلى 83% | The margin is 82% to 83%
لا يمكن حساب هامش الثقة | A confidence margin cannot be computed

0.45، وهي الأعلى F2 على بيانات التحقق | 0.45, the highest F2 on validation data
0.50، وهي القيمة الافتراضية | 0.50, the default value
0.45، وهي الأعلى F2 على بيانات الاختبار | 0.45, the highest F2 on the test data
0.10، وهي حد الخطر المنخفض | 0.10, the low-risk boundary

نكشف أعطالًا أكثر، لكن الإنذارات الكاذبة تزيد كثيرًا | We catch more failures but raise far more false alarms
نكشف أعطالًا أقل وإنذارات أقل | We catch fewer failures with fewer alarms
لا يتغير شيء | Nothing changes
تختفي الإنذارات الكاذبة | False alarms disappear

النظام يستخدم 0.45، والرقم الآخر مرجع بحثي قديم | The system uses 0.45; the other is a historical research reference
0.345 هي المستخدمة الآن | 0.345 is the one in use now
كلاهما مستخدم حسب نوع الآلة | Both are used, depending on machine type
الاثنان خطأ والصحيح 0.50 | Both are wrong; the right one is 0.50

يرفض التنبؤ (HTTP 503) حتى نختار عتبة جديدة | It refuses to predict (HTTP 503) until a new threshold is selected
يستخدم العتبة القديمة دون تنبيه | It silently uses the old threshold
يستخدم 0.50 تلقائيًا | It falls back to 0.50 automatically
يحذف النموذج الجديد | It deletes the new model

طريقة توزّع درجة التنبؤ على المدخلات بعدل | A method that fairly shares the prediction score among the inputs
نموذج ثانٍ يتنبأ بالأعطال | A second model that predicts failures
خوارزمية لكشف الشذوذ | An anomaly detection algorithm
طريقة تثبت السبب الفيزيائي للعطل | A method that proves the physical cause of a failure

لا، نستخدم ExactExplainer على خط المعالجة كله | No, we use ExactExplainer on the whole pipeline
نعم، في النظام المنشور | Yes, in the deployed system
لا، نستخدم LIME | No, we use LIME
لا نستخدم SHAP أصلًا | We do not use SHAP at all

المحلي لقراءة واحدة، والعام متوسط قراءات كثيرة | Local covers one reading; global averages many
المحلي للتدريب، والعام للاختبار | Local is for training, global for testing
المحلي يعمل بلا إنترنت، والعام على السحابة | Local works offline, global runs in the cloud
لا فرق بينهما | There is no difference

أثره يظهر مع العزم العالي، فيختفي في المتوسط | Its effect shows with high torque, so averaging hides it
لأن قراءته غير موجودة في البيانات | Because the reading is missing from the data
لأننا حذفناه من النموذج | Because we removed it from the model
لأن التآكل لا علاقة له بأي عطل | Because wear is unrelated to any failure

حتى لا يؤخر التفسير استقبال القراءات | So explanations never delay incoming readings
لأن SHAP لا يعمل مع FastAPI | Because SHAP does not work with FastAPI
لأنه مكتوب بلغة أخرى | Because it is written in another language
لحماية كلمات المرور | To protect passwords

التنبؤ يشبّه بالأعطال السابقة، والشذوذ يقارن بالطبيعي | Prediction compares with past failures; anomaly detection with normal readings
كلاهما يعطي النتيجة نفسها | Both always give the same result
كل قراءة شاذة هي عطل مؤكد | Every unusual reading is a confirmed failure
كشف الشذوذ يحتاج إلى أعطال مصنّفة أكثر | Anomaly detection needs more labelled failures

يقارن كثافة النقطة بكثافة أقرب 35 جارًا | It compares a point's density with its 35 nearest neighbours
يبني 400 شجرة ويأخذ المتوسط | It builds 400 trees and averages them
يقيس المسافة عن الصفر | It measures distance from zero
يحفظ الأعطال السابقة ويبحث عنها | It stores past failures and looks them up

لأن LOF تفوّق عليه في مقارنة مضبوطة | Because LOF beat it in a controlled comparison
لأنه غير متوفر في scikit-learn | Because it is not in scikit-learn
لأنه يحتاج إلى بيانات مصنّفة | Because it needs labelled data
لأنه بطيء جدًا في التدريب | Because it is too slow to train

تستمر القراءات وإنذارات العطل، دون درجة شذوذ | Readings and failure alerts continue, without an anomaly score
يتوقف النظام بالكامل | The whole system stops
تُحذف القراءات الجديدة | New readings are deleted
يحل نموذج Qwen مكانه | The Qwen model takes over

تآكل الأداة، والحرارة، والقدرة، والإجهاد الزائد، والعشوائي | Tool wear, heat, power, overstrain and random
منخفض، ومتوسط، وعالٍ، وحرج، ومجهول | Low, medium, high, critical and unknown
كهربائي، وميكانيكي، وبرمجي، وبشري، وبيئي | Electrical, mechanical, software, human and environmental
لا توجد أنماط في البيانات | The data contains no modes

لحظة فشل الأداة عشوائية ولا تظهر في القراءات | The moment of tool failure is random and not visible in the readings
لأن الخوارزمية ضعيفة ويكفي تغييرها | The algorithm is weak and replacing it is enough
لأننا حذفنا عمود التآكل | Because we dropped the wear column
لأن العتبة عالية فقط | Only because the threshold is too high

فحص عمر الأداة: من 200 دقيقة يصبح LOW متوسطًا | A tool-life check: from 200 minutes LOW becomes MEDIUM
خفضنا العتبة إلى 0.05 | We lowered the threshold to 0.05
حذفنا هذه الأعطال من الاختبار | We removed those failures from the test set
لم نفعل شيئًا | We did nothing

لا، يتنبأ بعطل أو لا عطل فقط | No, it predicts only failure or no failure
نعم، يعرض النمط بدقة 100% | Yes, it shows the mode with 100% accuracy
نعم، بنموذج منفصل لكل نمط | Yes, with a separate model per mode
نعم، يحدده كاشف الشذوذ | Yes, the anomaly detector identifies it

من الدرجة: تحت 0.10 منخفض، ومن 0.45 عالٍ | From the score: below 0.10 is LOW, 0.45 and above is HIGH
من سعر الآلة وعمرها | From the machine's price and age
من درجة الشذوذ فقط | From the anomaly score only
يحدده المستخدم يدويًا | The user sets it manually

حد تجريبي للإنذار المبكر، وليس معيارًا صناعيًا | An experimental early-warning boundary, not an industrial standard
معيار ISO معتمد | A certified ISO standard
قيمة افتراضية في scikit-learn | A scikit-learn default
نسبة الأعطال في البيانات | The failure rate in the data

لا ندّعي ذلك، فالدرجة غير معايَرة | We do not claim that; the score is uncalibrated
نعم، تمامًا 70% | Yes, exactly 70%
لا، تعني أن 70% من الآلات متعطلة | No, it means 70% of machines have failed
تعني أن الخطر متوسط | It means the risk is MEDIUM

ليبقى المنطق في مكان واحد يستخدمه أي عميل | To keep all logic in one place that any client can use
لأن Streamlit لا يعمل مع Python | Because Streamlit does not work with Python
لأن الواجهة تحمّل النموذج بنفسها | Because the dashboard loads the model itself
لتقليل عدد الملفات | To reduce the number of files

GET يقرأ، وPOST يرسل بيانات في جسم الطلب | GET reads; POST sends data in the body
GET أسرع دائمًا وPOST أبطأ دائمًا | GET is always faster and POST always slower
GET للنماذج وPOST للصور | GET is for models and POST for images
كل طلب POST عندنا يُحفظ في القاعدة | Every POST in our project is stored in the database

يرفضها Pydantic برمز 422 قبل النموذج | Pydantic rejects it with 422 before the model
يتنبأ النموذج بها كأنها صحيحة | The model predicts as if it were valid
يتوقف الخادم | The server crashes
تُستبدل بالمتوسط تلقائيًا | It is replaced by the mean automatically

خادم واحد وفريق صغير، ولا يحتاج إلى إدارة | One server, a small team, and no administration needed
لأنه أقوى مع خوادم كثيرة | Because it is stronger with many servers
لأن PostgreSQL لا يدعم SQL | Because PostgreSQL does not support SQL
لأنه يخزّن في السحابة | Because it stores data in the cloud

مفتاح API اختياري وتحقق صارم من المدخلات | An optional API key and strict input validation
تسجيل دخول وHTTPS وتحديد معدل الطلبات | Login, HTTPS and rate limiting
لا توجد أي حماية | There is no protection at all
تشفير النموذج بكلمة مرور | Encrypting the model with a password

يكتب تقريرًا مبسطًا من نتائج محسوبة، وهو اختياري | It writes a plain report from computed results, and is optional
يتنبأ بالعطل بدل الغابة | It predicts failure instead of the forest
يحسب قيم SHAP | It calculates the SHAP values
يدرّب النموذج النهائي | It trains the final model

بـ Pytest: وحدة وتكامل وAPI وواجهة، وتعمل على GitHub Actions | With Pytest: unit, integration, API and UI tests on GitHub Actions
يدويًا بفتح الصفحة مرة واحدة | Manually, by opening the page once
بقياس Accuracy فقط | Only by measuring accuracy
لم نكتب اختبارات | We wrote no tests

بـ Docker Compose: ثلاث خدمات على خادم محلي | With Docker Compose: three services on a local server
على سحابة AWS بخوادم كثيرة | On AWS with many servers
كتطبيق على متجر الهواتف | As an app in a mobile store
بنسخ ملف Excel | By copying an Excel file

بيانات اصطناعية، وضعف في TWF، ولا مستشعر حقيقي | Synthetic data, weak on TWF, and no physical sensor
لا توجد نقاط ضعف | There are no weaknesses
الواجهة لا تدعم العربية | The interface does not support Arabic
النموذج بلا أي اختبار | The model was never tested

في المصنع الحقيقي لا أحد يعرف القواعد | In a real plant nobody knows the rules
لا فائدة منه في هذا المشروع | It has no use in this project
لأن القواعد أبطأ من النموذج | Because rules are slower than the model
لأن القواعد لا تُكتب بـ Python | Because rules cannot be written in Python

بيانات آلات حقيقية، ثم ميزات زمنية ونوع العطل | Real machine data, then time-based features and failure type
زيادة عدد الأشجار إلى مليون | Increasing the forest to a million trees
حذف مجموعة الاختبار | Removing the test set
تغيير ألوان الواجهة فقط | Only changing the interface colours

لا، هو نموذج أكاديمي يحتاج إلى بيانات حقيقية وتأمين | No, it is an academic prototype needing real data and security
نعم، دون أي تعديل | Yes, without any change
نعم، لأنه معتمد كنظام سلامة | Yes, because it is a certified safety system
لا، لأنه لا يعمل إلا على جهاز واحد في العالم | No, because it runs on only one computer in the world

منهجية تكرارية تقودها التجارب | An iterative, experiment-driven approach
الشلال الصارم دون رجوع | Strict waterfall with no going back
لا توجد منهجية | No methodology
كتابة الواجهة أولًا ثم اختيار المشكلة | Building the interface first, then picking a problem

الوظيفية: ماذا يفعل النظام؛ وغير الوظيفية: كم يجيده | Functional: what it does; non-functional: how well
الوظيفية للمستخدم؛ وغير الوظيفية للأستاذ | Functional is for users; non-functional is for the professor
الوظيفية إلزامية؛ وغير الوظيفية بلا قيمة | Functional is required; non-functional is worthless
لا فرق بينهما | There is no difference

السياق صندوق واحد، والمستوى 0 عمليات رئيسية، والمستوى 1 تفاصيلها | Context: one box; level 0: main processes; level 1: their details
السياق أكثرها تفصيلًا، والمستوى 1 أقلها | Context is the most detailed, level 1 the least
كلها ترسم جداول قاعدة البيانات | All of them draw database tables
المستوى 0 للواجهة، والمستوى 1 للنموذج | Level 0 is for the interface, level 1 for the model

ثمانية جداول محورها جدول الحالات الشاذة | Eight tables centred on the anomalies table
جدول واحد فيه كل شيء | One table holding everything
ثمانية جداول بلا أي علاقة بينها | Eight tables with no relationships
جدول لكل آلة | One table per machine

مستخدم اللوحة، ومصدر القراءات، ومزوّد Qwen 3 | The dashboard user, the reading source and the Qwen 3 provider
الطالب، والمشرف، والجامعة | The student, the supervisor and the university
Random Forest وLOF وSHAP | Random Forest, LOF and SHAP
SQLite وDocker وGitHub | SQLite, Docker and GitHub

ترتيب الرسائل بين المكونات مع الزمن | The order of messages between components over time
عدد الجداول وأعمدتها | The number of tables and their columns
توزيع المهام على الأسابيع | How tasks are spread over weeks
أهمية كل ميزة في النموذج | The importance of each model feature

القوة: بنية معيارية؛ والضعف: بيانات اصطناعية | Strength: modular architecture; weakness: synthetic data
القوة: بيانات حقيقية؛ والضعف: لا توجد واجهة | Strength: real data; weakness: no interface
القوة: انزياح البيانات؛ والضعف: المكتبات المجانية | Strength: distribution shift; weakness: free libraries
الفرص والتهديدات عوامل داخلية | Opportunities and threats are internal factors

تقنية، وزمنية، وتشغيلية، واقتصادية | Technical, schedule, operational and economic
طبية وقانونية فقط | Medical and legal only
اقتصادية فقط بميزانية معتمدة | Economic only, with an approved budget
لم نُجرِ أي دراسة | We carried out none

Gantt يعرض المهام على الزمن، وPERT يعرض اعتمادها | Gantt places tasks in time; PERT shows their dependencies
Gantt للاعتماديات فقط، وPERT للميزانية | Gantt is only for dependencies, PERT for the budget
كلاهما يرسم قاعدة البيانات | Both draw the database
PERT نسخة ملونة من Gantt | PERT is a coloured version of Gantt

المنهج: الفئة النادرة، وعتبة من التحقق، وSHAP | The method: rare class focus, validation threshold and SHAP
نموذجًا جاهزًا نسخناه كما هو | A ready model we copied unchanged
بيانات اختبار من بحث آخر | Test data from another paper
لم نراجع أي بحث | We reviewed no papers

السجلات ليست تسلسلًا زمنيًا للآلة نفسها | The records are not a time sequence of the same machine
لأن LSTM لا يعمل إلا مع النصوص | Because LSTM only works with text
لأن LSTM يحتاج إلى Streamlit | Because LSTM needs Streamlit
استخدمناه وكان الأفضل | We used it and it was the best

اختبار التبديل: أعلى عشوائي 0.284 مقابل 0.889 | A permutation test: at most 0.284 by chance against 0.889
كررنا التشغيل مرتين فقط | We simply ran it twice
لأن Accuracy عالية | Because accuracy is high
لا يمكن معرفة ذلك | There is no way to know

درسناها، ولم تغيّر أي قرار | We studied it, and it changed no decision
لم نسمع بها من قبل | We had never heard of it
لأنها تحتاج إلى خادم سحابي | Because it needs a cloud server
عايرناها فعلًا والدرجة احتمال مؤكد | We did calibrate it; the score is a certain probability

عرض منطقي للخدمات، وليس كل صنف في الكود | A logical view of services, not every class in the code
نسخة حرفية من أصناف Python | A literal copy of the Python classes
جداول قاعدة البيانات | The database tables
طبقات شبكة عصبية | The layers of a neural network
`.trim().split('\n\n').map(b => b.split('\n').map(l => l.split(' | ')));
