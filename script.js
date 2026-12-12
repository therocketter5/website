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
    var g = cv.getContext('2d'), W = 640, H = 400;
    var BEST = 'aqua-best-lap', BEST_S = 'aqua-best-sectors';
    /*SIM-START*/
    // Ramiro Raceway: an original Texas circuit with a nod to the Austin track's shape:
    // a climb to a tight Turn 1, quick esses, a hairpin, a long back straight and a stadium section.
    var CP = [[90,330],[90,210],[92,95],[104,46],[132,40],[150,72],[160,110],[198,124],[238,102],[278,124],[318,100],[358,118],[400,94],[452,70],[520,58],[582,72],[608,108],[590,142],[540,154],[420,168],[270,186],[232,206],[236,252],[272,272],[296,312],[344,330],[396,298],[440,286],[478,312],[478,352],[440,374],[330,376],[210,368],[150,374],[106,362]];
    var HALF = 13, RUNOFF = 24, STEP = 2;
    function buildTrack(cp) {
      var pts = [], n = cp.length, i, t;
      for (i = 0; i < n; i++) {
        var p0 = cp[(i - 1 + n) % n], p1 = cp[i], p2 = cp[(i + 1) % n], p3 = cp[(i + 2) % n];
        for (t = 0; t < 1; t += 0.02) {
          var t2 = t * t, t3 = t2 * t, q = [];
          for (var k = 0; k < 2; k++) q.push(0.5 * (2 * p1[k] + (p2[k] - p0[k]) * t + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * t2 + (3 * p1[k] - p0[k] - 3 * p2[k] + p3[k]) * t3));
          pts.push(q);
        }
      }
      var out = [pts[0]], acc = 0;
      for (i = 1; i <= pts.length; i++) {
        var a = pts[i - 1], b = pts[i % pts.length], d = Math.hypot(b[0] - a[0], b[1] - a[1]);
        while (acc + d >= STEP) { var f = (STEP - acc) / d; a = [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]; out.push(a); d = Math.hypot(b[0] - a[0], b[1] - a[1]); acc = 0; }
        acc += d;
      }
      return out;
    }
    var T = buildTrack(CP), N = T.length;
    function nearest(x, y, from, span) {
      var best = 0, bd = Infinity, i, j, d;
      if (from == null) { for (i = 0; i < N; i++) { d = (T[i][0] - x) * (T[i][0] - x) + (T[i][1] - y) * (T[i][1] - y); if (d < bd) { bd = d; best = i; } } }
      else { for (j = -span; j <= span; j++) { i = (from + j + N) % N; d = (T[i][0] - x) * (T[i][0] - x) + (T[i][1] - y) * (T[i][1] - y); if (d < bd) { bd = d; best = i; } } }
      return { i: best, d: Math.sqrt(bd) };
    }
    (function () { var s = nearest(90, 262).i; T = T.slice(s).concat(T.slice(0, s)); })(); // finish line on the main straight
    function idxAt(x, y) { return nearest(x, y).i; }
    var S1 = idxAt(452, 72), S2 = idxAt(300, 316), DRS_A = idxAt(560, 150), DRS_B = idxAt(300, 183);
    var curve = T.map(function (p, i) { // corner radius at each sample, for kerbs
      var a = T[(i - 6 + N) % N], c = T[(i + 6) % N];
      var ab = Math.hypot(p[0] - a[0], p[1] - a[1]), bc = Math.hypot(c[0] - p[0], c[1] - p[1]), ac = Math.hypot(c[0] - a[0], c[1] - a[1]);
      var cr = Math.abs((p[0] - a[0]) * (c[1] - a[1]) - (p[1] - a[1]) * (c[0] - a[0]));
      return ab * bc * ac / (2 * cr + 1e-9);
    });
    function heading(i) { var a = T[(i - 2 + N) % N], b = T[(i + 2) % N]; return Math.atan2(b[1] - a[1], b[0] - a[0]); }
    function newCar() { var i = N - 22; return { x: T[i][0], y: T[i][1], a: heading(i), v: 0, idx: i, surf: 'track', drs: false }; }
    // One physics step. keys: {up, down, left, right}. Returns events for timing.
    function simStep(car, keys, dt, drsWanted) {
      var near = nearest(car.x, car.y, car.idx, 30);
      if (near.d > 50) near = nearest(car.x, car.y);
      var prevIdx = car.idx; car.idx = near.i;
      car.surf = near.d <= HALF ? 'track' : near.d <= RUNOFF ? 'runoff' : 'grass';
      var inZone = car.idx >= DRS_A && car.idx <= DRS_B && car.surf === 'track';
      if (!inZone || keys.down) car.drs = false; else if (drsWanted) car.drs = true;
      car.drsReady = inZone;
      var top = car.surf === 'track' ? (car.drs ? 336 : 300) : car.surf === 'runoff' ? 150 : 70;
      if (keys.up) car.v += (car.v < 120 ? 300 : 210) * dt;
      if (keys.down) car.v -= (car.v > 0 ? 560 : 120) * dt;
      car.v -= car.v * (car.surf === 'track' ? 0.25 : car.surf === 'runoff' ? 1.6 : 3.6) * dt;
      if (car.v > top) car.v = Math.max(top, car.v - 500 * dt);
      car.v = Math.max(-60, car.v);
      var turn = (keys.left ? -1 : 0) + (keys.right ? 1 : 0);
      var av = Math.abs(car.v), grip = Math.min(1, av / 55) * (1 - 0.5 * Math.min(1, av / 300));
      car.a += turn * 3.1 * grip * dt * (car.v < 0 ? -1 : 1);
      car.x = Math.max(4, Math.min(W - 4, car.x + Math.cos(car.a) * car.v * dt));
      car.y = Math.max(4, Math.min(H - 4, car.y + Math.sin(car.a) * car.v * dt));
      var fwd = (car.idx - prevIdx + N) % N, ev = null;
      if (fwd > 0 && fwd < N / 2) { // moved forward
        if (prevIdx < S1 && car.idx >= S1) ev = 's1';
        else if (prevIdx < S2 && car.idx >= S2) ev = 's2';
        else if (prevIdx > N - 60 && car.idx < 60) ev = 'line';
      }
      return ev;
    }
    /*SIM-END*/

    var keys = { up: false, down: false, left: false, right: false }, drsWanted = false;
    var car, raf = 0, prev = 0, phase = 'idle', phaseT = 0, outAt = 0, lights = 0;
    var lapStart = 0, secStart = 0, secs = [], passed = { s1: false, s2: false }, lapClean = true;
    var best = parseFloat(store.get(BEST)) || null, bestS = [null, null, null], sessS = [null, null, null], sessBest = null;
    try { var bs = JSON.parse(store.get(BEST_S) || 'null'); if (bs && bs.length === 3) bestS = bs; } catch (e) {}
    var flash = null, simT = 0;
    var el = function (id) { return document.getElementById(id); };
    var elLap = el('race-lap'), elLast = el('race-last'), elBest = el('race-best'), elSpd = el('race-speed'), elDrs = el('race-drs');
    var elS = [el('race-s1'), el('race-s2'), el('race-s3')];

    function fmt(t) {
      if (t == null) return '–';
      var m = Math.floor(t / 60), s = t - m * 60;
      return m + ':' + (s < 10 ? '0' : '') + s.toFixed(3);
    }
    function setSector(k, t, cls) { elS[k].textContent = t == null ? '–' : t.toFixed(3); elS[k].className = 'sector' + (cls ? ' ' + cls : ''); }
    function grade(k, t) {
      var cls = 'yellow';
      if (bestS[k] == null || t < bestS[k]) { cls = 'purple'; bestS[k] = t; store.set(BEST_S, JSON.stringify(bestS)); }
      else if (sessS[k] == null || t < sessS[k]) cls = 'green';
      if (sessS[k] == null || t < sessS[k]) sessS[k] = t;
      return cls;
    }
    function reset() {
      car = newCar(); phase = 'lights'; phaseT = 0; lights = 0; outAt = 3.5 + 0.3 + Math.random() * 1.2;
      secs = []; passed = { s1: false, s2: false }; flash = null; drsWanted = false;
      elLap.textContent = fmt(0); for (var k = 0; k < 3; k++) setSector(k, null);
    }

    // ---------- drawing ----------
    function path(from, to) {
      g.beginPath();
      for (var i = from; i <= to; i++) { var p = T[(i + N) % N]; if (i === from) g.moveTo(p[0], p[1]); else g.lineTo(p[0], p[1]); }
    }
    function loop() { path(0, N); g.closePath(); }
    var bg = document.createElement('canvas'); bg.width = W; bg.height = H;
    (function paintTrack() {
      var g0 = g; g = bg.getContext('2d');
      for (var i = 0; i < 16; i++) { g.fillStyle = i % 2 ? '#3f8f3b' : '#469a41'; g.fillRect(i * 40, 0, 40, H); }
      g.lineJoin = g.lineCap = 'round';
      // striped asphalt run-off in Aqua blue and red
      loop(); g.lineWidth = RUNOFF * 2; g.strokeStyle = '#2f6fd6'; g.stroke();
      g.setLineDash([10, 10]); g.strokeStyle = '#c8433b'; g.lineWidth = RUNOFF * 2 - 10; g.stroke(); g.setLineDash([]);
      loop(); g.lineWidth = RUNOFF * 2 - 18; g.strokeStyle = '#2f6fd6'; g.stroke();
      loop(); g.lineWidth = HALF * 2 + 3; g.strokeStyle = '#f4f4f4'; g.stroke();
      // red and white kerbs on corners
      g.lineCap = 'butt';
      for (var s = 0; s < N; s++) {
        if (curve[s] > 48) continue;
        var e = s; while (e + 1 < N && curve[e + 1] <= 48) e++;
        path(s - 4, e + 4); g.lineWidth = HALF * 2 + 7; g.setLineDash([5, 5]); g.strokeStyle = '#d8322b'; g.stroke();
        g.lineDashOffset = 5; g.strokeStyle = '#fff'; g.stroke(); g.setLineDash([]); g.lineDashOffset = 0;
        s = e;
      }
      g.lineCap = 'round';
      loop(); g.lineWidth = HALF * 2; g.strokeStyle = '#50555c'; g.stroke();
      loop(); g.lineWidth = 1; g.setLineDash([2, 10]); g.strokeStyle = 'rgba(255,255,255,.12)'; g.stroke(); g.setLineDash([]);
      // finish line and grid boxes
      function across(i, w, col, off) {
        var p = T[(i + N) % N], a = heading(i) + Math.PI / 2, o = off || 0;
        return { x: p[0] + Math.cos(a) * o, y: p[1] + Math.sin(a) * o, a: a, w: w, col: col };
      }
      var f = across(0, HALF), sq = 3.25;
      g.save(); g.translate(f.x, f.y); g.rotate(f.a);
      for (var r = 0; r < 8; r++) for (var c = 0; c < 2; c++) { g.fillStyle = (r + c) % 2 ? '#111' : '#fff'; g.fillRect(-HALF + r * sq, -sq + c * sq, sq, sq); }
      g.restore();
      [[N - 22, -5], [N - 34, 5]].forEach(function (b) {
        var q = T[b[0]], a = heading(b[0]), n = a + Math.PI / 2;
        g.save(); g.translate(q[0] + Math.cos(n) * b[1], q[1] + Math.sin(n) * b[1]); g.rotate(a);
        g.strokeStyle = 'rgba(255,255,255,.8)'; g.lineWidth = 1; g.beginPath(); g.moveTo(14, -5); g.lineTo(14, 5); g.moveTo(14, -5); g.lineTo(8, -5); g.moveTo(14, 5); g.lineTo(8, 5); g.stroke();
        g.restore();
      });
      // DRS zone lines and labels
      [DRS_A, S1, S2].forEach(function (i, n) {
        var p = T[i], a = heading(i) + Math.PI / 2;
        g.strokeStyle = n === 0 ? '#fff' : 'rgba(255,255,255,.35)'; g.lineWidth = n === 0 ? 2 : 1;
        g.beginPath(); g.moveTo(p[0] - Math.cos(a) * HALF, p[1] - Math.sin(a) * HALF); g.lineTo(p[0] + Math.cos(a) * HALF, p[1] + Math.sin(a) * HALF); g.stroke();
      });
      g.font = 'bold 10px "Lucida Grande",Helvetica,Arial,sans-serif'; g.textAlign = 'center'; g.fillStyle = '#fff';
      var dz = T[DRS_A]; g.fillText('DRS', dz[0] - 6, dz[1] + 30);
      [['1', 104, 16], ['11', 630, 64], ['12', 204, 180], ['20', 72, 390]].forEach(function (l) {
        g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.arc(l[1], l[2], 8, 0, 7); g.fill(); g.fillStyle = '#fff'; g.fillText(l[0], l[1], l[2] + 3.5);
      });
      // grandstands by the start and inside the stadium section
      g.fillStyle = 'rgba(255,255,255,.5)';
      for (var k = 0; k < 4; k++) { g.fillRect(40, 220 + k * 22, 3, 18); g.fillRect(150, 318 + k * 5, 60, 3); }
      g.fillStyle = 'rgba(255,255,255,.9)'; g.font = 'bold 15px "Lucida Grande",Helvetica,Arial,sans-serif';
      g.fillText('RAMIRO RACEWAY', 420, 230); g.font = '11px "Lucida Grande",Helvetica,Arial,sans-serif'; g.fillText('Texas Grand Prix Circuit', 420, 246);
      g = g0;
    })();

    function drawCar(c) {
      g.save(); g.translate(c.x, c.y); g.rotate(c.a);
      g.fillStyle = 'rgba(0,0,0,.28)'; g.fillRect(-12, -6, 26, 13);
      g.fillStyle = '#111';
      g.fillRect(-11, -8, 6, 3.4); g.fillRect(-11, 4.6, 6, 3.4); // rear tyres
      g.fillRect(4, -7.4, 5, 3); g.fillRect(4, 4.4, 5, 3);       // front tyres
      var grad = g.createLinearGradient(0, -5, 0, 5);
      grad.addColorStop(0, '#9fd6ff'); grad.addColorStop(.5, '#2f86e8'); grad.addColorStop(1, '#1450b8');
      g.fillStyle = grad; g.beginPath();
      g.moveTo(-10, -2.5); g.lineTo(-6, -4.6); g.lineTo(1, -4.4); g.lineTo(4, -1.6); g.lineTo(13, -0.9); g.lineTo(13, 0.9); g.lineTo(4, 1.6); g.lineTo(1, 4.4); g.lineTo(-6, 4.6); g.lineTo(-10, 2.5);
      g.closePath(); g.fill();
      g.fillStyle = '#fff'; g.fillRect(4, -0.5, 9, 1);           // nose stripe
      g.fillStyle = '#1d2b3a'; g.fillRect(12.5, -6, 2, 12);      // front wing
      g.fillRect(-13, -5.5, 2.4, 11);                            // rear wing
      g.fillStyle = '#0d1b2e'; g.beginPath(); g.ellipse(-1, 0, 2.6, 1.9, 0, 0, 7); g.fill(); // cockpit
      g.strokeStyle = '#c9d3dd'; g.lineWidth = 0.9; g.beginPath(); g.arc(-1, 0, 2.8, -1.3, 1.3); g.stroke(); // halo
      if (c.drs) { g.fillStyle = '#4ce06b'; g.fillRect(-13.5, -5.5, 1, 11); }
      g.restore();
    }
    function drawLights() {
      var x0 = 250, y0 = 8;
      g.fillStyle = 'rgba(15,18,24,.9)'; g.fillRect(x0, y0, 140, 32);
      for (var k = 0; k < 5; k++) {
        g.beginPath(); g.arc(x0 + 18 + k * 26, y0 + 16, 9, 0, 7);
        g.fillStyle = k < lights ? '#ff2a1f' : '#3a1513'; g.fill();
        if (k < lights) { g.fillStyle = 'rgba(255,120,110,.6)'; g.beginPath(); g.arc(x0 + 15 + k * 26, y0 + 13, 3, 0, 7); g.fill(); }
      }
    }
    function draw() {
      g.drawImage(bg, 0, 0);
      drawCar(car);
      if (phase === 'lights') drawLights();
      if (flash && simT < flash.until) {
        g.font = 'bold 26px "Lucida Grande",Helvetica,Arial,sans-serif'; g.textAlign = 'center';
        var w = g.measureText(flash.text).width + 30;
        g.fillStyle = 'rgba(15,18,24,.78)'; g.fillRect(320 - w / 2, 204, w, 40);
        g.fillStyle = flash.col; g.fillText(flash.text, 320, 234);
      }
    }

    // ---------- loop and timing ----------
    function tick(dt) {
      simT += dt;
      if (phase === 'lights') {
        phaseT += dt; lights = Math.min(5, Math.floor(phaseT / 0.7));
        if (phaseT >= outAt) { phase = 'race'; lights = 0; lapStart = secStart = simT; lapClean = true; flash = { text: 'GO!', col: '#4ce06b', until: simT + 0.9 }; }
        elSpd.textContent = '0';
        return;
      }
      var ev = simStep(car, keys, dt, drsWanted);
      if (car.surf === 'grass') lapClean = false;
      if (ev === 's1' && !passed.s1) { passed.s1 = true; var t1 = simT - secStart; secStart = simT; setSector(0, t1, grade(0, t1)); secs[0] = t1; }
      else if (ev === 's2' && passed.s1 && !passed.s2) { passed.s2 = true; var t2 = simT - secStart; secStart = simT; setSector(1, t2, grade(1, t2)); secs[1] = t2; }
      else if (ev === 'line' && passed.s1 && passed.s2) {
        var t3 = simT - secStart, lap = simT - lapStart;
        setSector(2, t3, grade(2, t3));
        elLast.textContent = fmt(lap);
        var col = '#ffd23c';
        if (best == null || lap < best) { best = lap; store.set(BEST, String(best)); elBest.textContent = fmt(best); col = '#b85cff'; }
        else if (sessBest == null || lap < sessBest) col = '#4ce06b';
        if (sessBest == null || lap < sessBest) sessBest = lap;
        flash = { text: fmt(lap), col: col, until: simT + 2 };
        lapStart = secStart = simT; passed = { s1: false, s2: false };
        setTimeout(function () { if (phase === 'race') for (var k = 0; k < 3; k++) setSector(k, null); }, 2000);
      }
      elLap.textContent = fmt(simT - lapStart);
      elSpd.textContent = String(Math.round(Math.abs(car.v)));
      elDrs.className = 'drs' + (car.drs ? ' open' : car.drsReady ? ' ready' : '');
    }
    function frame(t) {
      var dt = Math.min(0.05, (t - prev) / 1000 || 0); prev = t;
      tick(dt); draw(); raf = requestAnimationFrame(frame);
    }
    var map = { arrowup: 'up', w: 'up', arrowdown: 'down', s: 'down', arrowleft: 'left', a: 'left', arrowright: 'right', d: 'right' };
    function onKey(e) {
      if (!raf) return;
      var key = (e.key || '').toLowerCase();
      if (key === ' ' || key === 'e') { e.preventDefault(); drsWanted = e.type === 'keydown'; return; }
      if (key === 'r' && e.type === 'keydown') { reset(); return; }
      var k = map[key];
      if (!k) return;
      e.preventDefault(); keys[k] = e.type === 'keydown';
    }
    document.addEventListener('keydown', onKey); document.addEventListener('keyup', onKey);
    document.querySelectorAll('.race-pad [data-key]').forEach(function (b) {
      var k = b.getAttribute('data-key');
      function set(v) { if (k === 'drs') drsWanted = v; else keys[k] = v; }
      function down(e) { e.preventDefault(); set(true); b.classList.add('held'); if (b.setPointerCapture) b.setPointerCapture(e.pointerId); }
      function up() { set(false); b.classList.remove('held'); }
      b.addEventListener('pointerdown', down);
      ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(function (ev) { b.addEventListener(ev, up); });
      b.addEventListener('contextmenu', function (e) { e.preventDefault(); });
    });
    el('race-reset').addEventListener('click', function () {
      best = null; bestS = [null, null, null]; store.del(BEST); store.del(BEST_S); elBest.textContent = fmt(null);
    });
    el('race-restart').addEventListener('click', function () { reset(); });
    elBest.textContent = fmt(best);
    reset(); draw();
    return {
      start: function () { reset(); prev = performance.now(); if (!raf) raf = requestAnimationFrame(frame); },
      stop: function () { cancelAnimationFrame(raf); raf = 0; for (var k in keys) keys[k] = false; drsWanted = false; }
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
