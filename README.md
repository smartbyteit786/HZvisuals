# HZ Visuals

Portfolio site for Humza — Tampa basketball, macaw portraits and city photography.
Bookings go through Instagram DM.

Vanilla HTML/CSS/JS. No framework, no build step, no dependencies.

---

## Deploy

The repo is private, so GitHub Pages isn't available on the free tier. Use Netlify.

1. Go to **netlify.com** and sign up with GitHub
2. **Add new site → Import an existing project → GitHub**
3. Authorise Netlify, then pick **HZvisuals**
4. Leave build command and publish directory blank — the `netlify.toml` in this
   repo already sets both. Click **Deploy**
5. Live at `something.netlify.app`. Rename it under **Domain settings**

Every push to `main` redeploys automatically after that.

A `netlify.toml` is committed with security headers and a one-year immutable
cache on `/assets/*`, so there's nothing to configure.

### Custom domain

**Domain settings → Add custom domain**, then add the CNAME or A record Netlify
gives you at your registrar. Once live, update `canonical` and `og:url` in
`index.html` and `Sitemap:` in `robots.txt`.

---

## Images

The gallery is **eight frames** plus the About portrait. Each is captioned
against what is actually in the photograph, and every one carries the CSS
watermark layer.

Images currently load from remote URLs. Eight originals are also committed in
`assets/img/` under their camera names:

```
IMG_0075, 0109, 0326, 0373, 1117, 4424, 4447, 4526  (…Large.jpeg)
```

To switch any slot to the local copy, change its `src` in `index.html` to
`assets/img/IMG_1117%20Large.jpeg` (spaces percent-encoded). Once the mapping
between filename and photograph is confirmed, doing this for all eight removes
the dependency on external links.

**Strip GPS before publishing camera originals:**

```bash
exiftool -gps:all= -overwrite_original assets/img/*.jpeg
```

---

## Instagram

Every Instagram link is driven by one constant, at the top of `assets/js/main.js`:

```js
const INSTAGRAM_HANDLE = 'hz_visuals1';
```

Change it there and the header, mobile menu, hero, footer and booking flow all
follow. Each link also carries a hard-coded `href` as a no-JS fallback, so
update those too if the handle changes.

## Booking flow

No email form, no phone number — Instagram DM only.

The composer collects name, session type and date, copies a ready-to-send
message to the clipboard and opens the DM thread. Instagram doesn't accept
pre-filled text, so the copy step is what makes it work: the visitor pastes and
sends. If the clipboard is blocked it falls back to a visible textarea, and if
the popup is blocked the hint keeps the manual URL.

Rates aren't published. Add a line like *Games from $150* under the bullet list
if you'd rather give people a number before they message.

---

## Structure

```
index.html              the whole page
assets/
  css/style.css         design tokens + every component
  js/main.js            menu, lightbox, filters, DM composer
  img/
    favicon.svg
    IMG_*.jpeg          eight originals, currently unused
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

Stays sharp at any resolution, and restyling all eight images means editing one
rule. The copyright year is set from the clock in `main.js`, so it never goes
stale. To change the text, edit the SVG data-URI inside `.wm__tile`.

## Accessibility

- Skip link, semantic landmarks, visible focus rings
- Mobile menu uses `inert` when closed, locks body scroll, returns focus
- Lightbox is a native `<dialog>` — Escape closes it, focus is trapped
- Every animation respects `prefers-reduced-motion`
- Images carry descriptive `alt` text; decorative ones are `aria-hidden`
- Nav stays visible with JavaScript disabled
- Colour contrast meets WCAG AA on both cream and dark surfaces

## Browser support

Evergreen browsers. Uses `dialog`, `inert`, `aspect-ratio`, `clamp()` and
`IntersectionObserver` — all baseline since 2022.

---

© HZ Visuals · Built by [SmartByte IT](https://smartbyteit.io)
