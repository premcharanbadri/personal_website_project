// Shared behavior across all pages
(function () {
  'use strict';

  // Mark JS active (used to gate scroll-reveal so no-JS users still see content)
  document.documentElement.classList.add('js');

  function onReady(fn) {
    if (document.readyState !== 'loading') fn();
    else document.addEventListener('DOMContentLoaded', fn);
  }

  onReady(function () {
    var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // Footer year
    var year = document.getElementById('year');
    if (year) year.textContent = new Date().getFullYear();

    // Mobile menu
    var menuBtn = document.getElementById('menuBtn');
    var mobileMenu = document.getElementById('mobileMenu');
    if (menuBtn && mobileMenu) {
      menuBtn.addEventListener('click', function () {
        var open = !mobileMenu.classList.contains('hidden');
        mobileMenu.classList.toggle('hidden');
        menuBtn.setAttribute('aria-expanded', String(!open));
      });
      document.querySelectorAll('.mobile-link').forEach(function (l) {
        l.addEventListener('click', function () {
          mobileMenu.classList.add('hidden');
          menuBtn.setAttribute('aria-expanded', 'false');
        });
      });
    }

    // Scroll reveal
    var revealEls = document.querySelectorAll('.reveal');
    if (!reduce && 'IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
          if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
        });
      }, { threshold: 0.12 });
      revealEls.forEach(function (el) { io.observe(el); });
    } else {
      revealEls.forEach(function (el) { el.classList.add('in'); });
    }

    // Back to top
    var toTop = document.getElementById('toTop');
    if (toTop) {
      window.addEventListener('scroll', function () {
        if (window.scrollY > 600) { toTop.classList.remove('hidden'); toTop.classList.add('flex'); }
        else { toTop.classList.add('hidden'); toTop.classList.remove('flex'); }
      }, { passive: true });
      toTop.addEventListener('click', function () {
        window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
      });
    }

    // Typing headline ("I am a ...") — only present on the landing page
    (function () {
      var target = document.getElementById('typed');
      if (!target) return;
      var roles = ['a Software Developer', 'an AI/ML Engineer', 'a Business Analyst'];
      if (reduce) { target.textContent = roles[0]; return; }
      var r = 0, c = 0, deleting = false;
      function tick() {
        var word = roles[r];
        c += deleting ? -1 : 1;
        target.textContent = word.slice(0, c);
        var delay = deleting ? 45 : 90;
        if (!deleting && c === word.length) { delay = 1600; deleting = true; }
        else if (deleting && c === 0) { deleting = false; r = (r + 1) % roles.length; delay = 350; }
        setTimeout(tick, delay);
      }
      tick();
    })();

    // Project filter — only present on the projects page
    (function () {
      var buttons = document.querySelectorAll('.filter-btn');
      var cards = document.querySelectorAll('.project-card');
      var empty = document.getElementById('filterEmpty');
      if (!buttons.length || !cards.length) return;
      buttons.forEach(function (btn) {
        btn.addEventListener('click', function () {
          var filter = btn.dataset.filter;
          buttons.forEach(function (b) {
            var on = b === btn;
            b.classList.toggle('active', on);
            b.setAttribute('aria-pressed', String(on));
          });
          var visible = 0;
          cards.forEach(function (card) {
            var cats = (card.dataset.cat || '').split(' ');
            var show = filter === 'all' || cats.indexOf(filter) !== -1;
            card.classList.toggle('hidden', !show);
            // Ensure a shown card is always visible even if it was never
            // scrolled into view (otherwise scroll-reveal keeps it at opacity 0).
            if (show) card.classList.add('in');
            if (show) visible++;
          });
          if (empty) empty.classList.toggle('hidden', visible !== 0);
        });
      });
    })();
  });
})();
