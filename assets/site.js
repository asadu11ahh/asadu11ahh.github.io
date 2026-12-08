/* Small and dependency-free: the nav, scroll reveals, counters, the FEA slider,
   videos that play only while on screen, the 3D viewer tabs and a lightbox.
   model-viewer (Google's web component) is loaded only once the 3D section is
   close, so the page itself stays light. */
(function () {
  "use strict";
  document.documentElement.classList.remove("no-js");
  var reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

  // nav turns solid after the hero
  var nav = document.querySelector(".nav");
  var onScroll = function () { nav.classList.toggle("is-solid", scrollY > 40); };
  addEventListener("scroll", onScroll, { passive: true }); onScroll();

  // reveal on scroll
  var rv = document.querySelectorAll(".rv");
  if ("IntersectionObserver" in window && !reduce) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("is-in"); io.unobserve(e.target); } });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.05 });
    rv.forEach(function (el) { io.observe(el); });
    // The last items on the page can never clear the bottom margin, so reaching
    // the end reveals whatever is still waiting.
    addEventListener("scroll", function () {
      if (innerHeight + scrollY >= document.documentElement.scrollHeight - 4) {
        rv.forEach(function (el) { el.classList.add("is-in"); });
      }
    }, { passive: true });
  } else rv.forEach(function (el) { el.classList.add("is-in"); });

  // count-up stats
  var counters = document.querySelectorAll("[data-count]");
  var run = function (el) {
    var end = parseFloat(el.dataset.count), dec = (el.dataset.count.split(".")[1] || "").length;
    if (reduce) { el.textContent = end.toFixed(dec); return; }
    var t0 = performance.now(), dur = 1400;
    (function tick(t) {
      var k = Math.min(1, (t - t0) / dur), v = end * (1 - Math.pow(1 - k, 3));
      el.textContent = v.toFixed(dec);
      if (k < 1) requestAnimationFrame(tick);
    })(t0);
  };
  if ("IntersectionObserver" in window) {
    var co = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { run(e.target); co.unobserve(e.target); } });
    }, { threshold: 0.6 });
    counters.forEach(function (el) { co.observe(el); });
  } else counters.forEach(run);

  // FEA before/after slider
  document.querySelectorAll(".ba").forEach(function (ba) {
    var input = ba.querySelector("input");
    var set = function () { ba.style.setProperty("--split", input.value + "%"); };
    input.addEventListener("input", set); set();
  });

  // videos play only while on screen (and never under reduced motion)
  var vids = document.querySelectorAll("video[data-autoplay]");
  if ("IntersectionObserver" in window) {
    var vo = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        var v = e.target;
        if (e.isIntersecting && !reduce) { if (v.preload === "none") v.preload = "auto"; v.play().catch(function () {}); }
        else v.pause();
      });
    }, { threshold: 0.1 });
    vids.forEach(function (v) { vo.observe(v); });
  }

  // 3D: load model-viewer only when the section is near, then switch models by tab
  var stage = document.getElementById("cad");
  if (stage) {
    var loaded = false;
    var load = function () {
      if (loaded) return; loaded = true;
      var s = document.createElement("script");
      s.type = "module";
      s.src = "https://cdn.jsdelivr.net/npm/@google/model-viewer@4.0.0/dist/model-viewer.min.js";
      document.head.appendChild(s);
    };
    if ("IntersectionObserver" in window) {
      var so = new IntersectionObserver(function (es) {
        if (es.some(function (e) { return e.isIntersecting; })) { load(); so.disconnect(); }
      }, { rootMargin: "600px 0px" });
      so.observe(stage);
    } else load();
    var mv = stage.querySelector("model-viewer"), title = stage.querySelector(".viewer__title");
    stage.querySelectorAll(".tabs button").forEach(function (b) {
      b.addEventListener("click", function () {
        stage.querySelectorAll(".tabs button").forEach(function (x) { x.setAttribute("aria-selected", x === b ? "true" : "false"); });
        mv.setAttribute("src", b.dataset.src);
        mv.setAttribute("poster", b.dataset.poster || "");
        mv.setAttribute("alt", b.dataset.alt);
        mv.setAttribute("camera-orbit", b.dataset.orbit || "35deg 70deg auto");
        title.textContent = b.dataset.title;
        if (b.dataset.step) stage.querySelector(".viewer__dl").href = b.dataset.step;
      });
    });
  }

  // lightbox for any zoomable image
  var lb = document.createElement("div");
  lb.className = "lb"; lb.setAttribute("role", "dialog"); lb.setAttribute("aria-modal", "true");
  lb.innerHTML = '<figure style="margin:0"><img alt=""><p></p></figure>';
  document.body.appendChild(lb);
  var lbImg = lb.querySelector("img"), lbCap = lb.querySelector("p");
  document.querySelectorAll(".zoomable").forEach(function (img) {
    img.tabIndex = 0;
    var open = function () {
      lbImg.src = img.currentSrc || img.src; lbImg.alt = img.alt; lbCap.textContent = img.alt;
      lb.classList.add("is-open");
    };
    img.addEventListener("click", open);
    img.addEventListener("keydown", function (e) { if (e.key === "Enter") open(); });
  });
  var close = function () { lb.classList.remove("is-open"); };
  lb.addEventListener("click", close);
  addEventListener("keydown", function (e) { if (e.key === "Escape") close(); });
})();
