// Sync the sticky header height so anchor scrolling stays accurate on mobile.
const siteHeader = document.querySelector(".site-header");
const siteNav = document.querySelector(".site-nav");
const allNavLinks = Array.from(
  document.querySelectorAll(".site-nav a[href^='#']")
);
let activeNavId = "";

function getHeaderHeight() {
  return (
    parseInt(
      getComputedStyle(document.documentElement).getPropertyValue("--header-h"),
      10
    ) || 78
  );
}

function syncHeaderHeight() {
  if (!siteHeader) return;
  document.documentElement.style.setProperty(
    "--header-h",
    `${Math.ceil(siteHeader.offsetHeight)}px`
  );
}

function syncMobileNavPosition(link, behavior = "smooth") {
  if (
    !link ||
    !siteNav ||
    !window.matchMedia("(max-width: 760px)").matches ||
    siteNav.scrollWidth <= siteNav.clientWidth
  ) {
    return;
  }

  const targetLeft = Math.max(
    0,
    Math.min(
      link.offsetLeft - (siteNav.clientWidth - link.offsetWidth) / 2,
      siteNav.scrollWidth - siteNav.clientWidth
    )
  );

  siteNav.scrollTo({
    left: targetLeft,
    behavior,
  });
}

function setActiveNavState(id, navScrollBehavior = "smooth") {
  let activeLink = null;

  allNavLinks.forEach((link) => {
    const isActive = link.getAttribute("href") === `#${id}`;
    link.classList.toggle("nav-active", isActive);
    if (isActive) {
      activeLink = link;
      link.setAttribute("aria-current", "page");
    } else {
      link.removeAttribute("aria-current");
    }
  });

  if (id !== activeNavId) {
    syncMobileNavPosition(activeLink, navScrollBehavior);
    activeNavId = id;
  }
}

syncHeaderHeight();
window.addEventListener("load", syncHeaderHeight);
window.addEventListener("resize", syncHeaderHeight, { passive: true });

if (document.fonts?.ready) {
  document.fonts.ready.then(syncHeaderHeight);
}

// Header navigation: use explicit offset scrolling for sticky mobile header.
allNavLinks.forEach((link) => {
  link.addEventListener("click", (event) => {
    const targetId = link.getAttribute("href");
    if (!targetId) return;

    const target =
      targetId === "#top"
        ? document.documentElement
        : document.querySelector(targetId);
    if (!target) return;

    event.preventDefault();
    syncHeaderHeight();
    setActiveNavState(targetId.slice(1), "smooth");

    const top =
      targetId === "#top"
        ? 0
        : Math.max(
            0,
            target.getBoundingClientRect().top + window.scrollY - getHeaderHeight()
          );

    window.scrollTo({
      top,
      behavior: "smooth",
    });

    if (window.location.hash !== targetId) {
      history.pushState(null, "", targetId);
    }

    link.blur();
  });
});

// Benefits show-more toggle
const benefitsToggle = document.getElementById("benefits-toggle");
const benefitsTags = document.getElementById("benefits-tags");

if (benefitsToggle && benefitsTags) {
  benefitsToggle.addEventListener("click", () => {
    const isExpanded = benefitsToggle.getAttribute("aria-expanded") === "true";
    const nowExpanded = !isExpanded;

    benefitsToggle.setAttribute("aria-expanded", String(nowExpanded));
    benefitsTags.classList.toggle("is-expanded", nowExpanded);

    const label = benefitsToggle.querySelector(".toggle-label");
    if (label) {
      label.textContent = nowExpanded ? "Show less" : "Show more";
    }
  });
}

// Guidance show-more toggle
const guidanceToggle = document.getElementById("guidance-toggle");
const guidanceGrid = document.getElementById("guidance-grid");

if (guidanceToggle && guidanceGrid) {
  guidanceToggle.addEventListener("click", () => {
    const isExpanded = guidanceToggle.getAttribute("aria-expanded") === "true";
    const nowExpanded = !isExpanded;

    guidanceToggle.setAttribute("aria-expanded", String(nowExpanded));
    guidanceGrid.classList.toggle("is-expanded", nowExpanded);

    const label = guidanceToggle.querySelector(".toggle-label");
    if (label) {
      label.textContent = nowExpanded ? "Show less" : "Show more";
    }
  });
}

// Scroll-spy: active nav link follows the current section.
(function () {
  if (!allNavLinks.length) return;

  const spyTargets = [];
  const hero = document.querySelector(".hero");
  if (hero) spyTargets.push({ el: hero, id: "top" });

  ["prices", "hours", "benefits", "guidance", "contact"].forEach((id) => {
    const el = document.getElementById(id);
    if (el) spyTargets.push({ el, id });
  });

  function updateActiveNav() {
    const headerH = getHeaderHeight();
    const threshold = window.scrollY + headerH + 20;
    let activeId = spyTargets[0]?.id ?? "top";

    spyTargets.forEach(({ el, id }) => {
      if (el.offsetTop <= threshold) activeId = id;
    });

    setActiveNavState(activeId, "smooth");
  }

  window.addEventListener("scroll", updateActiveNav, { passive: true });
  window.addEventListener("resize", updateActiveNav, { passive: true });
  updateActiveNav();
})();

// Ramadan "Learn more" modal
(function () {
  const modal = document.getElementById("ramadan-modal");
  if (!modal) return;

  document.querySelectorAll(".ramadan-learn-more").forEach((btn) => {
    btn.addEventListener("click", () => modal.showModal());
  });

  const closeBtn = modal.querySelector(".ramadan-modal-close");
  if (closeBtn) closeBtn.addEventListener("click", () => modal.close());

  modal.addEventListener("click", (e) => {
    if (e.target === modal) modal.close();
  });
})();
