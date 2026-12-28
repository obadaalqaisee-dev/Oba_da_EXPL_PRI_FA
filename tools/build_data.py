"""Export REAL project facts into website/data/*.js (no number is typed by hand here).

Needs a checkout of machine-failure-prediction-system and its requirements-runtime.txt:
    python tools/build_data.py --project ../machine-failure-prediction-system

It only READS the project. Outputs are plain scripts (window.X = ...), so the
website also works when index.html is opened directly from disk.
"""
import ast
import base64
import csv
import json
import math
import shutil
import subprocess
import sys
from pathlib import Path

import joblib
import numpy as np
import pandas as pd

PLATFORM = Path(__file__).resolve().parents[1]
if "--project" not in sys.argv:
    sys.exit("Usage: python tools/build_data.py --project <path to machine-failure-prediction-system>")
ROOT = REPO = Path(sys.argv[sys.argv.index("--project") + 1]).resolve()
sys.path.insert(0, str(ROOT))
SITE = PLATFORM / "website"
OUT = SITE / "data"

from src import anomaly_detection as ad                       # noqa: E402
from src.data_preprocessing import load_dataset, load_failure_mode_flags  # noqa: E402
from src.feature_engineering import compute_engineered_features  # noqa: E402
from src.predict_machine import (FEATURE_COLUMNS, compute_exact_shap_values,  # noqa: E402
                                 load_decision_threshold, load_model,
                                 load_shap_background_data)


def rnd(v, n=6):
    if isinstance(v, (np.floating, float)):
        return None if not math.isfinite(v) else round(float(v), n)
    if isinstance(v, np.integer):
        return int(v)
    return v


def write(name, obj):
    text = json.dumps(obj, ensure_ascii=False, separators=(",", ":"),
                      default=lambda o: rnd(o))
    path = OUT / f"{name}.js"
    path.write_text(f"window.D_{name.upper()}={text};\n", encoding="utf-8")
    print(f"{path.name:16s} {path.stat().st_size / 1024:8.0f} KB")


def b64(array, dtype):
    return base64.b64encode(np.asarray(array).astype(dtype).tobytes()).decode()


def table(path, digits=6):
    rows = []
    with open(ROOT / path, encoding="utf-8") as f:
        for row in csv.DictReader(f):
            out = {}
            for k, v in row.items():
                try:
                    out[k] = round(float(v), digits)
                except (TypeError, ValueError):
                    out[k] = v
            rows.append(out)
    return rows


model = load_model()
threshold = load_decision_threshold()
splits = joblib.load(ROOT / "models/data_splits.joblib")
df = load_dataset(ROOT / "data/ai4i2020.csv")
NUM = [c for c in FEATURE_COLUMNS if c != "Type"]

# ---------------------------------------------------------------- dataset
eng_all = compute_engineered_features(df[FEATURE_COLUMNS])
full = pd.concat([df[NUM], eng_all], axis=1)
hist = {}
for col in full.columns:
    edges = np.linspace(full[col].min(), full[col].max(), 25)
    hist[col] = {"edges": [rnd(e, 4) for e in edges],
                 "ok": np.histogram(full[col][df["Machine failure"] == 0], edges)[0].tolist(),
                 "fail": np.histogram(full[col][df["Machine failure"] == 1], edges)[0].tolist()}
stats = {c: {k: rnd(v, 3) for k, v in full[c].describe().items()} for c in full.columns}
modes = ["TWF", "HDF", "PWF", "OSF", "RNF"]
rng = np.random.default_rng(42)
tr = splits["X_train"].copy()
keep = tr.index[(splits["y_train"] == 1)].tolist() + rng.choice(
    tr.index[splits["y_train"] == 0], 900, replace=False).tolist()
points = []
for i in keep:                                # training split only
    r = df.loc[i]
    points.append([r["Type"]] + [rnd(float(r[c]), 1) for c in NUM]
                  + [int(r["Machine failure"])] + [int(r[m]) for m in modes])
split_info = {n: {"records": len(splits[f"X_{k}"]), "failures": int(splits[f"y_{k}"].sum())}
              for n, k in (("train", "train"), ("validation", "val"), ("test", "test"))}
write("dataset", {
    "rows": len(df), "cols": len(df.columns), "columns": list(df.columns),
    "failures": int(df["Machine failure"].sum()),
    "missing": int(df.isnull().sum().sum()), "duplicates": int(df.duplicated().sum()),
    "nunique": {c: int(df[c].nunique()) for c in df.columns},
    "types": df["Type"].value_counts().to_dict(),
    "failByType": df.groupby("Type")["Machine failure"].sum().to_dict(),
    "modes": {m: int(df[m].sum()) for m in modes},
    "modeNoLabel": int(((df[modes].sum(axis=1) > 0) & (df["Machine failure"] == 0)).sum()),
    "labelNoMode": int(((df[modes].sum(axis=1) == 0) & (df["Machine failure"] == 1)).sum()),
    "head": [[str(v) for v in row] for row in df.head(6).to_numpy()],
    "hist": hist, "stats": stats, "splits": split_info, "points": points,
    "corr": {"cols": list(full.columns),
             "m": [[rnd(v, 3) for v in row] for row in full.corr().to_numpy()]},
})

# ---------------------------------------------------------------- model scores
samples = {}
for name, k in (("validation", "val"), ("test", "test")):
    X, y = splits[f"X_{k}"], splits[f"y_{k}"]
    s = model.predict_proba(X)[:, 1]
    flags = load_failure_mode_flags(X, y, data_path=ROOT / "data/ai4i2020.csv")
    samples[name] = {
        "score": [rnd(v, 6) for v in s], "y": y.astype(int).tolist(),
        "udi": flags["UDI"].astype(int).tolist(),
        "mode": ["+".join(m for m in modes if f[m]) for _, f in flags.iterrows()],
        "x": [[r["Type"]] + [rnd(float(r[c]), 1) for c in NUM] for _, r in X.iterrows()],
        "anom": [rnd(v, 4) for v in ad.anomaly_scores(ad.load_detector()[0], ad.build_features(X))],
    }
write("scores", {"threshold": threshold, **samples})

v2 = [r for r in table("experiments/results/model_selection_v2/validation/main_comparison_table.csv")
      if r["Rule"] == "max_F2"]
write("results", {
    "baseline": table("reports/model_comparison.csv"), "v2": v2,
    "finalTest": table("results/final_test_evaluation.csv")[0],
    "modesTest": table("results/final_test_failure_modes.csv"),
    "modesVal": table("results/failure_mode_validation.csv"),
    "twfBand": table("results/twf_tool_wear_base_rate_training.csv"),
    "twfTrade": table("results/twf_training_cv_tradeoff.csv"),
    "shapGlobal": table("results/shap_feature_importance.csv"),
    "calibration": table("results/calibration_study/calibration_summary.csv"),
    "toolLife": table("results/review_evidence/tool_life_check.csv"),
    "ablation": json.loads((ROOT / "experiments/results/feature_engineering_ablation/ablation_report.json").read_text()),
    "anomCompare": table("experiments/anomaly_detector_comparison/results/primary_comparison.csv"),
    "learned": json.loads((ROOT / "experiments/results/learning_evidence/summary.json").read_text()),
    "thresholdMeta": json.loads((ROOT / "models/final_model_threshold.json").read_text()),
    "ranges": json.loads((ROOT / "models/training_feature_ranges.json").read_text()),
    "coverage": json.loads((ROOT / "models/model_coverage.json").read_text()),
})

# ---------------------------------------------------------------- real models for the browser
prep = model.named_steps["preprocessor"]
scaler = prep.transformers_[0][1]
num_cols = list(prep.transformers_[0][2])
cats = [str(c) for c in prep.transformers_[1][1].categories_[0]]
clf = model.named_steps["classifier"]
one = list(clf.classes_).index(1)
feat, thr, left, right, val, roots = [], [], [], [], [], []
for est in clf.estimators_:
    t = est.tree_
    base = len(feat)
    roots.append(base)
    p = t.value[:, 0, :]
    p = p[:, one] / p.sum(axis=1)
    feat += t.feature.tolist()
    thr += t.threshold.tolist()
    left += [c + base if c >= 0 else -1 for c in t.children_left]
    right += [c + base if c >= 0 else -1 for c in t.children_right]
    val += p.tolist()
background = load_shap_background_data()
det, meta = ad.load_detector()
lof = det.named_steps["lof"]
lsc = det.named_steps["scaler"]
write("models", {
    "forest": {"nTrees": len(roots), "nNodes": len(feat), "columns": num_cols + [f"Type_{c}" for c in cats],
               "mean": scaler.mean_.tolist(), "scale": scaler.scale_.tolist(), "cats": cats,
               "roots": roots, "feature": b64(feat, "<i1"), "threshold": b64(thr, "<f8"),
               "left": b64(left, "<i4"), "right": b64(right, "<i4"), "value": b64(val, "<f4"),
               "importances": [rnd(v, 5) for v in clf.feature_importances_],
               "decisionThreshold": threshold},
    "background": [[r["Type"]] + [float(r[c]) for c in NUM] for _, r in background.iterrows()],
    "lof": {"k": lof.n_neighbors_, "n": int(lof._fit_X.shape[0]), "d": int(lof._fit_X.shape[1]),
            "mean": lsc.mean_.tolist(), "scale": lsc.scale_.tolist(),
            "X": b64(lof._fit_X, "<f4"),
            "kdist": b64(lof._distances_fit_X_[:, lof.n_neighbors_ - 1], "<f8"),
            "lrd": b64(lof._lrd, "<f8"), "threshold": float(meta["threshold"])},
})

# ---------------------------------------------------------------- SHAP
Xv = splits["X_val"].sample(n=300, random_state=42)
yv = splits["y_val"].loc[Xv.index]
fails = splits["y_val"].index[splits["y_val"] == 1]
extra = splits["X_val"].loc[[i for i in fails if i not in Xv.index]]
Xs = pd.concat([Xv, extra])
sv = compute_exact_shap_values(model, Xs)
write("shap", {
    "features": FEATURE_COLUMNS,
    "base": float(model.predict_proba(background)[:, 1].mean()),
    "n300": len(Xv),
    "values": [[rnd(v, 5) for v in row] for row in sv],
    "x": [[r["Type"]] + [float(r[c]) for c in NUM] for _, r in Xs.iterrows()],
    "y": splits["y_val"].loc[Xs.index].astype(int).tolist(),
    "udi": [int(i) + 1 for i in Xs.index],
})

# ---------------------------------------------------------------- parity cases for the browser models
cases = []
rows = [["M", 298.1, 308.6, 1551, 42.8, 0], ["L", 298.4, 308.2, 1282, 60.7, 216],
        ["H", 300.0, 310.0, 1400, 60.0, 200], ["L", 302.5, 310.9, 1330, 50.0, 100],
        ["M", 300, 310, 2700, 10.0, 50], ["L", 300, 330, 1500, 200, 0]]
rows += [[r["Type"]] + [float(r[c]) for c in NUM]
         for _, r in splits["X_val"].sample(60, random_state=1).iterrows()]
for r in rows:
    f = pd.DataFrame([r], columns=FEATURE_COLUMNS)
    cases.append({"x": r, "score": float(model.predict_proba(f)[0, 1]),
                  "lof": float(ad.anomaly_scores(det, ad.build_features(f))[0]),
                  "shap": compute_exact_shap_values(model, f)[0].tolist() if len(cases) < 8 else None})
(Path(__file__).resolve().parents[1] / "tests" / "parity_cases.json").write_text(json.dumps(cases))

# ---------------------------------------------------------------- repository files
tracked = [f for f in subprocess.run(["git", "ls-files"], cwd=REPO, capture_output=True, text=True,
                                     check=True).stdout.split("\n")
           if f and not f.startswith("project-learning-platform/")]
files, edges = {}, []
known = set(tracked)


def resolve(module, name, here):
    options = [f"{module.replace('.', '/')}/{name}.py", f"{module.replace('.', '/')}.py"]
    if here.startswith("src/"):
        options.append(f"src/{module}.py")
    return next((o for o in options if o in known), None)


for f in tracked:
    info = {"size": (REPO / f).stat().st_size}
    if f.endswith(".py"):
        src = (REPO / f).read_text(encoding="utf-8")
        tree = ast.parse(src)
        info["lines"] = src.count("\n")
        doc = (ast.get_docstring(tree) or "").strip()
        if doc:
            info["doc"] = doc[:420]
        defs = []
        for n in tree.body:
            if isinstance(n, (ast.FunctionDef, ast.AsyncFunctionDef, ast.ClassDef)) and not n.name.startswith("_"):
                d = (ast.get_docstring(n) or "").strip().split("\n\n")[0].replace("\n", " ")
                defs.append([("class " if isinstance(n, ast.ClassDef) else "") + n.name, d[:150]])
        if f.startswith("tests/"):
            info["tests"] = sum(isinstance(n, (ast.FunctionDef, ast.AsyncFunctionDef))
                                and n.name.startswith("test_") for n in ast.walk(tree))
            defs = [d for d in defs if d[0].startswith("test_")][:12]
        info["defs"] = defs[:26]
        if not f.startswith("experiments/"):
            targets = set()
            for n in ast.walk(tree):
                if isinstance(n, ast.ImportFrom) and n.module:
                    for a in n.names:
                        t = resolve(n.module, a.name, f)
                        if t and t != f:
                            targets.add(t)
                elif isinstance(n, ast.Import):
                    for a in n.names:
                        t = resolve(a.name.rpartition(".")[0] or a.name, a.name.rpartition(".")[2], f)
                        if t and t != f:
                            targets.add(t)
            edges += [[f, t] for t in sorted(targets) if not t.endswith("__init__.py")]
    files[f] = info
write("files", {"files": files, "edges": edges})

# ---------------------------------------------------------------- real plots
PLOTS = SITE / "assets/plots"
for src_dir in ("results/shap_summary_plot.png", "results/shap_feature_importance.png",
                "results/final_test_confusion_matrix.png", "results/f1_score_comparison.png",
                "results/precision_recall_comparison.png", "results/model_performance_comparison.png",
                "reports/figures", "experiments/results/learning_evidence",
                "experiments/quantile_risk_classification/results/figures/failure_rate_by_category.png"):
    p = REPO / src_dir
    for q in ([p] if p.is_file() else sorted(p.glob("*.png"))):
        shutil.copy(q, PLOTS / q.name)
print("plots:", len(list(PLOTS.glob("*.png"))))
