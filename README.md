# Detour — Website

The official website for **Detour**, Android's smart link chooser and domain router.
Detour is a free, open-source fork of [LinkSheet](https://github.com/LinkSheet/LinkSheet).

[![Live site](https://img.shields.io/badge/live-detourapp.pages.dev-5A4CF5)](https://detourapp.pages.dev/)
[![License: GPL-3.0](https://img.shields.io/badge/license-GPL--3.0-3D8AEC)](LICENSE)
[![App repo](https://img.shields.io/badge/app-Shariqtechie%2FDetour-20C6E3)](https://github.com/Shariqtechie/Detour)

- **Live site:** https://detourapp.pages.dev/ (Cloudflare Pages, auto-deployed from `main`)
- **App source:** https://github.com/Shariqtechie/Detour
- **Releases:** https://github.com/Shariqtechie/Detour/releases

## What this repo is

This repo holds the static marketing site for Detour: one main HTML page that presents the app, previews its screens, reads live release data from GitHub, and links to the APK downloads, plus three guide pages. There is no framework, no bundler, and no build step. Open the files and they run.

## Highlights

- **Theme system.** Light, Dark, and System themes. The first visit follows the device theme, and the choice is saved in `localStorage` under `detour-theme`. All themes use Detour's violet, blue, cyan, and amber brand colors.
- **Interactive phone preview.** A hero mockup with three switchable screens: the chooser bottom sheet, routing rules, and the download picker. The whole mockup changes colors with the theme.
- **Feature grid.** Thirteen cards cover domain rules, download manager picking, privacy, link cleaning, the Instagram share-link cleaner, link editing and undo, the in-app updater, and the **Experimental** routing-rules card (safe regex host rules, named targets, source-app scoping, fallback browser).
- **Screenshot carousel.** Seven app screenshots with thumbnails, dots, swipe/drag, arrow keys, and a collapse button.
- **Live download card.** Reads the newest stable and beta builds from the GitHub Releases API and offers a menu for all five APK builds.
- **Changelog and previous versions.** Dialogs built from real release notes, rendered safely with marked and DOMPurify.
- **Motion.** GSAP + ScrollTrigger + Lenis for the hero sequence, scroll reveals, parallax, magnetic buttons, custom cursor, spotlight cards, counters, and a scrolling marquee.
- **Responsive and accessible.** Works on phones, tablets, and desktops. Respects `prefers-reduced-motion`. Skip link, focus styles, ARIA labels, and keyboard support for menus and dialogs.
- **Search and sharing.** Canonical URL, Open Graph and Twitter tags, a 1200×630 share image, JSON-LD structured data, `robots.txt`, `sitemap.xml`, web manifest, icons, and a branded 404 page.
- **Guide pages.** Plain static pages for choosing an app for links, sending downloads to a download manager, and Detour vs LinkSheet. They reuse the homepage shell: nav, mobile menu, theme menu, footer, background shapes, cards, buttons, download card and the same motion hooks. The 404 page uses that shell too.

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
| Fonts | Self-hosted | Roboto Flex and a Material Symbols subset in `assets/fonts/` (no Google Fonts request) |
| Hosting | Cloudflare Pages | Auto-deploys on push to `main` |

All vendor files are stored locally, so the site does not need a CDN.

## Project structure

```text
Detour-Website/
├── index.html                                  # Main one-page site
├── choose-app-to-open-links-android.html       # Guide: pick the app that opens a link
├── download-manager-links-android.html         # Guide: send downloads to 1DM, ADM or FDM
├── detour-vs-linksheet.html                    # Guide: Detour vs LinkSheet
├── 404.html                                    # Branded not-found page
├── robots.txt                                  # Crawl rules and sitemap link
├── sitemap.xml                                 # Indexable pages
├── site.webmanifest                            # Web app manifest
├── favicon.ico                                 # 48×48 favicon
├── _headers                                    # Cloudflare Pages headers
├── css/
│   └── styles.css                              # Design tokens, themes, layout, motion states, content pages
├── js/
│   ├── main.js                                 # Theme, menus, preview, gallery, releases, dialogs, FAQ, FAB
│   └── motion.js                               # GSAP + ScrollTrigger + Lenis animations
├── assets/
│   ├── fonts/                                  # Self-hosted Roboto Flex and Material Symbols subset (woff2)
│   ├── icons/                                  # Favicon SVG
│   ├── img/                                    # App icons, share image, maintainer avatar, seven screenshots (WebP + thumbnails)
│   └── vendor/                                 # GSAP, ScrollTrigger, Lenis, marked, DOMPurify
├── LICENSE                                     # GNU General Public License v3.0
└── README.md
```

Guide pages use extensionless URLs on Cloudflare Pages (for example `/detour-vs-linksheet` serves `detour-vs-linksheet.html`). Links, canonicals and the sitemap use those extensionless paths.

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
- **Screenshots** go in `assets/img/` as WebP. Each one has a 621×1344 full image and a 108×234 `-thumb.webp` for the rail. Update `index.html`, `sitemap.xml` and the guide pages when you add or rename a page.
- **SEO files** live at the repo root: `robots.txt`, `sitemap.xml`, `site.webmanifest`, `favicon.ico`, `_headers` and `404.html`. Update the `<lastmod>` date in `sitemap.xml` when a page changes.

## Deploy

The site is published with Cloudflare Pages. Push to `main` and Cloudflare rebuilds the live site automatically. No workflow or action is needed.

## License

The website code in this repository — `index.html`, `css/`, `js/`, and the site's own assets — is licensed under the **GNU General Public License v3.0**. See [LICENSE](LICENSE) for the full text.

You may use, study, share, and change this code, but any distributed work built from it must also be released under GPL-3.0 and keep the same license terms.

Notes:

- Third-party libraries in `assets/vendor/` (GSAP and ScrollTrigger, Lenis, marked, DOMPurify) keep their own licenses and are not covered by this repo's GPL-3.0 license.
- The Detour **Android app** is a separate project and keeps its own license. Its app code is under the LinkSheet Public License (LPL), and its string resources are under GPL-3.0.
- Detour is an independent fork and is not affiliated with LinkSheet or its maintainers.
