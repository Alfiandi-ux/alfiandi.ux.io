/* =========================================================
   Raka Pratama — interactions
   ========================================================= */
(function () {
  "use strict";

  const body = document.body;
  const header = document.getElementById("siteHeader");
  const scrollBar = document.getElementById("scrollBar");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = window.matchMedia("(pointer: fine)").matches;

  /* ---------- Utilities ---------- */
  const pad = (value) => String(value).padStart(2, "0");

  function showToast(message) {
    const toast = document.getElementById("toast");
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add("is-visible");
    window.clearTimeout(showToast.timer);
    showToast.timer = window.setTimeout(() => {
      toast.classList.remove("is-visible");
    }, 2600);
  }

  /* ---------- Year ---------- */
  const year = document.getElementById("year");
  if (year) year.textContent = String(new Date().getFullYear());

  /* ---------- Local time (Asia/Jakarta) ---------- */
  const timeTargets = [
    { el: document.getElementById("localTime"), prefix: "Bandung · ", suffix: " WIB" },
    { el: document.getElementById("localTimeCard"), prefix: "", suffix: " WIB" },
    { el: document.getElementById("localTimeFooter"), prefix: "", suffix: " WIB" }
  ].filter((item) => item.el);

  function updateClock() {
    if (!timeTargets.length) return;
    let time = "00.00";
    try {
      time = new Intl.DateTimeFormat("id-ID", {
        timeZone: "Asia/Jakarta",
        hour: "2-digit",
        minute: "2-digit",
        hour12: false
      }).format(new Date()).replace(":", ".");
    } catch (error) {
      const now = new Date();
      time = `${pad(now.getHours())}.${pad(now.getMinutes())}`;
    }
    timeTargets.forEach(({ el, prefix, suffix }) => {
      el.textContent = `${prefix}${time}${suffix}`;
    });
  }

  updateClock();
  window.setInterval(updateClock, 30000);

  /* ---------- Scroll header + progress ---------- */
  let scrollTicking = false;

  function onScroll() {
    if (scrollTicking) return;
    scrollTicking = true;
    window.requestAnimationFrame(() => {
      const y = window.scrollY;
      if (header) header.classList.toggle("is-scrolled", y > 24);
      if (scrollBar) {
        const max = document.documentElement.scrollHeight - window.innerHeight;
        const progress = max > 0 ? Math.min(y / max, 1) : 0;
        scrollBar.style.transform = `scaleX(${progress})`;
      }
      scrollTicking = false;
    });
  }

  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------- Mobile navigation ---------- */
  const menuToggle = document.getElementById("menuToggle");
  const navLinks = document.getElementById("navLinks");

  function closeMenu() {
    if (!menuToggle || !navLinks) return;
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "Buka menu navigasi");
    navLinks.classList.remove("is-open");
  }

  if (menuToggle && navLinks) {
    menuToggle.addEventListener("click", () => {
      const isOpen = menuToggle.getAttribute("aria-expanded") === "true";
      menuToggle.setAttribute("aria-expanded", String(!isOpen));
      menuToggle.setAttribute("aria-label", isOpen ? "Buka menu navigasi" : "Tutup menu navigasi");
      navLinks.classList.toggle("is-open", !isOpen);
    });

    navLinks.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", closeMenu);
    });

    document.addEventListener("click", (event) => {
      if (!navLinks.classList.contains("is-open")) return;
      if (navLinks.contains(event.target) || menuToggle.contains(event.target)) return;
      closeMenu();
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") closeMenu();
    });

    window.addEventListener("resize", () => {
      if (window.innerWidth > 980) closeMenu();
    });
  }

  /* ---------- Active section / scroll spy ---------- */
  const sectionLinks = Array.from(document.querySelectorAll("[data-nav]"));
  const sections = sectionLinks
    .map((link) => document.getElementById(link.dataset.nav))
    .filter(Boolean);

  function setActiveSection(id) {
    sectionLinks.forEach((link) => {
      link.classList.toggle("is-active", link.dataset.nav === id);
    });
  }

  if ("IntersectionObserver" in window && sections.length) {
    const spy = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]) setActiveSection(visible[0].target.id);
      },
      { rootMargin: "-32% 0px -52% 0px", threshold: [0, 0.15, 0.35, 0.6] }
    );
    sections.forEach((section) => spy.observe(section));
  }

  /* ---------- Reveal on scroll ---------- */
  const revealItems = Array.from(document.querySelectorAll(".reveal"));

  if (reduceMotion || !("IntersectionObserver" in window)) {
    revealItems.forEach((item) => item.classList.add("is-visible"));
  } else {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        });
      },
      { rootMargin: "0px 0px -7% 0px", threshold: 0.08 }
    );
    revealItems.forEach((item) => revealObserver.observe(item));
  }

  /* ---------- Cursor glow ---------- */
  const cursorGlow = document.getElementById("cursorGlow");
  if (finePointer && cursorGlow) {
    body.classList.add("has-pointer");
    let pointerX = window.innerWidth / 2;
    let pointerY = window.innerHeight / 2;
    let glowFrame = null;

    document.addEventListener(
      "pointermove",
      (event) => {
        pointerX = event.clientX;
        pointerY = event.clientY;
        if (glowFrame) return;
        glowFrame = window.requestAnimationFrame(() => {
          cursorGlow.style.transform = `translate3d(${pointerX}px, ${pointerY}px, 0)`;
          glowFrame = null;
        });
      },
      { passive: true }
    );
  }

  /* ---------- Card spotlight ---------- */
  const spotlightCards = Array.from(document.querySelectorAll(".spotlight"));
  spotlightCards.forEach((card) => {
    card.addEventListener(
      "pointermove",
      (event) => {
        const rect = card.getBoundingClientRect();
        card.style.setProperty("--mx", `${event.clientX - rect.left}px`);
        card.style.setProperty("--my", `${event.clientY - rect.top}px`);
      },
      { passive: true }
    );
  });

  /* ---------- Portrait tilt (subtle) ---------- */
  const portrait = document.querySelector(".portrait-card");
  if (portrait && finePointer && !reduceMotion) {
    const stage = portrait.closest(".portrait-stage") || portrait;

    stage.addEventListener(
      "pointermove",
      (event) => {
        const rect = portrait.getBoundingClientRect();
        const px = (event.clientX - rect.left) / rect.width - 0.5;
        const py = (event.clientY - rect.top) / rect.height - 0.5;
        portrait.style.transform = `perspective(1000px) rotateY(${px * 7 - 3}deg) rotateX(${py * -5 + 1}deg) translateY(-3px)`;
      },
      { passive: true }
    );

    stage.addEventListener("pointerleave", () => {
      portrait.style.transform = "";
    });
  }

  /* ---------- Gallery filter ---------- */
  const gallery = document.getElementById("gallery");
  const filterButtons = Array.from(document.querySelectorAll(".filter__btn"));
  const workCards = gallery ? Array.from(gallery.querySelectorAll(".work-card")) : [];
  const visibleCount = document.getElementById("visibleCount");
  let activeFilter = "all";
  let filterTimer = null;

  function applyFilter(filter) {
    if (!gallery || filter === activeFilter) return;
    activeFilter = filter;
    window.clearTimeout(filterTimer);

    filterButtons.forEach((button) => {
      const active = button.dataset.filter === filter;
      button.classList.toggle("is-active", active);
      button.setAttribute("aria-pressed", String(active));
    });

    workCards.forEach((card) => {
      if (!reduceMotion) card.classList.add("is-hiding");
    });

    filterTimer = window.setTimeout(
      () => {
        let shown = 0;
        workCards.forEach((card) => {
          const matches = filter === "all" || card.dataset.category === filter;
          card.hidden = !matches;
          card.classList.remove("is-hiding");
          if (matches) shown += 1;
        });
        if (visibleCount) visibleCount.textContent = String(shown);
      },
      reduceMotion ? 0 : 230
    );
  }

  filterButtons.forEach((button) => {
    button.addEventListener("click", () => applyFilter(button.dataset.filter));
  });

  /* ---------- Lightbox ---------- */
  const lightbox = document.getElementById("lightbox");
  const lightboxImage = document.getElementById("lightboxImage");
  const lightboxTitle = document.getElementById("lightboxTitle");
  const lightboxCaption = document.getElementById("lightboxCaption");
  const lightboxCounter = document.getElementById("lightboxCounter");
  const lightboxPrev = document.getElementById("lightboxPrev");
  const lightboxNext = document.getElementById("lightboxNext");

  let lightboxItems = [];
  let lightboxIndex = 0;
  let lastFocused = null;
  let closeTimer = null;

  function getVisibleCards() {
    return workCards.filter((card) => !card.hidden);
  }

  function renderLightbox() {
    const card = lightboxItems[lightboxIndex];
    if (!card) return;
    const image = card.querySelector("img");
    lightboxImage.src = card.dataset.image;
    lightboxImage.alt = image ? image.alt : card.dataset.title;
    lightboxTitle.textContent = card.dataset.title;
    lightboxCaption.textContent = `${card.dataset.caption} ${card.dataset.date}`;
    lightboxCounter.textContent = `${pad(lightboxIndex + 1)} / ${pad(lightboxItems.length)}`;
  }

  function openLightbox(card) {
    if (!lightbox) return;
    window.clearTimeout(closeTimer);
    lightboxItems = getVisibleCards();
    lightboxIndex = Math.max(0, lightboxItems.indexOf(card));
    lastFocused = document.activeElement;
    renderLightbox();
    lightbox.hidden = false;
    body.classList.add("no-scroll");
    window.requestAnimationFrame(() => {
      lightbox.classList.add("is-open");
      const closeButton = lightbox.querySelector(".lightbox__close");
      if (closeButton) closeButton.focus({ preventScroll: true });
    });
  }

  function closeLightbox() {
    if (!lightbox || lightbox.hidden) return;
    lightbox.classList.remove("is-open");
    body.classList.remove("no-scroll");
    closeTimer = window.setTimeout(() => {
      lightbox.hidden = true;
      lightboxImage.src = "";
      if (lastFocused && typeof lastFocused.focus === "function") {
        lastFocused.focus({ preventScroll: true });
      }
    }, reduceMotion ? 0 : 320);
  }

  function stepLightbox(direction) {
    if (!lightboxItems.length) return;
    lightboxIndex = (lightboxIndex + direction + lightboxItems.length) % lightboxItems.length;
    renderLightbox();
  }

  workCards.forEach((card) => {
    card.addEventListener("click", () => openLightbox(card));
  });

  if (lightbox) {
    lightbox.querySelectorAll("[data-lightbox-close]").forEach((el) => {
      el.addEventListener("click", closeLightbox);
    });

    if (lightboxPrev) lightboxPrev.addEventListener("click", () => stepLightbox(-1));
    if (lightboxNext) lightboxNext.addEventListener("click", () => stepLightbox(1));

    document.addEventListener("keydown", (event) => {
      if (lightbox.hidden) return;

      if (event.key === "Escape") {
        event.preventDefault();
        closeLightbox();
      }

      if (event.key === "ArrowLeft") {
        event.preventDefault();
        stepLightbox(-1);
      }

      if (event.key === "ArrowRight") {
        event.preventDefault();
        stepLightbox(1);
      }

      if (event.key === "Tab") {
        const focusables = Array.from(
          lightbox.querySelectorAll("button, [href], input, select, textarea, [tabindex]:not([tabindex='-1'])")
        ).filter((el) => !el.disabled && el.offsetParent !== null);
        if (!focusables.length) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    });
  }

  /* ---------- Copy email ---------- */
  const copyButton = document.getElementById("copyEmail");

  async function copyText(text) {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
        return true;
      }
    } catch (error) {
      /* fall through */
    }

    const helper = document.createElement("textarea");
    helper.value = text;
    helper.setAttribute("readonly", "");
    helper.style.position = "fixed";
    helper.style.top = "-1000px";
    helper.style.opacity = "0";
    document.body.appendChild(helper);
    helper.select();
    let copied = false;
    try {
      copied = document.execCommand("copy");
    } catch (error) {
      copied = false;
    }
    helper.remove();
    return copied;
  }

  if (copyButton) {
    copyButton.addEventListener("click", async () => {
      const email = copyButton.dataset.email;
      const copied = await copyText(email);
      showToast(copied ? "Email berhasil disalin." : "Salin manual: " + email);
      if (copied) {
        const label = copyButton.querySelector("span");
        if (label) {
          const original = label.textContent;
          label.textContent = "Tersalin";
          window.setTimeout(() => {
            label.textContent = original;
          }, 1800);
        }
      }
    });
  }

  /* ---------- Contact form → mail client ---------- */
  const contactForm = document.getElementById("contactForm");

  if (contactForm) {
    contactForm.addEventListener("submit", (event) => {
      event.preventDefault();
      if (!contactForm.reportValidity()) return;

      const data = new FormData(contactForm);
      const name = String(data.get("name") || "").trim();
      const email = String(data.get("email") || "").trim();
      const subject = String(data.get("subject") || "Halo Raka");
      const message = String(data.get("message") || "").trim();

      const mailSubject = encodeURIComponent(`[Portofolio] ${subject} — ${name}`);
      const mailBody = encodeURIComponent(
        `Hai Raka,\n\n${message}\n\nSalam,\n${name}\n${email}`
      );

      showToast("Membuka aplikasi email kamu…");
      window.location.href = `mailto:hello@rakapratama.studio?subject=${mailSubject}&body=${mailBody}`;
    });
  }

  /* ---------- Lightbox image drag prevention ---------- */
  if (lightboxImage) {
    lightboxImage.addEventListener("dragstart", (event) => event.preventDefault());
  }
})();
