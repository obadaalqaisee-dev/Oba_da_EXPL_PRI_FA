"""English narration with Supertonic 3: python narrate_en.py script.json out_dir [part parts]
script.json: ["sentence", ...]. Writes out_dir/<key>.wav, the same file names build_*.py look for."""
import json
import re
import sys
from pathlib import Path

from narrate import SPEED, STEPS, VOICE, key

EN = [(r"scikit-learn", "sy-kit learn"), (r"\bSQLite\b", "S Q Lite"), (r"\bFastAPI\b", "Fast A P I"), (r"\bAPI\b", "A P I"), (r"\bCI\b", "C I"), (r"\bERD\b", "E R D"), (r"\bDFD\b", "D F D"), (r"\bHTTPS\b", "H T T P S"), (r"\bHTTP\b", "H T T P"), (r"\bLLM\b", "L L M"), (r"\bCSV\b", "C S V"), (r"\bPDF\b", "P D F"), (r"\bSQL\b", "S Q L"), (r"\bUCI\b", "U C I"), (r"\bAUC\b", "A U C"), (r"×", " times "),
      (r"\bSHAP\b", "shap"), (r"\bSMOTE\b", "smote"), (r"\bTWF\b", "T W F"), (r"\bHDF\b", "H D F"), (r"\bPWF\b", "P W F"), (r"\bOSF\b", "O S F"),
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


if __name__ == "__main__":
    import numpy as np
    import soundfile as sf
    from supertonic import TTS
    todo, out = list(dict.fromkeys(json.loads(Path(sys.argv[1]).read_text(encoding="utf-8")))), Path(sys.argv[2])
    part, parts = (int(sys.argv[3]), int(sys.argv[4])) if len(sys.argv) > 4 else (0, 1)
    out.mkdir(parents=True, exist_ok=True)
    tts = TTS(model="supertonic-3", auto_download=False, intra_op_num_threads=2)
    voice = tts.get_voice_style(VOICE)
    for i, s in enumerate(todo):
        f = out / f"{key(s)}.wav"
        if i % parts != part or f.exists():
            continue
        w, _ = tts.synthesize(english(s), voice_style=voice, lang="en", total_steps=STEPS, speed=SPEED, silence_duration=0.3)
        w = np.asarray(w).squeeze()
        loud = np.flatnonzero(np.abs(w) > 0.008)
        w = w[max(0, loud[0] - 1500):loud[-1] + 4000]
        sf.write(f, w / max(1e-6, np.abs(w).max()) * 0.85, tts.sample_rate)
        print(i, round(len(w) / tts.sample_rate, 1), flush=True)
