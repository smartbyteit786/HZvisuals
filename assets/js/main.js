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
    (header) && header.classList.toggle('is-scrolled', window.scrollY > 20);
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

  // Rotating a phone to landscape crosses the desktop breakpoint while the
  // menu is open, which would leave body scroll locked forever. Close it.
  const desktop = window.matchMedia('(min-width: 821px)');
  const onBreakpoint = () => {
    if (desktop.matches && menu && menu.classList.contains('is-open')) setMenu(false);
  };
  if (desktop.addEventListener) desktop.addEventListener('change', onBreakpoint);
  else if (desktop.addListener) desktop.addListener(onBreakpoint);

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
  const emptyMsg = $('[data-work-empty]');

  const applyFilter = (filter) => {
    let visible = 0;

    galleryItems.forEach((item) => {
      const show = filter === 'all' || item.dataset.category === filter;
      item.hidden = !show;
      if (show) visible += 1;
    });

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

      // Follow whatever actually loaded on the page — local file or remote
      // fallback — so the lightbox never shows a src the grid couldn't load.
      const source = (innerImg && (innerImg.currentSrc || innerImg.src)) || trigger.dataset.full || '';

      if (img) {
        img.src = source;
        img.alt = trigger.dataset.alt || trigger.dataset.title || '';
      }
      if (caption) caption.textContent = trigger.dataset.title || '';
      if (counter) counter.textContent = `${index + 1} / ${triggers.length}`;
    };

    triggers.forEach((trigger, i) => {
      trigger.addEventListener('click', () => {
        // If the thumbnail is showing the placeholder, there is no image to
        // enlarge — opening an empty lightbox would look broken.
        if (trigger.classList.contains('is-missing')) return;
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

    // .lightbox__inner fills the whole dialog, so a click on empty space lands
    // on it rather than on <dialog> itself. Check the inner wrapper instead.
    const inner = $('.lightbox__inner', dialog);
    const onBackdrop = (e) => {
      if (e.target === inner || e.target === dialog) dialog.close();
    };
    dialog.addEventListener('click', onBackdrop);
    if (inner) inner.addEventListener('click', onBackdrop);

    document.addEventListener('keydown', (e) => {
      if (!dialog.open) return;
      if (e.key === 'ArrowLeft') render(index - 1);
      if (e.key === 'ArrowRight') render(index + 1);
    });
  }

  /* ---------- Instagram booking ------------------------------------------ */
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
        const firstBad = fields.find((f) => !f.checkValidity());
        if (firstBad) firstBad.focus();
        return;
      }

      const data = Object.fromEntries(new FormData(dmForm).entries());
      const message = buildMessage(data);

      // Open before any async work so popup blockers don't stop it.
      const win = window.open(DM_URL, '_blank', 'noopener');
      const blocked = !win;

      // If the popup was blocked, the visitor still needs to know where to go.
      // Every message below appends that instruction so it can't be overwritten.
      const suffix = blocked ? ` Instagram didn’t open — visit instagram.com/${INSTAGRAM_HANDLE}` : '';
      const say = (msg) => { if (hint) hint.textContent = msg + suffix; };

      const fallback = () => {
        dmForm.classList.add('is-fallback');
        if (out) {
          out.value = message;
          out.focus();
          out.select();
        }
        say('Copy this, paste it into the DM and send.');
      };

      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(message)
          .then(() => {
            dmForm.classList.add('is-copied');
            say('Copied — paste it into the DM and send.');
          })
          .catch(fallback);
      } else {
        fallback();
      }
    });
  }

  /* ---------- Image fallback chain --------------------------------------- */
  /* Local file first. If it 404s, try data-remote once. If that fails too,
     fall back to the quiet placeholder. Uploading the real JPEGs later needs
     no code change — the local path simply starts resolving.              */
  $$('img').forEach((img) => {
    img.addEventListener('error', () => {
      const remote = img.dataset.remote;

      if (remote && !img.dataset.triedRemote) {
        img.dataset.triedRemote = '1';
        img.src = remote;
        return;
      }

      const host = img.closest('[data-media], .work__media, .thumb__media');
      if (host) host.classList.add('is-missing');
    });
  });

  /* ---------- Current year ------------------------------------------------ */
  const year = new Date().getFullYear();
  $$('[data-year]').forEach((el) => { el.textContent = year; });
})();
