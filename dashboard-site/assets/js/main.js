/* Page behaviour: menu, active section, reveal, scroll feedback, starfield
   and scene mounting.
   Content never depends on this file: with JavaScript off every section is
   still visible and every link still works. Each feature runs on its own,
   so one failing cannot stop the others, and any uncaught error anywhere
   reveals everything that was waiting to animate in. */
(function () {
  'use strict';
  var BK = window.BK || { reduced: true, scenes: {}, rng: function () { return Math.random; } };
  var doc = document.documentElement;
  var reduced = !!BK.reduced;
  doc.classList.add('js');

  function safe(fn) { try { fn(); } catch (e) { revealAll(); } }
  function revealAll() {
    Array.prototype.forEach.call(document.querySelectorAll('[data-reveal]'), function (el) { el.classList.add('in'); });
    Array.prototype.forEach.call(document.querySelectorAll('[data-animate]'), function (el) { el.classList.add('go'); });
  }
  window.addEventListener('error', revealAll);

  /* menu */
  var btn = document.getElementById('menuBtn'), links = document.getElementById('navLinks');
  safe(function () {
    function closeMenu() { links.classList.remove('open'); btn.setAttribute('aria-expanded', 'false'); btn.setAttribute('aria-label', 'Open menu'); }
    btn.addEventListener('click', function () {
      var open = !links.classList.contains('open');
      links.classList.toggle('open', open);
      btn.setAttribute('aria-expanded', String(open));
      btn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    });
    links.addEventListener('click', function (e) { if (e.target.closest('a')) closeMenu(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && links.classList.contains('open')) { closeMenu(); btn.focus(); } });
  });

  /* scroll feedback, batched into one frame per scroll burst:
     the active section in the nav, the progress hairline and the
     experience timeline */
  var onScroll = [];
  safe(function () {
    var queued = false;
    function run() { queued = false; for (var i = 0; i < onScroll.length; i++) onScroll[i](); }
    window.addEventListener('scroll', function () { if (!queued) { queued = true; requestAnimationFrame(run); } }, { passive: true });
    window.addEventListener('resize', function () { if (!queued) { queued = true; requestAnimationFrame(run); } });
  });

  /* active section in the nav */
  /* only in-page links take part; on project pages the nav points back to
     index.html and the 'active' marker is set in the markup instead */
  safe(function () {
    var navA = Array.prototype.slice.call(links.querySelectorAll('a[href^="#"]'));
    var secs = navA.map(function (a) { return document.querySelector(a.getAttribute('href')); });
    var cur = -1;
    function setActive() {
      var y = window.scrollY + window.innerHeight * 0.35, c = 0;
      secs.forEach(function (s, i) { if (s && s.offsetTop <= y) c = i; });
      if (window.innerHeight + window.scrollY >= document.body.scrollHeight - 4) c = secs.length - 1;
      if (c === cur) return;
      cur = c;
      navA.forEach(function (a, i) {
        a.classList.toggle('active', i === c);
        if (i === c) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
      });
    }
    if (navA.length) { onScroll.push(setActive); setActive(); }
  });

  /* scroll-progress hairline under the nav */
  safe(function () {
    var bar = document.querySelector('.nav-progress');
    if (!bar) return;
    function progress() {
      var max = document.documentElement.scrollHeight - window.innerHeight;
      bar.style.setProperty('--p', max > 0 ? Math.min(1, window.scrollY / max).toFixed(4) : 0);
    }
    onScroll.push(progress); progress();
  });

  /* experience timeline: the line fills and each role lights as it reaches
     the reading line; only measured while the timeline is on screen */
  safe(function () {
    var tl = document.querySelector('.timeline');
    if (!tl || !('IntersectionObserver' in window)) return;
    var items = tl.querySelectorAll(':scope > li'), on = false;
    tl.classList.add('tracked');
    function track() {
      if (!on) return;
      var r = tl.getBoundingClientRect(), line = window.innerHeight * 0.62;
      var p = Math.max(0, Math.min(1, (line - r.top) / r.height));
      tl.style.setProperty('--tl', p.toFixed(4));
      for (var i = 0; i < items.length; i++) items[i].classList.toggle('lit', items[i].getBoundingClientRect().top + 24 < line);
    }
    new IntersectionObserver(function (es) { on = es[0].isIntersecting; track(); }).observe(tl);
    onScroll.push(track);
    on = true; track();
    on = false;
  });

  /* reveal on entry. The fallback no longer reveals everything after a
     fixed delay (which used to spend the effect off screen): it only
     catches content already in view if the observer never reported it. */
  safe(function () {
    var rev = document.querySelectorAll('.sec-head, .panel, .footnote');
    if (!('IntersectionObserver' in window) || reduced) return;
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -8% 0px' });
    rev.forEach(function (el) { if (!el.closest('#home')) { el.setAttribute('data-reveal', ''); io.observe(el); } });
    setTimeout(function () {
      rev.forEach(function (el) { if (el.getBoundingClientRect().top < window.innerHeight) el.classList.add('in'); });
    }, 2500);
  });

  /* one-shot entrance for small data visuals, once half on screen */
  safe(function () {
    var els = document.querySelectorAll('[data-animate]');
    if (!els.length || reduced || !('IntersectionObserver' in window)) return;
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('go'); io.unobserve(e.target); } });
    }, { threshold: 0.5 });
    Array.prototype.forEach.call(els, function (el) { el.classList.add('armed'); io.observe(el); });
  });

  /* fixed starfield, drawn once per resize */
  safe(function () {
    var sky = document.getElementById('sky');
    if (!sky || !BK.rng) return;
    function paintSky() {
      var c = sky.getContext('2d'); if (!c) return;
      var dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      var w = window.innerWidth, h = window.innerHeight;
      sky.width = w * dpr; sky.height = h * dpr;
      c.setTransform(dpr, 0, 0, dpr, 0, 0);
      var R = BK.rng(3), n = Math.round(w * h / 2600), pts = [];
      for (var i = 0; i < n; i++) {
        var x = R() * w, y = R() * h, z = R();
        pts.push([x, y]);
        c.fillStyle = 'rgba(' + (z > .8 ? '200,225,255' : '120,170,255') + ',' + (0.15 + z * 0.55).toFixed(2) + ')';
        var s = z > .93 ? 1.8 : z > .6 ? 1.1 : 0.7;
        c.fillRect(x, y, s, s);
      }
      c.strokeStyle = 'rgba(70,140,255,0.07)'; c.lineWidth = 0.6; c.beginPath();
      for (i = 0; i < pts.length; i += 2) {
        for (var j = i + 1; j < Math.min(pts.length, i + 40); j++) {
          var dx = pts[i][0] - pts[j][0], dy = pts[i][1] - pts[j][1];
          if (dx * dx + dy * dy < 9000) { c.moveTo(pts[i][0], pts[i][1]); c.lineTo(pts[j][0], pts[j][1]); }
        }
      }
      c.stroke();
    }
    paintSky();
    var lastW = window.innerWidth, t0 = 0;
    window.addEventListener('resize', function () {
      clearTimeout(t0);
      t0 = setTimeout(function () { if (Math.abs(window.innerWidth - lastW) > 40) { lastW = window.innerWidth; paintSky(); } }, 200);
    });
  });

  /* scenes: each mounts on its own, so one failing leaves the rest */
  if (BK.mount) {
    var map = { cvForecast: 'forecast' };
    Object.keys(map).forEach(function (id) {
      var cv = document.getElementById(id), f = BK.scenes[map[id]];
      if (cv && f) safe(function () { BK.mount(cv, f); });
    });
    Array.prototype.forEach.call(document.querySelectorAll('canvas[data-scene]'), function (cv) {
      var f = BK.scenes[cv.getAttribute('data-scene')];
      if (f) safe(function () { BK.mount(cv, f); });
    });
  }
})();
