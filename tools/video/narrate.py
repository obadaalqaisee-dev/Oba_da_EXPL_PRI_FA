"""Arabic narration with Supertonic 3 (offline, CPU). Digits are spoken as Arabic words.

    python narrate.py script.json out_dir     # script.json: ["sentence", ...]
Writes out_dir/<sha>.wav and out_dir/index.json {sentence: [file, seconds]}.
Setup: pip install supertonic soundfile, model files from huggingface.co/Supertone/supertonic-3
in ~/.cache/supertonic3 (license: OpenRAIL-M; the audio is machine-generated and labelled so).
"""
import hashlib
import json
import os
import re
import sys
from pathlib import Path

# Oblique case (خمسين، مئتين): correct after prepositions, and the usual spoken form elsewhere.
VOICE, STEPS, SPEED = "M3", int(os.getenv("NARRATE_STEPS", "24")), 0.98
ONES = "صفر واحد اثنين ثلاثة أربعة خمسة ستة سبعة ثمانية تسعة عشرة أحد_عشر اثني_عشر ثلاثة_عشر أربعة_عشر خمسة_عشر ستة_عشر سبعة_عشر ثمانية_عشر تسعة_عشر".split()
ONES = [w.replace("_", " ") for w in ONES]
TENS = " عشرة عشرين ثلاثين أربعين خمسين ستين سبعين ثمانين تسعين".split(" ")
HUND = " مئة مئتين ثلاثمئة أربعمئة خمسمئة ستمئة سبعمئة ثمانمئة تسعمئة".split(" ")


def words(n):
    n = int(n)
    if n < 20:
        return ONES[n]
    if n < 100:
        t, o = divmod(n, 10)
        return TENS[t] if not o else f"{ONES[o]} و{TENS[t]}"
    if n < 1000:
        h, r = divmod(n, 100)
        return HUND[h] + (f" و{words(r)}" if r else "")
    k, r = divmod(n, 1000)
    head = "ألف" if k == 1 else "ألفين" if k == 2 else f"{words(k)} آلاف" if k <= 10 else f"{words(k)} ألف"
    return head + (f" و{words(r)}" if r else "")


def number(m):
    s = m.group(0).replace(",", "")
    whole, _, frac = s.partition(".")
    out = words(whole)
    if frac:
        zeros = len(frac) - len(frac.lstrip("0"))
        tail = frac.lstrip("0")
        out += " فاصلة " + " ".join(["صفر"] * zeros + ([words(tail)] if tail else []))
    return out


SAY = [
    (r"SHA-256", "إس إتش إيه مئتين وستة وخمسين"), (r"AI4I 2020", "إيه آي فور آي ألفين وعشرين"),
    (r"AI4I", "إيه آي فور آي"), (r"ROC-AUC", "روك إيه يو سي"), (r"\bF2-score\b|\bF2\b", "إف تو"), (r"\bF1-score\b|\bF1\b", "إف وان"),
    (r"\bLOF\b", "إل أو إف"), (r"\bTWF\b", "تي دبليو إف"), (r"\bHDF\b", "إتش دي إف"), (r"\bPWF\b", "بي دبليو إف"),
    (r"\bOSF\b", "أو إس إف"), (r"\bRNF\b", "آر إن إف"), (r"\bSMOTE\b", "Smote"), (r"\bSHAP\b", "Shap"),
    (r"\bDFD\b", "دي إف دي"), (r"\bERD\b", "إي آر دي"), (r"\bCI\b", "سي آي"), (r"\bCSV\b", "سي إس في"), (r"\bPDF\b", "بي دي إف"),
    (r"\bLLM\b", "إل إل إم"), (r"\bSQLite\b", "S Q Lite"), (r"\bSQL\b", "إس كيو إل"), (r"\bHTTP\b", "إتش تي تي بي"), (r"\bSWOT\b", "سوات"), (r"\bMLP\b", "إم إل بي"),
    (r"scikit-learn", "Sykit Learn"), (r"FastAPI", "Fast A P I"), (r"Local Outlier Factor", "Local Outlier Factor"),
    (r"PostgreSQL", "Postgres"), (r"\bL\b", "إل"), (r"\bM\b", "إم"), (r"\bH\b", "إتش"), (r"\bk\b", "كيه"),
]


def spoken(text):
    t = text.replace("\u200f", "").replace("×", " في ").replace("·", "،").replace("“", "").replace("”", "").replace('"', "")
    for a, b in SAY:
        t = re.sub(a, b, t)
    t = re.sub(r"(\d)\s*%", r"\1 بالمئة", t)
    t = re.sub(r"\d[\d,]*(?:\.\d+)?", number, t)
    t = re.sub(r"(مئت|ألف)ين (دقيقة|سجل|نيوتن|شجرة)", r"\1ي \2", t)          # construct state
    t = re.sub(r"\s+([.،؟:])", r"\1", t)
    return re.sub(r"\s+", " ", t).strip()


def key(text):
    return hashlib.sha1(spoken(text).encode()).hexdigest()[:16]


if __name__ == "__main__":
    import numpy as np
    import soundfile as sf
    from supertonic import TTS
    todo, out = json.loads(Path(sys.argv[1]).read_text(encoding="utf-8")), Path(sys.argv[2])
    part, parts = (int(sys.argv[3]), int(sys.argv[4])) if len(sys.argv) > 4 else (0, 1)
    out.mkdir(parents=True, exist_ok=True)
    tts = TTS(model="supertonic-3", auto_download=False, intra_op_num_threads=2)
    voice = tts.get_voice_style(VOICE)
    for i, s in enumerate(todo):
        f = out / f"{key(s)}.wav"
        if i % parts != part or f.exists():
            continue
        w, _ = tts.synthesize(spoken(s), voice_style=voice, lang="ar", total_steps=STEPS, speed=SPEED, silence_duration=0.32)
        w = np.asarray(w).squeeze()
        loud = np.flatnonzero(np.abs(w) > 0.008)
        w = w[max(0, loud[0] - 1500):loud[-1] + 4000]
        sf.write(f, w / max(1e-6, np.abs(w).max()) * 0.85, tts.sample_rate)
        print(i, round(len(w) / tts.sample_rate, 1), flush=True)
