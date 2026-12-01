# HZ Visuals

Portfolio site for Humza — Tampa sports & portrait photography.

A ground-up redesign of the previous one-page site: editorial layout, warm cream / near-black / gold
palette, fluid type, scroll choreography, and a proper mobile experience. No framework, no build step.

## Stack

- **HTML** — semantic landmarks, skip link, ARIA on the menu and lightbox
- **CSS** — a single stylesheet built on design tokens, fluid `clamp()` type, CSS grid
- **JS** — vanilla, ~180 lines, no dependencies
- **Fonts** — Inter Tight, Instrument Serif, JetBrains Mono (Google Fonts)

## Run it

No build step. Either open `index.html` directly, or serve it locally:

```bash
npx serve .
# or
python3 -m http.server 8080
```

## Deploy

GitHub Pages, from the repo root:

**Settings → Pages → Source: Deploy from a branch → Branch: `main` / `(root)`**

The site publishes to `https://<owner>.github.io/HZvisuals/`.

## Replace the demo images

All photography currently points at Unsplash placeholders so the layout can be reviewed immediately.
To swap in real work:

1. Drop your files in `assets/img/` (e.g. `assets/img/work/basketball-01.jpg`)
2. Update both `src` and `data-full` on each image — `data-full` is the large version used in the lightbox
3. Keep the `width` / `height` attributes so the layout doesn't shift while loading

If an image fails to load, the JS adds `.is-missing` to the container and a neutral placeholder renders
in its place, so the layout never breaks.

## Wire up the booking form

The form validates client-side and shows a success state, but does not send anything yet.
In `assets/js/main.js`, find the `submit` handler:

```js
const data = Object.fromEntries(new FormData(form).entries());
console.info('Booking request', data);
```

Replace that with a `fetch()` to your endpoint. Options:

- **Formspree** — `fetch('https://formspree.io/f/YOUR_ID', { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } })`
- **Netlify Forms** — add `data-netlify="true"` to the `<form>` and a hidden `form-name` input
- **Your own API** — POST JSON and handle the response

## Customise

| What | Where |
| --- | --- |
| Colours, type scale, spacing | `:root` tokens at the top of `style.css` |
| Pricing tiers | the `.plans` block in `index.html` |
| Portfolio categories | `data-category` on `.work__item`, plus the `.filters` chips |
| Schedule rows | the `.schedule` table |
| Social links | `https://instagram.com` occurrences and the footer |

## Structure

```
index.html
assets/
  css/style.css
  js/main.js
README.md
```

## Accessibility notes

- Visible focus rings everywhere; skip link to `#main`
- Mobile menu uses `inert` when closed, locks body scroll, returns focus to the trigger
- Lightbox is a native `<dialog>` — Escape closes it, focus is trapped by the browser
- Every animation respects `prefers-reduced-motion`
- Images carry descriptive `alt` text; decorative ones are `aria-hidden`
- Colour contrast meets WCAG AA on both the cream and dark surfaces

---

© HZ Visuals · Built by [SmartByte IT](https://smartbyteit.io)
