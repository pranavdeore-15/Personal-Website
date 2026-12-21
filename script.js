/* ==========================================================================
   Pranav Prakash Deore — Portfolio Interactivity
   ========================================================================== */

(function () {
  'use strict';

  const EMAIL = 'pranavdeore151104@gmail.com';
  let lastFocused = null;
  let toastTimer = null;

  /* ------------------------------------------------------------------------
     Utility: Toast notification & Clipboard Copy
     ------------------------------------------------------------------------ */
  const toastEl = document.getElementById('toast');

  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.hidden = true;
    }, 2600);
  }

  async function copyText(text, label) {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
      } else {
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
      }
      showToast(label || 'Copied to clipboard');
    } catch (err) {
      showToast('Could not copy automatically — please copy manually');
    }
  }

  document.addEventListener('click', (e) => {
    const copyBtn = e.target.closest('[data-copy]');
    if (!copyBtn) return;
    copyText(copyBtn.dataset.copy, copyBtn.dataset.copyLabel || 'Copied!');
  });

  /* ------------------------------------------------------------------------
     Theme Toggle (Light / Dark)
     ------------------------------------------------------------------------ */
  const themeBtn = document.getElementById('theme-toggle');
  const metaTheme = document.getElementById('meta-theme-color');

  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    if (metaTheme) metaTheme.setAttribute('content', theme === 'dark' ? '#0D0E11' : '#F5F3EE');
    try {
      localStorage.setItem('pd-theme', theme);
    } catch (e) {}
  }

  if (themeBtn) {
    themeBtn.addEventListener('click', () => {
      const current = document.documentElement.getAttribute('data-theme') || 'light';
      applyTheme(current === 'dark' ? 'light' : 'dark');
    });
  }

  /* ------------------------------------------------------------------------
     Mobile Navigation Menu
     ------------------------------------------------------------------------ */
  const menuBtn = document.getElementById('menu-toggle');
  const mobileNav = document.getElementById('mobile-nav');

  function closeMobileNav() {
    if (!menuBtn || !mobileNav) return;
    menuBtn.setAttribute('aria-expanded', 'false');
    mobileNav.hidden = true;
  }

  if (menuBtn && mobileNav) {
    menuBtn.addEventListener('click', () => {
      const expanded = menuBtn.getAttribute('aria-expanded') === 'true';
      menuBtn.setAttribute('aria-expanded', String(!expanded));
      mobileNav.hidden = expanded;
    });

    mobileNav.querySelectorAll('a, button').forEach((el) => {
      el.addEventListener('click', closeMobileNav);
    });
  }

  /* ------------------------------------------------------------------------
     Header Scroll State, Reading Progress & Active Nav Highlight
     ------------------------------------------------------------------------ */
  const header = document.getElementById('site-header');
  const progressBar = document.getElementById('scroll-progress');
  const navLinks = Array.from(document.querySelectorAll('.nav-desktop a'));
  const sections = navLinks
    .map((link) => document.querySelector(link.getAttribute('href')))
    .filter(Boolean);

  function onScroll() {
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    if (progressBar && docHeight > 0) {
      progressBar.style.transform = `scaleX(${Math.min(1, Math.max(0, scrollTop / docHeight))})`;
    }
    if (header) {
      header.classList.toggle('is-scrolled', scrollTop > 12);
    }
    let activeId = '';
    for (const sec of sections) {
      const rect = sec.getBoundingClientRect();
      if (rect.top <= 160) activeId = sec.id;
    }
    navLinks.forEach((link) => {
      link.classList.toggle('is-active', link.getAttribute('href') === `#${activeId}`);
    });
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ------------------------------------------------------------------------
     Scroll Reveal Animations
     ------------------------------------------------------------------------ */
  const reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -30px 0px' }
    );
    reveals.forEach((el) => observer.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add('is-visible'));
  }

  /* ------------------------------------------------------------------------
     Live Nagpur, India (IST) Clock
     ------------------------------------------------------------------------ */
  const clockEl = document.getElementById('nagpur-clock');

  function updateClock() {
    if (!clockEl) return;
    try {
      const formatted = new Intl.DateTimeFormat('en-IN', {
        timeZone: 'Asia/Kolkata',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: true,
      }).format(new Date());
      clockEl.textContent = `${formatted.toUpperCase()} IST`;
    } catch (e) {
      clockEl.textContent = 'UTC +05:30 IST';
    }
  }

  updateClock();
  setInterval(updateClock, 1000);

  /* ------------------------------------------------------------------------
     Project Category Filter
     ------------------------------------------------------------------------ */
  const filterPills = document.querySelectorAll('.filter-pill');
  const projectCards = document.querySelectorAll('.project-card');

  filterPills.forEach((pill) => {
    pill.addEventListener('click', () => {
      const filter = pill.dataset.filter;
      filterPills.forEach((p) => p.classList.toggle('is-active', p === pill));
      projectCards.forEach((card) => {
        const show = filter === 'all' || card.dataset.category === filter;
        card.hidden = !show;
      });
    });
  });

  /* ------------------------------------------------------------------------
     Live Technical Skill Search / Highlight
     ------------------------------------------------------------------------ */
  const skillInput = document.getElementById('skill-search');
  const skillGroups = document.querySelectorAll('[data-skill-group]');
  const skillsEmpty = document.getElementById('skills-empty');

  if (skillInput) {
    skillInput.addEventListener('input', () => {
      const q = skillInput.value.trim().toLowerCase();
      let visibleGroups = 0;

      skillGroups.forEach((group) => {
        const chips = Array.from(group.querySelectorAll('[data-skill]'));
        if (!q) {
          group.hidden = false;
          chips.forEach((c) => c.classList.remove('is-match', 'is-dim'));
          visibleGroups++;
          return;
        }
        let groupHasMatch = false;
        chips.forEach((chip) => {
          const hay = (chip.dataset.skill + ' ' + chip.textContent).toLowerCase();
          const matched = hay.includes(q);
          chip.classList.toggle('is-match', matched);
          chip.classList.toggle('is-dim', !matched);
          if (matched) groupHasMatch = true;
        });
        group.hidden = !groupHasMatch;
        if (groupHasMatch) visibleGroups++;
      });

      if (skillsEmpty) {
        skillsEmpty.hidden = visibleGroups > 0;
      }
    });
  }

  /* ------------------------------------------------------------------------
     Case Study Data & Interactive Technical Labs
     ------------------------------------------------------------------------ */
  const SQL_SNIPPETS = {
    ddl: `-- Normalized Hotel Management Schema (Sample DDL)
CREATE TABLE room_types (
  type_id       INT PRIMARY KEY,
  type_name     VARCHAR(50) NOT NULL UNIQUE,
  nightly_rate  DECIMAL(10, 2) NOT NULL CHECK (nightly_rate > 0)
);

CREATE TABLE rooms (
  room_id       INT PRIMARY KEY,
  room_number   VARCHAR(10) NOT NULL UNIQUE,
  type_id       INT NOT NULL,
  status        VARCHAR(20) NOT NULL DEFAULT 'AVAILABLE',
  FOREIGN KEY (type_id) REFERENCES room_types(type_id)
    ON UPDATE CASCADE ON DELETE RESTRICT
);

CREATE TABLE bookings (
  booking_id    INT PRIMARY KEY,
  guest_id      INT NOT NULL,
  room_id       INT NOT NULL,
  check_in      DATE NOT NULL,
  check_out     DATE NOT NULL,
  FOREIGN KEY (guest_id) REFERENCES guests(guest_id) ON DELETE CASCADE,
  FOREIGN KEY (room_id)  REFERENCES rooms(room_id)   ON DELETE RESTRICT
);`,
    join: `-- Multi-table JOIN: Active guest itinerary & billing view
SELECT
  b.booking_id,
  g.full_name,
  r.room_number,
  rt.type_name,
  b.check_in,
  b.check_out,
  COALESCE(p.amount_paid, 0) AS amount_paid
FROM bookings b
INNER JOIN guests g      ON b.guest_id = g.guest_id
INNER JOIN rooms r       ON b.room_id  = r.room_id
INNER JOIN room_types rt ON r.type_id  = rt.type_id
LEFT  JOIN payments p    ON b.booking_id = p.booking_id
ORDER BY b.check_in DESC;`,
    agg: `-- Aggregation: Occupancy & revenue breakdown by room type
SELECT
  rt.type_name,
  COUNT(DISTINCT b.booking_id) AS total_bookings,
  SUM(p.amount_paid)           AS total_revenue,
  AVG(p.amount_paid)           AS avg_bill_value
FROM room_types rt
LEFT JOIN rooms r     ON r.type_id = rt.type_id
LEFT JOIN bookings b  ON b.room_id = r.room_id
LEFT JOIN payments p  ON p.booking_id = b.booking_id
GROUP BY rt.type_name
ORDER BY total_revenue DESC;`,
    idx: `-- Custom Indexes to accelerate high-frequency lookups
CREATE INDEX idx_bookings_dates
  ON bookings (check_in, check_out);

CREATE INDEX idx_bookings_guest
  ON bookings (guest_id);

CREATE INDEX idx_payments_booking
  ON payments (booking_id);`,
  };

  const ER_TABLE_INFO = {
    guests: {
      title: 'guests',
      keys: 'PK: guest_id',
      desc: 'Stores unique guest contact details and identification records referenced by bookings.',
    },
    bookings: {
      title: 'bookings',
      keys: 'PK: booking_id · FK: guest_id, room_id',
      desc: 'Central transaction table linking guests to room allocations, check-in/out dates, and status.',
    },
    rooms: {
      title: 'rooms',
      keys: 'PK: room_id · FK: type_id',
      desc: 'Tracks physical rooms, room numbers, floor assignment, and live availability state.',
    },
    room_types: {
      title: 'room_types',
      keys: 'PK: type_id',
      desc: 'Separates tier descriptions and nightly rates to prevent update anomalies and redundancy.',
    },
    payments: {
      title: 'payments',
      keys: 'PK: payment_id · FK: booking_id',
      desc: 'Captures billing transactions, payment method, timestamps, and settled amounts.',
    },
    staff_schedules: {
      title: 'staff_schedules',
      keys: 'PK: schedule_id · FK: room_id',
      desc: 'Coordinates shift timings, housekeeping, and front-desk responsibilities per room zone.',
    },
  };

  const PROJECTS = {
    'crop-harvest': {
      eyebrow: 'Final Year Project · ML & Explainable AI (Group CSE_B_03)',
      title: 'Crop Harvest Estimation using Hybrid Ensemble',
      image: 'assets/crop-harvest.jpg',
      alt: 'Minimalist contour illustration for Crop Harvest Estimation using Hybrid Ensemble',
      repoUrl: 'https://github.com/pranavdeore-15/Final-Year-Project',
      repoLabel: 'pranavdeore-15/Final-Year-Project',
      overview:
        'An end-to-end Lightweight Explainable AI (XAI) framework developed at G.H. Raisoni College of Engineering (Session 2026–2027, guided by Prof. Imran Ahmad). It fuses Linear Regression, Random Forest, and XGBoost via an Adaptive Weighted Ensemble — reaching R² = 0.9751 and MAE = 0.1547 t/ha on the test set while staying fully interpretable via SHAP, LIME, and an agronomical advisory engine.',
      highlights: [
        'Achieved <strong>R² = 0.9751</strong>, <strong>MAE = 0.1547 t/ha</strong>, <strong>RMSE = 0.1988 t/ha</strong>, and <strong>MAPE = 2.57%</strong> (97.43% accuracy) using learned adaptive weights.',
        'Engineered <strong>4 domain features</strong>: Heat Stress Index (HSI), NPK Balance Index, Crop Health Index (CHI), and Soil Fertility Score (SFS).',
        'Integrated <strong>SHAP</strong> (global beeswarm &amp; local waterfall) and <strong>LIME</strong> explanations translated into actionable irrigation, fertilizer, and soil advice.',
        'Delivered interactive web interfaces with <strong>Streamlit</strong> (<code>app.py</code>) and a <strong>Flask crisis-simulator predictor</strong>.',
      ],
      facts: [
        ['Academic Term', 'Final Year Project · 2026–2027 (GHRCE)'],
        ['Team / Guide', 'Group CSE_B_03 · Prof. Imran Ahmad'],
        ['Test Set Score', 'R² 0.9751 · MAE 0.1547 · RMSE 0.1988'],
        ['Stack', 'Python · XGBoost · SHAP · LIME · Streamlit · Flask'],
      ],
      labHtml: `
        <div class="lab-box">
          <div class="lab-head">
            <h4>Test-Set Results &amp; Ensemble Explorer</h4>
            <button type="button" class="copy-btn" id="reset-weights-btn">Reset to Learned Weights</button>
          </div>
          <div class="results-table-wrap">
            <table class="results-table">
              <thead>
                <tr>
                  <th>Model</th>
                  <th>MAE (t/ha)</th>
                  <th>RMSE (t/ha)</th>
                  <th>R² Score</th>
                  <th>MAPE</th>
                </tr>
              </thead>
              <tbody>
                <tr><td>Linear Regression</td><td class="mono">0.4187</td><td class="mono">0.4896</td><td class="mono">0.8487</td><td class="mono">6.79%</td></tr>
                <tr><td>Random Forest</td><td class="mono">0.3260</td><td class="mono">0.4151</td><td class="mono">0.8912</td><td class="mono">5.42%</td></tr>
                <tr><td>XGBoost</td><td class="mono">0.1554</td><td class="mono">0.1994</td><td class="mono">0.9749</td><td class="mono">2.57%</td></tr>
                <tr class="is-best"><td>Hybrid Ensemble ★</td><td class="mono">0.1547</td><td class="mono">0.1988</td><td class="mono">0.9751</td><td class="mono">2.57%</td></tr>
              </tbody>
            </table>
          </div>
          <div class="domain-chips">
            <div class="domain-chip"><strong>Heat Stress Index (HSI)</strong><span>Bioclimatic temperature-humidity index</span></div>
            <div class="domain-chip"><strong>NPK Balance Index</strong><span>Deviation from optimal 4:2:1 nutrient ratio</span></div>
            <div class="domain-chip"><strong>Crop Health Index (CHI)</strong><span>Composite of NDVI, EVI, LAI &amp; chlorophyll</span></div>
            <div class="domain-chip"><strong>Soil Fertility Score (SFS)</strong><span>Organic carbon, pH suitability, CEC &amp; WHC</span></div>
          </div>
          <div class="ensemble-sliders">
            <div class="slider-card">
              <label for="w-lr"><span>Linear Regression</span><span class="mono" id="w-lr-val">4%</span></label>
              <input type="range" id="w-lr" min="0" max="100" step="0.1" value="3.9" />
            </div>
            <div class="slider-card">
              <label for="w-rf"><span>Random Forest</span><span class="mono" id="w-rf-val">0%</span></label>
              <input type="range" id="w-rf" min="0" max="100" step="0.1" value="0" />
            </div>
            <div class="slider-card">
              <label for="w-xgb"><span>XGBoost</span><span class="mono" id="w-xgb-val">96%</span></label>
              <input type="range" id="w-xgb" min="0" max="100" step="0.1" value="96.1" />
            </div>
          </div>
          <div class="weight-bar" aria-label="Normalized model weight allocation">
            <div class="wb-seg lr" id="seg-lr" style="width:3.9%"></div>
            <div class="wb-seg rf" id="seg-rf" style="width:0%"></div>
            <div class="wb-seg xgb" id="seg-xgb" style="width:96.1%"></div>
          </div>
          <div class="xai-tabs" role="tablist" aria-label="Explainability method">
            <button type="button" class="xai-tab is-active" data-xai="shap">SHAP View</button>
            <button type="button" class="xai-tab" data-xai="lime">LIME View</button>
          </div>
          <div class="xai-panel" id="xai-panel">
            <strong>SHAP (Global &amp; Local Feature Attribution):</strong> Quantifies each engineered agricultural feature’s contribution across all farms (beeswarm &amp; importance bar plots) and for individual forecasts (waterfall plot).
          </div>
          <p class="lab-disclaimer">
            Metrics &amp; learned adaptive weights (LR 3.9%, RF 0.0%, XGB 96.1%) come directly from the Final-Year-Project GitHub repository test-set report.
          </p>
        </div>
      `,
      initLab: initCropLab,
    },

    'hotel-dbms': {
      eyebrow: 'Case Study 02 · Relational Database & SQL Design',
      title: 'Hotel Management System',
      image: 'assets/hotel-dbms.jpg',
      alt: 'Isometric architectural grid representing the Hotel Management System relational database',
      overview:
        'A hotel’s operations break down quickly without reliable relational integrity. This database architecture cleanly models room allocations, guest bookings, billing transactions, and staff scheduling across 6+ intersecting normalized tables with strict constraints and indexed retrieval workflows.',
      highlights: [
        'Designed a robust normalized schema spanning <strong>room allocations</strong>, <strong>guest bookings</strong>, <strong>billing transactions</strong>, and <strong>staff scheduling</strong>.',
        'Enforced strict data integrity using <strong>Primary Keys</strong>, <strong>Foreign Keys</strong>, and <strong>cascading operations</strong> across 6+ intersecting tables.',
        'Optimized complex retrieval paths with multi-table <strong>JOIN queries</strong>, <strong>aggregation functions</strong>, and <strong>custom indexes</strong>.',
      ],
      facts: [
        ['Category', 'Relational Database & SQL Design'],
        ['Schema Scope', '6+ Intersecting Normalized Tables'],
        ['Integrity', 'PK · FK · Cascading Operations'],
        ['Performance', 'Multi-table JOINs · Custom Indexes'],
      ],
      labHtml: `
        <div class="lab-box">
          <div class="lab-head">
            <h4>Interactive ER Schema &amp; SQL Explorer</h4>
            <span class="mono-badge accent">Click any table</span>
          </div>
          <div class="er-wrap">
            <svg class="er-svg" viewBox="0 0 680 245" role="img" aria-label="Normalized 6-table ER schema diagram">
              <defs>
                <marker id="arrow" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto">
                  <path d="M0,0 L7,3.5 L0,7 z" fill="#6f6d65"></path>
                </marker>
              </defs>
              <!-- Relationship connectors -->
              <line x1="150" y1="60" x2="252" y2="60" stroke="#6f6d65" stroke-width="1.5" marker-end="url(#arrow)"/>
              <line x1="330" y1="98" x2="330" y2="146" stroke="#6f6d65" stroke-width="1.5" marker-end="url(#arrow)"/>
              <line x1="408" y1="60" x2="508" y2="60" stroke="#6f6d65" stroke-width="1.5" marker-end="url(#arrow)"/>
              <line x1="585" y1="98" x2="585" y2="146" stroke="#6f6d65" stroke-width="1.5" marker-end="url(#arrow)"/>
              <line x1="408" y1="184" x2="508" y2="184" stroke="#6f6d65" stroke-width="1.5" marker-end="url(#arrow)"/>

              <!-- Guests -->
              <g class="er-node is-active" data-table="guests" transform="translate(16,24)">
                <rect class="node-box" width="134" height="72" rx="8"/>
                <rect class="node-head" width="134" height="24" rx="8"/>
                <text x="12" y="16" font-size="11" font-weight="700" fill="#fff" font-family="JetBrains Mono, monospace">guests</text>
                <text x="12" y="44" font-size="10" fill="currentColor" font-family="JetBrains Mono, monospace">PK guest_id</text>
                <text x="12" y="60" font-size="10" class="er-sub" font-family="JetBrains Mono, monospace">full_name, phone</text>
              </g>

              <!-- Bookings -->
              <g class="er-node" data-table="bookings" transform="translate(254,24)">
                <rect class="node-box" width="154" height="74" rx="8"/>
                <rect class="node-head" width="154" height="24" rx="8"/>
                <text x="12" y="16" font-size="11" font-weight="700" fill="#fff" font-family="JetBrains Mono, monospace">bookings</text>
                <text x="12" y="44" font-size="10" fill="currentColor" font-family="JetBrains Mono, monospace">PK booking_id</text>
                <text x="12" y="60" font-size="10" class="er-sub" font-family="JetBrains Mono, monospace">FK guest_id, room_id</text>
              </g>

              <!-- Rooms -->
              <g class="er-node" data-table="rooms" transform="translate(510,24)">
                <rect class="node-box" width="150" height="74" rx="8"/>
                <rect class="node-head" width="150" height="24" rx="8"/>
                <text x="12" y="16" font-size="11" font-weight="700" fill="#fff" font-family="JetBrains Mono, monospace">rooms</text>
                <text x="12" y="44" font-size="10" fill="currentColor" font-family="JetBrains Mono, monospace">PK room_id</text>
                <text x="12" y="60" font-size="10" class="er-sub" font-family="JetBrains Mono, monospace">FK type_id, status</text>
              </g>

              <!-- Payments -->
              <g class="er-node" data-table="payments" transform="translate(254,148)">
                <rect class="node-box" width="154" height="72" rx="8"/>
                <rect class="node-head" width="154" height="24" rx="8"/>
                <text x="12" y="16" font-size="11" font-weight="700" fill="#fff" font-family="JetBrains Mono, monospace">payments</text>
                <text x="12" y="44" font-size="10" fill="currentColor" font-family="JetBrains Mono, monospace">PK payment_id</text>
                <text x="12" y="60" font-size="10" class="er-sub" font-family="JetBrains Mono, monospace">FK booking_id, amount</text>
              </g>

              <!-- Room Types -->
              <g class="er-node" data-table="room_types" transform="translate(510,148)">
                <rect class="node-box" width="150" height="72" rx="8"/>
                <rect class="node-head" width="150" height="24" rx="8"/>
                <text x="12" y="16" font-size="11" font-weight="700" fill="#fff" font-family="JetBrains Mono, monospace">room_types</text>
                <text x="12" y="44" font-size="10" fill="currentColor" font-family="JetBrains Mono, monospace">PK type_id</text>
                <text x="12" y="60" font-size="10" class="er-sub" font-family="JetBrains Mono, monospace">type_name, rate</text>
              </g>

              <!-- Staff Schedules -->
              <g class="er-node" data-table="staff_schedules" transform="translate(16,148)">
                <rect class="node-box" width="154" height="72" rx="8"/>
                <rect class="node-head" width="154" height="24" rx="8"/>
                <text x="12" y="16" font-size="11" font-weight="700" fill="#fff" font-family="JetBrains Mono, monospace">staff_schedules</text>
                <text x="12" y="44" font-size="10" fill="currentColor" font-family="JetBrains Mono, monospace">PK schedule_id</text>
                <text x="12" y="60" font-size="10" class="er-sub" font-family="JetBrains Mono, monospace">FK room_id, shift</text>
              </g>
            </svg>
          </div>

          <div class="er-detail" id="er-detail">
            <strong>guests</strong> · <span class="mono-muted">PK: guest_id</span> — Stores unique guest contact details and identification records referenced by bookings.
          </div>

          <div class="sql-toolbar">
            <div class="sql-tabs">
              <button type="button" class="xai-tab is-active" data-sql="ddl">Schema DDL</button>
              <button type="button" class="xai-tab" data-sql="join">Multi-Table JOIN</button>
              <button type="button" class="xai-tab" data-sql="agg">Aggregation</button>
              <button type="button" class="xai-tab" data-sql="idx">Custom Indexes</button>
            </div>
            <button type="button" class="copy-btn" id="copy-sql-btn">Copy SQL</button>
          </div>
          <pre class="sql-pre"><code id="sql-code-view"></code></pre>
        </div>
      `,
      initLab: initHotelLab,
    },

    'portfolio-ux': {
      eyebrow: 'Case Study 03 · Responsive Frontend Development',
      title: 'Personal Portfolio Website',
      image: 'assets/portfolio-ux.jpg',
      alt: 'Minimalist UI/UX flatlay representing responsive frontend portfolio design',
      repoUrl: 'https://github.com/pranavdeore-15/CODSOFT-Task-1',
      repoLabel: 'pranavdeore-15/CODSOFT-Task-1',
      overview:
        'A personal site is both a resume and a live proof of frontend & UI/UX judgment. Designed and implemented with clean semantic HTML5 and CSS3, this project pairs typographic hierarchy, generous whitespace, and custom media queries to adapt effortlessly from phone screens to wide desktops.',
      highlights: [
        'Architected semantic <strong>HTML5</strong> and modular <strong>CSS3</strong> layout systems with zero heavy runtime overhead.',
        'Authored custom <strong>media queries</strong> to guarantee seamless mobile, tablet, and desktop viewport compatibility.',
        'Integrated user-centric <strong>UI/UX design</strong> flows, accessible contrast ratios, and clear profile discovery.',
      ],
      facts: [
        ['Category', 'Frontend & UI/UX Design'],
        ['Core Stack', 'HTML5 · CSS3 · Media Queries'],
        ['Design Process', 'Wireframing · User Flows · Prototyping'],
        ['Experience', 'Mobile · Tablet · Desktop Responsive'],
      ],
      labHtml: `
        <div class="lab-box">
          <div class="lab-head">
            <h4>Interactive Responsive Viewport Preview</h4>
            <div class="sql-tabs">
              <button type="button" class="xai-tab is-active" data-vp-btn="desktop">Desktop · 3-Col</button>
              <button type="button" class="xai-tab" data-vp-btn="tablet">Tablet · 2-Col</button>
              <button type="button" class="xai-tab" data-vp-btn="mobile">Mobile · 1-Col</button>
            </div>
          </div>
          <div class="vp-stage">
            <div class="vp-frame" id="vp-frame" data-vp="desktop">
              <div class="vp-bar">
                <span id="vp-rule">@media (min-width: 1025px)</span>
                <span id="vp-size">1440px</span>
              </div>
              <div class="vp-grid">
                <div class="vp-tile hero-tile">Hero · Editorial Intro &amp; CTA</div>
                <div class="vp-tile"><small>Card 01</small><div>ML Ensemble</div></div>
                <div class="vp-tile"><small>Card 02</small><div>SQL Schema</div></div>
                <div class="vp-tile"><small>Card 03</small><div>UI/UX System</div></div>
              </div>
            </div>
          </div>
        </div>
      `,
      initLab: initPortfolioLab,
    },
  };

  function initCropLab() {
    const lr = document.getElementById('w-lr');
    const rf = document.getElementById('w-rf');
    const xgb = document.getElementById('w-xgb');
    const lrVal = document.getElementById('w-lr-val');
    const rfVal = document.getElementById('w-rf-val');
    const xgbVal = document.getElementById('w-xgb-val');
    const segLr = document.getElementById('seg-lr');
    const segRf = document.getElementById('seg-rf');
    const segXgb = document.getElementById('seg-xgb');

    function syncWeights() {
      const a = Number(lr.value);
      const b = Number(rf.value);
      const c = Number(xgb.value);
      const sum = a + b + c || 1;
      const pa = ((a / sum) * 100).toFixed(1);
      const pb = ((b / sum) * 100).toFixed(1);
      const pc = Math.max(0, 100 - Number(pa) - Number(pb)).toFixed(1);
      lrVal.textContent = `${pa}%`;
      rfVal.textContent = `${pb}%`;
      xgbVal.textContent = `${pc}%`;
      segLr.style.width = `${pa}%`;
      segRf.style.width = `${pb}%`;
      segXgb.style.width = `${pc}%`;
    }

    const resetBtn = document.getElementById('reset-weights-btn');
    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        lr.value = '3.9';
        rf.value = '0';
        xgb.value = '96.1';
        syncWeights();
        showToast('Reset to learned weights (LR 3.9% · RF 0.0% · XGB 96.1%)');
      });
    }

    [lr, rf, xgb].forEach((input) => input.addEventListener('input', syncWeights));
    syncWeights();

    const xaiPanel = document.getElementById('xai-panel');
    document.querySelectorAll('[data-xai]').forEach((btn) => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('[data-xai]').forEach((b) => b.classList.toggle('is-active', b === btn));
        if (btn.dataset.xai === 'shap') {
          xaiPanel.innerHTML =
            '<strong>SHAP (Global &amp; Local Feature Attribution):</strong> Assigns each engineered agricultural feature a Shapley value quantifying how much it pushes a yield forecast above or below the baseline average.';
        } else {
          xaiPanel.innerHTML =
            '<strong>LIME (Local Surrogate Explanation):</strong> Fits a simple interpretable model around a single prediction instance so stakeholders can verify which local input factors drove that forecast.';
        }
      });
    });
  }

  function initHotelLab() {
    const erDetail = document.getElementById('er-detail');
    const nodes = document.querySelectorAll('.er-node');
    nodes.forEach((node) => {
      node.addEventListener('click', () => {
        const key = node.dataset.table;
        const info = ER_TABLE_INFO[key];
        if (!info) return;
        nodes.forEach((n) => n.classList.toggle('is-active', n === node));
        erDetail.innerHTML = `<strong>${info.title}</strong> · <span class="mono-muted">${info.keys}</span> — ${info.desc}`;
      });
    });

    const sqlView = document.getElementById('sql-code-view');
    const copySqlBtn = document.getElementById('copy-sql-btn');
    let currentSql = 'ddl';
    sqlView.textContent = SQL_SNIPPETS[currentSql];

    document.querySelectorAll('[data-sql]').forEach((btn) => {
      btn.addEventListener('click', () => {
        currentSql = btn.dataset.sql;
        document.querySelectorAll('[data-sql]').forEach((b) => b.classList.toggle('is-active', b === btn));
        sqlView.textContent = SQL_SNIPPETS[currentSql];
      });
    });

    copySqlBtn.addEventListener('click', () => {
      copyText(SQL_SNIPPETS[currentSql], 'SQL query copied to clipboard');
    });
  }

  function initPortfolioLab() {
    const frame = document.getElementById('vp-frame');
    const rule = document.getElementById('vp-rule');
    const size = document.getElementById('vp-size');
    const meta = {
      desktop: ['@media (min-width: 1025px)', '1440px'],
      tablet: ['@media (max-width: 1024px)', '768px'],
      mobile: ['@media (max-width: 820px)', '390px'],
    };
    document.querySelectorAll('[data-vp-btn]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const vp = btn.dataset.vpBtn;
        document.querySelectorAll('[data-vp-btn]').forEach((b) => b.classList.toggle('is-active', b === btn));
        frame.setAttribute('data-vp', vp);
        rule.textContent = meta[vp][0];
        size.textContent = meta[vp][1];
      });
    });
  }

  /* ------------------------------------------------------------------------
     Modal Management (Case Studies & Printable Resume)
     ------------------------------------------------------------------------ */
  const projectModal = document.getElementById('project-modal');
  const projectModalEyebrow = document.getElementById('project-modal-eyebrow');
  const projectModalTitle = document.getElementById('project-modal-title');
  const projectModalBody = document.getElementById('project-modal-body');
  const resumeModal = document.getElementById('resume-modal');

  function openModal(modal) {
    lastFocused = document.activeElement;
    modal.hidden = false;
    document.body.classList.add('modal-open');
    const closeBtn = modal.querySelector('.modal-close');
    if (closeBtn) closeBtn.focus();
  }

  function closeAllModals() {
    [projectModal, resumeModal].forEach((m) => {
      if (m) m.hidden = true;
    });
    document.body.classList.remove('modal-open');
    if (lastFocused && typeof lastFocused.focus === 'function') {
      lastFocused.focus();
    }
  }

  function openProject(id) {
    const data = PROJECTS[id];
    if (!data || !projectModal) return;
    projectModalEyebrow.textContent = data.eyebrow;
    projectModalTitle.textContent = data.title;
    projectModalBody.innerHTML = `
      <img class="cs-hero-img" src="${data.image}" alt="${data.alt}" />
      ${
        data.repoUrl
          ? `<div class="cs-repo-bar">
              <span>Source repository: <strong class="mono">${data.repoLabel}</strong></span>
              <a href="${data.repoUrl}" target="_blank" rel="noopener noreferrer" class="btn btn-primary btn-sm">View on GitHub ↗</a>
            </div>`
          : ''
      }
      <div class="cs-grid">
        <div class="cs-section">
          <h3>Overview</h3>
          <p>${data.overview}</p>
          <h3>Key Highlights</h3>
          <ul class="cs-bullets">${data.highlights.map((h) => `<li>${h}</li>`).join('')}</ul>
        </div>
        <aside class="cs-facts">
          <dl>
            ${data.facts.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}
          </dl>
        </aside>
      </div>
      ${data.labHtml}
    `;
    if (typeof data.initLab === 'function') data.initLab();
    openModal(projectModal);
  }

  document.addEventListener('click', (e) => {
    const openProj = e.target.closest('[data-open-project]');
    if (openProj) {
      openProject(openProj.dataset.openProject);
      return;
    }
    if (e.target.closest('[data-open-resume]')) {
      openModal(resumeModal);
      return;
    }
    if (e.target.closest('[data-close-modal]')) {
      closeAllModals();
      return;
    }
    if (e.target === projectModal || e.target === resumeModal) {
      closeAllModals();
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeAllModals();
      closeMobileNav();
    }
  });

  const printResumeBtn = document.getElementById('print-resume-btn');
  if (printResumeBtn) {
    printResumeBtn.addEventListener('click', () => {
      window.print();
    });
  }

  /* ------------------------------------------------------------------------
     Contact Form (Validates + Opens Pre-filled Mailto or Copies Draft)
     ------------------------------------------------------------------------ */
  const contactForm = document.getElementById('contact-form');
  const formError = document.getElementById('form-error');
  const copyDraftBtn = document.getElementById('copy-draft-btn');

  function getFormData() {
    const name = document.getElementById('cf-name').value.trim();
    const email = document.getElementById('cf-email').value.trim();
    const subject = document.getElementById('cf-subject').value.trim();
    const message = document.getElementById('cf-message').value.trim();
    return { name, email, subject, message };
  }

  function validateForm(d) {
    if (!d.name || !d.email || !d.subject || !d.message) {
      return 'Please fill in all fields before sending.';
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.email)) {
      return 'Please enter a valid email address.';
    }
    return '';
  }

  if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const d = getFormData();
      const err = validateForm(d);
      if (err) {
        formError.textContent = err;
        formError.hidden = false;
        return;
      }
      formError.hidden = true;
      const body = `Hi Pranav,\n\n${d.message}\n\nBest regards,\n${d.name}\n${d.email}`;
      const mailto = `mailto:${EMAIL}?subject=${encodeURIComponent(d.subject)}&body=${encodeURIComponent(body)}`;
      window.location.href = mailto;
      showToast('Opening your email app with draft ready');
    });
  }

  if (copyDraftBtn) {
    copyDraftBtn.addEventListener('click', () => {
      const d = getFormData();
      if (!d.message) {
        formError.textContent = 'Write a short message first, then click Copy Message.';
        formError.hidden = false;
        return;
      }
      formError.hidden = true;
      const draft = `To: ${EMAIL}\nSubject: ${d.subject || 'Portfolio Inquiry'}\n\nHi Pranav,\n\n${d.message}\n\nBest regards,\n${d.name || ''}${d.email ? `\n${d.email}` : ''}`;
      copyText(draft, 'Message draft copied to clipboard');
    });
  }
})();
