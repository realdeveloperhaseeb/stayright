/* =========================================================
   StayRight — main.js
   Preloader · Nav · Reveal · Counters · Tabs · Accordion
   Carousels · Earnings calculator · Content protection
   ========================================================= */
(function () {
  'use strict';

  var $  = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------------------------------------------------------
     1. Preloader
  --------------------------------------------------------- */
  (function preloader() {
    var el = $('#preloader');
    var fill = $('#preloaderFill');
    if (!el) return;

    var pct = 0;
    var timer = setInterval(function () {
      pct = Math.min(pct + Math.random() * 18 + 6, 100);
      if (fill) fill.style.width = pct + '%';
      if (pct >= 100) clearInterval(timer);
    }, 130);

    function finish() {
      if (fill) fill.style.width = '100%';
      setTimeout(function () {
        el.classList.add('is-done');
        document.body.classList.add('is-ready');
        setTimeout(function () { el.remove(); }, 700);
      }, 320);
    }

    if (document.readyState === 'complete') { setTimeout(finish, 500); }
    else { window.addEventListener('load', function () { setTimeout(finish, 400); }); }
    // Safety net — never trap the user behind a stuck asset.
    setTimeout(finish, 4500);
  })();

  /* ---------------------------------------------------------
     2. Nav — sticky state, mobile menu, scroll spy
  --------------------------------------------------------- */
  (function nav() {
    var nav = $('#nav');
    var burger = $('#navBurger');
    var links = $('#navLinks');
    var progress = $('#scrollProgress');
    var toTop = $('#toTop');
    var anchors = $$('.nav__link');
    var sections = anchors
      .map(function (a) { return $(a.getAttribute('href')); })
      .filter(Boolean);

    function onScroll() {
      var y = window.pageYOffset;

      if (nav) nav.classList.toggle('is-stuck', y > 40);
      if (toTop) toTop.classList.toggle('is-visible', y > 700);

      if (progress) {
        var h = document.documentElement.scrollHeight - window.innerHeight;
        progress.style.width = (h > 0 ? (y / h) * 100 : 0) + '%';
      }

      // Scroll spy
      var current = null;
      var offset = y + (window.innerHeight * 0.3);
      sections.forEach(function (sec) {
        if (sec.offsetTop <= offset) current = sec.id;
      });
      anchors.forEach(function (a) {
        a.classList.toggle('is-current', a.getAttribute('href') === '#' + current);
      });
    }

    var ticking = false;
    window.addEventListener('scroll', function () {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(function () { onScroll(); ticking = false; });
    }, { passive: true });
    onScroll();

    function closeMenu() {
      if (!links) return;
      links.classList.remove('is-open');
      if (burger) {
        burger.classList.remove('is-open');
        burger.setAttribute('aria-expanded', 'false');
      }
    }

    if (burger && links) {
      burger.addEventListener('click', function () {
        var open = links.classList.toggle('is-open');
        burger.classList.toggle('is-open', open);
        burger.setAttribute('aria-expanded', String(open));
      });
      links.addEventListener('click', function (e) {
        if (e.target.closest('a')) closeMenu();
      });
    }

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') closeMenu();
    });

    if (toTop) {
      toTop.addEventListener('click', function () {
        window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
      });
    }
  })();

  /* ---------------------------------------------------------
     3. Scroll reveal
  --------------------------------------------------------- */
  (function reveal() {
    var items = $$('[data-reveal]');
    if (!items.length) return;

    if (reduceMotion || !('IntersectionObserver' in window)) {
      items.forEach(function (el) { el.classList.add('is-in'); });
      return;
    }

    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var el = entry.target;
        var delay = parseInt(el.getAttribute('data-delay') || '0', 10);
        setTimeout(function () { el.classList.add('is-in'); }, delay);
        io.unobserve(el);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -60px' });

    items.forEach(function (el) { io.observe(el); });
  })();

  /* ---------------------------------------------------------
     4. Animated counters
  --------------------------------------------------------- */
  (function counters() {
    var nums = $$('[data-count]');
    if (!nums.length) return;

    function run(el) {
      var target = parseFloat(el.getAttribute('data-count'));
      var decimals = parseInt(el.getAttribute('data-decimals') || '0', 10);
      var suffix = el.getAttribute('data-suffix') || '';
      var prefix = el.getAttribute('data-prefix') || '';

      if (reduceMotion) {
        el.textContent = prefix + target.toFixed(decimals) + suffix;
        return;
      }

      var duration = 1600;
      var start = null;

      function frame(ts) {
        if (start === null) start = ts;
        var p = Math.min((ts - start) / duration, 1);
        var eased = 1 - Math.pow(1 - p, 3);   // easeOutCubic
        el.textContent = prefix + (target * eased).toFixed(decimals) + suffix;
        if (p < 1) requestAnimationFrame(frame);
      }
      requestAnimationFrame(frame);
    }

    if (!('IntersectionObserver' in window)) { nums.forEach(run); return; }

    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        run(entry.target);
        io.unobserve(entry.target);
      });
    }, { threshold: 0.5 });

    nums.forEach(function (el) { io.observe(el); });
  })();

  /* ---------------------------------------------------------
     5. Service filter tabs
  --------------------------------------------------------- */
  (function serviceFilters() {
    var tabs = $$('[data-filter]');
    var cards = $$('#servicesGrid .svc-card');
    if (!tabs.length || !cards.length) return;

    tabs.forEach(function (tab) {
      tab.addEventListener('click', function () {
        var filter = tab.getAttribute('data-filter');

        tabs.forEach(function (t) {
          var active = t === tab;
          t.classList.toggle('is-active', active);
          t.setAttribute('aria-selected', String(active));
        });

        cards.forEach(function (card, i) {
          var cats = (card.getAttribute('data-cat') || '').split(/\s+/);
          var show = filter === 'all' || cats.indexOf(filter) !== -1;
          card.classList.toggle('is-hidden', !show);
          if (show) {
            // Restart the entry animation so the grid re-flows with life.
            card.style.animation = 'none';
            void card.offsetWidth;
            card.style.animation = '';
            card.style.animationDelay = (i * 45) + 'ms';
          }
        });
      });
    });

    // Spotlight follow on service cards
    if (!reduceMotion) {
      cards.forEach(function (card) {
        card.addEventListener('pointermove', function (e) {
          var r = card.getBoundingClientRect();
          card.style.setProperty('--mx', (e.clientX - r.left) + 'px');
          card.style.setProperty('--my', (e.clientY - r.top) + 'px');
        });
      });
    }
  })();

  /* ---------------------------------------------------------
     6. Step tabs
  --------------------------------------------------------- */
  (function stepTabs() {
    var tabs = $$('[data-step]');
    var panels = $$('[data-panel]');
    if (!tabs.length) return;

    tabs.forEach(function (tab) {
      tab.addEventListener('click', function () {
        var id = tab.getAttribute('data-step');
        tabs.forEach(function (t) {
          var active = t === tab;
          t.classList.toggle('is-active', active);
          t.setAttribute('aria-selected', String(active));
        });
        panels.forEach(function (p) {
          p.classList.toggle('is-active', p.getAttribute('data-panel') === id);
        });
      });
    });

    // Auto-advance until the user takes control
    if (reduceMotion) return;
    var idx = 0, paused = false;
    var wrap = $('.steps__wrap');
    if (wrap) {
      wrap.addEventListener('pointerenter', function () { paused = true; });
      wrap.addEventListener('click', function () { paused = true; });
    }
    setInterval(function () {
      if (paused || !isInViewport(wrap)) return;
      idx = (idx + 1) % tabs.length;
      tabs[idx].click();
    }, 6000);
  })();

  /* ---------------------------------------------------------
     7. Review tabs (owners / guests)
  --------------------------------------------------------- */
  (function reviewTabs() {
    var tabs = $$('[data-review]');
    var panes = $$('[data-review-pane]');
    if (!tabs.length) return;

    tabs.forEach(function (tab) {
      tab.addEventListener('click', function () {
        var id = tab.getAttribute('data-review');
        tabs.forEach(function (t) {
          var active = t === tab;
          t.classList.toggle('is-active', active);
          t.setAttribute('aria-selected', String(active));
        });
        panes.forEach(function (p) {
          p.classList.toggle('is-active', p.getAttribute('data-review-pane') === id);
        });
      });
    });
  })();

  /* ---------------------------------------------------------
     8. Accordion
  --------------------------------------------------------- */
  (function accordion() {
    var items = $$('.acc');
    if (!items.length) return;

    items.forEach(function (item) {
      var head = $('.acc__head', item);
      if (!head) return;
      head.addEventListener('click', function () {
        var isOpen = item.classList.contains('is-open');
        items.forEach(function (other) {
          other.classList.remove('is-open');
          var h = $('.acc__head', other);
          if (h) h.setAttribute('aria-expanded', 'false');
        });
        if (!isOpen) {
          item.classList.add('is-open');
          head.setAttribute('aria-expanded', 'true');
        }
      });
    });

    items[0].classList.add('is-open');
    $('.acc__head', items[0]).setAttribute('aria-expanded', 'true');
  })();

  /* ---------------------------------------------------------
     9. Carousels — arrows, drag-to-scroll, keyboard
  --------------------------------------------------------- */
  (function carousels() {
    $$('[data-carousel]').forEach(function (carousel) {
      var name = carousel.getAttribute('data-carousel');
      var track = $('[data-carousel-track]', carousel);
      var prev = $('[data-carousel-prev="' + name + '"]');
      var next = $('[data-carousel-next="' + name + '"]');
      if (!track) return;

      function step() {
        var first = track.children[0];
        if (!first) return carousel.clientWidth * 0.8;
        var gap = parseFloat(getComputedStyle(track).columnGap || getComputedStyle(track).gap || '22');
        return first.getBoundingClientRect().width + (isNaN(gap) ? 22 : gap);
      }

      function slide(dir) {
        carousel.scrollBy({ left: dir * step(), behavior: reduceMotion ? 'auto' : 'smooth' });
      }

      if (prev) prev.addEventListener('click', function () { slide(-1); });
      if (next) next.addEventListener('click', function () { slide(1); });

      function updateButtons() {
        var max = carousel.scrollWidth - carousel.clientWidth - 2;
        if (prev) prev.disabled = carousel.scrollLeft <= 2;
        if (next) next.disabled = carousel.scrollLeft >= max;
      }
      carousel.addEventListener('scroll', updateButtons, { passive: true });
      window.addEventListener('resize', updateButtons);
      setTimeout(updateButtons, 100);

      // Drag / swipe
      var down = false, startX = 0, startScroll = 0, moved = 0;

      carousel.addEventListener('pointerdown', function (e) {
        if (e.pointerType === 'mouse' && e.button !== 0) return;
        down = true; moved = 0;
        startX = e.clientX;
        startScroll = carousel.scrollLeft;
        carousel.classList.add('is-dragging');
      });

      carousel.addEventListener('pointermove', function (e) {
        if (!down) return;
        var dx = e.clientX - startX;
        moved = Math.abs(dx);
        if (moved > 4) {
          carousel.scrollLeft = startScroll - dx;
          e.preventDefault();
        }
      });

      function endDrag() {
        if (!down) return;
        down = false;
        carousel.classList.remove('is-dragging');
      }
      carousel.addEventListener('pointerup', endDrag);
      carousel.addEventListener('pointercancel', endDrag);
      carousel.addEventListener('pointerleave', endDrag);

      // Suppress accidental clicks after a drag
      carousel.addEventListener('click', function (e) {
        if (moved > 6) { e.preventDefault(); e.stopPropagation(); }
      }, true);

      // Keyboard
      carousel.setAttribute('tabindex', '0');
      carousel.addEventListener('keydown', function (e) {
        if (e.key === 'ArrowRight') { slide(1); e.preventDefault(); }
        if (e.key === 'ArrowLeft')  { slide(-1); e.preventDefault(); }
      });
    });
  })();

  /* ---------------------------------------------------------
     10. Earnings calculator
     Indicative ADR by city (£) and bedroom multipliers.
  --------------------------------------------------------- */
  (function calculator() {
    var form = $('#calcForm');
    if (!form) return;

    var CITY = {
      London:      { adr: 165, occ: 0.78 },
      Oxford:      { adr: 132, occ: 0.76 },
      Cambridge:   { adr: 128, occ: 0.76 },
      Brighton:    { adr: 126, occ: 0.75 },
      Bristol:     { adr: 118, occ: 0.77 },
      Bath:        { adr: 124, occ: 0.76 },
      Reading:     { adr: 110, occ: 0.74 },
      Manchester:  { adr: 112, occ: 0.78 },
      Birmingham:  { adr: 104, occ: 0.76 },
      Cardiff:     { adr: 108, occ: 0.79 },
      Southampton: { adr: 102, occ: 0.74 },
      York:        { adr: 116, occ: 0.77 },
      Leeds:       { adr: 100, occ: 0.76 },
      Liverpool:   { adr: 102, occ: 0.78 },
      Newcastle:   { adr: 98,  occ: 0.76 },
      Nottingham:  { adr: 96,  occ: 0.75 },
      Sheffield:   { adr: 92,  occ: 0.75 },
      Leicester:   { adr: 90,  occ: 0.74 },
      Swansea:     { adr: 94,  occ: 0.76 },
      Newport:     { adr: 88,  occ: 0.75 }
    };
    var BED_MULT = { 1: 1, 2: 1.42, 3: 1.85, 4: 2.3, 5: 2.75 };
    var DEFAULT = { adr: 100, occ: 0.75 };

    var emailField = $('#email').closest('.field');

    function money(n) {
      return '£' + Math.round(n).toLocaleString('en-GB');
    }

    function valid(email) {
      return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email);
    }

    form.addEventListener('submit', function (e) {
      e.preventDefault();

      var beds = $('#bedrooms').value;
      var city = $('#city').value;
      var email = $('#email').value.trim();

      if (!valid(email)) {
        emailField.classList.add('has-error');
        $('#email').focus();
        return;
      }
      emailField.classList.remove('has-error');

      var base = CITY[city] || DEFAULT;
      var mult = BED_MULT[beds] || 1;

      var adr = base.adr * mult;
      var occ = base.occ;
      var monthly = adr * occ * 30.4;
      var annual = monthly * 12;

      $('#calcBadge').textContent = city + ' · ' + beds + ' Bed';
      $('#figAdr').textContent = money(adr);
      $('#figOcc').textContent = Math.round(occ * 100) + '%';
      $('#figEmail').textContent = email;

      var result = $('#calcResult');
      result.hidden = false;

      // Count both headline figures up
      countTo($('#figMonthly'), monthly);
      countTo($('#figAnnual'), annual);

      // ADR bar is scaled against a £450/night ceiling so it stays readable.
      requestAnimationFrame(function () {
        $('#barAdr').style.width = Math.min((adr / 450) * 100, 100) + '%';
        $('#barOcc').style.width = (occ * 100) + '%';
      });

      result.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'center' });
      toast('Estimate ready — we\'ll email a full breakdown to ' + email);
    });

    function countTo(el, value) {
      if (reduceMotion) { el.textContent = money(value); return; }
      var duration = 1200, start = null;
      function frame(ts) {
        if (start === null) start = ts;
        var p = Math.min((ts - start) / duration, 1);
        var eased = 1 - Math.pow(1 - p, 3);
        el.textContent = money(value * eased);
        if (p < 1) requestAnimationFrame(frame);
      }
      requestAnimationFrame(frame);
    }

    $('#email').addEventListener('input', function () {
      emailField.classList.remove('has-error');
    });
  })();

  /* ---------------------------------------------------------
     11. Contact form
     No backend yet — validates and hands off to mailto.
  --------------------------------------------------------- */
  (function contactForm() {
    var form = $('#contactForm');
    if (!form) return;
    var status = $('#contactStatus');

    form.addEventListener('submit', function (e) {
      e.preventDefault();

      var name = $('#cName').value.trim();
      var email = $('#cEmail').value.trim();
      var phone = $('#cPhone').value.trim();
      var props = $('#cProps').value;
      var msg = $('#cMsg').value.trim();

      if (!name || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
        status.textContent = 'Please add your name and a valid email.';
        status.style.color = '#ff9d9d';
        return;
      }

      var body = [
        'Name: ' + name,
        'Email: ' + email,
        'Phone: ' + (phone || '—'),
        'Portfolio: ' + props,
        '',
        msg || '(no message)'
      ].join('\n');

      window.location.href = 'mailto:info@stayright.co.uk'
        + '?subject=' + encodeURIComponent('Airbnb management enquiry — ' + name)
        + '&body=' + encodeURIComponent(body);

      status.style.color = '';
      status.textContent = 'Opening your email client…';
      toast('Thanks ' + name.split(' ')[0] + ' — your enquiry is ready to send.');
    });
  })();

  /* ---------------------------------------------------------
     12. Toast
  --------------------------------------------------------- */
  var toastTimer;
  function toast(message) {
    var el = $('#toast');
    if (!el) return;
    el.textContent = message;
    el.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.classList.remove('is-visible'); }, 4200);
  }

  /* ---------------------------------------------------------
     13. Helpers
  --------------------------------------------------------- */
  function isInViewport(el) {
    if (!el) return false;
    var r = el.getBoundingClientRect();
    return r.top < window.innerHeight && r.bottom > 0;
  }

  /* ---------------------------------------------------------
     14. Content protection
     Deters casual copying. Note: anything shipped to a browser
     can still be read by a determined visitor — this raises the
     bar, it is not real security.
  --------------------------------------------------------- */
  (function protect() {
    document.body.classList.add('is-locked');

    var EDITABLE = /^(INPUT|TEXTAREA|SELECT)$/;
    function isEditable(node) {
      return node && (EDITABLE.test(node.tagName) || node.isContentEditable);
    }

    // Right click
    document.addEventListener('contextmenu', function (e) {
      if (isEditable(e.target)) return;
      e.preventDefault();
      toast('Right click is disabled on this site.');
    });

    // Drag of images
    document.addEventListener('dragstart', function (e) {
      if (e.target.tagName === 'IMG') e.preventDefault();
    });

    // Copy / cut / selection outside form fields
    ['copy', 'cut'].forEach(function (type) {
      document.addEventListener(type, function (e) {
        if (isEditable(e.target)) return;
        e.preventDefault();
      });
    });

    document.addEventListener('selectstart', function (e) {
      if (isEditable(e.target)) return;
      e.preventDefault();
    });

    // Devtools / view-source shortcuts
    document.addEventListener('keydown', function (e) {
      var k = (e.key || '').toLowerCase();

      if (e.key === 'F12') { e.preventDefault(); toast('Developer tools are disabled.'); return; }

      if (e.ctrlKey && e.shiftKey && ['i', 'j', 'c', 'k'].indexOf(k) !== -1) {
        e.preventDefault(); toast('Developer tools are disabled.'); return;
      }

      if ((e.ctrlKey || e.metaKey) && ['u', 's', 'p'].indexOf(k) !== -1) {
        e.preventDefault(); toast('This action is disabled.'); return;
      }

      // Ctrl+A outside form fields
      if ((e.ctrlKey || e.metaKey) && k === 'a' && !isEditable(e.target)) {
        e.preventDefault();
      }
    });
  })();

})();
