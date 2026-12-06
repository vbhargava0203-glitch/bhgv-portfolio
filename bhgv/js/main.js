(function () {
  'use strict';

  const reduceMotionOS = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const root = document.documentElement;
  const isCoarse = window.matchMedia('(pointer:coarse)').matches;

  /* >>> EDIT HERE: your LinkedIn profile URL — the single source for every LinkedIn link on the site <<< */
  const LINKEDIN_URL = 'https://www.linkedin.com/in/bhargava-vagathuri202529';
  document.querySelectorAll('[data-linkedin]').forEach(a => { a.href = LINKEDIN_URL; });

  const CERT_DATA = {
    'cert-agentic-ai': {
      title: 'Agentic AI & Workflow Automation using n8n',
      issuer: 'Sai University — School of Computing & Data Science',
      date: 'Conducted 1 April 2026 · Certificate ID: SAIUNIV-AGENTIC-2026-007',
      badge: 'Workshop',
      img: 'assets/certificates/cert-agentic-ai.png'
    },
    'cert-mantra-webdev': {
      title: 'Modern Web Development — MANTRA Module 1',
      issuer: 'Sai University Summer School',
      date: '15–20 June 2026 · Certificate ID: SAIUMANTRA-2026-020',
      badge: 'Completed',
      img: 'assets/certificates/cert-mantra-webdev.png'
    },
    'cert-mantra-powerbi': {
      title: 'Data Analytics & Power BI — MANTRA Module 2',
      issuer: 'Sai University Summer School',
      date: '22–27 June 2026 · Certificate ID: MPBI-2026-024',
      badge: 'Completed',
      img: 'assets/certificates/cert-mantra-powerbi.png'
    },
    'cert-ai-cybersecurity': {
      title: 'Artificial Intelligence for Cybersecurity',
      issuer: 'LinkedIn Learning',
      date: 'Completed 29 June 2026 · PMI PDUs: 1.50',
      badge: 'Course',
      img: 'assets/certificates/cert-ai-cybersecurity.png'
    },
    'cert-web-internship': {
      title: 'Website Design & Development Internship',
      issuer: 'Internship Studio',
      date: '8 June 2026 – 12 August 2026 · Certificate No. ISWDI3367168',
      badge: 'Internship',
      img: 'assets/certificates/cert-web-internship.png'
    },
    'cert-ethical-hacking-internship': {
      title: 'Ethical Hacking Internship',
      issuer: 'Internship Studio',
      date: '8 June 2026 – 12 August 2026 · Certificate No. ISETHI3367168',
      badge: 'Internship',
      img: 'assets/certificates/cert-ethical-hacking-internship.png'
    },
    'cert-hackathon': {
      title: 'Ctrl C + Ctrl V Hackathon — Participation',
      issuer: 'FOSS Club, Sai University',
      date: 'Certificate of Participation',
      badge: 'Certificate',
      img: 'assets/certificates/cert-hackathon.png'
    },
    'cert-mantra-n8n-agentic': {
      title: 'n8n and Agentic AI — MANTRA Module 3',
      issuer: 'Sai University Summer School',
      date: '29 June – 4 July 2026 · Certificate ID: SAIU-MSS-W3-007',
      badge: 'Completed',
      img: 'assets/certificates/cert-mantra-n8n-agentic.png'
    },
    'cert-data-engineering': {
      title: 'Data Engineering Foundations',
      issuer: 'LinkedIn Learning',
      date: 'Completed 21 August 2026 · NASBA CPE Credit: 2.00',
      badge: 'Course',
      img: 'assets/certificates/cert-data-engineering.png'
    },
    'cert-mantra-genai': {
      title: 'Generative AI and Responsible AI — MANTRA Module 4',
      issuer: 'Sai University Summer School',
      date: '6–10 July 2026 · Certificate ID: SAIU-MSS-W4-087',
      badge: 'Completed',
      img: 'assets/certificates/cert-mantra-genai.png'
    },
    'cert-mantra-2026-overall': {
      title: 'MANTRA 2026 — Modern Automation, New-Age Technologies and Responsive AI',
      issuer: 'Sai University · School of Computing and Data Science',
      date: 'Summer 2026 · Certificate ID: SAIU_SCDS/MANTRA/2026-046',
      badge: 'All 4 Modules',
      img: 'assets/certificates/cert-mantra-2026-overall.png'
    }
  };

  /* ---------------- preferences (persisted) ---------------- */
  function getPref(key, fallback) {
    try { return localStorage.getItem(key) || fallback; } catch (e) { return fallback; }
  }
  function setPref(key, val) {
    try { localStorage.setItem(key, val); } catch (e) {}
  }

  const savedTheme = getPref('bv-theme', 'dark');
  root.setAttribute('data-theme', savedTheme);

  root.setAttribute('data-motion', reduceMotionOS ? 'off' : 'on');

  function motionOn() { return root.getAttribute('data-motion') !== 'off'; }

  /* ---------------- footer year ---------------- */
  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ---------------- theme toggle ---------------- */
  const themeBtn = document.getElementById('theme-toggle');

  function toggleTheme() {
    const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    root.setAttribute('data-theme', next);
    setPref('bv-theme', next);
  }
  themeBtn.addEventListener('click', toggleTheme);

  /* ---------------- nav scroll state ---------------- */
  const nav = document.getElementById('nav');
  const scrollCue = document.getElementById('scroll-cue');
  const hero = document.getElementById('hero');
  const heroGlow = document.getElementById('hero-glow');

  function onScroll() {
    const y = window.scrollY;
    nav.classList.toggle('scrolled', y > 40);
    scrollCue.classList.toggle('fade', y > 60);

    const heroH = hero.offsetHeight;
    const p = Math.min(1, y / (heroH * 0.9));
    hero.style.transform = `scale(${1 - p * 0.03})`;
    hero.style.opacity = String(1 - p * 0.6);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------------- mobile menu ---------------- */
  const menu = document.getElementById('mobile-menu');
  document.getElementById('open-menu').addEventListener('click', () => menu.classList.add('open'));
  document.getElementById('close-menu').addEventListener('click', () => menu.classList.remove('open'));
  menu.querySelectorAll('a').forEach(a => a.addEventListener('click', () => menu.classList.remove('open')));

  /* ---------------- nav active-section indicator ---------------- */
  const navLinks = Array.from(document.querySelectorAll('#nav-links a[data-section]'));
  const indicator = document.getElementById('nav-indicator');
  const sections = navLinks.map(a => document.getElementById(a.dataset.section)).filter(Boolean);

  function moveIndicatorTo(link) {
    if (!link) { indicator.style.opacity = '0'; return; }
    indicator.style.opacity = '1';
    indicator.style.transform = `translateX(${link.offsetLeft}px)`;
    indicator.style.width = link.offsetWidth + 'px';
  }
  navLinks.forEach(a => a.addEventListener('mouseenter', () => moveIndicatorTo(a)));
  document.getElementById('nav-links').addEventListener('mouseleave', () => {
    const active = navLinks.find(a => a.classList.contains('active'));
    moveIndicatorTo(active);
  });

  const sectionObserver = new IntersectionObserver((entries) => {
    entries.forEach(en => {
      const link = navLinks.find(a => a.dataset.section === en.target.id);
      if (!link) return;
      if (en.isIntersecting) {
        navLinks.forEach(a => a.classList.remove('active'));
        link.classList.add('active');
        moveIndicatorTo(link);
      }
    });
  }, { rootMargin: '-45% 0px -45% 0px', threshold: 0 });
  sections.forEach(s => sectionObserver.observe(s));

  /* ---------------- magnetic elements (desktop only) ---------------- */
  if (!isCoarse) {
    document.querySelectorAll('[data-magnetic]').forEach(el => {
      el.addEventListener('mousemove', (e) => {
        const r = el.getBoundingClientRect();
        const mx = e.clientX - (r.left + r.width / 2);
        const my = e.clientY - (r.top + r.height / 2);
        el.style.transform = `translate(${mx * 0.18}px, ${my * 0.28}px)`;
      });
      el.addEventListener('mouseleave', () => { el.style.transform = 'translate(0,0)'; });
    });
  }

  /* ---------------- featured carousel + complete collection ---------------- */
  const carousel = document.getElementById('work-carousel');
  const allProjects = document.getElementById('all-projects');
  const viewAll = document.getElementById('view-all-projects');
  const pauseWork = document.getElementById('work-pause');
  let workPaused = false;
  if (carousel) {
    let carouselVisible = false;
    const workObserver = new IntersectionObserver(entries => { carouselVisible = entries[0].isIntersecting; });
    workObserver.observe(carousel);
    const track = carousel.querySelector('.work-track');
    const originals = Array.from(track.children);
    const grid = document.getElementById('all-projects-grid');
    originals.forEach(card => {
      const copy = card.cloneNode(true);
      copy.id = card.id + '-all';
      grid.appendChild(copy);
    });
    function toggleCollection(expand) {
      allProjects.hidden = !expand;
      viewAll.setAttribute('aria-expanded', String(expand));
      viewAll.innerHTML = expand ? 'Show fewer projects <span aria-hidden="true">↑</span>' : 'View all projects <span aria-hidden="true">↓</span>';
      if (expand) {
        document.getElementById('all-projects-title').focus({ preventScroll: true });
        allProjects.scrollIntoView({ behavior: motionOn() ? 'smooth' : 'auto', block: 'start' });
      }
    }
    viewAll.addEventListener('click', () => toggleCollection(allProjects.hidden));
    document.getElementById('close-all-projects').addEventListener('click', () => {
      toggleCollection(false);
      viewAll.focus({ preventScroll: true });
      carousel.scrollIntoView({ behavior: motionOn() ? 'smooth' : 'auto', block: 'start' });
    });
    pauseWork.addEventListener('click', () => {
      workPaused = !workPaused;
      pauseWork.setAttribute('aria-pressed', String(workPaused));
      pauseWork.textContent = workPaused ? 'Resume slideshow' : 'Pause slideshow';
    });
    if (!motionOn()) {
      carousel.classList.add('is-static');
      pauseWork.hidden = true;
      document.getElementById('work-carousel-hint').textContent = 'Swipe or scroll to explore, or view the complete collection below.';
    } else {
      originals.forEach(card => {
        const clone = card.cloneNode(true);
        clone.removeAttribute('id');
        clone.setAttribute('aria-hidden', 'true');
        clone.setAttribute('tabindex', '-1');
        track.appendChild(clone);
      });
      const SPEED = 42;
      let x = 0, shift = 0, hovering = false, focused = false, last = performance.now();
      const measure = () => { shift = track.children[originals.length].offsetLeft - track.children[0].offsetLeft; };
      measure();
      window.addEventListener('resize', measure);
      window.addEventListener('load', measure);
      carousel.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') hovering = true; });
      carousel.addEventListener('pointerleave', () => { hovering = false; });
      carousel.addEventListener('focusin', () => {
        focused = true;
        if (originals.includes(document.activeElement)) {
          x = -document.activeElement.offsetLeft;
          track.style.transform = 'translate3d(' + x + 'px,0,0)';
        }
      });
      carousel.addEventListener('focusout', () => { focused = false; });
      const tick = now => {
        const dt = Math.min(now - last, 64); last = now;
        const modalOpen = !!document.querySelector('.modal-overlay.open');
        if (motionOn() && carouselVisible && !document.hidden && !hovering && !focused && !workPaused && allProjects.hidden && !modalOpen && shift > 0) {
          x -= SPEED * dt / 1000;
          if (-x >= shift) x += shift;
          track.style.transform = 'translate3d(' + x + 'px,0,0)';
        }
        requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    }
  }

  /* ---------------- premium purple cursor + ambient light ---------------- */
  const cursor = document.getElementById('cursor');
  const cursorLabel = cursor ? cursor.querySelector('.label') : null;
  const trailCanvas = document.getElementById('cursor-trail');
  const ambient = document.getElementById('ambient-light');
  let mx = window.innerWidth / 2, my = window.innerHeight / 2;
  let ax = mx, ay = my; // ambient (lerped)
  let cx = mx, cy = my; // cursor (lerped, fluid)

  // Custom cursor only ever activates on a fine-pointer desktop with motion allowed;
  // on touch/coarse devices or with prefers-reduced-motion, the OS cursor is left alone.
  if (!isCoarse && cursor && motionOn()) {
    document.body.classList.add('custom-cursor-active');

    const ctx = trailCanvas ? trailCanvas.getContext('2d') : null;
    function sizeTrailCanvas() {
      if (!trailCanvas || !ctx) return;
      const dpr = window.devicePixelRatio || 1;
      trailCanvas.width = window.innerWidth * dpr;
      trailCanvas.height = window.innerHeight * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    sizeTrailCanvas();
    window.addEventListener('resize', sizeTrailCanvas);

    let lastMoveAt = performance.now();
    let boost = 0; // rises on drag / scroll, decays each frame — lengthens the trail briefly
    let isDragging = false;

    window.addEventListener('mousemove', (e) => {
      mx = e.clientX; my = e.clientY;
      lastMoveAt = performance.now();
      if (isDragging) boost = Math.min(1, boost + 0.05);
    }, { passive: true });
    window.addEventListener('mousedown', (e) => { isDragging = true; boost = 1; spawnRipple(e.clientX, e.clientY); });
    window.addEventListener('mouseup', () => { isDragging = false; });
    window.addEventListener('wheel', () => { boost = Math.min(1, boost + 0.5); }, { passive: true });

    function spawnRipple(x, y) {
      const r = document.createElement('span');
      r.className = 'cursor-ripple';
      r.style.left = x + 'px';
      r.style.top = y + 'px';
      document.body.appendChild(r);
      r.addEventListener('animationend', () => r.remove());
    }

    const CURSOR_LABELS = { view: 'VIEW ↗', mail: 'MAIL ↗', open: 'OPEN ↗', explore: 'EXPLORE ✦' };
    const bindCursorEl = (el) => {
      if (el.__bvCur) return; el.__bvCur = true;
      const isPlainLink = el.tagName === 'A' && !el.hasAttribute('data-magnetic') &&
        !el.closest('.btn, .icon-btn, .cert-row, .project-feature, .logo, #mobile-menu');
      el.addEventListener('mouseenter', () => {
        const kind = el.getAttribute('data-cursor') ||
          (el.closest('.cert-row') ? 'view' :
           el.closest('.project-feature') ? 'view' :
           el.getAttribute('target') === '_blank' ? 'open' : null);
        if (kind && CURSOR_LABELS[kind]) {
          cursorLabel.textContent = CURSOR_LABELS[kind];
          cursor.classList.add('grow', 'label-mode');
        } else if (isPlainLink) {
          cursor.classList.add('link-mode');
        } else {
          cursor.classList.add('grow');
        }
      });
      el.addEventListener('mouseleave', () => {
        cursor.classList.remove('grow', 'label-mode', 'link-mode');
        cursorLabel.textContent = '';
      });
    };
    document.querySelectorAll('a, button, .project-feature').forEach(bindCursorEl);
    // Lets late-rendered UI (the Toolkit) opt in to the same cursor states, once per element.
    window.bvBindCursor = (scope) => scope.querySelectorAll('a, button').forEach(bindCursorEl);

    // Hovering the SVBG Labs section shows an EXPLORE cue (no interactive
    // children inside it, so this never fights with the per-element states above).
    const svbgSection = document.getElementById('svbg');
    if (svbgSection) {
      svbgSection.addEventListener('mouseenter', () => {
        cursorLabel.textContent = CURSOR_LABELS.explore;
        cursor.classList.add('grow', 'label-mode');
      });
      svbgSection.addEventListener('mouseleave', () => {
        cursor.classList.remove('grow', 'label-mode');
        cursorLabel.textContent = '';
      });
    }

    const trail = [];
    const TRAIL_BASE = 12, TRAIL_BOOST = 20;

    function raf() {
      cx += (mx - cx) * 0.3;
      cy += (my - cy) * 0.3;
      cursor.style.left = cx + 'px';
      cursor.style.top = cy + 'px';
      cursor.classList.toggle('idle', performance.now() - lastMoveAt > 260);

      if (motionOn()) {
        ax += (mx - ax) * 0.06;
        ay += (my - ay) * 0.06;
        ambient.style.transform = `translate(${ax}px, ${ay}px) translate(-50%,-50%)`;
      }

      boost *= 0.92;
      if (ctx) {
        ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
        trail.push({ x: cx, y: cy });
        const cap = Math.round(TRAIL_BASE + boost * (TRAIL_BOOST - TRAIL_BASE));
        while (trail.length > cap) trail.shift();
        for (let i = 0; i < trail.length; i++) {
          const age = i / trail.length;
          const alpha = age * age * 0.28;
          const radius = 1 + age * 3 + boost * 2;
          ctx.beginPath();
          ctx.fillStyle = `rgba(168,85,247,${alpha})`;
          ctx.arc(trail[i].x, trail[i].y, radius, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      requestAnimationFrame(raf);
    }
    requestAnimationFrame(raf);
  } else {
    if (cursor) cursor.style.display = 'none';
    if (trailCanvas) trailCanvas.style.display = 'none';
    if (!isCoarse && ambient) {
      // Reduced motion on desktop: keep the OS cursor, still lerp the faint ambient light.
      window.addEventListener('mousemove', (e) => { mx = e.clientX; my = e.clientY; });
      function rafAmbientOnly() {
        ax += (mx - ax) * 0.06;
        ay += (my - ay) * 0.06;
        ambient.style.transform = `translate(${ax}px, ${ay}px) translate(-50%,-50%)`;
        requestAnimationFrame(rafAmbientOnly);
      }
      requestAnimationFrame(rafAmbientOnly);
    } else if (ambient) {
      ambient.style.display = 'none';
    }
  }

  /* ---------------- hero mouse parallax ---------------- */
  if (!isCoarse) {
    hero.addEventListener('mousemove', (e) => {
      if (!motionOn()) return;
      const r = hero.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width - 0.5;
      const py = (e.clientY - r.top) / r.height - 0.5;
      heroGlow.style.transform = `translate(${px * 24}px, ${py * 24}px)`;
    });
  }

  /* ---------------- scroll reveal ---------------- */
  const io = new IntersectionObserver((entries) => {
    entries.forEach(en => {
      if (en.isIntersecting) {
        en.target.classList.add('in');
        if (en.target.dataset.count || en.target.querySelector('[data-count]')) {
          animateCounters(en.target);
        }
        io.unobserve(en.target);
      }
    });
  }, { threshold: 0.15 });
  document.querySelectorAll('.reveal, .t-item').forEach(el => io.observe(el));

  /* ---------------- animated counters ---------------- */
  function animateCounters(scope) {
    const nodes = scope.matches('[data-count]') ? [scope] : scope.querySelectorAll('[data-count]');
    nodes.forEach(node => {
      const target = parseInt(node.dataset.count, 10);
      const suffix = node.dataset.suffix || '';
      const duration = reduceMotionOS ? 0 : 1400;
      const start = performance.now();
      function tick(now) {
        const p = duration === 0 ? 1 : Math.min(1, (now - start) / duration);
        const eased = 1 - Math.pow(1 - p, 3);
        const val = Math.round(target * eased);
        node.textContent = val + suffix;
        if (p < 1) requestAnimationFrame(tick);
        else node.textContent = target + suffix;
      }
      requestAnimationFrame(tick);
    });
  }

  /* ---------------- "the way I think" active tracking ---------------- */
  const thinkItems = document.querySelectorAll('.think-item');
  if (thinkItems.length) {
    const thinkObserver = new IntersectionObserver((entries) => {
      entries.forEach(en => en.target.classList.toggle('active', en.isIntersecting));
    }, { rootMargin: '-40% 0px -40% 0px', threshold: 0 });
    thinkItems.forEach(el => thinkObserver.observe(el));
  }

  /* ---------------- timeline scroll progress ---------------- */
  const timeline = document.getElementById('timeline');
  const timelineProgress = document.getElementById('timeline-progress');
  function updateTimeline() {
    if (!timeline) return;
    const r = timeline.getBoundingClientRect();
    const vh = window.innerHeight;
    const total = r.height;
    const visible = Math.min(total, Math.max(0, vh * 0.6 - r.top));
    const pct = total > 0 ? Math.max(0, Math.min(1, visible / total)) : 0;
    timelineProgress.style.height = (pct * 100) + '%';
  }
  window.addEventListener('scroll', updateTimeline, { passive: true });
  window.addEventListener('resize', updateTimeline);
  updateTimeline();

  /* ---------------- marquees (velocity aware) ---------------- */
  function initMarquee(track, baseSpeed, direction) {
    if (!track) return;
    const dir = direction === 'ltr' ? 1 : -1;
    const setWidth = track.scrollWidth / 2;
    let mqX = dir === 1 ? -setWidth : 0;
    let extraSpeed = 0;
    let lastY = window.scrollY;
    let paused = false;
    track.parentElement.addEventListener('mouseenter', () => paused = true);
    track.parentElement.addEventListener('mouseleave', () => paused = false);
    window.addEventListener('scroll', () => {
      const delta = Math.abs(window.scrollY - lastY);
      lastY = window.scrollY;
      extraSpeed = Math.min(4, delta * 0.15);
    }, { passive: true });

    function tick() {
      if (motionOn() && !paused) {
        extraSpeed *= 0.94;
        mqX += dir * (baseSpeed + extraSpeed);
        if (dir === -1 && Math.abs(mqX) >= setWidth) mqX = 0;
        if (dir === 1 && mqX >= 0) mqX = -setWidth;
        track.style.transform = `translateX(${mqX}px)`;
      }
      requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }
  initMarquee(document.getElementById('marquee-track'), 0.45, 'rtl');
  initMarquee(document.getElementById('name-marquee-track'), 0.7, 'ltr');

  /* ---------------- modal system ---------------- */
  let modalTrigger = null;
  function openModal(id) {
    const overlay = document.getElementById(id);
    if (!overlay) return;
    modalTrigger = document.activeElement;
    overlay.classList.add('open');
    document.body.style.overflow = 'hidden';
    overlay.querySelector('[data-close-modal]')?.focus({ preventScroll: true });
  }
  function closeModal(overlay) {
    overlay.classList.remove('open');
    document.body.style.overflow = '';
    if (modalTrigger && document.contains(modalTrigger)) modalTrigger.focus({ preventScroll: true });
  }
  window.bvModal = { open: openModal, close: closeModal };   // used by the Toolkit detail sheet
  document.querySelectorAll('.modal-overlay').forEach(overlay => {
    overlay.addEventListener('click', (e) => { if (e.target === overlay) closeModal(overlay); });
    overlay.querySelectorAll('[data-close-modal]').forEach(btn => btn.addEventListener('click', () => closeModal(overlay)));
  });
  window.addEventListener('keydown', (e) => {
    const activeDialog = document.querySelector('.modal-overlay.open');
    if (e.key === 'Tab' && activeDialog) {
      const controls = Array.from(activeDialog.querySelectorAll('a[href], button, input, select, textarea, [tabindex="0"]')).filter(el => el.getClientRects().length);
      const first = controls[0], last = controls[controls.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last?.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first?.focus(); }
    }
    if (e.key === 'Escape') {
      document.querySelectorAll('.modal-overlay.open').forEach(o => closeModal(o));
      menu.classList.remove('open');
    }
  });

  /* certificate rows -> modal */
  document.querySelectorAll('.cert-row').forEach(row => {
    row.addEventListener('mousemove', (e) => {
      const r = row.getBoundingClientRect();
      row.style.setProperty('--mx', (e.clientX - r.left) + 'px');
      row.style.setProperty('--my', (e.clientY - r.top) + 'px');
    });
    function open() {
      const data = CERT_DATA[row.dataset.cert];
      if (!data) return;
      document.getElementById('modal-cert-img').src = data.img;
      document.getElementById('modal-cert-img').alt = data.title;
      document.getElementById('modal-cert-title').textContent = data.title;
      document.getElementById('modal-cert-meta').textContent = data.issuer + ' — ' + data.date;
      document.getElementById('modal-cert-badge').textContent = data.badge;
      openModal('modal-cert');
    }
    row.addEventListener('click', open);
    row.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); } });
  });

  /* SVBG QR / artwork — same interaction with mouse, touch or keyboard. */
  let showingSVBGArtwork = false;
  const svbgSwitches = document.querySelectorAll('[data-svbg-toggle]');
  svbgSwitches.forEach(button => button.addEventListener('click', () => {
    showingSVBGArtwork = !showingSVBGArtwork;
    svbgSwitches.forEach(control => {
      const picture = control.querySelector('img');
      picture.src = showingSVBGArtwork ? 'assets/svbg-labs-mark.png' : 'assets/svbg-labs-qr.png';
      picture.alt = showingSVBGArtwork ? 'SVBG Labs artwork — a glowing neural grid' : 'SVBG Labs QR code — scan with your phone camera';
      control.setAttribute('aria-label', showingSVBGArtwork ? 'Show the SVBG Labs QR code' : 'Show the SVBG Labs artwork');
      control.setAttribute('aria-pressed', String(showingSVBGArtwork));
    });
    const caption = document.querySelector('[data-svbg-caption]');
    if (caption) caption.textContent = showingSVBGArtwork ? 'Synaptic Vector Brain Grid.' : 'Scan into SVBG Labs.';
  }));

  /* project cards -> modal (generalized, supports multiple projects) */
  document.querySelectorAll('[data-open-modal]').forEach(card => {
    function openProject() { openModal(card.dataset.openModal); }
    card.addEventListener('click', openProject);
    card.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openProject(); } });
  });

  /* ---------------- contact form -> Formspree ---------------- */
  const contactForm = document.getElementById('contact-form');
  if (contactForm) {
    const statusEl = document.getElementById('form-status');
    const fields = {
      name: document.getElementById('cf-name'),
      email: document.getElementById('cf-email'),
      role: document.getElementById('cf-role'),
      phone: document.getElementById('cf-phone'),
      message: document.getElementById('cf-message')
    };
    const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    function clearInvalid() {
      Object.values(fields).forEach(f => f && f.classList.remove('invalid'));
    }

    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      clearInvalid();

      const name = fields.name.value.trim();
      const email = fields.email.value.trim();
      const role = fields.role.value.trim();
      const phone = fields.phone.value.trim();
      const message = fields.message.value.trim();

      let firstInvalid = null;
      if (!name) { fields.name.classList.add('invalid'); firstInvalid = firstInvalid || fields.name; }
      if (!email || !emailRe.test(email)) { fields.email.classList.add('invalid'); firstInvalid = firstInvalid || fields.email; }
      if (!role) { fields.role.classList.add('invalid'); firstInvalid = firstInvalid || fields.role; }

      if (firstInvalid) {
        statusEl.textContent = 'Please fill in your name, a valid email, and why you\'re reaching out.';
        statusEl.className = 'form-status error';
        firstInvalid.focus();
        return;
      }

      statusEl.textContent = 'Sending your message…';
      statusEl.className = 'form-status';
      const submitButton = contactForm.querySelector('button[type="submit"]');
      if (submitButton) submitButton.disabled = true;
      fetch(contactForm.action, {
        method: 'POST',
        body: new FormData(contactForm),
        headers: { Accept: 'application/json' }
      }).then(response => {
        if (!response.ok) throw new Error('Message could not be sent');
        contactForm.reset();
        statusEl.textContent = 'Thanks! Your message has been sent.';
        statusEl.className = 'form-status success';
      }).catch(() => {
        statusEl.textContent = 'Unable to send right now. Please try again or email vbhargava0203@gmail.com.';
        statusEl.className = 'form-status error';
      }).finally(() => {
        if (submitButton) submitButton.disabled = false;
      });
    });
  }

  /* ---------------- keyboard shortcuts ---------------- */
  window.addEventListener('keydown', (e) => {
    const tag = (e.target && e.target.tagName) || '';
    if (tag === 'INPUT' || tag === 'TEXTAREA' || e.metaKey || e.ctrlKey || e.altKey) return;
    const jump = (id) => document.getElementById(id)?.scrollIntoView({ behavior: motionOn() ? 'smooth' : 'auto' });
    switch (e.key.toLowerCase()) {
      case 'g': jump('hero'); break;
      case 'w': jump('work'); break;
      case 'a': jump('about'); break;
      case 'c': jump('contact'); break;
      case 't': toggleTheme(); break;
    }
  });

  /* ---------------- logo easter egg ---------------- */
  const logo = document.getElementById('logo-mark');
  let clicks = 0, clickTimer;
  logo.addEventListener('click', (e) => {
    clicks++;
    clearTimeout(clickTimer);
    clickTimer = setTimeout(() => { clicks = 0; }, 1200);
    if (clicks >= 5) {
      e.preventDefault();
      clicks = 0;
      logo.animate(
        [{ transform: 'rotate(0deg)' }, { transform: 'rotate(360deg)' }],
        { duration: 600, easing: 'ease-in-out' }
      );
      console.log('%cHey — thanks for looking closely. That\'s the kind of curiosity this whole site is about.', 'color:#7c8cff; font-size:13px;');
    }
  });

  /* ---------------- hero particle network (perf-aware) ---------------- */
  const canvas = document.getElementById('hero-canvas');
  const ctx = canvas.getContext('2d');
  let w, h, nodes = [];
  let heroVisible = true;
  let cmx = -9999, cmy = -9999;
  const dpr = Math.min(window.devicePixelRatio || 1, 1.5);

  function resize() {
    w = hero.offsetWidth;
    h = hero.offsetHeight;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    canvas.style.width = w + 'px';
    canvas.style.height = h + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const density = isCoarse ? 32000 : 20000;
    const maxCount = isCoarse ? 32 : 70;
    const count = Math.min(maxCount, Math.floor((w * h) / density));
    nodes = Array.from({ length: count }, () => ({
      x: Math.random() * w, y: Math.random() * h,
      vx: (Math.random() - 0.5) * 0.22, vy: (Math.random() - 0.5) * 0.22
    }));
  }
  window.addEventListener('resize', resize);
  hero.addEventListener('mousemove', (e) => {
    const r = hero.getBoundingClientRect();
    cmx = e.clientX - r.left; cmy = e.clientY - r.top;
  });
  hero.addEventListener('mouseleave', () => { cmx = -9999; cmy = -9999; });

  new IntersectionObserver((entries) => {
    entries.forEach(en => { heroVisible = en.isIntersecting; });
  }, { threshold: 0 }).observe(hero);

  const accentColor = () => getComputedStyle(root).getPropertyValue('--accent').trim() || '#7c8cff';

  function draw() {
    if (heroVisible && motionOn()) {
      ctx.clearRect(0, 0, w, h);
      const color = accentColor();
      for (const n of nodes) {
        n.x += n.vx; n.y += n.vy;
        if (n.x < 0 || n.x > w) n.vx *= -1;
        if (n.y < 0 || n.y > h) n.vy *= -1;
      }
      const linkDist = isCoarse ? 100 : 130;
      for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
          const a = nodes[i], b = nodes[j];
          const d = Math.hypot(a.x - b.x, a.y - b.y);
          if (d < linkDist) {
            ctx.strokeStyle = color;
            ctx.globalAlpha = (1 - d / linkDist) * 0.35;
            ctx.lineWidth = 1;
            ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
          }
        }
        const dm = Math.hypot(nodes[i].x - cmx, nodes[i].y - cmy);
        if (dm < 160) {
          ctx.strokeStyle = color;
          ctx.globalAlpha = (1 - dm / 160) * 0.6;
          ctx.lineWidth = 1;
          ctx.beginPath(); ctx.moveTo(nodes[i].x, nodes[i].y); ctx.lineTo(cmx, cmy); ctx.stroke();
        }
      }
      ctx.globalAlpha = 1;
      for (const n of nodes) {
        ctx.fillStyle = color;
        ctx.globalAlpha = 0.55;
        ctx.beginPath(); ctx.arc(n.x, n.y, 1.6, 0, Math.PI * 2); ctx.fill();
      }
      ctx.globalAlpha = 1;
    }
    requestAnimationFrame(draw);
  }
  resize();
  draw();
})();
