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

// ---------- Easter eggs ----------
(function () {
  'use strict';

  // A short, home-made startup chord (Web Audio; no recorded sounds)
  var ctx = null;
  function chime() {
    try {
      ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
      if (ctx.state === 'suspended') ctx.resume();
      var now = ctx.currentTime;
      var master = ctx.createGain();
      master.gain.setValueAtTime(0.0001, now);
      master.gain.exponentialRampToValueAtTime(0.22, now + 0.08);
      master.gain.exponentialRampToValueAtTime(0.0001, now + 2.6);
      master.connect(ctx.destination);
      [261.63, 329.63, 392.0, 523.25, 659.25].forEach(function (f, i) {
        var o = ctx.createOscillator(), g = ctx.createGain();
        o.type = i % 2 ? 'sine' : 'triangle';
        o.frequency.setValueAtTime(f, now);
        o.detune.setValueAtTime((i - 2) * 3, now);
        g.gain.setValueAtTime(0.0001, now);
        g.gain.exponentialRampToValueAtTime(0.5 / (i + 1), now + 0.04 + i * 0.03);
        g.gain.exponentialRampToValueAtTime(0.0001, now + 2.5);
        o.connect(g); g.connect(master);
        o.start(now); o.stop(now + 2.7);
      });
    } catch (e) { /* no audio available: the Dock still spins */ }
  }

  // 1. Konami code: up up down down left right left right B A
  var dock = document.querySelector('.dock');
  var seq = ['arrowup', 'arrowup', 'arrowdown', 'arrowdown', 'arrowleft', 'arrowright', 'arrowleft', 'arrowright', 'b', 'a'];
  var pos = 0;
  function konami() {
    chime();
    if (!dock) return;
    dock.classList.remove('konami'); void dock.offsetWidth; dock.classList.add('konami');
    setTimeout(function () { dock.classList.remove('konami'); }, 1800);
  }
  document.addEventListener('keydown', function (e) {
    var t = e.target;
    if (t && (t.isContentEditable || /^(input|textarea|select)$/i.test(t.tagName))) return;
    var k = (e.key || '').toLowerCase();
    if (k === seq[pos]) { pos++; if (pos === seq.length) { pos = 0; konami(); } }
    else pos = (k === seq[0]) ? 1 : 0;
  });

  // On phones: swipe up, up, down, down, left, right, left, right, then tap twice
  var sx = 0, sy = 0, swipes = [], taps = 0, last = 0;
  var swipeSeq = ['u', 'u', 'd', 'd', 'l', 'r', 'l', 'r'];
  document.addEventListener('touchstart', function (e) {
    var p = e.changedTouches[0]; sx = p.clientX; sy = p.clientY;
  }, { passive: true });
  document.addEventListener('touchend', function (e) {
    var p = e.changedTouches[0], dx = p.clientX - sx, dy = p.clientY - sy, now = Date.now();
    if (now - last > 2500) { swipes = []; taps = 0; }
    last = now;
    if (Math.max(Math.abs(dx), Math.abs(dy)) < 30) {
      if (swipes.length === swipeSeq.length && ++taps === 2) { swipes = []; taps = 0; konami(); }
      return;
    }
    var dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'r' : 'l') : (dy > 0 ? 'd' : 'u');
    if (swipes.length < swipeSeq.length && dir === swipeSeq[swipes.length]) swipes.push(dir);
    else swipes = dir === 'u' ? ['u'] : [];
    taps = 0;
  }, { passive: true });

  // 2. Spinning beach ball: click the water drop 7 times quickly
  var drop = document.getElementById('drop');
  var ball = document.getElementById('beachball');
  var alertBox = document.getElementById('alert');
  var ok = document.getElementById('alert-ok');
  var clicks = [], busy = false, mx = innerWidth / 2, my = innerHeight / 2;
  document.addEventListener('pointermove', function (e) {
    mx = e.clientX; my = e.clientY;
    if (busy && ball) { ball.style.left = mx + 'px'; ball.style.top = my + 'px'; }
  });
  function closeAlert() {
    if (!alertBox || alertBox.hidden) return;
    alertBox.hidden = true;
    if (drop) drop.focus();
  }
  if (drop && ball && alertBox) {
    drop.addEventListener('click', function (e) {
      if (busy) return;
      var now = Date.now();
      clicks = clicks.filter(function (t) { return now - t < 2000; });
      clicks.push(now);
      if (clicks.length < 7) return;
      clicks = []; busy = true;
      ball.style.left = (e.clientX || mx) + 'px'; ball.style.top = (e.clientY || my) + 'px';
      ball.hidden = false; document.body.classList.add('waiting');
      setTimeout(function () {
        ball.hidden = true; document.body.classList.remove('waiting'); busy = false;
        alertBox.hidden = false; ok.focus();
      }, 2600);
    });
    ok.addEventListener('click', closeAlert);
    alertBox.addEventListener('click', function (e) { if (e.target === alertBox) closeAlert(); });
    document.addEventListener('keydown', function (e) {
      if (!alertBox.hidden && (e.key === 'Escape' || e.key === 'Enter')) { e.preventDefault(); closeAlert(); }
    });
  }
})();
