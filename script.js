/* ════════════════════════════════════════════════════════════
   JAZ THE FASHION STUDIO — script.js  (Final Complete)
   ✓ Works 100% locally — no external JS dependency
   ✓ Bulletproof loader — guaranteed 3s kill
   ✓ All IDs matched exactly to index.html
   ✓ Fully responsive — recalculates on resize
   ✓ Zero-error form validation + success state
   ✓ Smooth lightbox zoom + arrow + keyboard nav
   ✓ Animated filter pill (sliding ink)
   ✓ Auto + manual testimonials slider
   ✓ Hero fullscreen slideshow (Ken Burns)
   ✓ Count-up counters (IntersectionObserver)
   ✓ Scroll-reveal animations
   ✓ Active nav highlight on scroll
   ✓ Sticky nav scroll shadow
   ✓ Mobile hamburger menu
   ✓ Back-to-top + floating buttons
   ✓ Newsletter submit
   ✓ Lazy image fade-in
════════════════════════════════════════════════════════════ */
'use strict';

/* ────────────────────────────────────────────────────────────
   0. LOADER — guaranteed removal (never block page)
   ──────────────────────────────────────────────────────────── */
var _loaderDone = false;

function _killLoader() {
  if (_loaderDone) return;
  _loaderDone = true;
  var el = document.getElementById('loader');
  if (el) el.classList.add('gone');
  document.body.style.overflow   = '';
  document.body.style.opacity    = '1';
}

/* Hide body until ready — but show within 150ms of DOMReady regardless */
document.body.style.overflow   = 'hidden';
document.body.style.opacity    = '0';
document.body.style.transition = 'opacity 0.5s ease';

/* Hard kill: 3.2s max — covers slow CDN + offline */
setTimeout(_killLoader, 3200);
/* Also kill on window.load (images done) */
window.addEventListener('load', function () {
  setTimeout(_killLoader, 350);
});

/* ────────────────────────────────────────────────────────────
   1. DOM READY — initialise everything
   ──────────────────────────────────────────────────────────── */
document.addEventListener('DOMContentLoaded', function () {

  /* Reveal body fast so content isn't invisible if loader already gone */
  setTimeout(function () {
    document.body.style.opacity = '1';
  }, 150);

  _initNav();
  _initHeroSlider();
  _initHeroCounters();
  _initScrollReveal();
  _initSectionCounters();
  _initFilterTabs();
  _initLightbox();
  _initTestiSlider();
  _initBookingForm();
  _initFloatingButtons();
  _initNewsletter();
  _initActiveNav();
  _initLazyImages();
});

/* ════════════════════════════════════════════════════════════
   NAV — sticky shadow + mobile hamburger
   ════════════════════════════════════════════════════════════ */
function _initNav() {
  var nav  = document.getElementById('nav');
  var ham  = document.getElementById('nav-ham');
  var menu = document.getElementById('nav-menu');
  if (!nav) return;

  /* Sticky shadow */
  function onScroll() {
    nav.classList.toggle('scrolled', window.scrollY > 60);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  if (!ham || !menu) return;

  /* Add mobile Book CTA inside menu once */
  if (!menu.querySelector('.nav-cta-m')) {
    var li = document.createElement('li');
    li.className = 'nav-cta-m';
    li.innerHTML = '<a href="#booking">Book Appointment</a>';
    menu.appendChild(li);
  }

  /* Toggle */
  ham.addEventListener('click', function () {
    var open = ham.classList.toggle('open');
    menu.classList.toggle('open', open);
    /* Prevent body scroll when menu open on mobile */
    document.body.style.overflow = open ? 'hidden' : '';
  });

  /* Close on any link click */
  menu.querySelectorAll('a').forEach(function (a) {
    a.addEventListener('click', function () {
      ham.classList.remove('open');
      menu.classList.remove('open');
      document.body.style.overflow = '';
    });
  });
}

/* ════════════════════════════════════════════════════════════
   HERO FULLSCREEN SLIDESHOW
   3 slides auto-rotate every 5.5s, Ken Burns effect per slide
   ════════════════════════════════════════════════════════════ */
function _initHeroSlider() {
  var slides = document.querySelectorAll('.hero-slide');
  var dots   = document.querySelectorAll('.hd');
  if (!slides.length) return;

  var cur   = 0;
  var timer = null;

  /* Pause all non-active slide animations upfront */
  slides.forEach(function (s, i) {
    if (i !== 0) s.style.animationPlayState = 'paused';
  });

  function activate(idx) {
    /* Deactivate current */
    slides[cur].classList.remove('active');
    slides[cur].style.animationPlayState = 'paused';
    if (dots[cur]) dots[cur].classList.remove('active');

    /* Activate new */
    cur = ((idx % slides.length) + slides.length) % slides.length;
    slides[cur].classList.add('active');
    slides[cur].style.animationPlayState = 'running';
    if (dots[cur]) dots[cur].classList.add('active');
  }

  function startAuto() {
    timer = setInterval(function () { activate(cur + 1); }, 5500);
  }
  function resetAuto() { clearInterval(timer); startAuto(); }

  /* Dot clicks */
  dots.forEach(function (d) {
    d.addEventListener('click', function () {
      var idx = parseInt(d.dataset.i, 10);
      if (!isNaN(idx)) { activate(idx); resetAuto(); }
    });
  });

  startAuto();
}

/* ════════════════════════════════════════════════════════════
   HERO BADGE COUNTERS  (.hcnt[data-target])
   Run immediately on DOMReady — no scroll trigger needed
   ════════════════════════════════════════════════════════════ */
function _initHeroCounters() {
  document.querySelectorAll('.hcnt[data-target]').forEach(function (el) {
    var target = parseInt(el.dataset.target, 10);
    if (isNaN(target)) return;
    _animCount(el, target, function (v) {
      el.textContent = v >= 1000 ? (v / 1000).toFixed(1) + 'K+' : v + '+';
    });
  });
}

/* ════════════════════════════════════════════════════════════
   SCROLL REVEAL  ([data-aos] with optional data-delay)
   ════════════════════════════════════════════════════════════ */
function _initScrollReveal() {
  var els = document.querySelectorAll('[data-aos]');

  if (!window.IntersectionObserver) {
    /* Fallback: show everything immediately */
    els.forEach(function (el) { el.classList.add('visible'); });
    return;
  }

  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (!entry.isIntersecting) return;
      var el    = entry.target;
      var delay = parseInt(el.dataset.delay || '0', 10);
      setTimeout(function () { el.classList.add('visible'); }, delay);
      io.unobserve(el);
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });

  els.forEach(function (el) { io.observe(el); });
}

/* ════════════════════════════════════════════════════════════
   SECTION COUNT-UP COUNTERS  (.cnt[data-target])
   ════════════════════════════════════════════════════════════ */
function _initSectionCounters() {
  var els = document.querySelectorAll('.cnt[data-target]');

  if (!window.IntersectionObserver) {
    els.forEach(function (el) {
      var t = parseInt(el.dataset.target, 10);
      if (!isNaN(t)) el.textContent = t >= 1000 ? (t / 1000).toFixed(1) + 'K' : t;
    });
    return;
  }

  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (!entry.isIntersecting) return;
      var el = entry.target;
      var t  = parseInt(el.dataset.target, 10);
      if (!isNaN(t)) {
        _animCount(el, t, function (v) {
          el.textContent = v >= 1000 ? (v / 1000).toFixed(1) + 'K' : String(v);
        });
      }
      io.unobserve(el);
    });
  }, { threshold: 0.3 });

  els.forEach(function (el) { io.observe(el); });
}

/* Shared eased count-up */
function _animCount(el, target, render) {
  var duration = 1800;
  var startTs  = performance.now();
  (function tick(now) {
    var progress = Math.min((now - startTs) / duration, 1);
    var eased    = 1 - Math.pow(1 - progress, 4); /* ease-out-quart */
    render(Math.round(eased * target));
    if (progress < 1) requestAnimationFrame(tick);
  })(startTs);
}

/* ════════════════════════════════════════════════════════════
   COLLECTION FILTER TABS
   Animated sliding ink pill + grid item fade/scale stagger
   ════════════════════════════════════════════════════════════ */
function _initFilterTabs() {
  var bar   = document.getElementById('cf-bar');
  var ink   = document.getElementById('cf-ink');
  var btns  = document.querySelectorAll('.cf-btn');
  var items = document.querySelectorAll('.cg');
  if (!btns.length) return;

  /* Move ink under a given button */
  function moveInk(btn) {
    if (!ink || !bar) return;
    var barRect = bar.getBoundingClientRect();
    var btnRect = btn.getBoundingClientRect();
    ink.style.left  = (btnRect.left - barRect.left) + 'px';
    ink.style.width = btnRect.width + 'px';
  }

  /* Show / hide gallery items with staggered animation */
  function applyFilter(filter) {
    var visibleCount = 0;
    items.forEach(function (item) {
      var show = (filter === 'all') || (item.dataset.c === filter);
      if (show) {
        item.style.display = '';
        /* Stagger reveal */
        var delay = (visibleCount % 4) * 60;
        visibleCount++;
        item.style.opacity   = '0';
        item.style.transform = 'scale(0.93)';
        item.style.transition = '';
        setTimeout(function () {
          item.style.transition = 'opacity 0.38s ease, transform 0.38s ease';
          item.style.opacity    = '1';
          item.style.transform  = 'scale(1)';
        }, delay);
      } else {
        item.style.transition = 'opacity 0.2s ease';
        item.style.opacity    = '0';
        setTimeout(function () {
          item.style.display = 'none';
        }, 220);
      }
    });
  }

  /* Click handler */
  btns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      btns.forEach(function (b) { b.classList.remove('active'); });
      btn.classList.add('active');
      moveInk(btn);
      applyFilter(btn.dataset.f);
    });
  });

  /* Position ink initially after layout settles */
  function positionInkOnActive() {
    var active = bar ? bar.querySelector('.cf-btn.active') : null;
    if (active) moveInk(active);
  }
  setTimeout(positionInkOnActive, 280);
  window.addEventListener('load', positionInkOnActive);

  /* Reposition on resize */
  var _resizeTimer;
  window.addEventListener('resize', function () {
    clearTimeout(_resizeTimer);
    _resizeTimer = setTimeout(positionInkOnActive, 200);
  }, { passive: true });
}

/* ════════════════════════════════════════════════════════════
   LIGHTBOX
   Click image or + button → zoom-in popup
   ← → arrows, keyboard ArrowLeft/ArrowRight/Escape
   Smooth zoom-in open, zoom-out nav, zoom-out close
   ════════════════════════════════════════════════════════════ */
var _lb = { items: [], cur: 0 };

function _initLightbox() {
  var lb      = document.getElementById('lb');
  var lbBg    = document.getElementById('lb-bg');
  var lbClose = document.getElementById('lb-close');
  var lbPrev  = document.getElementById('lb-prev');
  var lbNext  = document.getElementById('lb-next');
  if (!lb) return;

  /* Backdrop + close button */
  if (lbBg)    lbBg.addEventListener('click', _lbClose);
  if (lbClose) lbClose.addEventListener('click', _lbClose);

  /* Arrow buttons */
  if (lbPrev) lbPrev.addEventListener('click', function () { _lbNav(-1); });
  if (lbNext) lbNext.addEventListener('click', function () { _lbNav(1);  });

  /* Keyboard */
  document.addEventListener('keydown', function (e) {
    if (!lb.classList.contains('open')) return;
    if (e.key === 'Escape')     _lbClose();
    if (e.key === 'ArrowLeft')  _lbNav(-1);
    if (e.key === 'ArrowRight') _lbNav(1);
  });

  /* Bind each .cg card and its .cg-plus button */
  document.querySelectorAll('.cg').forEach(function (card) {
    /* Clicking the card body */
    card.addEventListener('click', function (e) {
      /* If plus button was clicked it handles itself below — skip here */
      if (e.target.closest('.cg-plus')) return;
      _lbOpen(card);
    });

    /* Clicking the + zoom button */
    var plusBtn = card.querySelector('.cg-plus');
    if (plusBtn) {
      plusBtn.addEventListener('click', function (e) {
        e.stopPropagation(); /* prevent card click firing too */
        _lbOpen(card);
      });
    }
  });
}

function _lbOpen(clickedCard) {
  /* Collect only currently visible cards */
  _lb.items = Array.from(document.querySelectorAll('.cg')).filter(function (c) {
    return c.style.display !== 'none';
  });
  _lb.cur = _lb.items.indexOf(clickedCard);
  if (_lb.cur < 0) _lb.cur = 0;

  var lb = document.getElementById('lb');
  lb.classList.add('open');
  document.body.style.overflow = 'hidden';
  _lbShow(_lb.cur, true /* first open = zoom-in */);
}

function _lbShow(idx, isFirst) {
  var item  = _lb.items[idx];
  if (!item) return;

  var stage   = document.getElementById('lb-stage');
  var lbImg   = document.getElementById('lb-img');
  var lbLabel = document.getElementById('lb-label');
  var lbCtr   = document.getElementById('lb-counter');
  if (!stage || !lbImg) return;

  function _swap() {
    /* Build highest-quality URL: replace w=NNN with w=1600 */
    var src = item.querySelector('img').src;
    src = src.replace(/([?&])w=\d+/, '$1w=1600');
    lbImg.src = src;
    if (lbLabel) lbLabel.textContent = item.dataset.name || '';
    if (lbCtr)   lbCtr.textContent   = (idx + 1) + ' / ' + _lb.items.length;

    /* Trigger zoom-in animation */
    stage.classList.remove('lb-in', 'lb-out');
    void stage.offsetWidth; /* force reflow so animation replays */
    stage.classList.add('lb-in');
  }

  if (isFirst) {
    _swap();
  } else {
    /* Zoom-out current, then swap */
    stage.classList.remove('lb-in');
    stage.classList.add('lb-out');
    setTimeout(function () {
      stage.classList.remove('lb-out');
      _swap();
    }, 210);
  }

  _lb.cur = idx;
}

function _lbNav(dir) {
  var n = _lb.cur + dir;
  if (n < 0) n = _lb.items.length - 1;
  if (n >= _lb.items.length) n = 0;
  _lbShow(n, false);
}

function _lbClose() {
  var lb    = document.getElementById('lb');
  var stage = document.getElementById('lb-stage');
  if (stage) {
    stage.classList.remove('lb-in');
    stage.classList.add('lb-out');
    setTimeout(function () {
      lb.classList.remove('open');
      stage.classList.remove('lb-out');
      document.body.style.overflow = '';
    }, 230);
  } else {
    lb.classList.remove('open');
    document.body.style.overflow = '';
  }
}

/* ════════════════════════════════════════════════════════════
   TESTIMONIALS SLIDER
   Auto 5s, prev/next buttons, dot indicators
   Responsive: 3-up (desktop) → 2-up (tablet) → 1-up (mobile)
   ════════════════════════════════════════════════════════════ */
function _initTestiSlider() {
  var rail = document.getElementById('testi-rail');
  var dots = document.getElementById('tc-dots');
  var prev = document.getElementById('tc-prev');
  var next = document.getElementById('tc-next');
  if (!rail) return;

  var cards = Array.from(rail.querySelectorAll('.tc'));
  if (!cards.length) return;

  var cur   = 0;
  var timer = null;

  function _perPage() {
    var w = window.innerWidth;
    if (w <= 640)  return 1;
    if (w <= 1024) return 2;
    return 3;
  }

  function _pages() {
    return Math.ceil(cards.length / _perPage());
  }

  function _buildDots() {
    if (!dots) return;
    dots.innerHTML = '';
    var n = _pages();
    for (var i = 0; i < n; i++) {
      (function (pageIdx) {
        var d = document.createElement('button');
        d.className = 'tc-dot' + (pageIdx === cur ? ' active' : '');
        d.setAttribute('aria-label', 'Page ' + (pageIdx + 1));
        d.addEventListener('click', function () { _goTo(pageIdx); _resetTimer(); });
        dots.appendChild(d);
      })(i);
    }
  }

  function _goTo(idx) {
    var maxPage = _pages() - 1;
    cur = idx < 0 ? maxPage : idx > maxPage ? 0 : idx;

    /* Card width from actual DOM — accurate after layout */
    var rect = cards[0].getBoundingClientRect();
    var cardW = (rect.width > 10 ? rect.width : cards[0].offsetWidth) || 340;
    var gap   = 24;

    rail.style.transform = 'translateX(-' + (cur * _perPage() * (cardW + gap)) + 'px)';

    /* Update dots */
    if (dots) {
      dots.querySelectorAll('.tc-dot').forEach(function (d, i) {
        d.classList.toggle('active', i === cur);
      });
    }
  }

  function _startTimer() { timer = setInterval(function () { _goTo(cur + 1); }, 5000); }
  function _resetTimer()  { clearInterval(timer); _startTimer(); }

  if (prev) prev.addEventListener('click', function () { _goTo(cur - 1); _resetTimer(); });
  if (next) next.addEventListener('click', function () { _goTo(cur + 1); _resetTimer(); });

  /* Rebuild on resize */
  var _rto;
  window.addEventListener('resize', function () {
    clearTimeout(_rto);
    _rto = setTimeout(function () {
      cur = 0;
      _buildDots();
      _goTo(0);
    }, 200);
  }, { passive: true });

  /* Init */
  _buildDots();
  setTimeout(function () { _goTo(0); }, 80); /* after first paint */
  _startTimer();
}

/* ════════════════════════════════════════════════════════════
   BOOKING FORM
   Validation + floating labels + success message
   ════════════════════════════════════════════════════════════ */
function _initBookingForm() {
  var form = document.getElementById('bk-form');
  if (!form) return;

  form.addEventListener('submit', function (e) {
    e.preventDefault();

    var allValid = true;

    form.querySelectorAll('[required]').forEach(function (field) {
      /* Reset */
      field.style.borderColor = '';
      var val = (field.value || '').trim();

      var invalid = false;
      if (field.tagName === 'SELECT' && !val)  invalid = true;
      else if (field.type === 'email' && val && !val.includes('@')) invalid = true;
      else if (!val) invalid = true;

      if (invalid) {
        field.style.borderColor = 'rgba(232,82,122,0.75)';
        field.style.boxShadow   = '0 0 0 3px rgba(232,82,122,0.15)';
        allValid = false;
      }
    });

    if (!allValid) return;

    /* Submit state */
    var btn = form.querySelector('[type="submit"]');
    if (btn) {
      btn.innerHTML  = '<i class="fa-solid fa-circle-notch fa-spin"></i> Booking…';
      btn.disabled   = true;
    }

    /* Simulate server response */
    setTimeout(function () {
      var ok = document.getElementById('bf-ok');
      if (ok) ok.classList.add('show');
      form.reset();
      /* Reset border colors */
      form.querySelectorAll('input,select,textarea').forEach(function (f) {
        f.style.borderColor = '';
        f.style.boxShadow   = '';
      });
      if (btn) {
        btn.innerHTML = '<i class="fa-solid fa-calendar-check"></i>Confirm Appointment';
        btn.disabled  = false;
      }
    }, 1500);
  });
}

/* ════════════════════════════════════════════════════════════
   FLOATING BUTTONS — WhatsApp pulse (CSS), Book Now, Back-to-top
   ════════════════════════════════════════════════════════════ */
function _initFloatingButtons() {
  var topBtn = document.getElementById('fab-top');
  if (!topBtn) return;

  window.addEventListener('scroll', function () {
    topBtn.classList.toggle('on', window.scrollY > 400);
  }, { passive: true });

  topBtn.addEventListener('click', function () {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
}

/* ════════════════════════════════════════════════════════════
   NEWSLETTER — footer email subscribe
   ════════════════════════════════════════════════════════════ */
function _initNewsletter() {
  var btn   = document.getElementById('nl-btn');
  var input = document.getElementById('nl-email');
  if (!btn || !input) return;

  btn.addEventListener('click', function () {
    var val = (input.value || '').trim();
    if (!val || !val.includes('@')) {
      input.style.outline = '2px solid rgba(232,82,122,.6)';
      return;
    }
    input.style.outline = '';
    btn.innerHTML        = '<i class="fa-solid fa-check"></i>';
    btn.style.background = '#4cda9a';
    input.value          = '';
    setTimeout(function () {
      btn.innerHTML        = '<i class="fa-solid fa-paper-plane"></i>';
      btn.style.background = '';
    }, 3000);
  });

  /* Also allow Enter key */
  input.addEventListener('keydown', function (e) {
    if (e.key === 'Enter') btn.click();
  });
}

/* ════════════════════════════════════════════════════════════
   ACTIVE NAV LINK — highlights as user scrolls through sections
   ════════════════════════════════════════════════════════════ */
function _initActiveNav() {
  var links = document.querySelectorAll('.nav-a');
  var sects = Array.from(document.querySelectorAll('section[id]'));
  if (!links.length || !sects.length) return;

  function _updateActive() {
    var scrollY  = window.scrollY;
    var current  = '';
    sects.forEach(function (s) {
      if (scrollY >= s.offsetTop - 130) current = s.id;
    });
    links.forEach(function (link) {
      link.classList.remove('active');
      if (link.getAttribute('href') === '#' + current) link.classList.add('active');
    });
  }

  window.addEventListener('scroll', _updateActive, { passive: true });
  _updateActive(); /* run once on load */
}

/* ════════════════════════════════════════════════════════════
   LAZY IMAGE FADE-IN
   Images fade from 0 → 1 opacity as they load
   ════════════════════════════════════════════════════════════ */
function _initLazyImages() {
  document.querySelectorAll('img').forEach(function (img) {
    img.style.transition = 'opacity 0.5s ease';
    if (img.complete && img.naturalWidth > 0) {
      /* Already loaded — show immediately */
      img.style.opacity = '1';
      return;
    }
    img.style.opacity = '0';
    img.addEventListener('load',  function () { img.style.opacity = '1'; });
    img.addEventListener('error', function () { img.style.opacity = '1'; }); /* show broken img too */
  });
}
