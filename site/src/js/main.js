(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const norm = (s) => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const words = (s) => norm(s).split(/\s+/).filter(Boolean);

  // mobile nav
  const toggle = document.querySelector('.nav-toggle'), nav = document.getElementById('nav');
  toggle?.addEventListener('click', () => { const o = nav.classList.toggle('open'); toggle.setAttribute('aria-expanded', o); });
  document.querySelectorAll('.sub-toggle').forEach((b) => b.addEventListener('click', () => { const sub = b.closest('.has-sub'); const o = sub.classList.toggle('open'); b.setAttribute('aria-expanded', o); }));
  const closeMenus = () => {
    document.querySelectorAll('.has-sub.open').forEach((s) => { s.classList.remove('open'); s.querySelector('.sub-toggle').setAttribute('aria-expanded', 'false'); });
    if (nav?.classList.contains('open')) { nav.classList.remove('open'); toggle.setAttribute('aria-expanded', 'false'); }
  };
  document.addEventListener('click', (e) => { if (!e.target.closest('.site-header')) closeMenus(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeMenus(); });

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
    const state = { ratio: '', place: '', style: '', q: '' };
    const clearq = document.querySelector('[data-clearq]');
    const params = new URLSearchParams(location.search);
    Object.keys(state).forEach((k) => { state[k] = params.get(k) || ''; });

    const colCount = () => { const w = grid.clientWidth; return w < 560 ? 1 : w < 900 ? 2 : 3; };
    const matches = (t) => (!state.ratio || t.dataset.ratio === state.ratio) && (!state.place || t.dataset.place.split(' ').includes(state.place)) && (!state.style || t.dataset.style.split(' ').includes(state.style)) && (!state.q || words(state.q).every((w) => t.dataset.search.includes(w)));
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
      count.textContent = `Showing ${shown.length} of ${tiles.length} images${state.q ? ` for “${state.q}”` : ''}`;
      if (clearq) clearq.hidden = !state.q;
      empty.hidden = shown.length > 0;
      filters.querySelectorAll('[data-value]').forEach((b) => b.setAttribute('aria-pressed', state[b.closest('[data-group]').dataset.group] === b.dataset.value));
      filters.querySelector('[data-reset]').setAttribute('aria-pressed', !state.ratio && !state.place && !state.style && !state.q);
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
    clearq?.addEventListener('click', () => { state.q = ''; apply(); });
    let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => colCount() !== lastCols && layout(), 120); });
    apply();
  }


  // carousels: arrow buttons (shown only when there is more to scroll to)
  document.querySelectorAll('[data-carousel]').forEach((c) => {
    const s = c.querySelector('.strip'), prev = c.querySelector('.car-prev'), next = c.querySelector('.car-next');
    const update = () => {
      const max = s.scrollWidth - s.clientWidth - 1;
      prev.hidden = next.hidden = max <= 0;
      prev.disabled = s.scrollLeft <= 0; next.disabled = s.scrollLeft >= max;
    };
    const go = (d) => {
      const li = s.querySelector('li'), step = li ? li.offsetWidth + 14 : 0;
      const page = s.classList.contains('strip--pano') && step ? Math.max(1, Math.floor(s.clientWidth / step)) * step : s.clientWidth * 0.85;
      s.scrollBy({ left: d * page, behavior: reduce ? 'auto' : 'smooth' });
    };
    prev.addEventListener('click', () => go(-1)); next.addEventListener('click', () => go(1));
    s.addEventListener('scroll', update, { passive: true }); addEventListener('resize', update);
    s.querySelectorAll('img').forEach((i) => i.addEventListener('load', update));
    update();
  });

  // lightbox for links marked data-lightbox
  const links = [...document.querySelectorAll('a[data-lightbox]')];
  let openLb = null; // openLb(items, index) with items [{ href, alt, caption }]
  if ((links.length || document.querySelector('[data-gallery]')) && typeof HTMLDialogElement === 'function') {
    const dlg = document.createElement('dialog');
    dlg.className = 'lightbox'; dlg.setAttribute('aria-label', 'Image viewer');
    dlg.innerHTML = '<button class="lb-close" type="button" aria-label="Close">&times;</button><button class="lb-nav lb-prev" type="button" aria-label="Previous image">&#8249;</button><figure><img alt=""><figcaption></figcaption></figure><button class="lb-nav lb-next" type="button" aria-label="Next image">&#8250;</button>';
    document.body.append(dlg);
    const pic = dlg.querySelector('img'), cap = dlg.querySelector('figcaption');
    let group = [], i = 0;
    const show = (n) => { i = (n + group.length) % group.length; const a = group[i]; pic.src = a.href; pic.alt = a.alt || ''; cap.textContent = a.caption || ''; dlg.classList.toggle('single', group.length < 2); };
    openLb = (items, n) => { group = items; show(n); dlg.showModal(); };
    const asItem = (a) => ({ href: a.href, alt: a.dataset.alt, caption: a.dataset.caption });
    links.forEach((a) => a.addEventListener('click', (e) => { e.preventDefault(); const g = links.filter((x) => x.dataset.lightbox === a.dataset.lightbox); openLb(g.map(asItem), g.indexOf(a)); }));
    dlg.addEventListener('click', (e) => {
      if (e.target === dlg || e.target.tagName === 'FIGURE' || e.target.closest('.lb-close')) dlg.close();
      else if (e.target.closest('.lb-prev')) show(i - 1); else if (e.target.closest('.lb-next')) show(i + 1);
    });
    dlg.addEventListener('keydown', (e) => { if (e.key === 'ArrowLeft') show(i - 1); if (e.key === 'ArrowRight') show(i + 1); });
  }


  // header search: live results from /search-index.json, Enter goes to the filtered gallery
  const bar = document.getElementById('search-bar'), sbtn = document.querySelector('.search-toggle');
  if (bar && sbtn) {
    sbtn.hidden = false;
    const input = bar.querySelector('input'), box = bar.querySelector('.search-results');
    let index = null, loading = null;
    const load = () => loading || (loading = fetch('/search-index.json').then((r) => r.json()).then((j) => (index = j)).catch(() => (index = [])));
    const open = () => { bar.hidden = false; sbtn.setAttribute('aria-expanded', 'true'); load(); input.focus(); };
    const shut = () => { bar.hidden = true; sbtn.setAttribute('aria-expanded', 'false'); sbtn.focus(); };
    sbtn.addEventListener('click', () => (bar.hidden ? open() : shut()));
    bar.querySelector('.search-close').addEventListener('click', shut);
    bar.addEventListener('keydown', (e) => { if (e.key === 'Escape') shut(); });
    const el = (tag, props = {}, kids = []) => { const n = Object.assign(document.createElement(tag), props); n.append(...kids); return n; };
    const render = async () => {
      const w = words(input.value);
      if (!w.length) { box.replaceChildren(); return; }
      await load();
      const hits = index.filter((x) => w.every((t) => x.k.includes(t)));
      if (!hits.length) { box.replaceChildren(el('p', { className: 'sr-note', textContent: `No images match “${input.value.trim()}”.` })); return; }
      const q = encodeURIComponent(input.value.trim());
      const note = el('p', { className: 'sr-note' }, [`${hits.length} ${hits.length === 1 ? 'image' : 'images'} found. `, el('a', { href: `/images/?q=${q}`, textContent: 'View all in the gallery' })]);
      const grid = el('ul', { className: 'sr-grid' }, hits.slice(0, 12).map((x) => el('li', {}, [el('a', { href: `/images/${x.s}/` }, [el('img', { src: `/img/${x.s}-900.webp`, alt: '', loading: 'lazy' }), x.t])])));
      box.replaceChildren(note, grid);
    };
    let st; input.addEventListener('input', () => { clearTimeout(st); st = setTimeout(render, 120); });
  }

  // contact form on hosts without Netlify Forms: send with fetch, then go to the thank-you page
  const ajaxForm = document.querySelector('form[data-ajax]');
  if (ajaxForm) {
    const note = ajaxForm.querySelector('.form-note'), submit = ajaxForm.querySelector('button[type="submit"]');
    ajaxForm.addEventListener('submit', async (e) => {
      e.preventDefault(); note.hidden = true; submit.disabled = true;
      try {
        const res = await fetch(ajaxForm.action, { method: 'POST', body: new FormData(ajaxForm), headers: { Accept: 'application/json' } });
        if (!res.ok) throw new Error(String(res.status));
        location.href = '/contact/thanks/';
      } catch { note.hidden = false; submit.disabled = false; }
    });
  }

  // testimonials carousel
  document.querySelectorAll('[data-testimonials]').forEach((root) => {
    const slides = [...root.querySelectorAll('.t-slide')];
    if (slides.length < 2) { root.querySelector('.t-ctrl')?.remove(); return; }
    let i = 0;
    const show = (n) => {
      i = (n + slides.length) % slides.length;
      slides.forEach((el, k) => { el.classList.toggle('is-active', k === i); el.setAttribute('aria-hidden', k === i ? 'false' : 'true'); });
    };
    root.querySelector('[data-t-prev]').addEventListener('click', () => show(i - 1));
    root.querySelector('[data-t-next]').addEventListener('click', () => show(i + 1));
    root.addEventListener('keydown', (e) => { if (e.key === 'ArrowLeft') show(i - 1); if (e.key === 'ArrowRight') show(i + 1); });
  });

  // work-page gallery viewer
  document.querySelectorAll('[data-gallery]').forEach((root) => {
    const stage = root.querySelector('.gv-stage > img'), count = root.querySelector('.gv-count');
    const thumbs = [...root.querySelectorAll('.gv-thumbs button')];
    let i = 0;
    const show = (n) => {
      i = (n + thumbs.length) % thumbs.length;
      const b = thumbs[i];
      stage.src = b.dataset.full; stage.alt = b.dataset.alt || '';
      thumbs.forEach((t, k) => (k === i ? t.setAttribute('aria-current', 'true') : t.removeAttribute('aria-current')));
      count.textContent = `${i + 1} / ${thumbs.length}`;
    };
    thumbs.forEach((b, k) => b.addEventListener('click', () => show(k)));
    root.querySelector('.gv-prev').addEventListener('click', () => show(i - 1));
    root.querySelector('.gv-next').addEventListener('click', () => show(i + 1));
    root.addEventListener('keydown', (e) => { if (e.key === 'ArrowLeft') show(i - 1); if (e.key === 'ArrowRight') show(i + 1); });
    let x0 = null, swiped = false;
    stage.addEventListener('pointerdown', (e) => { x0 = e.clientX; swiped = false; });
    stage.addEventListener('pointerup', (e) => { if (x0 !== null && Math.abs(e.clientX - x0) > 40) { swiped = true; show(i + (e.clientX < x0 ? 1 : -1)); } x0 = null; });
    // click the main image to enlarge it (real images only; grey placeholders are skipped)
    stage.addEventListener('click', () => {
      if (swiped || !openLb || thumbs[i].dataset.ph) return;
      const real = thumbs.filter((b) => !b.dataset.ph);
      openLb(real.map((b) => ({ href: b.dataset.full, alt: b.dataset.alt, caption: b.dataset.alt })), real.indexOf(thumbs[i]));
    });
  });

  // contact form: prefill subject from ?subject=
  const subj = document.querySelector('[data-subject]');
  if (subj) subj.value = new URLSearchParams(location.search).get('subject') || '';
})();