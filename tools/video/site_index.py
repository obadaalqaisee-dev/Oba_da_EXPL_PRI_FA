"""Write website/data/videos.js and posters from the finished videos: python tools/video/site_index.py"""
import json
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
INFO = [
    ("video_0_story", "افهم المشروع من الصفر: قصة آلة واحدة",
     "ابدأ بهذا. تسع أفكار قصيرة بكلام بسيط، من المشكلة حتى القصة كاملة.", 95),
    ("video_1_application", "شرح موقع التنبؤ بأعطال الآلات: كل صفحة وكل عملية",
     "تطبيق مشروع التخرج نفسه وهو يعمل: الفكرة ببساطة، ثم التبويبات والعمليات والنتائج.", 100),
    ("video_2_complete_project_explanation", "الفهم الشامل للمشروع: الأدوات، ولماذا، وكيف تجيب في المناقشة",
     "محاضرة كاملة من 15 فصلًا. في نهاية كل فصل سؤال مناقشة بخيارات ووقت للتفكير.", 4),
    ("video_3_website_walkthrough", "جولة سريعة في الموقع",
     "كيف تدرس من الموقع: الدرس، ثم الأقسام، ثم كتاب المناقش.", 30),
    ("video_1_application_en", "The prediction website: every page and every operation",
     "صوت وواجهة بالإنجليزية، وترجمة عربية أسفل الصورة.", 100),
    ("video_2_complete_project_explanation_en", "Understanding the whole project: the tools, the reasons and the defence",
     "المحاضرة الكاملة بصوت وشرائح إنجليزية، وترجمة عربية أسفل الصورة.", 4),
]
out = []
for stem, title, desc, at in INFO:
    if sys.argv[1:] and stem.split("_")[1] + ("en" if stem.endswith("_en") else "") not in sys.argv[1:]:
        continue
    meta = json.loads((ROOT / f"videos/subtitles/{stem}.json").read_text(encoding="utf-8"))
    poster = f"assets/shots/{stem}.jpg"
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-ss", str(at), "-i", ROOT / f"videos/{stem}.mp4",
                    "-frames:v", "1", "-vf", "scale=1280:-1", "-q:v", "4", ROOT / "website" / poster], check=True)
    out.append({"lang": "en" if stem.endswith("_en") else "ar", "title": title, "desc": desc, "src": f"../videos/{stem}.mp4", "poster": poster, **meta})
(ROOT / "website/data/videos.js").write_text(
    "window.D_VIDEOS=" + json.dumps(out, ensure_ascii=False, separators=(",", ":")) + ";\n", encoding="utf-8")
print([(v["length"], len(v["cues"]), len(v["chapters"])) for v in out])
