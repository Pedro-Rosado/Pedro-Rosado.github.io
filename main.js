/* ------------------------------------------------------------------
   main.js: small progressive enhancements, no dependencies.
   (The "js" class on <html> is set inline in <head> to avoid a flash.)
   The page is fully readable without this file; it only adds motion.
------------------------------------------------------------------- */
(function () {
  "use strict";

  // Respect users who asked the OS for less motion
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;


  /* --------------------------------------------------------------
     1. Reveal elements as they scroll into view
  -------------------------------------------------------------- */
  // Content visible at load stays visible: only elements that start
  // below the fold are marked "pending" and fade up when they arrive.
  var revealables = document.querySelectorAll(".reveal");

  if (!reduceMotion && "IntersectionObserver" in window) {
    var revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.remove("is-pending");
        revealObserver.unobserve(entry.target); // reveal once only
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });

    revealables.forEach(function (el) {
      if (el.getBoundingClientRect().top > window.innerHeight) {
        el.classList.add("is-pending");
        revealObserver.observe(el);
      }
    });
  }

  /* --------------------------------------------------------------
     2. Reading progress bar and highlighted section in the nav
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
     3. Filter the tools grid by category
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
     4. Tool tiles: a soft glow that follows the pointer
  -------------------------------------------------------------- */
  tools.forEach(function (tool) {
    tool.addEventListener("pointermove", function (e) {
      var r = tool.getBoundingClientRect();
      tool.style.setProperty("--mx", (e.clientX - r.left) + "px");
      tool.style.setProperty("--my", (e.clientY - r.top) + "px");
    });
  });
  /* --------------------------------------------------------------
     5. Phone menu: opens a panel with the section links
  -------------------------------------------------------------- */
  var menuButton = document.querySelector(".nav-menu");

  function setMenu(open) {
    header.classList.toggle("menu-open", open);
    menuButton.setAttribute("aria-expanded", String(open));
    menuButton.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  }

  if (menuButton) {
    menuButton.addEventListener("click", function () {
      setMenu(!header.classList.contains("menu-open"));
    });
    // Close after choosing a section, on Escape, or when tapping outside
    navLinks.forEach(function (a) { a.addEventListener("click", function () { setMenu(false); }); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") setMenu(false); });
    document.addEventListener("click", function (e) {
      if (!header.contains(e.target)) setMenu(false);
    });
  }

  /* --------------------------------------------------------------
     6. Collapsible projects
     Collapsed bodies are made `inert`, so hidden links cannot be
     reached with the keyboard or read by screen readers.
  -------------------------------------------------------------- */
  var projects = document.querySelectorAll(".project");
  var expandAll = document.querySelector(".expand-all");

  function setOpen(project, open) {
    var button = project.querySelector(".toggle");
    var body = project.querySelector(".project-body");
    project.classList.toggle("is-open", open);
    var title = project.querySelector("h3").textContent;
    button.setAttribute("aria-expanded", String(open));
    button.setAttribute("aria-label", (open ? "Hide details: " : "Show details: ") + title);
    if (open) body.removeAttribute("inert"); else body.setAttribute("inert", "");
  }

  function syncExpandAll() {
    // The global button reflects whether every project is open
    var allOpen = Array.prototype.every.call(projects, function (p) {
      return p.classList.contains("is-open");
    });
    expandAll.textContent = allOpen ? "Collapse all" : "Expand all";
    expandAll.setAttribute("data-expanded", String(allOpen));
  }

  projects.forEach(function (project) {
    setOpen(project, false); // start collapsed
    // The whole header is a click target (the round button inside it is
    // the keyboard-accessible control; its click bubbles up to here).
    project.querySelector(".project-head").addEventListener("click", function (e) {
      if (e.target.closest("a")) return; // let links behave normally
      setOpen(project, !project.classList.contains("is-open"));
      syncExpandAll();
    });
  });

  if (expandAll) {
    expandAll.addEventListener("click", function () {
      var open = expandAll.getAttribute("data-expanded") !== "true";
      projects.forEach(function (p) { setOpen(p, open); });
      syncExpandAll();
    });
  }

  /* --------------------------------------------------------------
     7. Film: large play button first, native controls once it runs
  -------------------------------------------------------------- */
  var film = document.querySelector(".film-frame video");
  var filmPlay = document.querySelector(".film-play");
  if (film && filmPlay) {
    film.controls = false;
    filmPlay.hidden = false;
    var showControls = function () { film.controls = true; filmPlay.hidden = true; };
    filmPlay.addEventListener("click", function () {
      showControls();
      film.focus();
      var started = film.play();
      if (started) started.catch(function () {}); // blocked: the native controls are there
    });
    // Back to the poster at the end, ready to play again
    film.addEventListener("ended", function () {
      if (document.fullscreenElement) return;
      film.load();
      film.controls = false;
      filmPlay.hidden = false;
    });
  }
})();
