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
    if (window.aquaUnlock) window.aquaUnlock(true);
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

// ---------- Secret apps: Lap Timer and Terminal (unlocked by the Konami code) ----------
(function () {
  'use strict';
  var KEY = 'aqua-secrets-unlocked';
  var icons = document.querySelectorAll('.dock a.secret');
  var store = {
    get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} },
    del: function (k) { try { localStorage.removeItem(k); } catch (e) {} }
  };
  function show() { icons.forEach(function (a) { a.hidden = false; }); }
  window.aquaUnlock = function () { store.set(KEY, '1'); show(); };
  if (store.get(KEY) === '1') show();

  var opener = null;
  function openApp(name) {
    var el = document.getElementById('app-' + name);
    if (!el) return;
    opener = document.activeElement;
    el.hidden = false;
    document.body.style.overflow = 'hidden';
    if (name === 'race') race.start(); else term.focus();
  }
  function closeApps() {
    var any = false;
    ['race', 'term'].forEach(function (n) {
      var el = document.getElementById('app-' + n);
      if (el && !el.hidden) { el.hidden = true; any = true; }
    });
    if (!any) return;
    race.stop();
    document.body.style.overflow = '';
    if (opener && opener.focus) opener.focus();
  }
  icons.forEach(function (a) {
    a.addEventListener('click', function (e) { e.preventDefault(); openApp(a.getAttribute('data-app')); });
  });
  document.querySelectorAll('[data-app-close]').forEach(function (b) { b.addEventListener('click', closeApps); });
  document.querySelectorAll('.app-shade').forEach(function (sh) {
    sh.addEventListener('click', function (e) { if (e.target === sh) closeApps(); });
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeApps(); });

  // ---------- Lap Timer ----------
  var race = (function () {
    var cv = document.getElementById('race-canvas');
    if (!cv) return { start: function () {}, stop: function () {} };
    var g = cv.getContext('2d'), W = 640, H = 400, CX = 320, CY = 200;
    var OUT = { bx: 300, by: 185, r: 120 }, IN = { bx: 185, by: 70, r: 70 };
    var START_X = 320, BEST = 'aqua-best-lap';
    var keys = { up: false, down: false, left: false, right: false };
    var car, raf = 0, prev = 0, lapStart = 0, timing = false, checkpoint = false, last = null;
    var best = parseFloat(store.get(BEST)) || null;
    var elLap = document.getElementById('race-lap'), elLast = document.getElementById('race-last'), elBest = document.getElementById('race-best');

    function sdBox(x, y, b) { // signed distance to a rounded rectangle centred on the track
      var qx = Math.abs(x - CX) - b.bx + b.r, qy = Math.abs(y - CY) - b.by + b.r;
      return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - b.r;
    }
    function onTrack(x, y) { return sdBox(x, y, OUT) <= 0 && sdBox(x, y, IN) >= 0; }
    function fmt(t) {
      if (t == null) return '–';
      var m = Math.floor(t / 60), s = t - m * 60;
      return m + ':' + (s < 10 ? '0' : '') + s.toFixed(3);
    }
    function reset() {
      car = { x: 285, y: 327, a: 0, v: 0 };
      timing = false; checkpoint = false; elLap.textContent = fmt(0);
    }
    function rr(b) {
      var x = CX - b.bx, y = CY - b.by, w = b.bx * 2, h = b.by * 2, r = b.r;
      g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r);
      g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath();
    }
    function draw() {
      for (var i = 0; i < 16; i++) { g.fillStyle = i % 2 ? '#3f8f3b' : '#469a41'; g.fillRect(i * 40, 0, 40, H); }
      rr(OUT); g.fillStyle = '#5d6168'; g.fill();
      g.lineWidth = 6; g.setLineDash([14, 14]); g.strokeStyle = '#d93a32'; g.stroke();
      g.lineDashOffset = 14; g.strokeStyle = '#fff'; g.stroke(); g.setLineDash([]); g.lineDashOffset = 0;
      rr(IN); g.fillStyle = '#469a41'; g.fill();
      g.lineWidth = 6; g.setLineDash([14, 14]); g.strokeStyle = '#d93a32'; g.stroke();
      g.lineDashOffset = 14; g.strokeStyle = '#fff'; g.stroke(); g.setLineDash([]); g.lineDashOffset = 0;
      g.fillStyle = 'rgba(255,255,255,.85)'; g.font = 'bold 22px "Lucida Grande",Helvetica,Arial,sans-serif';
      g.textAlign = 'center'; g.fillText('RAMIRO RACEWAY', CX, CY + 8);
      var y0 = CY + IN.by, y1 = CY + OUT.by, sq = 6;
      for (var yy = y0, row = 0; yy < y1; yy += sq, row++)
        for (var c = 0; c < 2; c++) { g.fillStyle = (row + c) % 2 ? '#111' : '#fff'; g.fillRect(START_X - sq + c * sq, yy, sq, Math.min(sq, y1 - yy)); }
      g.save(); g.translate(car.x, car.y); g.rotate(car.a);
      g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect(-11, -5, 24, 14);
      var grad = g.createLinearGradient(0, -7, 0, 7);
      grad.addColorStop(0, '#9fd6ff'); grad.addColorStop(.5, '#2f86e8'); grad.addColorStop(1, '#1450b8');
      g.fillStyle = grad; g.beginPath(); g.moveTo(-12, -7); g.lineTo(9, -7); g.lineTo(13, 0); g.lineTo(9, 7); g.lineTo(-12, 7); g.closePath(); g.fill();
      g.fillStyle = '#0d1b2e'; g.fillRect(-2, -5, 6, 10);
      g.fillStyle = '#111'; [[-9, -9], [5, -9], [-9, 7], [5, 7]].forEach(function (w) { g.fillRect(w[0], w[1], 6, 2); });
      g.restore();
    }
    function step(dt) {
      var on = onTrack(car.x, car.y), max = on ? 260 : 90;
      if (keys.up) car.v += 230 * dt;
      if (keys.down) car.v -= (car.v > 0 ? 380 : 120) * dt;
      car.v -= car.v * (on ? 0.6 : 3.2) * dt;
      car.v = Math.max(-70, Math.min(max, car.v));
      var turn = (keys.left ? -1 : 0) + (keys.right ? 1 : 0);
      car.a += turn * 2.9 * dt * Math.max(-1, Math.min(1, car.v / 120));
      var ox = car.x;
      car.x = Math.max(6, Math.min(W - 6, car.x + Math.cos(car.a) * car.v * dt));
      car.y = Math.max(6, Math.min(H - 6, car.y + Math.sin(car.a) * car.v * dt));
      if (car.y < CY - IN.by) checkpoint = true;
      var crossed = ox < START_X && car.x >= START_X && car.y > CY + IN.by && car.y < CY + OUT.by;
      if (crossed) {
        var now = performance.now();
        if (timing && checkpoint) {
          last = (now - lapStart) / 1000; elLast.textContent = fmt(last);
          if (best == null || last < best) { best = last; store.set(BEST, String(best)); elBest.textContent = fmt(best) + ' ★'; }
        }
        timing = true; checkpoint = false; lapStart = now;
      }
      if (timing) elLap.textContent = fmt((performance.now() - lapStart) / 1000);
    }
    function frame(t) {
      var dt = Math.min(0.05, (t - prev) / 1000 || 0); prev = t;
      step(dt); draw(); raf = requestAnimationFrame(frame);
    }
    var map = { arrowup: 'up', w: 'up', arrowdown: 'down', s: 'down', arrowleft: 'left', a: 'left', arrowright: 'right', d: 'right' };
    function onKey(e) {
      if (!raf) return;
      var k = map[(e.key || '').toLowerCase()];
      if (!k) return;
      e.preventDefault(); keys[k] = e.type === 'keydown';
    }
    document.addEventListener('keydown', onKey); document.addEventListener('keyup', onKey);
    document.querySelectorAll('.race-pad [data-key]').forEach(function (b) {
      var k = b.getAttribute('data-key');
      function down(e) { e.preventDefault(); keys[k] = true; b.classList.add('held'); if (b.setPointerCapture) b.setPointerCapture(e.pointerId); }
      function up() { keys[k] = false; b.classList.remove('held'); }
      b.addEventListener('pointerdown', down);
      ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(function (ev) { b.addEventListener(ev, up); });
      b.addEventListener('contextmenu', function (e) { e.preventDefault(); });
    });
    document.getElementById('race-reset').addEventListener('click', function () {
      best = null; store.del(BEST); elBest.textContent = fmt(null);
    });
    elBest.textContent = fmt(best);
    reset(); draw();
    return {
      start: function () { reset(); prev = performance.now(); if (!raf) raf = requestAnimationFrame(frame); },
      stop: function () { cancelAnimationFrame(raf); raf = 0; for (var k in keys) keys[k] = false; }
    };
  })();

  // ---------- Terminal ----------
  var term = (function () {
    var out = document.getElementById('term-out'), form = document.getElementById('term-form'),
        input = document.getElementById('term-in'), screen = document.getElementById('term-screen');
    if (!out) return { focus: function () {} };
    var history = [], hi = 0;
    function esc(t) { return t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
    function print(html, cls) {
      var p = document.createElement('pre'); if (cls) p.className = cls; p.innerHTML = html; out.appendChild(p);
      screen.scrollTop = screen.scrollHeight;
    }
    var R = 'Ramiro_Cavazos_Resume.pdf';
    var C = {
      help: function () { return 'Commands:\n  whoami       who is this\n  about        the short version\n  resume       open my résumé (PDF)\n  projects     things I have built\n  experience   where I have worked\n  leadership   organizations I lead\n  skills       tools and languages\n  education    school\n  contact      how to reach me\n  open <name>  open a project: via, apig, vibra\n  date         today\'s date\n  clear        clear the screen\n  exit         close Terminal'; },
      whoami: function () { return 'Ramiro Cavazos\nBusiness Analytics · UTSA · Class of 2027\nSan Antonio, Texas'; },
      about: function () { return 'I build analytics products and lead the teams around them.\n\nCivic technology, healthcare data and student leadership. Seeking a Summer 2027\ninternship in real estate, operations, strategy, product and project management,\nor analytics.'; },
      resume: function () { window.open(R, '_blank', 'noopener'); return 'Opening <a href="' + R + '" target="_blank" rel="noopener">' + R + '</a> …'; },
      projects: function () { return 'Route Planner AI Platform   VIA route planners: 4 hrs → 5 min data retrieval\nAPIG Airbnb Dashboard       16 years of Austin short-term rental data, shown to JLL\nVibra AI Platform           Built in 24 hours at the HSI Battle of the Brains\n\nType "open via", "open apig" or "open vibra" for details.'; },
      experience: function () { return 'Better Futures Institute       Civic Tech Scholar             June 2026 – Present\nUniversity Health              Health Information Systems Intern   Feb – May 2025'; },
      leadership: function () { return 'Business Student Council at UTSA             President & CEO   Dec 2025 – Present\nNational Hispanic Institute at San Antonio   College Staff     Sep 2024 – Present'; },
      skills: function () { return 'Agile · SCRUM · Python · C · R · SQL · PostgreSQL · MongoDB · PyTorch · TensorFlow\nTableau · Microsoft Office 365 · Google Suite · Autodesk Fusion 360'; },
      education: function () { return 'University of Texas at San Antonio\nBBA in Business Analytics, expected Fall 2027'; },
      contact: function () { return 'Email     <a href="mailto:rcavazos2005@gmail.com">rcavazos2005@gmail.com</a>\nLinkedIn  <a href="https://www.linkedin.com/in/ramiro-cavazos/" target="_blank" rel="noopener">linkedin.com/in/ramiro-cavazos</a>\nGitHub    <a href="https://github.com/therocketter5" target="_blank" rel="noopener">github.com/therocketter5</a>'; },
      date: function () { return new Date().toString(); },
      ls: function () { return 'Projects/  Experience/  Leadership/  ' + R; },
      pwd: function () { return '/Users/ramiro'; },
      sudo: function () { return 'ramiro is not in the sudoers file. This incident will be reported.'; },
      konami: function () { return '↑ ↑ ↓ ↓ ← → ← → B A  …you already found it.'; },
      exit: function () { setTimeout(closeApps, 150); return 'logout'; }
    };
    C.cv = C.resume; C.man = C.help; C['?'] = C.help;
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var line = input.value.trim(); input.value = '';
      print('ramiro@aqua:~$ ' + esc(line), 'cmd');
      if (!line) return;
      history.push(line); hi = history.length;
      var parts = line.split(/\s+/), cmd = parts[0].toLowerCase();
      if (cmd === 'clear') { out.innerHTML = ''; return; }
      if (cmd === 'open' || cmd === 'cd') {
        var p = (parts[1] || '').toLowerCase().replace(/\/$/, '');
        if (['via', 'apig', 'vibra'].indexOf(p) > -1) { closeApps(); location.hash = p; return; }
        if (p === 'resume' || p === R.toLowerCase()) { print(C.resume()); return; }
        print(esc(cmd + ': ' + (parts[1] || '') + ': No such file or directory') + '\nTry: open via, open apig, open vibra'); return;
      }
      if (cmd === 'echo') { print(esc(parts.slice(1).join(' '))); return; }
      print(C[cmd] ? C[cmd]() : esc('-bash: ' + cmd + ': command not found') + '\nType "help" to see what I can do.');
    });
    input.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowUp' && hi > 0) { e.preventDefault(); input.value = history[--hi]; }
      else if (e.key === 'ArrowDown') { e.preventDefault(); hi = Math.min(history.length, hi + 1); input.value = history[hi] || ''; }
      if (e.key === 'Escape') { closeApps(); return; }
      e.stopPropagation(); // keep typing from triggering the Konami listener
    });
    screen.addEventListener('click', function () { input.focus(); });
    print('Last login: ' + new Date().toDateString() + ' on ttys000\nWelcome to Ramiro\'s Terminal. Type "help" to get started.');
    return { focus: function () { setTimeout(function () { input.focus(); }, 30); } };
  })();
})();
