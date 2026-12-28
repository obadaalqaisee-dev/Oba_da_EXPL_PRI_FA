/* node tests/parity.test.js : browser models vs the Python project models. */
const fs = require('fs'), path = require('path');
global.window = globalThis;
const site = path.join(__dirname, '../website');
for (const f of ['data/models.js', 'data/scores.js', 'data/results.js', 'data/shap.js', 'js/ml.js'])
  (0, eval)(fs.readFileSync(path.join(site, f), 'utf8'));
const cases = JSON.parse(fs.readFileSync(path.join(__dirname, 'parity_cases.json')));
let ms = 0, ml = 0, mh = 0, t0 = Date.now();
for (const c of cases) {
  ms = Math.max(ms, Math.abs(ML.score(c.x) - c.score));
  ml = Math.max(ml, Math.abs(ML.lof(c.x) - c.lof) / c.lof);
  if (c.shap) ML.shap(c.x).values.forEach((v, i) => { mh = Math.max(mh, Math.abs(v - c.shap[i])); });
}
const checks = [['forest score, max |diff|', ms, 1e-6], ['LOF score, max relative diff', ml, 1e-4], ['exact SHAP, max |diff|', mh, 1e-6]];
for (const s of ['validation', 'test']) {
  const D = D_SCORES[s];
  let d = 0; D.x.forEach((x, i) => { d = Math.max(d, Math.abs(ML.score(x) - D.score[i])); });
  checks.push([`${s}: all ${D.y.length} scores, max |diff|`, d, 2e-6]);
}
const v = ML.metrics(D_SCORES.validation.score, D_SCORES.validation.y, .45), t = ML.metrics(D_SCORES.test.score, D_SCORES.test.y, .45);
const F = D_RESULTS.finalTest;
checks.push(['validation TP/FN/FP/TN = 41/10/0/1449', +(`${v.tp}/${v.fn}/${v.fp}/${v.tn}` !== '41/10/0/1449'), 0.5]);
checks.push(['test confusion = results/final_test_evaluation.csv', Math.abs(t.tp - F.TP) + Math.abs(t.fn - F.FN) + Math.abs(t.fp - F.FP) + Math.abs(t.tn - F.TN), 0.5]);
checks.push(['test F2', Math.abs(t.f2 - F['F2-score']), 1e-6]);
let best = [0, 0]; for (let i = 1; i < 100; i++) { const m = ML.metrics(D_SCORES.validation.score, D_SCORES.validation.y, i / 100); if (m.f2 > best[1] + 1e-12) best = [i / 100, m.f2]; }
checks.push([`max-F2 validation threshold recomputed (${best[0]})`, Math.abs(best[0] - .45), 1e-9]);
let bad = 0;
for (const [n, d, tol] of checks) { const ok = d < tol; bad += !ok; console.log(ok ? 'PASS' : 'FAIL', n, d.toExponential(2)); }
console.log(`${checks.length - bad}/${checks.length} passed in ${Date.now() - t0} ms (${cases.length} cases)`);
process.exit(bad ? 1 : 0);
