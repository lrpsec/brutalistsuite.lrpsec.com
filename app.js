/* Swiss Specimen: numbered index + live stage. */
(function () {
  var B = window.BS, D = B.D;
  var APPS = D.APPS.concat(D.EXTRA || []), N = APPS.length;
  var reduceMotion = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : null;
  function scrollBehavior() { return reduceMotion && reduceMotion.matches ? "auto" : "smooth"; }
  var idx = 0;
  var platforms = {};
  var $ = function (s) { return document.querySelector(s); };

  var hash = (location.hash || "").replace("#", "");
  for (var i = 0; i < N; i++) if (APPS[i].id === hash) idx = i;

  function plat(app) { return platforms[app.id] || (app.win ? "windows" : "android"); }

  function buildIndex() {
    var list = $("#index-list");
    var chips = $("#chip-row");
    list.innerHTML = "";
    chips.innerHTML = "";
    var extraChips = $("#extra-chip-row");
    if (extraChips) extraChips.innerHTML = "";
    APPS.forEach(function (a, i) {
      if (D.EXTRA && D.EXTRA.length && a === D.EXTRA[0]) {
        var heading = document.createElement("h2");
        heading.className = "index-extra-title";
        heading.setAttribute("data-t", "extraApps");
        list.appendChild(heading);
      }
      var b = document.createElement("button");
      b.type = "button";
      b.className = "index-item";
      b.setAttribute("data-i", String(i));
      b.innerHTML = '<span class="num">' + B.pad(i + 1) + '</span>' + B.icon(a.id) + '<span class="nm" data-app-name="' + a.id + '"></span>' + (a.extra ? '<span class="pf" data-t="' + (a.win ? "windows" : "android") + '"></span>' : '<span class="pf" aria-hidden="true">' + (a.win && a.and ? "W·L·A" : a.win ? "W·L" : "A") + '</span>');
      b.addEventListener("click", function () { select(i, false); });
      list.appendChild(b);

      var c = document.createElement("button");
      c.type = "button";
      c.className = "chip";
      c.setAttribute("data-i", String(i));
      c.innerHTML = '<span class="num">' + B.pad(i + 1) + '</span>' + B.icon(a.id) + '<span data-app-name="' + a.id + '"></span>' +
        (a.extra ? '<span class="chip-platform" data-t="' + (a.win ? "windows" : "android") + '"></span>' : "");
      c.addEventListener("click", function () { select(i, !!a.extra); });
      (a.extra && extraChips ? extraChips : chips).appendChild(c);
    });
    D.SOON.forEach(function (s) {
      var d = document.createElement("div");
      d.className = "index-item soon";
      d.innerHTML = '<span class="num">-</span>' + B.icon(s.id) + '<span class="nm" data-app-name="' + s.id + '"></span><span class="pf" data-t="comingSoon"></span>';
      list.appendChild(d);
      var c = document.createElement("span");
      c.className = "chip soon";
      c.innerHTML = B.icon(s.id) + '<span data-app-name="' + s.id + '"></span> · <span data-t="comingSoon"></span>';
      chips.appendChild(c);
    });
  }

  function render() {
    var a = APPS[idx];
    var p = plat(a);
    var kind = B.kindFor(a, p);
    $("#stage-kicker").textContent = B.pad(idx + 1) + " / " + B.pad(N) + " · " + B.appCat(a.id);
    $("#stage-icon").innerHTML = B.icon(a.id);
    $("#stage-name").textContent = B.appName(a.id);
    $("#stage-blurb").textContent = B.appBlurb(a.id);
    $("#stage-device").innerHTML = B.device(a.id, kind);
    var seg = $("#platform-seg");
    seg.innerHTML = "";
    [["windows", "desktop", a.win], ["android", "mobile", a.and]].forEach(function (o) {
      var b = document.createElement("button");
      b.type = "button";
      b.textContent = B.t(o[1]);
      b.disabled = !o[2];
      var on = (kind === "desktop" ? "windows" : "android") === o[0];
      b.setAttribute("aria-pressed", on ? "true" : "false");
      b.addEventListener("click", function () { platforms[a.id] = o[0]; render(); });
      seg.appendChild(b);
    });
    $("#stage-downloads").innerHTML = B.downloads(a);
    var specs = $("#specs-list");
    specs.innerHTML = "";
    B.appFeatures(a.id).forEach(function (f) {
      var li = document.createElement("li");
      li.textContent = f;
      specs.appendChild(li);
    });
    $("#spec-platforms").textContent = a.win && a.linux === false ? B.t("windows") : a.win && a.and ? B.t("windows") + " · " + B.t("linux") + " · " + B.t("android") : a.win ? B.t("windows") + " · " + B.t("linux") : B.t("android");
    $("#step-count").textContent = B.pad(idx + 1) + " / " + B.pad(N);
    var prev = APPS[(idx + N - 1) % N], next = APPS[(idx + 1) % N];
    $("#prev-label").textContent = B.t("previous");
    $("#next-label").textContent = B.t("next");
    $("#prev-btn").setAttribute("aria-label", B.t("previous") + ": " + B.appName(prev.id));
    $("#next-btn").setAttribute("aria-label", B.t("next") + ": " + B.appName(next.id));
    document.querySelectorAll("[data-i]").forEach(function (b) {
      var on = Number(b.getAttribute("data-i")) === idx;
      b.classList.toggle("on", on);
      if (on) b.setAttribute("aria-current", "true"); else b.removeAttribute("aria-current");
    });
    /* translate freshly inserted [data-t] nodes */
    document.querySelectorAll("#stage-downloads [data-t], #index-list [data-t], #chip-row [data-t], #extra-chip-row [data-t]").forEach(function (el) { el.textContent = B.t(el.getAttribute("data-t")); });
    document.querySelectorAll("#index-list [data-app-name], #chip-row [data-app-name], #extra-chip-row [data-app-name]").forEach(function (el) { el.textContent = B.appName(el.getAttribute("data-app-name")); });
  }

  function select(i, scroll) {
    idx = (i + N) % N;
    render();
    try { history.replaceState(null, "", "#" + APPS[idx].id); } catch (e) {}
    var chip = document.querySelector('#chip-row .chip[data-i="' + idx + '"]');
    if (chip && chip.scrollIntoView) {
      var row = $("#chip-row");
      row.scrollTo({ left: chip.offsetLeft - row.clientWidth / 2 + chip.clientWidth / 2, behavior: scrollBehavior() });
    }
    if (scroll) {
      var st = $("#stage");
      if (st && window.innerWidth < 860) st.scrollIntoView({ behavior: scrollBehavior(), block: "start" });
    }
  }

  buildIndex();
  $("#prev-btn").addEventListener("click", function () { select(idx - 1, false); });
  $("#next-btn").addEventListener("click", function () { select(idx + 1, false); });
  document.addEventListener("keydown", function (e) {
    if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
    if (e.target && /input|textarea|select/i.test(e.target.tagName)) return;
    if (!document.getElementById("lang-menu").hidden) return;
    if (e.key === "ArrowLeft") select(idx - 1, false);
    if (e.key === "ArrowRight") select(idx + 1, false);
  });
  window.addEventListener("hashchange", function () {
    var h = (location.hash || "").replace("#", "");
    for (var j = 0; j < N; j++) if (APPS[j].id === h && j !== idx) { idx = j; render(); }
  });

  function buildDownloadMatrix() {
    var box = $("#download-matrix");
    if (!box) return;
    var h = '<div class="dl-row dl-row-head">' +
      '<span class="dl-col-app" data-t="apps"></span>' +
      '<span class="dl-col-win" data-t="windows"></span>' +
      '<span class="dl-col-lin" data-t="linux"></span>' +
      '<span class="dl-col-and" data-t="android"></span>' +
    '</div>';
    APPS.forEach(function (a, i) {
      if (D.EXTRA && D.EXTRA.length && a === D.EXTRA[0]) {
        h += '<h2 class="dl-extra-title" data-t="extraApps"></h2>';
      }
      h += '<div class="dl-row">' +
        '<div class="dl-app">' +
          '<span class="dl-num">' + B.pad(i + 1) + '</span>' +
          B.icon(a.id) +
          '<span class="dl-name" data-app-name="' + a.id + '">' + B.esc(B.appName(a.id)) + '</span>' +
        '</div>' +
        '<div class="dl-cell dl-cell-win">' +
          (a.win
            ? '<button type="button" class="btn btn-fill dl-btn dl-sm" data-dl-pending="true" data-asset="' + B.assetFor(a, "windows") + '" aria-disabled="true"><span class="dl-ico" aria-hidden="true">↓</span><span class="dl-label"><span class="dl-mob-plat" data-t="windows"></span><span class="dl-mob-sep"> · </span>Setup</span><span class="dl-fmt">.exe</span></button>'
            : '<span class="dl-na">-</span>') +
        '</div>' +
        '<div class="dl-cell dl-cell-lin">' +
          (a.win && a.linux !== false
            ? '<button type="button" class="btn dl-btn dl-sm" data-dl-pending="true" data-asset="' + B.assetFor(a, "linux") + '" aria-disabled="true"><span class="dl-ico" aria-hidden="true">↓</span><span class="dl-label"><span class="dl-mob-plat" data-t="linux"></span><span class="dl-mob-sep"> · </span>ZIP</span><span class="dl-fmt">.zip</span></button>'
            : '<span class="dl-na">-</span>') +
        '</div>' +
        '<div class="dl-cell dl-cell-and">' +
          (a.and
            ? '<button type="button" class="btn dl-btn dl-sm" data-dl-pending="true" data-asset="' + B.assetFor(a, "android") + '" aria-disabled="true"><span class="dl-ico" aria-hidden="true">↓</span><span class="dl-label"><span class="dl-mob-plat" data-t="android"></span><span class="dl-mob-sep"> · </span>' + (a.extra ? 'APK' : 'ZIP') + '</span><span class="dl-fmt">' + (a.extra ? '.apk' : '.zip') + '</span></button>'
            : '<span class="dl-na">-</span>') +
        '</div>' +
      '</div>';
    });
    box.innerHTML = h;
    box.querySelectorAll("[data-t]").forEach(function (el) { el.textContent = B.t(el.getAttribute("data-t")); });
    box.querySelectorAll("[data-app-name]").forEach(function (el) { el.textContent = B.appName(el.getAttribute("data-app-name")); });
  }

  buildDownloadMatrix();
  document.addEventListener("bs-lang", function () { render(); buildDownloadMatrix(); });
  render();
})();
