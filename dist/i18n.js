(() => {
  const DEFAULT_LANG = "en"; // por defecto inglés
  const SUPPORTED = ["en", "es"];
  let currentLang = localStorage.getItem("lang") || DEFAULT_LANG;

  async function loadLocale(lang) {
    try {
      const res = await fetch(`./${lang}.json`, { cache: "no-store" });
      if (!res.ok) throw new Error();
      return await res.json();
    } catch {
      console.warn(`Falling back to ${DEFAULT_LANG}`);
      const res = await fetch(`./${DEFAULT_LANG}.json`, { cache: "no-store" });
      return await res.json();
    }
  }

  function applyI18n(dict) {
    document.documentElement.setAttribute("lang", currentLang);

    // innerHTML (permite <br>, spans, etc.)
    document.querySelectorAll("[data-i18n]").forEach(el => {
      const key = el.getAttribute("data-i18n");
      if (dict[key] != null) el.innerHTML = dict[key];
    });

    // atributos (alt, title, placeholder, aria-label, etc.)
    document.querySelectorAll("[data-i18n-attr]").forEach(el => {
      const pairs = el.getAttribute("data-i18n-attr").split(",").map(s => s.trim());
      pairs.forEach(p => {
        const [attr, key] = p.split(":").map(s => s.trim());
        if (dict[key] != null) el.setAttribute(attr, dict[key]);
      });
    });

    // título del documento, si existe
    if (dict["title.page"]) document.title = dict["title.page"];

    // estado visual del toggle
    document.querySelectorAll("[data-lang-button]").forEach(btn => {
      btn.classList.toggle("opacity-50", btn.getAttribute("data-lang-button") !== currentLang);
    });
  }

  async function setLang(lang) {
    if (!SUPPORTED.includes(lang)) lang = DEFAULT_LANG;
    currentLang = lang;
    localStorage.setItem("lang", lang);
    const dict = await loadLocale(lang);
    applyI18n(dict);
  }

  // Exponer globalmente
  window.I18N = { setLang, get lang(){ return currentLang; } };

  document.addEventListener("DOMContentLoaded", () => setLang(currentLang));
})();
