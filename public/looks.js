/* Extra pieces for the website styles (looks): treatment tiles on the home page, reviews moved up under the
   welcome, and Luxe's thin announcement bar. Classic keeps the page exactly as it was. */
(function () {
  "use strict";
  var BK = window.BK; if (!BK || !BK.sb) return;
  var root = document.documentElement, home = document.body.classList.contains("home") && !!document.getElementById("aboutSec");
  var look = function () { return window.BK_LOOK || "classic"; };
  var UNS = function (id, w) { return "https://images.unsplash.com/photo-" + id + "?w=" + (w || 700) + "&q=72&auto=format&fit=crop"; };
  var pic = function (u) { return !u ? "" : /^https?:|^data:/.test(u) ? u : /^\d{6,}-/.test(u) ? UNS(u) : ""; };
  var esc = BK.esc;

  // Luxe: thin bar above the header with the tagline
  function luxeBar(cfg) {
    var old = document.getElementById("lkBar");
    if (look() !== "luxe") { if (old) old.remove(); return; }
    var words = [cfg.addr_town || "", "Book online any time", cfg.phone || ""].filter(Boolean);
    if (!old) { old = document.createElement("div"); old.id = "lkBar"; old.className = "lk-bar"; document.body.insertBefore(old, document.body.firstChild); }
    old.innerHTML = words.map(function (w) { return "<span>" + esc(w) + "</span>"; }).join('<i aria-hidden="true">✦</i>');
  }

  // Home: "Treatments" tiles straight after the welcome, with the starting price
  function tiles(cfg, services) {
    var box = document.getElementById("lkTiles");
    if (look() === "classic" || !services.length) { if (box) box.remove(); return; }
    var cats = BK.cats(cfg).filter(function (c) { return services.some(function (s) { return s.category === c.id; }); }).slice(0, 6);
    if (!cats.length) return;
    var from = function (id) { var p = services.filter(function (s) { return s.category === id && +s.price > 0; }).map(function (s) { return +s.price; }); return p.length ? "From " + BK.money(Math.min.apply(null, p)) : ""; };
    var count = function (id) { var n = services.filter(function (s) { return s.category === id; }).length; return n + " treatment" + (n === 1 ? "" : "s"); };
    var html = '<div class="lk-head"><h2 class="sec">Treatments</h2><a class="lk-all" href="' + (BK.feat("page_services") ? "services.html" : "book.html") + '">See everything <span aria-hidden="true">→</span></a></div><div class="lk-grid">' +
      cats.map(function (c, i) {
        var p = pic(c.photo);
        return '<a class="lk-tile' + (p ? "" : " lk-np") + '" href="book.html#' + encodeURIComponent(c.id) + '" style="--i:' + i + '">' +
          (p ? '<img src="' + esc(p) + '" alt="" loading="lazy">' : '<span class="lk-ini" aria-hidden="true">' + esc(String(c.name || "?").charAt(0)) + "</span>") +
          '<span class="lk-t"><b>' + esc(c.name) + "</b><span>" + esc([count(c.id), from(c.id)].filter(Boolean).join(" · ")) + '</span></span><span class="lk-go" aria-hidden="true">→</span></a>';
      }).join("") + "</div>";
    if (!box) { box = document.createElement("section"); box.id = "lkTiles"; box.className = "band wrap lk-tiles"; box.setAttribute("aria-label", "Treatments"); }
    box.innerHTML = html;
    var after = document.getElementById("aboutSec"); after.parentNode.insertBefore(box, after.nextSibling);
  }
  // Reviews up near the top (straight after the tiles) on the new styles; back where they were on Classic
  function moveReviews() {
    var rv = document.getElementById("revSec"), vis = document.querySelector(".twocol"); if (!rv || !vis) return;
    if (look() === "classic") { if (rv.nextElementSibling !== document.querySelector(".ctaband")) vis.parentNode.insertBefore(rv, document.querySelector(".ctaband")); return; }
    var anchor = document.getElementById("lkTiles") || document.getElementById("aboutSec");
    anchor.parentNode.insertBefore(rv, anchor.nextSibling);
  }

  async function go() {
    var r = await Promise.all([BK.sb.from("settings").select("*").eq("id", 1).single(), home ? BK.sb.from("services").select("id,category,price,mins,active").eq("active", true) : Promise.resolve({ data: [] })]);
    var cfg = r[0].data; if (!cfg) return;
    if (window.LBLook) window.LBLook.set(cfg.site_style || "classic");
    luxeBar(cfg);
    if (home) { tiles(cfg, r[1].data || []); moveReviews(); }
  }
  // Header turns solid with a hairline once the page scrolls
  var sc = function () { root.classList.toggle("lk-scrolled", (window.scrollY || 0) > 8); };
  window.addEventListener("scroll", sc, { passive: true }); sc();
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", go); else go();
})();
