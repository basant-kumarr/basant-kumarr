/* Shared render engine for every section visual.

   Each scene is real 3D: points are rotated by yaw and pitch and projected
   through a perspective camera, with brightness and size driven by depth.
   Everything draws on a 2D canvas with additive blending for the glow, so
   there is no WebGL requirement, no framework and no build step.

   Cost control lives here rather than in each scene:
     - a scene only animates while it is on screen (IntersectionObserver)
     - every scene stops when the tab is hidden
     - device pixel ratio is capped, lower on small screens
     - reduced motion draws one still frame and never starts a loop
     - glow sprites are rendered once and reused with drawImage
     - ambient scenes ask for a lower frame rate with env.fps
     - a scene whose frame() returns false has settled: its loop stops
       until it scrolls back into view or is woken by an interaction
     - a scene that throws is hidden and stopped; the page carries on */
(function () {
  'use strict';

  var TAU = Math.PI * 2;
  var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var small = window.matchMedia && window.matchMedia('(max-width: 760px)').matches;
  var fine = window.matchMedia && window.matchMedia('(pointer: fine)').matches;

  /* Seeded random so every visit renders the same composition. */
  function rng(seed) {
    var s = seed >>> 0 || 1;
    return function () {
      s ^= s << 13; s >>>= 0;
      s ^= s >> 17;
      s ^= s << 5; s >>>= 0;
      return s / 4294967296;
    };
  }

  /* Radial glow sprite, cached by colour and size. */
  var spriteCache = {};
  function sprite(rgb, size, core) {
    var key = rgb + '|' + size + '|' + (core || 0);
    if (spriteCache[key]) return spriteCache[key];
    var c = document.createElement('canvas');
    c.width = c.height = size;
    var g = c.getContext('2d');
    var h = size / 2;
    var grad = g.createRadialGradient(h, h, 0, h, h, h);
    grad.addColorStop(0, 'rgba(255,255,255,' + (core == null ? 1 : core) + ')');
    grad.addColorStop(0.12, 'rgba(' + rgb + ',0.95)');
    grad.addColorStop(0.35, 'rgba(' + rgb + ',0.35)');
    grad.addColorStop(1, 'rgba(' + rgb + ',0)');
    g.fillStyle = grad;
    g.fillRect(0, 0, size, size);
    spriteCache[key] = c;
    return c;
  }

  function rotate(p, cy, sy, cx, sx) {
    /* yaw around Y, then pitch around X */
    var x = p[0] * cy + p[2] * sy;
    var z = -p[0] * sy + p[2] * cy;
    var y = p[1] * cx - z * sx;
    z = p[1] * sx + z * cx;
    return [x, y, z];
  }

  /* Perspective camera. Returns a projector bound to the current rotation. */
  function camera(yaw, pitch, dist, scale, ox, oy) {
    var cy = Math.cos(yaw), sy = Math.sin(yaw), cx = Math.cos(pitch), sx = Math.sin(pitch);
    return function (p, out) {
      var x = p[0] * cy + p[2] * sy;
      var z = -p[0] * sy + p[2] * cy;
      var y = p[1] * cx - z * sx;
      z = p[1] * sx + z * cx;
      var k = dist / (dist - z);
      out = out || {};
      out.x = ox + x * scale * k;
      out.y = oy - y * scale * k;
      out.z = z;
      out.k = k;
      return out;
    };
  }

  function fibonacciSphere(n) {
    var pts = [];
    var g = Math.PI * (3 - Math.sqrt(5));
    for (var i = 0; i < n; i++) {
      var y = 1 - (i / (n - 1)) * 2;
      var r = Math.sqrt(1 - y * y);
      var t = g * i;
      pts.push([Math.cos(t) * r, y, Math.sin(t) * r]);
    }
    return pts;
  }

  /* Size the canvas backing store to its CSS box. */
  function fit(canvas, ctx) {
    var cap = small ? 1.5 : 1.75;
    /* soft overlays can ask for a lower pixel ratio with data-dpr */
    var req = parseFloat(canvas.getAttribute('data-dpr'));
    if (req > 0) cap = Math.min(cap, req);
    var dpr = Math.min(window.devicePixelRatio || 1, cap);
    var r = canvas.getBoundingClientRect();
    var w = Math.max(1, Math.round(r.width)), h = Math.max(1, Math.round(r.height));
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { w: w, h: h, dpr: dpr };
  }

  /* Mount a scene on a canvas.
     factory(ctx, env) returns { resize(size), frame(t, dt, size) }.
     env carries the shared flags and the pointer position in -1..1. */
  var hidden = false;
  var running = [];
  document.addEventListener('visibilitychange', function () {
    hidden = document.hidden;
    running.forEach(function (m) { if (!hidden) m.kick(); });
  });

  function mount(canvas, factory) {
    if (!canvas || !canvas.getContext) return null;
    var ctx = canvas.getContext('2d');
    if (!ctx) return null;
    /* fps: frame-rate ceiling. settle: the time at which the scene shows its
       finished composition, used for reduced motion. gate: share of the
       canvas that must be on screen before the scene clock starts, so an
       entrance plays where it can be seen rather than at the viewport edge. */
    var env = { reduced: reduced, small: small, fine: fine, px: 0, py: 0, tx: 0, ty: 0, fps: 60, settle: 6, gate: 0 };
    var host = canvas.closest('[data-scene-host]');
    function fail() {
      canvas.classList.add('scene-failed');
      if (host) host.classList.add('scene-failed');
    }
    var scene;
    try { scene = factory(ctx, env, canvas); } catch (e) { fail(); return null; }
    var size = fit(canvas, ctx);
    var visible = false, raf = 0, last = 0, t = 0, dead = false, settled = false, armed = !env.gate, waited = 0;
    /* adaptive rate: if the device cannot hold ~40 fps with this scene
       running, it drops to every other frame and stays there */
    var prev = 0, ema = 16, frames = 0, half = false;

    function draw(dt) {
      env.px += (env.tx - env.px) * Math.min(1, dt * 3);
      env.py += (env.ty - env.py) * Math.min(1, dt * 3);
      ctx.setTransform(size.dpr, 0, 0, size.dpr, 0, 0);
      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = 1;
      ctx.clearRect(0, 0, size.w, size.h);
      try {
        settled = scene.frame(t, dt, size) === false;
      } catch (e) {
        dead = true; cancelAnimationFrame(raf); raf = 0; fail();
      }
    }

    function loop(now) {
      raf = 0;
      if (!visible || hidden || dead) return;
      if (prev) { ema = ema * 0.94 + (now - prev) * 0.06; frames++; }
      prev = now;
      if (!half && frames > 90 && ema > 25) half = true;
      /* frame-rate ceiling, with a little slack for timer jitter */
      var gap = Math.max(half ? 30 : 0, 1000 / env.fps - 4);
      if (last && now - last < gap) { raf = requestAnimationFrame(loop); return; }
      var dt = last ? Math.min(0.05, (now - last) / 1000) : 1 / 60;
      last = now;
      /* a canvas that can never reach the gate (taller than the screen
         allows) still starts after a short wait in view */
      if (!armed && (waited += dt) > 1.2) armed = true;
      if (armed) t += dt;
      draw(dt);
      if (settled || dead) return;
      raf = requestAnimationFrame(loop);
    }

    var m = {
      kick: function () {
        if (reduced || dead || raf || !visible || hidden) return;
        last = 0; prev = 0;
        raf = requestAnimationFrame(loop);
      },
      /* an interaction changed the scene's state: draw again */
      wake: function () {
        settled = false;
        if (reduced || !visible || hidden) { draw(0); return; }
        m.kick();
      }
    };
    running.push(m);
    env.wake = m.wake;

    function resize() {
      size = fit(canvas, ctx);
      if (scene.resize) scene.resize(size);
      /* when not animating, redraw where the scene already is, so a resize
         before the scene is first seen cannot skip its entrance */
      if (reduced || !raf) draw(0);
    }
    if (scene.resize) scene.resize(size);
    t = reduced ? env.settle : 0;
    draw(0);
    if (dead) return null;

    if ('ResizeObserver' in window) {
      var pending = 0;
      new ResizeObserver(function () {
        cancelAnimationFrame(pending);
        pending = requestAnimationFrame(resize);
      }).observe(canvas);
    } else {
      window.addEventListener('resize', resize);
    }

    /* no pre-start margin: the loop starts the moment the canvas enters
       the viewport and stops the moment it leaves */
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (entries) {
        var e = entries[0];
        visible = e.isIntersecting;
        if (visible && e.intersectionRatio >= env.gate) armed = true;
        if (visible) m.kick();
      }, { threshold: env.gate ? [0, env.gate] : 0 }).observe(canvas);
    } else {
      visible = true; armed = true; m.kick();
    }

    if (fine && !reduced) {
      var pt = canvas.parentElement;
      pt.addEventListener('pointermove', function (e) {
        var r = pt.getBoundingClientRect();
        env.tx = ((e.clientX - r.left) / r.width) * 2 - 1;
        env.ty = ((e.clientY - r.top) / r.height) * 2 - 1;
      });
      pt.addEventListener('pointerleave', function () { env.tx = 0; env.ty = 0; });
    }
    return m;
  }

  /* Position of an element's centre relative to a canvas, in CSS pixels. */
  function anchorOf(el, canvas) {
    var a = el.getBoundingClientRect(), c = canvas.getBoundingClientRect();
    return { x: a.left + a.width / 2 - c.left, y: a.top + a.height / 2 - c.top, w: a.width, h: a.height };
  }

  /* Where an image is actually drawn inside its own box, honouring
     object-fit: cover and object-position, in CSS pixels relative to the
     canvas. Lets an overlay lock onto a feature of the artwork (given in
     0..1 image coordinates) at every crop and breakpoint. */
  function pos(v, free) {
    v = String(v || '50%');
    if (v.slice(-1) === '%') return free * parseFloat(v) / 100;
    return parseFloat(v) || 0;
  }
  function imageBox(img, canvas) {
    if (!img || !img.naturalWidth) return null;
    var b = img.getBoundingClientRect(), c = canvas.getBoundingClientRect();
    var nw = img.naturalWidth, nh = img.naturalHeight, cs = getComputedStyle(img);
    var s = cs.objectFit === 'cover' ? Math.max(b.width / nw, b.height / nh) : 0;
    var dw = s ? nw * s : b.width, dh = s ? nh * s : b.height;
    var op = (cs.objectPosition || '50% 50%').split(' ');
    return {
      x: b.left - c.left + (s ? pos(op[0], b.width - dw) : 0),
      y: b.top - c.top + (s ? pos(op[1], b.height - dh) : 0),
      w: dw, h: dh
    };
  }
  /* data-anchor="u,v,ru,rv" (or data-anchor-sm for the small artwork):
     centre and half-extent of the feature, in image coordinates */
  function anchor(canvas, img) {
    var sm = img && /-sm\./.test(img.currentSrc || img.src);
    var a = ((sm && canvas.getAttribute('data-anchor-sm')) || canvas.getAttribute('data-anchor') || '0.5,0.5,0.3,0.3').split(',').map(parseFloat);
    var box = imageBox(img, canvas);
    if (!box) { var r = canvas.getBoundingClientRect(); box = { x: 0, y: 0, w: r.width, h: r.height }; }
    return { x: box.x + a[0] * box.w, y: box.y + a[1] * box.h, rx: a[2] * box.w, ry: a[3] * box.h, box: box };
  }

  window.BK = {
    TAU: TAU, reduced: reduced, small: small, fine: fine,
    rng: rng, sprite: sprite, rotate: rotate, camera: camera,
    fibonacciSphere: fibonacciSphere, mount: mount, anchorOf: anchorOf,
    imageBox: imageBox, anchor: anchor,
    ease: function (x) { x = x < 0 ? 0 : x > 1 ? 1 : x; return x * x * (3 - 2 * x); },
    scenes: {}
  };
})();
