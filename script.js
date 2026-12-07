/* ==========================================================================
   STANDALONE ONE-PAGE PORTFOLIO SCRIPTS & ANIMATION ENGINE
   ========================================================================== */

(function () {
  const prefersReducedMotion =
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ==========================================
     1. PRELOADER CONTROLLER
     ========================================== */
  const preloader = document.querySelector('.loader-overlay');
  let pageRevealed = false;

  function revealPage() {
    if (pageRevealed) return;
    pageRevealed = true;
    document.body.classList.add('page-loaded');

    if (preloader) {
      preloader.style.opacity = '0';
      preloader.style.visibility = 'hidden';
      setTimeout(() => {
        preloader.style.display = 'none';
      }, 400);
    }
  }

  if (document.readyState === 'interactive' || document.readyState === 'complete') {
    setTimeout(revealPage, 30);
  } else {
    document.addEventListener('DOMContentLoaded', () => setTimeout(revealPage, 30));
  }
  window.addEventListener('load', revealPage);
  setTimeout(revealPage, 700);

  /* ==========================================
     2. CORE INITIALIZATION ON DOM READY
     ========================================== */
  document.addEventListener('DOMContentLoaded', () => {
    document.documentElement.setAttribute('data-theme', 'dark');

    const header = document.querySelector('.portfolio-header');
    const scrollProgress = document.getElementById('scroll-progress');
    const backToTopBtn = document.getElementById('back-to-top');
    const backToTopRing = document.getElementById('back-to-top-progress');
    const ringCircumference = 2 * Math.PI * 20;

    if (backToTopRing) {
      backToTopRing.style.strokeDasharray = `${ringCircumference}`;
      backToTopRing.style.strokeDashoffset = `${ringCircumference}`;
    }

    /* --- Mobile Drawer Navigation --- */
    const menuToggle = document.getElementById('mobile-menu-toggle');
    const mobileDrawer = document.getElementById('mobile-nav-drawer');

    function setMobileMenu(open) {
      if (!menuToggle || !mobileDrawer) return;
      menuToggle.classList.toggle('is-open', open);
      mobileDrawer.classList.toggle('open', open);
      menuToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      mobileDrawer.setAttribute('aria-hidden', open ? 'false' : 'true');
    }

    if (menuToggle && mobileDrawer) {
      menuToggle.addEventListener('click', (e) => {
        e.stopPropagation();
        setMobileMenu(!mobileDrawer.classList.contains('open'));
      });

      mobileDrawer.querySelectorAll('a').forEach((link) => {
        link.addEventListener('click', () => setMobileMenu(false));
      });

      document.addEventListener('click', (e) => {
        if (
          mobileDrawer.classList.contains('open') &&
          !mobileDrawer.contains(e.target) &&
          !menuToggle.contains(e.target)
        ) {
          setMobileMenu(false);
        }
      });
    }

    /* --- Hero Specialization Rotator (HR Attractiveness) --- */
    const heroRotator = document.getElementById('hero-role-rotator');
    const heroFocusRoles = [
      'Technical SEO & AI Search (GEO/AEO)',
      'High-ROAS Meta Ads & Performance Funnels',
      'Google Search Ads & Lead Generation',
      'B2B, D2C & Enterprise Organic Scaling'
    ];
    let heroRoleIdx = 0;
    if (heroRotator && !prefersReducedMotion) {
      setInterval(() => {
        if (document.hidden) return;
        heroRotator.classList.add('is-switching');
        setTimeout(() => {
          heroRoleIdx = (heroRoleIdx + 1) % heroFocusRoles.length;
          heroRotator.textContent = heroFocusRoles[heroRoleIdx];
          heroRotator.classList.remove('is-switching');
        }, 240);
      }, 2800);
    }

    /* --- Subtle 3D Tilt & Cursor Spotlight on Cards (Desktop Pointer Only) --- */
    const portraitCard = document.getElementById('portrait-tilt-card');
    const hasFinePointer = window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    if (portraitCard && !prefersReducedMotion && hasFinePointer) {
      const container = portraitCard.closest('.hero-portfolio-image') || portraitCard;
      container.addEventListener('mousemove', (e) => {
        const rect = portraitCard.getBoundingClientRect();
        const relX = (e.clientX - rect.left) / rect.width - 0.5;
        const relY = (e.clientY - rect.top) / rect.height - 0.5;
        const rotY = Math.max(-9, Math.min(9, relX * 14));
        const rotX = Math.max(-9, Math.min(9, -relY * 14));
        portraitCard.style.transform = `perspective(900px) rotateX(${rotX}deg) rotateY(${rotY}deg) translateY(-6px)`;
      });
      container.addEventListener('mouseleave', () => {
        portraitCard.style.transform = '';
      });
    }

    if (!prefersReducedMotion && hasFinePointer) {
      let spotlightRaf = false;
      let lastSpotEvent = null;
      const spotSelector = '.glass-card, .hero-stat-card, .bento-kpi-card, .bento-mini-card, .report-card, .web-dev-card';
      document.addEventListener(
        'mousemove',
        (e) => {
          lastSpotEvent = e;
          if (!spotlightRaf) {
            spotlightRaf = true;
            requestAnimationFrame(() => {
              spotlightRaf = false;
              const ev = lastSpotEvent;
              if (!ev || !ev.target || !ev.target.closest) return;
              const card = ev.target.closest(spotSelector);
              if (!card) return;
              const r = card.getBoundingClientRect();
              card.style.setProperty('--mx', `${Math.round(ev.clientX - r.left)}px`);
              card.style.setProperty('--my', `${Math.round(ev.clientY - r.top)}px`);
            });
          }
        },
        { passive: true }
      );
    }

    /* --- Counter Animation Engine --- */
    function animateCounter(el) {
      if (!el || el.dataset.counted === 'true') return;
      el.dataset.counted = 'true';

      const rawText = (el.dataset.targetText || el.textContent).trim();
      if (prefersReducedMotion) {
        el.textContent = rawText;
        return;
      }

      const match = rawText.match(/^([^0-9]*)([0-9,]+(?:\.[0-9]+)?)(.*)$/);
      if (!match) return;

      const prefix = match[1];
      const numStrRaw = match[2];
      const hasCommas = numStrRaw.includes(',');
      const numStr = numStrRaw.replace(/,/g, '');
      const target = parseFloat(numStr);
      const decimals = numStr.includes('.') ? numStr.split('.')[1].length : 0;
      const suffix = match[3];
      const duration = target <= 10 ? 850 : 1350;
      const startPerf = performance.now();
      let finished = false;

      function formatValue(val) {
        if (decimals > 0) {
          return val.toFixed(decimals);
        }
        const rounded = Math.round(val);
        return hasCommas ? rounded.toLocaleString('en-US') : rounded.toString();
      }

      function finishCounter() {
        if (finished) return;
        finished = true;
        el.textContent = rawText;
      }

      function tick(now) {
        if (finished) return;
        const elapsed = now - startPerf;
        const progress = Math.min(Math.max(elapsed / duration, 0), 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        el.textContent = prefix + formatValue(target * eased) + suffix;

        if (progress < 1) {
          requestAnimationFrame(tick);
        } else {
          finishCounter();
        }
      }

      el.textContent = prefix + formatValue(0) + suffix;
      requestAnimationFrame(tick);
      setTimeout(finishCounter, duration + 180);
    }

    function animateYearCounter(el) {
      if (!el || el.dataset.counted === 'true') return;
      el.dataset.counted = 'true';

      const target = parseInt((el.dataset.countYear || el.textContent).trim(), 10);
      if (Number.isNaN(target)) return;
      if (prefersReducedMotion) {
        el.textContent = String(target);
        return;
      }

      const startVal = Math.max(target - 8, 2000);
      const duration = 750;
      const startPerf = performance.now();
      let finished = false;

      function finishYear() {
        if (finished) return;
        finished = true;
        el.textContent = String(target);
      }

      function tick(now) {
        if (finished) return;
        const progress = Math.min(Math.max((now - startPerf) / duration, 0), 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        el.textContent = String(Math.round(startVal + (target - startVal) * eased));
        if (progress < 1) {
          requestAnimationFrame(tick);
        } else {
          finishYear();
        }
      }

      el.textContent = String(startVal);
      requestAnimationFrame(tick);
      setTimeout(finishYear, duration + 160);
    }

    const counterSelector =
      '.hero-stat-card .stat-number, .bento-kpi-val, .bento-mini-val, .achieve-m-num, .story-count-num, .exp-count-num';
    document.querySelectorAll(counterSelector).forEach((el) => {
      el.dataset.targetText = el.textContent.trim();
    });

    /* --- Word-by-Word Editorial Headline Splitter (My Story) --- */
    document.querySelectorAll('[data-word-reveal]').forEach((el) => {
      const raw = el.textContent.trim();
      if (!raw) return;
      el.setAttribute('aria-label', raw);
      const words = raw.split(/\s+/);
      el.innerHTML = words
        .map((w, idx) => `<span class="story-word" style="--wi:${idx}" aria-hidden="true">${w}</span>`)
        .join(' ');
    });

    /* --- Experience Bullet Stagger Indexer --- */
    document.querySelectorAll('.exp-resp-list').forEach((list) => {
      Array.from(list.children).forEach((li, idx) => {
        li.style.setProperty('--li', String(Math.min(idx, 7)));
      });
    });

    /* --- Unified Fail-Safe Scroll Reveal System --- */
    const revealSelectors = [
      '.section > .container > .text-center',
      '.about-narrative-card',
      '.about-pillar-card',
      '.story-chapter',
      '.story-closing-quote',
      '.bento-kpi-card',
      '.bento-mini-card',
      '.exp-item',
      '.skills-matrix-card',
      '.tool-card',
      '.achieve-card',
      '.case-study-filters',
      '.case-study-category-header',
      '.case-study-card',
      '.report-card',
      '.case-study-rankings-panel',
      '.web-dev-card',
      '.tabs-container',
      '.industries-card',
      '.why-hire-card',
      '.contact-card',
      '.p-tags'
    ];

    const staggerParents = [
      '.about-pillars-grid',
      '.bento-milestones-grid',
      '.bento-row-bottom',
      '.skills-matrix-grid',
      '.tools-grid',
      '.achieve-showcase-grid',
      '.case-study-body-grid',
      '.project-links-grid',
      '.industries-resp-grid',
      '.why-hire-grid'
    ];

    staggerParents.forEach((parentSelector) => {
      document.querySelectorAll(parentSelector).forEach((container) => {
        Array.from(container.children).forEach((child, idx) => {
          const delayMs = Math.min(idx * 55, 300);
          child.style.setProperty('--reveal-delay', delayMs + 'ms');
        });
      });
    });

    const heroSection = document.querySelector('.hero-portfolio-section');
    const allRevealNodes = new Set([
      ...document.querySelectorAll(revealSelectors.join(', ')),
      ...document.querySelectorAll('.scroll-reveal')
    ]);

    function activateElement(el) {
      if (!el) return;
      el.classList.add('in-view');
      if (el.classList.contains('scroll-reveal')) {
        el.classList.add('active');
      }

      if (el.matches('.bento-kpi-card, .bento-mini-card, .achieve-card, .story-chapter, .exp-item')) {
        el.querySelectorAll(
          '.bento-kpi-val, .bento-mini-val, .achieve-m-num, .story-count-num, .exp-count-num'
        ).forEach(animateCounter);
        el.querySelectorAll('.story-count-year').forEach(animateYearCounter);
      }

      el.querySelectorAll('.bento-meter-fill').forEach((bar) => {
        bar.classList.add('filled');
      });
    }

    const vhInit = window.innerHeight || document.documentElement.clientHeight || 900;
    allRevealNodes.forEach((el) => {
      if (heroSection && heroSection.contains(el)) return;
      el.classList.add('anim-reveal');
      const rect = el.getBoundingClientRect();
      // Pre-activate everything already above or inside the initial viewport BEFORE enabling anim-ready
      if (rect.top <= vhInit + 80) {
        activateElement(el);
      }
    });

    if (!prefersReducedMotion) {
      document.documentElement.classList.add('anim-ready');
    } else {
      allRevealNodes.forEach(activateElement);
    }

    if (heroSection) {
      setTimeout(() => {
        heroSection.querySelectorAll('.hero-stat-card .stat-number').forEach((numEl, idx) => {
          setTimeout(() => animateCounter(numEl), idx * 60);
        });
      }, 240);
    }

    // Track remaining unrevealed elements so scroll ticks stop querying DOM once all reveals finish
    let pendingRevealNodes = Array.from(
      document.querySelectorAll('.anim-reveal:not(.in-view), .scroll-reveal:not(.active)')
    );

    // Batched viewport sweep inside rAF: zero synchronous forced reflow on raw scroll events
    function sweepViewport() {
      if (!pendingRevealNodes.length) return;
      const vh = window.innerHeight || document.documentElement.clientHeight || 900;
      const toActivate = [];
      const stillPending = [];

      for (let i = 0; i < pendingRevealNodes.length; i++) {
        const el = pendingRevealNodes[i];
        if (el.classList.contains('in-view') || (el.classList.contains('scroll-reveal') && el.classList.contains('active'))) {
          continue;
        }
        if (el.classList.contains('is-filtered-out')) {
          stillPending.push(el);
          continue;
        }
        const rect = el.getBoundingClientRect();
        if (rect.height === 0 && el.offsetParent === null) {
          stillPending.push(el);
          continue;
        }
        if (rect.top <= vh + 120) {
          toActivate.push(el);
        } else {
          stillPending.push(el);
        }
      }

      pendingRevealNodes = stillPending;
      for (let i = 0; i < toActivate.length; i++) {
        activateElement(toActivate[i]);
      }
    }

    if (!prefersReducedMotion && 'IntersectionObserver' in window) {
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              activateElement(entry.target);
              observer.unobserve(entry.target);
            }
          });
        },
        {
          threshold: 0.01,
          rootMargin: '120px 0px 100px 0px'
        }
      );

      pendingRevealNodes.forEach((el) => {
        observer.observe(el);
      });
    } else {
      pendingRevealNodes.forEach(activateElement);
      pendingRevealNodes = [];
    }

    /* --- ScrollSpy Active Navigation Highlighter --- */
    const navLinks = Array.from(document.querySelectorAll('.header-nav-link'));
    const observedSections = navLinks
      .map((link) => {
        const id = link.getAttribute('href')?.replace('#', '');
        const section = id ? document.getElementById(id) : null;
        return section ? { link, section } : null;
      })
      .filter(Boolean);
    let lastActiveSpyLink = null;

    function updateScrollSpy() {
      if (!observedSections.length) return;
      const offset = 140;
      let activeEntry = null;
      // Batch DOM reads first
      const rects = observedSections.map((item) => item.section.getBoundingClientRect());
      for (let i = 0; i < observedSections.length; i++) {
        const rect = rects[i];
        if (rect.top <= offset && rect.bottom > offset * 0.4) {
          activeEntry = observedSections[i];
          break;
        }
      }
      if (!activeEntry) {
        for (let i = observedSections.length - 1; i >= 0; i--) {
          if (rects[i].top <= offset) {
            activeEntry = observedSections[i];
            break;
          }
        }
      }
      const nextLink = activeEntry ? activeEntry.link : null;
      if (nextLink === lastActiveSpyLink) return;
      if (lastActiveSpyLink) lastActiveSpyLink.classList.remove('active');
      if (nextLink) nextLink.classList.add('active');
      lastActiveSpyLink = nextLink;
    }

    /* --- My Story Vertical Timeline Fill & Chapter Sync --- */
    const storyTimeline = document.getElementById('story-timeline');
    const storySpineFill = document.getElementById('story-spine-fill');
    const storyChapters = Array.from(document.querySelectorAll('.story-chapter'));
    const storyPills = Array.from(document.querySelectorAll('.story-nav-pill'));
    let lastStoryActiveId = '';
    let lastStoryScale = '';

    function updateStoryProgress() {
      if (!storyTimeline || !storyChapters.length) return;
      const vh = window.innerHeight || document.documentElement.clientHeight || 900;
      const tRect = storyTimeline.getBoundingClientRect();
      const chRects = storyChapters.map((ch) => ch.getBoundingClientRect().top);

      if (storySpineFill) {
        const span = Math.max(tRect.height - vh * 0.25, 1);
        const progress = Math.min(Math.max((vh * 0.55 - tRect.top) / span, 0), 1);
        const scaleVal = progress.toFixed(3);
        if (scaleVal !== lastStoryScale) {
          lastStoryScale = scaleVal;
          storySpineFill.style.transform = `scaleY(${scaleVal})`;
        }
      }

      let activeChapter = storyChapters[0];
      const focusLine = vh * 0.48;
      for (let i = 0; i < storyChapters.length; i++) {
        if (chRects[i] <= focusLine) {
          activeChapter = storyChapters[i];
        }
      }
      const activeId = activeChapter ? activeChapter.id : '';
      if (activeId !== lastStoryActiveId) {
        lastStoryActiveId = activeId;
        storyChapters.forEach((ch) => ch.classList.toggle('is-active', ch.id === activeId));
        storyPills.forEach((pill) =>
          pill.classList.toggle('active', pill.dataset.storyTarget === activeId)
        );
      }
    }

    /* --- Work Experience Vertical Spine Fill & Active Role Focus --- */
    const expTimeline = document.getElementById('exp-timeline');
    const expSpineFill = document.getElementById('exp-spine-fill');
    const expItems = expTimeline ? Array.from(expTimeline.querySelectorAll('.exp-item')) : [];
    let lastExpActiveId = '';
    let lastExpScale = '';

    function updateExpProgress() {
      if (!expTimeline || !expItems.length) return;
      const vh = window.innerHeight || document.documentElement.clientHeight || 900;
      const eRect = expTimeline.getBoundingClientRect();
      const itemTops = expItems.map((item) => item.getBoundingClientRect().top);

      if (expSpineFill) {
        const span = Math.max(eRect.height - vh * 0.25, 1);
        const progress = Math.min(Math.max((vh * 0.58 - eRect.top) / span, 0), 1);
        const scaleVal = progress.toFixed(3);
        if (scaleVal !== lastExpScale) {
          lastExpScale = scaleVal;
          expSpineFill.style.transform = `scaleY(${scaleVal})`;
        }
      }

      let activeItem = expItems[0];
      const focusLine = vh * 0.5;
      for (let i = 0; i < expItems.length; i++) {
        if (itemTops[i] <= focusLine) {
          activeItem = expItems[i];
        }
      }
      const activeId = activeItem ? activeItem.id : '';
      if (activeId !== lastExpActiveId) {
        lastExpActiveId = activeId;
        expItems.forEach((item) => item.classList.toggle('is-active', item.id === activeId));
      }
    }

    /* --- Ambient Full-Page Background Photo Overlay (Continuous 4s Cycle + Single-Var Parallax) --- */
    const bgOverlay = document.getElementById('bg-photo-overlay');
    const bgSlides = bgOverlay ? Array.from(bgOverlay.querySelectorAll('.bg-photo-slide')) : [];
    const prefersReducedMotionBg =
      window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let currentBgIdx = 0;
    let lastBgShift = '';

    function setBgSlide(idx) {
      if (!bgSlides.length) return;
      const normalized = ((idx % bgSlides.length) + bgSlides.length) % bgSlides.length;
      if (normalized === currentBgIdx && bgSlides[normalized].classList.contains('is-active')) {
        return;
      }
      currentBgIdx = normalized;
      bgSlides.forEach((slide, i) => slide.classList.toggle('is-active', i === currentBgIdx));
    }

    function updateBgOverlay(pct) {
      if (!bgOverlay || !bgSlides.length || prefersReducedMotionBg) return;
      const shiftPx = -(pct * 0.22).toFixed(1);
      if (shiftPx !== lastBgShift) {
        lastBgShift = shiftPx;
        bgOverlay.style.setProperty('--bg-shift', `${shiftPx}px`);
      }
    }

    if (bgSlides.length > 1 && !prefersReducedMotionBg) {
      setInterval(() => {
        if (document.hidden) return;
        setBgSlide(currentBgIdx + 1);
      }, 5000);
    }

    /* --- Unified rAF Scroll Handler (Zero Synchronous Reflow in Touch Scroll) --- */
    const mobileQuickDock = document.getElementById('mobile-quick-dock');
    const contactSection = document.getElementById('contact');
    const lightboxModalEl = document.getElementById('lightbox-modal');
    let visualRafPending = false;
    let lastHeaderScrolled = null;
    let lastBackToTopVisible = null;
    let lastMobileDockVisible = null;

    function updateMobileDock(scrollY) {
      if (!mobileQuickDock) return;
      const vw = window.innerWidth || document.documentElement.clientWidth || 1024;
      const vh = window.innerHeight || document.documentElement.clientHeight || 900;
      const drawerOpen = mobileDrawer && mobileDrawer.classList.contains('open');
      const modalOpen = lightboxModalEl && lightboxModalEl.classList.contains('active');
      let nearContact = false;
      if (contactSection) {
        nearContact = contactSection.getBoundingClientRect().top <= vh - 90;
      }
      const shouldShow = vw <= 768 && scrollY > 360 && !nearContact && !drawerOpen && !modalOpen;
      if (shouldShow !== lastMobileDockVisible) {
        lastMobileDockVisible = shouldShow;
        document.body.classList.toggle('has-mobile-dock', shouldShow);
      }
    }

    function updateVisualChrome() {
      visualRafPending = false;
      const scrollY = window.scrollY || window.pageYOffset;
      const docHeight = Math.max(
        document.documentElement.scrollHeight - window.innerHeight,
        1
      );
      const pct = Math.min(Math.max((scrollY / docHeight) * 100, 0), 100);

      sweepViewport();

      if (scrollProgress) {
        scrollProgress.style.width = pct.toFixed(2) + '%';
      }

      if (header) {
        const isScrolled = scrollY > 24;
        if (isScrolled !== lastHeaderScrolled) {
          lastHeaderScrolled = isScrolled;
          header.classList.toggle('scrolled', isScrolled);
        }
      }

      if (backToTopBtn) {
        const showTop = scrollY > 420;
        if (showTop !== lastBackToTopVisible) {
          lastBackToTopVisible = showTop;
          backToTopBtn.classList.toggle('show', showTop);
        }
      }

      if (backToTopRing) {
        const dashOffset = ringCircumference * (1 - pct / 100);
        backToTopRing.style.strokeDashoffset = `${dashOffset.toFixed(2)}`;
      }

      updateMobileDock(scrollY);
      updateBgOverlay(pct);
      updateStoryProgress();
      updateExpProgress();
      updateScrollSpy();
    }

    function handleScroll() {
      if (!visualRafPending) {
        visualRafPending = true;
        requestAnimationFrame(updateVisualChrome);
      }
    }

    /* --- Eased In-Page Smooth Scroll Controller (Desktop + Mobile Inertia Friendly) --- */
    let anchorScrollRaf = null;
    function smoothScrollToY(targetY, durationMs) {
      if (anchorScrollRaf) {
        cancelAnimationFrame(anchorScrollRaf);
        anchorScrollRaf = null;
      }
      const maxScroll = Math.max(
        document.documentElement.scrollHeight - window.innerHeight,
        0
      );
      const clampedTarget = Math.max(0, Math.min(targetY, maxScroll));
      if (prefersReducedMotion) {
        window.scrollTo(0, clampedTarget);
        return;
      }
      const startY = window.scrollY || window.pageYOffset;
      const delta = clampedTarget - startY;
      if (Math.abs(delta) < 2) return;

      const startTime = performance.now();
      const duration = Math.min(Math.max(durationMs || 580, 320), 750);

      function step(now) {
        const t = Math.min((now - startTime) / duration, 1);
        const eased = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
        window.scrollTo(0, Math.round(startY + delta * eased));
        if (t < 1) {
          anchorScrollRaf = requestAnimationFrame(step);
        } else {
          anchorScrollRaf = null;
        }
      }
      anchorScrollRaf = requestAnimationFrame(step);
    }

    ['wheel', 'touchstart'].forEach((evt) => {
      window.addEventListener(
        evt,
        () => {
          if (anchorScrollRaf) {
            cancelAnimationFrame(anchorScrollRaf);
            anchorScrollRaf = null;
          }
        },
        { passive: true }
      );
    });

    document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
      const href = anchor.getAttribute('href');
      if (!href || href.length < 2) return;
      anchor.addEventListener('click', (e) => {
        const target = document.querySelector(href);
        if (!target) return;
        e.preventDefault();
        if (mobileDrawer && mobileDrawer.classList.contains('open')) {
          setMobileMenu(false);
        }
        const headerBar = header ? header.querySelector('.header-inner') : null;
        const headerOffset = (headerBar ? headerBar.offsetHeight : 72) + 12;
        const targetY =
          href === '#top'
            ? 0
            : target.getBoundingClientRect().top + (window.scrollY || window.pageYOffset) - headerOffset;
        smoothScrollToY(targetY, 540);
      });
    });

    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('hashchange', () => {
      setTimeout(updateVisualChrome, 60);
    });
    window.addEventListener('resize', () => {
      if (window.innerWidth > 1024) {
        setMobileMenu(false);
      }
      handleScroll();
    });

    if (backToTopBtn) {
      backToTopBtn.addEventListener('click', () => {
        smoothScrollToY(0, 560);
      });
    }

    // Immediate & deferred sweeps (handles initial load & anchor jump links)
    updateVisualChrome();
    setTimeout(updateVisualChrome, 150);
    setTimeout(updateVisualChrome, 650);

    /* --- Live Website Iframe Loading & Scroll-Guard Controller --- */
    document.querySelectorAll('.live-browser-frame').forEach((frame) => {
      const iframe = frame.querySelector('iframe');
      const loader = frame.querySelector('.iframe-loading-overlay');
      const fallback = frame.querySelector('.iframe-fallback-banner');
      const scrollGuard = frame.querySelector('.iframe-scroll-guard');
      const toggleBtn = frame.querySelector('.iframe-interact-btn');

      function enableInteractiveMode(interactive) {
        if (!scrollGuard || !toggleBtn) return;
        frame.classList.toggle('interactive-unlocked', interactive);
        toggleBtn.setAttribute('aria-pressed', interactive ? 'true' : 'false');
        const label = toggleBtn.querySelector('.btn-label');
        if (label) {
          label.textContent = interactive ? 'Page Scroll Mode' : 'Interact Inside';
        }
      }

      if (scrollGuard) {
        scrollGuard.addEventListener('click', () => enableInteractiveMode(true));
      }
      if (toggleBtn) {
        toggleBtn.addEventListener('click', () => {
          enableInteractiveMode(!frame.classList.contains('interactive-unlocked'));
        });
      }

      if (iframe && loader) {
        let loaded = false;
        iframe.addEventListener('load', () => {
          loaded = true;
          loader.classList.add('is-hidden');
        });
        iframe.addEventListener('error', () => {
          loader.classList.add('is-hidden');
          if (fallback) fallback.classList.add('visible');
        });
        setTimeout(() => {
          if (!loaded) {
            loader.classList.add('is-hidden');
            if (fallback) fallback.classList.add('visible');
          }
        }, 6500);
      }
    });

    /* --- Initialize Lightbox Gallery Index --- */
    buildLightboxGallery();

    /* --- Interactive About Capability Explorer & Full-Funnel Sync --- */
    const aboutTabs = Array.from(document.querySelectorAll('.about-pillar-card[data-pillar-key]'));
    const aboutPipelineSteps = Array.from(document.querySelectorAll('.about-pipeline-step[data-sync-pillar]'));
    const aboutSpotlight = document.getElementById('about-spotlight');
    const aboutActiveIndexEl = document.getElementById('about-active-index');
    const spotTitleEl = document.getElementById('about-spot-title');
    const spotKpiEl = document.getElementById('about-spot-kpi');
    const spotKpiLabelEl = document.getElementById('about-spot-kpi-label');
    const spotDescEl = document.getElementById('about-spot-desc');
    const spotMeterFillEl = document.getElementById('about-spot-meter-fill');
    const spotTagsEl = document.getElementById('about-spot-tags');
    const spotCtaEl = document.getElementById('about-spot-cta');

    function activateAboutPillar(key) {
      const targetTab = aboutTabs.find((btn) => btn.dataset.pillarKey === key) || aboutTabs[0];
      if (!targetTab) return;

      aboutTabs.forEach((btn) => {
        const active = btn === targetTab;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-selected', active ? 'true' : 'false');
      });

      const pipeSyncKey = key === 'geo' ? 'seo' : key;
      aboutPipelineSteps.forEach((step) => {
        step.classList.toggle('is-active', step.dataset.syncPillar === pipeSyncKey);
      });

      if (aboutActiveIndexEl && targetTab.dataset.pillarNum) {
        aboutActiveIndexEl.textContent = targetTab.dataset.pillarNum;
      }

      if (aboutSpotlight) {
        const theme = targetTab.dataset.theme || 'blue';
        aboutSpotlight.classList.remove('is-theme-blue', 'is-theme-purple', 'is-theme-emerald', 'is-theme-amber', 'is-switching');
        aboutSpotlight.offsetWidth;
        aboutSpotlight.classList.add(`is-theme-${theme}`, 'is-switching');
      }

      if (spotTitleEl) spotTitleEl.textContent = targetTab.dataset.title || '';
      if (spotKpiEl) spotKpiEl.textContent = targetTab.dataset.kpi || '';
      if (spotKpiLabelEl) spotKpiLabelEl.textContent = targetTab.dataset.kpiLabel || '';
      if (spotDescEl) spotDescEl.textContent = targetTab.dataset.desc || '';
      if (spotMeterFillEl) spotMeterFillEl.style.width = targetTab.dataset.meter || '92%';

      if (spotTagsEl) {
        const tags = (targetTab.dataset.tags || '').split('|').filter(Boolean);
        spotTagsEl.innerHTML = '';
        tags.forEach((txt) => {
          const span = document.createElement('span');
          span.className = 'about-spot-tag';
          span.textContent = txt.trim();
          spotTagsEl.appendChild(span);
        });
      }

      if (spotCtaEl) {
        spotCtaEl.textContent = targetTab.dataset.ctaText || 'Explore More →';
        spotCtaEl.setAttribute('href', targetTab.dataset.ctaHref || '#case-studies');
        spotCtaEl.dataset.filter = targetTab.dataset.filter || '';
      }
    }

    if (aboutTabs.length && aboutSpotlight) {
      aboutTabs.forEach((tab, idx) => {
        tab.addEventListener('click', () => activateAboutPillar(tab.dataset.pillarKey));
        tab.addEventListener('keydown', (e) => {
          if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
            e.preventDefault();
            const next = aboutTabs[(idx + 1) % aboutTabs.length];
            activateAboutPillar(next.dataset.pillarKey);
            next.focus();
          } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
            e.preventDefault();
            const prev = aboutTabs[(idx - 1 + aboutTabs.length) % aboutTabs.length];
            activateAboutPillar(prev.dataset.pillarKey);
            prev.focus();
          }
        });
      });

      aboutPipelineSteps.forEach((step) => {
        step.addEventListener('click', () => activateAboutPillar(step.dataset.syncPillar));
      });

      if (spotCtaEl) {
        spotCtaEl.addEventListener('click', () => {
          const cat = spotCtaEl.dataset.filter;
          if (cat && typeof filterCaseStudies === 'function') {
            filterCaseStudies(cat);
          }
        });
      }
    }

    /* --- Why Companies Hire Me: Role-Focus Filter Controller --- */
    const hireGrid = document.getElementById('why-hire-grid');
    const hireFilterBtns = Array.from(document.querySelectorAll('.hire-filter-btn[data-hire-filter]'));
    const hireFilterStatusEl = document.getElementById('hire-filter-status');
    const hireCards = hireGrid ? Array.from(hireGrid.querySelectorAll('.why-hire-card')) : [];
    const hireStatusMap = {
      all: 'Showing all 8 core strengths across SEO, paid growth, and web engineering',
      seo: 'SEO & AI Search focus: 300+ Page-1 keywords, technical crawl hygiene, and AI Mode citations',
      growth: 'Leads & Global Scale focus: 5 international markets, 700+ qualified leads, and 10+ industries',
      build: 'Web & Execution focus: 6+ live CRM/business portals and 50+ multi-brand project sprints'
    };

    if (hireGrid && hireFilterBtns.length && hireCards.length) {
      hireFilterBtns.forEach((btn) => {
        btn.addEventListener('click', () => {
          const filter = btn.dataset.hireFilter || 'all';
          hireFilterBtns.forEach((b) => {
            const active = b === btn;
            b.classList.toggle('active', active);
            b.setAttribute('aria-pressed', active ? 'true' : 'false');
          });

          hireGrid.classList.toggle('is-filtered', filter !== 'all');

          let visibleIdx = 0;
          hireCards.forEach((card) => {
            const match = filter === 'all' || card.dataset.hireCat === filter;
            card.classList.toggle('is-filtered-out', !match);
            if (match) {
              card.style.setProperty('--reveal-delay', '0ms');
              activateElement(card);
              card.style.animation = 'none';
              card.offsetHeight;
              card.style.animation = `filterPopSlide 0.34s cubic-bezier(0.16, 1, 0.3, 1) ${Math.min(visibleIdx * 35, 160)}ms both`;
              visibleIdx++;
            }
          });

          if (hireFilterStatusEl) {
            hireFilterStatusEl.textContent = hireStatusMap[filter] || hireStatusMap.all;
          }
        });
      });
    }

    window.__portfolioActivateElement = activateElement;
    window.__portfolioSweepViewport = sweepViewport;
  });
})();

/* ==========================================
   3. CASE STUDY CATEGORY FILTERING
   ========================================== */
function filterCaseStudies(category, event) {
  const buttons = document.querySelectorAll('.case-filter-btn');
  buttons.forEach((btn) => {
    btn.classList.remove('active');
    btn.setAttribute('aria-pressed', 'false');
  });
  const activeBtn =
    (event && event.currentTarget && event.currentTarget.classList
      ? event.currentTarget
      : event && event.target && event.target.closest
        ? event.target.closest('.case-filter-btn')
        : null) ||
    Array.from(buttons).find((b) => (b.getAttribute('onclick') || '').includes(`'${category}'`));
  if (activeBtn) {
    activeBtn.classList.add('active');
    activeBtn.setAttribute('aria-pressed', 'true');
  }

  const headers = document.querySelectorAll('.case-study-category-header');
  const cards = document.querySelectorAll('.case-study-card');
  let visibleCount = 0;

  headers.forEach((hdr) => {
    const match = category === 'all' || hdr.dataset.category === category;
    hdr.classList.toggle('is-filtered-out', !match);
    if (match && window.__portfolioActivateElement) {
      hdr.style.setProperty('--reveal-delay', '0ms');
      window.__portfolioActivateElement(hdr);
    }
  });

  cards.forEach((card) => {
    const match = category === 'all' || card.dataset.category === category;
    card.classList.toggle('is-filtered-out', !match);
    if (match) {
      card.style.setProperty('--reveal-delay', '0ms');
      if (window.__portfolioActivateElement) {
        window.__portfolioActivateElement(card);
        card.querySelectorAll('.anim-reveal, .scroll-reveal').forEach((child) => {
          child.style.setProperty('--reveal-delay', '0ms');
          window.__portfolioActivateElement(child);
        });
      }
      card.style.animation = 'none';
      card.offsetHeight;
      card.style.animation = `filterPopSlide 0.35s cubic-bezier(0.16, 1, 0.3, 1) ${Math.min(visibleCount * 40, 160)}ms both`;
      visibleCount++;
    }
  });

  const statusEl = document.getElementById('case-filter-status');
  if (statusEl) {
    const labelMap = {
      all: 'Showing all 12 verified client case studies',
      seo: 'Showing 6 SEO & Google AI Mode case studies',
      meta: 'Showing 5 Meta Ads performance marketing case studies',
      google: 'Showing 1 Google Search Ads (PPC) case study'
    };
    statusEl.textContent = labelMap[category] || `Showing ${visibleCount} case studies`;
  }
}

/* ==========================================
   4. TAB SWITCHER WITH STAGGERED ENTRANCE
   ========================================== */
function switchTab(event, tabId) {
  const panes = document.querySelectorAll('.tab-pane');
  panes.forEach((pane) => pane.classList.remove('active'));

  const buttons = document.querySelectorAll('.tab-btn');
  buttons.forEach((btn) => {
    btn.classList.remove('active');
    btn.setAttribute('aria-selected', 'false');
  });

  const targetPane = document.getElementById(tabId);
  if (targetPane) {
    targetPane.classList.add('active');
    const cards = targetPane.querySelectorAll('.project-link-card');
    cards.forEach((card, idx) => {
      card.style.animation = 'none';
      card.offsetHeight;
      card.style.animation = `filterPopSlide 0.32s cubic-bezier(0.16, 1, 0.3, 1) ${idx * 35}ms both`;
    });
  }

  if (event && event.currentTarget) {
    event.currentTarget.classList.add('active');
    event.currentTarget.setAttribute('aria-selected', 'true');
  }
}

/* ==========================================
   5. LIGHTBOX MODAL + GALLERY NAVIGATION
   ========================================== */
let lightboxGallery = [];
let lightboxCurrentIdx = -1;

function buildLightboxGallery() {
  lightboxGallery = [];
  document.querySelectorAll('[onclick*="openLightbox("]').forEach((el) => {
    const attr = el.getAttribute('onclick') || '';
    const m = attr.match(/openLightbox\(\s*'([^']+)'\s*,\s*'((?:\\'|[^'])*)'\s*\)/);
    if (m) {
      lightboxGallery.push({
        src: m[1],
        title: m[2].replace(/\\'/g, "'")
      });
    }
  });
}

function renderLightboxItem(src, title) {
  const img = document.getElementById('lightbox-img-el');
  const titleEl = document.getElementById('lightbox-title-el');
  const counterEl = document.getElementById('lightbox-counter-el');

  if (img) {
    img.classList.add('is-switching');
    img.src = src;
    img.alt = title || 'Zoomed Chart View';
    setTimeout(() => img.classList.remove('is-switching'), 160);
  }
  if (titleEl) {
    titleEl.textContent = title || 'Zoomed Chart View';
  }
  if (counterEl) {
    if (lightboxCurrentIdx >= 0 && lightboxGallery.length > 1) {
      counterEl.textContent = `${lightboxCurrentIdx + 1} / ${lightboxGallery.length}`;
      counterEl.style.display = 'inline-flex';
    } else {
      counterEl.style.display = 'none';
    }
  }
}

function openLightbox(src, title) {
  if (lightboxGallery.length === 0) {
    buildLightboxGallery();
  }
  lightboxCurrentIdx = lightboxGallery.findIndex((item) => item.src === src);
  renderLightboxItem(src, title);

  const modal = document.getElementById('lightbox-modal');
  if (modal) {
    modal.classList.add('active');
    document.body.style.overflow = 'hidden';
    document.body.classList.remove('has-mobile-dock');
  }
}

function navigateLightbox(step, event) {
  if (event) event.stopPropagation();
  if (!lightboxGallery.length) return;
  if (lightboxCurrentIdx < 0) lightboxCurrentIdx = 0;
  lightboxCurrentIdx = (lightboxCurrentIdx + step + lightboxGallery.length) % lightboxGallery.length;
  const item = lightboxGallery[lightboxCurrentIdx];
  renderLightboxItem(item.src, item.title);
}

function closeLightbox() {
  const modal = document.getElementById('lightbox-modal');
  if (modal) {
    modal.classList.remove('active');
    document.body.style.overflow = '';
  }
}

/* Mobile & Tablet Touch-Swipe Navigation Inside Lightbox */
(() => {
  let touchStartX = 0;
  let touchStartY = 0;
  document.addEventListener(
    'touchstart',
    (e) => {
      const modal = document.getElementById('lightbox-modal');
      if (!modal || !modal.classList.contains('active') || !e.changedTouches.length) return;
      touchStartX = e.changedTouches[0].clientX;
      touchStartY = e.changedTouches[0].clientY;
    },
    { passive: true }
  );
  document.addEventListener(
    'touchend',
    (e) => {
      const modal = document.getElementById('lightbox-modal');
      if (!modal || !modal.classList.contains('active') || !e.changedTouches.length) return;
      const dx = e.changedTouches[0].clientX - touchStartX;
      const dy = e.changedTouches[0].clientY - touchStartY;
      if (Math.abs(dx) > 42 && Math.abs(dy) < 60) {
        navigateLightbox(dx < 0 ? 1 : -1);
      }
    },
    { passive: true }
  );
})();

document.addEventListener('keydown', (e) => {
  const modal = document.getElementById('lightbox-modal');
  if (!modal || !modal.classList.contains('active')) return;
  if (e.key === 'Escape') {
    closeLightbox();
  } else if (e.key === 'ArrowRight') {
    navigateLightbox(1);
  } else if (e.key === 'ArrowLeft') {
    navigateLightbox(-1);
  }
});

/* ==========================================
   6. COPY TO CLIPBOARD & TOAST NOTIFICATION
   ========================================== */
let toastTimer = null;

function showToast(message) {
  const toast = document.getElementById('toast-notification');
  if (!toast) return;
  toast.textContent = message;
  toast.classList.add('show');
  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toast.classList.remove('show');
  }, 2600);
}

function copyContactText(value, label) {
  if (navigator.clipboard && window.isSecureContext) {
    navigator.clipboard
      .writeText(value)
      .then(() => showToast(`${label} copied to clipboard`))
      .catch(() => fallbackCopy(value, label));
  } else {
    fallbackCopy(value, label);
  }
}

function fallbackCopy(value, label) {
  const tmp = document.createElement('textarea');
  tmp.value = value;
  tmp.style.position = 'fixed';
  tmp.style.opacity = '0';
  document.body.appendChild(tmp);
  tmp.focus();
  tmp.select();
  try {
    document.execCommand('copy');
    showToast(`${label} copied to clipboard`);
  } catch (_) {
    showToast(`${label}: ${value}`);
  }
  document.body.removeChild(tmp);
}
