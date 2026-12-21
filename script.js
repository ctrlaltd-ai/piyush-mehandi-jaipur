(() => {
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover:hover) and (pointer:fine)').matches;
  const EXT = ['jpg', 'jpeg', 'webp', 'png'];
  const MAX_GALLERY = 30;

  /* ---------- photo loader: images/1.jpg, 2.jpg … (also .jpeg .webp .png) ---------- */
  const cache = {};
  function probe(n) {
    if (cache[n]) return cache[n];
    cache[n] = new Promise(res => {
      let i = 0;
      const next = () => {
        if (i >= EXT.length) return res(null);
        const url = `images/${n}.${EXT[i++]}`;
        const im = new Image();
        im.onload = () => res(url);
        im.onerror = next;
        im.src = url;
      };
      next();
    });
    return cache[n];
  }

  /* ---------- fill photo slots ---------- */
  $$('[data-slot]').forEach(async el => {
    const url = await probe(el.dataset.slot);
    if (!url) return;
    const host = $('.arch__img', el) || el;
    const img = new Image();
    img.src = url; img.alt = 'Mehndi design by Piyush Mehandi, Jaipur'; img.loading = 'lazy';
    host.prepend(img);
    host.classList.add('has-img');
    el.dataset.url = url;
  });

  /* ---------- gallery ---------- */
  const masonry = $('#masonry');
  const gUrls = [];
  (async () => {
    const found = await Promise.all(Array.from({ length: MAX_GALLERY }, (_, i) => probe(i + 1)));
    found.forEach(u => u && gUrls.push(u));
    if (!gUrls.length) {
      for (let i = 0; i < 9; i++) {
        const d = document.createElement('div');
        d.className = 'm m--empty';
        d.innerHTML = '<div class="ph"><svg><use href="#flower"/></svg><small>Photo coming soon</small></div>';
        masonry.appendChild(d);
      }
    } else {
      gUrls.forEach((u, i) => {
        const d = document.createElement('div');
        d.className = 'm';
        const img = new Image();
        img.src = u; img.alt = `Mehndi design ${i + 1} by Piyush Mehandi, Jaipur`; img.loading = 'lazy';
        d.appendChild(img);
        d.addEventListener('click', () => openLb(i));
        masonry.appendChild(d);
      });
    }
    $$('.m').forEach(m => io2.observe(m));
  })();

  /* ---------- lightbox ---------- */
  const lb = $('#lb'), lbImg = $('#lbImg');
  let cur = 0;
  function openLb(i) { cur = i; lbImg.src = gUrls[cur]; lb.hidden = false; document.body.style.overflow = 'hidden'; }
  function closeLb() { lb.hidden = true; document.body.style.overflow = ''; }
  const step = d => { cur = (cur + d + gUrls.length) % gUrls.length; lbImg.src = gUrls[cur]; };
  $('#lbX').onclick = closeLb; $('#lbP').onclick = () => step(-1); $('#lbN').onclick = () => step(1);
  lb.addEventListener('click', e => { if (e.target === lb) closeLb(); });
  addEventListener('keydown', e => {
    if (lb.hidden) return;
    if (e.key === 'Escape') closeLb();
    if (e.key === 'ArrowLeft') step(-1);
    if (e.key === 'ArrowRight') step(1);
  });

  /* ---------- mandalas (drawn in code) ---------- */
  function mandala() {
    const NS = 'http://www.w3.org/2000/svg';
    let g = '';
    const rings = [[16, 88, 10], [24, 70, 8], [32, 52, 6], [40, 34, 5]];
    rings.forEach(([n, r, s]) => {
      for (let i = 0; i < n; i++) {
        const a = (360 / n) * i;
        g += `<g transform="rotate(${a} 100 100)"><path d="M100 ${100 - r}c-${s} ${s * 1.5} -${s} ${s * 3} 0 ${s * 4.4}c${s} -${s * 1.4} ${s} -${s * 2.9} 0 -${s * 4.4}Z"/><circle cx="100" cy="${100 - r - s * .8}" r="1.6"/></g>`;
      }
    });
    g += '<circle cx="100" cy="100" r="96"/><circle cx="100" cy="100" r="94" stroke-dasharray="1 4"/><circle cx="100" cy="100" r="10"/><circle cx="100" cy="100" r="4" fill="currentColor"/>';
    return `<svg xmlns="${NS}" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width=".8">${g}</svg>`;
  }
  $$('.mandala').forEach(el => el.innerHTML = mandala());

  /* ---------- loader ---------- */
  const start = () => {
    $('#loader').classList.add('done');
    document.body.classList.remove('is-loading');
    document.body.classList.add('ready');
    $$('.hero .reveal').forEach((el, i) => setTimeout(() => el.classList.add('in'), 500 + i * 130));
  };
  const loaderMs = reduce ? 100 : 2700;
  addEventListener('load', () => setTimeout(start, loaderMs));
  setTimeout(start, 6000); // safety

  /* ---------- scroll reveal ---------- */
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
  }), { threshold: .14, rootMargin: '0px 0px -6% 0px' });
  $$('.reveal').forEach(el => { if (!el.closest('.hero')) io.observe(el); });
  const io2 = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { setTimeout(() => e.target.classList.add('in'), (Math.random() * 180) | 0); io2.unobserve(e.target); }
  }), { threshold: .08 });
  const rit = $('.ritual');
  new IntersectionObserver((es, o) => es.forEach(e => { if (e.isIntersecting) { rit.classList.add('in'); o.disconnect(); } }), { threshold: .2 }).observe(rit);

  /* ---------- nav ---------- */
  const nav = $('#nav');
  const onScroll = () => {
    nav.classList.toggle('scrolled', scrollY > 30);
    if (!reduce) $$('.float').forEach(f => f.style.translate = `0 ${scrollY * (+f.dataset.speed)}px`);
  };
  addEventListener('scroll', onScroll, { passive: true }); onScroll();
  const burger = $('#burger'), links = $('#navlinks');
  burger.addEventListener('click', () => {
    const o = links.classList.toggle('open');
    burger.setAttribute('aria-expanded', o);
  });
  $$('a', links).forEach(a => a.addEventListener('click', () => { links.classList.remove('open'); burger.setAttribute('aria-expanded', false); }));

  /* ---------- cursor, tilt, magnetic ---------- */
  if (fine && !reduce) {
    const c = $('#cursor');
    let x = 0, y = 0, tx = 0, ty = 0;
    addEventListener('mousemove', e => { tx = e.clientX; ty = e.clientY; c.classList.add('on'); });
    (function loop() { x += (tx - x) * .18; y += (ty - y) * .18; c.style.transform = `translate(${x}px,${y}px)`; requestAnimationFrame(loop); })();
    $$('a,button,.svc__row,.m,input,select,textarea').forEach(el => {
      el.addEventListener('mouseenter', () => c.classList.add('big'));
      el.addEventListener('mouseleave', () => c.classList.remove('big'));
    });

    $$('.tilt').forEach(el => {
      el.addEventListener('mousemove', e => {
        const r = el.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width - .5, py = (e.clientY - r.top) / r.height - .5;
        el.style.transform = `perspective(900px) rotateY(${px * 9}deg) rotateX(${-py * 9}deg)`;
      });
      el.addEventListener('mouseleave', () => el.style.transform = '');
    });

    $$('.magnetic').forEach(el => {
      el.addEventListener('mousemove', e => {
        const r = el.getBoundingClientRect();
        el.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * .25}px,${(e.clientY - r.top - r.height / 2) * .35}px)`;
      });
      el.addEventListener('mouseleave', () => el.style.transform = '');
    });

    /* services: photo follows the cursor */
    const peek = $('#svcPeek');
    let px = 0, py = 0, cx = 0, cy = 0, active = false;
    $$('.svc__row').forEach(row => {
      row.addEventListener('mouseenter', async () => {
        const url = await probe(row.dataset.peek);
        peek.innerHTML = url ? `<img src="${url}" alt="">` : '<div class="ph"><svg><use href="#flower"/></svg></div>';
        peek.classList.add('on'); active = true;
      });
      row.addEventListener('mouseleave', () => { peek.classList.remove('on'); active = false; });
      row.addEventListener('mousemove', e => { px = e.clientX; py = e.clientY; });
    });
    (function follow() {
      cx += (px - cx) * .14; cy += (py - cy) * .14;
      peek.style.left = cx + 'px'; peek.style.top = cy + 'px';
      requestAnimationFrame(follow);
    })();
  }

  /* ---------- booking → WhatsApp ---------- */
  const form = $('#bookForm'), hint = $('#formHint');
  const dEl = $('#fDate'); dEl.min = new Date().toISOString().slice(0, 10);
  form.addEventListener('submit', e => {
    e.preventDefault();
    const name = $('#fName').value.trim();
    if (!name) { hint.textContent = 'Please add your name so Piyush knows who to reply to.'; $('#fName').focus(); return; }
    hint.textContent = '';
    const occ = $('#fOcc').value, date = dEl.value, msg = $('#fMsg').value.trim();
    const pretty = date ? new Date(date + 'T00:00').toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' }) : 'not decided yet';
    const text = `Hi Piyush Mehandi! I'm ${name}.\nOccasion: ${occ}\nDate: ${pretty}${msg ? `\nDetails: ${msg}` : ''}\n\nPlease share availability and rates.`;
    window.open(`https://wa.me/918755566187?text=${encodeURIComponent(text)}`, '_blank', 'noopener');
  });


  /* ---------- mobile: service thumbs, dock, gallery counter, swipe ---------- */
  $$('.svc__row').forEach(async row => {
    const url = await probe(row.dataset.peek);
    const t = document.createElement('div');
    t.className = 'svc__thumb';
    t.innerHTML = (url ? `<img src="${url}" alt="" loading="lazy">` : '<div class="ph"><svg><use href="#flower"/></svg></div>') + `<b>${row.querySelector('.svc__n').textContent}</b>`;
    row.prepend(t);
    row.addEventListener('click', () => {
      if (!url || matchMedia('(min-width:901px)').matches) return;
      const i = gUrls.indexOf(url);
      if (i > -1) openLb(i);
    });
  });

  const dock = $('#dock');
  addEventListener('scroll', () => dock.classList.toggle('show', scrollY > innerHeight * .55), { passive: true });

  const gNow = $('#gNow'), gTot = $('#gTot'), gBar = $('#gBar');
  const pad = n => String(n).padStart(2, '0');
  function gUpdate() {
    const items = $$('.m', masonry);
    if (!items.length) return;
    gTot.textContent = pad(items.length);
    const max = masonry.scrollWidth - masonry.clientWidth || 1;
    const p = masonry.scrollLeft / max;
    gNow.textContent = pad(Math.min(items.length, Math.round(p * (items.length - 1)) + 1));
    gBar.style.width = (100 / items.length + p * (100 - 100 / items.length)) + '%';
  }
  masonry.addEventListener('scroll', gUpdate, { passive: true });
  setTimeout(gUpdate, 1500); addEventListener('resize', gUpdate);

  let tx = 0;
  lb.addEventListener('touchstart', e => { tx = e.changedTouches[0].clientX; }, { passive: true });
  lb.addEventListener('touchend', e => {
    const dx = e.changedTouches[0].clientX - tx;
    if (Math.abs(dx) > 50) step(dx < 0 ? 1 : -1);
  }, { passive: true });

  $('#yr').textContent = new Date().getFullYear();
})();
