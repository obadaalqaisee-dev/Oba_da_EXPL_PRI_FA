"""Assemble a live-recorded video (1 or 3): python build_tour.py steps.json frames_dir audio_dir out.mp4   (steps.json: [{say, chapter}])."""
import json
import subprocess
import sys
from pathlib import Path

import numpy as np
import soundfile as sf

from common import key, write_subtitles

steps_file, frames_dir, audio, out = sys.argv[1:5]
steps = json.loads(Path(steps_file).read_text(encoding="utf-8"))
frames_dir = Path(frames_dir).resolve()
lines, cues, clips, offset, rate = ["ffconcat version 1.0"], [], [], 0.0, 44100
for part in sorted(frames_dir.glob("part_*.json"), key=lambda p: int(p.stem.split("_")[1])):
    d = json.loads(part.read_text())
    t0, t1 = d["marks"][0][1], d["marks"][-1][2]
    fr = [f for f in d["frames"] if f[0] <= t1]
    before = [f for f in fr if f[0] <= t0]
    fr = ([[t0, before[-1][1]]] if before else []) + [f for f in fr if f[0] > t0]
    fr[0][0] = t0
    for a, b in zip(fr, fr[1:] + [[t1, None]]):
        lines += [f"file '{frames_dir / a[1]}'", f"duration {max(0.001, b[0] - a[0]):.4f}"]
    for i, a, _ in d["marks"]:
        wav, rate = sf.read(Path(audio) / f"{key(steps[i]['say'])}.wav", dtype="float32")
        start = offset + a - t0 + 0.15
        clips.append((start, wav))
        cues.append((start, start + len(wav) / rate, steps[i].get("ar", steps[i]["say"]), steps[i]["chapter"]))
    offset += t1 - t0
lines.append(lines[-2])
track = np.zeros(round(offset * rate) + rate, dtype="float32")
for start, wav in clips:
    a = round(start * rate)
    track[a:a + len(wav)] += wav[:len(track) - a]
lst, wavf = Path(out).with_suffix(".ffconcat"), Path(out).with_suffix(".wav")
lst.write_text("\n".join(lines))
sf.write(wavf, track, rate)
meta = write_subtitles(out, cues, offset, strip="application" in out)
subprocess.run(["ffmpeg", "-y", "-v", "error", "-safe", "0", "-f", "concat", "-i", lst, "-i", wavf, "-i", meta, "-map_metadata", "2", "-map", "0:v", "-map", "1:a",
                "-vf", "fps=25,format=yuv420p", "-c:v", "libx264", "-preset", "fast", "-crf", "25", "-g", "250", "-af", "loudnorm=I=-17:TP=-1.5", "-ar", "44100",
                "-c:a", "aac", "-b:a", "80k", "-movflags", "+faststart", "-t", str(offset), out], check=True)
lst.unlink(); wavf.unlink(); Path(meta).unlink()
print(f"{out}: {offset / 60:.1f} min, {Path(out).stat().st_size / 1e6:.1f} MB")
