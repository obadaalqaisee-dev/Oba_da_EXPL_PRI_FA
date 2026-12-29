"""Voice for the examiner book: python examiner_audio.py qa.json out_dir [part parts]
qa.json: [{qa, aa, qe, ae}] = Arabic question / answer, English question / answer.
Writes {index}_{qa|aa|qe|ae}.mp3 (machine-generated speech, Supertonic 3)."""
import json
import re
import subprocess
import sys
from pathlib import Path

import numpy as np
import soundfile as sf
from supertonic import TTS

from narrate import spoken
from narrate_en import english

qa, out = json.loads(Path(sys.argv[1]).read_text(encoding="utf-8")), Path(sys.argv[2])
REDO = "--redo-english-numbers" in sys.argv
part, parts = (int(sys.argv[3]), int(sys.argv[4])) if len(sys.argv) > 4 else (0, 1)
out.mkdir(parents=True, exist_ok=True)
tts = TTS(model="supertonic-3", auto_download=False, intra_op_num_threads=2)
voices = {"q": tts.get_voice_style("M4"), "a": tts.get_voice_style("M1")}
for i, row in enumerate(qa):
    if i % parts != part:
        continue
    for k in ("qa", "aa", "qe", "ae"):
        f = out / f"{i}_{k}.mp3"
        arabic = k[1] == "a"
        if f.exists() and not (REDO and not arabic and re.search(r"\d", row[k])):
            continue
        w, _ = tts.synthesize(spoken(row[k]) if arabic else english(row[k]), voice_style=voices[k[0]], lang="ar" if arabic else "en", total_steps=8, speed=1.08, silence_duration=0.25)
        w = np.asarray(w).squeeze()
        tmp = out / f"{i}_{k}.wav"
        sf.write(tmp, w / max(1e-6, np.abs(w).max()) * 0.85, tts.sample_rate)
        subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", tmp, "-ac", "1", "-ar", "24000", "-b:a", "40k", f], check=True)
        tmp.unlink()
    print(i, flush=True)
