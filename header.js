(() => {
  const root = document.documentElement;
  const header = document.querySelector(".campus-header");
  const themeKey = "campus-theme";
  let initialTheme = "light";
  try {
    if (localStorage.getItem(themeKey) === "dark") initialTheme = "dark";
  } catch {
    // El botón sigue funcionando cuando el navegador bloquea el almacenamiento.
  }
  root.dataset.theme = initialTheme;

  window.addEventListener("storage", event => {
    if (event.key !== themeKey && event.key !== null) return;
    const theme = event.newValue === "dark" ? "dark" : "light";
    root.dataset.theme = theme;
    header?.querySelector(".theme-toggle")?.setAttribute("aria-pressed", String(theme === "dark"));
  });
  if (!header) return;
  const navigation = header.querySelector(".campus-nav");
  const themeButton = header.querySelector(".theme-toggle");
  const menuButton = header.querySelector(".menu-toggle");
  const contact = header.querySelector(".campus-contact");
  const mobile = matchMedia("(max-width: 959px)");
  const compact = matchMedia("(max-width: 480px)");
  const motionPreference = matchMedia("(prefers-reduced-motion: no-preference)");


  const contactItem = document.createElement("li");
  const mobileContact = contact.cloneNode(true);
  mobileContact.classList.remove("campus-contact");
  mobileContact.dataset.mobileContact = "";
  contactItem.append(mobileContact);
  navigation.querySelector("ul").append(contactItem);

  const sectionLinks = [...navigation.querySelectorAll('a[href^="#"]')]
    .map(link => ({ link, section: document.getElementById(link.hash.slice(1)) }))
    .filter(({ section }) => section);
  const sections = [...new Set(sectionLinks.map(({ section }) => section))]
    .sort((first, second) => first.compareDocumentPosition(second) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1);
  let currentSection;

  function updateHeader() {
    header.classList.toggle("is-scrolled", window.scrollY > 4);

    const headerBottom = header.getBoundingClientRect().bottom;
    const visibleSection = sections.findLast(section => section.getBoundingClientRect().top <= headerBottom + 1)
      ?? sections[0];

    if (visibleSection === currentSection) return;
    currentSection = visibleSection;

    for (const { link, section } of sectionLinks) {
      if (section === currentSection) {
        link.setAttribute("aria-current", "location");
      } else {
        link.removeAttribute("aria-current");
      }
    }
  }

  function setTheme(theme) {
    root.dataset.theme = theme;
    themeButton.setAttribute("aria-pressed", String(theme === "dark"));
  }

  setTheme(initialTheme);
  themeButton.hidden = false;

  themeButton.addEventListener("click", () => {
    const theme = root.dataset.theme === "dark" ? "light" : "dark";
    setTheme(theme);
    if (motionPreference.matches) themeButton.dataset.themeEffect = theme;
    try {
      localStorage.setItem(themeKey, theme);
    } catch {
      // Se conserva el tema durante esta visita.
    }
  });

  themeButton.addEventListener("animationend", (event) => {
    if (event.pseudoElement === "::after") delete themeButton.dataset.themeEffect;
  });

  function setMenu(open) {
    menuButton.setAttribute("aria-expanded", String(open));
    navigation.hidden = mobile.matches && !open;
  }

  function syncNavigation() {
    const focused = document.activeElement;
    const focusWillMove = mobile.matches && (navigation.contains(focused) ||
      (compact.matches && focused === contact));

    menuButton.hidden = !mobile.matches;
    contactItem.hidden = !compact.matches;
    setMenu(false);

    if (focusWillMove) {
      menuButton.focus();
    } else if (!mobile.matches && focused === menuButton) {
      navigation.querySelector("a").focus();
    }
  }

  function menuIsOpen() {
    return menuButton.getAttribute("aria-expanded") === "true";
  }

  header.classList.add("campus-header--enhanced");
  syncNavigation();
  updateHeader();
  window.addEventListener("scroll", updateHeader, { passive: true });
  window.addEventListener("hashchange", updateHeader);
  window.addEventListener("resize", updateHeader);
  window.addEventListener("pageshow", updateHeader);
  mobile.addEventListener("change", syncNavigation);
  compact.addEventListener("change", syncNavigation);

  menuButton.addEventListener("click", () => {
    const open = !menuIsOpen();
    setMenu(open);
    if (open) navigation.querySelector("a").focus();
  });

  header.addEventListener("click", (event) => {
    const link = event.target.closest("a");
    if (!menuIsOpen() || !link || event.defaultPrevented ||
        event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;

    if (navigation.contains(document.activeElement)) menuButton.focus();
    setMenu(false);
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && menuIsOpen()) {
      event.preventDefault();
      menuButton.focus();
      setMenu(false);
    }
  });

  document.addEventListener("click", (event) => {
    if (menuIsOpen() && !header.contains(event.target)) {
      if (navigation.contains(document.activeElement)) menuButton.focus();
      setMenu(false);
    }
  });
  const projectLink = document.querySelector(".artemisa-hero__link");

  // El destello acompaña al desplazamiento; la navegación no espera a la animación.
  projectLink?.addEventListener("click", () => {
    if (!motionPreference.matches) return;
    projectLink.classList.remove("is-sparking");
    void projectLink.offsetWidth;
    projectLink.classList.add("is-sparking");
  });
  projectLink?.addEventListener("animationend", () => projectLink.classList.remove("is-sparking"));

  const quoteButton = document.querySelector(".artemisa-contact__quote");
  const quoteStars = quoteButton?.querySelector(".artemisa-contact__stars");
  let quoteBurst;

  quoteButton?.addEventListener("click", () => {
    if (!motionPreference.matches) return;
    quoteBurst?.cancel();
    quoteBurst = quoteStars.animate([
      { opacity: 0, transform: "scale(0.65) translateY(4px)", offset: 0 },
      { opacity: 1, offset: 0.22 },
      { opacity: 1, offset: 0.52 },
      { opacity: 0, transform: "scale(1.18) translateY(-12px)", offset: 1 }
    ], { duration: 620, easing: "ease-out" });
  });

  if (quoteButton && motionPreference.matches && "IntersectionObserver" in window) {
    const quoteObserver = new IntersectionObserver(([entry]) => {
      if (entry.intersectionRatio < 0.75) return;
      quoteButton.classList.add("is-shining");
      quoteObserver.disconnect();
    }, { threshold: 0.75 });
    quoteObserver.observe(quoteButton);
  }

  if ("IntersectionObserver" in window) {
    const duration = 2200;
    document.querySelectorAll(".artemisa-project__number").forEach(number => {
      const finalText = number.textContent.trim();
      const total = Number.parseInt(finalText, 10);
      const suffix = finalText.replace(/^\d+/, "");
      const accessible = document.createElement("span");
      accessible.className = "project-number-label";
      accessible.textContent = finalText;
      const visible = document.createElement("span");
      visible.setAttribute("aria-hidden", "true");
      visible.textContent = finalText;
      number.replaceChildren(accessible, visible);

      let frame;
      let played = false;
      const observer = new IntersectionObserver(entries => {
        for (const entry of entries) {
          if (!entry.isIntersecting) {
            cancelAnimationFrame(frame);
            visible.textContent = finalText;
            played = false;
          } else if (entry.intersectionRatio >= 0.6 && !played && motionPreference.matches) {
            played = true;
            visible.textContent = "1" + suffix;
            const start = performance.now();
            function tick(now) {
              const progress = Math.max(0, Math.min((now - start) / duration, 1));
              if (progress === 1 || !motionPreference.matches) {
                visible.textContent = finalText;
                return;
              }
              const eased = 1 - Math.pow(1 - progress, 1.4);
              visible.textContent = (1 + Math.floor((total - 1) * eased)) + suffix;
              frame = requestAnimationFrame(tick);
            }
            frame = requestAnimationFrame(tick);
          }
        }
      }, { threshold: [0, 0.6] });
      observer.observe(number);
    });
  }
})();
