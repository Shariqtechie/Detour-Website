/**
 * Detour — motion system
 * GSAP + ScrollTrigger + Lenis. Local vendor copies, no CDN.
 *
 * data-motion-text="words|chars|lines"        split text reveal
 * data-reveal="fade-up|blur-in|scale|slide-left|slide-right"
 * data-reveal-group > data-reveal-item       staggered group
 * data-parallax-layer[data-parallax-speed]   scroll parallax
 * data-mouse-parallax > data-mouse-depth     pointer parallax
 * data-magnetic="0.2"                        magnetic hover
 * data-cursor-label="Text"                   custom cursor label
 * data-count-to / data-count-suffix          animated counters
 * data-marquee                               infinite strip, speeds up with scroll
 * data-spotlight                             spotlight glow on cards
 *
 * Respects prefers-reduced-motion: no Lenis, nothing hidden.
 */
(() => {
  'use strict';

  const html = document.documentElement;

  // If GSAP failed to load, show everything immediately.
  if (!window.gsap || !window.ScrollTrigger) {
    html.classList.remove('has-motion');
    return;
  }
  window.__detourMotion = true;

  const { gsap, ScrollTrigger } = window;
  gsap.registerPlugin(ScrollTrigger);
  gsap.defaults({ ease: 'power3.out', duration: 0.85 });

  const mqReduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  const mqCoarse = window.matchMedia('(pointer: coarse)');
  const reduceMotion = mqReduce.matches;
  const isTouch = mqCoarse.matches;

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  let lenis = null;

  /* ───────────── Lenis smooth scroll ───────────── */
  function initLenis() {
    if (reduceMotion || isTouch || typeof window.Lenis === 'undefined') return;
    lenis = new window.Lenis({
      lerp: 0.09,
      smoothWheel: true,
      wheelMultiplier: 0.95,
      touchMultiplier: 1.4
    });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((time) => lenis.raf(time * 1000));
    gsap.ticker.lagSmoothing(0);

    // Internal anchors, offset for the floating nav
    document.addEventListener('click', (e) => {
      const a = e.target.closest('a[href^="#"]');
      if (!a) return;
      const hash = a.getAttribute('href');
      if (!hash) return;
      if (hash === '#') {
        e.preventDefault();
        lenis.scrollTo(0, { duration: 1.4 });
        return;
      }
      let target = null;
      try { target = document.querySelector(hash); } catch (err) { target = null; }
      if (!target) return;
      e.preventDefault();
      lenis.scrollTo(target, { offset: hash === '#top' ? 0 : -84, duration: 1.5, easing: (t) => 1 - Math.pow(1 - t, 4) });
    });

    // Let dialogs scroll natively and pause the page behind them.
    $$('dialog').forEach((d) => {
      d.setAttribute('data-lenis-prevent', '');
      new MutationObserver(() => (d.open ? lenis.stop() : lenis.start()))
        .observe(d, { attributes: true, attributeFilter: ['open'] });
    });
  }

  /* ───────────── Text splitting ───────────── */
  function makeMask(cls) {
    const m = document.createElement('span');
    m.className = cls;
    m.setAttribute('aria-hidden', 'true');
    return m;
  }

  function splitNode(node, mode) {
    Array.from(node.childNodes).forEach((child) => {
      if (child.nodeType === Node.TEXT_NODE) {
        const frag = document.createDocumentFragment();
        child.textContent.split(/(\s+)/).forEach((part) => {
          if (!part) return;
          if (!part.trim()) { frag.appendChild(document.createTextNode(part)); return; }
          const wordMask = makeMask('motion-word-mask');
          if (mode === 'chars') {
            wordMask.style.whiteSpace = 'nowrap';
            Array.from(part).forEach((ch) => {
              const c = document.createElement('span');
              c.className = 'motion-word motion-char';
              c.textContent = ch;
              wordMask.appendChild(c);
            });
          } else {
            const w = document.createElement('span');
            w.className = 'motion-word';
            w.textContent = part;
            wordMask.appendChild(w);
          }
          frag.appendChild(wordMask);
        });
        child.replaceWith(frag);
      } else if (child.nodeType === Node.ELEMENT_NODE && child.tagName !== 'BR') {
        splitNode(child, mode);
      }
    });
  }

  function prepareText(el) {
    const mode = el.dataset.motionText || 'words';
    if (el.dataset.motionSplit === 'true') return $$(mode === 'lines' ? '.motion-line' : '.motion-word', el);
    el.setAttribute('aria-label', el.textContent.replace(/\s+/g, ' ').trim());
    if (mode !== 'lines') splitNode(el, mode);
    el.dataset.motionSplit = 'true';
    return $$(mode === 'lines' ? '.motion-line' : '.motion-word', el);
  }

  function initTextReveals() {
    gsap.utils.toArray('[data-motion-text]').forEach((el) => {
      if (el.hasAttribute('data-hero-title')) return;
      const mode = el.dataset.motionText || 'words';
      const targets = prepareText(el);
      gsap.set(el, { autoAlpha: 1 });
      if (!targets.length) return;
      const isLines = mode === 'lines';
      const isChars = mode === 'chars';
      gsap.fromTo(targets,
        { yPercent: isLines ? 100 : 112, autoAlpha: 0, filter: isChars ? 'none' : 'blur(8px)' },
        {
          yPercent: 0, autoAlpha: 1, filter: 'blur(0px)',
          duration: isChars ? 0.95 : 0.9,
          ease: 'power4.out',
          stagger: isChars ? 0.04 : isLines ? 0.11 : 0.055,
          clearProps: 'transform,opacity,visibility,filter,willChange',
          scrollTrigger: { trigger: el, start: 'top 86%', once: true }
        }
      );
    });
  }

  /* ───────────── Scroll reveals ───────────── */
  const presets = {
    'fade-up': { from: { y: 32, autoAlpha: 0 }, to: { y: 0, autoAlpha: 1 } },
    'blur-in': { from: { y: 18, autoAlpha: 0, filter: 'blur(10px)' }, to: { y: 0, autoAlpha: 1, filter: 'blur(0px)' } },
    'scale': { from: { scale: 0.96, y: 24, autoAlpha: 0 }, to: { scale: 1, y: 0, autoAlpha: 1 } },
    'slide-left': { from: { x: 44, autoAlpha: 0 }, to: { x: 0, autoAlpha: 1 } },
    'slide-right': { from: { x: -44, autoAlpha: 0 }, to: { x: 0, autoAlpha: 1 } }
  };

  function initScrollReveals() {
    gsap.utils.toArray('[data-reveal-group]').forEach((group) => {
      const items = $$('[data-reveal-item]', group);
      if (!items.length) return;
      gsap.fromTo(items,
        { y: 38, autoAlpha: 0, scale: 0.975 },
        {
          y: 0, autoAlpha: 1, scale: 1,
          duration: 0.9, ease: 'power4.out',
          stagger: { each: 0.07, from: 'start' },
          clearProps: 'transform,scale',
          scrollTrigger: { trigger: group, start: 'top 84%', once: true }
        }
      );
    });

    gsap.utils.toArray('[data-reveal]:not([data-reveal-item])').forEach((el) => {
      const p = presets[el.dataset.reveal] || presets['fade-up'];
      gsap.fromTo(el, p.from, {
        ...p.to,
        duration: 0.92, ease: 'power4.out',
        delay: Number(el.dataset.revealDelay || 0),
        clearProps: 'transform,filter',
        scrollTrigger: { trigger: el, start: 'top 88%', once: true }
      });
    });
  }

  /* ───────────── Scroll parallax ───────────── */
  function initParallax() {
    gsap.utils.toArray('[data-parallax-layer]').forEach((layer) => {
      const speed = Number(layer.dataset.parallaxSpeed || 0.1);
      const section = layer.closest('[data-parallax-section]') || layer.parentElement;
      if (!section) return;
      gsap.to(layer, {
        y: () => window.innerHeight * speed * -1,
        ease: 'none',
        scrollTrigger: {
          trigger: section, start: 'top bottom', end: 'bottom top',
          scrub: 1.2, invalidateOnRefresh: true
        }
      });
    });
  }

  /* ───────────── Hero entrance ───────────── */
  function initHero() {
    const hero = $('[data-hero-root]');
    if (!hero) return Promise.resolve();

    const title = $('[data-hero-title]', hero) || $('h1', hero);
    const words = title ? prepareText(title) : [];

    return new Promise((resolve) => {
      const tl = gsap.timeline({ defaults: { ease: 'power4.out' }, onComplete: resolve });

      tl.fromTo('[data-hero-shape]',
        { autoAlpha: 0, scale: 0.55, rotate: -24 },
        { autoAlpha: 1, scale: 1, rotate: 0, duration: 1.6, ease: 'expo.out', stagger: 0.11 }, 0);

      tl.fromTo('[data-hero-img]',
        { autoAlpha: 0, y: 70, scale: 0.94 },
        { autoAlpha: 1, y: 0, scale: 1, duration: 1.45, ease: 'expo.out' }, 0.2);

      // Hero title, copy and buttons stay visible from first paint.
      // Only transform (and a soft blur for the copy) is animated.
      if (title) {
        tl.fromTo(words,
          { yPercent: 118 },
          { yPercent: 0, duration: 1.05, stagger: 0.06, clearProps: 'transform,willChange' }, 0.32);
      }

      tl.fromTo('[data-hero-copy]',
        { y: 26 },
        { y: 0, duration: 0.9, stagger: 0.09, clearProps: 'transform' }, 0.72);

      tl.fromTo('[data-hero-cta]',
        { y: 22 },
        { y: 0, duration: 0.85, stagger: 0.08, clearProps: 'transform' }, 1.0);

      tl.fromTo('[data-hero-float]',
        { y: 28, autoAlpha: 0, scale: 0.9 },
        { y: 0, autoAlpha: 1, scale: 1, duration: 0.95, stagger: 0.12 }, 1.18);
    });
  }

  /* Title drifts and the stage settles as the hero scrolls away */
  function initHeroScrub() {
    const hero = $('[data-hero-root]');
    if (!hero) return;
    const h1 = $('h1', hero);
    const stage = $('.stage', hero);
    const tl = gsap.timeline({
      scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: 1.1 }
    });
    // Drift the title only. Do not touch its opacity, so it can never fade out
    // or stay stuck hidden after fast back-and-forth scrolling on phones.
    if (h1) tl.to(h1, { yPercent: -7, ease: 'none' }, 0);
    if (stage) tl.to(stage, { scale: 0.93, rotate: 1.4, ease: 'none' }, 0);
  }

  /* ───────────── Pointer parallax ───────────── */
  function initMouseParallax() {
    if (reduceMotion || isTouch) return;
    gsap.utils.toArray('[data-mouse-parallax]').forEach((section) => {
      const setters = $$('[data-mouse-depth]', section).map((layer) => ({
        depth: Number(layer.dataset.mouseDepth || 0.04),
        xTo: gsap.quickTo(layer, 'x', { duration: 0.8, ease: 'power3.out' }),
        yTo: gsap.quickTo(layer, 'y', { duration: 0.8, ease: 'power3.out' })
      }));
      section.addEventListener('pointermove', (e) => {
        if (e.pointerType === 'touch') return;
        const r = section.getBoundingClientRect();
        const x = e.clientX - r.left - r.width / 2;
        const y = e.clientY - r.top - r.height / 2;
        setters.forEach(({ depth, xTo, yTo }) => { xTo(x * depth); yTo(y * depth); });
      });
      section.addEventListener('pointerleave', () => setters.forEach(({ xTo, yTo }) => { xTo(0); yTo(0); }));
    });
  }

  /* ───────────── Magnetic buttons ───────────── */
  function initMagnetic() {
    if (reduceMotion || isTouch) return;
    gsap.utils.toArray('[data-magnetic]').forEach((el) => {
      const strength = Number(el.dataset.magnetic || 0.2);
      const xTo = gsap.quickTo(el, 'x', { duration: 0.45, ease: 'power3.out' });
      const yTo = gsap.quickTo(el, 'y', { duration: 0.45, ease: 'power3.out' });
      el.addEventListener('pointermove', (e) => {
        if (e.pointerType === 'touch') return;
        const r = el.getBoundingClientRect();
        xTo((e.clientX - r.left - r.width / 2) * strength);
        yTo((e.clientY - r.top - r.height / 2) * strength);
      });
      el.addEventListener('pointerleave', () => { xTo(0); yTo(0); });
    });
  }

  /* ───────────── Custom cursor ───────────── */
  function initCursor() {
    if (reduceMotion || isTouch) return;
    const cursor = $('[data-cursor]');
    if (!cursor) return;
    const label = $('[data-cursor-label]', cursor);
    const xTo = gsap.quickTo(cursor, 'x', { duration: 0.32, ease: 'power3.out' });
    const yTo = gsap.quickTo(cursor, 'y', { duration: 0.32, ease: 'power3.out' });
    document.addEventListener('pointermove', (e) => {
      if (e.pointerType === 'touch') return;
      cursor.classList.add('is-on');
      xTo(e.clientX); yTo(e.clientY);
    }, { passive: true });
    document.addEventListener('pointerleave', () => cursor.classList.remove('is-on'));
    document.documentElement.addEventListener('pointerleave', () => cursor.classList.remove('is-on'));

    $$('[data-cursor-label]').filter((t) => !cursor.contains(t)).forEach((t) => {
      t.addEventListener('pointerenter', () => {
        if (label) label.textContent = t.dataset.cursorLabel || '';
        gsap.to(cursor, { width: 74, height: 74, duration: 0.4, ease: 'power3.out' });
      });
      t.addEventListener('pointerleave', () => {
        if (label) label.textContent = '';
        gsap.to(cursor, { width: 14, height: 14, duration: 0.4, ease: 'power3.out' });
      });
    });
  }

  /* ───────────── Card spotlight ───────────── */
  function initSpotlight() {
    if (isTouch) return;
    $$('[data-spotlight]').forEach((card) => {
      card.addEventListener('pointermove', (e) => {
        if (e.pointerType === 'touch') return;
        const r = card.getBoundingClientRect();
        card.style.setProperty('--mx', `${e.clientX - r.left}px`);
        card.style.setProperty('--my', `${e.clientY - r.top}px`);
      });
    });
  }

  /* ───────────── Counters ───────────── */
  function initCounters() {
    gsap.utils.toArray('[data-count-to]').forEach((el) => {
      const end = parseFloat(el.dataset.countTo);
      const suffix = el.dataset.countSuffix || '';
      const obj = { v: 0 };
      if (!end) { el.textContent = '0' + suffix; return; }
      gsap.to(obj, {
        v: end, duration: 1.7, ease: 'power3.out',
        onUpdate: () => { el.textContent = Math.round(obj.v) + suffix; },
        scrollTrigger: { trigger: el, start: 'top 92%', once: true }
      });
    });
  }

  /* ───────────── Marquee ───────────── */
  function initMarquee() {
    if (reduceMotion) return;
    gsap.utils.toArray('[data-marquee]').forEach((root) => {
      const track = $('.marquee-track', root);
      if (!track) return;

      // Touch devices: run the strip on the compositor with a plain CSS
      // animation. No per-frame JS and no scroll boost, so scrolling stays smooth.
      if (isTouch) {
        track.classList.add('is-css');
        if ('IntersectionObserver' in window) {
          const io = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
              track.style.animationPlayState = entry.isIntersecting ? 'running' : 'paused';
            });
          }, { rootMargin: '80px' });
          io.observe(root);
        }
        return;
      }

      const tween = gsap.to(track, { xPercent: -50, ease: 'none', duration: 42, repeat: -1 });
      let boost = 1;
      if (lenis) lenis.on('scroll', ({ velocity }) => { boost = Math.min(6, 1 + Math.abs(velocity) * 0.3); });
      gsap.ticker.add(() => {
        if (boost <= 1.002) {
          if (tween.timeScale() !== 1) tween.timeScale(1);
          boost = 1;
          return;
        }
        boost += (1 - boost) * 0.055;
        tween.timeScale(boost);
      });
    });
  }

  /* ───────────── Nav: compact, progress, sliding pill ───────────── */
  function initNav() {
    const wrap = $('.nav-wrap');
    if (!wrap) return;

    ScrollTrigger.create({
      start: 40, end: 'max',
      onToggle: (self) => wrap.classList.toggle('is-scrolled', self.isActive)
    });

    const bar = $('.scroll-progress > span');
    if (bar) {
      gsap.to(bar, { scaleX: 1, ease: 'none', scrollTrigger: { start: 0, end: 'max', scrub: 0.3 } });
    }

    const linksBox = $('.nav-links', wrap);
    const pill = $('.nav-pill', wrap);
    const links = $$('.nav-link[href^="#"]', wrap);
    if (!linksBox || !pill || !links.length) return;

    let active = null;
    const moveTo = (link, instant = false) => {
      if (!link) { gsap.to(pill, { opacity: 0, duration: 0.3 }); return; }
      gsap.to(pill, {
        x: link.offsetLeft, width: link.offsetWidth, opacity: 1,
        duration: instant ? 0 : 0.55, ease: 'expo.out', overwrite: 'auto'
      });
    };

    links.forEach((l) => {
      l.addEventListener('pointerenter', () => moveTo(l));
      const id = l.getAttribute('href');
      const sec = document.querySelector(id);
      if (!sec) return;
      ScrollTrigger.create({
        trigger: sec, start: 'top 55%', end: 'bottom 55%',
        onToggle: (self) => {
          if (self.isActive) {
            active = l;
            links.forEach((x) => x.classList.toggle('is-active', x === l));
            moveTo(l);
          } else if (active === l) {
            active = null;
            l.classList.remove('is-active');
            moveTo(null);
          }
        }
      });
    });
    linksBox.addEventListener('pointerleave', () => moveTo(active));
    window.addEventListener('resize', () => moveTo(active, true));
  }

  /* ───────────── Boot ───────────── */
  function refreshTriggers() { ScrollTrigger.refresh(); }
  let refreshTimer = null;
  window.addEventListener('detour:layout', () => {
    clearTimeout(refreshTimer);
    refreshTimer = setTimeout(refreshTriggers, 120);
  });

  function boot() {
    if (reduceMotion) {
      html.classList.remove('has-motion');
      initSpotlight();
      return;
    }

    initLenis();
    initHero().then(() => initMouseParallax());
    if (!$('[data-hero-root]')) initMouseParallax();

    // Everything below the fold waits for the first scroll or tap. Nothing
    // below the fold is on screen before that, so the first load stays light
    // and the browser can answer taps right away.
    const deferred = [
      initHeroScrub,
      initNav,
      initTextReveals,
      initScrollReveals,
      initCounters,
      initMarquee,
      initParallax,
      initMagnetic,
      initCursor,
      initSpotlight
    ];
    let deferredDone = false;
    const wakeEvents = ['scroll', 'wheel', 'touchstart', 'pointerdown', 'pointermove', 'keydown'];
    const runDeferred = () => {
      if (deferredDone) return;
      deferredDone = true;
      wakeEvents.forEach((evt) => {
        window.removeEventListener(evt, onFirstInput);
      });
      deferred.forEach((fn) => fn());
      ScrollTrigger.refresh();
    };
    const onFirstInput = () => {
      setTimeout(runDeferred, 0);
    };
    if (window.scrollY > 0) {
      runDeferred();
    } else {
      wakeEvents.forEach((evt) => {
        window.addEventListener(evt, onFirstInput, { passive: true, once: false });
      });
      // Also wake up when the first section below the hero comes near the screen.
      const firstBelow = $('.marquee') || $('#features') || $('#downloads') || $('[data-reveal]') || $('[data-parallax-layer]');
      if (firstBelow && 'IntersectionObserver' in window) {
        const io = new IntersectionObserver((entries) => {
          if (entries.some((entry) => entry.isIntersecting)) {
            io.disconnect();
            onFirstInput();
          }
        }, { rootMargin: '200px 0px' });
        io.observe(firstBelow);
      } else if (!firstBelow) {
        onFirstInput();
      }
    }

    // One layout refresh when fonts and images settle, not a pile of them.
    let refreshTimer = null;
    const refresh = () => {
      clearTimeout(refreshTimer);
      refreshTimer = setTimeout(() => ScrollTrigger.refresh(), 150);
    };
    window.addEventListener('load', refresh);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(refresh);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();

  mqReduce.addEventListener?.('change', (e) => { if (e.matches) location.reload(); });
})();
