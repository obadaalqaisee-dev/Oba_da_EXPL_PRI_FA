/* Arrow keys / click move one step. deckShow(slide, step) is also used by the video renderer. */
let I = 0, K = 0;
/* English edition: swap every Arabic text node for its translation, keeping the spaces around it */
const swap = root => { const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT); while (w.nextNode()) { const n = w.currentNode, t = n.nodeValue.trim(); if (SLIDE_EN[t]) n.nodeValue = n.nodeValue.replace(t, () => SLIDE_EN[t]); else if (t === '←') n.nodeValue = '→'; } };
if (EN) document.documentElement.classList.add('ltr');
function deckShow(i, k, all) {
  const s = SLIDES[i], fresh = $('#slide').dataset.i !== String(i);
  if (fresh) { $('#slide').dataset.i = i; $('#slide').innerHTML = `<section class="${s.t ? '' : 'cover'}">${s.t ? `<h2>${mi(s.t)}</h2>` : ''}<div class="body">${s.h}</div></section>`; $('#ch').textContent = `${s.c + 1}. ${CH[s.c]}`; $('#no').textContent = `${i + 1} / ${SLIDES.length}`; $('#bar').style.width = (i + 1) / SLIDES.length * 100 + '%'; if (EN && !s.q) swap($('#slide')); if (EN) swap($('#ch')); }
  $$('[data-s]', $('#slide')).forEach(e => { const n = +e.dataset.s, on = (all || n <= k) && !(e.dataset.e && (all || +e.dataset.e < k)); if (!on) { e.classList.add('off'); e.classList.remove('in'); } else if (e.classList.contains('off') || fresh) { e.classList.remove('off'); if (n === k || fresh) { e.classList.remove('in'); void e.offsetWidth; e.classList.add('in'); } } });
  $('#slide').classList.toggle('shown', !!all || k > 0);
  const ca = esc(s.n[k].replace(/\s+([.،])/g, '$1')), ce = esc(s.en ? s.en[k] : CAP_EN[s.n[k]] || '');
  $('#cap').innerHTML = all ? '' : EN ? `<p dir="ltr" lang="en">${ce}</p><p class="e" dir="rtl" lang="ar">${ca}</p>` : `<p>${ca}</p><p class="e" dir="ltr" lang="en">${ce}</p>`; I = i; K = k;
}
const deckMove = d => { let k = K + d, i = I; if (k >= SLIDES[i].n.length) { i++; k = 0; } if (k < 0) { i--; k = i >= 0 ? SLIDES[i].n.length - 1 : 0; } if (SLIDES[i]) deckShow(i, k); };
const fit = () => { const z = Math.min(innerWidth / 1920, innerHeight / 1080); $('#stage').style.transform = `scale(${z})`; };
addEventListener('resize', fit); addEventListener('keydown', e => { if (['ArrowLeft', ' ', 'PageDown'].includes(e.key)) deckMove(1); if (['ArrowRight', 'PageUp'].includes(e.key)) deckMove(-1); });
addEventListener('click', () => deckMove(1)); fit(); { const h = +location.hash.slice(1); deckShow(h ? h - 1 : 0, 0); }
