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

const governorProfileDialog = document.querySelector("#governor-profile-dialog");
if (governorProfileDialog) {
  let profileScrollPosition;
  const restoreProfileScroll = () => {
    if (!profileScrollPosition) return;

    const position = profileScrollPosition;
    window.scrollTo({ left: position.x, top: position.y, behavior: "instant" });
    window.requestAnimationFrame(() => {
      window.scrollTo({ left: position.x, top: position.y, behavior: "instant" });
    });
  };

  document.querySelector("[data-governor-profile]").addEventListener("click", () => {
    profileScrollPosition = { x: window.scrollX, y: window.scrollY };
    governorProfileDialog.showModal();
    restoreProfileScroll();
  });

  governorProfileDialog.querySelector(".governor-profile-close").addEventListener("click", () => {
    governorProfileDialog.close();
  });

  governorProfileDialog.addEventListener("close", () => {
    restoreProfileScroll();
    window.setTimeout(() => {
      profileScrollPosition = null;
    }, 50);
  });

  governorProfileDialog.addEventListener("click", (event) => {
    if (event.target === governorProfileDialog) governorProfileDialog.close();
  });
}

const mapExplorer = document.querySelector(".map-explorer");
if (mapExplorer) {
  const mapCanvas = mapExplorer.querySelector(".map-canvas");
  const mapLayer = mapExplorer.querySelector("[data-map-layer]");
  const zoomIn = mapExplorer.querySelector("[data-map-zoom-in]");
  const zoomOut = mapExplorer.querySelector("[data-map-zoom-out]");
  const zoomReset = mapExplorer.querySelector("[data-map-zoom-reset]");
  const zoomLevel = mapExplorer.querySelector("[data-map-zoom-level]");
  const mapMarkers = mapExplorer.querySelectorAll("[data-map-location]");
  const eyebrow = mapExplorer.querySelector("#map-detail-eyebrow");
  const title = mapExplorer.querySelector("#map-detail-title");
  const description = mapExplorer.querySelector("#map-detail-description");
  const link = mapExplorer.querySelector("#map-detail-link");
  const minZoom = 1;
  const maxZoom = 3;
  const zoomStep = 0.25;
  let zoom = minZoom;
  let offsetX = 0;
  let offsetY = 0;
  let dragStart = null;
  const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
  const updateZoom = () => {
    const maxOffsetX = mapCanvas.clientWidth * (zoom - minZoom) / 2;
    const maxOffsetY = mapCanvas.clientHeight * (zoom - minZoom) / 2;
    offsetX = clamp(offsetX, -maxOffsetX, maxOffsetX);
    offsetY = clamp(offsetY, -maxOffsetY, maxOffsetY);
    mapLayer.style.transform = `translate3d(${offsetX}px, ${offsetY}px, 0) scale(${zoom})`;
    mapMarkers.forEach((marker) => {
      marker.style.setProperty("--map-marker-scale", (1 / zoom).toFixed(3));
    });
    zoomLevel.value = `${Math.round(zoom * 100)}%`;
    zoomIn.disabled = zoom >= maxZoom;
    zoomOut.disabled = zoom <= minZoom;
    zoomReset.disabled = zoom === minZoom && offsetX === 0 && offsetY === 0;
    mapCanvas.classList.toggle("is-zoomed", zoom > minZoom);
  };
  const changeZoom = (amount, focalPoint) => {
    const nextZoom = clamp(Math.round((zoom + amount) * 100) / 100, minZoom, maxZoom);
    if (focalPoint) {
      offsetX += focalPoint.x * (zoom - nextZoom);
      offsetY += focalPoint.y * (zoom - nextZoom);
    }
    zoom = nextZoom;
    updateZoom();
  };

  zoomIn.addEventListener("click", () => changeZoom(zoomStep));
  zoomOut.addEventListener("click", () => changeZoom(-zoomStep));
  mapCanvas.addEventListener("wheel", (event) => {
    if (event.deltaY === 0) return;

    const direction = event.deltaY < 0 ? 1 : -1;
    if ((direction > 0 && zoom >= maxZoom) || (direction < 0 && zoom <= minZoom)) return;

    event.preventDefault();
    const bounds = mapCanvas.getBoundingClientRect();
    changeZoom(direction * zoomStep, {
      x: event.clientX - bounds.left - bounds.width / 2,
      y: event.clientY - bounds.top - bounds.height / 2
    });
  }, { passive: false });
  zoomReset.addEventListener("click", () => {
    zoom = minZoom;
    offsetX = 0;
    offsetY = 0;
    updateZoom();
  });
  mapCanvas.addEventListener("pointerdown", (event) => {
    if (zoom <= minZoom || event.button !== 0 || event.target.closest(".map-controls, .map-marker")) return;
    dragStart = { pointerId: event.pointerId, x: event.clientX, y: event.clientY, offsetX, offsetY };
    mapCanvas.setPointerCapture(event.pointerId);
    mapCanvas.classList.add("is-dragging");
  });
  mapCanvas.addEventListener("pointermove", (event) => {
    if (!dragStart || event.pointerId !== dragStart.pointerId) return;
    offsetX = dragStart.offsetX + event.clientX - dragStart.x;
    offsetY = dragStart.offsetY + event.clientY - dragStart.y;
    updateZoom();
  });
  const stopDragging = (event) => {
    if (!dragStart || event.pointerId !== dragStart.pointerId) return;
    dragStart = null;
    mapCanvas.classList.remove("is-dragging");
  };
  mapCanvas.addEventListener("pointerup", stopDragging);
  mapCanvas.addEventListener("pointercancel", stopDragging);

  updateZoom();

  const locations = {
    heimaey: {
      eyebrow: "01 / The inhabited island",
      title: "Heimaey",
      description: "Heimaey is the largest and only inhabited island in the Westman archipelago. Vestmannaeyjabær sits along its harbour, framed by volcanic hills and a rugged coastline.",
      href: "index.html#islands",
      linkText: "Explore the islands"
    },
    eldfell: {
      eyebrow: "02 / A land still becoming",
      title: "Eldfell",
      description: "Eldfell formed during the 1973 eruption on Heimaey. Its lava field reshaped the island and remains a striking reminder of how the landscape is still being formed.",
      href: "index.html#islands",
      linkText: "Explore the islands"
    },
    surtsey: {
      eyebrow: "03 / A younger island",
      title: "Surtsey",
      description: "Surtsey lies at the southern edge of the Westman Islands. Explore its real-island photograph in the community gallery.",
      href: "gallery.html#gallery",
      linkText: "View the photo gallery"
    },
    sea: {
      eyebrow: "04 / Beyond the harbour",
      title: "The open sea",
      description: "The Atlantic surrounds the archipelago and connects it to the wider world. The sea shapes travel, fishing, and the rhythm of everyday life on the islands.",
      href: "index.html#islands",
      linkText: "Explore the islands"
    }
  };

  mapMarkers.forEach((marker) => {
    marker.addEventListener("click", () => {
      const location = locations[marker.dataset.mapLocation];
      if (!location) return;

      eyebrow.textContent = location.eyebrow;
      title.textContent = location.title;
      description.textContent = location.description;
      link.href = location.href;
      link.firstChild.textContent = location.linkText;

      mapMarkers.forEach((item) => {
        const isActive = item === marker;
        item.classList.toggle("is-active", isActive);
        item.setAttribute("aria-pressed", String(isActive));
      });
    });
  });
}
