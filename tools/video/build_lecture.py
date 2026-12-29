"""Assemble video 2: python build_lecture.py segs.json frames_dir audio_dir out.mp4 (needs ffmpeg, numpy, soundfile)."""
import json
import subprocess
import sys
from pathlib import Path

import numpy as np
import soundfile as sf

from common import key, write_subtitles

FPS, N, GAP, SLIDE_GAP, CHAPTER_GAP = 25, 15, 0.40, 0.75, 1.2


def main(seg_file, frames, audio, out):
    segs, frames, audio = json.loads(Path(seg_file).read_text(encoding="utf-8")), Path(frames).resolve(), Path(audio)
    t, lines, track, rate, cues = 0.0, ["ffconcat version 1.0"], [], None, []
    for i, s in enumerate(segs):
        wav, rate = sf.read(audio / f"{key(s['say'])}.wav", dtype="float32")
        nxt = segs[i + 1] if i + 1 < len(segs) else None
        gap = 2.5 if nxt is None else CHAPTER_GAP if nxt["chapter"] != s["chapter"] else SLIDE_GAP if nxt["slide"] != s["slide"] else GAP
        gap += s.get("think", 0)          # silence after an examiner question
        lead = 0.35 if s["step"] == 0 else 0.1
        n = round((lead + len(wav) / rate + gap) * FPS)
        dur = n / FPS
        steps = sorted(frames.glob(f"{i:04d}_[0-8]*.jpg"))
        for f in steps:
            lines += [f"file '{f}'", f"duration {1 / FPS}"]
        lines += [f"file '{frames / f'{i:04d}_99.jpg'}'", f"duration {(n - len(steps)) / FPS}"]
        buf = np.zeros(round(dur * rate), dtype="float32")
        a = round(lead * rate)
        buf[a:a + len(wav)] = wav
        track.append(buf)
        cues.append((t + lead, t + lead + len(wav) / rate, s.get("ar", s["say"]), s["chapter"]))
        t += dur
    lines.append(lines[-2])
    lst, wavf = Path(out).with_suffix(".ffconcat"), Path(out).with_suffix(".wav")
    lst.write_text("\n".join(lines))
    sf.write(wavf, np.concatenate(track), rate)
    meta = write_subtitles(out, cues, t)
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-safe", "0", "-f", "concat", "-i", lst, "-i", wavf, "-i", meta, "-map_metadata", "2",
                    "-map", "0:v", "-map", "1:a", "-vf", f"fps={FPS},format=yuv420p", "-c:v", "libx264", "-preset", "fast", "-tune", "stillimage", "-crf", "25", "-g", "250",
                    "-af", "loudnorm=I=-17:TP=-1.5", "-ar", "44100", "-c:a", "aac", "-b:a", "80k", "-movflags", "+faststart", "-t", str(t), out], check=True)
    lst.unlink(); wavf.unlink(); Path(meta).unlink()
    print(f"{out}: {t / 60:.1f} min, {Path(out).stat().st_size / 1e6:.1f} MB")


main(*sys.argv[1:5])
