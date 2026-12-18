// Mobile navigation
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
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") closeNav();
});

// Header shadow + scroll progress bar
const header = document.getElementById("siteHeader");
const progressBar = document.getElementById("scrollProgress");
let ticking = false;

const updateOnScroll = () => {
  const scrollTop = window.scrollY;
  header.classList.toggle("scrolled", scrollTop > 8);
  const max = document.documentElement.scrollHeight - window.innerHeight;
  const progress = max > 0 ? Math.min(scrollTop / max, 1) : 0;
  progressBar.style.transform = `scaleX(${progress})`;
  ticking = false;
};

window.addEventListener("scroll", () => {
  if (!ticking) {
    ticking = true;
    window.requestAnimationFrame(updateOnScroll);
  }
}, { passive: true });
updateOnScroll();

// Stagger delays for grouped items
document.querySelectorAll("[data-stagger]").forEach((group) => {
  const items = group.querySelectorAll(":scope > [data-reveal]");
  items.forEach((item, index) => {
    if (!item.style.getPropertyValue("--delay")) {
      item.style.setProperty("--delay", `${Math.min(index * 90, 540)}ms`);
    }
  });
});

// Reveal on scroll
const revealItems = document.querySelectorAll("[data-reveal]");
const showAll = () => revealItems.forEach((item) => item.classList.add("is-visible"));

if ("IntersectionObserver" in window) {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.08, rootMargin: "0px 0px -8% 0px" }
  );
  revealItems.forEach((item) => observer.observe(item));
} else {
  showAll();
}

// Active nav link on scroll
const sections = [...document.querySelectorAll("main section[id]")];
const navLinks = [...nav.querySelectorAll("a")];

const setActiveLink = () => {
  const pos = window.scrollY + 130;
  let current = sections[0]?.id;
  sections.forEach((section) => {
    if (section.offsetTop <= pos) current = section.id;
  });
  navLinks.forEach((link) => {
    link.classList.toggle("active", link.getAttribute("href") === `#${current}`);
  });
};
setActiveLink();
window.addEventListener("scroll", setActiveLink, { passive: true });

// FAQ: keep one item open at a time
const faqItems = document.querySelectorAll(".faq-item");
faqItems.forEach((item) => {
  item.addEventListener("toggle", () => {
    if (item.open) {
      faqItems.forEach((other) => {
        if (other !== item) other.open = false;
      });
    }
  });
});

// Contact form
const form = document.getElementById("contactForm");
const formStatus = document.getElementById("formStatus");
const submitBtn = document.getElementById("formSubmit");
const submitLabel = submitBtn.querySelector(".btn-label");

const setStatus = (type, text) => {
  formStatus.className = `form-status show ${type}`;
  formStatus.textContent = text;
};

const markInvalid = (field, invalid) => {
  field.classList.toggle("invalid", invalid);
  field.setAttribute("aria-invalid", String(invalid));
};

form.addEventListener("submit", async (event) => {
  event.preventDefault();

  const nameField = form.elements.name;
  const phoneField = form.elements.phone;
  const messageField = form.elements.message;
  const websiteField = form.elements.website;

  const name = nameField.value.trim();
  const phone = phoneField.value.trim();
  const message = messageField.value.trim();
  const digits = phone.replace(/\D/g, "");

  const nameBad = name.length < 2;
  const phoneBad = digits.length < 10 || digits.length > 13;
  const messageBad = message.length < 5;

  markInvalid(nameField, nameBad);
  markInvalid(phoneField, phoneBad);
  markInvalid(messageField, messageBad);

  if (nameBad || phoneBad || messageBad) {
    setStatus("error", "Please fill your name, a valid phone number and a short message.");
    (nameBad ? nameField : phoneBad ? phoneField : messageField).focus();
    return;
  }

  submitBtn.classList.add("loading");
  submitBtn.disabled = true;
  submitLabel.textContent = "Sending...";
  formStatus.className = "form-status";

  try {
    const response = await fetch("/api/contact", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, phone, message, website: websiteField.value }),
    });

    let data = {};
    try {
      data = await response.json();
    } catch (_) {
      data = {};
    }

    if (!response.ok || !data.ok) {
      throw new Error(data.error || "Could not send your message right now.");
    }

    form.reset();
    [nameField, phoneField, messageField].forEach((f) => markInvalid(f, false));
    setStatus("success", "Thank you! Your message has been sent. We will contact you soon.");
  } catch (error) {
    const fallback = "Could not send your message right now. Please call or WhatsApp us at 95302 45604.";
    setStatus("error", error && error.message && !/fetch|network|json/i.test(error.message) ? error.message : fallback);
  } finally {
    submitBtn.classList.remove("loading");
    submitBtn.disabled = false;
    submitLabel.textContent = "Send Message";
  }
});

// Footer year
document.getElementById("year").textContent = new Date().getFullYear();
