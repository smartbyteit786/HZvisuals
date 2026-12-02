# HZ Visuals

Portfolio site for Humza — Tampa basketball, macaw portraits and city photography.
Bookings go through Instagram DM.

Vanilla HTML/CSS/JS. No framework, no build step, no dependencies.

---

## Deploy (private repo)

GitHub Pages needs a public repo on the free tier. This repo is private, so use
Netlify — it deploys private repos for free and takes about two minutes.

1. Go to **netlify.com** and sign up with GitHub
2. **Add new site → Import an existing project → GitHub**
3. Authorise Netlify, then pick **HZvisuals**
4. Leave build command and publish directory blank — the `netlify.toml` in this
   repo already sets both. Click **Deploy**
5. Live at `something.netlify.app`. Rename it under **Domain settings**

Every push to `main` redeploys automatically after that.

A `netlify.toml` is already committed with security headers and a long cache
on `/assets/*`, so there's nothing to configure.

### Custom domain

**Domain settings → Add custom domain**, then add the CNAME or A record Netlify
gives you at your registrar. Once it's live, update `canonical` and `og:url` in
`index.html` and `Sitemap:` in `robots.txt`.

### If you'd rather use GitHub Pages

Make the repo public first (**Settings → General → Danger Zone → Change visibility**),
then set **Settings → Pages → Source → GitHub Actions** and add
`.github/workflows/pages.yml`:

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

---

## Add the photos

Drop your files into `assets/img/`:

```
assets/img/portrait.jpg          the circular portrait in About
assets/img/work/01.jpg … 23.jpg  the gallery
```

GitHub → **Add file → Upload files** → drag the `img` folder in → commit.

Until a photo exists the site shows a quiet cream block with a faint HZ monogram in
the same frame, so nothing looks broken while you upload.

**Strip GPS first.** Camera originals carry the coordinates where you stood:

```bash
exiftool -gps:all= -overwrite_original assets/img/work/*.jpg
```

---

## Instagram

Every Instagram link on the site is driven by one constant, at the top of
`assets/js/main.js`:

```js
const INSTAGRAM_HANDLE = 'hz_visuals1';
```

Change it there and the header, mobile menu, hero, footer and booking flow all
follow. The DM link uses `https://ig.me/m/<handle>`, which opens the compose
window directly.

## Booking flow

There is no email form and no phone number — bookings are Instagram DM only.

The composer collects name, session type and date, then copies a ready-to-send
message to the clipboard and opens the DM thread. Instagram doesn't accept
pre-filled text, so the copy step is what makes it work: the visitor pastes and
sends. If the clipboard is blocked it falls back to a visible textarea.

Rates aren't published. The page says "Tell me the date and what you need and I'll
quote you" — add a line like *Games from $150* under the bullet list if you'd
rather give people a number before they message.

---

## Structure

```
index.html              the whole page
assets/
  css/style.css         design tokens + every component
  js/main.js            menu, lightbox, filters, DM composer
  img/
    favicon.svg
    portrait.jpg        (you upload)
    work/01–23.jpg      (you upload)
netlify.toml            deploy config + security headers
robots.txt
sitemap.xml
site.webmanifest
```

## Design tokens

Change the whole site's look from the top of `style.css`:

```css
--ink:    #0b0b09;   /* near-black, the dark surfaces */
--paper:  #f2efe7;   /* warm cream, the light surfaces */
--gold:   #e0bf63;   /* the single accent colour */
--sans:   Inter Tight        /* headings and body */
--serif:  Instrument Serif   /* italic accents */
--mono:   JetBrains Mono     /* small labels only */
```

Type sizes are fluid (`clamp()`), so there's no separate mobile stylesheet.

## Watermarks

Images are watermarked with a **CSS layer**, not baked into the pixels:

- `.wm__tile` — repeating "HZ VISUALS" at 7% opacity across the whole frame
- `.wm__badge` — bottom bar with the wordmark and copyright

Stays sharp at any resolution, and restyling all 23 images means editing one rule.

## Accessibility

- Skip link, semantic landmarks, visible focus rings
- Mobile menu uses `inert` when closed, locks body scroll, returns focus
- Lightbox is a native `<dialog>` — Escape closes it, focus is trapped
- Every animation respects `prefers-reduced-motion`
- Images carry descriptive `alt` text; decorative ones are `aria-hidden`
- Colour contrast meets WCAG AA on both cream and dark surfaces

---

© HZ Visuals · Built by [SmartByte IT](https://smartbyteit.io)
