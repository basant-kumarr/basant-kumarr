/* Case-study interactions. Everything here is an enhancement: without
   JavaScript every value is still printed in the page and every year's
   table is shown.
   - [data-set] buttons switch a bar chart between two measures
   - [data-year] buttons show one year's table at a time
   - .cs-folds steps through rolling-window folds while on screen */
(function () {
  'use strict';
  var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function group(btns, on) {
    Array.prototype.forEach.call(btns, function (b) {
      b.addEventListener('click', function () {
        Array.prototype.forEach.call(btns, function (x) { x.setAttribute('aria-pressed', String(x === b)); });
        on(b);
      });
    });
  }

  /* measure toggle */
  Array.prototype.forEach.call(document.querySelectorAll('.cs-chart[data-metric]'), function (c) {
    group(c.querySelectorAll('button[data-set]'), function (b) { c.setAttribute('data-metric', b.getAttribute('data-set')); });
  });

  /* year selector */
  Array.prototype.forEach.call(document.querySelectorAll('.cs-years'), function (c) {
    var tables = c.querySelectorAll('table[data-year]');
    function show(y) { Array.prototype.forEach.call(tables, function (t) { t.hidden = t.getAttribute('data-year') !== y; }); }
    var first = c.querySelector('button[data-year][aria-pressed="true"]');
    if (first) show(first.getAttribute('data-year'));
    group(c.querySelectorAll('button[data-year]'), function (b) { show(b.getAttribute('data-year')); });
  });

  /* rolling-window walkthrough: one fold highlighted at a time, only while
     visible and the tab is shown; reduced motion keeps all folds lit */
  Array.prototype.forEach.call(document.querySelectorAll('.cs-folds'), function (ol) {
    if (reduced || !('IntersectionObserver' in window)) return;
    var items = ol.querySelectorAll('li'), i = 0, timer = 0, seen = false;
    ol.classList.add('stepping');
    function tick() {
      Array.prototype.forEach.call(items, function (li, k) { li.classList.toggle('on', k === i); });
      i = (i + 1) % items.length;
    }
    function run(on) {
      clearInterval(timer); timer = 0;
      if (on && !document.hidden) { tick(); timer = setInterval(tick, 1400); }
    }
    new IntersectionObserver(function (es) { seen = es[0].isIntersecting; run(seen); }).observe(ol);
    document.addEventListener('visibilitychange', function () { run(seen); });
  });
})();
