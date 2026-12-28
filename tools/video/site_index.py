"""Write website/data/videos.js and posters from the finished videos: python tools/video/site_index.py"""
import json
import subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
INFO = [
    ("video_1_website_walkthrough", "شرح النظام التفاعلي لمشروع التنبؤ بأعطال الآلات وتقييم المخاطر",
     "جولة حية داخل الموقع: ضغط وسحب وتجارب فعلية.", 40),
    ("video_2_complete_project_explanation", "الفهم الشامل لمشروع Machine Failure Prediction and Risk Assessment System",
     "محاضرة كاملة من 15 فصلًا، من المشكلة حتى المناقشة.", 4),
]
out = []
for stem, title, desc, at in INFO:
    meta = json.loads((ROOT / f"videos/subtitles/{stem}.json").read_text(encoding="utf-8"))
    poster = f"assets/shots/{stem}.jpg"
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-ss", str(at), "-i", ROOT / f"videos/{stem}.mp4",
                    "-frames:v", "1", "-vf", "scale=1280:-1", "-q:v", "4", ROOT / "website" / poster], check=True)
    out.append({"title": title, "desc": desc, "src": f"../videos/{stem}.mp4", "poster": poster, **meta})
(ROOT / "website/data/videos.js").write_text(
    "window.D_VIDEOS=" + json.dumps(out, ensure_ascii=False, separators=(",", ":")) + ";\n", encoding="utf-8")
print([(v["length"], len(v["cues"]), len(v["chapters"])) for v in out])
