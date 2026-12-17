# Detour — Website

The official website for **Detour**, Android's smart link chooser and domain router.
Detour is a free, open-source fork of [LinkSheet](https://github.com/LinkSheet/LinkSheet).

[![Live site](https://img.shields.io/badge/live-shariqtechie.github.io%2FDetour--Website-5A4CF5)](https://shariqtechie.github.io/Detour-Website/)
[![License: GPL-3.0](https://img.shields.io/badge/license-GPL--3.0-3D8AEC)](LICENSE)
[![App repo](https://img.shields.io/badge/app-Shariqtechie%2FDetour-20C6E3)](https://github.com/Shariqtechie/Detour)

- **Live site:** https://shariqtechie.github.io/Detour-Website/
- **App source:** https://github.com/Shariqtechie/Detour
- **Releases:** https://github.com/Shariqtechie/Detour/releases

## What this repo is

This repo holds the static marketing site for Detour: one HTML page that presents the app, previews its screens, reads live release data from GitHub, and links to the APK downloads. There is no framework, no bundler, and no build step. Open the files and they run.

## Highlights

- **Theme system.** Light, Dark, and System themes. The first visit follows the device theme, and the choice is saved in `localStorage` under `detour-theme`. All themes use Detour's violet, blue, cyan, and amber brand colors.
- **Interactive phone preview.** A hero mockup with three switchable screens: the chooser bottom sheet, routing rules, and the download picker. The whole mockup changes colors with the theme.
- **Feature grid.** Twelve cards cover domain rules, download manager picking, privacy, link cleaning, short-link redirects, and the **Beta** routing-rules card (safe regex host rules, named targets, source-app scoping, fallback browser, full-screen rule editor).
- **Screenshot carousel.** Seven app screenshots with thumbnails, dots, swipe/drag, arrow keys, and a collapse button.
- **Live download card.** Reads the newest stable and beta builds from the GitHub Releases API and offers a menu for all five APK builds.
- **Changelog and previous versions.** Dialogs built from real release notes, rendered safely with marked and DOMPurify.
- **Motion.** GSAP + ScrollTrigger + Lenis for the hero sequence, scroll reveals, parallax, magnetic buttons, custom cursor, spotlight cards, counters, and a scrolling marquee.
- **Responsive and accessible.** Works on phones, tablets, and desktops. Respects `prefers-reduced-motion`. Skip link, focus styles, ARIA labels, and keyboard support for menus and dialogs.

## Tech stack

| Layer | Tool | Notes |
| --- | --- | --- |
| Markup | HTML5 | Single page in `index.html` |
| Styles | Plain CSS | Custom properties for tokens, no preprocessor |
| Scripts | Vanilla JavaScript | No framework, no bundler |
| Motion | [GSAP](https://gsap.com/) 3.12.5 + ScrollTrigger | Vendored in `assets/vendor/` |
| Smooth scroll | [Lenis](https://github.com/darkroomengineering/lenis) 1.1.20 | Disabled for reduced motion |
| Markdown | [marked](https://github.com/markedjs/marked) 12.0.2 | Vendored, used for release notes |
| Sanitizer | [DOMPurify](https://github.com/cure53/DOMPurify) 3.1.6 | Vendored, used for release notes |
| Fonts | Google Fonts | Roboto Flex and Material Symbols |
| Hosting | GitHub Pages | Deploys from `main` |

All vendor files are stored locally, so the site does not need a CDN.

## Project structure

```text
Detour-Website/
├── index.html              # The whole one-page site
├── css/
│   └── styles.css          # Design tokens, themes, layout, motion states
├── js/
│   ├── main.js             # Theme, menus, preview, gallery, releases, dialogs, FAQ, FAB
│   └── motion.js           # GSAP + ScrollTrigger + Lenis animations
├── assets/
│   ├── icons/              # Favicon
│   ├── img/                # App icon, maintainer avatar, seven screenshots
│   └── vendor/             # GSAP, ScrollTrigger, Lenis, marked, DOMPurify
├── LICENSE                 # GNU General Public License v3.0
├── .nojekyll               # Tells GitHub Pages to serve files as-is
└── README.md
```

## Run locally

No build step is needed. Serve the folder with any static file server:

```bash
python -m http.server 4173 --bind 127.0.0.1
```

Then open http://127.0.0.1:4173/.

Any other static server works too, for example `npx serve .`.

## Make changes

- **Text and sections** live in `index.html`.
- **Colors, spacing, and theme tokens** are CSS custom properties at the top of `css/styles.css`, with light overrides under `:root.light-mode`.
- **Interactive behavior** lives in `js/main.js`. Release data is fetched from the GitHub API at page load; if GitHub is unavailable, the site falls back to the built-in release data in that file.
- **Animations** live in `js/motion.js`. Add `data-reveal`, `data-motion-text`, `data-parallax-layer`, or other `data-*` hooks described at the top of the file.
- **Screenshots** go in `assets/img/` and are listed in the carousel and rail in `index.html`.

## Deploy

The site is published with GitHub Pages from the `main` branch root. Push to `main` and Pages rebuilds the live site in a minute or two. No workflow or action is needed.

## License

The website code in this repository — `index.html`, `css/`, `js/`, and the site's own assets — is licensed under the **GNU General Public License v3.0**. See [LICENSE](LICENSE) for the full text.

You may use, study, share, and change this code, but any distributed work built from it must also be released under GPL-3.0 and keep the same license terms.

Notes:

- Third-party libraries in `assets/vendor/` (GSAP and ScrollTrigger, Lenis, marked, DOMPurify) keep their own licenses and are not covered by this repo's GPL-3.0 license.
- The Detour **Android app** is a separate project and keeps its own license. Its app code is under the LinkSheet Public License (LPL), and its string resources are under GPL-3.0.
- Detour is an independent fork and is not affiliated with LinkSheet or its maintainers.
