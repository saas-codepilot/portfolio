/* ==========================================================================
   HANNAN MUSTAFA — 3D SPATIAL NEON AURORA PORTFOLIO ENGINE (60/120FPS)
   Includes: GPU-Light Three.js 3D Cosmos, rAF-Throttled 3D Glass Tilt,
   Modern Web Guidance Tabs/Dialog/Lazy-Video/Background-Processing
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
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

  // Ensure only one AI Reel video plays audio at a time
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
        const url = btn.dataset.url || '#';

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
          dialogLiveLink.href = url;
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
     9. ULTRA-LIGHT THREE.JS 3D SPATIAL COSMOS BACKGROUND
        (Uses unlit MeshBasicMaterial wireframes + pixelRatio=1 for zero GPU lag)
     ------------------------------------------------------------------------ */
  const canvas = document.getElementById('webgl-canvas');
  if (canvas && window.THREE) {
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
});
