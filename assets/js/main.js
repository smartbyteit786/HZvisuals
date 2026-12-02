(() => {
  'use strict';

  const docEl = document.documentElement;
  docEl.classList.remove('no-js');
  docEl.classList.add('js');

  const $  = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  /* ---------- Config ----------------------------------------------------- */
  // Where booking requests are sent. Leave empty to fall back to a pre-filled
  // mailto link (works with no backend at all).
  //
  //   Formspree : 'https://formspree.io/f/YOUR_ID'
  //   Self-host : 'https://your-api.example.com/booking'
  //   Netlify   : leave empty, add data-netlify="true" to the <form>
  const FORM_ENDPOINT = '';
  const CONTACT_EMAIL = 'hello@hzvisuals.com';

  /* ---------- Header state + scroll progress ---------- */
  const header = $('[data-header]');
  const progress = $('[data-progress]');
  let ticking = false;

  const onScroll = () => {
    if (header) header.classList.toggle('is-scrolled', window.scrollY > 20);
    if (progress) {
      const max = docEl.scrollHeight - window.innerHeight;
      progress.style.transform = `scaleX(${max > 0 ? Math.min(1, window.scrollY / max) : 0})`;
    }
    ticking = false;
  };
  const requestTick = () => {
    if (!ticking) { ticking = true; window.requestAnimationFrame(onScroll); }
  };

  window.addEventListener('scroll', requestTick, { passive: true });
  window.addEventListener('resize', requestTick);
  onScroll();

  /* ---------- Mobile menu ---------- */
  const menu = $('#mobile-menu');
  const toggle = $('[data-menu-toggle]');
  const menuLabel = $('[data-menu-label]');
  let lastFocus = null;

  const setMenu = (open) => {
    if (!menu || !toggle) return;
    menu.classList.toggle('is-open', open);
    toggle.classList.toggle('is-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    if (menuLabel) menuLabel.textContent = open ? 'Close' : 'Menu';
    document.body.classList.toggle('is-locked', open);

    if (open) {
      lastFocus = document.activeElement;
      menu.removeAttribute('inert');
      const first = $('a, button', menu);
      if (first) first.focus({ preventScroll: true });
    } else {
      menu.setAttribute('inert', '');
      if (lastFocus && typeof lastFocus.focus === 'function') {
        lastFocus.focus({ preventScroll: true });
      }
    }
  };

  if (toggle) toggle.addEventListener('click', () => setMenu(!menu.classList.contains('is-open')));
  if (menu) {
    $$('a', menu).forEach((a) => a.addEventListener('click', () => setMenu(false)));
  }
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && menu && menu.classList.contains('is-open')) setMenu(false);
  });

  /* ---------- Scroll reveal ---------- */
  const revealEls = $$('[data-reveal]');
  if (revealEls.length) {
    if (reduceMotion.matches || !('IntersectionObserver' in window)) {
      revealEls.forEach((el) => el.classList.add('is-in'));
    } else {
      const io = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-in');
            io.unobserve(entry.target);
          }
        });
      }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
      revealEls.forEach((el) => io.observe(el));
    }
  }

  /* ---------- Gallery filters ---------- */
  const chips = $$('[data-filter]');
  const galleryItems = $$('[data-category]');
  const leadItems = $$('.work > .work__item');
  const compactGrid = $('[data-work-grid]');
  const emptyMsg = $('[data-work-empty]');

  const applyFilter = (filter) => {
    let visible = 0;

    galleryItems.forEach((item) => {
      const show = filter === 'all' || item.dataset.category === filter;
      item.hidden = !show;
      if (show) visible += 1;
    });

    if (compactGrid) {
      const thumbs = $$('.thumb', compactGrid);
      const anyThumb = thumbs.some((t) => !t.hidden);

      // No lead frames above? Drop the divider so it isn't left floating.
      const anyLead = leadItems.some((item) => !item.hidden);
      compactGrid.classList.toggle('work__grid--first', !anyLead);
      compactGrid.hidden = !anyThumb;
    }

    if (emptyMsg) emptyMsg.classList.toggle('is-visible', visible === 0);
  };

  chips.forEach((chip) => {
    chip.addEventListener('click', () => {
      chips.forEach((c) => {
        const active = c === chip;
        c.classList.toggle('is-active', active);
        c.setAttribute('aria-pressed', String(active));
      });
      applyFilter(chip.dataset.filter);
    });
  });

  /* ---------- Lightbox ---------- */
  const dialog = $('#lightbox');
  if (dialog && typeof dialog.showModal === 'function') {
    const img = $('img', dialog);
    const caption = $('[data-lightbox-cap]', dialog);
    const counter = $('[data-lightbox-count]', dialog);
    const triggers = $$('[data-lightbox]');
    let index = 0;

    const render = (i) => {
      if (!triggers.length) return;
      index = (i + triggers.length) % triggers.length;
      const trigger = triggers[index];
      const innerImg = trigger.querySelector('img');

      if (img) {
        img.src = trigger.dataset.full || (innerImg ? innerImg.currentSrc || innerImg.src : '');
        img.alt = trigger.dataset.alt || trigger.dataset.title || '';
      }
      if (caption) caption.textContent = trigger.dataset.title || '';
      if (counter) counter.textContent = `${index + 1} / ${triggers.length}`;
    };

    triggers.forEach((trigger, i) => {
      trigger.addEventListener('click', () => {
        render(i);
        if (!dialog.open) dialog.showModal();
      });
    });

    const closeBtn = $('[data-lightbox-close]', dialog);
    if (closeBtn) closeBtn.addEventListener('click', () => dialog.close());

    const prev = $('[data-lightbox-prev]', dialog);
    const next = $('[data-lightbox-next]', dialog);
    if (prev) prev.addEventListener('click', () => render(index - 1));
    if (next) next.addEventListener('click', () => render(index + 1));

    // Click on the dark backdrop closes the viewer.
    dialog.addEventListener('click', (e) => {
      if (e.target === dialog) dialog.close();
    });

    document.addEventListener('keydown', (e) => {
      if (!dialog.open) return;
      if (e.key === 'ArrowLeft') render(index - 1);
      if (e.key === 'ArrowRight') render(index + 1);
    });
  }

  /* ---------- Booking form ---------- */
  const form = $('#booking-form');
  if (form) {
    const status = $('.form__status', form);
    const fields = $$('[data-validate]', form);
    const submitBtn = $('[data-submit]', form);
    const submitLabel = submitBtn ? submitBtn.textContent : '';

    const showSuccess = (data) => {
      const nameEl = $('[data-success-name]', form);
      if (nameEl && data.name) nameEl.textContent = data.name.split(' ')[0];
      form.classList.add('is-sent');
      if (status) status.textContent = '';
    };

    const setBusy = (busy) => {
      if (!submitBtn) return;
      submitBtn.disabled = busy;
      submitBtn.textContent = busy ? 'Sending…' : submitLabel;
    };

    fields.forEach((field) => {
      field.addEventListener('input', () => {
        field.closest('.field').classList.remove('is-invalid');
      });
      field.addEventListener('blur', () => {
        field.closest('.field').classList.toggle('is-invalid', !field.checkValidity());
      });
    });

    form.addEventListener('submit', (e) => {
      e.preventDefault();

      let valid = true;
      fields.forEach((field) => {
        const ok = field.checkValidity();
        field.closest('.field').classList.toggle('is-invalid', !ok);
        if (!ok) valid = false;
      });

      if (!valid) {
        if (status) status.textContent = 'Please check the highlighted fields.';
        const firstInvalid = $('.field.is-invalid .field__input', form);
        if (firstInvalid) firstInvalid.focus();
        return;
      }

      const data = Object.fromEntries(new FormData(form).entries());

      /* --- No endpoint configured: open the mail client pre-filled. --- */
      if (!FORM_ENDPOINT) {
        const subject = encodeURIComponent(
          `Booking request — ${data.type || 'session'}${data.date ? ` (${data.date})` : ''}`
        );
        const body = encodeURIComponent(
          [
            `Name:    ${data.name || '—'}`,
            `Email:   ${data.email || '—'}`,
            `Session: ${data.type || '—'}`,
            `Date:    ${data.date || '—'}`,
            '',
            data.notes || ''
          ].join('\n')
        );
        window.location.href = `mailto:${CONTACT_EMAIL}?subject=${subject}&body=${body}`;
        showSuccess(data);
        return;
      }

      /* --- Endpoint configured: POST the form. --- */
      setBusy(true);
      fetch(FORM_ENDPOINT, {
        method: 'POST',
        body: new FormData(form),
        headers: { Accept: 'application/json' }
      })
        .then((res) => {
          if (!res.ok) throw new Error(`Request failed: ${res.status}`);
          showSuccess(data);
        })
        .catch(() => {
          if (status) {
            status.textContent = `Something went wrong. Email ${CONTACT_EMAIL} instead.`;
          }
        })
        .finally(() => setBusy(false));
    });
  }

  /* ---------- Image fallback ---------- */
  $$('img').forEach((img) => {
    img.addEventListener('error', () => {
      const host = img.closest('[data-media], .card__media, .work__media, .thumb__media');
      if (host) host.classList.add('is-missing');
    });
  });

  /* ---------- Current year ---------- */
  const year = new Date().getFullYear();
  $$('[data-year]').forEach((el) => { el.textContent = year; });
})();
