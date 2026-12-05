/* Step-by-step booking on phones: 1 Treatment, 2 Time, 3 Your details. It only shows and hides the parts of the
   booking page that are already there, so everything the page does (deposits, moving, waitlist) still works.
   A bar along the bottom keeps the choice and price in view, with one big Continue button. Desktop is unchanged.
   Also: the animated tick on the "You're booked in" screen, on every screen size. */
(function () {
  "use strict";
  var $ = function (q) { return document.querySelector(q); };
  var vb = $("#vBook"), card = $("#card"); if (!vb || !card) return;
  var mq = window.matchMedia("(max-width: 859px)"), body = document.body, step = 1, on = false;
  var NAMES = ["Treatment", "Time", "Your details"];

  // Progress header + bottom bar
  var head = document.createElement("div"); head.className = "wz-head"; head.id = "wzHead";
  head.innerHTML = '<button type="button" class="wz-back" id="wzBack" aria-label="Back">‹</button><ol class="wz-steps">' +
    NAMES.map(function (n, i) { return '<li data-s="' + (i + 1) + '"><span class="wz-dot">' + (i + 1) + "</span><span class=\"wz-nm\">" + n + "</span></li>"; }).join("") + "</ol>";
  vb.parentNode.insertBefore(head, vb);
  var bar = document.createElement("div"); bar.className = "wz-bar"; bar.id = "wzBar";
  bar.innerHTML = '<div class="wz-sum"><b id="wzWhat">Choose a treatment</b><span id="wzWhen"></span></div><button type="button" class="primary wz-go" id="wzGo" disabled>Continue</button>';
  body.appendChild(bar);

  function val(label) { var r = null; document.querySelectorAll("#sum > div").forEach(function (d) { var t = d.querySelector("dt"); if (t && t.textContent === label) r = d.querySelector("dd").textContent; }); return r && r !== "–" ? r : ""; }
  var hasSvc = function () { return !!$("#svcList .svc.on"); };
  var hasTime = function () { return !!$("#times .slot.on"); };

  function paint() {
    if (!on) return;
    body.classList.remove("wz-s1", "wz-s2", "wz-s3"); body.classList.add("wz-s" + step);
    head.querySelectorAll("li").forEach(function (li) { var s = +li.dataset.s; li.className = s < step ? "done" : s === step ? "now" : ""; if (s === step) li.setAttribute("aria-current", "step"); else li.removeAttribute("aria-current"); });
    $("#wzBack").style.visibility = step > 1 ? "visible" : "hidden";
    var svc = val("Service"), pr = val("Price"), day = val("Day"), tm = val("Time");
    $("#wzWhat").textContent = svc ? svc + (pr ? " · " + pr : "") : "Choose a treatment";
    $("#wzWhen").textContent = tm ? day.replace(/ \d{4}$/, "") + ", " + tm.split(" – ")[0] : step === 2 && svc ? "Now pick a day and time" : "";
    var ok = step === 1 ? hasSvc() : step === 2 ? hasTime() : false;
    var go = $("#wzGo"); go.disabled = !ok; go.textContent = step === 1 ? "Choose a time" : "Continue";
    bar.hidden = step === 3 || body.classList.contains("is-booked");
    head.hidden = body.classList.contains("is-booked");
  }
  function to(n, push) {
    n = Math.max(1, Math.min(3, n));
    if (n >= 2 && !hasSvc()) n = 1; if (n === 3 && !hasTime()) n = 2;
    var changed = n !== step; step = n; paint();
    if (changed) { window.scrollTo({ top: Math.max(0, head.getBoundingClientRect().top + window.scrollY - 70), behavior: "instant" in document.documentElement.style ? "instant" : "auto" }); }
    if (changed && push !== false) { try { history.pushState({ wz: step }, ""); } catch (e) {} }
  }
  function enable() {
    on = mq.matches && !body.classList.contains("is-booked");
    body.classList.toggle("wz", on);
    head.hidden = !on; bar.hidden = !on;
    if (on) { try { history.replaceState(Object.assign({}, history.state || {}, { wz: step }), ""); } catch (e) {} paint(); }
  }

  $("#wzGo").addEventListener("click", function () { to(step + 1); });
  $("#wzBack").addEventListener("click", function () { if (history.state && history.state.wz > 1) history.back(); else to(step - 1, false); });
  head.addEventListener("click", function (e) { var li = e.target.closest("li[data-s]"); if (li && +li.dataset.s < step) to(+li.dataset.s); });
  window.addEventListener("popstate", function (e) { if (on) { var n = (e.state && e.state.wz) || 1; step = 0; to(n, false); } });

  // Moving on by itself: after a treatment (unless there's a "who with" choice) and after a time
  document.addEventListener("click", function (e) {
    if (!on) return;
    var t = e.target.closest && e.target.closest(".svc,.slot");
    if (!t) return;
    setTimeout(function () {
      if (t.classList.contains("slot") && step === 2 && hasTime()) to(3);
      else if (t.classList.contains("svc") && step === 1 && hasSvc() && $("#whoStep").hidden) to(2);
      else paint();
    }, t.classList.contains("slot") ? 180 : 260);
  });

  // Keep the bar in step with the page
  new MutationObserver(paint).observe($("#sum"), { childList: true, subtree: true, characterData: true });
  var booked = false;
  new MutationObserver(function () {
    var b = body.classList.contains("is-booked"); if (b === booked) return; booked = b;
    if (b) { on = false; body.classList.remove("wz"); head.hidden = bar.hidden = true; } else enable();
  }).observe(body, { attributes: true, attributeFilter: ["class"] });

  // Animated tick on the booked screen
  var done = $("#done");
  new MutationObserver(function () {
    if (done.hidden || done.querySelector(".tick") || !done.querySelector(".ok")) return;
    var d = document.createElement("div"); d.className = "tick"; d.setAttribute("aria-hidden", "true");
    d.innerHTML = '<svg viewBox="0 0 52 52"><circle cx="26" cy="26" r="24"/><path d="M15 27l7 7 15-16"/></svg>';
    done.insertBefore(d, done.firstChild);
  }).observe(done, { childList: true, attributes: true });

  if (mq.addEventListener) mq.addEventListener("change", enable); else mq.addListener(enable);
  // Arriving with a treatment already picked (a link from the services page): start on the time step
  var start = function () { enable(); if (on && hasSvc() && /[?&]s=/.test(location.search)) to(2, false); };
  if ($("#svcList .svc,#svcList .cat")) start(); else { var mo = new MutationObserver(function () { if ($("#svcList .svc,#svcList .cat")) { mo.disconnect(); start(); } }); mo.observe($("#svcList"), { childList: true, subtree: true }); setTimeout(function () { mo.disconnect(); if (!body.classList.contains("wz")) start(); }, 4000); }
})();
