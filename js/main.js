/* ══════════════════════════════════════════════════════════
   Detour — site interactions
   Theme · nav · hero preview · gallery · releases · dialogs
   ══════════════════════════════════════════════════════════ */
(() => {
  'use strict';

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const REPO = 'Shariqtechie/Detour';
  const GITHUB = 'https://github.com/' + REPO;
  const ARCHES = ['arm64-v8a', 'armeabi-v7a', 'x86_64', 'x86', 'universal'];
  const ARCH_NOTE = {
    'arm64-v8a': 'most phones',
    'armeabi-v7a': 'old 32-bit phones',
    'x86_64': 'emulators & Chromebooks',
    'x86': 'old x86 emulators',
    'universal': 'works everywhere'
  };

  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const fmtDate = (iso) => {
    const d = new Date(iso);
    if (isNaN(d.getTime())) return '';
    return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
  };
  const fmtBytes = (n) => {
    if (!n || isNaN(n)) return '';
    return (n / 1048576).toFixed(1).replace(/\.0$/, '') + ' MB';
  };

  const refreshLayout = () => window.dispatchEvent(new CustomEvent('detour:layout'));

  /* ───────────── Toast ───────────── */
  const toast = $('#toast');
  let toastTimer = null;
  function showToast(msg) {
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.add('is-on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('is-on'), 2300);
  }

  /* ───────────── Theme (Light / Dark / System) ───────────── */
  const THEME_KEY = 'detour-theme';
  const THEME_VALUES = ['light', 'dark', 'system'];
  const THEME_ICON = { light: 'light_mode', dark: 'dark_mode', system: 'brightness_auto' };
  const THEME_LABEL = { light: 'Light', dark: 'Dark', system: 'System' };
  const mqlLight = window.matchMedia ? window.matchMedia('(prefers-color-scheme: light)') : null;
  const themeBtn = $('#theme-menu-btn');
  const themeMenu = $('#theme-menu');
  const themeIcon = $('#theme-icon');
  const metaTheme = $('meta[name="theme-color"]');
  const rootEl = document.documentElement;

  function getThemePref() {
    const attr = rootEl.getAttribute('data-theme-pref');
    return THEME_VALUES.includes(attr) ? attr : 'system';
  }

  function syncTheme() {
    const pref = getThemePref();
    const light = rootEl.classList.contains('light-mode');
    if (themeIcon) themeIcon.textContent = THEME_ICON[pref];
    if (themeBtn) {
      themeBtn.setAttribute('aria-label', 'Theme: ' + THEME_LABEL[pref]);
      themeBtn.setAttribute('title', 'Theme: ' + THEME_LABEL[pref]);
    }
    if (themeMenu) {
      $$('.theme-option', themeMenu).forEach((b) => {
        const on = b.dataset.themeValue === pref;
        b.classList.toggle('is-active', on);
        b.setAttribute('aria-checked', String(on));
      });
    }
    if (metaTheme) metaTheme.setAttribute('content', light ? '#F3F4FD' : '#070A18');
  }

  function applyTheme(pref, persist) {
    if (!THEME_VALUES.includes(pref)) pref = 'system';
    const light = pref === 'light' || (pref === 'system' && !!(mqlLight && mqlLight.matches));
    rootEl.classList.toggle('light-mode', light);
    rootEl.setAttribute('data-theme-pref', pref);
    if (persist) { try { localStorage.setItem(THEME_KEY, pref); } catch (e) {} }
    syncTheme();
  }

  function setThemeMenu(open) {
    if (!themeBtn || !themeMenu) return;
    themeMenu.hidden = !open;
    themeBtn.setAttribute('aria-expanded', String(open));
    if (open) {
      const current = $('.theme-option.is-active', themeMenu) || $('.theme-option', themeMenu);
      if (current) current.focus({ preventScroll: true });
    }
  }

  if (themeBtn && themeMenu) {
    themeBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      setThemeMenu(themeMenu.hidden);
    });
    themeMenu.addEventListener('click', (e) => {
      const opt = e.target.closest('[data-theme-value]');
      if (!opt) return;
      applyTheme(opt.dataset.themeValue, true);
      setThemeMenu(false);
      themeBtn.focus({ preventScroll: true });
    });
    themeMenu.addEventListener('keydown', (e) => {
      if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
      const opts = $$('.theme-option', themeMenu);
      const i = opts.indexOf(document.activeElement);
      if (i === -1) return;
      e.preventDefault();
      opts[(i + (e.key === 'ArrowDown' ? 1 : -1) + opts.length) % opts.length].focus();
    });
    document.addEventListener('click', (e) => {
      if (!themeMenu.hidden && !e.target.closest('.theme-switch')) setThemeMenu(false);
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !themeMenu.hidden) {
        setThemeMenu(false);
        themeBtn.focus({ preventScroll: true });
      }
    });
  }

  // Follow the device theme live while "System" is selected.
  if (mqlLight) {
    const onSystemChange = () => { if (getThemePref() === 'system') applyTheme('system', false); };
    if (mqlLight.addEventListener) mqlLight.addEventListener('change', onSystemChange);
    else if (mqlLight.addListener) mqlLight.addListener(onSystemChange);
  }
  syncTheme();

  /* ───────────── Mobile nav ───────────── */
  const navToggle = $('#nav-toggle');
  const mobileMenu = $('#mobile-menu');
  function setMenu(open) {
    if (!navToggle || !mobileMenu) return;
    navToggle.setAttribute('aria-expanded', String(open));
    navToggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    mobileMenu.hidden = !open;
  }
  if (navToggle && mobileMenu) {
    navToggle.addEventListener('click', (e) => {
      e.stopPropagation();
      setThemeMenu(false);
      setMenu(mobileMenu.hidden);
    });
    mobileMenu.addEventListener('click', (e) => {
      if (e.target.closest('a')) setMenu(false);
    });
    document.addEventListener('click', (e) => {
      if (!mobileMenu.hidden && !e.target.closest('.nav-wrap')) setMenu(false);
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') setMenu(false);
    });
    window.addEventListener('resize', () => { if (window.innerWidth >= 880) setMenu(false); });
  }

  /* ───────────── Hero preview ───────────── */
  const stageTabs = $$('.stage-tab');
  const panes = $$('.pane');
  function setPane(name) {
    stageTabs.forEach((b) => {
      const on = b.dataset.paneTarget === name;
      b.classList.toggle('is-active', on);
      b.setAttribute('aria-selected', String(on));
    });
    panes.forEach((p) => p.classList.toggle('is-active', p.dataset.pane === name));
  }
  stageTabs.forEach((b) => b.addEventListener('click', () => setPane(b.dataset.paneTarget)));

  const heroSheet = $('[data-pane="sheet"] .sheet');
  const pickedApp = $('#picked-app');
  const pickedHint = $('#picked-hint');
  const sheetAgain = $('#sheet-again');
  $$('[data-pane="sheet"] .sheet-row--pick').forEach((row) => {
    row.addEventListener('click', () => {
      if (pickedApp) pickedApp.textContent = 'Opened in ' + row.dataset.pick;
      if (pickedHint) pickedHint.textContent = row.dataset.hint || 'Just once';
      if (heroSheet) heroSheet.classList.add('is-done');
    });
  });
  if (sheetAgain) {
    sheetAgain.addEventListener('click', () => {
      if (heroSheet) heroSheet.classList.remove('is-done');
    });
  }

  /* ───────────── Gallery ───────────── */
  const gallery = (() => {
    const track = $('#shots-track');
    const viewport = $('#shots-viewport');
    if (!track || !viewport) return null;
    const slides = $$('.shot-slide', track);
    const previews = $$('.shot-preview');
    const dotsWrap = $('#shots-dots');
    const titleEl = $('#shot-title');
    const descEl = $('#shot-desc');
    const indexEl = $('#shot-index');
    const prev = $('#shots-prev');
    const next = $('#shots-next');
    const content = $('#shots-content');
    const toggle = $('#shots-toggle');
    const rail = $('.shots-rail');
    let current = 0;

    if (dotsWrap) {
      dotsWrap.innerHTML = slides.map((_, i) => `<button type="button" class="shot-dot${i === 0 ? ' is-active' : ''}" role="tab" aria-selected="${i === 0}" aria-label="Screenshot ${i + 1}" data-shot="${i}">${String(i + 1).padStart(2, '0')}</button>`).join('');
    }
    const dots = dotsWrap ? $$('.shot-dot', dotsWrap) : [];

    function goTo(i, opts = {}) {
      current = (i + slides.length) % slides.length;
      track.style.transform = `translate3d(${-current * 100}%, 0, 0)`;
      const slide = slides[current];
      if (titleEl) titleEl.textContent = slide.dataset.title || '';
      if (descEl) descEl.textContent = slide.dataset.desc || '';
      if (indexEl) indexEl.textContent = String(current + 1).padStart(2, '0');
      dots.forEach((d, n) => {
        d.classList.toggle('is-active', n === current);
        d.setAttribute('aria-selected', String(n === current));
      });
      previews.forEach((p, n) => p.classList.toggle('is-active', n === current));
      const activePreview = previews[current];
      if (activePreview && rail && !opts.silent) {
        if (window.matchMedia('(max-width: 767px)').matches) {
          rail.scrollTo({ left: activePreview.offsetLeft - 12, behavior: 'smooth' });
        } else {
          const top = activePreview.offsetTop - rail.offsetTop;
          if (top < rail.scrollTop || top + activePreview.offsetHeight > rail.scrollTop + rail.clientHeight) {
            rail.scrollTo({ top: Math.max(0, top - 8), behavior: 'smooth' });
          }
        }
      }
    }

    prev && prev.addEventListener('click', () => goTo(current - 1));
    next && next.addEventListener('click', () => goTo(current + 1));
    dotsWrap && dotsWrap.addEventListener('click', (e) => {
      const d = e.target.closest('[data-shot]');
      if (d) goTo(Number(d.dataset.shot));
    });
    previews.forEach((p) => p.addEventListener('click', () => goTo(Number(p.dataset.shot))));

    // Keyboard
    const stage = $('.shots-stage');
    if (stage) {
      stage.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowLeft') { e.preventDefault(); goTo(current - 1); }
        if (e.key === 'ArrowRight') { e.preventDefault(); goTo(current + 1); }
      });
    }

    // Drag / swipe
    let startX = null, startY = null, dragging = false, moved = false;
    viewport.addEventListener('pointerdown', (e) => {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      startX = e.clientX; startY = e.clientY; dragging = true; moved = false;
      viewport.classList.add('is-dragging');
    });
    viewport.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      if (Math.abs(e.clientX - startX) > 8 && Math.abs(e.clientX - startX) > Math.abs(e.clientY - startY)) moved = true;
    });
    function endDrag(e) {
      if (!dragging) return;
      dragging = false;
      viewport.classList.remove('is-dragging');
      if (startX == null) return;
      const dx = e.clientX - startX;
      const dy = e.clientY - startY;
      if (moved && Math.abs(dx) > 42 && Math.abs(dx) > Math.abs(dy)) goTo(current + (dx < 0 ? 1 : -1));
      startX = null; startY = null;
    }
    viewport.addEventListener('pointerup', endDrag);
    viewport.addEventListener('pointercancel', endDrag);
    viewport.addEventListener('pointerleave', (e) => { if (dragging) endDrag(e); });
    viewport.addEventListener('dragstart', (e) => e.preventDefault());

    // Collapse
    if (toggle && content) {
      toggle.addEventListener('click', () => {
        const collapsed = content.classList.toggle('is-collapsed');
        toggle.setAttribute('aria-expanded', String(!collapsed));
        toggle.setAttribute('aria-label', collapsed ? 'Expand screenshots' : 'Collapse screenshots');
        setTimeout(refreshLayout, 120);
        setTimeout(refreshLayout, 650);
      });
    }

    goTo(0, { silent: true });
    return { goTo };
  })();

  /* ───────────── FAQ: one open at a time ───────────── */
  const faqItems = $$('.faq-item');
  faqItems.forEach((item) => {
    item.addEventListener('toggle', () => {
      if (item.open) faqItems.forEach((other) => { if (other !== item) other.open = false; });
    });
  });

  /* ───────────── Releases + downloads ───────────── */
  const FALLBACK_STABLE = {
    tag_name: 'v0.2.5',
    name: 'Detour v0.2.5',
    prerelease: false,
    published_at: '2026-12-20T18:25:16Z',
    html_url: GITHUB + '/releases/tag/v0.2.5',
    body: "## [0.2.5] - 2026-12-20\n\n### Added\n- Link editing: tap the pencil or the URL in the sheet to edit the link in a popup. Works in portrait and landscape.\n- Undo for link changes: the \"Show undo button\" master switch and the undo controls for each feature are in Settings > Bottom sheet. Undo restores the original link.\n- Instagram share-link cleaner: off by default in ClearURLs settings. It resolves share links to their canonical post or reel.\n- In-app updater: stable and beta channels, background check, notifications, an update sheet, resumable downloads, and checksum and signature checks.\n- Beta builds are published as pre-releases. At most 3 beta builds are kept.\n- New setting: show or hide the \"Open with\" header in the bottom sheet.\n- New setting \"Close with one back gesture\": one back press closes the sheet at any height. Off by default, so back still shrinks the sheet first.\n- New setting: every action bar button can hide its label under Settings > Bottom sheet > Action bar > Button labels. Labels stay on by default, and screen readers still announce each button.\n- Routing rules (experimental): turn on \"Enable new domain rules\" in Settings > Advanced > Experiments to show the Domain rules screen.\n  - Per-host rules apply reliably even when a default browser is selected. A matching rule still opens its app directly.\n  - Rules have a kind, an optional source app, and optional named targets that several hosts can share. Existing rules are read as before.\n  - A fallback browser can be set for a rule whose app is gone or cannot open the link.\n  - A rule can match the host with a regex, for example `^(.+\\.)?example\\.com$`. Only patterns that are safe to match are accepted.\n  - Named targets can be added, renamed, re-pointed, and deleted from the rules screen. Every host that uses a target follows its current app.\n  - Rules can be scoped to the app that sent the link. Links from an unknown app match only unscoped rules.\n\n### Improved\n- The sheet shows the app list at once. The link preview and the Download button fill in the background.\n- The Download button shows a spinner while the download check runs, and shows up as soon as the check is done.\n- A download check for the same link is remembered for five minutes, so the server is not asked again. A failed check is tried again.\n- The \"Open unruled links directly\" setting now uses the fallback browser for links that no rule matches.\n- The ClearURLs settings page now separates \"Use ClearURLs\" and \"Clean Instagram share links\" with an Options header.\n- Downloader settings grey out when the main downloader toggle is off.\n- The \"ignore accidental taps\" experiment is now off by default.\n- The log is written to disk while the app runs, so it survives a crash or a restart. \"Disable log persistence\" in Settings > Privacy stops this.\n- The duplicate Downloader entry was removed from Bottom sheet > Action bar. The downloader now lives only in Settings > Links.\n\n### Fixed\n- On tablets, the bottom sheet no longer keeps its old height or stops responding to taps after its content grows, for example when the link preview or download check loads.\n- Taps on the sheet are no longer swallowed while it animates.\n- Apps that other apps are not allowed to launch are no longer listed. This removes the duplicate entry that crashed when tapped.\n- A crash when opening Settings > About.\n- Crash reports now keep the stack trace, so a shared log shows what actually went wrong.\n- Links opened from an in-app browser tab keep the calling app's extras when Detour hands them to a browser. Sign-in links like Samsung Account's are no longer stripped of their parameters.\n- Apps no longer show twice in the sheet for downloadable links.\n- Detour no longer appears twice in the Android chooser for the same link. The two overlapping link handlers are now one.\n- A crash when an app was installed or removed while Detour was running on Android 14 and newer.",
    assets: ARCHES.map((a) => ({
      name: `detour-${a}-v0.2.5.apk`,
      browser_download_url: `${GITHUB}/releases/download/v0.2.5/detour-${a}-v0.2.5.apk`
    }))
  };
  const FALLBACK_BETA = {
    tag_name: 'ci-00027',
    name: 'Detour beta ci-00027',
    prerelease: true,
    published_at: '2026-12-16T09:01:24Z',
    html_url: GITHUB + '/releases/tag/ci-00027',
    body: "## Detour beta ci-00027\n\nBeta build based on v0.2.0. May be unstable.\n\n### Routing rules beta\n- **Safe regex host rules:** validated so a pattern can never freeze the sheet.\n- **Named targets:** share one target across several rules and re-point them all at once.\n- **Source-app scoping:** apply a rule only to links sent from a chosen app.\n- **Fallback browser:** used when a matching rule's target app is unavailable.\n- **Open unruled links directly:** send unruled web links to the fallback browser, skipping the sheet. Off by default.\n- **Full-screen rule editor:** rule type, pattern, target, and source app get room to breathe.\n- Routing rules now apply reliably even when a specific default browser is selected.\n\n### Also in this beta\n- Link editing in a popup, with an undo capsule.\n- In-app updater with stable and beta channels, resumable downloads, and signature checks.\n- One-back close option for the sheet.\n- Faster sheet: the app list shows immediately while the link preview and download check load in the background.",
    assets: ARCHES.map((a) => ({
      name: `detour-${a}-ci-00027.apk`,
      browser_download_url: `${GITHUB}/releases/download/ci-00027/detour-${a}-ci-00027.apk`,
      size: a === 'universal' ? 24500000 : 14000000
    }))
  };

  const state = {
    releases: [FALLBACK_STABLE, FALLBACK_BETA],
    stable: FALLBACK_STABLE,
    beta: FALLBACK_BETA,
    channel: 'stable',
    arch: { stable: 'arm64-v8a', beta: 'arm64-v8a' },
    live: false
  };

  const dlVersion = $('#dl-version');
  const dlMain = $('#dl-main');
  const dlArchLabel = $('#dl-arch-label');
  const dlNote = $('#dl-note');
  const segBtns = $$('.seg-btn');
  const split = $('#split');
  const splitToggle = $('#split-toggle');
  const splitMenu = $('#split-menu');
  const changelogBtn = $('#changelog-btn');
  const versionsBtn = $('#versions-btn');
  const heroVersion = $('#hero-version');
  const ossVersion = $('#oss-version');
  const hlTitle = $('#dl-highlight-title');
  const hlText = $('#dl-highlight-text');

  function assetFor(rel, arch) {
    if (!rel || !Array.isArray(rel.assets)) return null;
    return rel.assets.find((a) => String(a.name || '').includes(`detour-${arch}-`)) || null;
  }

  function currentRelease() {
    return state.channel === 'beta' ? state.beta : state.stable;
  }

  function renderChannel() {
    const rel = currentRelease();
    const arch = state.arch[state.channel];
    const isBeta = state.channel === 'beta';
    segBtns.forEach((b) => {
      const on = b.dataset.channel === state.channel;
      b.classList.toggle('is-active', on);
      b.setAttribute('aria-selected', String(on));
    });
    if (dlVersion) {
      dlVersion.textContent = isBeta
        ? `${rel.tag_name} · beta`
        : `${rel.tag_name}${rel.published_at ? ' · ' + fmtDate(rel.published_at) : ''}`;
      dlVersion.title = rel.name || rel.tag_name;
    }
    const asset = assetFor(rel, arch);
    if (dlMain) {
      dlMain.href = asset ? asset.browser_download_url : (rel.html_url || GITHUB + '/releases/latest');
      dlMain.setAttribute('download', '');
    }
    if (dlArchLabel) dlArchLabel.textContent = `${arch} · ${ARCH_NOTE[arch] || 'APK'}`;
    if (dlNote) {
      const size = asset && asset.size ? ` · ~${fmtBytes(asset.size)}` : '';
      dlNote.textContent = `${isBeta ? 'Beta APK' : 'Signed APK'} · ${rel.tag_name}${size}`;
    }
    if (hlTitle && hlText) {
      if (isBeta) {
        hlTitle.textContent = 'Beta highlight:';
        hlText.textContent = 'safe regex rules, named targets, source-app scoping, and a fallback browser.';
      } else if (rel.tag_name === 'v0.2.5') {
        hlTitle.textContent = 'In v0.2.5:';
        hlText.textContent = 'link editing and undo, the in-app updater, the faster sheet, and the Instagram share-link cleaner.';
      } else {
        hlTitle.textContent = 'In this release:';
        hlText.textContent = 'open the changelog for every fix and new feature.';
      }
    }
    if (splitMenu) {
      $$('.split-item', splitMenu).forEach((item) => {
        const on = item.dataset.arch === arch;
        item.classList.toggle('is-selected', on);
        item.setAttribute('aria-checked', String(on));
      });
    }
    if (changelogBtn) changelogBtn.dataset.release = rel.tag_name;
    if (split) split.classList.toggle('is-beta', isBeta);
  }

  function renderSummary() {
    if (heroVersion) heroVersion.textContent = state.stable.tag_name;
    if (ossVersion) {
      ossVersion.textContent = `${state.stable.tag_name} · ${fmtDate(state.stable.published_at)}`.replace(/ · $/, '');
    }
  }

  function renderVersionsList() {
    const list = $('#versions-list');
    if (!list) return;
    // Show the builds of the picked channel: stable builds on Stable, beta builds on Beta.
    const showBeta = state.channel === 'beta';
    const items = state.releases
      .filter((r) => Boolean(r.prerelease) === showBeta)
      .sort((a, b) => new Date(b.published_at || 0) - new Date(a.published_at || 0));
    const kicker = $('#versions-kicker');
    if (kicker) kicker.textContent = showBeta ? 'Beta builds' : 'Stable builds';
    if (!items.length) {
      list.innerHTML = '<p class="dl-note">No ' + (showBeta ? 'beta' : 'stable') + ' builds yet. Switch the channel to see the other builds.</p>';
      return;
    }
    list.innerHTML = items.map((r) => {
      const tag = esc(r.tag_name);
      const name = esc(r.name || r.tag_name);
      const date = fmtDate(r.published_at);
      const asset = assetFor(r, 'arm64-v8a') || assetFor(r, 'universal') || (r.assets && r.assets[0]);
      const href = asset ? asset.browser_download_url : (r.html_url || GITHUB + '/releases');
      const tagBadge = r.prerelease
        ? '<span class="mini-tag mini-tag--beta">Beta</span>'
        : '<span class="mini-tag">Stable</span>';
      return `<div class="version-item">
        <div class="version-info"><b>${name}${tagBadge}</b><small>${tag}${date ? ' · ' + esc(date) : ''}${asset && asset.size ? ' · ' + esc(fmtBytes(asset.size)) : ''}</small></div>
        <div class="version-actions">
          <button type="button" class="mini-btn" data-show-release="${tag}"><span class="ms" aria-hidden="true">list_alt</span>Changes</button>
          <a class="mini-btn mini-btn--primary" href="${esc(href)}" target="_blank" rel="noopener noreferrer"><span class="ms" aria-hidden="true">download</span>APK</a>
        </div>
      </div>`;
    }).join('');
  }

  // marked and DOMPurify load on first use, so the page stays light.
  let mdLibsPromise = null;
  function loadScript(src) {
    return new Promise((resolve, reject) => {
      const s = document.createElement('script');
      s.src = src;
      s.async = true;
      s.onload = resolve;
      s.onerror = reject;
      document.head.appendChild(s);
    });
  }
  function ensureMarkdownLibs() {
    if (window.marked && window.DOMPurify) return Promise.resolve();
    if (!mdLibsPromise) {
      mdLibsPromise = Promise.all([
        loadScript('assets/vendor/marked.min.js'),
        loadScript('assets/vendor/purify.min.js')
      ]).catch(() => { mdLibsPromise = null; });
    }
    return mdLibsPromise;
  }

  function renderMarkdown(body) {
    if (!body) return '<p>No release notes were published for this build. Check the GitHub release page for details.</p>';
    let html = null;
    // Only parse Markdown when the sanitizer is present too.
    if (window.marked && typeof window.marked.parse === 'function' &&
        window.DOMPurify && typeof window.DOMPurify.sanitize === 'function') {
      try {
        html = window.marked.parse(body, { gfm: true, breaks: true });
        html = window.DOMPurify.sanitize(html, { USE_PROFILES: { html: true } });
      } catch (e) { html = null; }
    }
    if (html == null) return '<pre style="white-space:pre-wrap">' + esc(body) + '</pre>';
    return html;
  }

  const changelogDialog = $('#changelog-dialog');
  function openChangelog(rel) {
    if (!changelogDialog) return;
    const kicker = $('#changelog-kicker');
    const title = $('#changelog-title');
    const content = $('#changelog-content');
    const link = $('#changelog-link');
    if (kicker) kicker.textContent = rel.prerelease ? `Beta build · ${rel.tag_name}` : `Stable release · ${rel.tag_name}`;
    if (title) title.textContent = rel.name || 'Changelog';
    if (link) link.href = rel.html_url || GITHUB + '/releases';
    if (content) {
      content.innerHTML = '<div class="skeleton" style="width:40%"></div><div class="skeleton"></div><div class="skeleton" style="width:85%"></div><div class="skeleton" style="width:65%"></div>';
      content.scrollTop = 0;
    }
    if (!changelogDialog.open) changelogDialog.showModal();
    // Load the Markdown tools on first open, then render.
    ensureMarkdownLibs().then(() => {
      if (content) {
        content.innerHTML = renderMarkdown(rel.body);
        content.scrollTop = 0;
      }
    });
  }

  if (segBtns.length) {
    segBtns.forEach((b) => b.addEventListener('click', () => {
      state.channel = b.dataset.channel === 'beta' ? 'beta' : 'stable';
      closeSplit();
      renderChannel();
    }));
  }
  if (changelogBtn) changelogBtn.addEventListener('click', () => openChangelog(currentRelease()));

  const versionsDialog = $('#versions-dialog');
  if (versionsBtn && versionsDialog) {
    versionsBtn.addEventListener('click', () => {
      renderVersionsList();
      versionsDialog.showModal();
    });
    const list = $('#versions-list');
    list && list.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-show-release]');
      if (!btn) return;
      const rel = state.releases.find((r) => r.tag_name === btn.dataset.showRelease);
      if (rel) openChangelog(rel);
    });
  }

  // Dialog closing
  $$('dialog.glass-dialog').forEach((dlg) => {
    dlg.addEventListener('click', (e) => {
      if (e.target === dlg) dlg.close();
      const closer = e.target.closest('[data-close-dialog]');
      if (closer) dlg.close();
    });
  });

  /* Split button (APK builds) */
  function openSplit() {
    if (!splitMenu || !splitToggle) return;
    splitMenu.hidden = false;
    split && split.classList.add('is-open');
    splitToggle.setAttribute('aria-expanded', 'true');
  }
  function closeSplit() {
    if (!splitMenu || !splitToggle) return;
    splitMenu.hidden = true;
    split && split.classList.remove('is-open');
    splitToggle.setAttribute('aria-expanded', 'false');
  }
  if (splitToggle && splitMenu) {
    splitToggle.addEventListener('click', (e) => {
      e.stopPropagation();
      splitMenu.hidden ? openSplit() : closeSplit();
    });
    splitMenu.addEventListener('click', (e) => {
      const item = e.target.closest('.split-item');
      if (!item) return;
      const arch = item.dataset.arch;
      if (ARCHES.includes(arch)) {
        state.arch[state.channel] = arch;
        renderChannel();
      }
      closeSplit();
    });
    document.addEventListener('click', (e) => {
      if (!splitMenu.hidden && !e.target.closest('#split')) closeSplit();
    });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeSplit(); });
  }

  /* Copy repo URL */
  const copyBtn = $('#copy-url-btn');
  if (copyBtn) {
    copyBtn.addEventListener('click', async () => {
      const text = GITHUB;
      let ok = false;
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          await navigator.clipboard.writeText(text);
          ok = true;
        }
      } catch (e) { ok = false; }
      if (!ok) {
        try {
          const ta = document.createElement('textarea');
          ta.value = text; ta.setAttribute('readonly', '');
          ta.style.position = 'fixed'; ta.style.left = '-9999px';
          document.body.appendChild(ta); ta.select();
          ok = document.execCommand('copy');
          ta.remove();
        } catch (e) { ok = false; }
      }
      showToast(ok ? 'Repo link copied' : 'Copy failed. Select the link above.');
    });
  }

  async function loadReleases() {
    try {
      const res = await fetch(`https://api.github.com/repos/${REPO}/releases?per_page=40`, { headers: { Accept: 'application/vnd.github+json' } });
      if (!res.ok) throw new Error('HTTP ' + res.status);
      const data = await res.json();
      if (!Array.isArray(data)) throw new Error('Bad response');
      const valid = data.filter((r) => r && !r.draft);
      const stable = valid.find((r) => !r.prerelease) || FALLBACK_STABLE;
      const beta = valid.find((r) => r.prerelease) || FALLBACK_BETA;
      const list = valid.slice();
      if (!list.some((r) => r.tag_name === stable.tag_name)) list.push(stable);
      if (!list.some((r) => r.tag_name === beta.tag_name)) list.push(beta);
      state.releases = list;
      state.stable = stable;
      state.beta = beta;
      state.live = true;
    } catch (e) {
      state.releases = [FALLBACK_STABLE, FALLBACK_BETA];
      state.stable = FALLBACK_STABLE;
      state.beta = FALLBACK_BETA;
    }
    renderChannel();
    renderSummary();
    renderVersionsList();
    refreshLayout();
  }

  async function loadStars() {
    const el = $('#star-count');
    if (!el) return;
    try {
      const res = await fetch(`https://api.github.com/repos/${REPO}`, { headers: { Accept: 'application/vnd.github+json' } });
      if (!res.ok) return;
      const data = await res.json();
      const n = data && data.stargazers_count;
      if (typeof n !== 'number') return;
      el.textContent = n >= 1000 ? (n / 1000).toFixed(1).replace(/\.0$/, '') + 'k stars' : n + (n === 1 ? ' star' : ' stars');
    } catch (e) { /* silent */ }
  }

  // Only pages with the download card need release data from GitHub.
  renderChannel();
  renderSummary();
  renderVersionsList();
  if ($('#dl-version')) loadReleases();
  loadStars();

  /* ───────────── FAB ───────────── */
  const fab = $('#fab');
  const fabToggle = $('#fab-toggle');
  function setFab(open) {
    if (!fab || !fabToggle) return;
    fab.dataset.open = String(open);
    fabToggle.setAttribute('aria-expanded', String(open));
  }
  if (fab && fabToggle) {
    fabToggle.addEventListener('click', (e) => {
      e.stopPropagation();
      setFab(fab.dataset.open !== 'true');
    });
    fab.addEventListener('click', (e) => {
      if (e.target.closest('.fab-item')) setFab(false);
    });
    document.addEventListener('click', (e) => {
      if (fab.dataset.open === 'true' && !e.target.closest('#fab')) setFab(false);
    });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') setFab(false); });

    // Step out of the way when the footer is on screen.
    const footer = $('.footer');
    if (footer && 'IntersectionObserver' in window) {
      new IntersectionObserver(([entry]) => {
        fab.classList.toggle('is-hidden', entry.isIntersecting);
        if (entry.isIntersecting) setFab(false);
      }, { rootMargin: '0px 0px -24px 0px', threshold: 0.04 }).observe(footer);
    }
  }

  /* ───────────── Footer year ───────────── */
  const yearEl = $('#year');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  // Expose a tiny read-only handle for debugging and layout hooks.
  window.__detourSite = { gallery, state, refreshLayout };
})();
