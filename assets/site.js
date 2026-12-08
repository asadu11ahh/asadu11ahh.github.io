/* Small and dependency-free: the FEA slider, a video that plays only while on
   screen, the 3D viewer tabs and a lightbox. model-viewer (Google's web
   component) is loaded only once the 3D section is close, so the page stays light. */
(function () {
  "use strict";
  var reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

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
