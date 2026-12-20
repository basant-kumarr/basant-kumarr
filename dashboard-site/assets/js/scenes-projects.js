/* Project scenes.
   forecast    Sales: perspective bars, a demand line and a forecast fan.
               The values are decorative, not project results.
   fraudgrid   Fraud: the 644 fraud cases in the hold-out test set, one
               square each, filled as detected by the baseline (59) or the
               tuned XGBoost model (496). Counts are the published confusion
               matrix; which square is which is illustrative.
   swarm       Swarm drones: a concept loop of centralised coordination
               (spread, search, return to origin). Not flight data.
   anatomy     BeBeyond: a scan line passes over the anatomical model in the
               artwork and lights the muscle groups it crosses. */
(function () {
  'use strict';
  var BK = window.BK, TAU = BK.TAU;


  /* ---------------- Forecast: bars, demand line, forecast fan ----------------
     Entrance, once, when the chart is properly in view: the history bars
     rise left to right with the demand line drawing behind them, then the
     forecast bars and the uncertainty fan open from the last observed
     point. Afterwards it idles at 30 fps with a slow camera sway. Reduced
     motion shows the finished chart. Vertex buffers are allocated once. */
  BK.scenes.forecast = function (ctx, env) {
    env.gate = 0.35;
    env.settle = 4;
    var R = BK.rng(101), NB = 18, FC = 5, HIST = NB - FC - 1, vals = [];
    for (var i = 0; i < NB; i++) vals.push(0.22 + i / NB * 0.62 + (R() - 0.5) * 0.12 + (i % 4 === 2 ? 0.08 : 0));
    var inv = vals.map(function (v, i) { return v * 0.78 + Math.sin(i * 0.9) * 0.05; });
    var W, H, sC = BK.sprite('90,210,255', 24), sG = BK.sprite('255,180,70', 28), sW = BK.sprite('210,240,255', 36);
    var A = {}, B = {}, Q = [0, 0, 0];
    var P = [], V = [], tops = [];
    for (i = 0; i < 8; i++) { P.push([0, 0, 0]); V.push({}); }
    for (i = 0; i < NB; i++) tops.push({ x: 0, y: 0, fc: i > HIST });
    function set(k, x, y, z) { P[k][0] = x; P[k][1] = y; P[k][2] = z; }
    function face(a, b, c, d, fill) {
      ctx.fillStyle = fill; ctx.beginPath();
      ctx.moveTo(V[a].x, V[a].y); ctx.lineTo(V[b].x, V[b].y); ctx.lineTo(V[c].x, V[c].y); ctx.lineTo(V[d].x, V[d].y);
      ctx.closePath(); ctx.fill();
    }
    function box(cam, x, h, d, w, front, side, top) {
      set(0, x, 0, d); set(1, x + w, 0, d); set(2, x + w, h, d); set(3, x, h, d);
      set(4, x, 0, -d); set(5, x + w, 0, -d); set(6, x + w, h, -d); set(7, x, h, -d);
      for (var k = 0; k < 8; k++) cam(P[k], V[k]);
      face(1, 5, 6, 2, side); face(0, 1, 2, 3, front); face(3, 2, 6, 7, top);
    }
    /* entrance timing */
    function rise(i, t) { return BK.ease((t - 0.1 - i * 0.055) / 0.45); }
    function fcIn(j, t) { return BK.ease((t - 1.15 - j * 0.11) / 0.4); }
    return {
      resize: function (s) { W = s.w; H = s.h; },
      frame: function (t) {
        env.fps = t < 2.6 ? 60 : 30;
        var sc = Math.min(W * 0.24, H * 0.5);
        var cam = BK.camera(-0.38 + Math.sin(t * 0.25) * 0.08 + env.px * 0.15, 0.32 + env.py * 0.06, 5, sc, W * 0.4, H * 0.82);
        var x0 = -1.65, step = 3.3 / NB, w = step * 0.62;
        function pt(x, y, z, o) { Q[0] = x; Q[1] = y; Q[2] = z; return cam(Q, o); }
        /* floor grid */
        ctx.strokeStyle = 'rgba(80,150,255,0.16)'; ctx.lineWidth = 1; ctx.beginPath();
        for (var g = 0; g <= 8; g++) { pt(x0 - 0.1, 0, -0.5 + g * 0.18, A); pt(1.75, 0, -0.5 + g * 0.18, B); ctx.moveTo(A.x, A.y); ctx.lineTo(B.x, B.y); }
        for (g = 0; g <= 12; g++) { var gx = x0 - 0.1 + g * 0.285; pt(gx, 0, -0.5, A); pt(gx, 0, 0.94, B); ctx.moveTo(A.x, A.y); ctx.lineTo(B.x, B.y); }
        ctx.stroke();
        /* bars */
        var shownHist = -1;
        for (var i = 0; i < NB; i++) {
          var fc = i > HIST;
          var k = fc ? fcIn(i - HIST - 1, t) : rise(i, t);
          if (!fc && k > 0.6) shownHist = i;
          var h = Math.max(0.001, vals[i] * 1.25 * k * (fc ? 0.97 + 0.03 * Math.sin(t * 2 + i) : 1));
          var x = x0 + i * step;
          ctx.globalAlpha = fc ? k : Math.min(1, k * 2);
          box(cam, x, h, 0.07, w,
            fc ? 'rgba(255,170,60,0.28)' : 'rgba(40,130,255,0.78)',
            fc ? 'rgba(160,90,20,0.3)' : 'rgba(20,60,170,0.85)',
            fc ? 'rgba(255,210,140,0.5)' : 'rgba(150,220,255,0.9)');
          var tp = tops[i];
          tp.x = (V[3].x + V[2].x) / 2; tp.y = (V[3].y + V[2].y) / 2 - 10;
          if (fc && k > 0) {
            ctx.strokeStyle = 'rgba(255,180,70,0.8)'; ctx.setLineDash([3, 3]); ctx.lineWidth = 1;
            ctx.beginPath(); ctx.moveTo(V[0].x, V[0].y); ctx.lineTo(V[1].x, V[1].y); ctx.lineTo(V[2].x, V[2].y); ctx.lineTo(V[3].x, V[3].y); ctx.closePath(); ctx.stroke(); ctx.setLineDash([]);
          }
        }
        ctx.globalAlpha = 1;
        /* inventory line, drawn as far as the history has risen */
        if (shownHist > 0) {
          ctx.strokeStyle = 'rgba(47,123,255,0.9)'; ctx.lineWidth = 1.5; ctx.beginPath();
          var lim = shownHist < HIST ? shownHist : NB - 1;
          for (i = 0; i <= lim; i++) { pt(x0 + i * step + w / 2, inv[i] * 1.25, 0.07, A); if (i) ctx.lineTo(A.x, A.y); else ctx.moveTo(A.x, A.y); }
          ctx.stroke();
        }
        ctx.globalCompositeOperation = 'lighter';
        /* forecast fan opens from the last observed point */
        var fan = BK.ease((t - 1.3) / 0.9);
        if (fan > 0) {
          ctx.fillStyle = 'rgba(255,180,70,' + (0.14 * fan).toFixed(3) + ')'; ctx.beginPath();
          ctx.moveTo(tops[HIST].x, tops[HIST].y);
          for (i = HIST + 1; i < NB; i++) ctx.lineTo(tops[i].x, tops[i].y - (i - HIST) * 7 * fan);
          for (i = NB - 1; i > HIST; i--) ctx.lineTo(tops[i].x, tops[i].y + (i - HIST) * 6 * fan);
          ctx.closePath(); ctx.fill();
        }
        /* demand line: history solid, forecast dashed */
        if (shownHist > 0) {
          ctx.beginPath();
          for (i = 0; i <= shownHist; i++) { if (i) ctx.lineTo(tops[i].x, tops[i].y); else ctx.moveTo(tops[i].x, tops[i].y); }
          ctx.strokeStyle = 'rgba(90,210,255,0.25)'; ctx.lineWidth = 7; ctx.stroke();
          ctx.strokeStyle = 'rgba(120,220,255,0.95)'; ctx.lineWidth = 2.2; ctx.stroke();
        }
        if (fan > 0) {
          ctx.globalAlpha = fan;
          ctx.strokeStyle = 'rgba(255,190,90,0.95)'; ctx.setLineDash([5, 4]); ctx.lineWidth = 2.2; ctx.beginPath();
          ctx.moveTo(tops[HIST].x, tops[HIST].y);
          for (i = HIST + 1; i < NB; i++) ctx.lineTo(tops[i].x, tops[i].y);
          ctx.stroke(); ctx.setLineDash([]);
          ctx.globalAlpha = 1;
        }
        for (i = 0; i < NB; i++) {
          var on = i > HIST ? fan : (i <= shownHist ? 1 : 0);
          if (!on) continue;
          ctx.globalAlpha = on;
          ctx.drawImage(tops[i].fc ? sG : sC, tops[i].x - 7, tops[i].y - 7, 14, 14);
        }
        ctx.globalAlpha = 1;
        /* a light travels the series once the chart is complete */
        if (t > 2.4) {
          var f = ((t - 2.4) * 0.18) % 1, idx = Math.min(NB - 2, (f * (NB - 1)) | 0), fr = f * (NB - 1) - idx;
          ctx.drawImage(sW, tops[idx].x + (tops[idx + 1].x - tops[idx].x) * fr - 12, tops[idx].y + (tops[idx + 1].y - tops[idx].y) * fr - 12, 24, 24);
        }
        ctx.globalCompositeOperation = 'source-over';
      }
    };
  };

  /* ---------------- Fraud: 644 cases, detected or missed ---------------- */
  BK.scenes.fraudgrid = function (ctx, env, canvas) {
    env.gate = 0.5;
    env.settle = 10;
    var host = canvas.closest('[data-scene-host]');
    var btns = host ? host.querySelectorAll('button[data-mode]') : [];
    var cEl = host && host.querySelector('[data-fg-count]'), mEl = host && host.querySelector('[data-fg-missed]');
    var TOTAL = 644, TARGET = { base: 59, xgb: 496 };
    var mode = 'base', user = false, shown = 0, said = -1;
    var W, H, c = 5, cols = 1, rows = 1, ox = 0, oy = 0, gap = 1;
    function setMode(m, byUser) {
      mode = m; if (byUser) user = true;
      for (var i = 0; i < btns.length; i++) btns[i].setAttribute('aria-pressed', String(btns[i].getAttribute('data-mode') === m));
      if (host) host.setAttribute('data-mode', m);
    }
    for (var i = 0; i < btns.length; i++) btns[i].addEventListener('click', function () { setMode(this.getAttribute('data-mode'), true); env.wake(); });
    if (env.reduced) { setMode('xgb'); shown = TARGET.xgb; }
    function say(n) {
      if (n === said) return; said = n;
      if (cEl) cEl.textContent = n;
      if (mEl) mEl.textContent = TOTAL - n;
    }
    return {
      resize: function (s) {
        W = s.w; H = s.h;
        /* largest square cell that fits all 644 in the box */
        for (c = Math.sqrt(W * H / TOTAL); c > 2; c -= 0.25) {
          cols = Math.floor(W / c); rows = Math.floor(H / c);
          if (cols * rows >= TOTAL) break;
        }
        rows = Math.ceil(TOTAL / cols);
        gap = c > 6 ? 1.5 : 1;
        ox = (W - cols * c) / 2; oy = (H - rows * c) / 2;
      },
      frame: function (t, dt) {
        if (!env.reduced && !user && mode === 'base' && t > 1.9) setMode('xgb');
        var target = TARGET[mode];
        if (env.reduced) shown = target;
        else if (t > 0.25) {
          if (shown < target) shown = Math.min(target, shown + 400 * dt);
          else if (shown > target) shown = Math.max(target, shown - 600 * dt);
        }
        var n = Math.round(shown), d = c - gap;
        /* column by column, so the fill reads as a sweep left to right */
        ctx.fillStyle = 'rgba(56,198,255,0.92)';
        for (var i = 0; i < n; i++) ctx.fillRect(ox + Math.floor(i / rows) * c, oy + (i % rows) * c, d, d);
        ctx.fillStyle = 'rgba(150,170,210,0.2)';
        for (i = n; i < TOTAL; i++) ctx.fillRect(ox + Math.floor(i / rows) * c, oy + (i % rows) * c, d, d);
        /* bright leading edge while the count is moving */
        if (n !== target) {
          for (i = Math.max(0, n - 18); i < n; i++) {
            ctx.globalAlpha = (i - n + 18) / 18;
            ctx.fillStyle = '#e8f8ff';
            ctx.fillRect(ox + Math.floor(i / rows) * c, oy + (i % rows) * c, d, d);
          }
          ctx.globalAlpha = 1;
        }
        say(n);
        /* settled once the final state is drawn; a button press wakes it */
        if (n === target && (mode === 'xgb' || user)) return false;
      }
    };
  };

  /* ---------------- Swarm: centralised coordination concept ---------------- */
  BK.scenes.swarm = function (ctx, env, canvas) {
    env.fps = 30;
    env.settle = 5.6;
    var host = canvas.closest('[data-scene-host]');
    var steps = host ? host.querySelectorAll('[data-step]') : [];
    var D = 4, TR = 12, CYCLE = 12.5, W, H;
    var pos = [], trail = [], head = 0, step = -1;
    for (var i = 0; i < D; i++) { pos.push({ x: 0, y: 0 }); trail.push(new Float32Array(TR * 2)); }
    var sC = BK.sprite('110,210,255', 24), sG = BK.sprite('255,190,90', 32);
    var T = { x: 0, y: 0 };
    function base() { T.x = W * 0.5; T.y = H * 0.84; return T; }
    /* where drone i should be at loop time u */
    function target(i, u, o) {
      var bx = W * 0.5, by = H * 0.84, lx = W * (0.2 + i * 0.2);
      var top = H * 0.2, bottom = H * 0.6;
      if (u < 3.2) { var k = BK.ease(u / 3.2); o.x = bx + (lx - bx) * k; o.y = by + (top - by) * k; }
      else if (u < 8) { var s = BK.ease((u - 3.2) / 4.8); o.x = lx + Math.sin(s * Math.PI * 3) * W * 0.05; o.y = top + (bottom - top) * s; }
      else if (u < 11) { var r = BK.ease((u - 8) / 3); var ex = bx + (i - 1.5) * 9, ey = by - 12; o.x = lx + (ex - lx) * r; o.y = bottom + (ey - bottom) * r; }
      else { o.x = bx + (i - 1.5) * 9; o.y = by - 12; }
      return o;
    }
    function phase(u) { return u < 3.2 ? 0 : u < 8 ? 1 : 2; }
    return {
      resize: function (s) {
        W = s.w; H = s.h;
        for (var i = 0; i < D; i++) {
          target(i, env.reduced ? env.settle : 0, pos[i]);
          for (var k = 0; k < TR; k++) { trail[i][k * 2] = pos[i].x; trail[i][k * 2 + 1] = pos[i].y; }
        }
      },
      frame: function (t, dt) {
        var u = t % CYCLE;
        /* search area and grid */
        ctx.strokeStyle = 'rgba(80,160,255,0.14)'; ctx.lineWidth = 1; ctx.beginPath();
        for (var g = 1; g < 8; g++) { ctx.moveTo(W * g / 8, 0); ctx.lineTo(W * g / 8, H); }
        for (g = 1; g < 5; g++) { ctx.moveTo(0, H * g / 5); ctx.lineTo(W, H * g / 5); }
        ctx.stroke();
        ctx.setLineDash([4, 4]); ctx.strokeStyle = 'rgba(255,190,90,0.4)';
        ctx.strokeRect(W * 0.1, H * 0.12, W * 0.8, H * 0.56); ctx.setLineDash([]);
        var b = base(), bx = b.x, by = b.y;
        /* drones follow their targets with a little lag; trails behind */
        head = (head + 1) % TR;
        for (var i = 0; i < D; i++) {
          target(i, u, T);
          var p = pos[i];
          if (env.reduced) { p.x = T.x; p.y = T.y; }
          else { var k = Math.min(1, dt * 4); p.x += (T.x - p.x) * k; p.y += (T.y - p.y) * k; }
          trail[i][head * 2] = p.x; trail[i][head * 2 + 1] = p.y;
        }
        /* radio links to the controller */
        ctx.setLineDash([2, 4]); ctx.strokeStyle = 'rgba(120,210,255,0.28)'; ctx.beginPath();
        for (i = 0; i < D; i++) { ctx.moveTo(bx, by); ctx.lineTo(pos[i].x, pos[i].y); }
        ctx.stroke(); ctx.setLineDash([]);
        ctx.globalCompositeOperation = 'lighter';
        for (i = 0; i < D; i++) {
          for (var q = 1; q < TR; q++) {
            var j = (head - q + TR) % TR;
            ctx.globalAlpha = (1 - q / TR) * 0.5;
            ctx.drawImage(sC, trail[i][j * 2] - 3, trail[i][j * 2 + 1] - 3, 6, 6);
          }
          ctx.globalAlpha = 1;
          ctx.drawImage(sC, pos[i].x - 9, pos[i].y - 9, 18, 18);
        }
        /* controller with a slow radio pulse */
        var pr = (t * 0.6) % 1;
        ctx.globalAlpha = env.reduced ? 0.5 : (1 - pr) * 0.6;
        ctx.strokeStyle = 'rgb(255,190,90)'; ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.arc(bx, by, 6 + (env.reduced ? 0.4 : pr) * 22, 0, BK.TAU); ctx.stroke();
        ctx.globalAlpha = 1;
        ctx.drawImage(sG, bx - 12, by - 12, 24, 24);
        ctx.globalCompositeOperation = 'source-over';
        ctx.fillStyle = '#ffd79a';
        ctx.beginPath(); ctx.moveTo(bx, by - 5); ctx.lineTo(bx + 5, by); ctx.lineTo(bx, by + 5); ctx.lineTo(bx - 5, by); ctx.closePath(); ctx.fill();
        /* drone marks: a small X frame, like the prototypes from above */
        ctx.strokeStyle = '#e6f6ff'; ctx.lineWidth = 1.2; ctx.beginPath();
        for (i = 0; i < D; i++) { var x = pos[i].x, y = pos[i].y; ctx.moveTo(x - 4, y - 4); ctx.lineTo(x + 4, y + 4); ctx.moveTo(x + 4, y - 4); ctx.lineTo(x - 4, y + 4); }
        ctx.stroke();
        var ph = phase(u);
        if (ph !== step) {
          step = ph;
          for (i = 0; i < steps.length; i++) steps[i].classList.toggle('on', +steps[i].getAttribute('data-step') === ph);
        }
      }
    };
  };

  /* ---------------- BeBeyond: scan over the anatomical model ---------------- */
  BK.scenes.anatomy = function (ctx, env, canvas) {
    env.fps = 30;
    env.settle = 1.5;
    var img = canvas.parentElement.querySelector('img');
    var pts = (canvas.getAttribute('data-points') || '').split(';').filter(Boolean).map(function (p) { return p.split(',').map(parseFloat); });
    var hit = pts.map(function () { return -9; });
    var A = null, CYCLE = 5;
    var band = document.createElement('canvas');
    band.width = 256; band.height = 48;
    (function () {
      var g = band.getContext('2d');
      var v = g.createLinearGradient(0, 0, 0, 48);
      v.addColorStop(0, 'rgba(90,200,255,0)'); v.addColorStop(0.5, 'rgba(120,220,255,0.55)'); v.addColorStop(1, 'rgba(90,200,255,0)');
      g.fillStyle = v; g.fillRect(0, 0, 256, 48);
      g.globalCompositeOperation = 'destination-in';
      var h = g.createLinearGradient(0, 0, 256, 0);
      h.addColorStop(0, 'rgba(0,0,0,0)'); h.addColorStop(0.25, '#000'); h.addColorStop(0.75, '#000'); h.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = h; g.fillRect(0, 0, 256, 48);
      g.globalCompositeOperation = 'source-over';
      g.fillStyle = 'rgba(200,240,255,0.6)'; g.fillRect(32, 23, 192, 1.5);
    })();
    var sG = BK.sprite('255,180,80', 40), sC = BK.sprite('120,215,255', 24);
    function place() { A = BK.anchor(canvas, img); }
    if (img && !img.complete) img.addEventListener('load', function () { place(); env.wake(); });
    return {
      resize: function () { place(); },
      frame: function (t) {
        if (!A) place();
        var top = A.y - A.ry, span = A.ry * 2;
        /* sweep down over 3 s, then rest */
        var u = t % CYCLE, k = u / 3;
        var y = top + span * BK.ease(k);
        ctx.globalCompositeOperation = 'lighter';
        if (k <= 1 && !env.reduced) {
          ctx.globalAlpha = Math.sin(Math.min(1, k) * Math.PI) * 0.9;
          ctx.drawImage(band, A.x - A.rx * 1.7, y - 24, A.rx * 3.4, 48);
        }
        for (var i = 0; i < pts.length; i++) {
          var px = A.box.x + pts[i][0] * A.box.w, py = A.box.y + pts[i][1] * A.box.h;
          if (k <= 1 && Math.abs(py - y) < 10) hit[i] = t;
          var age = env.reduced ? 0.4 : t - hit[i];
          if (age > 1.6) continue;
          var a = 1 - age / 1.6;
          ctx.globalAlpha = a * 0.9;
          ctx.drawImage(sG, px - 16, py - 16, 32, 32);
          ctx.globalAlpha = a * 0.7;
          ctx.strokeStyle = 'rgb(255,190,90)'; ctx.lineWidth = 1.2;
          ctx.beginPath(); ctx.arc(px, py, 6 + (1 - a) * 12, 0, BK.TAU); ctx.stroke();
        }
        ctx.globalAlpha = 1;
        ctx.globalCompositeOperation = 'source-over';
      }
    };
  };
})();
