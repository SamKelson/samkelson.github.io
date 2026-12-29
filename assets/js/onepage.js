// Home page: plays the background video by scroll position and highlights
// the current section in the sidebar.
(function () {
  "use strict";

  // --- Background: the top of the page is the first frame, the bottom the last.
  var video = document.querySelector(".op-background video");
  var reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  var saveData = navigator.connection && navigator.connection.saveData;

  function scrollProgress() {
    var range = document.documentElement.scrollHeight - window.innerHeight;
    return range > 0 ? Math.min(1, Math.max(0, window.scrollY / range)) : 0;
  }

  function startScrubbing() {
    var shown = -1; // time currently on screen
    var position = null; // eased time
    var running = false;

    function step() {
      if (reducedMotion.matches) { running = false; return; }
      // On a short page, go only part of the way round instead of racing.
      var range = document.documentElement.scrollHeight - window.innerHeight;
      var share = Math.min(1, range / (1.5 * window.innerHeight));
      var target = scrollProgress() * share * Math.max(0, video.duration - 0.05);
      if (position === null) position = target;
      position += (target - position) * 0.15;
      if (Math.abs(target - position) < 0.01) position = target;
      // Wait for the previous seek, so fast scrolling never builds up a queue.
      if (!video.seeking && Math.abs(position - shown) > 0.015) {
        shown = position;
        video.currentTime = position;
      }
      if (position !== target || Math.abs(position - shown) > 0.015) {
        requestAnimationFrame(step);
      } else {
        running = false;
      }
    }

    function wake() {
      if (!running) { running = true; requestAnimationFrame(step); }
    }

    window.addEventListener("scroll", wake, { passive: true });
    window.addEventListener("resize", wake);
    wake();
  }

  if (video && !reducedMotion.matches && !saveData) {
    // Load the whole file first: seeking then works on any server.
    var phone = window.matchMedia("(max-width: 820px)").matches;
    fetch(phone ? video.dataset.srcSmall : video.dataset.src)
      .then(function (response) {
        if (!response.ok) throw new Error("Background video: " + response.status);
        return response.blob();
      })
      .then(function (blob) {
        video.addEventListener("loadeddata", function () {
          // iOS only draws frames after playback has started once.
          var playing = video.play();
          var ready = function () { video.pause(); startScrubbing(); };
          if (playing) playing.then(ready, ready); else ready();
        }, { once: true });
        video.preload = "auto";
        video.src = URL.createObjectURL(blob);
        video.load();
      })
      .catch(function (error) { console.warn(error); }); // the still image stays
  }

  // --- Sidebar: highlight the section being read.
  var links = Array.prototype.slice.call(document.querySelectorAll(".op-nav a"));
  var sections = links.map(function (a) {
    return document.getElementById(decodeURIComponent(a.hash.slice(1)));
  });
  var onHomePage = sections.some(Boolean);
  var current = -1;

  function highlight() {
    var line = window.innerHeight * 0.4;
    var active = 0;
    sections.forEach(function (section, i) {
      if (section && section.getBoundingClientRect().top <= line) active = i;
    });
    if (scrollProgress() > 0.99) active = links.length - 1;
    if (active === current) return;
    current = active;
    links.forEach(function (a, i) {
      if (i === active) a.setAttribute("aria-current", "true");
      else a.removeAttribute("aria-current");
    });
    var nav = links[active].parentElement; // sideways-scrolling bar on phones
    nav.scrollTo({ left: links[active].offsetLeft - nav.clientWidth / 2 + links[active].offsetWidth / 2 });
  }

  if (onHomePage) {
    window.addEventListener("scroll", highlight, { passive: true });
    window.addEventListener("resize", highlight);
    highlight();
  }
})();
