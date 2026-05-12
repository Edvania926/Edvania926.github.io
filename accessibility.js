/**
 * Preferências de acessibilidade (fonte, alto contraste, animações).
 * Persistência em localStorage. Compatível com páginas estáticas.
 */
(function () {
  "use strict";

  var FONT_KEY = "apoio-a11y-font-step";
  var HC_KEY = "apoio-a11y-high-contrast";
  var RM_KEY = "apoio-a11y-reduce-motion";
  var THEME_KEY = "apoio-theme";

  var root = document.documentElement;

  function getFontStep() {
    var n = parseInt(localStorage.getItem(FONT_KEY) || "0", 10);
    if (isNaN(n) || n < 0) return 0;
    if (n > 3) return 3;
    return n;
  }

  function setFontStep(step) {
    step = Math.max(0, Math.min(3, step));
    localStorage.setItem(FONT_KEY, String(step));
    if (step === 0) root.removeAttribute("data-a11y-font");
    else root.setAttribute("data-a11y-font", String(step));
    updateFontButtons();
  }

  function getHighContrast() {
    return localStorage.getItem(HC_KEY) === "1";
  }

  function setHighContrast(on) {
    if (on) {
      localStorage.setItem(HC_KEY, "1");
      root.setAttribute("data-a11y-high-contrast", "true");
    } else {
      localStorage.removeItem(HC_KEY);
      root.removeAttribute("data-a11y-high-contrast");
    }
    updateToggleState("a11y-hc-toggle", on);
    announce(on ? "Modo alto contraste ativado." : "Modo alto contraste desativado.");
  }

  function getReduceMotionPref() {
    return localStorage.getItem(RM_KEY) === "1";
  }

  function setReduceMotion(on) {
    if (on) {
      localStorage.setItem(RM_KEY, "1");
      root.setAttribute("data-a11y-reduce-motion", "true");
    } else {
      localStorage.removeItem(RM_KEY);
      root.removeAttribute("data-a11y-reduce-motion");
    }
    updateToggleState("a11y-rm-toggle", on);
    announce(on ? "Animações reduzidas." : "Animações no padrão do site, respeitando as configurações do sistema quando aplicável.");
  }

  function updateToggleState(id, pressed) {
    var el = document.getElementById(id);
    if (el) el.setAttribute("aria-pressed", pressed ? "true" : "false");
  }

  function updateFontButtons() {
    var step = getFontStep();
    var dec = document.getElementById("a11y-font-decrease");
    var inc = document.getElementById("a11y-font-increase");
    if (dec) dec.disabled = step <= 0;
    if (inc) inc.disabled = step >= 3;
    var status = document.getElementById("a11y-font-status");
    if (status) {
      status.textContent = ["Padrão", "A+", "A++", "A+++"][step];
    }
  }

  function announce(message) {
    var live = document.getElementById("sr-announcements");
    if (!live) return;
    live.textContent = "";
    setTimeout(function () {
      live.textContent = message;
    }, 50);
  }

  function isDarkTheme() {
    return localStorage.getItem(THEME_KEY) === "dark";
  }

  function applyThemeFromStorage() {
    if (isDarkTheme()) root.setAttribute("data-theme", "dark");
    else root.removeAttribute("data-theme");
    updateMetaThemeColor();
  }

  function updateMetaThemeColor() {
    var m = document.getElementById("meta-theme-color");
    if (m) m.setAttribute("content", isDarkTheme() ? "#0c1222" : "#f8fafc");
  }

  function updateThemeFab() {
    var fab = document.getElementById("theme-toggle-fab");
    if (!fab) return;
    var dark = isDarkTheme();
    fab.setAttribute("aria-pressed", dark ? "true" : "false");
    fab.setAttribute(
      "aria-label",
      dark ? "Ativar modo claro" : "Ativar modo escuro para reduzir o brilho da tela"
    );
    fab.title = dark ? "Modo claro" : "Modo escuro (menos brilho)";
    var label = fab.querySelector(".theme-toggle-fab__label");
    var icon = fab.querySelector(".theme-toggle-fab__emoji");
    if (label) label.textContent = dark ? "Claro" : "Escuro";
    if (icon) icon.textContent = dark ? "☀" : "🌙";
  }

  function toggleDarkTheme() {
    if (isDarkTheme()) localStorage.removeItem(THEME_KEY);
    else localStorage.setItem(THEME_KEY, "dark");
    applyThemeFromStorage();
    updateThemeFab();
    announce(isDarkTheme() ? "Modo escuro ativado. Menos brilho para maior conforto visual." : "Modo claro ativado.");
  }

  function bindThemeFab() {
    var fab = document.getElementById("theme-toggle-fab");
    if (fab) {
      fab.addEventListener("click", toggleDarkTheme);
      updateThemeFab();
    }
  }

  function applyStoredPreferences() {
    var step = getFontStep();
    if (step > 0) root.setAttribute("data-a11y-font", String(step));
    else root.removeAttribute("data-a11y-font");

    if (getHighContrast()) root.setAttribute("data-a11y-high-contrast", "true");
    else root.removeAttribute("data-a11y-high-contrast");

    if (getReduceMotionPref()) root.setAttribute("data-a11y-reduce-motion", "true");
    else root.removeAttribute("data-a11y-reduce-motion");

    applyThemeFromStorage();
  }

  function bindToolbar() {
    var dec = document.getElementById("a11y-font-decrease");
    var inc = document.getElementById("a11y-font-increase");
    var fontLabels = ["Tamanho padrão", "Um pouco maior", "Maior", "Bem maior"];
    if (dec) {
      dec.addEventListener("click", function () {
        setFontStep(getFontStep() - 1);
        announce("Tamanho da fonte: " + fontLabels[getFontStep()]);
      });
    }
    if (inc) {
      inc.addEventListener("click", function () {
        setFontStep(getFontStep() + 1);
        announce("Tamanho da fonte: " + fontLabels[getFontStep()]);
      });
    }

    var hc = document.getElementById("a11y-hc-toggle");
    if (hc) {
      hc.addEventListener("click", function () {
        setHighContrast(!getHighContrast());
      });
      updateToggleState("a11y-hc-toggle", getHighContrast());
    }

    var rm = document.getElementById("a11y-rm-toggle");
    if (rm) {
      rm.addEventListener("click", function () {
        setReduceMotion(!getReduceMotionPref());
      });
      updateToggleState("a11y-rm-toggle", getReduceMotionPref());
    }

    updateFontButtons();
  }

  function bindMobileNav() {
    var btn = document.getElementById("nav-menu-btn");
    var nav = document.getElementById("nav-primary");
    if (!btn || !nav) return;

    function closeNav() {
      nav.classList.remove("is-open");
      btn.setAttribute("aria-expanded", "false");
    }

    function openNav() {
      nav.classList.add("is-open");
      btn.setAttribute("aria-expanded", "true");
    }

    btn.addEventListener("click", function () {
      if (nav.classList.contains("is-open")) closeNav();
      else openNav();
    });

    nav.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        if (window.matchMedia("(max-width: 767px)").matches) closeNav();
      });
    });

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && nav.classList.contains("is-open")) {
        closeNav();
        btn.focus();
      }
    });

    window.addEventListener("resize", function () {
      if (window.matchMedia("(min-width: 768px)").matches) {
        nav.classList.remove("is-open");
        btn.setAttribute("aria-expanded", "false");
      }
    });
  }

  applyStoredPreferences();

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", function () {
      bindToolbar();
      bindMobileNav();
      bindThemeFab();
    });
  } else {
    bindToolbar();
    bindMobileNav();
    bindThemeFab();
  }

  window.ApoioA11y = {
    setFontStep: setFontStep,
    getFontStep: getFontStep,
    announce: announce,
    toggleDarkTheme: toggleDarkTheme,
    isDarkTheme: isDarkTheme
  };
})();
