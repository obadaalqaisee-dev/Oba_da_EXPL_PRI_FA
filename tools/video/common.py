"""Subtitles (SRT, VTT), chapter metadata and the website's video index entry."""
import json
import re
from pathlib import Path

from narrate import key  # noqa: F401  (re-exported)


def stamp(t, sep=","):
    ms = round(t * 1000)
    return f"{ms // 3600000:02d}:{ms // 60000 % 60:02d}:{ms // 1000 % 60:02d}{sep}{ms % 1000:03d}"


def write_subtitles(out, cues, total, strip=False):
    """cues: (start, end, text, chapter title). Returns the ffmetadata file with chapters."""
    out = Path(out)
    cues = [(a, b, re.sub(r"[\u064b-\u0652]", "", re.sub(r"\s+([.،])", r"\1", x)) if strip else re.sub(r"\s+([.،])", r"\1", x), c) for a, b, x, c in cues]
    base = out.parent / "subtitles" / out.stem
    base.parent.mkdir(exist_ok=True)
    Path(f"{base}.ar.srt").write_text("\n".join(f"{i}\n{stamp(a)} --> {stamp(b)}\n{x}\n" for i, (a, b, x, _) in enumerate(cues, 1)), encoding="utf-8")
    Path(f"{base}.ar.vtt").write_text("WEBVTT\n\n" + "\n".join(f"{stamp(a, '.')} --> {stamp(b, '.')}\n{x}\n" for a, b, x, _ in cues), encoding="utf-8")
    chapters = []
    for a, _, _, c in cues:
        if not chapters or chapters[-1][1] != c:
            chapters.append((0.0 if not chapters else max(0, a - 0.35), c))
    meta = [";FFMETADATA1"]
    for i, (a, c) in enumerate(chapters):
        end = chapters[i + 1][0] if i + 1 < len(chapters) else total
        meta += ["[CHAPTER]", "TIMEBASE=1/1000", f"START={round(a * 1000)}", f"END={round(end * 1000)}", f"title={c}"]
    m = out.with_suffix(".ffmeta")
    m.write_text("\n".join(meta), encoding="utf-8")
    clock = lambda t: f"{int(t) // 60}:{int(t) % 60:02d}"  # noqa: E731
    Path(f"{base}.json").write_text(json.dumps({"length": clock(total), "chapters": [[round(a, 1), clock(a), c] for a, c in chapters],
                                                "cues": [[round(a, 2), round(b, 2), x] for a, b, x, _ in cues]}, ensure_ascii=False), encoding="utf-8")
    return str(m)
