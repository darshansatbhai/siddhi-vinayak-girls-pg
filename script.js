// ============================================================================
// SiddhiVinayak Girls PG Alwar — Interactive UI & Animation Controller
// ============================================================================

const PG_PHONE = "919530245604";

// Helper: Animate newly filtered cards with subtle stagger
const triggerFilterReveal = (items) => {
  let visibleIndex = 0;
  items.forEach((item) => {
    item.classList.remove("is-filtered-in");
    if (!item.classList.contains("is-hidden")) {
      item.classList.add("is-visible");
      item.style.animationDelay = `${Math.min(visibleIndex * 45, 320)}ms`;
      void item.offsetWidth;
      item.classList.add("is-filtered-in");
      visibleIndex += 1;
    } else {
      item.style.animationDelay = "";
    }
  });
};

// 1. Stagger Delay Assignment & Scroll Reveal System
document.querySelectorAll("[data-stagger]").forEach((group) => {
  const children = group.querySelectorAll(":scope > [data-reveal]");
  children.forEach((child, idx) => {
    if (!child.style.getPropertyValue("--delay")) {
      child.style.setProperty("--delay", `${Math.min(idx * 75, 520)}ms`);
    }
  });
});

const heroSection = document.getElementById("home");
const heroRevealNodes = heroSection ? [...heroSection.querySelectorAll("[data-reveal]")] : [];
const otherRevealNodes = [...document.querySelectorAll("[data-reveal]")].filter(
  (node) => !heroSection || !heroSection.contains(node)
);

const revealHero = () => {
  heroRevealNodes.forEach((node) => node.classList.add("is-visible"));
};

if ("IntersectionObserver" in window) {
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.06, rootMargin: "0px 0px -4% 0px" }
  );
  otherRevealNodes.forEach((node) => revealObserver.observe(node));
} else {
  otherRevealNodes.forEach((node) => node.classList.add("is-visible"));
}

// 0. Brand Logo Loading Screen (visible on initial load + replayable)
const pgLoader = document.getElementById("pgLoader");
const replayLoaderBtn = document.getElementById("replayLoaderBtn");

if (pgLoader) {
  const MIN_SHOW_MS = 1400;
  const MAX_WAIT_MS = 2200;
  let loaderTimer = null;
  let maxTimer = null;
  let hideTimer = null;

  const dismissLoader = () => {
    window.clearTimeout(loaderTimer);
    window.clearTimeout(maxTimer);
    pgLoader.classList.add("is-done");
    revealHero();
    hideTimer = window.setTimeout(() => {
      pgLoader.hidden = true;
    }, 640);
  };

  const runLoader = (fromStartTime = performance.now()) => {
    window.clearTimeout(loaderTimer);
    window.clearTimeout(maxTimer);
    window.clearTimeout(hideTimer);

    pgLoader.hidden = false;
    pgLoader.classList.remove("is-done");

    const inner = pgLoader.querySelector(".pg-loader-inner");
    if (inner) {
      inner.style.display = "none";
      void inner.offsetHeight;
      inner.style.display = "";
    }

    const scheduleDismiss = () => {
      const elapsed = performance.now() - fromStartTime;
      const remaining = Math.max(0, MIN_SHOW_MS - elapsed);
      loaderTimer = window.setTimeout(dismissLoader, remaining);
    };

    if (document.readyState === "complete") {
      scheduleDismiss();
    } else {
      window.addEventListener("load", scheduleDismiss, { once: true });
      maxTimer = window.setTimeout(dismissLoader, MAX_WAIT_MS);
    }
  };

  pgLoader.addEventListener("click", dismissLoader);
  if (replayLoaderBtn) {
    replayLoaderBtn.addEventListener("click", () => runLoader(performance.now()));
  }

  runLoader(performance.now());
} else {
  revealHero();
}

// 2. Mobile Navigation
const navToggle = document.getElementById("navToggle");
const nav = document.getElementById("nav");

const closeNav = () => {
  nav.classList.remove("open");
  navToggle.setAttribute("aria-expanded", "false");
  navToggle.setAttribute("aria-label", "Open menu");
};

navToggle.addEventListener("click", () => {
  const isOpen = nav.classList.toggle("open");
  navToggle.setAttribute("aria-expanded", String(isOpen));
  navToggle.setAttribute("aria-label", isOpen ? "Close menu" : "Open menu");
});

nav.querySelectorAll("a").forEach((link) => link.addEventListener("click", closeNav));
document.addEventListener("click", (e) => {
  if (nav.classList.contains("open") && !nav.contains(e.target) && !navToggle.contains(e.target)) {
    closeNav();
  }
});

// 3. Scroll Progress Rail, Sticky Header, Active Nav & Reveal Safety Sweep
const header = document.getElementById("siteHeader");
const readingRail = document.getElementById("readingRail");
const waDock = document.querySelector(".wa-dock");
const siteFooter = document.querySelector(".site-footer");
const sections = [...document.querySelectorAll("main section[id]")];
const navLinks = [...nav.querySelectorAll("a")];
let scrollTicking = false;

const updateScrollState = () => {
  const scrollTop = window.scrollY;
  header.classList.toggle("scrolled", scrollTop > 12);

  const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
  const progress = maxScroll > 0 ? Math.min(scrollTop / maxScroll, 1) : 0;
  readingRail.style.transform = `scaleX(${progress})`;

  const pos = scrollTop + 150;
  let current = sections[0]?.id;
  sections.forEach((sec) => {
    if (sec.offsetTop <= pos) current = sec.id;
  });

  navLinks.forEach((link) => {
    const href = link.getAttribute("href");
    const matches = href === `#${current}` || (current === "about" && href === "#stay-guide");
    link.classList.toggle("active", matches);
  });

  // Safety sweep so fast jumps never leave elements unrevealed
  const triggerBottom = window.innerHeight * 0.96;
  otherRevealNodes.forEach((node) => {
    if (!node.classList.contains("is-visible")) {
      const rect = node.getBoundingClientRect();
      if (rect.top <= triggerBottom) {
        node.classList.add("is-visible");
      }
    }
  });

  if (waDock && siteFooter) {
    const footerTop = siteFooter.getBoundingClientRect().top;
    waDock.classList.toggle("is-hidden", footerTop < window.innerHeight - 40);
  }

  scrollTicking = false;
};

window.addEventListener(
  "scroll",
  () => {
    if (!scrollTicking) {
      scrollTicking = true;
      window.requestAnimationFrame(updateScrollState);
    }
  },
  { passive: true }
);
updateScrollState();

// 4. Interactive Room & Rent Studio with Smooth Stage Crossfade
const ROOM_CATALOG = {
  double: {
    tag: "OPTION 01 · DOUBLE SHARING",
    title: "Double Sharing Room",
    price: "₹4,500",
    badge: "Most Requested · 2 Residents",
    image: "assets/double-sharing-room-girls-pg-alwar.jpeg",
    alt: "Double sharing room with two beds at SiddhiVinayak Girls PG, Moti Doongri, Alwar",
    desc: "A quiet, comfortable two-bed room designed for friends, sisters, or working women seeking extra breathing room and uninterrupted study hours.",
    cta: "WhatsApp · Double Sharing",
    waText: "Hello, I want to know about Double Sharing room (₹4,500/month) at SiddhiVinayak Girls PG Alwar.",
  },
  triple: {
    tag: "OPTION 02 · TRIPLE SHARING",
    title: "Triple Sharing Room",
    price: "₹4,200",
    badge: "Balanced Comfort · 3 Residents",
    image: "assets/cozy-room-girls-pg-alwar.jpeg",
    alt: "Cozy triple sharing room with fan and cooler at SiddhiVinayak Girls PG Alwar",
    desc: "A friendly, well-ventilated room ideal for students preparing together — balancing personal study comfort and value.",
    cta: "WhatsApp · Triple Sharing",
    waText: "Hello, I want to know about Triple Sharing room (₹4,200/month) at SiddhiVinayak Girls PG Alwar.",
  },
  four: {
    tag: "OPTION 03 · FOUR SHARING",
    title: "Four Sharing Room",
    price: "₹4,000",
    badge: "Student Budget · 4 Residents",
    image: "assets/study-room-girls-pg-alwar.jpeg",
    alt: "Study-ready four sharing room with bed and books at SiddhiVinayak Girls PG Alwar",
    desc: "Our most affordable monthly option for coaching and college students — with full access to cooler, study table, almirah, WiFi, and RO water.",
    cta: "WhatsApp · Four Sharing",
    waText: "Hello, I want to know about Four Sharing room (₹4,000/month) at SiddhiVinayak Girls PG Alwar.",
  },
};

const roomStage = document.getElementById("roomStage");
const studioTabs = document.querySelectorAll(".studio-tab");
const stageImage = document.getElementById("stageImage");
const stageBadge = document.getElementById("stageBadge");
const stageTag = document.getElementById("stageTag");
const stageTitle = document.getElementById("stageTitle");
const stagePrice = document.getElementById("stagePrice");
const stageDesc = document.getElementById("stageDesc");
const stageWaBtn = document.getElementById("stageWaBtn");
let stageSwitchTimer = null;

studioTabs.forEach((tab) => {
  tab.addEventListener("click", () => {
    const key = tab.dataset.room;
    const room = ROOM_CATALOG[key];
    if (!room || tab.classList.contains("is-active")) return;

    studioTabs.forEach((btn) => {
      const active = btn === tab;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-selected", String(active));
    });

    window.clearTimeout(stageSwitchTimer);
    if (roomStage) roomStage.classList.add("is-switching");

    stageSwitchTimer = window.setTimeout(() => {
      stageImage.src = room.image;
      stageImage.alt = room.alt;
      stageBadge.textContent = room.badge;
      stageTag.textContent = room.tag;
      stageTitle.textContent = room.title;
      stagePrice.textContent = room.price;
      stageDesc.textContent = room.desc;
      stageWaBtn.textContent = room.cta;
      stageWaBtn.href = `https://wa.me/${PG_PHONE}?text=${encodeURIComponent(room.waText)}`;
      if (roomStage) roomStage.classList.remove("is-switching");
    }, 150);
  });
});

// 5. Facilities Audience Filter
const facilityFilters = document.querySelectorAll("[data-facility-filter]");
const ledgerItems = [...document.querySelectorAll("#facilityLedger .ledger-item")];

facilityFilters.forEach((btn) => {
  btn.addEventListener("click", () => {
    const filter = btn.dataset.facilityFilter;
    facilityFilters.forEach((b) => b.classList.toggle("is-active", b === btn));

    ledgerItems.forEach((item) => {
      const audiences = item.dataset.audience || "";
      const visible = filter === "all" || audiences.split(" ").includes(filter);
      item.classList.toggle("is-hidden", !visible);
    });
    triggerFilterReveal(ledgerItems);
  });
});

// 6. Filterable Gallery + Accessible Lightbox with Image Crossfade
const galleryFilters = document.querySelectorAll("[data-gallery-filter]");
const mosaicCards = [...document.querySelectorAll("#photoMosaic .mosaic-card")];
const lightbox = document.getElementById("lightbox");
const lightboxImg = document.getElementById("lightboxImg");
const lightboxCaption = document.getElementById("lightboxCaption");
const lightboxCounter = document.getElementById("lightboxCounter");
const lightboxClose = document.getElementById("lightboxClose");
const lightboxPrev = document.getElementById("lightboxPrev");
const lightboxNext = document.getElementById("lightboxNext");

let visibleCards = [...mosaicCards];
let activeLightboxIdx = 0;
let lightboxSwapTimer = null;

galleryFilters.forEach((btn) => {
  btn.addEventListener("click", () => {
    const cat = btn.dataset.galleryFilter;
    galleryFilters.forEach((b) => b.classList.toggle("is-active", b === btn));

    mosaicCards.forEach((card) => {
      const show = cat === "all" || card.dataset.cat === cat;
      card.classList.toggle("is-hidden", !show);
    });

    visibleCards = mosaicCards.filter((c) => !c.classList.contains("is-hidden"));
    triggerFilterReveal(mosaicCards);
  });
});

const renderLightbox = (index, animateSwap = false) => {
  if (!visibleCards.length) return;
  activeLightboxIdx = (index + visibleCards.length) % visibleCards.length;
  const card = visibleCards[activeLightboxIdx];
  const img = card.querySelector("img");
  const title = card.querySelector("figcaption strong")?.textContent || "";

  const applySwap = () => {
    lightboxImg.src = img.src;
    lightboxImg.alt = img.alt;
    lightboxCaption.textContent = title;
    lightboxCounter.textContent = `${activeLightboxIdx + 1} / ${visibleCards.length}`;
    lightboxImg.classList.remove("is-swapping");
  };

  window.clearTimeout(lightboxSwapTimer);
  if (animateSwap) {
    lightboxImg.classList.add("is-swapping");
    lightboxSwapTimer = window.setTimeout(applySwap, 130);
  } else {
    applySwap();
  }
};

const openLightbox = (card) => {
  visibleCards = mosaicCards.filter((c) => !c.classList.contains("is-hidden"));
  const idx = visibleCards.indexOf(card);
  renderLightbox(idx >= 0 ? idx : 0, false);
  lightbox.hidden = false;
  document.body.style.overflow = "hidden";
  lightboxClose.focus();
};

const closeLightbox = () => {
  lightbox.hidden = true;
  document.body.style.overflow = "";
};

mosaicCards.forEach((card) => {
  card.addEventListener("click", () => openLightbox(card));
  card.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      openLightbox(card);
    }
  });
});

lightboxClose.addEventListener("click", closeLightbox);
lightboxPrev.addEventListener("click", () => renderLightbox(activeLightboxIdx - 1, true));
lightboxNext.addEventListener("click", () => renderLightbox(activeLightboxIdx + 1, true));

lightbox.addEventListener("click", (e) => {
  if (e.target === lightbox) closeLightbox();
});

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    closeNav();
    if (!lightbox.hidden) closeLightbox();
  }
  if (!lightbox.hidden) {
    if (e.key === "ArrowLeft") renderLightbox(activeLightboxIdx - 1, true);
    if (e.key === "ArrowRight") renderLightbox(activeLightboxIdx + 1, true);
  }
});

// 7. Filterable FAQ & Single-Open Accordion
const faqFilters = document.querySelectorAll("[data-faq-filter]");
const faqRows = [...document.querySelectorAll("#faqStack .faq-row")];

faqRows.forEach((item) => {
  item.addEventListener("toggle", () => {
    if (item.open) {
      faqRows.forEach((other) => {
        if (other !== item) other.open = false;
      });
    }
  });
});

faqFilters.forEach((btn) => {
  btn.addEventListener("click", () => {
    const topic = btn.dataset.faqFilter;
    faqFilters.forEach((b) => b.classList.toggle("is-active", b === btn));

    let firstVisible = null;
    let hasOpenVisible = false;

    faqRows.forEach((row) => {
      const show = topic === "all" || row.dataset.topic === topic;
      row.classList.toggle("is-hidden", !show);
      if (show) {
        if (!firstVisible) firstVisible = row;
        if (row.open) hasOpenVisible = true;
      } else {
        row.open = false;
      }
    });

    if (firstVisible && !hasOpenVisible) {
      firstVisible.open = true;
    }
    triggerFilterReveal(faqRows);
  });
});

// 8. Copy Address Button
const copyAddressBtn = document.getElementById("copyAddressBtn");
if (copyAddressBtn) {
  copyAddressBtn.addEventListener("click", async () => {
    const text = copyAddressBtn.dataset.address || "";
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const helper = document.createElement("textarea");
      helper.value = text;
      helper.setAttribute("readonly", "");
      helper.style.position = "absolute";
      helper.style.left = "-9999px";
      document.body.appendChild(helper);
      helper.select();
      document.execCommand("copy");
      document.body.removeChild(helper);
    }
    copyAddressBtn.textContent = "Address Copied ✓";
    copyAddressBtn.classList.add("copied");
    window.setTimeout(() => {
      copyAddressBtn.textContent = "Copy Address";
      copyAddressBtn.classList.remove("copied");
    }, 2200);
  });
}

// 9. Interactive WhatsApp Quick Composer with Live Pulse Feedback
const waComposer = document.getElementById("waComposer");
const waPreviewText = document.getElementById("waPreviewText");
const waPreviewBox = waPreviewText?.closest(".message-preview");
const visitorName = document.getElementById("visitorName");
const visitorCity = document.getElementById("visitorCity");
let previewFlashTimer = null;

const buildWaMessage = () => {
  const room = waComposer?.querySelector('input[name="roomChoice"]:checked')?.value || "Double Sharing (₹4,500/month)";
  const role = waComposer?.querySelector('input[name="roleChoice"]:checked')?.value || "Girl Student";
  const nameVal = visitorName?.value.trim();
  const cityVal = visitorCity?.value.trim();

  let intro = "Hello Vikas ji";
  if (nameVal) intro += `, I am ${nameVal}`;
  if (cityVal) intro += ` from ${cityVal}`;

  return `${intro}. I am enquiring for a ${role} regarding ${room} at SiddhiVinayak Girls PG, Moti Doongri, Alwar. Please share availability.`;
};

const syncWaPreview = (pulse = false) => {
  if (!waPreviewText) return;
  waPreviewText.textContent = buildWaMessage();
  if (pulse && waPreviewBox) {
    waPreviewBox.classList.add("is-updated");
    window.clearTimeout(previewFlashTimer);
    previewFlashTimer = window.setTimeout(() => {
      waPreviewBox.classList.remove("is-updated");
    }, 360);
  }
};

if (waComposer) {
  waComposer.addEventListener("input", () => syncWaPreview(true));
  waComposer.addEventListener("change", () => syncWaPreview(true));
  waComposer.addEventListener("submit", (e) => {
    e.preventDefault();
    const message = buildWaMessage();
    const url = `https://wa.me/${PG_PHONE}?text=${encodeURIComponent(message)}`;
    window.open(url, "_blank", "noopener,noreferrer");
  });
  syncWaPreview(false);
}

// 10. Footer Year
const yearEl = document.getElementById("year");
if (yearEl) yearEl.textContent = new Date().getFullYear();
