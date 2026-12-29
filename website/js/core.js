/* Helpers, saved state, chart builders. No dependencies. */
const $ = (s, r) => (r || document).querySelector(s), $$ = (s, r) => [...(r || document).querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
/* tiny markdown: `code`, **bold**, blank line = paragraph, "- " = list */
function md(t) {
  const inl = s => esc(s).replace(/`([^`]+)`/g, '<code>$1</code>').replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  return String(t).trim().split(/\n\s*\n/).map(b => {
    const L = b.split('\n').map(x => x.trim());
    if (L.every(x => x.startsWith('- '))) return '<ul>' + L.map(x => `<li>${inl(x.slice(2))}</li>`).join('') + '</ul>';
    return `<p>${inl(L.join(' '))}</p>`;
  }).join('');
}
const mi = t => md(t).replace(/^<p>|<\/p>$/g, '');
const fmt = (v, d = 2) => Number(v).toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });
const pct = (v, d = 1) => fmt(v * 100, d) + '%';
const FEAT_AR = { 'Type': 'نوع المنتج', 'Air temperature [K]': 'حرارة الهواء', 'Process temperature [K]': 'حرارة العملية', 'Rotational speed [rpm]': 'سرعة الدوران', 'Torque [Nm]': 'العزم', 'Tool wear [min]': 'تآكل الأداة', TempDiff: 'فرق الحرارة', Power: 'القدرة الميكانيكية', WearTorque: 'التآكل × العزم' };
const FEATS = ['Type', 'Air temperature [K]', 'Process temperature [K]', 'Rotational speed [rpm]', 'Torque [Nm]', 'Tool wear [min]'];

const Store = {
  k: 'mfp-learn-v1', d: { done: {}, quiz: {}, cards: {}, notes: {}, defense: {} },
  load() { try { Object.assign(this.d, JSON.parse(localStorage.getItem(this.k) || '{}')); } catch (e) { /* private mode: memory only */ } },
  save() { try { localStorage.setItem(this.k, JSON.stringify(this.d)); } catch (e) { /* ignore */ } },
  reset() { this.d = { done: {}, quiz: {}, cards: {}, notes: {}, defense: {}, mode: this.d.mode }; this.save(); }
};
Store.load();

/* ---- tooltip: any element with data-tip ---- */
const Tip = { el: null,
  show(t, x, y) { const e = this.el; e.textContent = t; e.style.opacity = 1; const r = e.getBoundingClientRect(); e.style.left = Math.max(8, Math.min(innerWidth - r.width - 8, x - r.width / 2)) + 'px'; e.style.top = (y - r.height - 14 < 6 ? y + 18 : y - r.height - 14) + 'px'; },
  hide() { this.el.style.opacity = 0; } };
document.addEventListener('DOMContentLoaded', () => {
  Tip.el = document.createElement('div'); Tip.el.id = 'tip'; Tip.el.setAttribute('role', 'tooltip'); document.body.append(Tip.el);
  document.addEventListener('pointermove', e => { const t = e.target.closest && e.target.closest('[data-tip]'); t ? Tip.show(t.dataset.tip, e.clientX, e.clientY) : Tip.live || Tip.hide(); });
  document.addEventListener('pointerleave', () => Tip.hide());
});

const AR = /[\u0600-\u06ff]/, rt = s => AR.test(s) ? 'rtl' : '';
const legend = items => `<div class="legend">${items.map(([c, t]) => `<span><b style="background:${c}"></b>${t}</span>`).join('')}</div>`;
const nice = v => Math.abs(v) >= 1000 ? fmt(v, 0) : Math.abs(v) >= 10 ? fmt(v, 1).replace(/\.0$/, '') : String(+v.toFixed(2));
function ticks(a, b, n = 5) { const s = (b - a) / n, p = 10 ** Math.floor(Math.log10(s)), q = s / p, st = (q < 1.5 ? 1 : q < 3.5 ? 2 : q < 7.5 ? 5 : 10) * p, o = []; for (let v = Math.ceil(a / st) * st; v <= b + 1e-9; v += st) o.push(+v.toFixed(10)); return o; }

/* horizontal bars: rows [{label, value, color, tip, on}] */
function hbars(rows, o = {}) {
  const W = o.w || 640, lh = o.rowH || 30, lab = o.label || 190, max = o.max || Math.max(...rows.map(r => Math.abs(r.value))) || 1, min = o.signed ? -max : 0;
  const X = v => lab + (v - min) / (max - min) * (W - lab - 74);
  return `<div class="chart"><svg viewBox="0 0 ${W} ${rows.length * lh + 6}" role="img" aria-label="${esc(o.aria || 'مخطط أعمدة')}">` +
    (o.signed ? `<line x1="${X(0)}" x2="${X(0)}" y1="0" y2="${rows.length * lh}" stroke="#5b6f75"/>` : '') +
    rows.map((r, i) => {
      const y = i * lh + 5, h = lh - 12, a = X(Math.min(0, r.value)), b = X(Math.max(0, r.value)), t = o.f ? o.f(r.value) : fmt(r.value);
      return `<text x="${lab - 10}" y="${y + h / 2 + 5}" text-anchor="end" direction="${/[\u0600-\u06ff]/.test(r.label) ? 'rtl' : 'ltr'}" ${/[\u0600-\u06ff]/.test(r.label) ? 'style="text-anchor:start"' : ''} class="${r.on ? 'v' : ''}">${esc(r.label)}</text>` +
        `<rect x="${a}" y="${y}" width="${Math.max(1.5, b - a)}" height="${h}" rx="3" fill="${r.color || 'var(--s1)'}" data-tip="${esc(r.tip || r.label + ': ' + t)}" ${r.attr || ''}/>` +
        `<text class="v" x="${r.value < 0 ? a - 6 : b + 7}" y="${y + h / 2 + 5}" text-anchor="${r.value < 0 ? 'end' : 'start'}">${t}</text>`;
    }).join('') + '</svg></div>';
}
/* line chart with crosshair. series [{name,color,pts:[[x,y]]}] */
function lines(host, series, o = {}) {
  const W = 640, H = o.h || 300, L = 46, R = 14, T = 12, B = 40, xs = series.flatMap(s => s.pts.map(p => p[0]));
  const x0 = o.x0 ?? Math.min(...xs), x1 = o.x1 ?? Math.max(...xs), y0 = o.y0 ?? 0, y1 = o.y1 ?? 1;
  const X = v => L + (v - x0) / (x1 - x0) * (W - L - R), Y = v => H - B - (v - y0) / (y1 - y0) * (H - B - T);
  host.innerHTML = `<div class="chart"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(o.aria || '')}">` +
    ticks(y0, y1).map(t => `<line class="gridl" x1="${L}" x2="${W - R}" y1="${Y(t)}" y2="${Y(t)}"/><text x="${L - 8}" y="${Y(t) + 4}" text-anchor="end">${nice(t)}</text>`).join('') +
    ticks(x0, x1, 7).map(t => `<text x="${X(t)}" y="${H - B + 18}" text-anchor="middle">${nice(t)}</text>`).join('') +
    `<text x="${(L + W - R) / 2}" y="${H - 4}" text-anchor="middle" class="${rt(o.xl)}">${esc(o.xl || '')}</text>` + (o.yl ? `<text x="${L}" y="${T - 1}" >${esc(o.yl)}</text>` : '') +
    series.map(s => `<polyline fill="none" stroke="${s.color}" stroke-width="2" ${s.dash ? `stroke-dasharray="${s.dash}"` : ''} points="${s.pts.map(p => X(p[0]).toFixed(1) + ',' + Y(p[1]).toFixed(1)).join(' ')}"/>`).join('') +
    (o.mark != null ? `<line x1="${X(o.mark)}" x2="${X(o.mark)}" y1="${T}" y2="${H - B}" stroke="var(--ink)" stroke-width="1.5"/>` : '') +
    (o.dot ? `<circle cx="${X(o.dot[0])}" cy="${Y(o.dot[1])}" r="6.5" fill="var(--ink)" stroke="var(--panel)" stroke-width="2"/>` : '') +
    `<line class="ch" y1="${T}" y2="${H - B}" stroke="#7b9197" stroke-dasharray="3 3" visibility="hidden"/><rect x="${L}" y="${T}" width="${W - L - R}" height="${H - B - T}" fill="transparent"/></svg></div>`;
  const svg = $('svg', host), ch = $('.ch', host), hit = $$('rect', host).pop();
  hit.addEventListener('pointermove', e => {
    const r = svg.getBoundingClientRect(), v = x0 + ((e.clientX - r.left) / r.width * W - L) / (W - L - R) * (x1 - x0), P = series[0].pts;
    const n = P.reduce((a, p) => Math.abs(p[0] - v) < Math.abs(a[0] - v) ? p : a, P[0]);
    ch.setAttribute('x1', X(n[0])); ch.setAttribute('x2', X(n[0])); ch.setAttribute('visibility', 'visible'); Tip.live = 1;
    Tip.show(`${o.xn || 'x'} = ${nice(n[0])}\n` + series.map(s => { const q = s.pts.reduce((a, p) => Math.abs(p[0] - n[0]) < Math.abs(a[0] - n[0]) ? p : a, s.pts[0]); return `${s.name}: ${o.f ? o.f(q[1]) : fmt(q[1], 3)}`; }).join('\n'), e.clientX, e.clientY); e.stopPropagation();
  });
  hit.addEventListener('pointerleave', () => { ch.setAttribute('visibility', 'hidden'); Tip.live = 0; Tip.hide(); });
  if (o.pick) hit.addEventListener('click', e => { const r = svg.getBoundingClientRect(); o.pick(x0 + ((e.clientX - r.left) / r.width * W - L) / (W - L - R) * (x1 - x0)); });
}
/* two-class histogram (each class normalised to % of itself, since failures are only 3.4%) */
function histo(h, o = {}) {
  const W = 640, H = 240, L = 40, B = 34, T = 8, e = h.edges, n = h.ok.length, so = h.ok.reduce((a, b) => a + b), sf = h.fail.reduce((a, b) => a + b);
  const po = h.ok.map(v => v / so), pf = h.fail.map(v => v / sf), m = Math.max(...po, ...pf), w = (W - L - 8) / n, Y = v => (H - B) - v / m * (H - B - T);
  let s = `<div class="chart"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="توزيع القيم لكل فئة">`;
  ticks(0, m, 4).forEach(t => { s += `<line class="gridl" x1="${L}" x2="${W}" y1="${Y(t)}" y2="${Y(t)}"/><text x="${L - 6}" y="${Y(t) + 4}" text-anchor="end">${Math.round(t * 100)}%</text>`; });
  for (let i = 0; i < n; i++) { const x = L + i * w, tip = `${nice(e[i])} – ${nice(e[i + 1])}\nسليم: ${h.ok[i]} سجل (${pct(po[i])})\nعطل: ${h.fail[i]} سجل (${pct(pf[i])})`;
    s += `<rect x="${x + 1}" y="${Y(po[i])}" width="${w / 2 - 1.5}" height="${H - B - Y(po[i])}" fill="var(--s1)"/><rect x="${x + w / 2 + .5}" y="${Y(pf[i])}" width="${w / 2 - 1.5}" height="${H - B - Y(pf[i])}" fill="var(--s2)"/><rect x="${x}" y="${T}" width="${w}" height="${H - B - T}" fill="transparent" data-tip="${tip}"/>`;
    if (i % 4 === 0) s += `<text x="${x}" y="${H - 14}" text-anchor="middle">${nice(e[i])}</text>`; }
  return s + '</svg></div>' + legend([['var(--s1)', 'سجلات سليمة'], ['var(--s2)', 'سجلات فيها عطل']]);
}
/* scatter. pts [{x,y,c,tip,r}] */
function scatter(pts, o) {
  const W = 640, H = o.h || 360, L = 54, R = 12, T = 12, B = 42, X = v => L + (v - o.x0) / (o.x1 - o.x0) * (W - L - R), Y = v => H - B - (v - o.y0) / (o.y1 - o.y0) * (H - B - T);
  return `<div class="chart"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(o.aria || 'مخطط انتشار')}" data-geom='${JSON.stringify({ L, R, T, B, W, H, x0: o.x0, x1: o.x1, y0: o.y0, y1: o.y1 })}'>` +
    ticks(o.y0, o.y1).map(t => `<line class="gridl" x1="${L}" x2="${W - R}" y1="${Y(t)}" y2="${Y(t)}"/><text x="${L - 8}" y="${Y(t) + 4}" text-anchor="end">${nice(t)}</text>`).join('') +
    ticks(o.x0, o.x1, 7).map(t => `<text x="${X(t)}" y="${H - B + 18}" text-anchor="middle">${nice(t)}</text>`).join('') +
    `<text x="${(L + W) / 2}" y="${H - 5}" text-anchor="middle" class="${rt(o.xl)}">${esc(o.xl)}</text><text transform="translate(12 ${H / 2}) rotate(-90)" text-anchor="middle">${esc(o.yl)}</text>` +
    (o.under ? o.under(X, Y) : '') +
    pts.map(p => `<circle cx="${X(p.x).toFixed(1)}" cy="${Y(p.y).toFixed(1)}" r="${p.r || 3.6}" fill="${p.c}" ${p.o ? `opacity="${p.o}"` : ''} ${p.s ? `stroke="${p.s}" stroke-width="2"` : ''} ${p.tip ? `data-tip="${esc(p.tip)}"` : ''}/>`).join('') + (o.over ? o.over(X, Y) : '') + '</svg></div>';
}
/* data table */
function tbl(cols, rows, o = {}) {
  return `<div class="tw"><table><thead><tr>${cols.map(c => `<th class="${c.n ? 'n' : ''}">${c.t}</th>`).join('')}</tr></thead><tbody>${rows.map((r, i) => `<tr class="${o.hl && o.hl(r, i) ? 'hl' : ''}">${cols.map(c => `<td class="${c.n ? 'n' : ''}">${c.f ? c.f(r[c.k], r) : esc(r[c.k])}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
}
/* slider group for the six readings; returns a reader */
const RANGES = [null, [290, 330, .1], [300, 340, .1], [1100, 2900, 1], [3, 80, .1], [0, 253, 1]];
function readings(host, x, onchange, o = {}) {
  host.innerHTML = `<div class="row" style="margin-top:0"><span class="small">نوع المنتج</span><span class="seg">${['L', 'M', 'H'].map(t => `<button data-t="${t}" aria-pressed="${t === x[0]}">${t}</button>`).join('')}</span></div>` +
    FEATS.slice(1).map((f, i) => `<div class="sl"><label for="${host.id}-${i}">${FEAT_AR[f]} <span class="muted mono">${f.match(/\[.*\]/)[0]}</span></label><output>${x[i + 1]}</output><input type="range" id="${host.id}-${i}" data-i="${i + 1}" min="${RANGES[i + 1][0]}" max="${RANGES[i + 1][1]}" step="${RANGES[i + 1][2]}" value="${x[i + 1]}"></div>`).join('');
  let raf; const fire = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(() => onchange(x)); };
  $$('[data-t]', host).forEach(b => b.onclick = () => { x[0] = b.dataset.t; $$('[data-t]', host).forEach(c => c.setAttribute('aria-pressed', c === b)); fire(); });
  $$('input', host).forEach(s => s.oninput = () => { x[+s.dataset.i] = +s.value; s.previousElementSibling.textContent = s.value; fire(); });
  return { set(v) { v.forEach((q, i) => { x[i] = q; }); $$('[data-t]', host).forEach(c => c.setAttribute('aria-pressed', c.dataset.t === x[0])); $$('input', host).forEach(s => { s.value = x[+s.dataset.i]; s.previousElementSibling.textContent = s.value; }); onchange(x); } };
}
/* quiz block. qs [{q, o:[..], a:index, e}] */
function quiz(host, id, qs, o = {}) {
  const ans = {}; const draw = () => {
    const n = Object.keys(ans).length, ok = qs.filter((q, i) => ans[i] === q.a).length, best = Store.d.quiz[id];
    host.innerHTML = `<div class="panel quiz"><h3>${o.title || 'نقطة تحقق: هل فهمت القسم؟'}</h3>${best != null ? `<p class="small muted">أفضل نتيجة سابقة: <span class="mono">${best}%</span></p>` : ''}` +
      qs.map((q, i) => `<div class="q" data-q="${i}"><p><strong>${i + 1}. ${mi(q.q)}</strong></p>${q.o.map((t, j) => `<button class="opt ${ans[i] != null ? (j === q.a ? 'right' : j === ans[i] ? 'wrong' : '') : ''}" data-j="${j}" ${ans[i] != null ? 'disabled' : ''}>${mi(t)}</button>`).join('')}${ans[i] != null ? `<p class="exp">${ans[i] === q.a ? 'صحيح. ' : 'غير صحيح. '}${mi(q.e)}</p>` : ''}</div>`).join('') +
      `<div class="row" aria-live="polite">${n === qs.length ? `<strong>نتيجتك: <span class="mono">${ok}/${qs.length}</span></strong><button class="btn" data-again>أعد المحاولة</button>` : `<span class="muted small">أجبت عن ${n} من ${qs.length}</span>`}</div></div>`;
    $$('.opt', host).forEach(b => b.onclick = () => { ans[+b.closest('.q').dataset.q] = +b.dataset.j; const all = Object.keys(ans).length === qs.length; if (all) { const s = Math.round(qs.filter((q, i) => ans[i] === q.a).length / qs.length * 100); Store.d.quiz[id] = Math.max(s, Store.d.quiz[id] || 0); if (s >= 60 && !o.nodone) Store.d.done[id] = 1; Store.save(); App.progress(); } draw(); });
    const g = $('[data-again]', host); if (g) g.onclick = () => { for (const k in ans) delete ans[k]; draw(); host.scrollIntoView({ block: 'start' }); };
  }; draw();
}
