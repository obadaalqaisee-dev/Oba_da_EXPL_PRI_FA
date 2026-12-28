/* The project's REAL models, executed in the browser.
   Forest  : models/final_model.joblib (400 trees)       -> ML.score
   SHAP    : exact Shapley values, 2^6 coalitions x 100 background rows -> ML.shap
   Detector: models/anomaly_detector.joblib (LOF, k=35)  -> ML.lof
   Parity with Python is checked by tests/parity.test.js. */
(function (root) {
  const M = root.D_MODELS;
  function dec(b64, T) {
    const s = typeof atob === 'function' ? atob(b64) : Buffer.from(b64, 'base64').toString('binary');
    const u = new Uint8Array(s.length);
    for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i);
    return new T(u.buffer);
  }
  const F = M.forest, L = M.lof;
  const feat = dec(F.feature, Int8Array), thr = dec(F.threshold, Float64Array),
    lef = dec(F.left, Int32Array), rig = dec(F.right, Int32Array), val = dec(F.value, Float32Array);
  const LX = dec(L.X, Float32Array), LK = dec(L.kdist, Float64Array), LR = dec(L.lrd, Float64Array);

  const engineer = x => ({
    TempDiff: x[2] - x[1], Power: x[4] * x[3] * 2 * Math.PI / 60, WearTorque: x[5] * x[4]
  });
  /* x = [Type, air, process, rpm, torque, wear] */
  function transform(x) {
    const e = engineer(x), raw = [x[1], x[2], x[3], x[4], x[5], e.TempDiff, e.Power, e.WearTorque];
    const out = new Float32Array(raw.length + F.cats.length);
    for (let i = 0; i < raw.length; i++) out[i] = (raw[i] - F.mean[i]) / F.scale[i];
    F.cats.forEach((c, i) => { out[raw.length + i] = x[0] === c ? 1 : 0; });
    return out;
  }
  function leaf(z, r) { let n = r; while (lef[n] !== -1) n = z[feat[n]] <= thr[n] ? lef[n] : rig[n]; return n; }
  function treeValues(x) { const z = transform(x); return F.roots.map(r => val[leaf(z, r)]); }
  function score(x) {
    const z = transform(x); let s = 0;
    for (const r of F.roots) s += val[leaf(z, r)];
    return s / F.roots.length;
  }
  /* Decision path of one tree, thresholds converted back to real units. */
  function path(x, t) {
    const z = transform(x), e = engineer(x), out = [];
    const raw = [x[1], x[2], x[3], x[4], x[5], e.TempDiff, e.Power, e.WearTorque];
    let n = F.roots[t];
    while (lef[n] !== -1) {
      const f = feat[n], yes = z[f] <= thr[n], cat = f >= F.mean.length;
      out.push({ feature: F.columns[f], threshold: cat ? 0.5 : thr[n] * F.scale[f] + F.mean[f],
        value: cat ? z[f] : raw[f], yes });
      n = yes ? lef[n] : rig[n];
    }
    return { steps: out, value: val[n] };
  }
  const FACT = [1, 1, 2, 6, 24, 120, 720];
  /* v(S): mean score when features in S keep their value and the rest come from the background. */
  function coalition(x, mask, n) {
    const B = n ? M.background.slice(0, n) : M.background; let s = 0;
    for (const b of B) { const r = b.slice(); for (let j = 0; j < 6; j++) if (mask >> j & 1) r[j] = x[j]; s += score(r); }
    return s / B.length;
  }
  function shap(x) {
    const v = new Float64Array(64);
    for (let m = 0; m < 64; m++) v[m] = m === 63 ? score(x) : coalition(x, m);
    const phi = [0, 0, 0, 0, 0, 0];
    for (let j = 0; j < 6; j++) for (let m = 0; m < 64; m++) if (!(m >> j & 1)) {
      let k = 0; for (let q = m; q; q >>= 1) k += q & 1;
      phi[j] += FACT[k] * FACT[5 - k] / FACT[6] * (v[m | 1 << j] - v[m]);
    }
    return { base: v[0], values: phi, score: v[63], v };
  }
  function lof(x) {
    const e = engineer(x), raw = [x[1], x[2], x[3], x[4], x[5], e.TempDiff, e.Power];
    const z = raw.map((r, i) => (r - L.mean[i]) / L.scale[i]), d = new Float64Array(L.n);
    for (let i = 0; i < L.n; i++) { let s = 0; for (let j = 0; j < L.d; j++) { const q = LX[i * L.d + j] - z[j]; s += q * q; } d[i] = Math.sqrt(s); }
    const idx = Array.from(d.keys()).sort((a, b) => d[a] - d[b]).slice(0, L.k);
    let reach = 0, sum = 0;
    for (const i of idx) { reach += Math.max(d[i], LK[i]); sum += LR[i]; }
    const lrd = 1 / (reach / L.k + 1e-10);
    return sum / L.k / lrd;
  }
  /* src/risk_assessment.py: assess_risk */
  function risk(s, t, wear) {
    const low = Math.min(0.10, t);
    let level = s < low ? 'LOW' : s < t ? 'MEDIUM' : 'HIGH';
    const tool = wear != null && wear >= 200, raised = tool && level === 'LOW';
    if (raised) level = 'MEDIUM';
    return { level, tool, raised };
  }
  /* src/detection_policy.py: decide (+ MonitoringStore.severity_for) */
  function decide(anom, s, t) {
    const unusual = anom != null && anom >= L.threshold, failure = s != null && s >= t;
    if (!unusual && !failure) return { record: false, reason: null, severity: null };
    return { record: true, reason: unusual && failure ? 'both' : unusual ? 'unusual_pattern' : 'predicted_failure',
      severity: failure || anom >= L.threshold + 0.16 ? 'critical' : 'warning' };
  }
  function metrics(scores, y, t, beta) {
    let tp = 0, fp = 0, tn = 0, fn = 0;
    for (let i = 0; i < y.length; i++) { const p = scores[i] >= t; if (p) y[i] ? tp++ : fp++; else y[i] ? fn++ : tn++; }
    const P = tp + fp ? tp / (tp + fp) : 0, R = tp + fn ? tp / (tp + fn) : 0;
    const f = b => { const d = b * b * P + R; return d ? (1 + b * b) * P * R / d : 0; };
    return { tp, fp, tn, fn, precision: P, recall: R, f1: f(1), f2: f(2), fb: f(beta || 2), accuracy: (tp + tn) / y.length };
  }
  root.ML = { engineer, transform, score, treeValues, path, shap, coalition, lof, risk, decide, metrics, F, L };
})(typeof window !== 'undefined' ? window : globalThis);
