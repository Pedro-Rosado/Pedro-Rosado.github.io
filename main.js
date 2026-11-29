/* ------------------------------------------------------------------
   main.js: small progressive enhancements, no dependencies.
   The page is fully readable without this file; it only adds motion.
------------------------------------------------------------------- */
(function () {
  "use strict";

  // Respect users who asked the OS for less motion
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Tell the CSS that JS is running, so hidden-until-revealed styles apply
  document.documentElement.classList.add("js");

  /* --------------------------------------------------------------
     1. Reveal elements as they scroll into view
  -------------------------------------------------------------- */
  var revealables = document.querySelectorAll(".reveal");

  if (reduceMotion || !("IntersectionObserver" in window)) {
    // No animation: show everything immediately
    revealables.forEach(function (el) { el.classList.add("is-visible"); });
  } else {
    var revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        revealObserver.unobserve(entry.target); // reveal once only
      });
    }, { threshold: 0.15, rootMargin: "0px 0px -40px 0px" });

    revealables.forEach(function (el) { revealObserver.observe(el); });
  }

  /* --------------------------------------------------------------
     2. Count the headline numbers up from zero
  -------------------------------------------------------------- */
  var formatter = new Intl.NumberFormat("en-GB");

  function countUp(el) {
    var target = Number(el.getAttribute("data-target"));
    var duration = 1400; // ms
    var start = null;

    function step(timestamp) {
      if (start === null) start = timestamp;
      var progress = Math.min((timestamp - start) / duration, 1);
      var eased = 1 - Math.pow(1 - progress, 3); // ease-out cubic
      el.textContent = formatter.format(Math.round(target * eased));
      if (progress < 1) window.requestAnimationFrame(step);
    }
    window.requestAnimationFrame(step);
  }

  if (!reduceMotion && "IntersectionObserver" in window) {
    var countObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        countUp(entry.target);
        countObserver.unobserve(entry.target);
      });
    }, { threshold: 0.6 });

    document.querySelectorAll(".count").forEach(function (el) {
      countObserver.observe(el);
    });
  }

  /* --------------------------------------------------------------
     3. Reading progress bar and highlighted section in the nav
  -------------------------------------------------------------- */
  var bar = document.querySelector(".progress span");
  var header = document.querySelector(".site-header");
  var navLinks = document.querySelectorAll(".nav ul a");
  var sections = Array.prototype.map.call(navLinks, function (a) {
    return document.querySelector(a.getAttribute("href"));
  });
  var ticking = false;

  function onScroll() {
    var doc = document.documentElement;
    var scrolled = doc.scrollTop;
    var max = doc.scrollHeight - doc.clientHeight;

    // Progress bar width as a share of the page scrolled
    if (bar) bar.style.transform = "scaleX(" + (max > 0 ? scrolled / max : 0) + ")";

    // Shadow under the sticky header once the page has moved
    header.classList.toggle("is-scrolled", scrolled > 8);

    // The current section is the last one whose top passed 40% of the viewport
    var current = -1;
    sections.forEach(function (sec, i) {
      if (sec && sec.getBoundingClientRect().top < window.innerHeight * 0.4) current = i;
    });
    navLinks.forEach(function (a, i) { a.classList.toggle("is-current", i === current); });

    ticking = false;
  }

  window.addEventListener("scroll", function () {
    if (!ticking) { window.requestAnimationFrame(onScroll); ticking = true; }
  }, { passive: true });
  onScroll();

  /* --------------------------------------------------------------
     4. Filter the tools grid by category
  -------------------------------------------------------------- */
  var chips = document.querySelectorAll(".chip");
  var tools = document.querySelectorAll(".tool");

  chips.forEach(function (chip) {
    chip.addEventListener("click", function () {
      var filter = chip.getAttribute("data-filter");

      chips.forEach(function (c) {
        var active = c === chip;
        c.classList.toggle("is-active", active);
        c.setAttribute("aria-pressed", String(active));
      });

      tools.forEach(function (tool) {
        var match = filter === "all" || tool.getAttribute("data-cat") === filter;
        tool.classList.toggle("is-dimmed", !match);
      });
    });
  });

  /* --------------------------------------------------------------
     5. Tool tiles: a soft glow that follows the pointer
  -------------------------------------------------------------- */
  tools.forEach(function (tool) {
    tool.addEventListener("pointermove", function (e) {
      var r = tool.getBoundingClientRect();
      tool.style.setProperty("--mx", (e.clientX - r.left) + "px");
      tool.style.setProperty("--my", (e.clientY - r.top) + "px");
    });
  });
})();
