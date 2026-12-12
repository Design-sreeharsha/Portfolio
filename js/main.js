import {
  CASE_STUDIES,
  BRAND_SYSTEMS,
  CRAFT_EXPLORATIONS,
  ILLUSTRATION_PROJECTS,
  RESUME_MASCOTS
} from './data.js';

const encodePath = (p) => encodeURI(p);
const prefetchedUrls = new Set();

function prefetchImage(url) {
  if (!url) return;
  const encoded = encodePath(url);
  if (prefetchedUrls.has(encoded)) return;
  prefetchedUrls.add(encoded);
  const img = new Image();
  img.decoding = 'async';
  img.src = encoded;
}

/* ==========================================================================
   1. CASE STUDIES
   ========================================================================== */
function renderCaseStudies() {
  const indexList = document.getElementById('case-index-list');
  const cardsGrid = document.getElementById('case-cards-grid');

  indexList.innerHTML = CASE_STUDIES.map(
    (c) => `
    <div class="case-index-row" data-case-id="${c.id}" data-hover-img="${encodePath(c.hoverImage)}" data-cursor="VIEW CASE" tabindex="0" role="button">
      <span class="case-index-num">${c.index}</span>
      <span class="case-index-title">${c.title}</span>
      <span class="case-index-cat">${c.category}</span>
      <span class="case-index-arrow">↗</span>
    </div>`
  ).join('');

  cardsGrid.innerHTML = CASE_STUDIES.map(
    (c) => `
    <article class="case-card" data-case-id="${c.id}" data-cursor="OPEN CASE" tabindex="0">
      <div class="case-card-media">
        <img src="${encodePath(c.coverImage)}" alt="${c.title} preview" loading="lazy" />
      </div>
      <div class="case-card-body">
        <div class="case-card-top">
          <span class="mono-tag">${c.index} · ${c.category}</span>
          <span class="mono-tag">${c.year}</span>
        </div>
        <h3 class="case-card-title">${c.title}</h3>
        <p class="case-card-desc">${c.summary}</p>
        <span class="case-card-cta">View Mockups &amp; Case Study <span>↗</span></span>
      </div>
    </article>`
  ).join('');

  document.querySelectorAll('[data-case-id]').forEach((el) => {
    const open = () => openCaseModal(el.dataset.caseId);
    const warm = () => {
      const c = CASE_STUDIES.find((item) => item.id === el.dataset.caseId);
      if (!c) return;
      (c.mockups || []).forEach((m) => prefetchImage(m.src));
      prefetchImage(c.caseStudyPng);
    };
    el.addEventListener('pointerenter', warm, { once: true });
    el.addEventListener('click', open);
    el.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        open();
      }
    });
  });
}

/* ==========================================================================
   2. BRAND IDENTITY ATELIER
   ========================================================================== */
function renderBrands(surface = 'light') {
  const grid = document.getElementById('brand-grid');
  grid.dataset.surface = surface;

  grid.innerHTML = BRAND_SYSTEMS.map((b) => {
    const logoSrc = surface === 'light' ? b.logoLight : b.logoDark;
    const needsLightPlaque = surface === 'dark' && b.darkNeedsPlaque;
    return `
      <article class="brand-card">
        <div class="brand-stage ${needsLightPlaque ? 'is-light-plaque' : ''}">
          <img src="${encodePath(logoSrc)}" alt="${b.name} logo" loading="lazy" />
        </div>
        <div class="brand-info">
          <div class="brand-head">
            <h3 class="brand-name-title">${b.name}</h3>
            <span class="mono-tag">${b.sector}</span>
          </div>
          <p class="brand-tagline">${b.tagline}</p>
          <div class="brand-footer">
            <div class="swatch-row" aria-label="Brand color palette">
              ${b.palette.map((hex) => `<span class="swatch-dot" style="background:${hex}" title="${hex}"></span>`).join('')}
            </div>
            <button
              type="button"
              class="board-btn"
              data-lightbox-src="${encodePath(b.board)}"
              data-lightbox-caption="${b.name}: Brand Identity Sheet"
              data-lightbox-identity="true"
              data-cursor="ZOOM"
            >Identity Sheet ↗</button>
          </div>
        </div>
      </article>
    `;
  }).join('');
}

function initBrandSurfaceSwitcher() {
  document.querySelectorAll('.surface-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.surface-btn').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      renderBrands(btn.dataset.surface);
    });
  });
}

/* ==========================================================================
   3. UI/UX CRAFT LAB: COMPARISON SLIDER + EXPLORATIONS (DEFAULT: MOBILE)
   ========================================================================== */
const FEATURED_COMPARE_IDS = ['brightpath', 'atelier-08', 'aurel', 'nexus', 'orbit-crm', 'stockroom'];
let activeCompareItem = CRAFT_EXPLORATIONS[0];

function initComparisonLab() {
  const featured = FEATURED_COMPARE_IDS.map((id) => CRAFT_EXPLORATIONS.find((x) => x.id === id)).filter(Boolean);
  const tabsWrap = document.getElementById('compare-tabs');
  const viewport = document.getElementById('compare-viewport');
  const lowfiWrap = document.getElementById('compare-lowfi-wrap');
  const divider = document.getElementById('compare-divider');
  const hifiImg = document.getElementById('compare-hifi');
  const lowfiImg = document.getElementById('compare-lowfi');
  const metaGroup = document.getElementById('compare-meta-group');
  const metaTitle = document.getElementById('compare-meta-title');
  const openFullBtn = document.getElementById('compare-open-full');

  let currentPercent = 50;

  const setSlider = (pct) => {
    currentPercent = Math.max(4, Math.min(96, pct));
    lowfiWrap.style.clipPath = `inset(0 ${100 - currentPercent}% 0 0)`;
    divider.style.left = `${currentPercent}%`;
    divider.setAttribute('aria-valuenow', Math.round(currentPercent));
  };

  const selectComparison = (idx) => {
    const item = featured[idx];
    activeCompareItem = item;
    hifiImg.src = encodePath(item.hifi);
    lowfiImg.src = encodePath(item.lowfi);
    metaGroup.textContent = item.groupLabel;
    metaTitle.textContent = item.title;
    tabsWrap.querySelectorAll('.compare-tab').forEach((t, i) => {
      t.classList.toggle('active', i === idx);
    });
    setSlider(50);
  };

  tabsWrap.innerHTML = featured
    .map(
      (item, idx) => `
      <button type="button" class="compare-tab ${idx === 0 ? 'active' : ''}" data-compare-idx="${idx}">
        ${item.title.split(':')[0]}
      </button>`
    )
    .join('');

  tabsWrap.addEventListener('click', (e) => {
    const btn = e.target.closest('.compare-tab');
    if (btn) selectComparison(Number(btn.dataset.compareIdx));
  });

  openFullBtn.addEventListener('click', () => openCraftModal(activeCompareItem.id));

  let dragging = false;
  const updateFromClientX = (clientX) => {
    const rect = viewport.getBoundingClientRect();
    const pct = ((clientX - rect.left) / rect.width) * 100;
    setSlider(pct);
  };

  viewport.addEventListener('pointerdown', (e) => {
    dragging = true;
    viewport.setPointerCapture(e.pointerId);
    updateFromClientX(e.clientX);
  });

  viewport.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    updateFromClientX(e.clientX);
  });

  viewport.addEventListener('pointerup', () => {
    dragging = false;
  });

  divider.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') setSlider(currentPercent - 5);
    if (e.key === 'ArrowRight') setSlider(currentPercent + 5);
  });

  selectComparison(0);
}

function renderCraftGallery(filter = 'mobile') {
  const container = document.getElementById('craft-masonry');
  const items = filter === 'all' ? CRAFT_EXPLORATIONS : CRAFT_EXPLORATIONS.filter((i) => i.group === filter);

  container.innerHTML = items
    .map(
      (item) => `
      <figure class="craft-item" data-craft-id="${item.id}" data-cursor="INSPECT" tabindex="0">
        <div class="craft-item-img">
          <img src="${encodePath(item.hifi)}" alt="${item.title}" loading="lazy" />
        </div>
        <figcaption class="craft-item-caption">
          <span>${item.title}</span>
          <span class="mono-tag">${item.groupLabel}</span>
        </figcaption>
      </figure>`
    )
    .join('');

  container.querySelectorAll('[data-craft-id]').forEach((el) => {
    const open = () => openCraftModal(el.dataset.craftId);
    el.addEventListener('click', open);
    el.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        open();
      }
    });
  });
}

function initCraftFilters() {
  document.getElementById('craft-filters').addEventListener('click', (e) => {
    const pill = e.target.closest('.filter-pill');
    if (!pill) return;
    document.querySelectorAll('.filter-pill').forEach((p) => p.classList.remove('active'));
    pill.classList.add('active');
    renderCraftGallery(pill.dataset.filter);
  });
}

/* ==========================================================================
   4. GROUPED ILLUSTRATION PROJECTS (WITH NEXT/PREV LIGHTBOX GALLERY)
   ========================================================================== */
function renderIllustrationProjects() {
  const container = document.getElementById('illustration-projects');
  container.innerHTML = ILLUSTRATION_PROJECTS.map(
    (proj, idx) => `
    <article class="illus-project-card">
      <div class="illus-project-header">
        <div>
          <span class="mono-tag">PROJECT 0${idx + 1} · ${proj.subtitle}</span>
          <h3 class="illus-project-title">${proj.title}</h3>
        </div>
        <p class="illus-project-desc">${proj.description}</p>
      </div>
      <div class="illus-pieces-grid">
        ${proj.pieces
          .map(
            (p, pIdx) => `
          <figure
            class="illus-piece"
            data-illus-project="${proj.id}"
            data-illus-idx="${pIdx}"
            data-cursor="VIEW"
            tabindex="0"
          >
            <div class="illus-piece-img">
              <img src="${encodePath(p.src)}" alt="${p.label}" loading="lazy" />
            </div>
            <figcaption class="illus-piece-caption">${p.label}</figcaption>
          </figure>`
          )
          .join('')}
      </div>
    </article>`
  ).join('');

  container.querySelectorAll('[data-illus-project]').forEach((el) => {
    const open = () => {
      const proj = ILLUSTRATION_PROJECTS.find((p) => p.id === el.dataset.illusProject);
      if (!proj) return;
      const gallery = proj.pieces.map((piece) => ({
        src: encodePath(piece.src),
        caption: `${proj.title}: ${piece.label}`
      }));
      openLightboxGallery(gallery, Number(el.dataset.illusIdx));
    };
    el.addEventListener('click', open);
    el.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        open();
      }
    });
  });
}

/* ==========================================================================
   5. RESUME MASCOT SELECTOR & FORMAT CHOICE POP-UP (ATS VS. ILLUSTRATIVE)
   ========================================================================== */
function renderResumeMascots() {
  const grid = document.getElementById('resume-mascot-grid');
  grid.innerHTML = RESUME_MASCOTS.map(
    (m) => `
    <button type="button" class="mascot-card" data-resume-role-id="${m.id}" data-cursor="SELECT">
      <div class="mascot-avatar">
        <img src="${encodePath(m.avatar)}" alt="${m.role} illustration" loading="lazy" />
      </div>
      <div class="mascot-info">
        <h3>${m.role}</h3>
        <p>${m.subtitle}</p>
        <span class="mascot-download-tag">Choose Resume Style →</span>
      </div>
    </button>`
  ).join('');

  grid.querySelectorAll('[data-resume-role-id]').forEach((btn) => {
    btn.addEventListener('click', () => openResumeFormatModal(btn.dataset.resumeRoleId));
  });
}

function openResumeFormatModal(roleId) {
  const role = RESUME_MASCOTS.find((m) => m.id === roleId);
  if (!role) return;

  const modal = document.getElementById('resume-format-modal');
  const roleTag = document.getElementById('format-modal-role');
  const statusMsg = document.getElementById('format-status-msg');
  const atsBtn = document.getElementById('btn-download-ats');
  const illusBtn = document.getElementById('btn-download-illustrative');

  roleTag.textContent = `${role.role.toUpperCase()} RESUME`;
  statusMsg.innerHTML = `Choose your preferred style for Harsha's <strong>${role.role}</strong> resume:`;

  atsBtn.href = encodePath(role.atsFile);
  atsBtn.download = role.atsFilename;

  illusBtn.onclick = () => {
    if (role.illustrativeFile) {
      const a = document.createElement('a');
      a.href = encodePath(role.illustrativeFile);
      a.download = '';
      a.click();
    } else {
      statusMsg.innerHTML = `<span style="color: var(--accent);">Illustrative resume for <strong>${role.role}</strong> is uploading soon. Feel free to grab the ATS-friendly B&amp;W version below in the meantime!</span>`;
    }
  };

  modal.hidden = false;
  document.body.style.overflow = 'hidden';
}

/* ==========================================================================
   6. MODALS: CASE STUDY, CRAFT SCALE VIEWER, RESUMES, LIGHTBOX GALLERY
   ========================================================================== */
const caseModal = document.getElementById('case-modal');
const craftModal = document.getElementById('craft-modal');
const resumeModal = document.getElementById('resume-modal');
const formatModal = document.getElementById('resume-format-modal');
const lightbox = document.getElementById('lightbox');

let lightboxGallery = [];
let lightboxIndex = 0;

function openCaseModal(caseId) {
  const data = CASE_STUDIES.find((c) => c.id === caseId);
  if (!data) return;

  document.getElementById('modal-index').textContent = `${data.index} / CASE STUDY · ${data.year}`;
  document.getElementById('modal-title').textContent = data.title;
  document.getElementById('modal-tagline').textContent = data.tagline;
  document.getElementById('modal-summary').textContent = data.summary;
  document.getElementById('modal-category').textContent = data.category;
  document.getElementById('modal-role').textContent = data.role;

  const mockupsEl = document.getElementById('modal-mockups');
  mockupsEl.innerHTML = (data.mockups || [])
    .map(
      (m) => `
      <figure class="modal-mockup-item">
        <img src="${encodePath(m.src)}" alt="${data.title}: ${m.label}" />
      </figure>`
    )
    .join('');

  const pngStream = document.getElementById('modal-case-png-stream');
  pngStream.innerHTML = `<img src="${encodePath(data.caseStudyPng)}" alt="${data.title} continuous case study" loading="lazy" />`;

  caseModal.hidden = false;
  document.body.style.overflow = 'hidden';

  if (window.gsap) {
    gsap.fromTo('.case-modal-panel', { y: 28, opacity: 0 }, { y: 0, opacity: 1, duration: 0.4, ease: 'power3.out' });
  }
}

function openCraftModal(craftId) {
  const item = CRAFT_EXPLORATIONS.find((c) => c.id === craftId);
  if (!item) return;

  const titleEl = document.getElementById('craft-modal-title');
  const groupEl = document.getElementById('craft-modal-group');
  const stage = document.getElementById('craft-scale-stage');
  const hifiImg = document.getElementById('craft-modal-hifi');
  const lowfiImg = document.getElementById('craft-modal-lowfi');
  const lowfiWrap = document.getElementById('craft-modal-lowfi-wrap');
  const divider = document.getElementById('craft-modal-divider');
  const compareBar = document.getElementById('craft-compare-bar');
  const compareRange = document.getElementById('craft-compare-range');
  const modeBtns = document.querySelectorAll('.craft-mode-btn');

  titleEl.textContent = item.title;
  groupEl.textContent = `${item.groupLabel} · Website-Scale Inspection`;
  stage.classList.toggle('is-mobile-frame', item.group === 'mobile');

  hifiImg.src = encodePath(item.hifi);
  lowfiImg.src = encodePath(item.lowfi);

  const setSplit = (pct) => {
    const clamped = Math.max(4, Math.min(96, pct));
    lowfiWrap.style.clipPath = `inset(0 ${100 - clamped}% 0 0)`;
    divider.style.left = `${clamped}%`;
    if (compareRange) compareRange.value = String(Math.round(clamped));
  };

  const setMode = (mode) => {
    modeBtns.forEach((b) => b.classList.toggle('active', b.dataset.mode === mode));
    if (mode === 'hifi') {
      lowfiWrap.hidden = true;
      divider.hidden = true;
      if (compareBar) compareBar.hidden = true;
    } else if (mode === 'lowfi') {
      lowfiWrap.hidden = false;
      lowfiWrap.style.clipPath = 'inset(0 0% 0 0)';
      divider.hidden = true;
      if (compareBar) compareBar.hidden = true;
    } else {
      lowfiWrap.hidden = false;
      divider.hidden = false;
      if (compareBar) compareBar.hidden = false;
      setSplit(50);
    }
  };

  modeBtns.forEach((btn) => {
    btn.onclick = () => setMode(btn.dataset.mode);
  });

  if (compareRange) {
    compareRange.oninput = (e) => setSplit(Number(e.target.value));
  }

  let draggingDivider = false;
  const updateFromClientX = (clientX) => {
    const rect = stage.getBoundingClientRect();
    if (!rect.width) return;
    setSplit(((clientX - rect.left) / rect.width) * 100);
  };

  divider.onpointerdown = (e) => {
    if (divider.hidden) return;
    e.stopPropagation();
    draggingDivider = true;
    try {
      divider.setPointerCapture(e.pointerId);
    } catch {}
    updateFromClientX(e.clientX);
  };
  divider.onpointermove = (e) => {
    if (!draggingDivider || divider.hidden) return;
    updateFromClientX(e.clientX);
  };
  divider.onpointerup = () => {
    draggingDivider = false;
  };
  divider.onpointercancel = () => {
    draggingDivider = false;
  };

  // Allow tapping anywhere on stage in compare mode, plus horizontal touch swipe
  let stageDragging = false;
  stage.onpointerdown = (e) => {
    if (divider.hidden || e.target.closest('#craft-modal-divider')) return;
    updateFromClientX(e.clientX);
    if (e.pointerType === 'mouse') {
      stageDragging = true;
      try {
        stage.setPointerCapture(e.pointerId);
      } catch {}
    }
  };
  stage.onpointermove = (e) => {
    if (!stageDragging || divider.hidden) return;
    updateFromClientX(e.clientX);
  };
  stage.onpointerup = () => {
    stageDragging = false;
  };
  stage.onpointercancel = () => {
    stageDragging = false;
  };

  setMode('hifi');
  craftModal.hidden = false;
  document.body.style.overflow = 'hidden';
}

function openResumeModal() {
  resumeModal.hidden = false;
  document.body.style.overflow = 'hidden';
}

function renderLightboxSlide() {
  const slide = lightboxGallery[lightboxIndex];
  if (!slide) return;
  document.getElementById('lightbox-img').src = slide.src;
  document.getElementById('lightbox-caption').textContent = slide.caption || '';

  const prevBtn = document.getElementById('lightbox-prev');
  const nextBtn = document.getElementById('lightbox-next');
  const counterEl = document.getElementById('lightbox-counter');
  const hasMultiple = lightboxGallery.length > 1;

  prevBtn.hidden = !hasMultiple;
  nextBtn.hidden = !hasMultiple;
  counterEl.hidden = !hasMultiple;
  if (hasMultiple) {
    counterEl.textContent = `${lightboxIndex + 1} / ${lightboxGallery.length}`;
  }
}

function openLightboxGallery(items, startIndex = 0, isIdentity = false) {
  lightboxGallery = items;
  lightboxIndex = startIndex;
  lightbox.classList.toggle('is-identity-sheet', isIdentity);
  renderLightboxSlide();
  lightbox.hidden = false;
  lightbox.scrollTop = 0;
  document.body.style.overflow = 'hidden';
}

function stepLightbox(delta) {
  if (lightboxGallery.length <= 1) return;
  lightboxIndex = (lightboxIndex + delta + lightboxGallery.length) % lightboxGallery.length;
  renderLightboxSlide();
}

function closeAllModals() {
  caseModal.hidden = true;
  craftModal.hidden = true;
  resumeModal.hidden = true;
  formatModal.hidden = true;
  lightbox.hidden = true;
  lightbox.classList.remove('is-identity-sheet');
  document.body.style.overflow = '';
}

function initModals() {
  document.getElementById('modal-close').addEventListener('click', closeAllModals);
  document.getElementById('case-modal-backdrop').addEventListener('click', closeAllModals);
  document.getElementById('craft-modal-close').addEventListener('click', closeAllModals);
  document.getElementById('craft-modal-backdrop').addEventListener('click', closeAllModals);
  document.getElementById('resume-modal-close').addEventListener('click', closeAllModals);
  document.getElementById('resume-modal-backdrop').addEventListener('click', closeAllModals);
  document.getElementById('format-modal-close').addEventListener('click', () => (formatModal.hidden = true));
  document.getElementById('format-modal-backdrop').addEventListener('click', () => (formatModal.hidden = true));
  document.getElementById('lightbox-close').addEventListener('click', closeAllModals);
  document.getElementById('lightbox-backdrop').addEventListener('click', closeAllModals);
  document.getElementById('lightbox-prev').addEventListener('click', () => stepLightbox(-1));
  document.getElementById('lightbox-next').addEventListener('click', () => stepLightbox(1));

  ['header-resume-btn', 'hero-resume-btn', 'footer-resume-btn', 'mobile-drawer-resume-btn'].forEach((id) => {
    const el = document.getElementById(id);
    if (el) {
      el.addEventListener('pointerenter', () => RESUME_MASCOTS.forEach((m) => prefetchImage(m.avatar)), { once: true });
      el.addEventListener('click', () => {
        closeMobileMenu();
        openResumeModal();
      });
    }
  });

  document.addEventListener('click', (e) => {
    const trigger = e.target.closest('[data-lightbox-src]');
    if (trigger) {
      openLightboxGallery(
        [{ src: trigger.dataset.lightboxSrc, caption: trigger.dataset.lightboxCaption }],
        0,
        trigger.dataset.lightboxIdentity === 'true'
      );
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (!formatModal.hidden) formatModal.hidden = true;
      else closeAllModals();
    } else if (!lightbox.hidden) {
      if (e.key === 'ArrowRight') stepLightbox(1);
      if (e.key === 'ArrowLeft') stepLightbox(-1);
    }
  });
}

/* ==========================================================================
   7. CURSOR, HOVER PREVIEW, THEME, CLOCK & COPY EMAIL
   ========================================================================== */
function initCursorAndHoverPreview() {
  const isTouch = window.matchMedia('(hover: none), (pointer: coarse)').matches;
  if (isTouch) return;

  const dot = document.getElementById('cursor-dot');
  const ring = document.getElementById('cursor-ring');
  const label = document.getElementById('cursor-label');
  const preview = document.getElementById('hover-preview');
  const previewImg = document.getElementById('hover-preview-img');

  const moveDotX = window.gsap ? gsap.quickTo(dot, 'x', { duration: 0.12, ease: 'power3' }) : (v) => (dot.style.left = `${v}px`);
  const moveDotY = window.gsap ? gsap.quickTo(dot, 'y', { duration: 0.12, ease: 'power3' }) : (v) => (dot.style.top = `${v}px`);
  const moveRingX = window.gsap ? gsap.quickTo(ring, 'x', { duration: 0.35, ease: 'power3' }) : (v) => (ring.style.left = `${v}px`);
  const moveRingY = window.gsap ? gsap.quickTo(ring, 'y', { duration: 0.35, ease: 'power3' }) : (v) => (ring.style.top = `${v}px`);
  const movePrevX = window.gsap ? gsap.quickTo(preview, 'x', { duration: 0.45, ease: 'power3' }) : (v) => (preview.style.left = `${v}px`);
  const movePrevY = window.gsap ? gsap.quickTo(preview, 'y', { duration: 0.45, ease: 'power3' }) : (v) => (preview.style.top = `${v}px`);

  window.addEventListener('mousemove', (e) => {
    dot.style.opacity = '1';
    ring.style.opacity = '1';
    moveDotX(e.clientX);
    moveDotY(e.clientY);
    moveRingX(e.clientX);
    moveRingY(e.clientY);
    movePrevX(e.clientX + 190);
    movePrevY(e.clientY - 40);
  });

  document.addEventListener('mouseover', (e) => {
    const cursorTarget = e.target.closest('[data-cursor]');
    if (cursorTarget) {
      label.textContent = cursorTarget.dataset.cursor;
      ring.classList.add('has-label');
    } else {
      label.textContent = '';
      ring.classList.remove('has-label');
    }

    const hoverRow = e.target.closest('[data-hover-img]');
    if (hoverRow) {
      previewImg.src = hoverRow.dataset.hoverImg;
      preview.classList.add('is-visible');
    }
  });

  document.addEventListener('mouseout', (e) => {
    if (e.target.closest('[data-hover-img]')) {
      preview.classList.remove('is-visible');
    }
  });
}

const mobileMenuBtn = document.getElementById('mobile-menu-btn');
const mobileNavDrawer = document.getElementById('mobile-nav-drawer');

function closeMobileMenu() {
  if (!mobileNavDrawer || mobileNavDrawer.hidden) return;
  mobileNavDrawer.hidden = true;
  mobileMenuBtn.setAttribute('aria-expanded', 'false');
  mobileMenuBtn.classList.remove('is-open');
  document.body.style.overflow = '';
}

function initMobileMenu() {
  if (!mobileMenuBtn || !mobileNavDrawer) return;
  mobileMenuBtn.addEventListener('click', () => {
    const opening = mobileNavDrawer.hidden;
    mobileNavDrawer.hidden = !opening;
    mobileMenuBtn.setAttribute('aria-expanded', String(opening));
    mobileMenuBtn.classList.toggle('is-open', opening);
    document.body.style.overflow = opening ? 'hidden' : '';
  });

  mobileNavDrawer.querySelectorAll('a[href^="#"]').forEach((link) => {
    link.addEventListener('click', () => closeMobileMenu());
  });
}

function initThemeAndUtilities() {
  const toggle = document.getElementById('theme-toggle');
  const saved = localStorage.getItem('sh-theme');
  if (saved) document.documentElement.dataset.theme = saved;

  toggle.addEventListener('click', () => {
    const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = next;
    localStorage.setItem('sh-theme', next);
  });

  const clockEl = document.getElementById('ist-clock');
  const updateClock = () => {
    try {
      const now = new Intl.DateTimeFormat('en-IN', {
        timeZone: 'Asia/Kolkata',
        hour: '2-digit',
        minute: '2-digit',
        hour12: false
      }).format(new Date());
      clockEl.textContent = `HYD ${now} IST`;
    } catch {
      clockEl.textContent = 'HYD · IST';
    }
  };
  updateClock();
  setInterval(updateClock, 15000);

  const copyBtn = document.getElementById('copy-email-btn');
  const feedback = document.getElementById('copy-feedback');
  copyBtn.addEventListener('click', async () => {
    const email = copyBtn.dataset.email;
    try {
      await navigator.clipboard.writeText(email);
      feedback.textContent = 'COPIED TO CLIPBOARD ✓';
    } catch {
      feedback.textContent = email;
    }
    setTimeout(() => (feedback.textContent = ''), 2500);
  });
}

/* ==========================================================================
   8. PRELOADER & GSAP + LENIS CHOREOGRAPHY
   ========================================================================== */
function initMotionAndPreloader() {
  const preloader = document.getElementById('preloader');
  const counterEl = document.getElementById('preloader-counter');
  const barEl = document.getElementById('preloader-bar');
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const dismissPreloader = () => {
    if (window.gsap && !prefersReducedMotion) {
      gsap.to(preloader, {
        yPercent: -100,
        duration: 0.85,
        ease: 'power4.inOut',
        onComplete: () => {
          preloader.style.display = 'none';
        }
      });
      gsap.from('.hero-headline .line-inner', {
        yPercent: 110,
        duration: 1,
        stagger: 0.1,
        ease: 'power4.out',
        delay: 0.25
      });
      gsap.from('.reveal-up', {
        y: 28,
        opacity: 0,
        duration: 0.9,
        stagger: 0.1,
        ease: 'power3.out',
        delay: 0.35
      });
    } else {
      preloader.style.display = 'none';
    }
  };

  const state = { val: 0 };
  if (window.gsap && !prefersReducedMotion) {
    gsap.to(state, {
      val: 100,
      duration: 1.05,
      ease: 'power2.out',
      onUpdate: () => {
        const v = Math.round(state.val);
        counterEl.textContent = String(v).padStart(3, '0');
        barEl.style.width = `${v}%`;
      },
      onComplete: dismissPreloader
    });
  } else {
    dismissPreloader();
  }

  if (window.Lenis && !prefersReducedMotion) {
    const lenis = new Lenis({ lerp: 0.09, smoothWheel: true });
    if (window.gsap && window.ScrollTrigger && !prefersReducedMotion) {
      gsap.registerPlugin(ScrollTrigger);
      lenis.on('scroll', ScrollTrigger.update);
      gsap.ticker.add((time) => lenis.raf(time * 1000));
      gsap.ticker.lagSmoothing(0);
    } else {
      const raf = (t) => {
        lenis.raf(t);
        requestAnimationFrame(raf);
      };
      requestAnimationFrame(raf);
    }

    document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
      anchor.addEventListener('click', (e) => {
        const href = anchor.getAttribute('href');
        if (!href || !href.startsWith('#') || href.length <= 1) return;
        const target = document.querySelector(href);
        if (target) {
          e.preventDefault();
          lenis.scrollTo(target, { offset: -64 });
        }
      });
    });
  }

  // Single clean entrance on load; no scattered scroll-triggered card fly-ins or parallax
}

/* ==========================================================================
   BOOT
   ========================================================================== */
document.addEventListener('DOMContentLoaded', () => {
  renderCaseStudies();
  renderBrands('light');
  initBrandSurfaceSwitcher();
  initComparisonLab();
  renderCraftGallery('mobile');
  initCraftFilters();
  renderIllustrationProjects();
  renderResumeMascots();
  initModals();
  initMobileMenu();
  initCursorAndHoverPreview();
  initThemeAndUtilities();
  initMotionAndPreloader();
});
