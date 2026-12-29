"""Add English subtitles next to the Arabic ones: python tools/video/add_english.py
Uses app_en.txt, lecture_en.txt and tour_en.txt (one line per spoken sentence, same order)."""
import json
import sys
from pathlib import Path

from common import stamp

HERE = Path(__file__).resolve().parent
SUBS = HERE.parents[1] / "videos/subtitles"
for stem, text in (("video_0_story", "story_en.txt"), ("video_1_application", "app_en.txt"), ("video_2_complete_project_explanation", "lecture_en.txt"), ("video_3_website_walkthrough", "tour_en.txt"),
                   ("video_1_application_en", "app_en.txt"), ("video_2_complete_project_explanation_en", "lecture_en.txt")):
    if sys.argv[1:] and stem.split("_")[1] + ("en" if stem.endswith("_en") else "") not in sys.argv[1:]:
        continue
    meta = json.loads((SUBS / f"{stem}.json").read_text(encoding="utf-8"))
    lines = (HERE / text).read_text(encoding="utf-8").strip().split("\n")
    if len(lines) != len(meta["cues"]):
        raise SystemExit(f"{stem}: {len(meta['cues'])} cues but {len(lines)} English lines")
    meta["cues"] = [[c[0], c[1], c[2], e] for c, e in zip(meta["cues"], lines)]
    (SUBS / f"{stem}.json").write_text(json.dumps(meta, ensure_ascii=False), encoding="utf-8")
    (SUBS / f"{stem}.en.srt").write_text("\n".join(f"{i}\n{stamp(a)} --> {stamp(b)}\n{e}\n" for i, (a, b, _, e) in enumerate(meta["cues"], 1)), encoding="utf-8")
    (SUBS / f"{stem}.en.vtt").write_text("WEBVTT\n\n" + "\n".join(f"{stamp(a, '.')} --> {stamp(b, '.')} line:76%\n{e}\n" for a, b, _, e in meta["cues"]), encoding="utf-8")
    print(stem, len(lines), "English cues")
