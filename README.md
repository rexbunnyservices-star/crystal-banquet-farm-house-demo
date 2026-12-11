# THE CRYSTAL BANQUET AND FARM house — demo website

A zero-dependency, responsive, SEO-ready single-page **Indian-wedding** website matching the venue’s public listing. No build step, external scripts, external fonts, tracking, or frameworks.

## Preview locally

```sh
python -m http.server 8000
```

Open `http://localhost:8000`.

## Verified source details

Public Google Maps listing checked on 2026-12-10:

- **Name:** THE CRYSTAL BANQUET AND FARM house
- **Category:** Banquet hall
- **Rating:** 3.9 from 450 Google reviews
- **Photos:** 316 on Google Maps
- **Description:** Spacious wedding venue and banquet hall featuring extensive lawns and catering services for large gatherings.
- **Address:** JFX9+QXM, NH-24, opp. Pawan hundai, Shahpur, Shahpur Bamheta, Ghaziabad, Uttar Pradesh 201002
- **Phone:** 088600 78231
- **Hours:** Open 24 hours
- **Coordinates:** 28.6490008, 77.4699288
- **Existing website on listing:** `robustgroup.org` (publicly showing a “coming soon” page when checked)
- **Review excerpts shown in demo:** verbatim snippets attributed to Amit Kr. Jha, Prashant Nigam, Saleem Saifi, and Sachin Tomar from public Google reviews
- **Considerations found in reviews:** ample/large-gathering lawn space, decoration, arrangements, food/service; some guests mention tricky parking/steep access; a reviewer mentions 500+ in the lawn; exact capacity and parking need venue confirmation.

Google Maps source:
https://www.google.com/maps/place/THE+CRYSTAL+BANQUET+AND+FARM+house/@28.6490008,77.4699288,17z/data=!3m1!4b1!4m6!3m5!1s0x390cf1ff86df86a3:0x57f7bbc94fca5e7d!8m2!3d28.6490008!4d77.4699288!16s%2Fg%2F11c206kppg

## Not verified / intentionally not invented

No pricing, package inclusion, menu, dietary options, exact room capacity, outside-catering rule, accommodation, AC guarantee, parking guarantee, shuttle, accessibility certification, or booking workflow is asserted. Event types such as weddings and marriage parties reflect public listing/review language; confirm them with the venue.

## Photos

Real venue photos exposed on the public Google Maps listing. The hero uses a real venue photo; additional lazy-loaded gallery photos are included. The selected hero source is 1920×1080; delivery derivatives are optimized WebP/JPEG. The hero and real-photo gallery were locally refined with contrast, brightness, color, sharpening, and unsharp-mask adjustments; no generative changes were made. Original, unrefined derivatives are retained. Photo captions avoid claiming which area each image shows when that is not verified. An original, clearly labeled inspired SVG artwork provides a non-photographic styling direction; it does not imply included décor or a photograph of this venue.

**Gemini API image generation/editing was attempted** with `gemini-2.5-flash-image`, but the Gemini API returned `429 RESOURCE_EXHAUSTED` because image-model quota was exhausted; no Gemini-generated output is used. Local refinement is not represented as Gemini output. This note does not mean no Gemini API key exists—it means image-generation requests were rejected by quota.

**Before commercial/public production reuse, obtain permission/license from the venue or photographer.** Google Maps itself states that images may be subject to copyright. This demo is not a determination of image-license rights. The highest-resolution versions served by Google Maps do not by themselves grant permission.

## Performance & accessibility choices

- Static HTML, one small deferred JavaScript enhancement for mobile navigation, one CSS file.
- No third-party runtime requests; map opens separately in Google Maps.
- Optimized WebP hero/gallery images; original JPEG hero fallback.
- Explicit image dimensions, mobile hero derivative, `fetchpriority`, lazy-loaded gallery images.
- Responsive layouts, readable contrast, keyboard focus styles, skip link, native `<details>`, semantic landmarks, reduced-motion support.
- Canonical URL, meta descriptions, Open Graph/Twitter cards, JSON-LD `EventVenue`, robots, sitemap, 404 page.
- Minimal Indian-wedding palette: warm white, charcoal, ruby red, coral, ivory, and plum; no gold accents.

### Checks (2026-12-10)

- `html-validate`: passed.
- Browser checks: hero, gallery, venue-view, poster, logo, Call, Book property, and Hindi/English toggle loaded/rendered; no console errors; no horizontal overflow; mobile navigation toggles; canonical, JSON-LD, and key content verified.
- Explicit responsive matrix passed at 320, 375, 390, 430, 768, 1024, and 1440 px; no horizontal overflow, all images loaded, and header actions remained visible.
- **Deployed GitHub Pages Lighthouse mobile run: Performance 100 · Accessibility 100 · Best Practices 100 · SEO 100.**
- Deployed metrics: FCP 1.2 s · LCP 1.6 s · CLS 0 · TBT 20 ms · speed index 1.9 s · total transferred 110 KiB (initial viewport; lazy-loaded content varies).
- Local Lighthouse baseline: Performance 100 · Accessibility 100 · Best Practices 100 · SEO 100.

## Deploy to GitHub Pages

Create an empty repository named `crystal-banquet-farm-house-demo`, then:

```sh
git init
git add .
git commit -m "feat: add crystal banquet venue website"
git remote add origin https://github.com/rexbunnyservices-star/crystal-banquet-farm-house-demo.git
git push -u origin main
gh api -X POST repos/rexbunnyservices-star/crystal-banquet-farm-house-demo/pages -f source[branch]=main -f source[path]=/
```

Published URL: `https://rexbunnyservices-star.github.io/crystal-banquet-farm-house-demo/`

Replace canonical/Open Graph/sitemap URLs if publishing under a different repository, organization, custom domain, or `robustgroup.org`.
