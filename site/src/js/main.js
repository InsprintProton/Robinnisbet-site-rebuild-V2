(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // mobile nav
  const toggle = document.querySelector('.nav-toggle'), nav = document.getElementById('nav');
  toggle?.addEventListener('click', () => { const o = nav.classList.toggle('open'); toggle.setAttribute('aria-expanded', o); });

  // homepage sliders
  document.querySelectorAll('[data-slider]').forEach((s) => {
    const slides = [...s.querySelectorAll('.slide')], dots = [...s.querySelectorAll('.dots button')];
    let i = 0, timer, x0 = null, swiped = false;
    const go = (n) => {
      i = (n + slides.length) % slides.length;
      slides.forEach((el, k) => { const on = k === i; el.classList.toggle('is-active', on); on ? el.removeAttribute('aria-hidden') : el.setAttribute('aria-hidden', 'true'); el.tabIndex = on ? 0 : -1; });
      dots.forEach((d, k) => (k === i ? d.setAttribute('aria-current', 'true') : d.removeAttribute('aria-current')));
    };
    const stop = () => clearInterval(timer);
    const play = () => { stop(); if (!reduce && slides.length > 1) timer = setInterval(() => go(i + 1), 5000); };
    dots.forEach((d, k) => d.addEventListener('click', () => { go(k); play(); }));
    s.addEventListener('mouseenter', stop); s.addEventListener('mouseleave', play);
    s.addEventListener('focusin', stop); s.addEventListener('focusout', play);
    s.addEventListener('pointerdown', (e) => { x0 = e.clientX; swiped = false; });
    s.addEventListener('pointerup', (e) => { if (x0 === null) return; const d = e.clientX - x0; x0 = null; if (Math.abs(d) > 40) { swiped = true; go(i + (d < 0 ? 1 : -1)); play(); } });
    s.addEventListener('click', (e) => { if (swiped) { e.preventDefault(); swiped = false; } }, true);
    play();
  });

  // gallery: filters + masonry
  const grid = document.querySelector('[data-masonry]');
  if (grid) {
    const tiles = [...grid.children], filters = document.querySelector('.filters');
    const count = document.querySelector('[data-count]'), empty = document.querySelector('[data-empty]');
    const state = { ratio: '', place: '', style: '' };
    const params = new URLSearchParams(location.search);
    Object.keys(state).forEach((k) => { state[k] = params.get(k) || ''; });

    const colCount = () => { const w = grid.clientWidth; return w < 560 ? 1 : w < 900 ? 2 : w < 1400 ? 3 : 4; };
    const matches = (t) => (!state.ratio || t.dataset.ratio === state.ratio) && (!state.place || t.dataset.place.split(' ').includes(state.place)) && (!state.style || t.dataset.style.split(' ').includes(state.style));
    let lastCols = 0, shown = [];

    const layout = () => {
      const n = colCount(); lastCols = n;
      const cols = Array.from({ length: n }, () => Object.assign(document.createElement('div'), { className: 'col' }));
      const heights = Array(n).fill(0);
      shown.forEach((t) => { const k = heights.indexOf(Math.min(...heights)); cols[k].append(t); heights[k] += parseFloat(t.dataset.ar) + 0.03; });
      grid.replaceChildren(...cols); grid.classList.add('is-laid-out');
    };
    const apply = () => {
      shown = tiles.filter(matches);
      count.textContent = `Showing ${shown.length} of ${tiles.length} images`;
      empty.hidden = shown.length > 0;
      filters.querySelectorAll('[data-value]').forEach((b) => b.setAttribute('aria-pressed', state[b.closest('[data-group]').dataset.group] === b.dataset.value));
      filters.querySelector('[data-reset]').setAttribute('aria-pressed', !state.ratio && !state.place && !state.style);
      const q = new URLSearchParams(Object.entries(state).filter(([, v]) => v)).toString();
      history.replaceState(null, '', location.pathname + (q ? `?${q}` : ''));
      layout();
    };
    filters.addEventListener('click', (e) => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.hasAttribute('data-reset')) Object.keys(state).forEach((k) => { state[k] = ''; });
      else { const g = b.closest('[data-group]').dataset.group; state[g] = state[g] === b.dataset.value ? '' : b.dataset.value; }
      apply();
    });
    let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => colCount() !== lastCols && layout(), 120); });
    apply();
  }

  // contact form: prefill subject from ?subject=
  const subj = document.querySelector('[data-subject]');
  if (subj) subj.value = new URLSearchParams(location.search).get('subject') || '';
})();
