(() => {
  'use strict';

  const docEl = document.documentElement;
  docEl.classList.remove('no-js');
  docEl.classList.add('js');

  const $  = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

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

  /* ---------- Portfolio filters ---------- */
  const chips = $$('[data-filter]');
  const items = $$('[data-category]');

  chips.forEach((chip) => {
    chip.addEventListener('click', () => {
      const filter = chip.dataset.filter;
      chips.forEach((c) => {
        const active = c === chip;
        c.classList.toggle('is-active', active);
        c.setAttribute('aria-pressed', String(active));
      });
      items.forEach((item) => {
        item.hidden = filter !== 'all' && item.dataset.category !== filter;
      });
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

      // Replace with a real endpoint (Formspree, Netlify Forms, or your API).
      const data = Object.fromEntries(new FormData(form).entries());
      console.info('Booking request', data);

      const nameEl = $('[data-success-name]', form);
      if (nameEl && data.name) nameEl.textContent = data.name.split(' ')[0];

      form.classList.add('is-sent');
      if (status) status.textContent = '';
    });
  }

  /* ---------- Image fallback ---------- */
  $$('img').forEach((img) => {
    img.addEventListener('error', () => {
      const host = img.closest('[data-media], .card__media, .work__media');
      if (host) host.classList.add('is-missing');
    });
  });

  /* ---------- Current year ---------- */
  const year = new Date().getFullYear();
  $$('[data-year]').forEach((el) => { el.textContent = year; });
})();
