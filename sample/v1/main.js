/* =========================================================
   K예술영재 프로젝트 — 시안 1 "THE ISSUE" (간결판)
   ---------------------------------------------------------
   해마다 바뀔 수 있는 값은 아래 CONFIG 에서만 고치면 됩니다.
   (본문에는 특정 일시 · 장소 · 인원을 넣지 않았습니다)
   ========================================================= */
(function () {
  'use strict';

  var CONFIG = {
    email: 'kgifted2026@naver.com',          // 문의 메일 (연도별 계정이 바뀌면 여기만 수정)
    links: {
      notice: ''                             // 모집 공고 URL (비우면 #join)
    },
    sns: {
      YouTube: 'https://www.youtube.com/',
      Instagram: 'https://www.instagram.com/',
      Threads: 'https://www.threads.net/',
      TikTok: 'https://www.tiktok.com/'
    },
    coverDuration: 5.5                       // 표지 순환 간격(초)
  };

  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var root = document.documentElement;
  var reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  var finePointer = !!(window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches);
  var hasGSAP = !!(window.gsap && window.ScrollTrigger);
  var motion = hasGSAP && !reduce;
  var lenis = null;
  var pad2 = function (n) { return (n < 10 ? '0' : '') + n; };
  var focusNoScroll = function (el) {
    if (!el) return;
    try { el.focus({ preventScroll: true }); } catch (e) { el.focus(); }
  };

  root.classList.add('js-ok');
  if (motion) root.classList.add('motion');

  /* ---------------------------------------------------------
     1. Config wiring (mail, links, SNS)
     --------------------------------------------------------- */
  $$('[data-mail]').forEach(function (a) {
    if (!CONFIG.email) return;
    a.href = 'mailto:' + CONFIG.email;
    if (a.hasAttribute('data-mail-text')) a.textContent = CONFIG.email;
  });
  $$('[data-link]').forEach(function (a) {
    var url = CONFIG.links[a.getAttribute('data-link')];
    if (url) { a.href = url; a.target = '_blank'; a.rel = 'noopener'; }
  });
  $$('[data-sns]').forEach(function (box) {
    box.innerHTML = Object.keys(CONFIG.sns).filter(function (k) { return CONFIG.sns[k]; }).map(function (k) {
      return '<a href="' + CONFIG.sns[k] + '" target="_blank" rel="noopener">' + k + '</a>';
    }).join('');
  });
  $$('.tocpanel__list li').forEach(function (li, i) { li.style.setProperty('--d', (i * 0.045).toFixed(3)); });

  /* ---------------------------------------------------------
     2. Masthead: split letters + fit to width
     --------------------------------------------------------- */
  var mast = $('.mast');
  if (mast && motion) {
    $$('.mast__a, .mast__b', mast).forEach(function (w) {
      var t = w.textContent; w.textContent = '';
      t.split('').forEach(function (ch) {
        var s = document.createElement('span'); s.className = 'ch'; s.textContent = ch; w.appendChild(s);
      });
    });
  }
  function fitText() {
    $$('.fit').forEach(function (el) {
      var inner = el.firstElementChild; if (!inner) return;
      el.style.fontSize = '100px';
      var w = inner.getBoundingClientRect().width;
      var cs = getComputedStyle(el);
      var avail = el.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
      if (w > 0 && avail > 0) el.style.fontSize = (100 * avail / w * 0.992) + 'px';
      else el.style.fontSize = '';
    });
  }
  function refresh() { if (hasGSAP) window.ScrollTrigger.refresh(); }
  fitText();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { fitText(); refresh(); });

  /* ---------------------------------------------------------
     3. Cover rotator (field lines ↔ photo)
     --------------------------------------------------------- */
  var cover = $('.cover');
  var coverIndex = 0;
  if (cover) {
    var shots = $$('.cover__shot', cover);
    var lines = $$('.coverline', cover);
    var chip = $('[data-cover-label]', cover);
    cover.style.setProperty('--cover-dur', CONFIG.coverDuration + 's');

    var goCover = function (n) {
      if (n === coverIndex || !shots[n] || !shots[coverIndex]) return;
      shots.forEach(function (s) { s.classList.remove('is-prev'); });
      shots[coverIndex].classList.remove('is-active');
      shots[coverIndex].classList.add('is-prev');
      coverIndex = n;
      var cur = shots[n];
      cur.classList.remove('is-active'); void cur.offsetWidth; cur.classList.add('is-active');
      lines.forEach(function (l, k) {
        var on = k === n;
        l.classList.toggle('is-on', on);
        l.setAttribute('aria-pressed', on ? 'true' : 'false');
        var bar = $('.coverline__bar i', l);
        if (bar) { bar.style.animation = 'none'; void bar.offsetWidth; bar.style.animation = ''; }
      });
      cover.style.setProperty('--tint', 'var(--' + cur.getAttribute('data-field') + ')');
      if (chip) chip.textContent = cur.getAttribute('data-label') || '';
    };

    lines.forEach(function (l, k) {
      l.addEventListener('click', function () { goCover(k); });
      if (finePointer) l.addEventListener('mouseenter', function () { goCover(k); });
      var bar = $('.coverline__bar i', l);
      if (bar) bar.addEventListener('animationend', function () {
        if (!reduce && l.classList.contains('is-on')) goCover((k + 1) % lines.length);
      });
    });

    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (es) {
        es.forEach(function (e) { cover.classList.toggle('is-paused', !e.isIntersecting); });
      }, { threshold: 0.25 }).observe(cover);
    }
    shots.forEach(function (s) { var i = new Image(); i.src = s.currentSrc || s.src; });
  }

  /* ---------------------------------------------------------
     4. Smooth scroll (Lenis) + anchors
     --------------------------------------------------------- */
  if (motion && window.Lenis) {
    try {
      lenis = new window.Lenis({ lerp: 0.085, wheelMultiplier: 1, smoothWheel: true });
      root.classList.add('has-lenis');
      lenis.on('scroll', window.ScrollTrigger.update);
      window.gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
      window.gsap.ticker.lagSmoothing(0);
    } catch (e) { lenis = null; root.classList.remove('has-lenis'); }
  }

  var topbar = $('#topbar');
  function topOffset() { return topbar ? topbar.offsetHeight + 8 : 64; }
  document.addEventListener('click', function (e) {
    var a = e.target && e.target.closest ? e.target.closest('a[href^="#"]') : null;
    if (!a) return;
    var id = a.getAttribute('href');
    if (!id || id.length < 2) { e.preventDefault(); return; }
    var target = document.getElementById(id.slice(1));
    if (!target) return;
    e.preventDefault();
    closeToc(true);
    var off = id === '#top' ? 0 : -topOffset() + 1;
    if (lenis) lenis.scrollTo(id === '#top' ? 0 : target, { offset: off, duration: 1.6 });
    else {
      var y = id === '#top' ? 0 : target.getBoundingClientRect().top + window.pageYOffset + off;
      window.scrollTo({ top: y, behavior: reduce ? 'auto' : 'smooth' });
    }
    if (history.replaceState) history.replaceState(null, '', id);
  });

  /* ---------------------------------------------------------
     5. TOC panel
     --------------------------------------------------------- */
  var tocBtn = $('.topbar__toc');
  var tocPanel = $('#tocpanel');
  var tocOpen = false;
  function openToc() {
    if (!tocPanel) return;
    tocOpen = true;
    tocPanel.classList.add('is-open');
    tocPanel.setAttribute('aria-hidden', 'false');
    if (tocBtn) tocBtn.setAttribute('aria-expanded', 'true');
    if (topbar) topbar.classList.remove('is-hidden');
    if (lenis) lenis.stop();
    var first = $('a', tocPanel); if (first) setTimeout(function () { focusNoScroll(first); }, 300);
  }
  function closeToc(fromLink) {
    if (!tocOpen || !tocPanel) return;
    tocOpen = false;
    tocPanel.classList.remove('is-open');
    tocPanel.setAttribute('aria-hidden', 'true');
    if (tocBtn) tocBtn.setAttribute('aria-expanded', 'false');
    if (lenis) lenis.start();
    if (!fromLink) focusNoScroll(tocBtn);
  }
  if (tocBtn) tocBtn.addEventListener('click', function () { if (tocOpen) closeToc(); else openToc(); });
  var tocClose = $('.tocpanel__close');
  if (tocClose) tocClose.addEventListener('click', function () { closeToc(); });

  /* ---------------------------------------------------------
     6. Running head, side TOC, topbar visibility
     --------------------------------------------------------- */
  var pages = $$('section.page[data-kicker]').map(function (el) {
    return { el: el, kicker: el.getAttribute('data-kicker') || '', title: el.getAttribute('data-title') || '', id: el.id };
  });
  var runK = $('[data-run-kicker]'), runT = $('[data-run-title]');
  var sidetoc = $('.sidetoc');
  var sideLinks = $$('.sidetoc a');
  var lastIdx = -1;

  function onScroll() {
    var y = window.pageYOffset || document.documentElement.scrollTop;
    var vh = window.innerHeight;
    if (pages.length) {
      var mid = vh * 0.4;
      var idx = 0;
      for (var i = 0; i < pages.length; i++) {
        if (pages[i].el.getBoundingClientRect().top <= mid) idx = i;
      }
      if (idx !== lastIdx) {
        lastIdx = idx;
        var p = pages[idx];
        if (runK) runK.textContent = p.kicker;
        if (runT) runT.textContent = p.title;
        sideLinks.forEach(function (a) { a.classList.toggle('is-on', a.getAttribute('data-for') === p.id); });
      }
    }
    var coverH = cover ? cover.offsetHeight : vh;
    var onCover = y < coverH * 0.72;
    if (topbar) topbar.classList.toggle('is-hidden', onCover && !tocOpen);
    if (sidetoc) sidetoc.classList.toggle('is-hidden', onCover);
  }
  var ticking = false;
  function requestScroll() {
    if (ticking) return; ticking = true;
    requestAnimationFrame(function () { ticking = false; onScroll(); });
  }
  window.addEventListener('scroll', requestScroll, { passive: true });
  if (lenis) lenis.on('scroll', requestScroll);
  onScroll();

  var rT;
  window.addEventListener('resize', function () {
    clearTimeout(rT);
    rT = setTimeout(function () { fitText(); refresh(); onScroll(); }, 150);
  });

  /* ---------------------------------------------------------
     7. Journey: sticky frame follows the active step
     --------------------------------------------------------- */
  var steps = $$('.step');
  var frames = $$('.journey__frames img');
  var stepNum = $('[data-step-num]');
  var curStep = 0;
  function setStep(i) {
    if (i < 0 || i === curStep) return;
    frames.forEach(function (f) { f.classList.remove('was-on'); });
    if (frames[curStep]) { frames[curStep].classList.remove('is-on'); frames[curStep].classList.add('was-on'); }
    curStep = i;
    if (frames[i]) frames[i].classList.add('is-on');
    steps.forEach(function (s, k) { s.classList.toggle('is-on', k === i); });
    if (stepNum) {
      stepNum.textContent = pad2(i + 1);
      if (motion) window.gsap.fromTo(stepNum, { yPercent: 40, opacity: 0 }, { yPercent: 0, opacity: 1, duration: .6, ease: 'expo.out' });
    }
  }
  if (steps.length && 'IntersectionObserver' in window) {
    var stepIO = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) setStep(steps.indexOf(e.target)); });
    }, { rootMargin: '-45% 0px -50% 0px' });
    steps.forEach(function (s) { stepIO.observe(s); });
  }

  /* ---------------------------------------------------------
     8. Lightbox
     --------------------------------------------------------- */
  var lb = $('#lightbox');
  var items = $$('.m-item');
  var lbIndex = 0, lastFocus = null;
  var lbImg = lb ? $('img', lb) : null;
  var lbCap = lb ? $('figcaption', lb) : null;
  var lbCount = lb ? $('.lightbox__count', lb) : null;
  var lbCloseBtn = lb ? $('.lightbox__close', lb) : null;
  var lbPrev = lb ? $('.lightbox__prev', lb) : null;
  var lbNext = lb ? $('.lightbox__next', lb) : null;
  if (lb && lbImg && items.length) {
    var show = function (i) {
      lbIndex = (i + items.length) % items.length;
      var it = items[lbIndex], img = $('img', it), cap = $('figcaption', it);
      if (!img) return;
      var src = img.currentSrc || img.src;
      lbImg.style.opacity = 0;
      var nimg = new Image();
      nimg.onload = nimg.onerror = function () { lbImg.src = src; lbImg.alt = img.alt; lbImg.style.opacity = 1; };
      nimg.src = src;
      if (lbCap) lbCap.textContent = cap ? cap.textContent : '';
      if (lbCount) lbCount.textContent = pad2(lbIndex + 1) + ' / ' + pad2(items.length);
    };
    var openLb = function (i) {
      lastFocus = document.activeElement;
      show(i);
      lb.classList.add('is-open'); lb.setAttribute('aria-hidden', 'false');
      if (lenis) lenis.stop();
      setTimeout(function () { focusNoScroll(lbCloseBtn); }, 50);
    };
    var closeLb = function () {
      lb.classList.remove('is-open'); lb.setAttribute('aria-hidden', 'true');
      if (lenis) lenis.start();
      focusNoScroll(lastFocus);
    };
    items.forEach(function (it, i) {
      var b = $('.m-btn', it);
      if (b) b.addEventListener('click', function () { openLb(i); });
    });
    if (lbCloseBtn) lbCloseBtn.addEventListener('click', closeLb);
    if (lbPrev) lbPrev.addEventListener('click', function () { show(lbIndex - 1); });
    if (lbNext) lbNext.addEventListener('click', function () { show(lbIndex + 1); });
    lb.addEventListener('click', function (e) { if (e.target === lb || e.target.classList.contains('lightbox__fig')) closeLb(); });
    document.addEventListener('keydown', function (e) {
      if (!lb.classList.contains('is-open')) return;
      if (e.key === 'Escape') closeLb();
      else if (e.key === 'ArrowLeft') show(lbIndex - 1);
      else if (e.key === 'ArrowRight') show(lbIndex + 1);
      else if (e.key === 'Tab') { // simple focus trap
        var f = $$('button', lb), first = f[0], last = f[f.length - 1];
        if (!first) return;
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });
    var sx = null;
    lb.addEventListener('touchstart', function (e) { sx = e.touches[0].clientX; }, { passive: true });
    lb.addEventListener('touchend', function (e) {
      if (sx === null) return;
      var dx = e.changedTouches[0].clientX - sx; sx = null;
      if (Math.abs(dx) > 50) show(lbIndex + (dx < 0 ? 1 : -1));
    });
  }
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && tocOpen) closeToc(); });

  /* ---------------------------------------------------------
     9. Motion (GSAP) — only when available & allowed.
        Content is fully visible without it.
     --------------------------------------------------------- */
  if (!motion) return;
  var gsap = window.gsap, ST = window.ScrollTrigger;
  gsap.registerPlugin(ST);
  var INTRO = 1.05; // after the CSS opening sheet lifts
  var fromIf = function (sel, vars) { var els = $$(sel); if (els.length) gsap.from(els, vars); };

  // masthead letters
  var chars = $$('.mast .ch');
  if (chars.length) gsap.from(chars, { yPercent: 105, duration: 1.2, ease: 'expo.out', stagger: 0.035, delay: INTRO + 0.05 });
  fromIf('.cover__strip > *', { y: 14, opacity: 0, duration: .9, ease: 'power3.out', stagger: .05, delay: INTRO + .25 });
  fromIf('.cover__photo', { clipPath: 'inset(0 0 100% 0)', duration: 1.5, ease: 'expo.inOut', delay: INTRO + .1 });
  fromIf('.coverline', { x: -24, opacity: 0, duration: 1, ease: 'expo.out', stagger: .08, delay: INTRO + .5 });
  fromIf('.cover__chip', { opacity: 0, duration: 1, delay: INTRO + 1 });

  // masked line reveals
  $$('[data-lines]').forEach(function (el) {
    var spans = $$('.ln > span', el);
    if (!spans.length) return;
    var vars = { yPercent: 112, rotate: 1.5, transformOrigin: '0 100%', duration: 1.25, ease: 'expo.out', stagger: 0.09 };
    if (el.closest('.cover')) vars.delay = INTRO + 0.55;
    else vars.scrollTrigger = { trigger: el, start: 'top 88%', once: true };
    gsap.from(spans, vars);
  });

  // paragraphs / blocks
  $$('[data-reveal]').forEach(function (el) {
    if (el.closest('.cover')) {
      gsap.from(el, { y: 18, opacity: 0, duration: 1, ease: 'power3.out', delay: INTRO + 0.4 });
      return;
    }
    gsap.from(el, { y: 32, opacity: 0, duration: 1.1, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 90%', once: true } });
  });

  // image clip-path reveals
  $$('.fig.clip').forEach(function (fig, n) {
    var ph = $('.ph', fig), img = $('img', fig);
    if (!ph) return;
    var from = fig.classList.contains('field__fig') ? (n % 2 ? 'inset(0 0 0 100%)' : 'inset(0 100% 0 0)') : 'inset(100% 0 0 0)';
    var tl = gsap.timeline({ scrollTrigger: { trigger: fig, start: 'top 85%', once: true } });
    tl.fromTo(ph, { clipPath: from }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.5, ease: 'expo.inOut' });
    if (img) tl.from(img, { scale: 1.3, duration: 1.9, ease: 'expo.out' }, 0.15);
  });

  // field cards: number / title / chips
  $$('.field').forEach(function (f) {
    var parts = $$('.field__no, .field__title, .field__line, .chips li', f);
    if (parts.length) gsap.from(parts, { y: 26, opacity: 0, duration: 1, ease: 'power3.out', stagger: .06, scrollTrigger: { trigger: f, start: 'top 70%', once: true } });
  });

  // parallax inside frames
  $$('[data-parallax]').forEach(function (img) {
    if (!img.parentElement) return;
    gsap.fromTo(img, { yPercent: -5 }, {
      yPercent: 5, ease: 'none',
      scrollTrigger: { trigger: img.parentElement, start: 'top bottom', end: 'bottom top', scrub: true }
    });
  });

  // page-turn sheets between sections
  $$('section.page').forEach(function (sec) {
    if (sec.classList.contains('cover')) return;
    var wrap = document.createElement('div');
    wrap.className = 'turn'; wrap.setAttribute('aria-hidden', 'true');
    var sheet = document.createElement('i');
    wrap.appendChild(sheet);
    sec.insertBefore(wrap, sec.firstChild);
    if (sec.classList.contains('back')) sheet.style.background = '#2a2620';
    gsap.fromTo(sheet, { xPercent: 0 }, {
      xPercent: 102, ease: 'power2.inOut',
      scrollTrigger: { trigger: sec, start: 'top 98%', end: 'top 35%', scrub: 0.6 },
      onComplete: function () { wrap.style.visibility = 'hidden'; },
      onReverseComplete: function () { wrap.style.visibility = ''; }
    });
    var rh = $('.runline', sec);
    if (rh) gsap.from(rh, { opacity: 0, y: -10, duration: .9, ease: 'power3.out', scrollTrigger: { trigger: rh, start: 'top 92%', once: true } });
  });

  // masonry
  if ($('.m-item')) {
    ST.batch('.m-item', {
      start: 'top 92%', once: true,
      onEnter: function (b) { gsap.from(b, { y: 60, opacity: 0, duration: 1.2, ease: 'expo.out', stagger: .08 }); }
    });
  }

  // giant titles drift
  $$('.sec-title, .pictorial__title').forEach(function (t) {
    gsap.to(t, { yPercent: -10, ease: 'none', scrollTrigger: { trigger: t, start: 'top bottom', end: 'bottom top', scrub: true } });
  });

  // back-cover masthead
  var colofoot = $('.colofoot'), cmast = $('.colofoot__mast');
  if (colofoot && cmast) gsap.from(cmast, { yPercent: 40, opacity: 0, duration: 1.4, ease: 'expo.out', scrollTrigger: { trigger: colofoot, start: 'top 92%', once: true } });

  window.addEventListener('load', function () { fitText(); ST.refresh(); onScroll(); });
})();
