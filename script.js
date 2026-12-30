const header = document.querySelector(".topbar");
const menuToggle = document.querySelector(".menu-toggle");
const navigation = document.querySelector(".nav");

function updateHeader() {
  header.classList.toggle("solid", window.scrollY > 20);
}

const liveIntro = document.querySelector(".live-intro");
const liveScrollMark = document.querySelector(".live-scroll-mark");
const liveBottomBar = document.querySelector(".live-bottom-bar");
const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function updateLiveExperience() {
  if (!liveIntro || !liveScrollMark || !liveBottomBar) return;

  const progress = Math.min(1, Math.max(0, -liveIntro.getBoundingClientRect().top / liveIntro.offsetHeight));
  const scale = prefersReducedMotion ? 1 : 1 + progress * 1.45;
  const opacity = prefersReducedMotion
    ? (progress < 1 ? 1 : 0)
    : (progress < 0.74 ? 1 : Math.max(0, 1 - (progress - 0.74) / 0.26));

  liveScrollMark.style.setProperty("--intro-scale", scale.toFixed(3));
  liveScrollMark.style.opacity = opacity.toFixed(3);
  liveBottomBar.classList.toggle("is-hidden", window.scrollY > 36);
}

function setMenuOpen(isOpen) {
  menuToggle.setAttribute("aria-expanded", String(isOpen));
  menuToggle.setAttribute("aria-label", isOpen ? "Close navigation" : "Open navigation");
  navigation.classList.toggle("is-open", isOpen);
  document.body.classList.toggle("menu-open", isOpen);
}

menuToggle.addEventListener("click", () => {
  setMenuOpen(menuToggle.getAttribute("aria-expanded") !== "true");
});

navigation.addEventListener("click", (event) => {
  if (event.target.closest("a")) setMenuOpen(false);
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") setMenuOpen(false);
});

let scrollFrame = 0;
function updateOnScroll() {
  if (scrollFrame) return;
  scrollFrame = window.requestAnimationFrame(() => {
    updateHeader();
    updateLiveExperience();
    scrollFrame = 0;
  });
}

window.addEventListener("scroll", updateOnScroll, { passive: true });
window.addEventListener("resize", updateLiveExperience);
updateHeader();
updateLiveExperience();

if ("IntersectionObserver" in window) {
  document.documentElement.classList.add("js-motion");
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.14 });

  document.querySelectorAll(".reveal").forEach((element) => revealObserver.observe(element));
}
