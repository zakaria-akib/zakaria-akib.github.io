/* =========================================================
   K. M. Zakaria Alam — Portfolio App Logic
   - Multi-file modular pages with Facebook-style same-tab switching
   - Clean URLs (/, /projects, /experience, /about, etc.)
   - Per-page scroll position save & restore
   - Mobile & Desktop swipe carousels + transparent < > arrows + counters
   - Modals (photo + video), clipboard copy, and mailto: Direct Message form
   ========================================================= */
(function () {
  const NAV_ITEMS = [
    { id: "home", label: "Home", file: "index.html", title: "Portfolio - K. M. Zakaria Alam" },
    { id: "projects", label: "Projects", file: "projects.html", title: "Projects - K. M. Zakaria Alam" },
    { id: "achievements", label: "Achievements", file: "achievements.html", title: "Achievements - K. M. Zakaria Alam" },
    { id: "research", label: "Research", file: "research.html", title: "Research - K. M. Zakaria Alam" },
    { id: "experience", label: "Experience", file: "experience.html", title: "Experience - K. M. Zakaria Alam" },
    { id: "gallery", label: "Gallery", file: "gallery.html", title: "Gallery - K. M. Zakaria Alam" },
    { id: "academics", label: "Academics", file: "academics.html", title: "Academics - K. M. Zakaria Alam" },
    { id: "contact", label: "Contact", file: "contact.html", title: "Contact - K. M. Zakaria Alam" },
    { id: "about", label: "About", file: "about.html", title: "About - K. M. Zakaria Alam" }
  ];

  const validRoutes = NAV_ITEMS.map((item) => item.id);
  const routeMap = Object.fromEntries(NAV_ITEMS.map((item) => [item.id, item]));
  const data = window.PORTFOLIO_DATA;
  if (!data) return;

  const isFileProtocol = window.location.protocol === "file:";
  const initialPageAttr = document.body.getAttribute("data-page") || "home";
  const isNotFoundPage = initialPageAttr === "404";
  let currentPage = isNotFoundPage
    ? "404"
    : validRoutes.includes(initialPageAttr)
      ? initialPageAttr
      : "home";
  const initializedViews = new Set();
  const scrollPositions = {};

  if ("scrollRestoration" in history) {
    try {
      history.scrollRestoration = "manual";
    } catch (_) {}
  }

  /* ---------------- Base Path & Clean URL Helpers ---------------- */
  function getBasePath() {
    if (isFileProtocol) return "";
    let p = window.location.pathname || "/";
    p = p.replace(/\/index\.html$/i, "/");
    for (const r of validRoutes) {
      if (r === "home") continue;
      const re = new RegExp(`/${r}(?:\\.html)?/?$`, "i");
      if (re.test(p)) {
        p = p.replace(re, "/");
        break;
      }
    }
    if (!p.endsWith("/")) p += "/";
    return p;
  }

  const BASE_PATH = getBasePath();

  function getRouteHref(route) {
    const target = validRoutes.includes(route) ? route : "home";
    if (isFileProtocol) {
      return routeMap[target].file;
    }
    return target === "home" ? BASE_PATH : `${BASE_PATH}${target}`;
  }

  function getFetchFileUrl(route) {
    const target = validRoutes.includes(route) ? route : "home";
    return `${BASE_PATH}${routeMap[target].file}`;
  }

  function resolveAsset(url) {
    if (!url || typeof url !== "string") return "";
    if (/^(?:https?:|data:|blob:|\/)/i.test(url)) return url;
    return isFileProtocol ? url : `${BASE_PATH}${url}`;
  }

  function routeFromPathname(pathname) {
    let clean = (pathname || "/").replace(/\/+$/, "");
    if (!clean || clean === "" || /\/index\.html$/i.test(clean)) return "home";
    const last = clean.split("/").pop().replace(/\.html$/i, "").toLowerCase();
    return validRoutes.includes(last) ? last : "home";
  }

  /* ---------------- Scroll Position Persistence ---------------- */
  function saveScrollPosition(route) {
    const y = window.scrollY || window.pageYOffset || 0;
    scrollPositions[route] = y;
    try {
      sessionStorage.setItem(`portfolio_scroll_${route}`, String(y));
    } catch (_) {}
  }

  function getSavedScrollPosition(route) {
    if (typeof scrollPositions[route] === "number") {
      return scrollPositions[route];
    }
    try {
      const val = sessionStorage.getItem(`portfolio_scroll_${route}`);
      return val !== null ? Number(val) || 0 : 0;
    } catch (_) {
      return 0;
    }
  }

  /* ---------------- Global Scroll Tracker (180ms Debounce) ---------------- */
  let isPageScrolling = false;
  let scrollStopTimer = null;
  window.addEventListener(
    "scroll",
    () => {
      isPageScrolling = true;
      clearTimeout(scrollStopTimer);
      scrollStopTimer = setTimeout(() => {
        isPageScrolling = false;
      }, 90);
    },
    { passive: true }
  );

  /* ---------------- Theme Persistence ---------------- */
  function getSavedTheme() {
    try {
      return localStorage.getItem("portfolio_theme") || "dark";
    } catch (_) {
      return "dark";
    }
  }

  function saveTheme(theme) {
    try {
      localStorage.setItem("portfolio_theme", theme);
    } catch (_) {}
  }

  function applyTheme(theme) {
    if (theme === "light") {
      document.documentElement.classList.add("light");
    } else {
      document.documentElement.classList.remove("light");
    }
    const btn = document.getElementById("theme-toggle");
    if (btn) {
      btn.innerHTML =
        theme === "light"
          ? `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>`
          : `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/></svg>`;
    }
  }

  /* ---------------- Toast ---------------- */
  let toastTimer = null;
  function showToast(msg) {
    let el = document.getElementById("toast");
    if (!el) {
      el = document.createElement("div");
      el.id = "toast";
      el.className = "toast";
      document.body.appendChild(el);
    }
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove("show"), 2400);
  }

  /* ---------------- Clipboard Copy ---------------- */
  function fallbackCopy(text) {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand("copy");
    } catch (_) {}
    document.body.removeChild(ta);
  }

  function copyText(text) {
    fallbackCopy(text);
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).catch(() => {});
    }
  }

  function bindCopyButtons(scope) {
    (scope || document).querySelectorAll("[data-copy]").forEach((btn) => {
      if (btn.dataset.copyWired) return;
      btn.dataset.copyWired = "true";
      btn.addEventListener("click", () => {
        const val = btn.getAttribute("data-copy");
        const label = btn.getAttribute("data-copy-label") || "Value";
        copyText(val);
        const orig = btn.textContent;
        btn.textContent = "Copied";
        btn.classList.add("copied");
        showToast(`${label} copied to clipboard`);
        clearTimeout(btn._resetTimer);
        btn._resetTimer = setTimeout(() => {
          btn.textContent = orig;
          btn.classList.remove("copied");
        }, 1600);
      });
    });
  }

  /* ---------------- Tag Rendering Helper ---------------- */
  function renderTagsHtml(tags) {
    if (!Array.isArray(tags) || tags.length === 0) return "";
    return `<div class="tag-row">${tags.map((t) => `<span class="tag">${t}</span>`).join("")}</div>`;
  }

  /* ---------------- Render Header ---------------- */
  function renderHeader() {
    const mount = document.getElementById("site-header");
    if (!mount) return;

    const linksHtml = NAV_ITEMS.map(
      (item) =>
        `<li><a href="${getRouteHref(item.id)}" data-route="${item.id}" data-nav-id="${item.id}" class="${
          item.id === currentPage ? "active" : ""
        }">${item.label}</a></li>`
    ).join("");

    mount.innerHTML = `
      <header class="site-header">
        <div class="container nav-inner">
          <a href="${getRouteHref("home")}" data-route="home" class="brand-link">${data.profile.name}</a>
          <ul class="nav-links">${linksHtml}</ul>
          <div class="nav-actions">
            <button id="theme-toggle" class="icon-btn" aria-label="Toggle theme" title="Toggle theme"></button>
            <button id="menu-toggle" class="icon-btn menu-toggle" aria-label="Open navigation menu" aria-expanded="false">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/></svg>
            </button>
          </div>
        </div>
        <div id="mobile-drawer" class="mobile-drawer">
          <ul class="mobile-nav-list">${linksHtml}</ul>
        </div>
      </header>
    `;

    applyTheme(getSavedTheme());

    const themeBtn = document.getElementById("theme-toggle");
    themeBtn.addEventListener("click", () => {
      const next = document.documentElement.classList.contains("light") ? "dark" : "light";
      saveTheme(next);
      applyTheme(next);
    });

    const menuBtn = document.getElementById("menu-toggle");
    const drawer = document.getElementById("mobile-drawer");
    menuBtn.addEventListener("click", () => {
      const open = drawer.classList.toggle("open");
      menuBtn.setAttribute("aria-expanded", String(open));
    });
  }

  /* ---------------- Render Footer (Copyright Icon + 3-Row Nav + 5 Icons) ---------------- */
  function renderFooter() {
    const mount = document.getElementById("site-footer");
    if (!mount) return;

    const renderRow = (items, cls) =>
      `<div class="footer-nav-row${cls ? ` ${cls}` : ""}">${items
        .map(
          (item) =>
            `<a href="${getRouteHref(item.id)}" data-route="${item.id}" data-nav-id="${item.id}" class="${
              item.id === currentPage ? "active" : ""
            }">${item.label}</a>`
        )
        .join("")}</div>`;

    const navRows =
      renderRow(NAV_ITEMS.slice(0, 3), "") +
      renderRow(NAV_ITEMS.slice(3, 6), "footer-nav-row-wide") +
      renderRow(NAV_ITEMS.slice(6, 9), "");

    const links = data.profile.links;

    mount.innerHTML = `
      <footer class="site-footer">
        <div class="container">
          <div class="footer-brand">${data.profile.name}</div>
          <nav class="footer-nav-rows" aria-label="Footer navigation">
            ${navRows}
          </nav>
          <div class="footer-icons">
            <a class="footer-icon-link" href="${links.linkedin.url}" target="_blank" rel="noopener noreferrer" aria-label="LinkedIn" title="LinkedIn">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"/><rect x="2" y="9" width="4" height="12"/><circle cx="4" cy="4" r="2"/></svg>
            </a>
            <a class="footer-icon-link" href="${links.github.url}" target="_blank" rel="noopener noreferrer" aria-label="GitHub" title="GitHub">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22"/></svg>
            </a>
            <a class="footer-icon-link" href="${links.facebook.url}" target="_blank" rel="noopener noreferrer" aria-label="Facebook" title="Facebook">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/></svg>
            </a>
            <a class="footer-icon-link" href="${links.whatsapp.url}" target="_blank" rel="noopener noreferrer" aria-label="WhatsApp" title="WhatsApp">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/></svg>
            </a>
            <a class="footer-icon-link" href="tel:${data.profile.phone || "+8801916801222"}" aria-label="Phone (${data.profile.phone || "+8801916801222"})" title="${data.profile.phone || "+8801916801222"}">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg>
            </a>
            <a class="footer-icon-link" href="mailto:${data.profile.email}" aria-label="Email" title="Email">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>
            </a>
          </div>
          <p class="footer-copy">&copy; 2026 | ${data.profile.name} | All rights reserved.</p>
        </div>
      </footer>
    `;
  }

  /* ---------------- Render Contact Block (Shared by Home & Contact Page) ---------------- */
  function renderContactBlock(mountId) {
    const mount = document.getElementById(mountId);
    if (!mount) return;

    const p = data.profile;
    mount.innerHTML = `
      <div class="contact-wrap">
        <h2 class="section-title">Get in Touch</h2>

        <div class="contact-boxes">
          <div class="contact-box">
            <div class="contact-box-info">
              <span class="contact-box-label">Email</span>
              <span class="contact-box-value">${p.email}</span>
            </div>
            <button type="button" class="copy-btn" data-copy="${p.email}" data-copy-label="Email">Copy</button>
          </div>

          <div class="contact-box">
            <div class="contact-box-info">
              <span class="contact-box-label">Phone</span>
              <span class="contact-box-value">${p.phone}</span>
            </div>
            <button type="button" class="copy-btn" data-copy="${p.phone}" data-copy-label="Phone">Copy</button>
          </div>

          <div class="contact-box contact-box-full">
            <div class="contact-box-info">
              <span class="contact-box-label">Location</span>
              <span class="contact-box-value">${p.location}</span>
            </div>
            <button type="button" class="copy-btn" data-copy="${p.location}" data-copy-label="Location">Copy</button>
          </div>

          <a class="contact-box" href="${p.links.facebook.url}" target="_blank" rel="noopener noreferrer">
            <div class="contact-box-info">
              <span class="contact-box-label">Facebook</span>
              <span class="contact-box-value">${p.links.facebook.label}</span>
            </div>
            <span class="link-arrow" aria-hidden="true">&#8599;</span>
          </a>

          <a class="contact-box" href="${p.links.whatsapp.url}" target="_blank" rel="noopener noreferrer">
            <div class="contact-box-info">
              <span class="contact-box-label">WhatsApp</span>
              <span class="contact-box-value">${p.links.whatsapp.label}</span>
            </div>
            <span class="link-arrow" aria-hidden="true">&#8599;</span>
          </a>

          <a class="contact-box" href="${p.links.linkedin.url}" target="_blank" rel="noopener noreferrer">
            <div class="contact-box-info">
              <span class="contact-box-label">LinkedIn</span>
              <span class="contact-box-value">${p.links.linkedin.label}</span>
            </div>
            <span class="link-arrow" aria-hidden="true">&#8599;</span>
          </a>

          <a class="contact-box" href="${p.links.github.url}" target="_blank" rel="noopener noreferrer">
            <div class="contact-box-info">
              <span class="contact-box-label">GitHub</span>
              <span class="contact-box-value">${p.links.github.label}</span>
            </div>
            <span class="link-arrow" aria-hidden="true">&#8599;</span>
          </a>

          <a class="contact-box" href="${p.links.codeforces.url}" target="_blank" rel="noopener noreferrer">
            <div class="contact-box-info">
              <span class="contact-box-label">Codeforces</span>
              <span class="contact-box-value">${p.links.codeforces.label}</span>
            </div>
            <span class="link-arrow" aria-hidden="true">&#8599;</span>
          </a>

          <a class="contact-box" href="${p.links.atcoder.url}" target="_blank" rel="noopener noreferrer">
            <div class="contact-box-info">
              <span class="contact-box-label">AtCoder</span>
              <span class="contact-box-value">${p.links.atcoder.label}</span>
            </div>
            <span class="link-arrow" aria-hidden="true">&#8599;</span>
          </a>
        </div>

        <div class="message-card">
          <h3>Direct Message</h3>
          <form class="direct-message-form" novalidate>
            <div class="form-grid">
              <div class="form-group">
                <label>Your Name</label>
                <input type="text" name="name" placeholder="Enter your name" required />
              </div>
              <div class="form-group">
                <label>Your Email</label>
                <input type="email" name="email" placeholder="you@example.com" required />
              </div>
              <div class="form-group form-group-subject">
                <label>Subject</label>
                <input type="text" name="subject" placeholder="What is this about?" required />
              </div>
            </div>
            <div class="form-group">
              <label>Message</label>
              <textarea name="message" placeholder="Write your message..." required></textarea>
            </div>
            <div class="form-submit-wrap">
              <button type="submit" class="btn btn-primary">Send Message</button>
            </div>
          </form>
        </div>
      </div>
    `;

    bindCopyButtons(mount);
    wireContactForms(mount);
  }

  function wireContactForms(scope) {
    (scope || document).querySelectorAll(".direct-message-form").forEach((form) => {
      if (form.dataset.wired) return;
      form.dataset.wired = "true";
      form.addEventListener("submit", (e) => {
        e.preventDefault();
        const name = form.elements.name.value.trim();
        const email = form.elements.email.value.trim();
        const subject = form.elements.subject.value.trim();
        const message = form.elements.message.value.trim();

        if (!name || !email || !subject || !message) {
          showToast("Please fill in all fields before sending.");
          return;
        }
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
          showToast("Please enter a valid email address.");
          return;
        }

        const mailSubject = encodeURIComponent(subject);
        const mailBody = encodeURIComponent(
          `Name: ${name}\nEmail: ${email}\n\nMessage:\n${message}`
        );
        const mailtoUrl = `mailto:${data.profile.email}?subject=${mailSubject}&body=${mailBody}`;

        showToast("Opening your email app...");
        window.location.href = mailtoUrl;
      });
    });
  }

  /* ---------------- Circular Browser Tab Favicon ---------------- */
  function applyCircularFavicon() {
    const existingIcon = document.querySelector('link[rel="icon"]');
    if (existingIcon && /favicon\.png(?:\?|$)/i.test(existingIcon.getAttribute("href") || "")) return;
    const src = resolveAsset(data.profile && data.profile.avatar);
    if (!src) return;
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      try {
        const size = 128;
        const canvas = document.createElement("canvas");
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext("2d");
        ctx.beginPath();
        ctx.arc(size / 2, size / 2, size / 2, 0, Math.PI * 2);
        ctx.closePath();
        ctx.clip();
        const scale = Math.max(size / img.width, size / img.height);
        const w = img.width * scale;
        const h = img.height * scale;
        ctx.drawImage(img, (size - w) / 2, (size - h) / 2, w, h);
        const dataUrl = canvas.toDataURL("image/png");
        document.querySelectorAll('link[rel="icon"], link[rel="shortcut icon"]').forEach((link) => {
          link.href = dataUrl;
        });
      } catch (_) {}
    };
    img.src = src;
  }

  /* ---------------- Clickable Pill/Dot Pagination Helpers ---------------- */
  function renderPaginationDots(container, total, activeIndex, onSelect) {
    if (!container) return;
    const count = Math.max(1, total);
    container.classList.add("carousel-dots");
    container.innerHTML = Array.from({ length: count }, (_, idx) => {
      const slideNum = idx + 1;
      const active = slideNum === activeIndex;
      return `<button type="button" class="carousel-dot${active ? " active" : ""}" data-slide-index="${slideNum}" aria-label="Go to slide ${slideNum}" aria-current="${active ? "true" : "false"}"></button>`;
    }).join("");

    container.querySelectorAll(".carousel-dot").forEach((dot) => {
      dot.addEventListener("click", (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (typeof onSelect === "function") {
          onSelect(Number(dot.dataset.slideIndex));
        }
      });
    });
  }

  function updatePaginationDots(container, activeIndex) {
    if (!container) return;
    container.querySelectorAll(".carousel-dot").forEach((dot) => {
      const active = Number(dot.dataset.slideIndex) === activeIndex;
      dot.classList.toggle("active", active);
      dot.setAttribute("aria-current", active ? "true" : "false");
    });
  }

  /* ---------------- Manual Touch/Mouse/Trackpad Swipe Carousel ---------------- */
  function initManualCarousel(viewport, options = {}) {
    const onSlideChange = typeof options.onSlideChange === "function" ? options.onSlideChange : null;
    const track = viewport.querySelector(".carousel-track");
    const slides = viewport.querySelectorAll(".carousel-slide");

    if (!track || slides.length === 0) {
      if (onSlideChange) onSlideChange(1, 1);
      return () => {};
    }

    if (slides.length === 1) {
      track.style.transition = "none";
      track.style.transform = "translateX(0%)";
      viewport._goToSlide = () => {};
      if (onSlideChange) onSlideChange(1, 1);
      return () => {};
    }

    const count = slides.length - 2;
    const requestedInitial = Number(options.initialIndex);
    let trackIndex =
      Number.isFinite(requestedInitial) && requestedInitial >= 1 && requestedInitial <= count
        ? Math.floor(requestedInitial)
        : 1;
    let startX = 0;
    let startY = 0;
    let deltaX = 0;
    let viewportWidth = 300;
    let isTouchActive = false;
    let isMouseDown = false;
    let gestureLock = null;
    viewport._wasDragged = false;

    function getRealIndex(idx) {
      if (idx <= 0) return count;
      if (idx >= count + 1) return 1;
      return idx;
    }

    function notifySlide(idx) {
      if (onSlideChange) onSlideChange(getRealIndex(idx), count);
    }

    track.style.transition = "none";
    track.style.transform = `translateX(-${trackIndex * 100}%)`;
    notifySlide(trackIndex);

    function normalizeClone() {
      if (trackIndex >= count + 1) {
        track.style.transition = "none";
        trackIndex = 1;
        track.style.transform = `translateX(-${trackIndex * 100}%)`;
        void track.offsetWidth;
      } else if (trackIndex <= 0) {
        track.style.transition = "none";
        trackIndex = count;
        track.style.transform = `translateX(-${trackIndex * 100}%)`;
        void track.offsetWidth;
      }
    }

    function goTo(nextTrackIndex) {
      trackIndex = Math.max(0, Math.min(count + 1, nextTrackIndex));
      track.style.transition = "transform 0.36s cubic-bezier(0.22, 1, 0.36, 1)";
      track.style.transform = `translateX(-${trackIndex * 100}%)`;
      notifySlide(trackIndex);
    }

    function stepSlide(dir) {
      normalizeClone();
      goTo(trackIndex + dir);
    }

    viewport._goToSlide = (targetRealIndex) => {
      const clamped = Math.max(1, Math.min(count, Number(targetRealIndex) || 1));
      normalizeClone();
      goTo(clamped);
    };



    track.addEventListener("transitionend", (e) => {
      if (e.propertyName === "transform") {
        normalizeClone();
      }
    });

    // Prevent browser native ghost-dragging of images on desktop
    viewport.addEventListener("dragstart", (e) => {
      e.preventDefault();
    });

    // Mobile Touch Swipe
    viewport.addEventListener(
      "touchstart",
      (e) => {
        viewport._wasDragged = false;
        if (isPageScrolling) return;
        if (e.target.closest("button, video")) return;
        const t = e.touches[0];
        if (!t) return;
        startX = t.clientX;
        startY = t.clientY;
        deltaX = 0;
        viewportWidth = viewport.offsetWidth || 300;
        gestureLock = null;
        isTouchActive = true;
        viewport._wasDragged = false;
      },
      { passive: true }
    );

    viewport.addEventListener(
      "touchmove",
      (e) => {
        if (!isTouchActive || isPageScrolling) return;
        const t = e.touches[0];
        if (!t) return;
        const dx = t.clientX - startX;
        const dy = t.clientY - startY;

        if (gestureLock === null) {
          if (Math.abs(dx) <= 8 && Math.abs(dy) <= 8) return;
          if (Math.abs(dy) >= Math.abs(dx)) {
            gestureLock = "y";
            isTouchActive = false;
            return;
          }
          if (Math.abs(dx) > Math.abs(dy) * 1.2) {
            gestureLock = "x";
            viewport._wasDragged = true;
            normalizeClone();
            track.style.transition = "none";
          } else {
            return;
          }
        }

        if (gestureLock === "x") {
          e.preventDefault();
          deltaX = dx;
          const pct = (deltaX / (viewportWidth || 1)) * 100;
          track.style.transform = `translateX(calc(-${trackIndex * 100}% + ${pct}%))`;
        }
      },
      { passive: false }
    );

    function onTouchEnd() {
      if (!isTouchActive) return;
      const wasHorizontal = gestureLock === "x";
      isTouchActive = false;
      gestureLock = null;

      if (wasHorizontal) {
        const threshold = (viewportWidth || 300) * 0.14;
        if (deltaX < -threshold) {
          goTo(trackIndex + 1);
        } else if (deltaX > threshold) {
          goTo(trackIndex - 1);
        } else {
          goTo(trackIndex);
        }
        setTimeout(() => {
          viewport._wasDragged = false;
        }, 0);
      }
    }

    viewport.addEventListener("touchend", onTouchEnd);
    viewport.addEventListener("touchcancel", onTouchEnd);

    // Desktop Mouse Drag Swipe (global listeners active only during drag)
    const onMouseMove = (e) => {
      if (!isMouseDown) return;
      const dx = e.clientX - startX;
      if (gestureLock === null) {
        if (Math.abs(dx) <= 6) return;
        gestureLock = "x";
        viewport._wasDragged = true;
        normalizeClone();
        track.style.transition = "none";
      }
      if (gestureLock === "x") {
        e.preventDefault();
        deltaX = dx;
        const pct = (deltaX / (viewportWidth || 1)) * 100;
        track.style.transform = `translateX(calc(-${trackIndex * 100}% + ${pct}%))`;
      }
    };

    const onMouseUp = () => {
      if (!isMouseDown) return;
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("mouseup", onMouseUp);
      const wasHorizontal = gestureLock === "x";
      isMouseDown = false;
      gestureLock = null;

      if (wasHorizontal) {
        const threshold = (viewportWidth || 300) * 0.14;
        if (deltaX < -threshold) {
          goTo(trackIndex + 1);
        } else if (deltaX > threshold) {
          goTo(trackIndex - 1);
        } else {
          goTo(trackIndex);
        }
        setTimeout(() => {
          viewport._wasDragged = false;
        }, 0);
      }
    };

    viewport.addEventListener("mousedown", (e) => {
      viewport._wasDragged = false;
      if (e.button !== 0) return;
      if (e.target.closest("button, a, video, input, textarea")) return;
      isMouseDown = true;
      startX = e.clientX;
      deltaX = 0;
      viewportWidth = viewport.offsetWidth || 300;
      gestureLock = null;
      viewport._wasDragged = false;
      window.addEventListener("mousemove", onMouseMove);
      window.addEventListener("mouseup", onMouseUp);
    });

    // Desktop Trackpad / Horizontal Wheel Swipe
    let wheelCooldown = false;
    let wheelAccumX = 0;
    let wheelResetTimer = null;

    const onWheel = (e) => {
      if (Math.abs(e.deltaX) <= Math.abs(e.deltaY) || Math.abs(e.deltaX) < 4) return;
      e.preventDefault();
      if (wheelCooldown) return;
      wheelAccumX += e.deltaX;
      clearTimeout(wheelResetTimer);
      wheelResetTimer = setTimeout(() => {
        wheelAccumX = 0;
      }, 140);
      if (Math.abs(wheelAccumX) >= 36) {
        const dir = wheelAccumX > 0 ? 1 : -1;
        wheelAccumX = 0;
        wheelCooldown = true;
        stepSlide(dir);
        setTimeout(() => {
          wheelCooldown = false;
        }, 360);
      }
    };

    viewport.addEventListener("wheel", onWheel, { passive: false });

    // Optional Keyboard Arrow Navigation (used in Showcase Modal)
    const onKeyDown = (e) => {
      if (e.key === "ArrowLeft") {
        e.preventDefault();
        stepSlide(-1);
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        stepSlide(1);
      }
    };

    if (options.enableKeyboard) {
      document.addEventListener("keydown", onKeyDown);
    }

    return function cleanup() {
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("mouseup", onMouseUp);
      viewport.removeEventListener("wheel", onWheel);
      if (options.enableKeyboard) {
        document.removeEventListener("keydown", onKeyDown);
      }
      clearTimeout(wheelResetTimer);

    };
  }

  /* ---------------- Modal Helpers & Big-Screen Showcase ---------------- */
  let cleanupModalCarousel = null;

  function destroyModalCarousel() {
    if (typeof cleanupModalCarousel === "function") {
      cleanupModalCarousel();
      cleanupModalCarousel = null;
    }
  }

  function closeModal() {
    destroyModalCarousel();
    const overlay = document.getElementById("modal-overlay");
    if (overlay) {
      overlay.querySelectorAll("video").forEach((vid) => vid.pause());
      overlay.classList.remove("open");
    }
    document.body.style.overflow = "";
  }

  function openModal(html, options = {}) {
    destroyModalCarousel();
    let overlay = document.getElementById("modal-overlay");
    if (!overlay) {
      overlay = document.createElement("div");
      overlay.id = "modal-overlay";
      overlay.className = "modal-overlay";
      overlay.innerHTML = `
        <div class="modal-box" role="dialog" aria-modal="true">
          <button class="modal-close" aria-label="Close modal">&times;</button>
          <div id="modal-content"></div>
        </div>
      `;
      document.body.appendChild(overlay);
      overlay.addEventListener("click", (e) => {
        if (e.target === overlay || e.target.closest(".modal-close")) {
          closeModal();
        }
      });
      document.addEventListener("keydown", (e) => {
        if (e.key === "Escape") closeModal();
      });
    }
    const box = overlay.querySelector(".modal-box");
    if (box) {
      box.classList.toggle("modal-showcase", Boolean(options && options.showcase));
    }
    document.getElementById("modal-content").innerHTML = html;
    overlay.classList.add("open");
    document.body.style.overflow = "hidden";
  }

  function openShowcaseModal(section, item) {
    if (section === "gallery") {
      const galleryItems = Array.isArray(data.gallery) && data.gallery.length ? data.gallery : [item];
      const totalGallery = galleryItems.length;
      const currentIdx = Math.max(1, galleryItems.findIndex((g) => g.id === item.id) + 1);
      const useGalleryCarousel = totalGallery >= 2;

      let galleryMediaHtml = "";
      if (useGalleryCarousel) {
        const renderGallerySlide = (entry, isActive) =>
          `<div class="showcase-slide-item"><img src="${resolveAsset(entry.image)}" alt="Gallery Photo" loading="${isActive ? "eager" : "lazy"}" decoding="async" draggable="false" /></div>`;

        const slidesMarkup = [
          `<div class="carousel-slide" aria-hidden="true">${renderGallerySlide(galleryItems[totalGallery - 1], false)}</div>`,
          ...galleryItems.map((entry, idx) => `<div class="carousel-slide">${renderGallerySlide(entry, idx + 1 === currentIdx)}</div>`),
          `<div class="carousel-slide" aria-hidden="true">${renderGallerySlide(galleryItems[0], false)}</div>`
        ].join("");

        galleryMediaHtml = `
          <div class="carousel-viewport showcase-carousel" id="modal-media-carousel">
            <div class="carousel-track">${slidesMarkup}</div>
          </div>
          <div class="showcase-dots" id="modal-media-dots"></div>
        `;
      } else {
        galleryMediaHtml = `
          <img src="${resolveAsset(item.image)}" alt="Gallery Photo" decoding="async" draggable="false" />
          <div class="showcase-dots" id="modal-media-dots"></div>
        `;
      }

      openModal(
        `
          <div class="showcase-media">
            ${galleryMediaHtml}
          </div>
        `,
        { showcase: true }
      );

      const modalDots = document.getElementById("modal-media-dots");
      if (useGalleryCarousel) {
        const modalViewport = document.getElementById("modal-media-carousel");
        if (modalViewport) {
          renderPaginationDots(modalDots, totalGallery, currentIdx, (slideIdx) => {
            if (modalViewport._goToSlide) modalViewport._goToSlide(slideIdx);
          });
          cleanupModalCarousel = initManualCarousel(modalViewport, {
            enableKeyboard: true,
            initialIndex: currentIdx,
            onSlideChange: (current) => {
              updatePaginationDots(modalDots, current);
            }
          });
        }
      } else {
        renderPaginationDots(modalDots, 1, 1);
      }
      return;
    }

    const photoUrls =
      Array.isArray(item.images) && item.images.length
        ? item.images.map((entry) => (typeof entry === "string" ? entry : entry.src || "")).filter(Boolean)
        : item.image
          ? [item.image]
          : [];

    const mediaEntries = photoUrls.map((src, idx) => ({
      type: "image",
      src,
      alt: `${item.title} — Photo ${idx + 1}`
    }));

    if (item.video) {
      mediaEntries.push({
        type: "video",
        src: item.video,
        alt: `${item.title} — Video`
      });
    }

    const useCarousel = mediaEntries.length >= 2;

    let mediaHtml = "";
    const posterSrc = (item.videoPoster || item.image) ? resolveAsset(item.videoPoster || item.image) : "";
    const renderVideoFacade = (entry) => `
      <div class="video-facade" data-video-src="${resolveAsset(entry.src)}" role="button" tabindex="0" aria-label="Play video">
        ${posterSrc ? `<img src="${posterSrc}" alt="${entry.alt}" decoding="async" draggable="false" />` : ""}
        <button type="button" class="video-play-btn" aria-label="Play video">
          <svg width="26" height="26" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><polygon points="6 4 20 12 6 20 6 4"/></svg>
        </button>
      </div>`;

    if (useCarousel) {
      const renderSlide = (entry, isClone, isActive) => {
        if (entry.type === "video") {
          if (isClone) {
            return `<div class="showcase-slide-item">${posterSrc ? `<img src="${posterSrc}" alt="${entry.alt}" loading="lazy" decoding="async" draggable="false" />` : ""}</div>`;
          }
          return `<div class="showcase-slide-item">${renderVideoFacade(entry)}</div>`;
        }
        return `<div class="showcase-slide-item"><img src="${resolveAsset(entry.src)}" alt="${entry.alt}" loading="${isActive ? "eager" : "lazy"}" decoding="async" draggable="false" /></div>`;
      };

      const slidesMarkup = [
        `<div class="carousel-slide" aria-hidden="true">${renderSlide(mediaEntries[mediaEntries.length - 1], true, false)}</div>`,
        ...mediaEntries.map((entry, idx) => `<div class="carousel-slide">${renderSlide(entry, false, idx === 0)}</div>`),
        `<div class="carousel-slide" aria-hidden="true">${renderSlide(mediaEntries[0], true, false)}</div>`
      ].join("");

      mediaHtml = `
        <div class="carousel-viewport showcase-carousel" id="modal-media-carousel">
          <div class="carousel-track">${slidesMarkup}</div>
        </div>
        <div class="showcase-dots" id="modal-media-dots"></div>
      `;
    } else if (mediaEntries.length === 1) {
      mediaHtml =
        mediaEntries[0].type === "video"
          ? `${renderVideoFacade(mediaEntries[0])}<div class="showcase-dots" id="modal-media-dots"></div>`
          : `<img src="${resolveAsset(mediaEntries[0].src)}" alt="${mediaEntries[0].alt}" decoding="async" draggable="false" /><div class="showcase-dots" id="modal-media-dots"></div>`;
    } else {
      mediaHtml = `<span>Preview Placeholder</span><div class="showcase-dots" id="modal-media-dots"></div>`;
    }

    const subtitle =
      item.organization || item.role || item.venue || item.issuer || item.institution || "";
    const dateHtml = item.date ? `<span class="meta-date">${item.date}</span>` : "";
    const metaHtml = dateHtml ? `<div class="card-meta">${dateHtml}</div>` : "";
    const subtitleHtml = subtitle
      ? `<p class="card-subtitle" style="margin-bottom:12px;">${subtitle}</p>`
      : "";
    const mainText = item.summary || item.description || item.caption || "";
    const detailsHtml = item.details
      ? `<p class="card-desc" style="font-size:0.96rem;margin-top:12px;">${item.details}</p>`
      : "";
    const tagsHtml = renderTagsHtml(item.tags);

    openModal(
      `
        <div class="showcase-media">${mediaHtml}</div>
        <div class="showcase-body">
          ${metaHtml}
          <h2 class="card-title" style="font-size:1.45rem;margin-bottom:6px;">${item.title}</h2>
          ${subtitleHtml}
          <p class="card-desc" style="font-size:0.98rem;">${mainText}</p>
          ${detailsHtml}
          ${tagsHtml}
        </div>
      `,
      { showcase: true }
    );

    const modalContent = document.getElementById("modal-content");
    if (modalContent) {
      modalContent.querySelectorAll(".video-facade").forEach((facade) => {
        const activateVideo = (e) => {
          const vp = facade.closest(".carousel-viewport");
          if (vp && vp._wasDragged) return;
          e.preventDefault();
          e.stopPropagation();
          const src = facade.getAttribute("data-video-src");
          if (!src) return;
          const video = document.createElement("video");
          video.src = src;
          video.controls = true;
          video.autoplay = true;
          video.playsInline = true;
          video.setAttribute("playsinline", "");
          video.setAttribute("webkit-playsinline", "");
          video.preload = "auto";
          if (posterSrc) video.poster = posterSrc;
          facade.replaceWith(video);
          video.load();
          const p = video.play();
          if (p && typeof p.catch === "function") p.catch(() => {});
        };
        facade.addEventListener("click", activateVideo);
        facade.addEventListener("keydown", (e) => {
          if (e.key === "Enter" || e.key === " ") activateVideo(e);
        });
      });
    }

    const modalDots = document.getElementById("modal-media-dots");
    if (useCarousel) {
      const modalViewport = document.getElementById("modal-media-carousel");
      if (modalViewport) {
        renderPaginationDots(modalDots, mediaEntries.length, 1, (slideIdx) => {
          if (modalViewport._goToSlide) modalViewport._goToSlide(slideIdx);
        });
        cleanupModalCarousel = initManualCarousel(modalViewport, {
          enableKeyboard: true,
          onSlideChange: (current) => {
            updatePaginationDots(modalDots, current);
            modalViewport.querySelectorAll("video").forEach((v) => v.pause());
          }
        });
      }
    } else {
      renderPaginationDots(modalDots, 1, 1);
    }
  }

  function openSectionItemModal(section, id) {
    if (section === "activities") {
      const item = (data.academicsExtra.activities || []).find((entry) => entry.id === id);
      if (item) openShowcaseModal("activities", item);
      return;
    }
    const list = data[section];
    if (!Array.isArray(list)) return;
    const item = list.find((entry) => entry.id === id);
    if (item) openShowcaseModal(section, item);
  }

  /* ---------------- Home Page Renderers ---------------- */
  function renderHomeCarousels() {
    const map = [
      {
        id: "carousel-projects",
        counterId: "counter-projects",
        section: "projects",
        items: data.projects,
        render: (item) => `
          <div class="card card-clickable" data-showcase-section="projects" data-showcase-id="${item.id}">
            <div class="card-media has-img">${item.image ? `<img src="${resolveAsset(item.image)}" alt="${item.title}" decoding="async" draggable="false" />` : "Project Preview Placeholder"}</div>
            <div class="card-meta"><span class="meta-date">${item.date}</span></div>
            <h3 class="card-title">${item.title}</h3>
            <p class="card-subtitle">${item.role || ""}</p>
            <p class="card-desc">${item.summary}</p>
            ${renderTagsHtml(item.tags)}
          </div>`
      },
      {
        id: "carousel-achievements",
        counterId: "counter-achievements",
        section: "achievements",
        items: data.achievements,
        render: (item) => `
          <div class="card card-clickable" data-showcase-section="achievements" data-showcase-id="${item.id}">
            <div class="card-media has-img"><img src="${resolveAsset(item.images[0])}" alt="${item.title}" decoding="async" draggable="false" /></div>
            <div class="card-meta"><span class="meta-date">${item.date}</span></div>
            <h3 class="card-title">${item.title}</h3>
            <p class="card-subtitle">${item.issuer}</p>
            <p class="card-desc">${item.summary}</p>
          </div>`
      },
      {
        id: "carousel-research",
        counterId: "counter-research",
        section: "research",
        items: data.research,
        render: (item) => `
          <div class="card card-clickable" data-showcase-section="research" data-showcase-id="${item.id}">
            <div class="card-meta"><span class="meta-date">${item.date}</span></div>
            <h3 class="card-title">${item.title}</h3>
            <p class="card-subtitle">${item.venue}</p>
            <p class="card-desc">${item.summary}</p>
            ${renderTagsHtml(item.tags)}
          </div>`
      },
      {
        id: "carousel-experience",
        counterId: "counter-experience",
        section: "experience",
        items: data.experience,
        render: (item) => `
          <div class="card card-clickable" data-showcase-section="experience" data-showcase-id="${item.id}">
            <div class="card-media has-img">${item.image ? `<img src="${resolveAsset(item.image)}" alt="${item.title}" decoding="async" draggable="false" />` : ""}</div>
            <div class="card-meta"><span class="meta-date">${item.date}</span></div>
            <h3 class="card-title">${item.title}</h3>
            <p class="card-subtitle">${item.organization}</p>
            <p class="card-desc">${item.summary}</p>
            ${renderTagsHtml(item.tags)}
          </div>`
      },
      {
        id: "carousel-gallery",
        counterId: "counter-gallery",
        section: "gallery",
        items: data.gallery,
        render: (item) => `
          <div class="gallery-photo-card" data-showcase-section="gallery" data-showcase-id="${item.id}">
            <img src="${resolveAsset(item.image)}" alt="Gallery Photo" decoding="async" draggable="false" />
          </div>`
      }
    ];

    map.forEach((cfg) => {
      const viewport = document.getElementById(cfg.id);
      if (!viewport || !cfg.items.length) return;

      const slidesMarkup =
        cfg.items.length > 1
          ? [
              `<div class="carousel-slide" aria-hidden="true">${cfg.render(cfg.items[cfg.items.length - 1])}</div>`,
              ...cfg.items.map((item) => `<div class="carousel-slide">${cfg.render(item)}</div>`),
              `<div class="carousel-slide" aria-hidden="true">${cfg.render(cfg.items[0])}</div>`
            ].join("")
          : `<div class="carousel-slide">${cfg.render(cfg.items[0])}</div>`;

      viewport.innerHTML = `<div class="carousel-track">${slidesMarkup}</div>`;

      const counterEl = cfg.counterId ? document.getElementById(cfg.counterId) : null;
      if (counterEl) {
        renderPaginationDots(counterEl, cfg.items.length, 1, (slideIdx) => {
          if (viewport._goToSlide) viewport._goToSlide(slideIdx);
        });
      }
      initManualCarousel(viewport, {
        onSlideChange: (current) => {
          updatePaginationDots(counterEl, current);
        }
      });

      viewport.addEventListener("click", (e) => {
        if (viewport._wasDragged) return;
        const card = e.target.closest("[data-showcase-id]");
        if (!card) return;
        openSectionItemModal(card.dataset.showcaseSection, card.dataset.showcaseId);
      });
    });
  }

  /* Home Page Academics: Up to SSC only (EEE, HSC, SSC), tap-to-open OFF */
  function renderHomeAcademics() {
    const list = document.getElementById("home-academics-list");
    if (!list) return;

    list.innerHTML = data.academics
      .slice(0, 3)
      .map(
        (item) => `
        <article class="card">
          <div class="card-meta"><span class="meta-date">${item.date}</span></div>
          <h3 class="card-title">${item.title}</h3>
          <p class="card-subtitle">${item.institution}</p>
          <p class="card-desc">${item.summary}</p>
          ${renderTagsHtml(item.tags)}
        </article>
      `
      )
      .join("");
  }

  function initHomePage() {
    renderHomeCarousels();
    renderHomeAcademics();
    renderContactBlock("home-contact-mount");

    const heroContactBtn = document.getElementById("hero-contact-btn");
    if (heroContactBtn && !heroContactBtn.dataset.wired) {
      heroContactBtn.dataset.wired = "true";
      heroContactBtn.addEventListener("click", () => {
        const target = document.getElementById("home-contact");
        if (target) target.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    }
  }

  /* ---------------- Dedicated Section Renderers ---------------- */
  function renderProjectsPage() {
    const grid = document.getElementById("projects-grid");
    if (!grid) return;

    grid.innerHTML = data.projects
      .map(
        (item) => `
        <article class="card card-clickable" data-project-id="${item.id}">
          <div class="card-media has-img">${item.image ? `<img src="${resolveAsset(item.image)}" alt="${item.title}" decoding="async" />` : "Project Preview Placeholder"}</div>
          <div class="card-meta"><span class="meta-date">${item.date}</span></div>
          <h3 class="card-title">${item.title}</h3>
          <p class="card-subtitle">${item.role || ""}</p>
          <p class="card-desc">${item.summary}</p>
          ${renderTagsHtml(item.tags)}
        </article>
      `
      )
      .join("");

    grid.querySelectorAll("[data-project-id]").forEach((card) => {
      card.addEventListener("click", () => {
        openSectionItemModal("projects", card.dataset.projectId);
      });
    });
  }

  function renderAchievementsPage() {
    const grid = document.getElementById("achievements-grid");
    if (!grid) return;

    grid.innerHTML = data.achievements
      .map(
        (item) => `
        <article class="card card-clickable" data-achievement-id="${item.id}">
          <div class="card-media has-img"><img src="${resolveAsset(item.images[0])}" alt="${item.title}" decoding="async" /></div>
          <div class="card-meta"><span class="meta-date">${item.date}</span></div>
          <h3 class="card-title">${item.title}</h3>
          <p class="card-subtitle">${item.issuer}</p>
          <p class="card-desc">${item.summary}</p>
        </article>
      `
      )
      .join("");

    grid.querySelectorAll("[data-achievement-id]").forEach((card) => {
      card.addEventListener("click", () => {
        openSectionItemModal("achievements", card.dataset.achievementId);
      });
    });
  }

  function renderResearchPage() {
    const list = document.getElementById("research-list");
    if (!list) return;

    list.innerHTML = data.research
      .map(
        (item) => `
        <article class="card card-clickable" data-research-id="${item.id}">
          <div class="card-meta"><span class="meta-date">${item.date}</span></div>
          <h3 class="card-title">${item.title}</h3>
          <p class="card-subtitle">${item.venue}</p>
          <p class="card-desc">${item.summary}</p>
          ${renderTagsHtml(item.tags)}
        </article>
      `
      )
      .join("");

    list.querySelectorAll("[data-research-id]").forEach((card) => {
      card.addEventListener("click", () => {
        openSectionItemModal("research", card.dataset.researchId);
      });
    });
  }

  function renderExperiencePage() {
    const list = document.getElementById("experience-list");
    if (!list) return;

    list.innerHTML = data.experience
      .map(
        (item) => `
        <article class="card card-clickable" data-experience-id="${item.id}">
          <div class="card-media has-img">${item.image ? `<img src="${resolveAsset(item.image)}" alt="${item.title}" decoding="async" />` : ""}</div>
          <div class="card-meta"><span class="meta-date">${item.date}</span></div>
          <h3 class="card-title">${item.title}</h3>
          <p class="card-subtitle">${item.organization}</p>
          <p class="card-desc">${item.summary}</p>
          ${renderTagsHtml(item.tags)}
        </article>
      `
      )
      .join("");

    list.querySelectorAll("[data-experience-id]").forEach((card) => {
      card.addEventListener("click", () => {
        openSectionItemModal("experience", card.dataset.experienceId);
      });
    });
  }

  function renderGalleryPage() {
    const grid = document.getElementById("gallery-grid");
    if (!grid) return;

    grid.innerHTML = data.gallery
      .map(
        (item) => `
        <div class="gallery-photo-card" data-gallery-id="${item.id}">
          <img src="${resolveAsset(item.image)}" alt="Gallery Photo" decoding="async" />
        </div>
      `
      )
      .join("");

    grid.querySelectorAll("[data-gallery-id]").forEach((card) => {
      card.addEventListener("click", () => {
        openSectionItemModal("gallery", card.dataset.galleryId);
      });
    });
  }

  /* Academics Page: Education tap-to-open OFF, Academic Activities & Honors tap-to-open ON */
  function renderAcademicsPage() {
    const eduList = document.getElementById("academics-education");
    const courseWrap = document.getElementById("academics-coursework");
    const actList = document.getElementById("academics-activities");

    if (eduList) {
      eduList.innerHTML = data.academics
        .map(
          (item) => `
          <article class="card">
            <div class="card-meta"><span class="meta-date">${item.date}</span></div>
            <h3 class="card-title">${item.title}</h3>
            <p class="card-subtitle">${item.institution}</p>
            <p class="card-desc">${item.summary}</p>
            ${renderTagsHtml(item.tags)}
          </article>
        `
        )
        .join("");
    }

    if (courseWrap && data.academicsExtra && Array.isArray(data.academicsExtra.coursework)) {
      courseWrap.innerHTML = data.academicsExtra.coursework
        .map((c) => `<span class="course-pill">${c}</span>`)
        .join("");
    }

    if (actList) {
      actList.innerHTML = data.academicsExtra.activities
        .map(
          (item) => `
          <article class="card card-clickable" data-activity-id="${item.id}">
            <div class="card-media has-img">${item.image ? `<img src="${resolveAsset(item.image)}" alt="${item.title}" decoding="async" />` : ""}</div>
            ${item.date ? `<div class="card-meta"><span class="meta-date">${item.date}</span></div>` : ""}
            <h3 class="card-title">${item.title}</h3>
            <p class="card-subtitle">${item.role || ""}</p>
            <p class="card-desc">${item.summary || item.description || ""}</p>
            ${renderTagsHtml(item.tags)}
          </article>
        `
        )
        .join("");

      actList.querySelectorAll("[data-activity-id]").forEach((card) => {
        card.addEventListener("click", () => {
          openSectionItemModal("activities", card.dataset.activityId);
        });
      });
    }
  }

  function initView(route) {
    if (initializedViews.has(route)) return;
    initializedViews.add(route);

    switch (route) {
      case "home":
        initHomePage();
        break;
      case "projects":
        renderProjectsPage();
        break;
      case "achievements":
        renderAchievementsPage();
        break;
      case "research":
        renderResearchPage();
        break;
      case "experience":
        renderExperiencePage();
        break;
      case "gallery":
        renderGalleryPage();
        break;
      case "academics":
        renderAcademicsPage();
        break;
      case "contact":
        renderContactBlock("contact-page-mount");
        break;
      case "about":
        break;
      default:
        break;
    }

    // Normalize internal link hrefs inside newly loaded view
    const viewEl = document.getElementById(`page-${route}`);
    if (viewEl) {
      viewEl.querySelectorAll("a[data-route]").forEach((a) => {
        a.setAttribute("href", getRouteHref(a.getAttribute("data-route")));
      });
    }
  }

  /* ---------------- Facebook-Style Same-Tab Page Switching ---------------- */
  async function ensureViewLoaded(route) {
    let viewEl = document.getElementById(`page-${route}`);
    if (viewEl) return viewEl;

    const mainEl = document.getElementById("spa-main");
    if (!mainEl) return null;

    const res = await fetch(getFetchFileUrl(route));
    if (!res.ok) throw new Error(`Failed to fetch ${route}`);
    const html = await res.text();
    const doc = new DOMParser().parseFromString(html, "text/html");
    const fetchedView = doc.getElementById(`page-${route}`);
    if (!fetchedView) throw new Error(`Missing #page-${route}`);

    fetchedView.classList.remove("active");
    mainEl.appendChild(fetchedView);
    return fetchedView;
  }

  function updateActiveNav(target) {
    document.querySelectorAll("[data-nav-id]").forEach((link) => {
      link.classList.toggle("active", link.getAttribute("data-nav-id") === target);
    });
    const drawer = document.getElementById("mobile-drawer");
    const menuBtn = document.getElementById("menu-toggle");
    if (drawer) drawer.classList.remove("open");
    if (menuBtn) menuBtn.setAttribute("aria-expanded", "false");
  }

  async function navigateTo(route, options = {}) {
    const target = validRoutes.includes(route) ? route : "home";
    const pushState = options.pushState !== false;

    closeModal();

    if (target === currentPage) {
      updateActiveNav(target);
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }

    saveScrollPosition(currentPage);

    if (isFileProtocol) {
      window.location.href = routeMap[target].file;
      return;
    }

    try {
      await ensureViewLoaded(target);
      initView(target);

      document.querySelectorAll(".page-view").forEach((view) => {
        view.classList.toggle("active", view.id === `page-${target}`);
      });

      currentPage = target;
      document.body.setAttribute("data-page", target);
      document.title = routeMap[target].title;
      updateActiveNav(target);

      if (pushState) {
        try {
          const targetUrl = getRouteHref(target);
          if (window.location.pathname !== targetUrl) {
            history.pushState({ route: target }, "", targetUrl);
          }
        } catch (_) {}
      }

      const savedY = getSavedScrollPosition(target);
      requestAnimationFrame(() => {
        window.scrollTo({ top: savedY, left: 0, behavior: "instant" });
      });
    } catch (_) {
      window.location.href = getRouteHref(target);
    }
  }

  document.addEventListener("click", (e) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    const routeLink = e.target.closest("[data-route]");
    if (!routeLink) return;
    e.preventDefault();
    navigateTo(routeLink.getAttribute("data-route"), { pushState: true });
  });

  window.addEventListener("popstate", (e) => {
    const stateRoute = e.state && e.state.route;
    const target = validRoutes.includes(stateRoute)
      ? stateRoute
      : routeFromPathname(window.location.pathname);
    if (target !== currentPage) {
      navigateTo(target, { pushState: false });
    }
  });

  /* ---------------- Boot ---------------- */
  document.addEventListener("DOMContentLoaded", () => {
    applyCircularFavicon();
    renderHeader();
    renderFooter();
    if (!isNotFoundPage) {
      initView(currentPage);

      try {
        if (!isFileProtocol) {
          history.replaceState({ route: currentPage }, "", getRouteHref(currentPage));
        }
      } catch (_) {}
    }

    if (isFileProtocol) {
      const savedY = getSavedScrollPosition(currentPage);
      if (savedY > 0) {
        requestAnimationFrame(() => window.scrollTo(0, savedY));
      }
    }

    const scrollTopBtn = document.getElementById("scroll-top-btn");
    if (scrollTopBtn) {
      let scrollBtnVisible = false;
      let scrollTicking = false;
      const toggleScrollTopBtn = () => {
        scrollTicking = false;
        const shouldShow = window.scrollY > 240;
        if (shouldShow !== scrollBtnVisible) {
          scrollBtnVisible = shouldShow;
          scrollTopBtn.classList.toggle("visible", shouldShow);
        }
      };
      const onScrollCheck = () => {
        if (!scrollTicking) {
          scrollTicking = true;
          requestAnimationFrame(toggleScrollTopBtn);
        }
      };
      window.addEventListener("scroll", onScrollCheck, { passive: true });
      toggleScrollTopBtn();
      scrollTopBtn.addEventListener("click", () => {
        window.scrollTo({ top: 0, behavior: "smooth" });
      });
    }
  });
})();
