/* Section scenes.
   sparks  a light overlay for the rendered artwork: drifting glints and a
           slow glow pulse at the image's focal point (data-focus="x,y")
   flow    the hero: signals travel from the input panels in the artwork
           (people, data, analytics) into the brain, and leave it for the
           output panels (insights in amber, decisions, business impact),
           over a few depth particles. On the small artwork, which has no
           panels, two signals orbit the brain instead. */
(function () {
  'use strict';
  var BK = window.BK, TAU = BK.TAU;

  /* ---------------- Sparks over artwork ---------------- */
  BK.scenes.sparks = function (ctx, env, canvas) {
    /* slow drift: 30 fps is visually identical and halves the cost */
    env.fps = 30;
    var R = BK.rng(17), W, H, fx = 0.5, fy = 0.5;
    var f = (canvas.getAttribute('data-focus') || '').split(',').map(parseFloat);
    if (f.length === 2 && !isNaN(f[0])) { fx = f[0]; fy = f[1]; }
    var motes = [];
    for (var i = 0; i < (env.small ? 26 : 48); i++) motes.push({ x: R(), y: R(), v: 0.008 + R() * 0.02, s: R(), p: R() * TAU, gold: R() < 0.45 });
    var sC = BK.sprite('110,210,255', 24), sG = BK.sprite('255,190,90', 24);
    var glow = document.createElement('canvas');
    glow.width = glow.height = 64;
    var gg = glow.getContext('2d'), gr = gg.createRadialGradient(32, 32, 0, 32, 32, 32);
    gr.addColorStop(0, 'rgba(80,170,255,0.14)');
    gr.addColorStop(1, 'rgba(80,170,255,0)');
    gg.fillStyle = gr; gg.fillRect(0, 0, 64, 64);
    return {
      resize: function (s) { W = s.w; H = s.h; },
      frame: function (t) {
        ctx.globalCompositeOperation = 'lighter';
        /* the glow is a small pre-rendered sprite scaled up, so the pulse only
           changes its alpha instead of rebuilding a full-canvas gradient */
        var pulse = 0.5 + 0.5 * Math.sin(t * 1.3), r = Math.min(W, H) * 0.42;
        ctx.globalAlpha = 0.43 + pulse * 0.57;
        ctx.drawImage(glow, W * fx - r, H * fy - r, r * 2, r * 2);
        for (var i = 0; i < motes.length; i++) {
          var m = motes[i];
          var y = ((m.y - t * m.v) % 1 + 1) % 1;
          var x = m.x + Math.sin(t * 0.4 + m.p) * 0.01;
          var a = Math.sin(y * Math.PI) * (0.35 + 0.65 * Math.abs(Math.sin(t * 1.7 + m.p)));
          var z = 6 + m.s * 12;
          ctx.globalAlpha = a;
          ctx.drawImage(m.gold ? sG : sC, x * W - z / 2, y * H - z / 2, z, z);
        }
        ctx.globalAlpha = 1;
        ctx.globalCompositeOperation = 'source-over';
      }
    };
  };



  /* ---------------- Hero: data in, insight out ---------------- */
  BK.scenes.flow = function (ctx, env, canvas) {
    env.fps = 30;
    /* phones: play for the first 10 s in view, then hold a finished still,
       so the hero costs nothing while someone reads (battery and CPU) */
    var PHONE_SETTLE = env.small ? 10 : 0;
    env.settle = 0;
    var R = BK.rng(29), img = canvas.parentElement.querySelector('img');
    var A = null, ins = [], outs = [], mode = 'flow';
    function pairs(attr) {
      return (canvas.getAttribute(attr) || '').split(';').filter(Boolean).map(function (p) { return p.split(',').map(parseFloat); });
    }
    var IN = pairs('data-in'), OUT = pairs('data-out');
    var GOLD = parseInt(canvas.getAttribute('data-gold-out') || '0', 10);

    /* depth particles in a box around the brain; nearer ones are larger,
       brighter and shift more with the pointer */
    var NP = env.small ? 22 : 38, parts = [];
    for (var i = 0; i < NP; i++) parts.push({ x: R() * 2 - 1, y: R() * 2 - 1, z: R(), v: 0.025 + R() * 0.04, gold: R() < 0.3 });

    function place() {
      A = BK.anchor(canvas, img);
      var sm = img && /-sm\./.test(img.currentSrc || img.src);
      mode = sm || !IN.length ? 'orbit' : 'flow';
      function map(p) { return { x: A.box.x + p[0] * A.box.w, y: A.box.y + p[1] * A.box.h }; }
      ins = IN.map(map); outs = OUT.map(map);
    }
    if (img && !img.complete) img.addEventListener('load', function () { place(); env.wake(); });

    var sC = BK.sprite('120,215,255', 32), sG = BK.sprite('255,190,90', 36), sW = BK.sprite('215,240,255', 24);
    var P = { x: 0, y: 0 };
    var shade = document.createElement('canvas');
    shade.width = shade.height = 44;
    (function () {
      var g = shade.getContext('2d'), gr = g.createRadialGradient(22, 22, 0, 22, 22, 22);
      gr.addColorStop(0, 'rgba(1,6,18,0.9)'); gr.addColorStop(1, 'rgba(1,6,18,0)');
      g.fillStyle = gr; g.fillRect(0, 0, 44, 44);
    })();
    /* point on a quadratic arc from a to b that bows by `bow` px */
    function arc(a, b, s, bow, o) {
      var mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2 - bow;
      var u = 1 - s;
      o.x = u * u * a.x + 2 * u * s * mx + s * s * b.x;
      o.y = u * u * a.y + 2 * u * s * my + s * s * b.y;
      return o;
    }
    function comet(a, b, s, bow, gold, alpha) {
      /* fading trail drawn as a few short segments, then the head */
      var steps = 10, span = 0.28;
      arc(a, b, s, bow, P);
      /* a soft dark halo under the head keeps it legible on bright art */
      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = alpha * 0.55;
      ctx.drawImage(shade, P.x - 22, P.y - 22, 44, 44);
      ctx.globalCompositeOperation = 'lighter';
      ctx.lineWidth = 2.4;
      ctx.strokeStyle = gold ? 'rgb(255,190,90)' : 'rgb(130,215,255)';
      for (var k = 0; k < steps; k++) {
        var s0 = s - span * (1 - k / steps), s1 = s - span * (1 - (k + 1) / steps);
        if (s1 <= 0) continue;
        ctx.globalAlpha = alpha * ((k + 1) / steps) * 0.8;
        arc(a, b, Math.max(0, s0), bow, P); ctx.beginPath(); ctx.moveTo(P.x, P.y);
        arc(a, b, s1, bow, P); ctx.lineTo(P.x, P.y); ctx.stroke();
      }
      arc(a, b, s, bow, P);
      var r = gold ? 17 : 14;
      ctx.globalAlpha = alpha;
      ctx.drawImage(gold ? sG : sC, P.x - r, P.y - r, r * 2, r * 2);
    }
    function ping(x, y, age, gold) {
      if (age < 0 || age > 0.8) return;
      var k = age / 0.8;
      ctx.globalAlpha = (1 - k) * 0.7;
      ctx.strokeStyle = gold ? 'rgb(255,190,90)' : 'rgb(130,215,255)';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(x, y, 5 + k * 26, 0, BK.TAU); ctx.stroke();
    }

    return {
      resize: function () { place(); },
      frame: function (t) {
        if (!A) place();
        ctx.globalCompositeOperation = 'lighter';
        var fade = env.reduced ? 1 : BK.ease(t / 1.2);

        /* depth particles */
        for (var i = 0; i < NP; i++) {
          var p = parts[i];
          var z = env.reduced ? p.z : (p.z + t * p.v) % 1;
          var near = 0.35 + z * 0.9;
          var x = A.x + (p.x * A.rx * 1.9 + env.px * 14 * z) * near;
          var y = A.y + (p.y * A.ry * 1.5 + env.py * 10 * z) * near;
          var sz = 2 + z * 7;
          ctx.globalAlpha = fade * Math.sin(z * Math.PI) * 0.55;
          ctx.drawImage(p.gold ? sG : sW, x - sz, y - sz, sz * 2, sz * 2);
        }
        if (env.reduced) { ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; return false; }
        var settle = PHONE_SETTLE && t > PHONE_SETTLE;
        if (settle) t = PHONE_SETTLE;
        /* signals fade out over the last 1.6 s, so the resting frame is the
           artwork and its depth particles, not a signal frozen mid-flight */
        var sf = PHONE_SETTLE ? 1 - BK.ease((t - PHONE_SETTLE + 1.6) / 1.6) : 1;

        var C = { x: A.x, y: A.y };
        if (mode === 'flow') {
          /* every 2.4 s one input fires; it reaches the brain in 1.5 s and
             an output signal leaves for the matching output panel */
          var period = 2.4, fly = 1.5, back = 1.3, n = ins.length;
          for (var w = 0; w < 3; w++) {
            var k = Math.floor(t / period) - w;
            if (k < 0) continue;
            var t0 = k * period, idx = k % n, o = k % outs.length;
            var a = t - t0;
            var bow = (idx - 1) * 18 + 10;
            if (a < fly) comet(ins[idx], C, BK.ease(a / fly), bow, false, fade);
            ping(C.x, C.y, a - fly, false);
            var b2 = a - fly - 0.15;
            var gold = o === GOLD;
            if (b2 > 0 && b2 < back) comet(C, outs[o], BK.ease(b2 / back), -bow, gold, fade);
            ping(outs[o].x, outs[o].y, b2 - back, gold);
          }
        } else {
          /* small artwork has no panels: two signals orbit the brain on
             tilted 3D rings, dimming as they pass behind it */
          for (var j = 0; j < 2; j++) {
            var ang = t * (0.55 + j * 0.15) + j * 2.1, tilt = j ? -0.32 : 0.22;
            var ox = Math.cos(ang), oz = Math.sin(ang);
            var px = A.x + ox * A.rx * 1.05, py = A.y + (oz * 0.28 + ox * tilt) * A.ry;
            var front = oz > 0;
            for (var q = 6; q >= 0; q--) {
              var aq = ang - q * 0.05, qx = A.x + Math.cos(aq) * A.rx * 1.05, qy = A.y + (Math.sin(aq) * 0.28 + Math.cos(aq) * tilt) * A.ry;
              var sq = (front ? 4 : 2.5) * (1 - q / 8);
              ctx.globalAlpha = sf * fade * (front ? 0.9 : 0.35) * (1 - q / 7);
              ctx.drawImage(j ? sG : sC, qx - sq * 2, qy - sq * 2, sq * 4, sq * 4);
            }
            ctx.globalAlpha = sf * fade * (front ? 1 : 0.4);
            ctx.drawImage(j ? sG : sC, px - 10, py - 10, 20, 20);
          }
        }
        ctx.globalAlpha = 1;
        ctx.globalCompositeOperation = 'source-over';
        if (settle) return false;
      }
    };
  };

})();
