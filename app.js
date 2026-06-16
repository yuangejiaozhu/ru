/* ============================================================
   爱如的晋 - app.js
   ============================================================ */

(function () {
  'use strict';

  // ============================================================
  // MEDIA MANIFEST
  // ============================================================
  const MEDIA = {
    images: [
      'assets/images/mmexport1741095641059.jpg.jpeg',
      'assets/images/mmexport1741486152730.jpg.jpeg',
      'assets/images/mmexport1742120266048.jpg.jpeg',
      'assets/images/mmexport1742274538113.jpg.jpeg',
      'assets/images/mmexport1742650222042.jpg.jpeg',
      'assets/images/mmexport1773294785124.jpg.jpeg',
      'assets/images/mmexport1773636788415.jpg.jpeg',
      'assets/images/mmexport1774147943809.jpg.jpeg',
      'assets/images/mmexport1781626945797.jpg.jpeg',
      'assets/images/mmexport1781626952559.jpg.jpeg',
      'assets/images/mmexport1781626954687.jpg.jpeg',
      'assets/images/mmexport1781626958985.jpg.jpeg',
      'assets/images/mmexport1781626966639.jpg.jpeg',
      'assets/images/mmexport1781626970912.jpg.jpeg',
      'assets/images/mmexport1781626978790.jpg.jpeg',
      'assets/images/mmexport1781626981601.jpg.jpeg',
      'assets/images/mmexport1781626990573.jpg.jpeg',
      'assets/images/mmexport1781627006364.jpg.jpeg',
      'assets/images/mmexport1781627012801.jpg.jpeg',
      'assets/images/mmexport1781627015834.jpg.jpeg',
      'assets/images/mmexport1781627019104.jpg.jpeg',
      'assets/images/mmexport1781627021840.jpg.jpeg',
      'assets/images/mmexport1781627096936.jpg.jpeg',
      'assets/images/mmexport1781627099842.jpg.jpeg',
      'assets/images/mmexport1781627101604.jpg.jpeg',
      'assets/images/mmexport1781627112068.jpg.jpeg',
      'assets/images/mmexport1781627114152.jpg.jpeg',
      'assets/images/mmexport1781627118561.jpg.jpeg',
      'assets/images/mmexport1781627121052.jpg.jpeg',
      'assets/images/mmexport1781627129281.jpg.jpeg',
      'assets/images/mmexport1781627136299.jpg.jpeg',
      'assets/images/mmexport1781627139730.jpg.jpeg',
      'assets/images/mmexport1781627145217.jpg.jpeg',
      'assets/images/mmexport1781627151271.jpg.jpeg',
      'assets/images/mmexport1781627155028.jpg.jpeg',
      'assets/images/mmexport1781627157017.jpg.jpeg',
      'assets/images/mmexport1781627158950.jpg.jpeg',
      'assets/images/mmexport1781627183539.jpg.jpeg',
      'assets/images/mmexport1781627189202.jpg.jpeg',
      'assets/images/mmexport1781627195394.jpg.jpeg',
      'assets/images/mmexport1781627199253.jpg.jpeg',
      'assets/images/mmexport1781627201748.jpg.jpeg',
      'assets/images/mmexport1781627207287.jpg.jpeg',
      'assets/images/mmexport1781627211487.jpg.jpeg',
      'assets/images/mmexport1781627215932.jpg.jpeg',
      'assets/images/mmexport1781627222099.jpg.jpeg',
      'assets/images/mmexport1781627231979.jpg.jpeg',
      'assets/images/mmexport1781627236873.jpg.jpeg'
    ]
  };

  // ============================================================
  // DOM REFS
  // ============================================================
  const $ = (sel, ctx) => (ctx || document).querySelector(sel);
  const $$ = (sel, ctx) => Array.from((ctx || document).querySelectorAll(sel));

  const dom = {
    loading: $('#loading-screen'),
    navBtns: $$('.nav-btn'),
    pages: $$('.page'),
    sphereAxis: $('#sphere-axis'),
    sphereContainer: $('#sphere-container'),
    sphereWrapper: $('#sphere-wrapper'),
    lightbox: $('#lightbox'),
    lightboxImg: $('#lightbox-img'),
    lightboxClose: $('#lightbox-close'),
    lightboxPrev: $('#lightbox-prev'),
    lightboxNext: $('#lightbox-next'),
    lightboxCounter: $('#lightbox-counter'),
    prevMonth: $('#prev-month'),
    nextMonth: $('#next-month'),
    monthTitle: $('#month-title'),
    calendarGrid: $('#calendar-grid'),
    cycleSummary: $('#cycle-summary'),
    lighterWrapper: $('#lighter-wrapper'),
    lighterBtn: $('#lighter-btn'),
    flameCanvas: $('#flame-canvas'),
    flameContainer: $('#flame-container'),
    lighterHint: $('#lighter-hint'),
    letterPaper: $('#letter-paper'),
    burnCanvas: $('#burn-canvas'),
    letterContent: $('#letter-content')
  };

  // ============================================================
  // UTILITY
  // ============================================================
  function getAvailableImages() {
    return MEDIA.images.filter(url => { /* assume all exist after copy */ return true; });
  }

  // ============================================================
  // PAGE NAVIGATION
  // ============================================================
  let currentPage = 'home';

  dom.navBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const page = btn.dataset.page;
      navigateTo(page);
    });
  });

  function navigateTo(page) {
    if (page === currentPage) return;
    currentPage = page;

    dom.navBtns.forEach(b => b.classList.toggle('active', b.dataset.page === page));
    dom.pages.forEach(p => p.classList.toggle('active', p.id === 'page-' + page));
    window.scrollTo({ top: 0, left: 0, behavior: 'smooth' });
  }

  // ============================================================
  // LOADING SCREEN
  // ============================================================
  let loadedAt = null;
  window.addEventListener('load', () => {
    loadedAt = Date.now();
    hideLoading();
  });
  // Also hide after DOM ready + 2s fallback
  document.addEventListener('DOMContentLoaded', () => {
    setTimeout(() => {
      if (!loadedAt) hideLoading();
    }, 2500);
  });
  function hideLoading() {
    const elapsed = loadedAt ? Date.now() - loadedAt : 0;
    const delay = Math.max(0, 800 - elapsed);
    setTimeout(() => {
      dom.loading.classList.add('hidden');
    }, delay);
  }

  // ============================================================
  // 1. HOME - 3D PHOTO SPHERE
  // ============================================================
  (function initSphere() {
    const axis = dom.sphereAxis;
    const container = dom.sphereContainer;
    const wrapper = dom.sphereWrapper;
    const images = getAvailableImages();

    // Sphere params
    const viewportMin = Math.min(window.innerWidth, window.innerHeight);
    const TILE_SIZE = Math.max(46, Math.min(74, viewportMin * 0.135));
    const PHOTOS_NEEDED = 72;
    const RADIUS = Math.max(165, Math.min(320, viewportMin * 0.42));

    // Generate photo pool (repeat images if not enough)
    let photoPool = [];
    if (images.length > 0) {
      for (let i = 0; i < PHOTOS_NEEDED; i++) {
        photoPool.push(images[i % images.length]);
      }
    }

    // Create tiles
    for (let i = 0; i < PHOTOS_NEEDED; i++) {
      const tile = document.createElement('div');
      tile.className = 'photo-tile';

      const y = 1 - (i / (PHOTOS_NEEDED - 1)) * 2;
      const radiusAtY = Math.sqrt(1 - y * y);
      const theta = Math.PI * (3 - Math.sqrt(5)) * i;
      const x = Math.cos(theta) * radiusAtY;
      const z = Math.sin(theta) * radiusAtY;
      const lon = Math.atan2(x, z) * 180 / Math.PI;
      const lat = Math.asin(y) * 180 / Math.PI;

      tile.style.width = TILE_SIZE + 'px';
      tile.style.height = TILE_SIZE + 'px';
      let tileTransform = `rotateY(${lon}deg) rotateX(${-lat}deg) translateZ(${RADIUS}px)`;
      tile.style.setProperty('--tile-transform', tileTransform);
      tile.style.transform = tileTransform;

      if (photoPool.length > 0) {
        tile.style.backgroundImage = `url(${photoPool[i]})`;
        tile.dataset.imgIndex = i % images.length;
        tile.dataset.isPlaceholder = 'false';
      } else {
        tile.classList.add('placeholder');
        tile.textContent = ['✦','✧','♡','☆','⊹','☽','♪','🌙'][i % 8];
        tile.dataset.isPlaceholder = 'true';
      }

      tile.addEventListener('click', () => {
        const idx = parseInt(tile.dataset.imgIndex);
        if (!isNaN(idx) && images[idx]) {
          openLightbox(idx);
        }
      });

      axis.appendChild(tile);
    }

    // Drag rotation
    let isDragging = false;
    let prevX = 0, prevY = 0;
    let rotX = -20, rotY = 0;
    let velocityX = 0, velocityY = 0;
    let lastTime = 0;
    let isInertia = false;
    let inertiaId = null;

    function updateSphereTransform() {
      axis.style.transform = `rotateX(${rotX}deg) rotateY(${rotY}deg)`;
    }

    function startDrag(x, y) {
      isDragging = true;
      isInertia = false;
      prevX = x;
      prevY = y;
      lastTime = Date.now();
      velocityX = 0;
      velocityY = 0;
      if (inertiaId) {
        cancelAnimationFrame(inertiaId);
        inertiaId = null;
      }
    }

    function moveDrag(x, y) {
      if (!isDragging) return;
      const dx = x - prevX;
      const dy = y - prevY;
      rotY += dx * 0.5;
      rotX += dy * 0.5;
      rotX = Math.max(-80, Math.min(80, rotX));
      prevX = x;
      prevY = y;
      const now = Date.now();
      const dt = now - lastTime;
      if (dt > 0) {
        velocityX = dy * 0.5 * (16 / dt);
        velocityY = dx * 0.5 * (16 / dt);
      }
      lastTime = now;
      updateSphereTransform();
    }

    function endDrag() {
      isDragging = false;
      isInertia = true;
      inertiaLoop();
    }

    function inertiaLoop() {
      if (!isInertia) return;
      const friction = 0.92;
      velocityX *= friction;
      velocityY *= friction;
      rotX += velocityX;
      rotY += velocityY;
      rotX = Math.max(-80, Math.min(80, rotX));
      updateSphereTransform();
      if (Math.abs(velocityX) > 0.01 || Math.abs(velocityY) > 0.01) {
        inertiaId = requestAnimationFrame(inertiaLoop);
      } else {
        isInertia = false;
      }
    }

    // Mouse events
    container.addEventListener('mousedown', e => {
      startDrag(e.clientX, e.clientY);
      e.preventDefault();
    });
    document.addEventListener('mousemove', e => {
      moveDrag(e.clientX, e.clientY);
    });
    document.addEventListener('mouseup', endDrag);

    // Touch events
    let lastTouchDist = 0;
    wrapper.addEventListener('touchstart', e => {
      if (e.touches.length === 1) {
        startDrag(e.touches[0].clientX, e.touches[0].clientY);
      } else if (e.touches.length === 2) {
        // Pinch start
        const t = e.touches;
        lastTouchDist = Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY);
      }
      e.preventDefault();
    }, { passive: false });

    wrapper.addEventListener('touchmove', e => {
      if (e.touches.length === 1) {
        moveDrag(e.touches[0].clientX, e.touches[0].clientY);
      } else if (e.touches.length === 2) {
        const t = e.touches;
        const dist = Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY);
        const delta = dist - lastTouchDist;
        lastTouchDist = dist;
        // Pinch zoom - adjust perspective
        const current = parseInt(getComputedStyle(container).perspective) || 800;
        const newPersp = Math.max(400, Math.min(1500, current - delta * 2));
        container.style.perspective = newPersp + 'px';
      }
      e.preventDefault();
    }, { passive: false });

    wrapper.addEventListener('touchend', endDrag);
    wrapper.addEventListener('touchcancel', endDrag);

    // Scroll wheel zoom
    wrapper.addEventListener('wheel', e => {
      e.preventDefault();
      const current = parseInt(getComputedStyle(container).perspective) || 800;
      const newPersp = Math.max(400, Math.min(1500, current + e.deltaY * 0.5));
      container.style.perspective = newPersp + 'px';
    }, { passive: false });

    updateSphereTransform();

    // Also rotate based on device orientation if available
    if (window.DeviceOrientationEvent && typeof DeviceOrientationEvent.requestPermission !== 'function') {
      window.addEventListener('deviceorientation', e => {
        if (e.gamma && e.beta && !isDragging) {
          // subtle tilt reactive
        }
    });
  }

    // Adjust sphere perspective for screen size
    function resizeSphere() {
      const vw = window.innerWidth;
      const persp = Math.max(500, Math.min(1200, vw * 1.2));
      container.style.perspective = persp + 'px';
    }
    window.addEventListener('resize', resizeSphere);
    resizeSphere();
  })();

  // ============================================================
  // 2. PHOTO LIGHTBOX
  // ============================================================
  let lightboxImages = getAvailableImages();
  let lightboxIndex = 0;

  // ============================================================
  // LIGHTBOX
  // ============================================================
  function openLightbox(index) {
    if (lightboxImages.length === 0) return;
    lightboxIndex = index;
    dom.lightboxImg.src = lightboxImages[index];
    dom.lightbox.classList.add('active');
    dom.lightboxCounter.textContent = `${index + 1} / ${lightboxImages.length}`;
    document.body.classList.add('lightbox-open');
  }

  function closeLightbox() {
    dom.lightbox.classList.remove('active');
    document.body.classList.remove('lightbox-open');
  }

  function prevLightbox() {
    lightboxIndex = (lightboxIndex - 1 + lightboxImages.length) % lightboxImages.length;
    dom.lightboxImg.src = lightboxImages[lightboxIndex];
    dom.lightboxCounter.textContent = `${lightboxIndex + 1} / ${lightboxImages.length}`;
  }

  function nextLightbox() {
    lightboxIndex = (lightboxIndex + 1) % lightboxImages.length;
    dom.lightboxImg.src = lightboxImages[lightboxIndex];
    dom.lightboxCounter.textContent = `${lightboxIndex + 1} / ${lightboxImages.length}`;
  }

  dom.lightboxClose.addEventListener('click', closeLightbox);
  dom.lightboxPrev.addEventListener('click', prevLightbox);
  dom.lightboxNext.addEventListener('click', nextLightbox);
  dom.lightbox.addEventListener('click', e => {
    if (e.target === dom.lightbox) closeLightbox();
  });
  document.addEventListener('keydown', e => {
    if (!dom.lightbox.classList.contains('active')) return;
    if (e.key === 'Escape') closeLightbox();
    if (e.key === 'ArrowLeft') prevLightbox();
    if (e.key === 'ArrowRight') nextLightbox();
  });

  (function initCalendar() {
    if (!dom.calendarGrid) return;

    const STORAGE_KEY = 'backAlleySmokeCalendar';
    const today = new Date();
    let viewDate = new Date(today.getFullYear(), today.getMonth(), 1);
    let state = loadCalendarState();
    saveCalendarState();

    dom.prevMonth.addEventListener('click', () => {
      viewDate = new Date(viewDate.getFullYear(), viewDate.getMonth() - 1, 1);
      renderCalendar();
    });

    dom.nextMonth.addEventListener('click', () => {
      viewDate = new Date(viewDate.getFullYear(), viewDate.getMonth() + 1, 1);
      renderCalendar();
    });

    renderCalendar();

    function loadCalendarState() {
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (!raw) return { birthday: '2000-01-01', periods: ['2026-05-31'] };
        const parsed = JSON.parse(raw);
        return {
          birthday: typeof parsed.birthday === 'string' && parsed.birthday ? parsed.birthday : '2000-01-01',
          periods: Array.isArray(parsed.periods) && parsed.periods.length > 0 ? parsed.periods.filter(Boolean) : ['2026-05-31']
        };
      } catch (err) {
        return { birthday: '2000-01-01', periods: ['2026-05-31'] };
      }
    }

    function saveCalendarState() {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    }

    function renderCalendar() {
      renderCycleSummary();
      renderMonthGrid();
    }

    function renderCycleSummary() {
      if (!dom.cycleSummary) return;
      const estimate = getCycleEstimate();
      dom.cycleSummary.textContent = `姨妈周期：${estimate.cycleDays} 天${estimate.isDefault ? '（先按常见周期估）' : '（按记录平均）'}；下次大概 ${formatDateCN(estimate.nextDate)}。`;
    }

    function getCycleEstimate() {
      const dates = state.periods.slice().sort().map(parseDate);
      if (dates.length < 2) {
        const lastDate = dates[0] || parseDate('2026-05-31');
        return { cycleDays: 28, nextDate: addDays(lastDate, 28), isDefault: true };
      }

      let total = 0;
      for (let i = 1; i < dates.length; i++) {
        total += Math.round((dates[i] - dates[i - 1]) / 86400000);
      }
      const cycleDays = Math.round(total / (dates.length - 1));
      return { cycleDays, nextDate: addDays(dates[dates.length - 1], cycleDays), isDefault: false };
    }

    function renderMonthGrid() {
      const year = viewDate.getFullYear();
      const month = viewDate.getMonth();
      dom.monthTitle.textContent = `${year} 年 ${month + 1} 月`;
      dom.calendarGrid.innerHTML = '';

      const firstDay = new Date(year, month, 1).getDay();
      const daysInMonth = new Date(year, month + 1, 0).getDate();
      const prevDays = new Date(year, month, 0).getDate();
      const birthdayMonthDay = state.birthday ? state.birthday.slice(5) : '';
      const periodSet = new Set(state.periods);
      const estimate = getCycleEstimate();
      const lastPeriodDate = getLastPeriodDate();

      for (let i = 0; i < 42; i++) {
        const cell = document.createElement('div');
        cell.className = 'calendar-day';
        let day = i - firstDay + 1;
        let cellDate;

        if (day < 1) {
          cell.classList.add('is-muted');
          cell.textContent = prevDays + day;
          cellDate = toDateKey(new Date(year, month - 1, prevDays + day));
        } else if (day > daysInMonth) {
          cell.classList.add('is-muted');
          cell.textContent = day - daysInMonth;
          cellDate = toDateKey(new Date(year, month + 1, day - daysInMonth));
        } else {
          cell.textContent = day;
          cellDate = toDateKey(new Date(year, month, day));
        }

        const tags = document.createElement('div');
        tags.className = 'day-tags';
        if (cellDate.slice(5) === birthdayMonthDay) {
          cell.classList.add('is-birthday');
          tags.appendChild(makeTag('birthday'));
        }
        if (periodSet.has(cellDate) || isEstimatedPeriodDate(cellDate, lastPeriodDate, estimate.cycleDays)) {
          cell.classList.add('is-period');
          tags.appendChild(makeTag('period'));
        }
        if (cellDate === toDateKey(today)) cell.classList.add('is-today');
        cell.appendChild(tags);
        dom.calendarGrid.appendChild(cell);
      }
    }

    function getLastPeriodDate() {
      const dates = state.periods.slice().sort();
      return dates.length > 0 ? parseDate(dates[dates.length - 1]) : parseDate('2026-05-31');
    }

    function isEstimatedPeriodDate(cellDate, lastPeriodDate, cycleDays) {
      const daysSinceLastPeriod = Math.round((parseDate(cellDate) - lastPeriodDate) / 86400000);
      return daysSinceLastPeriod > 0 && daysSinceLastPeriod % cycleDays === 0;
    }

    function makeTag(type) {
      const tag = document.createElement('span');
      tag.className = `day-tag ${type}`;
      return tag;
    }

    function toDateKey(date) {
      const y = date.getFullYear();
      const m = String(date.getMonth() + 1).padStart(2, '0');
      const d = String(date.getDate()).padStart(2, '0');
      return `${y}-${m}-${d}`;
    }

    function parseDate(value) {
      const parts = value.split('-').map(Number);
      return new Date(parts[0], parts[1] - 1, parts[2]);
    }

    function addDays(date, days) {
      return new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);
    }

    function formatDateCN(date) {
      return `${date.getFullYear()}年${date.getMonth() + 1}月${date.getDate()}日`;
    }
  })();

  (function initLetter() {
    let ignited = false;
    let revealing = false;

    // Flame canvas
    const flameCanvas = dom.flameCanvas;
    const fCtx = flameCanvas.getContext('2d');
    let flameParticles = [];
    let sparkParticles = [];
    let flamePhase = 0;

    // Burn canvas
    const burnCanvas = dom.burnCanvas;
    const bCtx = burnCanvas.getContext('2d');
    let burnProgress = 0;
    let burnParticles = [];
    let isBurning = false;
    let animationId = null;

    function resizeFlameCanvas() {
      const rect = dom.flameContainer.getBoundingClientRect();
      flameCanvas.width = rect.width || 60;
      flameCanvas.height = rect.height || 80;
    }

    function resizeBurnCanvas() {
      const rect = dom.letterPaper.getBoundingClientRect();
      burnCanvas.width = rect.width || 520;
      burnCanvas.height = rect.height || 400;
      // Draw initial paper overlay
      drawPaperOverlay();
    }

    resizeFlameCanvas();
    window.addEventListener('resize', () => {
      resizeFlameCanvas();
      resizeBurnCanvas();
    });

    // --- Flame Particles ---
    class FlameParticle {
      constructor() {
        this.reset();
      }
      reset() {
        this.x = flameCanvas.width / 2 + (Math.random() - 0.5) * 12;
        this.y = flameCanvas.height;
        this.vx = (Math.random() - 0.5) * 0.6;
        this.vy = -(2 + Math.random() * 3);
        this.size = 3 + Math.random() * 8;
        this.life = 1;
        this.decay = 0.015 + Math.random() * 0.02;
        this.hue = 30 + Math.random() * 30; // orange-yellow range
        this.sat = 80 + Math.random() * 20;
        this.light = 50 + Math.random() * 20;
        this.type = Math.random() > 0.3 ? 'flame' : 'smoke';
      }
      update() {
        this.x += this.vx + (Math.random() - 0.5) * 0.3;
        this.y += this.vy;
        this.vy *= 0.99;
        this.vx *= 0.98;
        if (this.type === 'smoke') {
          this.vx += (Math.random() - 0.5) * 0.2;
          this.vy -= 0.05;
          this.size += 0.3;
        } else {
          this.size *= 0.995;
        }
        this.life -= this.decay;
        if (this.type === 'flame' && this.life < 0.5) {
          // Transition flame to smoke
          this.type = 'smoke';
          this.size = 4 + Math.random() * 6;
          this.vy = -(0.5 + Math.random() * 1);
        }
      }
      draw(ctx) {
        const alpha = Math.max(0, this.life);
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        if (this.type === 'flame') {
          // Core flame - bright inner
          const grad = ctx.createRadialGradient(this.x, this.y, 0, this.x, this.y, this.size);
          grad.addColorStop(0, `hsla(${this.hue + 20}, 100%, 90%, ${alpha * 0.8})`);
          grad.addColorStop(0.3, `hsla(${this.hue + 10}, 100%, 70%, ${alpha * 0.6})`);
          grad.addColorStop(0.7, `hsla(${this.hue}, 100%, 50%, ${alpha * 0.4})`);
          grad.addColorStop(1, `hsla(${this.hue - 10}, 100%, 30%, ${alpha * 0.1})`);
          ctx.fillStyle = grad;
        } else {
          // Smoke - gray/blue transparent
          const grad = ctx.createRadialGradient(this.x, this.y, 0, this.x, this.y, this.size);
          const smokeAlpha = alpha * 0.3;
          grad.addColorStop(0, `hsla(40, 10%, 60%, ${smokeAlpha * 0.5})`);
          grad.addColorStop(0.5, `hsla(200, 15%, 55%, ${smokeAlpha * 0.3})`);
          grad.addColorStop(1, `hsla(200, 10%, 40%, 0)`);
          ctx.fillStyle = grad;
        }
        ctx.fill();
      }
    }

    class SparkParticle {
      constructor() {
        this.reset();
      }
      reset() {
        this.x = flameCanvas.width / 2 + (Math.random() - 0.5) * 10;
        this.y = flameCanvas.height - 5;
        const angle = -Math.PI / 2 + (Math.random() - 0.5) * Math.PI * 0.8;
        const speed = 2 + Math.random() * 4;
        this.vx = Math.cos(angle) * speed;
        this.vy = Math.sin(angle) * speed;
        this.life = 1;
        this.decay = 0.01 + Math.random() * 0.03;
        this.size = 1 + Math.random() * 2;
        this.hue = 30 + Math.random() * 30;
      }
      update() {
        this.x += this.vx;
        this.y += this.vy;
        this.vy += 0.05; // gravity
        this.vx *= 0.98;
        this.life -= this.decay;
        this.size *= 0.98;
      }
      draw(ctx) {
        const alpha = Math.max(0, this.life);
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fillStyle = `hsla(${this.hue}, 100%, 80%, ${alpha})`;
        ctx.fill();
      }
    }

    // --- Flame Animation Loop ---
    function startFlame() {
      dom.flameCanvas.classList.add('visible');

      // Spawn initial burst
      for (let i = 0; i < 20; i++) {
        flameParticles.push(new FlameParticle());
      }
      for (let i = 0; i < 15; i++) {
        sparkParticles.push(new SparkParticle());
      }

      if (!animationId) animateFlame();
    }

    function animateFlame() {
      fCtx.clearRect(0, 0, flameCanvas.width, flameCanvas.height);

      // Update & draw flames
      flameParticles.forEach(p => p.update());
      flameParticles = flameParticles.filter(p => p.life > 0);
      flameParticles.forEach(p => p.draw(fCtx));

      // Update & draw sparks
      sparkParticles.forEach(p => p.update());
      sparkParticles = sparkParticles.filter(p => p.life > 0);
      sparkParticles.forEach(p => p.draw(fCtx));

      // Spawn new particles while burning
      if (isBurning || !revealing) {
        flamePhase++;
        if (flamePhase % 2 === 0) {
          flameParticles.push(new FlameParticle());
        }
        if (flamePhase % 4 === 0) {
          sparkParticles.push(new SparkParticle());
        }
      }

      // If burning progressed enough, start paper burn
      if (isBurning && burnProgress < 1) {
        burnProgress += 0.006;
        drawBurnReveal();
        if (burnProgress >= 1) {
          finishReveal();
        }
      }

      animationId = requestAnimationFrame(animateFlame);
    }

    // --- Burn Canvas (paper overlay reveal) ---
    function drawPaperOverlay() {
      bCtx.clearRect(0, 0, burnCanvas.width, burnCanvas.height);
      // Paper texture - slightly off-white overlay that burns away
      bCtx.fillStyle = '#f0e6d3';
      bCtx.fillRect(0, 0, burnCanvas.width, burnCanvas.height);

      // Add subtle paper texture
      for (let i = 0; i < 200; i++) {
        const x = Math.random() * burnCanvas.width;
        const y = Math.random() * burnCanvas.height;
        bCtx.fillStyle = `rgba(200, 180, 150, ${Math.random() * 0.08})`;
        bCtx.fillRect(x, y, 1 + Math.random() * 3, 1 + Math.random() * 3);
      }
    }

    function drawBurnReveal() {
      bCtx.clearRect(0, 0, burnCanvas.width, burnCanvas.height);

      // Start with full paper
      bCtx.fillStyle = '#f0e6d3';
      bCtx.fillRect(0, 0, burnCanvas.width, burnCanvas.height);

      // Add noise to paper
      for (let i = 0; i < 150; i++) {
        bCtx.fillStyle = `rgba(200, 180, 150, ${Math.random() * 0.06})`;
        bCtx.fillRect(
          Math.random() * burnCanvas.width,
          Math.random() * burnCanvas.height,
          1 + Math.random() * 3,
          1 + Math.random() * 3
        );
      }

      // Burn from center outward
      const cx = burnCanvas.width / 2;
      const cy = burnCanvas.height / 2;
      const maxRadius = Math.max(burnCanvas.width, burnCanvas.height) * 0.7;
      const currentRadius = maxRadius * burnProgress;

      // Erase paper in the burned area
      bCtx.globalCompositeOperation = 'destination-out';

      // Main burn circle with irregular edge
      const steps = 60;
      bCtx.beginPath();
      for (let i = 0; i <= steps; i++) {
        const angle = (i / steps) * Math.PI * 2;
        const noise = 1 + Math.sin(i * 7) * 0.05 + Math.sin(i * 13) * 0.03 + Math.cos(i * 5) * 0.04;
        const r = currentRadius * (0.6 + Math.random() * 0.4) * noise;
        const px = cx + Math.cos(angle) * r;
        const py = cy + Math.sin(angle) * r;
        if (i === 0) bCtx.moveTo(px, py);
        else bCtx.lineTo(px, py);
      }
      bCtx.closePath();
      bCtx.fill();

      bCtx.globalCompositeOperation = 'source-over';

      // Draw burn edge glow
      bCtx.beginPath();
      for (let i = 0; i <= steps; i++) {
        const angle = (i / steps) * Math.PI * 2;
        const noise = 1 + Math.sin(i * 7) * 0.05 + Math.sin(i * 13) * 0.03 + Math.cos(i * 5) * 0.04;
        const r = currentRadius * noise;
        const px = cx + Math.cos(angle) * r;
        const py = cy + Math.sin(angle) * r;
        if (i === 0) bCtx.moveTo(px, py);
        else bCtx.lineTo(px, py);
      }
      bCtx.closePath();
      bCtx.strokeStyle = `rgba(212, 117, 43, ${Math.min(0.6, burnProgress * 2)})`;
      bCtx.lineWidth = 4 + burnProgress * 8;
      bCtx.stroke();

      // Outer glow
      bCtx.beginPath();
      for (let i = 0; i <= steps; i++) {
        const angle = (i / steps) * Math.PI * 2;
        const noise = 1 + Math.sin(i * 7) * 0.05 + Math.sin(i * 13) * 0.03 + Math.cos(i * 5) * 0.04;
        const r = (currentRadius + 15) * noise;
        const px = cx + Math.cos(angle) * r;
        const py = cy + Math.sin(angle) * r;
        if (i === 0) bCtx.moveTo(px, py);
        else bCtx.lineTo(px, py);
      }
      bCtx.closePath();
      bCtx.strokeStyle = `rgba(245, 166, 35, ${Math.min(0.3, burnProgress)})`;
      bCtx.lineWidth = 20;
      bCtx.stroke();
    }

    function finishReveal() {
      dom.burnCanvas.style.display = 'none';
      isBurning = false;
      if (animationId) {
        cancelAnimationFrame(animationId);
        animationId = null;
      }
    }

    // --- Lighter Click Handler ---
    dom.lighterBtn.addEventListener('click', handleLighterClick);
    dom.lighterWrapper.addEventListener('click', (e) => {
      // Allow click anywhere on lighter
      if (e.target.closest('.lighter') && !ignited) {
        handleLighterClick();
      }
    });

    function handleLighterClick() {
      if (ignited) return;
      ignited = true;

      dom.lighterHint.textContent = '点燃中...';

      // Start flame animation
      startFlame();

      // After flame builds up, start paper reveal
      setTimeout(() => {
        dom.lighterWrapper.classList.add('fade-out');
        dom.letterPaper.classList.add('revealed');
        dom.burnCanvas.style.display = 'block';
        resizeBurnCanvas();
        drawPaperOverlay();
        revealing = true;
        isBurning = true;
        dom.lighterHint.textContent = '正在烧毁...';
      }, 1500);

      // At the end, reveal full letter
      setTimeout(() => {
        if (!dom.burnCanvas.style.display || dom.burnCanvas.style.display !== 'none') {
          finishReveal();
        }
        dom.lighterHint.textContent = '✓';
      }, 5000);
    }
  })();

  (function initCounter() {
    const START = new Date(2025, 0, 14);
    const daysEl = document.getElementById('counter-days');
    const timeEl = document.getElementById('counter-time');
    if (!daysEl || !timeEl) return;

    function tick() {
      const now = new Date();
      const diff = now - START;
      const days = Math.floor(diff / 86400000) + 1;
      const hours = now.getHours();
      const mins = now.getMinutes();
      const secs = now.getSeconds();
      daysEl.textContent = days;
      timeEl.textContent =
        String(hours).padStart(2, '0') + ':' +
        String(mins).padStart(2, '0') + ':' +
        String(secs).padStart(2, '0');
    }

    tick();
    setInterval(tick, 1000);
  })();

})();
