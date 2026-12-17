# Detour — Website

The official website for **Detour**, Android's smart link chooser and domain router.
It is a free, open-source fork of [LinkSheet](https://github.com/LinkSheet/LinkSheet).

Live site: https://shariqtechie.github.io/Detour-Website/

## What is here

- `index.html` — the whole one-page site.
- `css/styles.css` — the design system, light/dark themes, responsive layout, and motion states.
- `js/main.js` — theme menu (Light, Dark, System), mobile menu, interactive phone preview, screenshot gallery, live GitHub release data, download menu, changelog and version dialogs, FAQ, FAB.
- `js/motion.js` — GSAP + ScrollTrigger + Lenis motion: smooth scroll, hero sequence, scroll reveals, parallax, magnetic buttons, cursor, spotlight cards, counters, marquee.
- `assets/img/` — Detour icon, maintainer avatar, and the seven app screenshots.
- `assets/vendor/` — local copies of GSAP, ScrollTrigger, Lenis, marked, and DOMPurify, so motion and dialogs work without a CDN.

## Highlights

- Light, dark, and system themes. The site follows the device theme on first visit and remembers your choice. All three use Detour's violet, blue, cyan, and amber brand colors.
- A live interactive phone preview with three screens: the chooser bottom sheet, routing rules, and the download picker.
- Twelve feature cards, including a **Beta** card for the upcoming `feature/routing-rules` branch: safe regex host rules, named targets, source-app scoping, fallback browser, and the full-screen rule editor.
- Screenshot carousel with thumbnails, dots, drag/swipe, arrow keys, and a collapse button.
- Download card that reads the newest stable and beta builds straight from the GitHub Releases API, with a menu for all five APK builds.
- Changelog and previous-versions dialogs built from the real release notes.
- Fits phones, tablets, and desktops. Respects `prefers-reduced-motion`.

## Run locally

No build step is needed.

```bash
python -m http.server 4173 --bind 127.0.0.1
```

Then open http://127.0.0.1:4173/.

## Update the site

- Text lives in `index.html`.
- Colors and spacing are tokens at the top of `css/styles.css`.
- Release data is fetched at page load. If GitHub is unavailable, the site falls back to the last built-in release data in `js/main.js`.

## License

The website code is part of the Detour project. Detour's app code is licensed under the LinkSheet Public License (LPL), and its string resources are licensed under GPL-3.0. Detour is an independent fork and is not affiliated with LinkSheet or its maintainers.
