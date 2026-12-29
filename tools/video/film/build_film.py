"""Build the animated story: python build_film.py wav_dir work_dir out.mp4
Voice from narrate.py; machine hum, alarm, clicks and music are synthesised here."""
import json
import subprocess
import sys
from pathlib import Path

import numpy as np
import soundfile as sf

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent))
from common import key, write_subtitles  # noqa: E402

wavs, work, out = Path(sys.argv[1]), Path(sys.argv[2]), sys.argv[3]
L = json.loads(subprocess.check_output(["node", HERE / "lines.js"]))
NAMES = ["العطل المفاجئ", "ست قراءات", "التعلّم", "الشجرة", "400 شجرة", "الإنذار", "السبب", "ما لا يراه النظام", "القصة كاملة"]
voice, t, cues, rate = [], 1.0, [], 44100
for i, (sc, ar, en) in enumerate(L):
    w, rate = sf.read(wavs / f"{key(ar)}.wav", dtype="float32")
    t += 0 if not i else 1.1 if sc != L[i - 1][0] else 0.55
    cues.append((t, t + len(w) / rate, ar, NAMES[sc]))
    voice.append((t, w))
    t += len(w) / rate
total = round(t + 2.5, 2)
work.mkdir(parents=True, exist_ok=True)
(work / "tl.json").write_text(json.dumps({"lines": [[c[0], c[1]] for c in cues], "total": total}))
(HERE.parent / "story_en.txt").write_text("\n".join(x[2] for x in L) + "\n", encoding="utf-8")
n = round(total * rate)
v, fx = np.zeros(n, "float32"), np.zeros(n, "float32")
for a, w in voice:
    i = round(a * rate)
    v[i:i + len(w)] += w[:n - i]


def put(a, w):
    i = round(a * rate)
    if 0 <= i < n:
        w = w[:n - i]
        fx[i:i + len(w)] += w


def tone(f, d, amp, dec=6.0):
    x = np.arange(round(d * rate)) / rate
    return (amp * np.sin(2 * np.pi * f * x) * np.exp(-dec * x) * np.minimum(1, x * 200)).astype("float32")


def hum(a, b, amp=0.05):
    x = np.arange(round((b - a) * rate)) / rate
    r = np.random.default_rng(1).normal(size=len(x))
    r = np.convolve(r, np.ones(24) / 24, "same")
    env = np.minimum(1, np.minimum(x / 0.4, (b - a - x) / 0.5))
    put(a, (amp * env * (np.sin(2 * np.pi * 62 * x) + 0.5 * np.sin(2 * np.pi * 124 * x + np.sin(x * 9)) + 0.9 * r)).astype("float32"))


def pop(a, f=660):
    put(a, tone(f, 0.25, 0.07, 18) + tone(f * 1.5, 0.25, 0.04, 22))


def alarm(a, d):
    for k in range(int(d / 0.36)):
        put(a + k * 0.36, tone(880 if k % 2 else 1108, 0.3, 0.05, 7))


s = [c[0] for c in cues]
hum(0, s[1] + 1)
for k in range(5):                                  # the machine stops: a falling groan
    put(s[1] + 0.5 + k * 0.16, tone(180 - 26 * k, 0.4, 0.13, 7))
hum(s[3] - 0.3, s[6] - 0.5, 0.03)
for a in (0.5, 1.5, 2.4, 3.5):
    pop(s[4] + a)
for a in (0.4, 1.5):
    pop(s[5] + a, 780)
pop(s[8] + 0.3, 880)
for a in (s[9] + 3.9, s[10] + 2.3):
    pop(a, 990)
put(s[10] + 3.3, tone(196, 0.8, 0.12, 4))
for k in range(24):                                 # the forest grows
    put(s[11] + 1.9 + k * 0.045, tone(392 * 2 ** ((k % 12) / 12), 0.2, 0.025, 16))
alarm(s[12] + 1.3, 1.6)
pop(s[14] + 0.9, 880)
for k in range(56):
    put(s[15] + 0.5 + k * 0.035, tone(700 + k * 8, 0.06, 0.03, 40))
alarm(s[16] - 0.3, 2.6)
for a in (s[17] + 1.8, s[17] + 3.2):
    pop(a)
hum(s[18] + 3.2, s[19] - 0.6, 0.045)
for k, f in enumerate((523, 659, 784, 1047)):
    put(s[18] + 3.4 + k * 0.13, tone(f, 0.9, 0.07, 4))
    put(s[22] + (cues[22][1] - s[22]) + 0.2 + k * 0.14, tone(f, 1.3, 0.08, 3))
for a in (1.6, 2.8, 4.6, 5.9):
    pop(s[21] + a, 780)
beat = 0.6                                          # quiet plucked music under the voice
seq = [[262, 330, 392, 523], [220, 262, 330, 440], [175, 262, 349, 440], [196, 294, 392, 494]]
music = np.zeros(n, "float32")
for k in range(int(total / beat)):
    if s[1] <= k * beat <= s[3] - 1:
        continue
    w, i = tone(seq[(k // 8) % 4][[0, 2, 1, 3][k % 4]], 1.2, 0.028, 4.5), round(k * beat * rate)
    music[i:i + len(w)] += w[:n - i]
sf.write(work / "mix.wav", np.clip(v + fx * 0.8 + music, -1, 1), rate)
meta = write_subtitles(out, cues, total)
fr = work / "frames"
fr.mkdir(exist_ok=True)
ps = [subprocess.Popen(["node", HERE / "render.js", work / "tl.json", fr, str(k), "4"]) for k in range(4)]
assert all(p.wait() == 0 for p in ps)
subprocess.run(["ffmpeg", "-y", "-v", "error", "-framerate", "25", "-i", fr / "%05d.jpg", "-i", work / "mix.wav", "-i", meta, "-map_metadata", "2", "-map", "0:v", "-map", "1:a",
                "-pix_fmt", "yuv420p", "-c:v", "libx264", "-preset", "fast", "-crf", "22", "-g", "125", "-af", "loudnorm=I=-17:TP=-1.5", "-ar", "44100", "-c:a", "aac", "-b:a", "112k",
                "-movflags", "+faststart", "-t", str(total), out], check=True)
Path(meta).unlink()
print(out, total, "s", round(Path(out).stat().st_size / 1e6, 1), "MB")
