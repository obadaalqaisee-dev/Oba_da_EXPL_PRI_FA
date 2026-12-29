"""Redraw the lecture with the current slide design and keep its recorded voice, timing, chapters and subtitles.

    python restyle_lecture.py segs.json frames_dir old.mp4 new.mp4
segs.json comes from lecture_script.js and frames_dir from render_lecture.js.
"""
import json
import subprocess
import sys
from pathlib import Path

FPS = 25
seg_file, frames, old, new = sys.argv[1:5]
segs, frames = json.loads(Path(seg_file).read_text(encoding="utf-8")), Path(frames).resolve()
cues = json.loads((Path(old).parent / "subtitles" / f"{Path(old).stem}.json").read_text(encoding="utf-8"))["cues"]
assert len(cues) == len(segs), (len(cues), len(segs))
total = float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", old]))
begin = [round((c[0] - (0.35 if s["step"] == 0 else 0.1)) * FPS) for c, s in zip(cues, segs)] + [round(total * FPS)]
lines = ["ffconcat version 1.0"]
for i in range(len(segs)):
    n, steps = begin[i + 1] - begin[i], sorted(frames.glob(f"{i:04d}_[0-8]*.jpg"))
    assert n > len(steps), i
    for f in steps:
        lines += [f"file '{f}'", f"duration {1 / FPS}"]
    lines += [f"file '{frames / f'{i:04d}_99.jpg'}'", f"duration {(n - len(steps)) / FPS}"]
lines.append(lines[-2])
lst = Path(new).with_suffix(".ffconcat")
lst.write_text("\n".join(lines))
subprocess.run(["ffmpeg", "-y", "-v", "error", "-safe", "0", "-f", "concat", "-i", lst, "-i", old, "-map", "0:v", "-map", "1:a", "-map_metadata", "1", "-map_chapters", "1",
                "-vf", f"fps={FPS},format=yuv420p", "-c:v", "libx264", "-preset", "fast", "-tune", "stillimage", "-crf", "25", "-g", "250",
                "-c:a", "copy", "-movflags", "+faststart", "-t", str(total), new], check=True)
lst.unlink()
print(new, round(total / 60, 1), "min", round(Path(new).stat().st_size / 1e6, 1), "MB")
