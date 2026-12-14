/* =========================================================
   SUMEROVE.EU – Interaktivita webu
   1. Responzivní navigace a zvýraznění aktivní sekce
   2. Vyhledávání a abecední filtr ve slovníčku pojmů
   3. Správa souhlasu s cookies (GDPR / zákon č. 127/2005 Sb.)
   ========================================================= */

document.addEventListener("DOMContentLoaded", () => {
  initCurrentYear();
  initNavigation();
  initGlossaryFilter();
  initCookieConsent();
});

/* 1. AKTUÁLNÍ ROK V PATIČCE */
function initCurrentYear() {
  const yearEl = document.getElementById("currentYear");
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }
}

/* 2. NAVIGACE (MOBILNÍ MENU + AKTIVNÍ ODKAZ PŘI SCROLLU) */
function initNavigation() {
  const navToggle = document.getElementById("navToggle");
  const mainNav = document.getElementById("mainNav");
  const navLinks = document.querySelectorAll(".nav-link");

  if (navToggle && mainNav) {
    navToggle.addEventListener("click", () => {
      const isOpen = mainNav.classList.toggle("is-open");
      navToggle.setAttribute("aria-expanded", String(isOpen));
      navToggle.setAttribute(
        "aria-label",
        isOpen ? "Zavřít hlavní menu" : "Otevřít hlavní menu"
      );
    });

    navLinks.forEach((link) => {
      link.addEventListener("click", () => {
        mainNav.classList.remove("is-open");
        navToggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  // Zvýraznění aktuálně prohlížené sekce v horním menu
  const sections = document.querySelectorAll("main section[id]");
  if ("IntersectionObserver" in window && sections.length > 0) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = entry.target.getAttribute("id");
            navLinks.forEach((link) => {
              const isMatch = link.getAttribute("href") === `#${id}`;
              link.classList.toggle("active", isMatch);
            });
          }
        });
      },
      { rootMargin: "-30% 0px -55% 0px" }
    );

    sections.forEach((section) => observer.observe(section));
  }
}

/* 3. SLOVNÍČEK POJMŮ – VYHLEDÁVÁNÍ A ABECEDNÍ FILTR */
function initGlossaryFilter() {
  const searchInput = document.getElementById("glossarySearch");
  const alphaButtons = document.querySelectorAll(".alpha-btn");
  const items = document.querySelectorAll(".glossary-item");
  const countEl = document.getElementById("glossaryCount");
  const emptyEl = document.getElementById("glossaryEmpty");

  if (!items.length) return;

  let activeLetter = "ALL";

  // Odstranění diakritiky pro pohodlné vyhledávání (např. "klinopis" najde "Klínopis")
  const normalize = (str) =>
    str
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "");

  function applyFilter() {
    const query = normalize((searchInput ? searchInput.value : "").trim());
    let visibleCount = 0;

    items.forEach((item) => {
      const itemLetter = item.getAttribute("data-letter") || "";
      const text = normalize(item.textContent || "");

      const matchesLetter = activeLetter === "ALL" || itemLetter === activeLetter;
      const matchesQuery = query === "" || text.includes(query);

      const isVisible = matchesLetter && matchesQuery;
      item.hidden = !isVisible;
      if (isVisible) visibleCount += 1;
    });

    if (countEl) {
      countEl.textContent = `Zobrazeno ${visibleCount} z ${items.length} pojmů`;
    }

    if (emptyEl) {
      emptyEl.hidden = visibleCount > 0;
    }
  }

  if (searchInput) {
    searchInput.addEventListener("input", applyFilter);
  }

  alphaButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      activeLetter = btn.getAttribute("data-letter") || "ALL";
      alphaButtons.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      applyFilter();
    });
  });

  applyFilter();
}

/* 4. SPRÁVA SOUHLASU S COOKIES (EU GDPR & ČR OPT-IN) */
function initCookieConsent() {
  const STORAGE_KEY = "sumerove_cookie_consent_v1";

  const banner = document.getElementById("cookieBanner");
  const cookieModal = document.getElementById("cookieModal");
  const policyModal = document.getElementById("policyModal");

  const btnAcceptAll = document.getElementById("cookieAcceptAll");
  const btnRejectOptional = document.getElementById("cookieRejectOptional");
  const btnOpenSettings = document.getElementById("cookieOpenSettings");

  const btnOpenSettingsFooter = document.getElementById("openCookieSettingsFooter");
  const btnOpenPolicyFooter = document.getElementById("openCookiePolicyFooter");

  const btnCloseCookieModal = document.getElementById("closeCookieModal");
  const btnModalReject = document.getElementById("modalRejectOptional");
  const btnModalSave = document.getElementById("modalSaveSelection");
  const btnModalAccept = document.getElementById("modalAcceptAll");

  const btnClosePolicyModal = document.getElementById("closePolicyModal");
  const btnClosePolicyBtn = document.getElementById("closePolicyBtn");

  const prefToggle = document.getElementById("prefCookiesToggle");
  const analyticsToggle = document.getElementById("analyticsCookiesToggle");

  function loadConsent() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }

  function saveConsent(preferences, analytics) {
    const consentData = {
      necessary: true,
      preferences: Boolean(preferences),
      analytics: Boolean(analytics),
      updatedAt: new Date().toISOString()
    };

    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(consentData));
    } catch {
      // Pokud prohlížeč blokuje localStorage, volba platí pro aktuální relaci
    }

    applyConsent(consentData);
    if (banner) banner.hidden = true;
    closeModal(cookieModal);
  }

  function applyConsent(consentData) {
    // Zde lze v budoucnu podmíněně spouštět nepovinné skripty (např. analytiku),
    // pouze pokud consentData.analytics === true.
    document.documentElement.dataset.cookiesAnalytics = consentData.analytics ? "granted" : "denied";
    document.documentElement.dataset.cookiesPreferences = consentData.preferences ? "granted" : "denied";
  }

  function openModal(modal) {
    if (!modal) return;
    modal.hidden = false;
    document.body.style.overflow = "hidden";
  }

  function closeModal(modal) {
    if (!modal) return;
    modal.hidden = true;
    document.body.style.overflow = "";
  }

  function syncModalToggles() {
    const current = loadConsent();
    // Opt-in: pokud souhlas ještě nebyl udělen, nepovinné přepínače jsou VYPNUTÉ
    if (prefToggle) {
      prefToggle.checked = current ? Boolean(current.preferences) : false;
    }
    if (analyticsToggle) {
      analyticsToggle.checked = current ? Boolean(current.analytics) : false;
    }
  }

  // Inicializace při načtení stránky
  const existingConsent = loadConsent();
  if (existingConsent) {
    applyConsent(existingConsent);
    if (banner) banner.hidden = true;
  } else {
    if (banner) banner.hidden = false;
  }

  // Ovládání lišty
  if (btnAcceptAll) {
    btnAcceptAll.addEventListener("click", () => saveConsent(true, true));
  }
  if (btnRejectOptional) {
    btnRejectOptional.addEventListener("click", () => saveConsent(false, false));
  }
  if (btnOpenSettings) {
    btnOpenSettings.addEventListener("click", () => {
      syncModalToggles();
      openModal(cookieModal);
    });
  }

  // Ovládání z patičky (možnost kdykoli odvolat či změnit souhlas)
  if (btnOpenSettingsFooter) {
    btnOpenSettingsFooter.addEventListener("click", () => {
      syncModalToggles();
      openModal(cookieModal);
    });
  }
  if (btnOpenPolicyFooter) {
    btnOpenPolicyFooter.addEventListener("click", () => openModal(policyModal));
  }

  // Ovládání modalu nastavení cookies
  if (btnCloseCookieModal) {
    btnCloseCookieModal.addEventListener("click", () => closeModal(cookieModal));
  }
  if (btnModalReject) {
    btnModalReject.addEventListener("click", () => saveConsent(false, false));
  }
  if (btnModalAccept) {
    btnModalAccept.addEventListener("click", () => saveConsent(true, true));
  }
  if (btnModalSave) {
    btnModalSave.addEventListener("click", () => {
      saveConsent(
        prefToggle ? prefToggle.checked : false,
        analyticsToggle ? analyticsToggle.checked : false
      );
    });
  }

  // Ovládání modalu zásad cookies
  if (btnClosePolicyModal) {
    btnClosePolicyModal.addEventListener("click", () => closeModal(policyModal));
  }
  if (btnClosePolicyBtn) {
    btnClosePolicyBtn.addEventListener("click", () => closeModal(policyModal));
  }

  // Zavření modalu kliknutím mimo dialog nebo klávesou Escape
  [cookieModal, policyModal].forEach((modal) => {
    if (!modal) return;
    modal.addEventListener("click", (event) => {
      if (event.target === modal) {
        closeModal(modal);
      }
    });
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      if (cookieModal && !cookieModal.hidden) closeModal(cookieModal);
      if (policyModal && !policyModal.hidden) closeModal(policyModal);
    }
  });
}
