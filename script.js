// Small helpers for the Aqua portfolio: menu-bar clock, section highlighting
// in the segmented control, and project windows opened by #via, #apig, #vibra.
(function () {
  'use strict';

  // Menu-bar clock, e.g. "Sat 3:42 PM"
  var clock = document.getElementById('clock');
  function tick() {
    if (!clock) return;
    var d = new Date();
    clock.textContent = d.toLocaleDateString(undefined, { weekday: 'short' }) + ' ' +
      d.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });
  }
  tick();
  setInterval(tick, 15000);

  // Project windows
  var views = { via: 'view-via', apig: 'view-apig', vibra: 'view-vibra' };
  var lastFocus = null;

  function closeAll() {
    Object.keys(views).forEach(function (k) {
      var el = document.getElementById(views[k]);
      if (el) el.hidden = true;
    });
    document.body.style.overflow = '';
  }

  function route() {
    var id = location.hash.slice(1);
    closeAll();
    if (views[id]) {
      var shade = document.getElementById(views[id]);
      lastFocus = document.activeElement;
      shade.hidden = false;
      document.body.style.overflow = 'hidden';
      var h = shade.querySelector('h1');
      if (h) h.focus();
      shade.querySelectorAll('.fill').forEach(function (f) {
        // restart the bar animation each time the window opens
        f.style.animation = 'none'; void f.offsetWidth; f.style.animation = '';
      });
    } else if (lastFocus && lastFocus.focus) {
      lastFocus.focus();
      lastFocus = null;
    }
  }

  function closeToProjects() {
    if (views[location.hash.slice(1)]) location.hash = 'projects';
  }

  document.addEventListener('click', function (e) {
    if (e.target.closest('[data-close]')) { e.preventDefault(); closeToProjects(); return; }
    if (e.target.classList && e.target.classList.contains('shade')) closeToProjects();
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') closeToProjects();
  });
  window.addEventListener('hashchange', route);
  route();

  // Highlight the segment for the section in view
  var segs = Array.prototype.slice.call(document.querySelectorAll('.segs a'));
  var sections = segs.map(function (a) { return document.querySelector(a.getAttribute('href')); });
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        segs.forEach(function (a) {
          a.classList.toggle('on', a.getAttribute('href') === '#' + en.target.id);
        });
      });
    }, { rootMargin: '-40% 0px -55% 0px' });
    sections.forEach(function (s) { if (s) io.observe(s); });
  }
})();
