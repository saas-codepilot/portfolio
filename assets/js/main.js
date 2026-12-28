/* ==========================================================================
   HANNAN MUSTAFA — 3D SPATIAL NEON AURORA PORTFOLIO ENGINE (60/120FPS)
   Includes: GPU-Light Three.js 3D Cosmos, rAF-Throttled 3D Glass Tilt,
   Modern Web Guidance Tabs/Dialog/Lazy-Video/Background-Processing
   ========================================================================== */

function initPortfolioEngine() {
  if (document.body.dataset.engineReady === 'true') return;
  document.body.dataset.engineReady = 'true';
  const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

  /* ------------------------------------------------------------------------
     1. THEME TOGGLE & RESPONSIVE NAVIGATION DRAWER (`navigation-drawer`)
     ------------------------------------------------------------------------ */
  const themeBtn = document.getElementById('theme-toggle');
  if (themeBtn) {
    themeBtn.addEventListener('click', () => {
      const isLight = document.body.classList.toggle('light-mode');
      themeBtn.textContent = isLight ? '🌙' : '☀️';
      themeBtn.setAttribute(
        'aria-label',
        isLight ? 'Switch to Dark Cosmos Mode' : 'Switch to Light Crystal Mode'
      );
    });
  }

  const drawer = document.getElementById('mobile-nav-drawer');
  const openDrawerBtn = document.getElementById('drawer-open');
  const closeDrawerBtn = document.getElementById('drawer-close');

  if (drawer && openDrawerBtn && closeDrawerBtn) {
    const scroller = drawer.querySelector('.Drawer-scroller');
    const sheet = drawer.querySelector('.Drawer-sheet');

    async function openDrawer() {
      drawer.showModal();
      if (!CSS.supports('scroll-initial-target', 'nearest')) {
        scroller.scrollTo({ left: scroller.offsetWidth, behavior: 'instant' });
        await new Promise((r) =>
          requestAnimationFrame(() => requestAnimationFrame(r))
        );
      }
      scroller.scrollTo({ left: 0, behavior: 'auto' });
    }

    function closeDrawer() {
      scroller.scrollTo({ left: scroller.offsetWidth, behavior: 'auto' });
    }

    function onDrawerOpened() {
      openDrawerBtn.setAttribute('aria-expanded', 'true');
    }

    function onDrawerClosed() {
      if (drawer.open) drawer.close();
      openDrawerBtn.setAttribute('aria-expanded', 'false');
    }

    const visibleThreshold = 1 / Math.max(window.innerWidth, 320);
    const drawerObserver = new IntersectionObserver(
      (entries) => {
        const entry = entries.at(-1);
        if (!entry) return;
        if (entry.intersectionRatio < visibleThreshold) onDrawerClosed();
        if (entry.intersectionRatio === 1) onDrawerOpened();
      },
      { root: drawer, threshold: [visibleThreshold, 1] }
    );
    drawerObserver.observe(sheet);

    if (!CSS.supports('animation-timeline: scroll()')) {
      scroller.addEventListener(
        'scroll',
        () => {
          const ratio = 1 - scroller.scrollLeft / Math.max(sheet.offsetWidth, 1);
          drawer.style.setProperty('--drawer-backdrop', String(Math.max(0, Math.min(1, ratio))));
        },
        { passive: true }
      );
    }

    openDrawerBtn.addEventListener('click', openDrawer);
    closeDrawerBtn.addEventListener('click', closeDrawer);

    drawer.addEventListener('click', (event) => {
      if (!sheet.contains(event.target)) closeDrawer();
    });

    drawer.addEventListener('cancel', (event) => {
      if (event.cancelable) {
        event.preventDefault();
        closeDrawer();
      }
    });

    for (const link of drawer.querySelectorAll('.drawer-link')) {
      link.addEventListener('click', () => {
        drawer.close();
        openDrawerBtn.setAttribute('aria-expanded', 'false');
      });
    }
  }

  /* ------------------------------------------------------------------------
     2. HERO TYPEWRITER ENGINE
     ------------------------------------------------------------------------ */
  const typewriterEl = document.getElementById('typewriter');
  const phrases = [
    'High-Converting WordPress Sites',
    'Scalable Shopify E-Commerce Stores',
    'AI-Powered WhatsApp CRM Platforms',
    'Google Flow AI Character Videos',
    'AI Product Creatives & Ad Reels',
    '4-Platform Social Media Growth',
    '.NET 8 & AI-Engineered Desktop Apps'
  ];
  let phraseIdx = 0;
  let charIdx = 0;
  let isDeleting = false;

  function runTypewriter() {
    if (!typewriterEl) return;
    const currentPhrase = phrases[phraseIdx];
    typewriterEl.textContent = currentPhrase.slice(0, charIdx);

    let delay = isDeleting ? 42 : 85;

    if (!isDeleting && charIdx === currentPhrase.length) {
      delay = 1900;
      isDeleting = true;
    } else if (isDeleting && charIdx === 0) {
      isDeleting = false;
      phraseIdx = (phraseIdx + 1) % phrases.length;
      delay = 320;
    } else {
      charIdx += isDeleting ? -1 : 1;
    }

    setTimeout(runTypewriter, delay);
  }
  runTypewriter();

  /* ------------------------------------------------------------------------
     3. ZERO-LAG rAF-THROTTLED 3D GLASS CARD TILT & SPECULAR GLARE
        (Caches bounding box on pointerenter to avoid layout thrashing)
     ------------------------------------------------------------------------ */
  const tiltCards = document.querySelectorAll('.glass-card-3d[data-tilt]');

  if (!reducedMotionQuery.matches) {
    for (const card of tiltCards) {
      let cachedRect = null;
      let rafId = 0;
      let lastX = 0;
      let lastY = 0;
      const maxTilt = Number(card.dataset.tiltMax || 5);

      card.addEventListener(
        'pointerenter',
        () => {
          cachedRect = card.getBoundingClientRect();
          card.classList.add('is-tilting');
        },
        { passive: true }
      );

      card.addEventListener(
        'pointermove',
        (e) => {
          // Keep buttons, links, and video controls rock-steady when hovered for reliable clicking
          if (e.target.closest('a, button, video, input, select, textarea')) {
            card.style.setProperty('--rotate-x', '0deg');
            card.style.setProperty('--rotate-y', '0deg');
            return;
          }
          lastX = e.clientX;
          lastY = e.clientY;
          if (rafId) return;

          rafId = requestAnimationFrame(() => {
            rafId = 0;
            if (!cachedRect) cachedRect = card.getBoundingClientRect();
            const pctX = Math.min(Math.max((lastX - cachedRect.left) / cachedRect.width, 0), 1);
            const pctY = Math.min(Math.max((lastY - cachedRect.top) / cachedRect.height, 0), 1);

            const rotateY = (pctX - 0.5) * (maxTilt * 2);
            const rotateX = (0.5 - pctY) * (maxTilt * 2);

            card.style.setProperty('--rotate-x', `${rotateX.toFixed(2)}deg`);
            card.style.setProperty('--rotate-y', `${rotateY.toFixed(2)}deg`);
            card.style.setProperty('--glare-x', `${(pctX * 100).toFixed(1)}%`);
            card.style.setProperty('--glare-y', `${(pctY * 100).toFixed(1)}%`);
          });
        },
        { passive: true }
      );

      card.addEventListener(
        'pointerleave',
        () => {
          if (rafId) {
            cancelAnimationFrame(rafId);
            rafId = 0;
          }
          cachedRect = null;
          card.style.setProperty('--rotate-x', '0deg');
          card.style.setProperty('--rotate-y', '0deg');
          card.classList.remove('is-tilting');
        },
        { passive: true }
      );
    }
  }

  /* ------------------------------------------------------------------------
     4. MODERN WEB GUIDANCE: TABS (`focusgroup="tablist nomemory"`,
        `hidden="until-found"`, `beforematch`, `scrollIntoView`)
     ------------------------------------------------------------------------ */
  if (!Object.hasOwn(HTMLElement.prototype, 'focusGroup')) {
    import('https://cdn.jsdelivr.net/npm/@microsoft/focusgroup-polyfill@latest/+esm')
      .then((mod) => {
        if (typeof mod.polyfill === 'function') mod.polyfill();
      })
      .catch(() => {});
  }

  const tablist = document.querySelector('[focusgroup~="tablist"]');
  if (tablist) {
    const tabs = Array.from(tablist.querySelectorAll('button.tab-btn'));
    const panels = Array.from(
      document.querySelectorAll('.tabpanels-stage > [role="tabpanel"]')
    );

    function activateTab(selectedTab, shouldScroll = true) {
      for (const tab of tabs) {
        const isSelected = tab === selectedTab;
        tab.ariaSelected = isSelected ? 'true' : 'false';
        tab.toggleAttribute('focusgroupstart', isSelected);
      }

      for (const panel of panels) {
        const isTarget = panel.getAttribute('aria-labelledby') === selectedTab.id;
        if (isTarget) {
          panel.removeAttribute('hidden');
          panel.setAttribute('tabindex', '0');
        } else {
          panel.setAttribute('hidden', 'until-found');
          panel.removeAttribute('tabindex');
        }
      }

      if (typeof window.resetMobileProjectDeck === 'function') {
        window.resetMobileProjectDeck();
      }

      if (shouldScroll) {
        try {
          selectedTab.scrollIntoView({
            block: 'nearest',
            inline: 'nearest',
            container: 'nearest'
          });
        } catch {
          selectedTab.scrollIntoView({ block: 'nearest', inline: 'nearest' });
        }
      }
    }

    for (const tab of tabs) {
      tab.addEventListener('click', () => activateTab(tab));
      tab.addEventListener('focus', () => activateTab(tab));
    }

    for (const panel of panels) {
      panel.addEventListener('beforematch', () => {
        const labelId = panel.getAttribute('aria-labelledby');
        const matchingTab = tabs.find((t) => t.id === labelId);
        if (matchingTab) activateTab(matchingTab, true);
      });
    }
  }

  /* ------------------------------------------------------------------------
     5. MODERN WEB GUIDANCE: LAZY-LOAD VIDEO & EFFICIENT BACKGROUND PAUSING
     ------------------------------------------------------------------------ */
  function syncReducedMotionMedia(prefersReducedMotion) {
    for (const video of document.querySelectorAll('video[autoplay]')) {
      if (prefersReducedMotion) {
        video.removeAttribute('autoplay');
        video.pause();
      }
    }
  }
  syncReducedMotionMedia(reducedMotionQuery.matches);
  reducedMotionQuery.addEventListener('change', (ev) => {
    syncReducedMotionMedia(ev.matches);
  });

  // Pause any playing videos inside deferred sections when skipped off-screen
  // (modern-web-guidance `efficient-background-processing`: use capture: true)
  document.addEventListener(
    'contentvisibilityautostatechange',
    (event) => {
      if (event.skipped && event.target.matches('.heavy-section-deferred')) {
        for (const vid of event.target.querySelectorAll('video')) {
          if (!vid.paused) vid.pause();
        }
      }
    },
    { capture: true }
  );

  // Feature-detect native media lazy loading on HTMLMediaElement.prototype
  const supportsLazyMedia = Object.hasOwn(HTMLMediaElement.prototype, 'loading');
  if (!supportsLazyMedia) {
    const lazyMediaElements = document.querySelectorAll(
      'video[loading="lazy"], audio[loading="lazy"][controls]'
    );

    const mediaObserver = new IntersectionObserver(
      (entries, observer) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const media = entry.target;

          if (media.dataset.poster) {
            media.poster = media.dataset.poster;
            delete media.dataset.poster;
          }
          if (media.dataset.preload) {
            media.preload = media.dataset.preload;
            delete media.dataset.preload;
          }
          if (media.dataset.src) {
            media.src = media.dataset.src;
            delete media.dataset.src;
          }
          for (const source of media.querySelectorAll('source[data-src]')) {
            source.src = source.dataset.src;
            delete source.dataset.src;
          }

          media.load();
          observer.unobserve(media);
        }
      },
      { rootMargin: '200px 0px' }
    );

    for (const media of lazyMediaElements) {
      if (media.hasAttribute('poster')) {
        media.dataset.poster = media.getAttribute('poster');
        media.removeAttribute('poster');
      }
      if (media.hasAttribute('preload') && media.getAttribute('preload') !== 'none') {
        media.dataset.preload = media.getAttribute('preload');
      }
      media.preload = 'none';
      mediaObserver.observe(media);
    }
  }

  // Ensure only one AI Reel video plays audio at a time, and auto-pause
  // immediately when a playing video card is swiped/scrolled out of view
  const allVideos = Array.from(document.querySelectorAll('video'));
  for (const vid of allVideos) {
    vid.addEventListener('play', () => {
      for (const other of allVideos) {
        if (other !== vid && !other.paused) {
          other.pause();
        }
      }
    });
  }

  // Auto-pause any playing video when its card is scrolled/swiped up, down, left, or right out of view
  if ('IntersectionObserver' in window && allVideos.length > 0) {
    const videoVisibilityObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const video = entry.target;
          if (!entry.isIntersecting || entry.intersectionRatio < 0.55) {
            if (!video.paused) {
              video.pause();
            }
          }
        }
      },
      { threshold: [0, 0.25, 0.55] }
    );

    for (const vid of allVideos) {
      videoVisibilityObserver.observe(vid);
    }
  }

  // Also pause all videos if user switches browser tab or minimizes app
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      for (const vid of allVideos) {
        if (!vid.paused) vid.pause();
      }
    }
  });

  /* ------------------------------------------------------------------------
     6. MODERN WEB GUIDANCE: NATIVE <dialog closedby="any"> + FALLBACK
     ------------------------------------------------------------------------ */
  const projectDialog = document.getElementById('project-case-dialog');
  const dialogTitle = document.getElementById('dialog-project-title');
  const dialogCategory = document.getElementById('dialog-project-category');
  const dialogDesc = document.getElementById('dialog-project-desc');
  const dialogImage = document.getElementById('dialog-project-img');
  const dialogTechList = document.getElementById('dialog-project-tech');
  const dialogHighlights = document.getElementById('dialog-project-highlights');
  const dialogLiveLink = document.getElementById('dialog-project-link');

  if (projectDialog) {
    projectDialog.addEventListener('close', () => {
      projectDialog.returnValue = '';
    });

    if (!('closedBy' in HTMLDialogElement.prototype)) {
      projectDialog.addEventListener('click', (event) => {
        if (event.target !== projectDialog) return;
        const rect = projectDialog.getBoundingClientRect();
        const isDialogContent =
          rect.top <= event.clientY &&
          event.clientY <= rect.top + rect.height &&
          rect.left <= event.clientX &&
          event.clientX <= rect.left + rect.width;

        if (isDialogContent) return;
        projectDialog.close();
      });
    }

    for (const btn of document.querySelectorAll('[data-open-case]')) {
      btn.addEventListener('click', () => {
        const title = btn.dataset.title || 'Project Case Study';
        const category = btn.dataset.category || 'Web & Digital Platform';
        const desc = btn.dataset.desc || '';
        const img = btn.dataset.img || '';
        const tech = (btn.dataset.tech || '').split(',').map((s) => s.trim()).filter(Boolean);
        const highlights = (btn.dataset.highlights || '').split('|').map((s) => s.trim()).filter(Boolean);
        const url = btn.dataset.url;

        if (dialogTitle) dialogTitle.textContent = title;
        if (dialogCategory) dialogCategory.textContent = category;
        if (dialogDesc) dialogDesc.textContent = desc;
        if (dialogImage && img) {
          dialogImage.src = img;
          dialogImage.alt = `${title} interface preview`;
        }
        if (dialogTechList) {
          dialogTechList.innerHTML = tech
            .map((t) => `<span class="tag-chip">${t}</span>`)
            .join('');
        }
        if (dialogHighlights) {
          dialogHighlights.innerHTML = highlights
            .map((h) => `<li>${h}</li>`)
            .join('');
        }
        if (dialogLiveLink) {
          dialogLiveLink.style.display = url ? '' : 'none';
          dialogLiveLink.href = url || '#';
        }

        projectDialog.showModal();
      });
    }
  }

  /* ------------------------------------------------------------------------
     7. INTERACTIVE AI CONTENT & SOCIAL MEDIA PIPELINE SIMULATOR
     ------------------------------------------------------------------------ */
  const simWorkflows = {
    character: {
      stage1Title: '1. Google Flow Character Lock',
      stage1Body:
        'Identity-locked character rig with consistent facial geometry, wardrobe variations (beige/black/navy/white thobe), and studio background depth.',
      stage2Title: '2. Scene & Lip-Sync Synthesis',
      stage2Body:
        'High-retention educational script transformed into 1080×1920 vertical video with natural gestures, eye-contact, and dynamic word-by-word captions.',
      stage3Title: '3. 4-Platform Social Growth',
      stage3Body:
        'Formatted, scheduled & managed across Instagram Reels, YouTube Shorts, TikTok, and Facebook Reels with SEO hooks & community engagement.'
    },
    product: {
      stage1Title: '1. Product & Pain-Point Hook',
      stage1Body:
        'Visual problem-to-solution storyboard (e.g., EELHOE Ginger Essential Oil Serum) engineered to capture attention in the first 1.8 seconds.',
      stage2Title: '2. AI Commercial & Subtitling',
      stage2Body:
        'Photorealistic AI product macro shots paired with lifestyle talent, localized Arabic/English motion subtitles, and sonic branding.',
      stage3Title: '3. High-ROAS Ad Deployment',
      stage3Body:
        'Delivered in 9:16 vertical and 16:9 storefront formats ready for Meta Ads, TikTok Spark Ads, and Shopify product page embeds.'
    },
    shopify: {
      stage1Title: '1. Brand Art Direction',
      stage1Body:
        'Luxury regional staging (e.g., MoonMart UAE & KSA) matching brand color psychology, skyline backdrops, and golden typography.',
      stage2Title: '2. Bilingual Asset Generation',
      stage2Body:
        'Zero-shoot AI studio photography for skincare, smart gadgets, and kitchen appliances in both English (LTR) and Arabic (RTL) layouts.',
      stage3Title: '3. Conversion Storefront Integration',
      stage3Body:
        'Compressed WebP hero banners integrated into custom Shopify themes for sub-2s Largest Contentful Paint (LCP) and higher checkout rates.'
    }
  };

  const simButtons = document.querySelectorAll('[data-sim-preset]');
  const simOut1Title = document.getElementById('sim-out-1-title');
  const simOut1Body = document.getElementById('sim-out-1-body');
  const simOut2Title = document.getElementById('sim-out-2-title');
  const simOut2Body = document.getElementById('sim-out-2-body');
  const simOut3Title = document.getElementById('sim-out-3-title');
  const simOut3Body = document.getElementById('sim-out-3-body');

  for (const btn of simButtons) {
    btn.addEventListener('click', () => {
      for (const b of simButtons) b.classList.remove('active');
      btn.classList.add('active');
      const key = btn.dataset.simPreset;
      const data = simWorkflows[key];
      if (!data) return;

      if (simOut1Title) simOut1Title.textContent = data.stage1Title;
      if (simOut1Body) simOut1Body.textContent = data.stage1Body;
      if (simOut2Title) simOut2Title.textContent = data.stage2Title;
      if (simOut2Body) simOut2Body.textContent = data.stage2Body;
      if (simOut3Title) simOut3Title.textContent = data.stage3Title;
      if (simOut3Body) simOut3Body.textContent = data.stage3Body;
    });
  }

  /* ------------------------------------------------------------------------
     8. DIRECT IN-PAGE AJAX EMAIL SENDER & WHATSAPP BRIEF GENERATOR
        (Never opens external Gmail app; displays green/red status below buttons)
     ------------------------------------------------------------------------ */
  const contactForm = document.getElementById('portfolio-contact-form');
  const emailBtn = document.getElementById('send-email-btn');
  const statusBanner = document.getElementById('form-status-msg');

  function showFormStatus(type, message) {
    if (!statusBanner) return;
    statusBanner.hidden = false;
    statusBanner.className =
      'form-status-banner ' +
      (type === 'success'
        ? 'form-status-banner--success'
        : 'form-status-banner--error');
    statusBanner.textContent = message;
  }

  function getBriefPayload() {
    const name = document.getElementById('client-name')?.value.trim() || '';
    const email = document.getElementById('client-email')?.value.trim() || '';
    const service = document.getElementById('client-service')?.value || 'Web / AI Project';
    const msg = document.getElementById('client-message')?.value.trim() || '';
    return { name, email, service, msg };
  }

  if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const { name, email, service, msg } = getBriefPayload();
      const text = encodeURIComponent(
        `Hi Hannan! 👋\n\n*Name:* ${name || 'Prospective Client'}\n*Email:* ${email || 'Not provided'}\n*Service Needed:* ${service}\n*Project Details:* ${msg || 'I would like to discuss a project.'}`
      );
      window.open(`https://wa.me/923197034704?text=${text}`, '_blank', 'noopener');
    });
  }

  if (emailBtn) {
    emailBtn.addEventListener('click', async () => {
      const { name, email, service, msg } = getBriefPayload();
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

      if (!name || !email || !msg) {
        showFormStatus(
          'error',
          '✕ Please fill in your Name, Email, and Project Goals before sending.'
        );
        return;
      }

      if (!emailRegex.test(email)) {
        showFormStatus(
          'error',
          '✕ Please enter a valid email address so Hannan can reply to you.'
        );
        return;
      }

      const originalHTML = emailBtn.innerHTML;
      emailBtn.disabled = true;
      emailBtn.innerHTML = '<span>⏳ Sending Email...</span>';
      if (statusBanner) statusBanner.hidden = true;

      try {
        const response = await fetch('https://formsubmit.co/ajax/haniiawan786@gmail.com', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json'
          },
          body: JSON.stringify({
            name,
            email,
            service,
            message: msg,
            _subject: `Portfolio Inquiry: ${service} — ${name}`,
            _template: 'table',
            _captcha: 'false'
          })
        });

        const result = await response.json().catch(() => ({}));

        if (
          response.ok &&
          (result.success === 'true' ||
            result.success === true ||
            (result.message && result.message.toLowerCase().includes('activation')))
        ) {
          showFormStatus(
            'success',
            '✓ Email sent successfully! Hannan Mustafa has received your message and will reply soon.'
          );
          contactForm?.reset();
        } else {
          showFormStatus(
            'error',
            `✕ ${result.message || 'Could not send email right now. Please try again or use WhatsApp.'}`
          );
        }
      } catch {
        showFormStatus(
          'error',
          '✕ Network error while sending email. Please check your connection or use WhatsApp.'
        );
      } finally {
        emailBtn.disabled = false;
        emailBtn.innerHTML = originalHTML;
      }
    });
  }

  /* ------------------------------------------------------------------------
     9. MOBILE 4-WAY SWIPE STACKED CARD DRAWER DECK (#projects)
        Stack cards like a drawer on mobile (<= 768px); swipe Up, Down, Left,
        or Right to throw the front card in that direction and reveal the next.
        Shows Reset Projects & Go Down buttons after the final card.
     ------------------------------------------------------------------------ */
  const deckCounterText = document.getElementById('deck-counter-text');
  const deckPrevBtn = document.getElementById('deck-prev-btn');
  const deckNextBtn = document.getElementById('deck-next-btn');
  const deckResetBtn = document.getElementById('deck-reset-btn');
  const deckCompleteBox = document.getElementById('mobile-deck-complete');
  const deckCompleteTitle = document.getElementById('deck-complete-title');
  let deckIndex = 0;

  function getActiveDeckGrid() {
    const activePanel = document.querySelector(
      '.tabpanels-stage > [role="tabpanel"]:not([hidden])'
    );
    return activePanel ? activePanel.querySelector('.projects-grid') : null;
  }

  function syncMobileDeck(preserveExitOnIndex = -1) {
    const isMobileDeck = window.innerWidth <= 768;
    const allGrids = document.querySelectorAll('.projects-grid');

    if (!isMobileDeck) {
      if (deckCompleteBox) deckCompleteBox.hidden = true;
      for (const grid of allGrids) {
        grid.classList.remove('is-deck-finished');
        for (const card of grid.querySelectorAll('.project-glass-card')) {
          delete card.dataset.stackPos;
          delete card.dataset.swipeExit;
          card.style.transform = '';
          card.style.opacity = '';
        }
      }
      return;
    }

    const grid = getActiveDeckGrid();
    if (!grid) return;
    const cards = Array.from(grid.querySelectorAll('.project-glass-card'));
    const total = cards.length;

    if (deckIndex >= total) {
      grid.classList.add('is-deck-finished');
      if (deckCompleteBox) deckCompleteBox.hidden = false;
      if (deckCompleteTitle) {
        deckCompleteTitle.textContent = `All ${total} Projects Explored!`;
      }
      if (deckCounterText) {
        deckCounterText.textContent = `Done (${total} / ${total})`;
      }
      if (deckPrevBtn) deckPrevBtn.disabled = total === 0;
      if (deckNextBtn) deckNextBtn.disabled = true;
      return;
    }

    grid.classList.remove('is-deck-finished');
    if (deckCompleteBox) deckCompleteBox.hidden = true;

    if (deckCounterText) {
      deckCounterText.textContent = `Card ${deckIndex + 1} of ${total}`;
    }
    if (deckPrevBtn) deckPrevBtn.disabled = deckIndex <= 0;
    if (deckNextBtn) deckNextBtn.disabled = false;

    cards.forEach((card, idx) => {
      card.style.transform = '';
      card.style.opacity = '';

      if (idx < deckIndex) {
        if (idx !== preserveExitOnIndex) {
          delete card.dataset.swipeExit;
          card.dataset.stackPos = 'hidden';
        }
      } else if (idx === deckIndex) {
        delete card.dataset.swipeExit;
        card.dataset.stackPos = '0';
      } else if (idx === deckIndex + 1) {
        delete card.dataset.swipeExit;
        card.dataset.stackPos = '1';
      } else if (idx === deckIndex + 2) {
        delete card.dataset.swipeExit;
        card.dataset.stackPos = '2';
      } else {
        delete card.dataset.swipeExit;
        card.dataset.stackPos = 'hidden';
      }
    });
  }

  function advanceDeckWithDirection(direction = 'left') {
    const grid = getActiveDeckGrid();
    if (!grid) return;
    const cards = Array.from(grid.querySelectorAll('.project-glass-card'));
    if (deckIndex >= cards.length) return;

    const frontCard = cards[deckIndex];
    const exitingIdx = deckIndex;
    if (frontCard) {
      frontCard.style.transform = '';
      frontCard.dataset.swipeExit = direction;
      delete frontCard.dataset.stackPos;
      setTimeout(() => {
        if (frontCard.dataset.swipeExit) {
          delete frontCard.dataset.swipeExit;
          frontCard.dataset.stackPos = 'hidden';
        }
      }, 340);
    }

    deckIndex += 1;
    syncMobileDeck(exitingIdx);
  }

  window.resetMobileProjectDeck = () => {
    deckIndex = 0;
    const grid = getActiveDeckGrid();
    if (grid) {
      for (const card of grid.querySelectorAll('.project-glass-card')) {
        delete card.dataset.swipeExit;
      }
    }
    syncMobileDeck();
  };

  if (deckNextBtn) {
    deckNextBtn.addEventListener('click', () => advanceDeckWithDirection('left'));
  }

  if (deckPrevBtn) {
    deckPrevBtn.addEventListener('click', () => {
      if (deckIndex > 0) {
        deckIndex -= 1;
        syncMobileDeck();
      }
    });
  }

  if (deckResetBtn) {
    deckResetBtn.addEventListener('click', () => {
      window.resetMobileProjectDeck();
    });
  }

  // Attach 4-Way Swipe (Up, Down, Left, Right) Pointer Gestures to Project Cards
  for (const card of document.querySelectorAll('.project-glass-card')) {
    let startX = 0;
    let startY = 0;
    let currentDx = 0;
    let currentDy = 0;
    let dragging = false;
    let activePointerId = null;

    card.addEventListener('pointerdown', (e) => {
      if (window.innerWidth > 768) return;
      if (card.dataset.stackPos !== '0') return;
      // Allow Case Study and Live Website buttons inside the card to be tapped directly
      if (e.target.closest('a, button')) return;

      startX = e.clientX;
      startY = e.clientY;
      currentDx = 0;
      currentDy = 0;
      dragging = true;
      activePointerId = e.pointerId;
      card.classList.add('is-dragging');
      try {
        card.setPointerCapture(e.pointerId);
      } catch {}
    });

    card.addEventListener('pointermove', (e) => {
      if (!dragging || e.pointerId !== activePointerId) return;
      currentDx = e.clientX - startX;
      currentDy = e.clientY - startY;
      const rot = (currentDx * 0.055).toFixed(2);
      card.style.transform = `translate3d(${currentDx.toFixed(1)}px, ${currentDy.toFixed(1)}px, 0) rotate(${rot}deg)`;
    });

    function finishCardSwipe(e) {
      if (!dragging || (e && e.pointerId !== activePointerId)) return;
      dragging = false;
      card.classList.remove('is-dragging');
      try {
        if (activePointerId !== null) card.releasePointerCapture(activePointerId);
      } catch {}
      activePointerId = null;

      const distance = Math.hypot(currentDx, currentDy);
      if (distance > 46) {
        const direction =
          Math.abs(currentDx) >= Math.abs(currentDy)
            ? currentDx >= 0
              ? 'right'
              : 'left'
            : currentDy >= 0
              ? 'down'
              : 'up';
        advanceDeckWithDirection(direction);
      } else {
        card.style.transform = '';
      }
    }

    card.addEventListener('pointerup', finishCardSwipe);
    card.addEventListener('pointercancel', finishCardSwipe);
  }

  syncMobileDeck();
  window.addEventListener('resize', () => syncMobileDeck(), { passive: true });

  /* ------------------------------------------------------------------------
     10. UNIVERSAL "READ MORE / READ LESS" DISCLOSURES (`search-hidden-content`)
         & AI SPOKESPERSON LINE-CLAMP TOGGLE + IMAGE LIGHTBOX
     ------------------------------------------------------------------------ */
  const spokespersonDesc = document.getElementById('spokesperson-desc');
  const spokespersonBtn = document.getElementById('spokesperson-readmore-btn');
  if (spokespersonDesc && spokespersonBtn) {
    const labelSpan = spokespersonBtn.querySelector('.readmore-btn-text');
    const arrowSpan = spokespersonBtn.querySelector('.readmore-btn-arrow');

    spokespersonBtn.addEventListener('click', () => {
      const expanded = spokespersonDesc.classList.toggle('is-expanded');
      spokespersonBtn.setAttribute('aria-expanded', expanded ? 'true' : 'false');
      if (labelSpan) labelSpan.textContent = expanded ? 'Read Less' : 'Read More';
      if (arrowSpan) arrowSpan.textContent = expanded ? '↑' : '↓';
    });
  }

  const readmoreButtons = document.querySelectorAll('[data-readmore-target]');

  function setReadmorePanelState(btn, panel, expanded) {
    const labelSpan = btn.querySelector('.readmore-btn-text');
    const arrowSpan = btn.querySelector('.readmore-btn-arrow');
    const moreLabel = btn.dataset.labelMore || 'Read More';
    const lessLabel = btn.dataset.labelLess || 'Read Less';

    if (expanded) {
      panel.removeAttribute('hidden');
      btn.setAttribute('aria-expanded', 'true');
      if (labelSpan) labelSpan.textContent = lessLabel;
      if (arrowSpan) arrowSpan.textContent = '↑';
    } else {
      panel.setAttribute('hidden', 'until-found');
      btn.setAttribute('aria-expanded', 'false');
      if (labelSpan) labelSpan.textContent = moreLabel;
      if (arrowSpan) arrowSpan.textContent = '↓';
    }
  }

  for (const btn of readmoreButtons) {
    const targetId = btn.dataset.readmoreTarget;
    const panel = targetId ? document.getElementById(targetId) : null;
    if (!panel) continue;

    // Start collapsed with hidden="until-found" on Mobile/Tablet, or always when marked `readmoreAlways`
    const startExpanded =
      btn.dataset.readmoreAlways === 'true' ? false : window.innerWidth > 1024;
    setReadmorePanelState(btn, panel, startExpanded);

    btn.addEventListener('click', () => {
      const isCurrentlyExpanded = btn.getAttribute('aria-expanded') === 'true';
      setReadmorePanelState(btn, panel, !isCurrentlyExpanded);
    });

    // MANDATORY (modern-web-guidance `search-hidden-content`):
    // Synchronize aria-expanded state when browser Find-in-Page reveals hidden="until-found"
    panel.addEventListener('beforematch', () => {
      setReadmorePanelState(btn, panel, true);
    });
  }

  // Fallback for browsers that do not support `onbeforematch` / `hidden="until-found"`
  if (!('onbeforematch' in HTMLElement.prototype)) {
    document.querySelectorAll('.collapsible-panel[hidden="until-found"]').forEach((panel) => {
      panel.removeAttribute('hidden');
      const controllingBtn = document.querySelector(
        `[data-readmore-target="${panel.id}"]`
      );
      if (controllingBtn) {
        controllingBtn.setAttribute('aria-expanded', 'true');
      }
    });
  }

  // Full-Screen High-Res Image Lightbox + Jawab AI 8-Screenshot Interactive Gallery
  const lightboxDialog = document.getElementById('image-lightbox-dialog');
  const lightboxImg = document.getElementById('lightbox-dialog-img');
  const lightboxTitle = document.getElementById('lightbox-dialog-title');
  const lightboxBadge = document.getElementById('lightbox-dialog-badge');
  const lightboxCaption = document.getElementById('lightbox-dialog-caption');
  const lightboxToolbar = document.getElementById('lightbox-gallery-toolbar');
  const lightboxCounterText = document.getElementById('lightbox-counter-text');
  const lightboxPrevBtn = document.getElementById('lightbox-prev-btn');
  const lightboxNextBtn = document.getElementById('lightbox-next-btn');
  const lightboxThumbs = document.getElementById('lightbox-thumbs');
  const lightboxActionLink = document.getElementById('lightbox-action-link');
  const lightboxActionText = document.getElementById('lightbox-action-text');
  const driftImageTrigger = document.getElementById('drift-image-trigger');

  const jawabGallerySlides = [
    {
      src: 'assets/images/jawab/01-home-desktop.webp',
      label: '01 Home (Light)',
      title: 'Jawab AI — Home Dashboard (Light Theme)',
      alt: 'Jawab AI WhatsApp CRM dashboard with AI replies, bookings and message analytics',
      caption: 'Live overview of WhatsApp chats, 3-language AI replies, bookings revenue, and 14-day message analytics (screenshots show demo data for a sample housing society).'
    },
    {
      src: 'assets/images/jawab/02-chats-desktop.webp',
      label: '02 AI Auto-Reply',
      title: 'Jawab AI — Automated Replies in Roman Urdu, Urdu & English',
      alt: 'Jawab AI inbox showing an AI auto-reply in Roman Urdu to a property enquiry',
      caption: 'AI answers property enquiries instantly in Roman Urdu with plot rates, payment plans, and human handoff controls (screenshots show demo data for a sample housing society).'
    },
    {
      src: 'assets/images/jawab/03-chats-desktop-dark.webp',
      label: '03 Team Inbox Dark',
      title: 'Jawab AI — Real-Time Team Inbox (Dark Mode)',
      alt: 'Jawab AI chat in dark mode with lead stage, tags and a paid booking',
      caption: 'Live team inbox with lead stage pipelines, tags, unread counts, follow-up reminders, and linked bookings (screenshots show demo data for a sample housing society).'
    },
    {
      src: 'assets/images/jawab/04-projects-desktop.webp',
      label: '04 Projects',
      title: 'Jawab AI — Real-Estate Projects & Payment Plans',
      alt: 'Real-estate projects with plot prices and payment plans in Jawab AI',
      caption: 'Structured real-estate inventory with plot pricing and payment plans that AI references live during chats (screenshots show demo data for a sample housing society).'
    },
    {
      src: 'assets/images/jawab/05-bookings-desktop.webp',
      label: '05 Bookings',
      title: 'Jawab AI — Bookings Pipeline (Pending · Paid · Completed)',
      alt: 'Jawab AI bookings page with pending, paid and completed statuses',
      caption: 'Automated chat-to-booking workflow tracking deals from Pending to Paid to Completed (screenshots show demo data for a sample housing society).'
    },
    {
      src: 'assets/images/jawab/06-chat-mobile.webp',
      label: '06 Mobile Chat',
      title: 'Jawab AI Mobile — Overseas Buyer Auto-Reply',
      alt: 'Jawab AI on mobile: AI answering an overseas buyer on WhatsApp',
      caption: 'WhatsApp-style responsive chat screen answering an overseas buyer in real time (screenshots show demo data for a sample housing society).'
    },
    {
      src: 'assets/images/jawab/07-home-mobile.webp',
      label: '07 Mobile Home',
      title: 'Jawab AI Mobile — Responsive Owner Dashboard',
      alt: 'Jawab AI dashboard home on a mobile phone',
      caption: 'Full CRM analytics, alerts, and booking metrics tailored for mobile screens (screenshots show demo data for a sample housing society).'
    },
    {
      src: 'assets/images/jawab/08-home-desktop-dark.webp',
      label: '08 Home (Dark)',
      title: 'Jawab AI — Home Dashboard (Dark Theme)',
      alt: 'Jawab AI dashboard home in dark mode',
      caption: 'Complete dashboard experience in dark mode with live activity metrics (screenshots show demo data for a sample housing society).'
    }
  ];

  let activeGalleryIndex = -1;

  if (lightboxDialog) {
    lightboxDialog.addEventListener('close', () => {
      lightboxDialog.returnValue = '';
      activeGalleryIndex = -1;
    });

    if (!('closedBy' in HTMLDialogElement.prototype)) {
      let pressedOutsideLightbox = false;
      const isOutsideRect = (e, el) => {
        const rect = el.getBoundingClientRect();
        return (
          e.clientX < rect.left ||
          e.clientX > rect.right ||
          e.clientY < rect.top ||
          e.clientY > rect.bottom
        );
      };
      lightboxDialog.addEventListener('pointerdown', (e) => {
        pressedOutsideLightbox = e.target === lightboxDialog && isOutsideRect(e, lightboxDialog);
      });
      lightboxDialog.addEventListener('pointerup', (e) => {
        if (pressedOutsideLightbox && e.target === lightboxDialog && isOutsideRect(e, lightboxDialog)) {
          lightboxDialog.close();
        }
      });
    }

    function renderJawabSlide(index) {
      const safeIndex =
        ((index % jawabGallerySlides.length) + jawabGallerySlides.length) %
        jawabGallerySlides.length;
      activeGalleryIndex = safeIndex;
      const slide = jawabGallerySlides[safeIndex];

      if (lightboxBadge) {
        lightboxBadge.textContent = '🤖 Jawab AI — Dashboard Screenshot Gallery';
      }
      if (lightboxImg) {
        lightboxImg.src = slide.src;
        lightboxImg.alt = slide.alt;
      }
      if (lightboxTitle) lightboxTitle.textContent = slide.title;
      if (lightboxCaption) lightboxCaption.textContent = slide.caption;
      if (lightboxCounterText) {
        lightboxCounterText.textContent = `Screenshot ${safeIndex + 1} / ${jawabGallerySlides.length}`;
      }
      if (lightboxToolbar) lightboxToolbar.hidden = false;
      if (lightboxThumbs) {
        lightboxThumbs.hidden = false;
        const thumbButtons = lightboxThumbs.querySelectorAll('.lightbox-thumb-btn');
        thumbButtons.forEach((thumbBtn, idx) => {
          const isActive = idx === safeIndex;
          thumbBtn.classList.toggle('is-active', isActive);
          thumbBtn.setAttribute('aria-current', isActive ? 'true' : 'false');
          if (isActive) {
            thumbBtn.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'nearest' });
          }
        });
      }
      if (lightboxActionLink) {
        lightboxActionLink.href =
          'https://wa.me/923197034704?text=Hi%20Hannan%2C%20I%20would%20like%20to%20discuss%20a%20similar%20WhatsApp%20AI%20CRM%20project%20like%20Jawab%20AI.';
      }
      if (lightboxActionText) {
        lightboxActionText.textContent = 'Discuss a Similar Project ↗';
      }
    }

    if (lightboxThumbs) {
      lightboxThumbs.innerHTML = jawabGallerySlides
        .map(
          (slide, idx) =>
            `<button type="button" class="lightbox-thumb-btn" data-gallery-idx="${idx}" aria-label="View screenshot ${idx + 1}: ${slide.label}">` +
            `<img src="${slide.src}" alt="${slide.alt}" loading="lazy" decoding="async">` +
            '</button>'
        )
        .join('');

      for (const thumbBtn of lightboxThumbs.querySelectorAll('[data-gallery-idx]')) {
        thumbBtn.addEventListener('click', () => {
          renderJawabSlide(Number(thumbBtn.dataset.galleryIdx || 0));
        });
      }
    }

    if (lightboxPrevBtn) {
      lightboxPrevBtn.addEventListener('click', () => {
        if (activeGalleryIndex >= 0) renderJawabSlide(activeGalleryIndex - 1);
      });
    }

    if (lightboxNextBtn) {
      lightboxNextBtn.addEventListener('click', () => {
        if (activeGalleryIndex >= 0) renderJawabSlide(activeGalleryIndex + 1);
      });
    }

    lightboxDialog.addEventListener('keydown', (e) => {
      if (activeGalleryIndex < 0) return;
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        renderJawabSlide(activeGalleryIndex - 1);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        renderJawabSlide(activeGalleryIndex + 1);
      }
    });

    function openJawabGallery(startIndex = 0) {
      renderJawabSlide(startIndex);
      if (!lightboxDialog.open) lightboxDialog.showModal();
    }

    for (const trigger of document.querySelectorAll('[data-open-jawab-gallery]')) {
      const launchGallery = () => {
        openJawabGallery(Number(trigger.dataset.openJawabGallery || 0));
      };
      trigger.addEventListener('click', launchGallery);
      if (trigger.tagName !== 'BUTTON' && trigger.tagName !== 'A') {
        trigger.addEventListener('keydown', (e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            launchGallery();
          }
        });
      }
    }

    function openImageLightbox(src, title, caption) {
      activeGalleryIndex = -1;
      if (lightboxToolbar) lightboxToolbar.hidden = true;
      if (lightboxThumbs) lightboxThumbs.hidden = true;
      if (lightboxBadge) {
        lightboxBadge.textContent = '🔍 Full-Resolution UI Inspection';
      }
      if (lightboxImg && src) {
        lightboxImg.src = src;
        lightboxImg.alt = title || 'Full resolution preview';
      }
      if (lightboxTitle && title) lightboxTitle.textContent = title;
      if (lightboxCaption) lightboxCaption.textContent = caption || '';
      if (lightboxActionLink) {
        lightboxActionLink.href = 'https://github.com/saas-codepilot/Drift';
      }
      if (lightboxActionText) {
        lightboxActionText.textContent = 'View Repository on GitHub ↗';
      }
      lightboxDialog.showModal();
    }

    if (driftImageTrigger) {
      const triggerDriftLightbox = () => {
        openImageLightbox(
          driftImageTrigger.dataset.lightboxSrc,
          driftImageTrigger.dataset.lightboxTitle,
          driftImageTrigger.dataset.lightboxCaption
        );
      };

      driftImageTrigger.addEventListener('click', triggerDriftLightbox);
      driftImageTrigger.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          triggerDriftLightbox();
        }
      });
    }
  }

  /* ------------------------------------------------------------------------
     11. MOBILE AI VIDEO REELS CAROUSEL CONTROLS, SCROLL-SPY & BACK-TO-TOP
     ------------------------------------------------------------------------ */
  const reelsGrid = document.getElementById('reels-showcase-grid');
  const reelsPrevBtn = document.getElementById('reels-prev-btn');
  const reelsNextBtn = document.getElementById('reels-next-btn');

  function pauseNonCenteredReelVideos() {
    if (!reelsGrid) return;
    const gridRect = reelsGrid.getBoundingClientRect();
    for (const vid of reelsGrid.querySelectorAll('video')) {
      if (vid.paused) continue;
      const vidRect = vid.getBoundingClientRect();
      const visibleWidth =
        Math.min(vidRect.right, gridRect.right) -
        Math.max(vidRect.left, gridRect.left);
      if (visibleWidth < vidRect.width * 0.6) {
        vid.pause();
      }
    }
  }

  if (reelsGrid) {
    reelsGrid.addEventListener('scroll', pauseNonCenteredReelVideos, {
      passive: true
    });
  }

  if (reelsGrid && reelsPrevBtn && reelsNextBtn) {
    reelsPrevBtn.addEventListener('click', () => {
      for (const vid of reelsGrid.querySelectorAll('video')) {
        if (!vid.paused) vid.pause();
      }
      reelsGrid.scrollBy({ left: -240, behavior: 'smooth' });
    });
    reelsNextBtn.addEventListener('click', () => {
      for (const vid of reelsGrid.querySelectorAll('video')) {
        if (!vid.paused) vid.pause();
      }
      reelsGrid.scrollBy({ left: 240, behavior: 'smooth' });
    });
  }

  const backToTopBtn = document.getElementById('back-to-top');
  const backToTopProgress = document.getElementById('back-to-top-progress');
  const topScrollMeterBar = document.getElementById('top-scroll-meter-bar');
  const RING_CIRCUMFERENCE = 138.2;

  if (backToTopBtn) {
    let scrollTicking = false;

    function updateBackToTop() {
      scrollTicking = false;
      const scrollY = window.scrollY || window.pageYOffset;
      const maxScroll = Math.max(
        document.documentElement.scrollHeight - window.innerHeight,
        1
      );
      const progress = Math.min(Math.max(scrollY / maxScroll, 0), 1);

      backToTopBtn.classList.toggle('is-visible', scrollY > 260);
      if (backToTopProgress) {
        const offset = RING_CIRCUMFERENCE * (1 - progress);
        backToTopProgress.style.strokeDashoffset = offset.toFixed(1);
      }
      if (topScrollMeterBar) {
        topScrollMeterBar.style.width = `${(progress * 100).toFixed(1)}%`;
      }
    }

    window.addEventListener(
      'scroll',
      () => {
        if (!scrollTicking) {
          scrollTicking = true;
          requestAnimationFrame(updateBackToTop);
        }
      },
      { passive: true }
    );

    backToTopBtn.addEventListener('click', () => {
      window.scrollTo({
        top: 0,
        behavior: reducedMotionQuery.matches ? 'instant' : 'smooth'
      });
    });

    updateBackToTop();
  }

  // Active Navigation Section Scroll-Spy
  const trackedSections = document.querySelectorAll('section[id]');
  const navLinksAll = document.querySelectorAll('.nav-links a, .drawer-link');
  if ('IntersectionObserver' in window && trackedSections.length > 0) {
    const spyObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const activeHash = `#${entry.target.id}`;
            for (const link of navLinksAll) {
              link.classList.toggle(
                'is-active',
                link.getAttribute('href') === activeHash
              );
            }
          }
        }
      },
      { rootMargin: '-25% 0px -60% 0px', threshold: 0 }
    );
    for (const sec of trackedSections) {
      spyObserver.observe(sec);
    }
  }

  // Fallback for `scroll-entry-exit-effects` in browsers without `animation-timeline: view()`
  if (
    !CSS.supports('(animation-timeline: view()) and (animation-range: entry)') &&
    !reducedMotionQuery.matches
  ) {
    const revealTargets = document.querySelectorAll(
      '.section-header, .drift-spotlight, .ai-studio-banner, .simulator-glass-box, .timeline-card, .skill-glass-box, .contact-info-card, .contact-form-card'
    );
    const revealObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.style.opacity = '1';
            entry.target.style.transform = 'translate3d(0, 0, 0) scale(1)';
          }
        }
      },
      { threshold: 0.12 }
    );
    for (const el of revealTargets) {
      el.style.transition = 'opacity 0.45s ease, transform 0.45s ease';
      revealObserver.observe(el);
    }
  }

  /* ------------------------------------------------------------------------
     12. ULTRA-LIGHT THREE.JS 3D SPATIAL COSMOS BACKGROUND
         (Uses unlit MeshBasicMaterial wireframes + pixelRatio=1 for zero GPU lag)
     ------------------------------------------------------------------------ */
  const canvas = document.getElementById('webgl-canvas');
  function initThreeCosmos() {
    if (!canvas || !window.THREE || canvas.dataset.initialized) return;
    canvas.dataset.initialized = 'true';
    const THREE = window.THREE;
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      60,
      window.innerWidth / window.innerHeight,
      0.1,
      1000
    );
    camera.position.z = 26;

    const renderer = new THREE.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: false,
      powerPreference: 'low-power'
    });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(1);

    const group = new THREE.Group();
    scene.add(group);

    const geometries = [
      new THREE.IcosahedronGeometry(3.2, 0),
      new THREE.OctahedronGeometry(2.6, 0),
      new THREE.TorusGeometry(2.3, 0.5, 10, 28),
      new THREE.IcosahedronGeometry(2.1, 0)
    ];

    const colors = [0x06b6d4, 0x8b5cf6, 0x3b82f6, 0x10b981];
    const positions = [
      [-15, 7, -4],
      [16, 6, -6],
      [-13, -9, -5],
      [14, -8, -3]
    ];

    const meshes = [];
    for (let i = 0; i < geometries.length; i++) {
      const mat = new THREE.MeshBasicMaterial({
        color: colors[i],
        wireframe: true,
        transparent: true,
        opacity: 0.2
      });
      const mesh = new THREE.Mesh(geometries[i], mat);
      mesh.position.set(positions[i][0], positions[i][1], positions[i][2]);
      group.add(mesh);
      meshes.push(mesh);
    }

    const particleCount = 140;
    const posArray = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount * 3; i++) {
      posArray[i] = (Math.random() - 0.5) * 68;
    }
    const particleGeo = new THREE.BufferGeometry();
    particleGeo.setAttribute('position', new THREE.BufferAttribute(posArray, 3));
    const particleMat = new THREE.PointsMaterial({
      size: 0.14,
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.45
    });
    const particles = new THREE.Points(particleGeo, particleMat);
    scene.add(particles);

    let targetX = 0;
    let targetY = 0;
    window.addEventListener(
      'pointermove',
      (e) => {
        targetX = (e.clientX / window.innerWidth - 0.5) * 2.0;
        targetY = -(e.clientY / window.innerHeight - 0.5) * 2.0;
      },
      { passive: true }
    );

    window.addEventListener(
      'resize',
      () => {
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(window.innerWidth, window.innerHeight);
      },
      { passive: true }
    );

    let isTabVisible = !document.hidden;
    document.addEventListener('visibilitychange', () => {
      isTabVisible = !document.hidden;
      if (isTabVisible && !reducedMotionQuery.matches) {
        requestAnimationFrame(animate);
      }
    });

    function animate() {
      if (!isTabVisible) return;
      if (!reducedMotionQuery.matches) {
        requestAnimationFrame(animate);
      }

      group.rotation.y += 0.0012;
      group.position.x += (targetX - group.position.x) * 0.035;
      group.position.y += (targetY - group.position.y) * 0.035;

      for (let i = 0; i < meshes.length; i++) {
        meshes[i].rotation.x += 0.0025;
        meshes[i].rotation.y += 0.003;
      }

      particles.rotation.y += 0.0003;
      renderer.render(scene, camera);
    }
    animate();
  }

  if (window.THREE) {
    initThreeCosmos();
  } else {
    const threeScript = document.getElementById('three-cdn-script');
    if (threeScript) {
      threeScript.addEventListener('load', initThreeCosmos, { once: true });
    }
  }
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initPortfolioEngine, { once: true });
} else {
  initPortfolioEngine();
}
