# HZ Visuals

Portfolio site for Humza — Tampa sports & portrait photography.

Built as a gift. Vanilla HTML/CSS/JS, no framework, no build step, no dependencies.
Everything lives in four files and can be edited in any text editor.

---

## Make it yours

Five things still need your real details. All of them are in `index.html`.

### 1. Add the photos

Drop your files into `assets/img/`:

```
assets/img/work/01.jpg … 23.jpg    (gallery, paths already wired)
assets/img/portrait.jpg           (the circular portrait in About)
```

GitHub → **Add file → Upload files** → drag the `img` folder in → commit.
Until a photo exists the site shows a neutral placeholder in the same frame, so nothing breaks while you upload.

**Strip GPS first.** Camera originals carry the coordinates where you stood:

```bash
exiftool -gps:all= -overwrite_original assets/img/work/*.jpg
```

### 2. Set your prices

Search `index.html` for `$150`, `$250` and `$450`. They are placeholders.
The same three numbers appear in the booking form's dropdown — change both.

### 3. Point at your Instagram

Search for `https://instagram.com` (three occurrences: header, mobile menu, footer).
Replace with your real profile URL.

### 4. Set your email

Search for `hello@hzvisuals.com`. Used in the footer, the mobile menu and the
booking form's fallback address.

### 5. Connect the booking form

Open `assets/js/main.js`. At the top:

```js
const FORM_ENDPOINT = '';
```

Leave it empty and the form opens the visitor's mail client with everything
pre-filled — it works today with zero setup.

For a proper form that lands in your inbox, sign up at [formspree.io](https://formspree.io)
(free tier, 50 submissions/month), create a form, and paste the endpoint:

```js
const FORM_ENDPOINT = 'https://formspree.io/f/yourid';
```

---

## Deploy

GitHub Pages, two steps:

1. **Settings → General → Danger Zone → Change visibility → Public**
2. **Settings → Pages → Source → GitHub Actions**

Then create `.github/workflows/pages.yml`:

```yaml
name: Deploy to GitHub Pages

on:
  push:
    branches: [main]
  workflow_dispatch:

permissions:
  contents: read
  pages: write
  id-token: write

concurrency:
  group: pages
  cancel-in-progress: true

jobs:
  deploy:
    environment:
      name: github-pages
      url: ${{ steps.deployment.outputs.page_url }}
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - run: touch .nojekyll
      - uses: actions/configure-pages@v5
      - uses: actions/upload-pages-artifact@v3
        with:
          path: .
      - id: deployment
        uses: actions/deploy-pages@v4
```

Every push to `main` redeploys automatically after that.

**Source must be set to "GitHub Actions"**, not "Deploy from a branch" —
the two modes are mutually exclusive and the workflow fails otherwise.

### Custom domain

Buy a domain, then **Settings → Pages → Custom domain**. Add the CNAME record
your registrar gives you, wait for DNS, and update the `canonical`, `og:url`
and `Sitemap:` line in `robots.txt`.

---

## Structure

```
index.html              the whole page
assets/
  css/style.css         design system + every component
  js/main.js            menu, lightbox, filters, form
  img/
    favicon.svg
    portrait.jpg        (you upload)
    work/01–23.jpg      (you upload)
robots.txt
sitemap.xml
site.webmanifest
```

## Design system

Change the whole site's look from the tokens at the top of `style.css`:

```css
--ink:    #0b0b09;   /* near-black, the dark surfaces */
--paper:  #f2efe7;   /* warm cream, the light surfaces */
--gold:   #e0bf63;   /* the single accent colour */
--sans:   Inter Tight    /* headings and body */
--serif:  Instrument Serif  /* italic accents */
--mono:   JetBrains Mono  /* labels, numbers, captions */
```

Type sizes are fluid (`clamp()`), so nothing needs a separate mobile stylesheet.

## Watermarks

Images are watermarked with a **CSS layer**, not baked into the pixels:

- `.wm__tile` — repeating "HZ VISUALS" at 7.5% opacity across the whole frame
- `.wm__badge` — bottom bar with the wordmark and copyright

This keeps them sharp at any resolution and lets you restyle all 23 images by
editing one rule. To change the text, edit the SVG data-URI in `.wm__tile`.

## Accessibility

- Skip link, semantic landmarks, visible focus rings
- Mobile menu uses `inert` when closed, locks body scroll, returns focus
- Lightbox is a native `<dialog>` — Escape closes it, focus is trapped
- Every animation respects `prefers-reduced-motion`
- Images carry descriptive `alt` text; decorative ones are `aria-hidden`
- Colour contrast meets WCAG AA on both cream and dark surfaces

## Browser support

Evergreen browsers. Uses `dialog`, `inert`, `aspect-ratio`, `clamp()` and
`IntersectionObserver` — all baseline since 2022.

---

© HZ Visuals · Built by [SmartByte IT](https://smartbyteit.io)
