(() => {
  'use strict';

  const docEl = document.documentElement;
  docEl.classList.remove('no-js');
  docEl.classList.add('js');

  const $  = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  /* ---------- Instagram -------------------------------------------------- */
  // Change this one value and every link on the site follows.
  const INSTAGRAM_HANDLE = 'hz_visuals1';
  const INSTAGRAM_URL = `https://instagram.com/${INSTAGRAM_HANDLE}`;
  const DM_URL = `https://ig.me/m/${INSTAGRAM_HANDLE}`;

  $$('[data-ig]').forEach((a) => { a.href = INSTAGRAM_URL; });
  $$('[data-ig-dm]').forEach((a) => { a.href = DM_URL; });

  /* ---------- Header state ----------------------------------------------- */
  const header = $('[data-header]');
  let ticking = false;

  const onScroll = () => {
    if (header) header.classList.toggle('is-scrolled', window.scrollY > 20);
    ticking = false;
  };
  const requestTick = () => {
    if (!ticking) { ticking = true; window.requestAnimationFrame(onScroll); }
  };

  window.addEventListener('scroll', requestTick, { passive: true });
  onScroll();

  /* ---------- Mobile menu ------------------------------------------------ */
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

  /* ---------- Scroll reveal ---------------------------------------------- */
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

  /* ---------- Gallery filters -------------------------------------------- */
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

  /* ---------- Lightbox --------------------------------------------------- */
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

    dialog.addEventListener('click', (e) => {
      if (e.target === dialog) dialog.close();
    });

    document.addEventListener('keydown', (e) => {
      if (!dialog.open) return;
      if (e.key === 'ArrowLeft') render(index - 1);
      if (e.key === 'ArrowRight') render(index + 1);
    });
  }

  /* ---------- Instagram booking ------------------------------------------ */
  // Builds a message from the short form, copies it to the clipboard and opens
  // the DM thread. Instagram doesn't accept pre-filled text, so the copy step is
  // what makes this usable — the visitor pastes and sends.
  const dmForm = $('#dm-form');
  if (dmForm) {
    const hint = $('.dm__hint', dmForm);
    const out = $('.dm__out', dmForm);
    const fields = $$('[data-validate]', dmForm);

    const buildMessage = (data) => [
      'Hi Humza — I’d like to book a shoot.',
      '',
      `Name: ${data.name}`,
      `Session: ${data.type}`,
      data.date ? `Date: ${data.date}` : null,
      data.notes ? `\n${data.notes}` : null
    ].filter(Boolean).join('\n');

    fields.forEach((field) => {
      field.addEventListener('input', () => dmForm.classList.remove('is-invalid'));
      field.addEventListener('change', () => dmForm.classList.remove('is-invalid'));
    });

    dmForm.addEventListener('submit', (e) => {
      e.preventDefault();

      let valid = true;
      fields.forEach((field) => {
        if (!field.checkValidity()) valid = false;
      });

      if (!valid) {
        dmForm.classList.add('is-invalid');
        if (hint) hint.textContent = 'Add your name and what you need first.';
        return;
      }

      const data = Object.fromEntries(new FormData(dmForm).entries());
      const message = buildMessage(data);

      // Open before any async work so popup blockers don't stop it.
      const win = window.open(DM_URL, '_blank', 'noopener');

      const fallback = () => {
        dmForm.classList.add('is-fallback');
        if (out) {
          out.value = message;
          out.focus();
          out.select();
        }
        if (hint) hint.textContent = 'Copy this, paste it into the DM and send.';
      };

      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(message)
          .then(() => {
            dmForm.classList.add('is-copied');
            if (hint) hint.textContent = 'Copied — paste it into the DM and send.';
          })
          .catch(fallback);
      } else {
        fallback();
      }

      if (!win && hint) {
        hint.textContent = `Instagram didn’t open — visit instagram.com/${INSTAGRAM_HANDLE}`;
      }
    });
  }

  /* ---------- Image fallback --------------------------------------------- */
  $$('img').forEach((img) => {
    img.addEventListener('error', () => {
      const host = img.closest('[data-media], .work__media, .thumb__media');
      if (host) host.classList.add('is-missing');
    });
  });

  /* ---------- Current year ------------------------------------------------ */
  const year = new Date().getFullYear();
  $$('[data-year]').forEach((el) => { el.textContent = year; });
})();
