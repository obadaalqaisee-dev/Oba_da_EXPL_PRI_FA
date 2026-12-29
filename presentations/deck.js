/* Arrow keys / click move one step. deckShow(slide, step) is also used by the video renderer. */
let I = 0, K = 0;
function deckShow(i, k, all) {
  const s = SLIDES[i], fresh = $('#slide').dataset.i !== String(i);
  if (fresh) { $('#slide').dataset.i = i; $('#slide').innerHTML = `<section class="${s.t ? '' : 'cover'}">${s.t ? `<h2>${mi(s.t)}</h2>` : ''}<div class="body">${s.h}</div></section>`; $('#ch').textContent = `${s.c + 1}. ${CH[s.c]}`; $('#no').textContent = `${i + 1} / ${SLIDES.length}`; $('#bar').style.width = (i + 1) / SLIDES.length * 100 + '%'; }
  $$('[data-s]', $('#slide')).forEach(e => { const n = +e.dataset.s, on = all || n <= k; if (!on) { e.classList.add('off'); e.classList.remove('in'); } else if (e.classList.contains('off') || fresh) { e.classList.remove('off'); if (n === k || fresh) { e.classList.remove('in'); void e.offsetWidth; e.classList.add('in'); } } });
  $('#slide').classList.toggle('shown', !!all || k > 0);
  $('#cap').innerHTML = all ? '' : `<p>${esc(s.n[k].replace(/\s+([.،])/g, '$1'))}</p><p class="e" dir="ltr" lang="en">${esc(s.en ? s.en[k] : CAP_EN[s.n[k]] || '')}</p>`; I = i; K = k;
}
const deckMove = d => { let k = K + d, i = I; if (k >= SLIDES[i].n.length) { i++; k = 0; } if (k < 0) { i--; k = i >= 0 ? SLIDES[i].n.length - 1 : 0; } if (SLIDES[i]) deckShow(i, k); };
const fit = () => { const z = Math.min(innerWidth / 1920, innerHeight / 1080); $('#stage').style.transform = `scale(${z})`; };
addEventListener('resize', fit); addEventListener('keydown', e => { if (['ArrowLeft', ' ', 'PageDown'].includes(e.key)) deckMove(1); if (['ArrowRight', 'PageUp'].includes(e.key)) deckMove(-1); });
addEventListener('click', () => deckMove(1)); fit(); { const h = +location.hash.slice(1); deckShow(h ? h - 1 : 0, 0); }
