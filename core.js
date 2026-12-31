/* Shared behaviour: theme, language, device previews, links. */
(function () {
  var D = window.BS_DATA;
  var THEME_KEY = "lrpsec-theme";
  var LANG_KEY = "lrpsec-lang";
  var ORDER = ["de", "en", "es", "fr", "it", "pt-BR", "pt-PT"];
  var LABEL = { de: "DE", en: "EN", es: "ES", fr: "FR", it: "IT", "pt-BR": "PT-BR", "pt-PT": "PT-PT" };
  var NAME = { de: "Deutsch", en: "English", es: "Español", fr: "Français", it: "Italiano", "pt-BR": "Português (Brasil)", "pt-PT": "Português (Portugal)" };
  var root = document.documentElement;
  var PAGE = document.body.getAttribute("data-page") || "home";

  var GH = "https://github.com/lrpsec/brutalistsuite";

  function ls(key) { try { return localStorage.getItem(key); } catch (e) { return null; } }
  function lsSet(key, v) { try { localStorage.setItem(key, v); } catch (e) {} }

  /* ---------- language ---------- */
  function detectLang() {
    var saved = ls(LANG_KEY);
    if (ORDER.indexOf(saved) !== -1) return saved;
    var nav = (navigator.language || "en").toLowerCase();
    if (nav.indexOf("pt-pt") === 0) return "pt-PT";
    if (nav === "pt" || nav.indexOf("pt-") === 0) return "pt-BR";
    var p = nav.split("-")[0];
    return ["en", "es", "fr", "de", "it"].indexOf(p) !== -1 ? p : "en";
  }
  var lang = detectLang();
  function t(key, vars) {
    var row = D.UI[key];
    var s = row ? row[ORDER.indexOf(lang)] : key;
    if (s == null && row) s = row[1];
    if (vars) s = String(s).replace(/\{(\w+)\}/g, function (_, n) { return vars[n] == null ? "" : String(vars[n]); });
    return s;
  }
  function pick(table) { return table[ORDER.indexOf(lang)] || table[1]; }
  function appName(id) { return pick(D.NAMES[id]); }
  function appCat(id) { return pick(D.CATS[D.APP_CAT[id]]); }
  function appBlurb(id) { return pick(D.BLURB[id]); }
  function appFeatures(id) { return D.FEATURES[id][lang] || D.FEATURES[id].en; }

  /* ---------- theme ---------- */
  function detectTheme() {
    var saved = ls(THEME_KEY);
    if (saved === "light" || saved === "dark") return saved;
    return window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  }
  var theme = root.getAttribute("data-theme") || detectTheme();

  function applyTheme(next, persist) {
    theme = next === "dark" ? "dark" : "light";
    root.setAttribute("data-theme", theme);
    if (persist) lsSet(THEME_KEY, theme);
    var meta = document.getElementById("theme-color");
    if (meta) meta.setAttribute("content", theme === "dark" ? (document.body.getAttribute("data-dark-color") || "#000000") : (document.body.getAttribute("data-light-color") || "#ffffff"));
    document.querySelectorAll("[data-theme-toggle]").forEach(function (b) {
      b.setAttribute("aria-pressed", theme === "dark" ? "true" : "false");
      b.setAttribute("aria-label", t("theme") + ": " + (theme === "dark" ? t("dark") : t("light")));
      b.setAttribute("title", theme === "dark" ? t("themeLight") : t("themeDark"));
    });
    document.dispatchEvent(new CustomEvent("bs-theme", { detail: { theme: theme } }));
  }

  function icon(id) {
    return '<svg class="app-icon" viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="square" stroke-linejoin="miter" aria-hidden="true" focusable="false">' + (D.ICONS[id] || "") + "</svg>";
  }

  /* ---------- mock devices (empty laptop & smartphone frames, no screenshots) ---------- */
  function device(id, kind) {
    var plat = kind === "desktop" ? t("windows") : t("android");
    var name = appName(id);
    var label = esc(name + " \u00b7 " + plat);
    if (kind === "desktop") {
      return '<div class="device laptop" role="img" aria-label="' + label + '"><div class="laptop-lid"><span class="laptop-cam" aria-hidden="true"></span><div class="laptop-screen" aria-hidden="true"></div></div><div class="laptop-base" aria-hidden="true"><span></span></div></div>';
    }
    return '<div class="device phone" role="img" aria-label="' + label + '">' +
      '<span class="phone-key phone-key-vol" aria-hidden="true"></span><span class="phone-key phone-key-power" aria-hidden="true"></span>' +
      '<div class="phone-screen" aria-hidden="true">' +
        '<span class="phone-cam"></span>' +
        '<span class="phone-gesture"></span>' +
      '</div>' +
    '</div>';
  }
  function kindFor(app, platform) {
    if (platform === "windows") return app.win ? "desktop" : "mobile";
    return app.and ? "mobile" : "desktop";
  }
  function pad(n) { return n < 10 ? "0" + n : String(n); }
  function esc(s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); }

  /* Planned 1.0 release assets: suite bundles, plus separate files for Games, Home and Keyboard. */
  function assetFor(app, platform) {
    if (app.id === "games") return platform === "windows" ? "BrutalistSuite-Games-Setup.exe" : "";
    if (app.id === "home" || app.id === "keyboard") return platform === "android" ? "BrutalistSuite-" + (app.id === "home" ? "Home" : "Keyboard") + ".apk" : "";
    if (platform === "windows") return "BrutalistSuite-Setup.exe";
    if (platform === "linux") return "BrutalistSuite-Linux.zip";
    return "BrutalistSuite-Android.zip";
  }
  function fmtOf(asset) { var m = /\.(exe|zip|apk)$/.exec(asset); return m ? "." + m[1] : ""; }
  function dlBtn(label, fmt, asset, fill) {
    return '<button type="button" class="btn dl-btn' + (fill ? ' btn-fill' : '') + '" data-dl-pending="true" data-asset="' + esc(asset) + '" aria-disabled="true">' +
      '<span class="dl-ico" aria-hidden="true">↓</span>' +
      '<span class="dl-label">' + label + '</span>' +
      '<span class="dl-fmt">' + esc(fmt) + '</span>' +
    '</button>';
  }
  function downloads(app, cls) {
    var h = '<div class="downloads ' + (cls || "") + '">';
    if (app.win) {
      h += dlBtn('<span data-t="windows"></span>', '.exe', assetFor(app, "windows"), true);
      if (app.linux !== false) h += dlBtn('<span data-t="linux"></span>', '.zip', assetFor(app, "linux"), false);
    }
    if (app.and) {
      var andAsset = assetFor(app, "android");
      h += dlBtn('<span data-t="android"></span>', fmtOf(andAsset), andAsset, !app.win);
    }
    h += '<a class="btn" href="' + GH + '" target="_blank" rel="noopener" data-t="source"></a>';
    return h + "</div>";
  }

  /* ---------- text ---------- */
  function applyLang(next, persist) {
    if (ORDER.indexOf(next) === -1) next = "en";
    lang = next;
    if (persist) lsSet(LANG_KEY, lang);
    root.lang = lang;
    root.setAttribute("data-lang", lang);
    document.querySelectorAll("[data-t]").forEach(function (el) { el.textContent = t(el.getAttribute("data-t")); });
    document.querySelectorAll("[data-t-aria]").forEach(function (el) { el.setAttribute("aria-label", t(el.getAttribute("data-t-aria"))); });
    document.querySelectorAll("[data-app-name]").forEach(function (el) { el.textContent = appName(el.getAttribute("data-app-name")); });
    var cur = document.getElementById("lang-current");
    if (cur) cur.textContent = LABEL[lang];
    document.querySelectorAll("#lang-menu [data-lang]").forEach(function (b) { b.setAttribute("aria-current", b.getAttribute("data-lang") === lang ? "true" : "false"); });
    function setMeta(sel, value) { var el = document.querySelector(sel); if (el) el.setAttribute("content", value); }
    var desc;
    if (PAGE === "privacy") {
      document.title = t("privacyTitle");
      desc = t("metaPrivacy");
    } else if (PAGE === "notfound") {
      document.title = t("notFound") + " | Brutalist Suite";
      desc = t("notFoundText");
    } else {
      document.title = t("homeTitle");
      desc = t("metaApps");
    }
    setMeta('meta[name="description"]', desc);
    setMeta('meta[property="og:description"]', desc);
    setMeta('meta[name="twitter:description"]', desc);
    setMeta('meta[property="og:title"]', document.title);
    setMeta('meta[name="twitter:title"]', document.title);
    applyTheme(theme, false);
    document.dispatchEvent(new CustomEvent("bs-lang", { detail: { lang: lang } }));
  }

  function buildLangMenu() {
    var menu = document.getElementById("lang-menu");
    var toggle = document.getElementById("lang-toggle");
    if (!menu || !toggle) return;
    menu.innerHTML = "";
    ORDER.forEach(function (code) {
      var li = document.createElement("li");
      li.setAttribute("role", "none");
      var b = document.createElement("button");
      b.type = "button";
      b.setAttribute("role", "menuitem");
      b.setAttribute("data-lang", code);
      b.setAttribute("lang", code);
      b.textContent = NAME[code];
      b.addEventListener("click", function () { applyLang(code, true); close(); toggle.focus(); });
      li.appendChild(b);
      menu.appendChild(li);
    });
    function close() { menu.hidden = true; toggle.setAttribute("aria-expanded", "false"); }
    function open() {
      menu.hidden = false; toggle.setAttribute("aria-expanded", "true");
      var on = menu.querySelector('[aria-current="true"]') || menu.querySelector("button");
      if (on) on.focus();
    }
    toggle.addEventListener("click", function (e) { e.stopPropagation(); if (menu.hidden) open(); else close(); });
    document.addEventListener("click", function (e) { if (!menu.hidden && !menu.parentNode.contains(e.target)) close(); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !menu.hidden) { close(); toggle.focus(); } });
    menu.addEventListener("keydown", function (e) {
      var items = Array.prototype.slice.call(menu.querySelectorAll("button"));
      var i = items.indexOf(document.activeElement);
      if (e.key === "ArrowDown") { e.preventDefault(); items[(i + 1) % items.length].focus(); }
      if (e.key === "ArrowUp") { e.preventDefault(); items[(i - 1 + items.length) % items.length].focus(); }
    });
  }

  window.BS = {
    D: D, t: t, appName: appName, appCat: appCat, appBlurb: appBlurb, appFeatures: appFeatures,
    icon: icon, device: device, kindFor: kindFor, pad: pad, esc: esc, downloads: downloads, assetFor: assetFor,
    GH: GH, lang: function () { return lang; }, theme: function () { return theme; }
  };

  buildLangMenu();
  document.querySelectorAll("[data-theme-toggle]").forEach(function (b) {
    b.addEventListener("click", function () { applyTheme(theme === "dark" ? "light" : "dark", true); });
  });
  if (!ls(THEME_KEY) && window.matchMedia) {
    var mq = window.matchMedia("(prefers-color-scheme: dark)");
    var onChange = function (e) { if (!ls(THEME_KEY)) applyTheme(e.matches ? "dark" : "light", false); };
    if (mq.addEventListener) mq.addEventListener("change", onChange);
  }
  applyLang(lang, false);
})();
