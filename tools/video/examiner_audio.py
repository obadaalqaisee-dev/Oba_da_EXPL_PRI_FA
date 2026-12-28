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

EN = [(r"\bSHAP\b", "shap"), (r"\bSMOTE\b", "smote"), (r"\bTWF\b", "T W F"), (r"\bHDF\b", "H D F"), (r"\bPWF\b", "P W F"), (r"\bOSF\b", "O S F"),
      (r"\bRNF\b", "R N F"), (r"\bLOF\b", "L O F"), (r"\bROC-AUC\b", "R O C, A U C"), (r"\bFR-(\d+)", r"F R \1"), (r"\bNFR-(\d+)", r"N F R \1"), (r"\bF2\b", "F two"),
      (r"\bF1\b", "F one"), (r"(\d),(\d{3})", r"\1\2"), (r"SHA-256", "S H A 2 5 6"), (r"src/predict_machine\.py", "the predict machine file"),
      (r"POST /risk-assessment", "POST risk assessment"), (r"POST /sensor-readings", "POST sensor readings"), (r"(\d+)/(\d+)", r"\1 of \2")]


ONES = "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split()
TENS = "zero ten twenty thirty forty fifty sixty seventy eighty ninety".split()


def words(n):
    if n < 20:
        return ONES[n]
    if n < 100:
        return TENS[n // 10] + (f"-{ONES[n % 10]}" if n % 10 else "")
    if n < 1000:
        return f"{ONES[n // 100]} hundred" + (f" and {words(n % 100)}" if n % 100 else "")
    return f"{words(n // 1000)} thousand" + (f" {words(n % 1000)}" if n % 1000 else "")


def number(m):
    whole, _, frac = m.group(0).partition(".")
    return words(int(whole)) + (" point " + " ".join(ONES[int(c)] for c in frac) if frac else "")


def english(t):
    for a, b in EN:
        t = re.sub(a, b, t)
    t = t.replace("AI4I 2020", "A I four I twenty twenty").replace("%", " percent")
    return re.sub(r"\d+(?:\.\d+)?", number, t)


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
