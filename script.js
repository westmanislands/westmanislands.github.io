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
  const blur = prefersReducedMotion || !liveIntro.classList.contains("home-intro")
    ? 0
    : 5.5 * Math.max(0, 1 - progress / 0.52);
  liveScrollMark.style.setProperty("--intro-text-blur", `${blur.toFixed(2)}px`);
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

const islandDialog = document.querySelector("#island-detail-dialog");
if (islandDialog) {
  const dialogImage = islandDialog.querySelector(".island-detail-image");
  const dialogEyebrow = islandDialog.querySelector(".island-detail-eyebrow");
  const dialogTitle = islandDialog.querySelector("#island-detail-title");
  const dialogDescription = islandDialog.querySelector("#island-detail-description");
  const details = {
    heimaey: {
      eyebrow: "01 / The inhabited island",
      title: "Heimaey",
      image: "assets/heimaey.jpg",
      alt: "Heimaey harbour beneath steep green cliffs",
      description: "Heimaey is the largest and only inhabited island in the Westman archipelago. Vestmannaeyjabær sits along its harbour, framed by volcanic hills and a rugged coastline."
    },
    eldfell: {
      eyebrow: "02 / A land still becoming",
      title: "Eldfell",
      image: "assets/eldfell.jpg",
      alt: "Eldfell rises above a dark lava field",
      description: "Eldfell formed during the 1973 eruption on Heimaey. Its lava field reshaped the island and remains a striking reminder of how the landscape is still being formed."
    },
    "open-sea": {
      eyebrow: "03 / Beyond the harbour",
      title: "The open sea",
      image: "assets/open-sea.jpg",
      alt: "The open Atlantic surrounding the Westman Islands",
      description: "The Atlantic surrounds the archipelago and connects it to the wider world. The sea shapes travel, fishing, and the rhythm of everyday life on the islands."
    }
  };

  document.querySelectorAll("[data-island-detail]").forEach((trigger) => {
    trigger.addEventListener("click", () => {
      const detail = details[trigger.dataset.islandDetail];
      if (!detail) return;

      dialogImage.src = detail.image;
      dialogImage.alt = detail.alt;
      dialogEyebrow.textContent = detail.eyebrow;
      dialogTitle.textContent = detail.title;
      dialogDescription.textContent = detail.description;
      islandDialog.showModal();
    });
  });

  islandDialog.querySelector(".island-detail-close").addEventListener("click", () => {
    islandDialog.close();
  });

  islandDialog.addEventListener("click", (event) => {
    if (event.target === islandDialog) islandDialog.close();
  });
}
