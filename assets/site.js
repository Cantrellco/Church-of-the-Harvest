/* ============================================================================
   CHURCH OF THE HARVEST — the shared behaviour
   Vanilla, no libraries, no build step. One file for every page.

   Each block looks for its own markup and does nothing if it is not there, so
   a page only pays for what it uses.

   Two rules run through all of it:
     - prefers-reduced-motion turns motion off, never content off.
     - nothing here is required to read the page. The authored HTML state is
       the finished state; script only takes things away in order to bring
       them back. If this file fails to load, the site is a complete document.
   ========================================================================= */
(function () {
  'use strict';

  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var coarse = window.matchMedia('(hover:none),(pointer:coarse)').matches;
  var slice = function (n) { return Array.prototype.slice.call(n); };
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return slice((r || document).querySelectorAll(s)); };
  var clamp01 = function (v) { return v < 0 ? 0 : v > 1 ? 1 : v; };

  var COTH = window.COTH = { reduce: reduce, coarse: coarse };

  /* Twelve independent components share this file. A throw inside the
     carousel must not take the reveal observer down with it, so every block
     is called through here and a failure is isolated and reported. */
  function safe(name, fn) {
    try { fn(); }
    catch (e) { if (window.console && console.warn) console.warn('[coth] ' + name + ' failed:', e); }
  }

  /* =======================================================================
     REVEAL
     This runs FIRST and on its own, because the stylesheet has hidden every
     .rv on the strength of the html.js class and this is what gives them
     back. Nothing below may be able to prevent it.

     One observer for the whole page. One-shot: content arrives once and is
     then a document, because prose that fades in and out under the thumb is
     a toy. A visitor returning in the same session sees the page whole.
     ==================================================================== */
  safe('reveal', function () {
    var els = $$('.rv,.rvs,.veil,.empty');
    /* the head script is watching for this: if it never appears, the class
       that hides everything is taken back off */
    COTH.revealed = true;
    if (!els.length) return;

    $$('.rvs').forEach(function (g) {
      slice(g.children).forEach(function (c, i) { c.style.setProperty('--i', i); });
    });

    var SEEN = 'coth:seen:' + location.pathname;
    var seen = false;
    try { seen = !!window.sessionStorage.getItem(SEEN); } catch (e) { }

    if (seen || !('IntersectionObserver' in window)) {
      els.forEach(function (el) { el.classList.add('in'); });
      return;
    }

    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        e.target.classList.add('in');
        io.unobserve(e.target);
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -5% 0px' });
    els.forEach(function (el) { io.observe(el); });

    window.addEventListener('pagehide', function () {
      try { window.sessionStorage.setItem(SEEN, '1'); } catch (e) { }
    });
  });

  /* =======================================================================
     THE FIELD
     Dust in a room, not stars in a void: size variance, a light direction,
     and settling rather than rising. Flat rgba fills only, no gradient and
     no glow. It is the one ambient system on this site, and it is coupled
     to scroll rather than running on its own clock.
     ==================================================================== */
  safe('field', function () {
    var cv = $('#field');
    if (!cv || !cv.getContext) return;
    var ctx = cv.getContext('2d');

    var W = 0, H = 0, dpr = 1;
    var dust = [];
    var COUNT = 190;

    var GOLD = [201, 169, 106];
    var IVORY = [242, 234, 217];
    var AMBER = [176, 132, 72];

    /* the shaft: high and left of centre, tilted like the break in the hero */
    var LX = 0.32, LY = -0.14, ANG = 0.19, SPREAD = 0.25;
    var shaftX = LX;

    /* the pointer stirs the air it passes through. This is the one place the
       pointer and the field meet, and it is why the reticle is not a decal. */
    var ptr = { x: -9999, y: -9999, spd: 0, on: false };

    function litness(x, y) {
      var nx = x / W, ny = y / H;
      var dx = nx - shaftX, dy = ny - LY;
      var perp = Math.abs(dx * Math.cos(ANG) - dy * Math.sin(ANG));
      var t = perp / SPREAD;
      return Math.exp(-t * t * 2.1) * (1 - 0.34 * ny);
    }

    function seed() {
      dust.length = 0;
      for (var i = 0; i < COUNT; i++) {
        var roll = Math.random();
        var settling = roll > 0.34;      /* two thirds settle, a third rides a thermal */
        /* squared distribution: mostly near-invisible, a few catch the light */
        var r = 0.35 + Math.pow(Math.random(), 2.4) * 2.9;
        dust.push({
          x: Math.random() * W, y: Math.random() * H, r: r,
          /* depth, read off size: a big mote is a near mote, and near things
             sweep past faster than far ones. This is the parallax. */
          z: 0.16 + ((r - 0.35) / 2.9) * 0.84,
          vx: (Math.random() - 0.5) * 0.10,
          vy: settling ? (0.015 + Math.random() * 0.09) : -(0.02 + Math.random() * 0.07),
          a: 0.14 + Math.random() * 0.30,
          ph: Math.random() * 6.2832,
          sw: 0.10 + Math.random() * 0.22,
          hot: 0,
          c: roll < 0.56 ? GOLD : (roll < 0.86 ? AMBER : IVORY)
        });
      }
    }

    function size() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      var box = cv.getBoundingClientRect();
      W = Math.max(1, Math.round(box.width));
      H = Math.max(1, Math.round(box.height));
      cv.width = Math.round(W * dpr);
      cv.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      seed();
    }

    function paint() {
      ctx.clearRect(0, 0, W, H);
      for (var i = 0; i < dust.length; i++) {
        var p = dust[i];
        /* a mote is only as bright as the light reaching it */
        var a = p.a * (0.09 + 0.91 * litness(p.x, p.y)) * (1 + p.hot * 1.7);
        if (a < 0.012) continue;
        if (a > 1) a = 1;
        ctx.fillStyle = 'rgba(' + p.c[0] + ',' + p.c[1] + ',' + p.c[2] + ',' + a.toFixed(3) + ')';
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, 6.2832);
        ctx.fill();                       /* flat fill, no shadowBlur, no glow */
      }
    }

    var t = 0;
    var lastScroll = window.pageYOffset || 0;
    var swirl = 0;

    function step() {
      t += 0.006;

      var now = window.pageYOffset || document.documentElement.scrollTop || 0;
      var dy = now - lastScroll;
      lastScroll = now;
      /* clamp so an anchor jump does not fling the whole field at once */
      if (dy > 260) dy = 260; else if (dy < -260) dy = -260;
      /* the disturbance builds while you move and settles when you stop */
      swirl = swirl * 0.90 + dy * 0.10;

      /* the light slides a little as the page descends, so it reads as a
         window being walked past rather than a fixed spotlight */
      var doc = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      shaftX = LX + Math.min(1, now / doc) * 0.14;

      ptr.spd *= 0.86;

      for (var i = 0; i < dust.length; i++) {
        var p = dust[i];
        p.y -= dy * p.z * 0.34;
        p.x += p.vx + Math.sin(t + p.ph) * p.sw * 0.06 + swirl * p.z * p.sw * 0.05;
        p.y += p.vy;

        p.hot *= 0.93;
        if (ptr.on) {
          var ax = p.x - ptr.x, ay = p.y - ptr.y;
          var d2 = ax * ax + ay * ay;
          if (d2 < 19600) {                     /* 140px */
            var d = Math.sqrt(d2) || 1;
            var f = 1 - d / 140;
            var push = f * f * (0.5 + ptr.spd * 0.11) * p.z;
            p.x += (ax / d) * push;
            p.y += (ay / d) * push;
            if (f > p.hot) p.hot = f * 0.85;
          }
        }

        if (p.x < -6) p.x = W + 6; else if (p.x > W + 6) p.x = -6;
        if (p.y < -6) p.y = H + 6; else if (p.y > H + 6) p.y = -6;
      }
      paint();
      window.requestAnimationFrame(step);
    }

    size();
    if (reduce) paint(); else window.requestAnimationFrame(step);

    var rt = null;
    window.addEventListener('resize', function () {
      window.clearTimeout(rt);
      rt = window.setTimeout(function () { size(); if (reduce) paint(); }, 160);
    });

    COTH.stir = function (x, y, spd) {
      ptr.x = x; ptr.y = y; ptr.on = true;
      if (spd > ptr.spd) ptr.spd = spd > 26 ? 26 : spd;
    };
    COTH.unstir = function () { ptr.on = false; };
  });

  /* =======================================================================
     THE PLINTH
     Present from the first pixel on every page, including over the painting,
     and it hides on the way down and returns on the way up.

     Three guards, and each one is a defect that would otherwise ship:
       - it never arms in the top 120px, where it is in nobody's way;
       - it needs 10px of accumulated travel in one direction, so a trackpad
         twitch or a rubber-band cannot make it flicker;
       - it never leaves while it holds the focus, because scrolling a focused
         control off the screen strands a keyboard user, and it never leaves
         under an open overlay, which would take the way out with it.
     ==================================================================== */
  safe('plinth', function () {
    var bar = $('.plinth');
    if (!bar) return;
    var root = document.documentElement;
    var last = window.pageYOffset || 0;
    var acc = 0, ticking = false;

    function check() {
      ticking = false;
      var y = window.pageYOffset || document.documentElement.scrollTop || 0;
      var d = y - last;
      last = y;

      if (root.classList.contains('nav-on') || root.classList.contains('jump-on')) return;
      if (y < 120) { acc = 0; bar.classList.remove('hide'); return; }
      if (bar.contains(document.activeElement)) { bar.classList.remove('hide'); return; }

      acc = (d > 0) === (acc > 0) ? acc + d : d;
      if (acc > 10) bar.classList.add('hide');
      else if (acc < -10) bar.classList.remove('hide');
    }
    window.addEventListener('scroll', function () {
      if (!ticking) { ticking = true; window.requestAnimationFrame(check); }
    }, { passive: true });
    /* a plinth hidden by a scroll must come back the moment something inside
       it is tabbed to, or the focus ring is somewhere off the top of the page */
    bar.addEventListener('focusin', function () { bar.classList.remove('hide'); });
    check();
  });

  /* =======================================================================
     THE STATUS LINE
     One polite live region for the whole site. It is created once, empty, and
     early: a live region that is inserted at the same moment as its message
     is not reliably announced, which is the usual way this is got wrong.
     ==================================================================== */
  safe('status', function () {
    var el = document.createElement('div');
    el.className = 'status';
    el.setAttribute('role', 'status');
    el.setAttribute('aria-live', 'polite');
    document.body.appendChild(el);
    var t = null;

    COTH.status = function (msg, ms) {
      window.clearTimeout(t);
      /* the same string written twice is not a DOM change, so it would not be
         announced the second time. Clearing first and writing on the next
         frame is what makes a repeated message audible. */
      el.textContent = '';
      window.requestAnimationFrame(function () { el.textContent = msg; });
      el.classList.add('on');
      t = window.setTimeout(function () {
        el.classList.remove('on');
        /* the text is left in place: clearing it would re-announce on the next
           message only if the string happened to differ, and an empty region
           read aloud is worse than a stale one nobody can see */
      }, ms || 2600);
    };
  });

  /* =======================================================================
     THE OVERLAY MENU
     Focus is trapped while it is open, the page behind it cannot scroll, and
     Escape always closes. Focus goes to Close first, not the first link,
     because a person who opened it by accident needs the exit.
     ==================================================================== */
  safe('menu', function () {
    var nav = $('.nav');
    var opens = $$('[data-nav-open]');
    if (!nav || !opens.length) return;
    var closes = $$('[data-nav-close]', nav);
    var last = null, scrollY = 0, closeT = null;

    $$('.nav-list li', nav).forEach(function (li, i) { li.style.setProperty('--i', i); });
    $$('.nav-list a', nav).forEach(function (a, i) { a.style.setProperty('--i', i); });

    function focusables() {
      return $$('a[href],button:not([disabled])', nav).filter(function (el) { return el.offsetParent !== null; });
    }

    function open() {
      window.clearTimeout(closeT);
      last = document.activeElement;
      scrollY = window.pageYOffset;
      nav.classList.remove('closing');
      nav.classList.add('on');
      nav.removeAttribute('aria-hidden');
      /* the dock and the plinth read this: neither of them is a second way to
         do what the overlay is already doing */
      document.documentElement.classList.add('nav-on');
      /* scrollbar-gutter keeps the 15px jump away; the fixed body keeps the
         page behind from scrolling under the overlay */
      document.documentElement.style.scrollbarGutter = 'stable';
      document.body.style.position = 'fixed';
      document.body.style.top = -scrollY + 'px';
      document.body.style.width = '100%';
      opens.forEach(function (b) { b.setAttribute('aria-expanded', 'true'); });
      if (closes[0]) window.setTimeout(function () { closes[0].focus(); }, 80);
    }
    function close() {
      nav.classList.add('closing');
      nav.classList.remove('on');
      nav.setAttribute('aria-hidden', 'true');
      document.documentElement.classList.remove('nav-on');
      document.body.style.position = '';
      document.body.style.top = '';
      document.body.style.width = '';
      document.documentElement.style.scrollbarGutter = '';
      window.scrollTo(0, scrollY);
      opens.forEach(function (b) { b.setAttribute('aria-expanded', 'false'); });
      if (last && last.focus) last.focus();
      closeT = window.setTimeout(function () { nav.classList.remove('closing'); }, 320);
    }

    opens.forEach(function (b) { b.setAttribute('aria-expanded', 'false'); b.addEventListener('click', open); });
    closes.forEach(function (b) { b.addEventListener('click', close); });
    nav.setAttribute('aria-hidden', 'true');

    document.addEventListener('keydown', function (e) {
      if (!nav.classList.contains('on')) return;
      if (e.key === 'Escape') { e.preventDefault(); close(); return; }
      if (e.key !== 'Tab') return;
      var f = focusables();
      if (!f.length) return;
      var first = f[0], lastEl = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); lastEl.focus(); }
      else if (!e.shiftKey && document.activeElement === lastEl) { e.preventDefault(); first.focus(); }
    });
  });

  /* =======================================================================
     THE RETICLE
     The native cursor is never hidden: system pointer size, high-contrast
     pointers and pointer trails all matter for this audience, and a second
     visible pointer would simply look broken. So the companion is not a
     pointer. It is a highlight, and it only exists over a target.

     The pointer is tracked at all times regardless, because the field's dust
     is stirred by it whether or not anything is drawn.
     ==================================================================== */
  safe('reticle', function () {
    if (coarse) return;
    var ret = $('.ret');
    var mx = -300, my = -300, rx = -300, ry = -300, px = -300, py = -300;
    var HALF = 60;                       /* ms to close half the remaining gap */
    var lastT = 0, idle = 0, running = false, shown = false;

    document.addEventListener('pointermove', function (e) {
      if (e.pointerType !== 'mouse') return;
      mx = e.clientX; my = e.clientY;
      if (!shown) { shown = true; rx = mx; ry = my; px = mx; py = my; }
      idle = 0;
      if (!running) { running = true; lastT = 0; window.requestAnimationFrame(frame); }
    }, { passive: true });

    document.addEventListener('pointerleave', function () {
      document.body.classList.remove('ret-on', 'ret-lg', 'ret-press');
      shown = false;
      if (COTH.unstir) COTH.unstir();
    });

    function frame(now) {
      var dt = lastT ? Math.min(33, now - lastT) : 16;
      lastT = now;
      var k = reduce ? 1 : 1 - Math.pow(2, -dt / HALF);
      rx += (mx - rx) * k;
      ry += (my - ry) * k;

      if (ret) ret.style.translate = rx.toFixed(1) + 'px ' + ry.toFixed(1) + 'px';

      if (shown && COTH.stir) {
        var sx = mx - px, sy = my - py;
        px = mx; py = my;
        COTH.stir(mx, my, Math.sqrt(sx * sx + sy * sy));
      }

      /* a permanently running rAF is a measurable battery cost, so it stops
         once the pointer has settled and restarts on the next move */
      idle += dt;
      if (Math.abs(mx - rx) < 0.05 && Math.abs(my - ry) < 0.05 && idle > 220) { running = false; return; }
      window.requestAnimationFrame(frame);
    }

    if (!ret || reduce) return;

    /* state is read off whatever is under the pointer, so it keeps working
       for anything added to the page later */
    var LAB = ret.querySelector('b');
    document.addEventListener('pointerover', function (e) {
      var t = e.target;
      if (!t || !t.closest) return;
      var big = t.closest('[data-cursor]');
      var link = t.closest('a[href],button:not([disabled]),summary,[role="option"],input,textarea,select,label');
      var b = document.body.classList;
      b.toggle('ret-on', !!(big || link));
      b.toggle('ret-lg', !!big);
      if (big && LAB) LAB.textContent = big.dataset.cursor;
    }, { passive: true });
    document.addEventListener('pointerdown', function () { document.body.classList.add('ret-press'); });
    document.addEventListener('pointerup', function () { document.body.classList.remove('ret-press'); });
  });

  /* =======================================================================
     ACCORDION
     Native <details>, so keyboard, semantics and find-in-page expansion are
     free. This only adds the height animation's open guard.
     ==================================================================== */
  safe('accordion', function () { $$('.acc details').forEach(function (d) {
    var body = $('.body', d);
    if (!body) return;
    /* find-in-page can open a details element without a click; keep the grid
       row in step when that happens */
    d.addEventListener('toggle', function () {
      if (d.open) d.setAttribute('data-open', ''); else d.removeAttribute('data-open');
    });
  }); });

  /* =======================================================================
     DROPDOWN — the W3C select-only combobox
     DOM focus never enters the listbox; aria-activedescendant moves instead.
     Fires a 'pick' event carrying the chosen value.
     ==================================================================== */
  safe('dropdown', function () { $$('.drop').forEach(function (drop) {
    var btn = $('.drop-btn', drop);
    var list = $('.drop-panel ul', drop);
    if (!btn || !list) return;
    var opts = $$('.drop-opt', list);
    var val = $('.val', btn);
    var cursor = Math.max(0, opts.findIndex(function (o) { return o.getAttribute('aria-selected') === 'true'; }));
    var typed = '', typedAt = 0;

    list.setAttribute('role', 'listbox');
    btn.setAttribute('role', 'combobox');
    btn.setAttribute('aria-haspopup', 'listbox');
    btn.setAttribute('aria-expanded', 'false');
    opts.forEach(function (o, i) {
      o.setAttribute('role', 'option');
      o.style.setProperty('--i', i);
      if (!o.id) o.id = 'opt-' + Math.random().toString(36).slice(2, 8);
      if (!o.hasAttribute('aria-selected')) o.setAttribute('aria-selected', 'false');
    });

    function mark() {
      opts.forEach(function (o, i) { o.classList.toggle('cursor', i === cursor); });
      if (opts[cursor]) {
        btn.setAttribute('aria-activedescendant', opts[cursor].id);
        /* the step everyone skips, and the one zoom users need */
        opts[cursor].scrollIntoView({ block: 'nearest' });
      }
    }
    function open() { drop.classList.add('open'); btn.setAttribute('aria-expanded', 'true'); mark(); }
    function close() { drop.classList.remove('open'); btn.setAttribute('aria-expanded', 'false'); btn.removeAttribute('aria-activedescendant'); }
    function pick(i) {
      if (!opts[i]) return;
      opts.forEach(function (o) { o.setAttribute('aria-selected', 'false'); });
      opts[i].setAttribute('aria-selected', 'true');
      cursor = i;
      if (val) val.textContent = opts[i].dataset.label || opts[i].textContent.trim();
      close();
      btn.focus();
      drop.dispatchEvent(new CustomEvent('pick', {
        bubbles: true,
        detail: { value: opts[i].dataset.value, index: i, label: opts[i].textContent.trim() }
      }));
    }

    btn.addEventListener('click', function () { drop.classList.contains('open') ? close() : open(); });
    opts.forEach(function (o, i) {
      o.addEventListener('click', function () { pick(i); });
      o.addEventListener('pointerenter', function () { cursor = i; mark(); });
    });

    btn.addEventListener('keydown', function (e) {
      var isOpen = drop.classList.contains('open');
      var n = opts.length;
      switch (e.key) {
        case 'ArrowDown':
          e.preventDefault();
          if (e.altKey) { open(); break; }
          if (!isOpen) open(); else { cursor = Math.min(n - 1, cursor + 1); mark(); }
          break;
        case 'ArrowUp':
          e.preventDefault();
          if (e.altKey && isOpen) { pick(cursor); break; }
          if (!isOpen) open(); else { cursor = Math.max(0, cursor - 1); mark(); }
          break;
        case 'Home': if (isOpen) { e.preventDefault(); cursor = 0; mark(); } break;
        case 'End': if (isOpen) { e.preventDefault(); cursor = n - 1; mark(); } break;
        case 'PageDown': if (isOpen) { e.preventDefault(); cursor = Math.min(n - 1, cursor + 10); mark(); } break;
        case 'PageUp': if (isOpen) { e.preventDefault(); cursor = Math.max(0, cursor - 10); mark(); } break;
        case 'Enter': case ' ': e.preventDefault(); isOpen ? pick(cursor) : open(); break;
        case 'Escape': if (isOpen) { e.preventDefault(); close(); } break;   /* closes without changing the value */
        case 'Tab': if (isOpen) { pick(cursor); } break;
        default:
          if (e.key.length === 1 && /\S/.test(e.key)) {
            var t = Date.now();
            typed = (t - typedAt < 500) ? typed + e.key : e.key;
            typedAt = t;
            var hit = opts.findIndex(function (o) {
              return o.textContent.trim().toLowerCase().indexOf(typed.toLowerCase()) === 0;
            });
            if (hit > -1) { if (!isOpen) open(); cursor = hit; mark(); }
          }
      }
    });

    document.addEventListener('pointerdown', function (e) { if (!drop.contains(e.target)) close(); });
  }); });

  /* =======================================================================
     CAROUSEL
     Scroll-snap is the substrate, so the inertia is the platform's own. The
     buttons and the counter sit on top of it; nothing here re-implements
     scrolling.
     ==================================================================== */
  safe('carousel', function () { $$('.car').forEach(function (car) {
    var track = $('.car-track', car);
    if (!track) return;
    var all = $$('.car-slide', track);
    /* a filtered carousel hides slides rather than rebuilding the track, so
       every measurement here has to read the visible set, not the markup */
    var slides = all;
    function visible() { return all.filter(function (s) { return !s.hidden; }); }
    var prev = $('.car-btn.prev', car);
    var next = $('.car-btn.next', car);
    var fill = $('.car-fill', car);
    var count = $('.car-count', car);
    if (!track.hasAttribute('tabindex')) track.tabIndex = 0;

    function step() {
      var v = visible();
      return v.length < 2 ? track.clientWidth : v[1].offsetLeft - v[0].offsetLeft;
    }
    function maxScroll() { return track.scrollWidth - track.clientWidth; }

    function sync() {
      var v = visible();
      var max = maxScroll();
      var p = max > 1 ? track.scrollLeft / max : 0;
      var vis = Math.max(0.06, track.clientWidth / Math.max(1, track.scrollWidth));
      if (fill) {
        /* the bar is full width and scaled down, so both values are
           compositor-only. translate is applied before scale and resolves
           against the element's own (full) width, so the offset is simply
           progress across the leftover track. */
        fill.style.setProperty('--v', vis.toFixed(4));
        fill.style.setProperty('--x', (p * (1 - vis) * 100).toFixed(3) + '%');
      }
      /* when everything fits there is nothing to page through, so the rail
         and its buttons stand down rather than sitting there dead */
      var scrollable = max > 4;
      if (prev) prev.disabled = !scrollable || track.scrollLeft < 4;
      if (next) next.disabled = !scrollable || track.scrollLeft > max - 4;
      var i = Math.min(v.length, Math.round(track.scrollLeft / Math.max(1, step())) + 1);
      if (count) count.innerHTML = v.length ? '<b>' + String(i).padStart(2, '0') + '</b> / ' + String(v.length).padStart(2, '0') : '';
      /* off-screen slides are inert, so tabbing does not wander into them */
      v.forEach(function (s) {
        var r = s.getBoundingClientRect(), tr = track.getBoundingClientRect();
        var out = r.right < tr.left + 8 || r.left > tr.right - 8;
        if (out) s.setAttribute('inert', ''); else s.removeAttribute('inert');
      });
    }

    function go(dir) { track.scrollBy({ left: dir * step(), behavior: reduce ? 'auto' : 'smooth' }); }
    if (prev) prev.addEventListener('click', function () { go(-1); });
    if (next) next.addEventListener('click', function () { go(1); });
    track.addEventListener('scroll', function () { window.requestAnimationFrame(sync); }, { passive: true });
    track.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') { e.preventDefault(); go(1); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); go(-1); }
      else if (e.key === 'Home') { e.preventDefault(); track.scrollTo({ left: 0, behavior: 'smooth' }); }
      else if (e.key === 'End') { e.preventDefault(); track.scrollTo({ left: maxScroll(), behavior: 'smooth' }); }
    });

    sync();
    window.addEventListener('resize', sync);
    window.setTimeout(sync, 300);
  }); });

  /* =======================================================================
     NEXT SUNDAY
     The one computed value on the site. It replaces a literal fallback that
     is already true in the HTML, so a script failure still says something
     correct. No countdown: auto-motion over five seconds trips WCAG 2.2.2
     and a ticking clock reads like a product launch.
     ==================================================================== */
  safe('nextSunday', function () {
    var el = $('[data-next-sunday]');
    if (!el || typeof Intl === 'undefined') return;
    var TZ = 'America/Chicago';

    function partsIn(d) {
      try {
        var f = new Intl.DateTimeFormat('en-US', {
          timeZone: TZ, weekday: 'short', hour: 'numeric', hour12: false,
          year: 'numeric', month: 'numeric', day: 'numeric'
        });
        var o = {};
        f.formatToParts(d).forEach(function (p) { o[p.type] = p.value; });
        return o;
      } catch (e) { return null; }
    }

    var now = new Date();
    var p = partsIn(now);
    if (!p) return;
    var DAYS = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
    var dow = DAYS[p.weekday];
    var hour = parseInt(p.hour, 10);

    if (dow === 0 && hour >= 10 && hour < 12) {
      el.textContent = 'In progress';
      el.removeAttribute('datetime');
      return;
    }
    if (dow === 0 && hour < 10) {
      el.textContent = 'Today';
      return;
    }
    var ahead = (7 - dow) % 7 || 7;
    var target = new Date(now.getTime() + ahead * 86400000);
    try {
      el.textContent = new Intl.DateTimeFormat(undefined, {
        timeZone: TZ, weekday: 'short', month: 'short', day: 'numeric'
      }).format(target);
      var iso = new Intl.DateTimeFormat('en-CA', { timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit' }).format(target);
      el.setAttribute('datetime', iso + 'T10:00');
    } catch (e) { }
  });

  /* =======================================================================
     WORD-BY-WORD LIT TYPE
     Any [data-lit] block: its words rise out of the dark as the block
     crosses the screen. One element per page, and only where the sentence
     is the whole point of the screen it is on.
     ==================================================================== */
  safe('litType', function () {
    var blocks = $$('[data-lit]');
    if (!blocks.length || reduce) return;

    blocks.forEach(function (b) {
      if ($('.lw', b)) return;
      b.innerHTML = b.innerHTML.replace(/(<[^>]+>)|([^\s<]+)/g, function (m, tag, word) {
        return tag ? tag : '<span class="lw">' + word + '</span>';
      });
    });

    var ticking = false;
    function update() {
      ticking = false;
      var vh = window.innerHeight;
      blocks.forEach(function (b) {
        var r = b.getBoundingClientRect();
        if (r.bottom < -40 || r.top > vh + 40) return;
        var ws = $$('.lw', b);
        var p = clamp01((vh * 0.88 - r.top) / (vh * 0.6));
        var n = ws.length;
        ws.forEach(function (w, i) {
          var t = clamp01(p * (n + 5) - i);
          w.style.opacity = (0.13 + 0.87 * t).toFixed(3);
          w.style.translate = '0 ' + ((1 - t) * 10).toFixed(1) + 'px';
        });
      });
    }
    window.addEventListener('scroll', function () {
      if (!ticking) { ticking = true; window.requestAnimationFrame(update); }
    }, { passive: true });
    window.addEventListener('resize', update);
    update();
  });

  /* =======================================================================
     THE LIT SPINE — fallback only
     Where the browser has a view timeline the CSS owns this entirely and
     this loop must not bind at all, or the two would fight.
     ==================================================================== */
  safe('litSpine', function () {
    var steps = $$('.lstep');
    if (!steps.length) return;
    var native = window.CSS && CSS.supports && CSS.supports('animation-timeline', 'view()');
    if (native && !reduce) return;
    if (reduce) { steps.forEach(function (s) { s.classList.add('lit'); }); return; }

    var ticking = false;
    function update() {
      ticking = false;
      if (window.innerWidth < 900) { steps.forEach(function (s) { s.classList.add('lit'); }); return; }
      var vh = window.innerHeight, active = -1;
      steps.forEach(function (s, i) {
        var n = $('.n', s);
        if (n && n.getBoundingClientRect().top <= vh * 0.58) active = i;
      });
      steps.forEach(function (s, i) { s.classList.toggle('lit', i === active); });
    }
    window.addEventListener('scroll', function () {
      if (!ticking) { ticking = true; window.requestAnimationFrame(update); }
    }, { passive: true });
    window.addEventListener('resize', update);
    update();
  });

  /* =======================================================================
     ASK — the answering desk
     An answering desk, not an oracle. Every reply is written by hand from
     what this site already says. When a question is not in the set it says
     so and hands over the phone number rather than guessing, because a
     church that invents an answer about its own beliefs has done real harm.
     ==================================================================== */
  safe('ask', function () {
    var ask = $('.ask');
    if (!ask) return;
    var opener = $('.ask-open');
    var log = $('.ask-log', ask);
    var form = $('.ask-form', ask);
    var input = $('textarea', form);
    var sug = $('.ask-sug', ask);
    var closeBtn = $('.ask-x', ask);
    var greeted = false, lastFocus = null;

    var PHONE = '<a href="tel:+16188953229">(618) 895-3229</a>';
    var MAIL = '<a href="mailto:contactcoth@yahoo.com">contactcoth@yahoo.com</a>';

    /* Every answer is a fact already on this site. Nothing here is inferred,
       and nothing about doctrine is paraphrased: those questions are sent to
       the page that owns the wording. */
    var BOOK = [
      { k: ['when', 'time', 'what time', 'service', 'start', 'sunday', 'schedule', 'hours', 'morning', 'begin'],
        lead: 'One service, Sundays at 10:00 AM.',
        a: 'It runs about an hour, and the doors are open well before it starts. <a href="visit.html">The visit page</a> walks through the whole morning in advance.' },
      { k: ['where', 'address', 'located', 'location', 'directions', 'find', 'map', 'street', 'wayne', 'drive'],
        lead: '110 Industrial Drive, Wayne City, Illinois.',
        a: 'Parking sits right beside the doors. <a href="visit.html">The visit page</a> has the map link and everything else you would want before driving out.' },
      { k: ['wear', 'dress', 'clothes', 'dress code', 'formal', 'suit', 'jeans', 'tie'],
        lead: 'Whatever you already own.',
        a: 'Some wear a tie, most do not, and nobody is counting.' },
      { k: ['long', 'how long', 'length', 'over', 'end', 'finish', 'hour'],
        lead: 'About an hour, door to door.',
        a: 'People stay and talk afterward for as long as they like, and leaving straight away is just as fine.' },
      { k: ['first', 'first time', 'new', 'never', 'visitor', 'expect', 'what happens', 'nervous', 'alone'],
        lead: 'Nobody will single you out.',
        a: 'Someone will say hello and point you toward a seat and the coffee. No clipboard, no microphone, and no standing up to be introduced. <a href="visit.html">Your first Sunday</a> has the whole hour written out.' },
      { k: ['believe', 'belief', 'beliefs', 'doctrine', 'faith', 'statement', 'teach', 'denomination', 'theology', 'bible', 'scripture'],
        lead: 'There is a page for that, in the church’s own words.',
        a: 'I will not paraphrase it. <a href="about.html">What we believe</a> sets it out article by article, with the scripture each one rests on.' },
      { k: ['pastor', 'who', 'leader', 'leads', 'clark', 'founded', 'started', 'history', 'planted', '1989', 'bill', 'vicki'],
        lead: 'Bill and Vicki Clark planted this church in 1989.',
        a: 'Thirty-seven years later it is still one service in one room. <a href="about.html">The beliefs page</a> tells the rest of it.' },
      { k: ['sermon', 'sermons', 'listen', 'watch', 'video', 'audio', 'online', 'stream', 'recording', 'podcast', 'media', 'message'],
        lead: 'Teaching lives on the media page.',
        a: 'It is an honest archive rather than a large one. <a href="media.html">Have a look.</a>' },
      { k: ['pray', 'prayer', 'praying', 'pray for me', 'request', 'need prayer'],
        lead: 'We would count that a privilege.',
        a: 'Call ' + PHONE + ' or write to ' + MAIL + ' and it will be prayed over. Teaching people how to pray is half of why this church exists.' },
      { k: ['coffee', 'food', 'eat', 'meal', 'dinner', 'table', 'lunch', 'potluck', 'fellowship'],
        lead: 'The coffee is on before the first song.',
        a: 'Fellowship dinners happen at the long table afterward, and everyone is welcome at it.' },
      { k: ['contact', 'phone', 'call', 'email', 'reach', 'number', 'talk', 'speak'],
        lead: 'A real person answers both of these.',
        a: 'Call ' + PHONE + ' or write to ' + MAIL + '.' },
      { k: ['jesus', 'cross', 'passion', 'easter', 'good friday', 'crucifixion', 'resurrection'],
        lead: 'There is a page for that alone.',
        a: '<a href="jesus.html">The Final Hours</a> walks His last hours in fifteen paintings.' },
      { k: ['kid', 'kids', 'child', 'children', 'nursery', 'youth', 'family', 'baby', 'toddler'],
        lead: 'Children are welcome in the service with you.',
        a: 'For anything more specific than that, call ' + PHONE + ' and ask. You will get a straight answer rather than a guess from me.' },
      { k: ['accessible', 'accessibility', 'wheelchair', 'step', 'stairs', 'ramp', 'mobility', 'hearing'],
        lead: 'Best to ask before you drive out.',
        a: 'Call ' + PHONE + ' and someone will tell you exactly what the building is like, rather than me guessing at it.' },
      { k: ['give', 'giving', 'tithe', 'donate', 'offering', 'money'],
        lead: 'Nothing is asked of a visitor.',
        a: 'There is no giving page on this site, and no one will hand you an envelope on your first morning. If you want to know more, ask on a Sunday.' }
    ];

    var FALLBACK = {
      lead: 'I do not have an answer for that one.',
      a: 'It is not written down anywhere on this site and I would rather not guess. Call ' + PHONE + ' or write to ' + MAIL + ' and someone here will tell you properly.'
    };

    function bubble(cls, html, who) {
      var d = document.createElement('div');
      d.className = 'msg ' + cls;
      d.innerHTML = (who ? '<span class="vh">' + who + '</span>' : '') + html;
      log.appendChild(d);
      log.scrollTop = log.scrollHeight;
      return d;
    }

    function answer(q) {
      var s = ' ' + q.toLowerCase().replace(/[^a-z0-9\s]/g, ' ').replace(/\s+/g, ' ') + ' ';
      var best = null, bestScore = 0;
      BOOK.forEach(function (e) {
        var score = 0;
        e.k.forEach(function (k) {
          if (s.indexOf(' ' + k + ' ') > -1) score += k.indexOf(' ') > -1 ? 4 : 2;
          else if (s.indexOf(k) > -1) score += 1;
        });
        if (score > bestScore) { bestScore = score; best = e; }
      });
      return (bestScore >= 2 && best) ? best : FALLBACK;
    }

    function send(q) {
      q = (q || '').trim();
      if (!q) return;
      bubble('you', q.replace(/[<>]/g, ''), 'You asked: ');
      if (sug) sug.hidden = true;
      /* one hairline that draws across exactly the time the answer takes: a
         determinate wait, and nothing on this site loops */
      var ms = reduce ? 40 : 420;
      var wait = bubble('wait', '<i></i>');
      wait.style.setProperty('--wait', ms + 'ms');
      window.setTimeout(function () {
        wait.remove();
        var r = answer(q);
        bubble('them', '<span class="op">' + r.lead + '</span>' + r.a, 'Automated answer: ');
      }, ms);
    }

    function open() {
      lastFocus = document.activeElement;
      ask.classList.add('on');
      ask.setAttribute('aria-hidden', 'false');
      if (opener) opener.hidden = true;
      if (!greeted) {
        greeted = true;
        bubble('them', '<span class="op">Ask me anything about Sunday morning here.</span>I answer from a short written list, so if a thing is not on this site I will say so and give you the number rather than invent it.', 'Automated answer: ');
      }
      window.setTimeout(function () { if (input) input.focus(); }, 240);
    }
    function close() {
      ask.classList.remove('on');
      ask.setAttribute('aria-hidden', 'true');
      if (opener) opener.hidden = false;
      if (lastFocus && lastFocus.focus) lastFocus.focus();
      else if (opener) opener.focus();
    }

    ask.setAttribute('aria-hidden', 'true');
    if (opener) opener.addEventListener('click', open);
    if (closeBtn) closeBtn.addEventListener('click', close);
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && ask.classList.contains('on')) { e.preventDefault(); close(); }
    });
    if (form) {
      form.addEventListener('submit', function (e) { e.preventDefault(); send(input.value); input.value = ''; input.style.height = ''; });
    }
    if (input) {
      input.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); form.requestSubmit ? form.requestSubmit() : form.dispatchEvent(new Event('submit', { cancelable: true })); }
      });
      input.addEventListener('input', function () {
        input.style.height = 'auto';
        input.style.height = Math.min(120, input.scrollHeight) + 'px';
      });
    }
    if (sug) $$('button', sug).forEach(function (b) { b.addEventListener('click', function () { send(b.textContent.trim()); }); });
  });

  /* =======================================================================
     THE FRAME
     Every picture in a .fr frame has three states and no spinner: the canvas
     weave while it is coming, the picture once it has come, and a written
     sentence if it never does.

     The image is never hidden to achieve this. The weave is painted BEHIND
     it, so the loading state is simply what is visible until the browser
     paints, and this block only takes the weave away afterwards. Nothing
     here can fail and leave a page of blank frames.
     ==================================================================== */
  safe('frames', function () {
    $$('.fr').forEach(function (fr) {
      var img = $('img', fr);
      if (!img) return;

      function ok() { fr.classList.add('ok'); }
      function err() {
        fr.classList.add('err');
        /* the alt text is already the one honest description of what is
           missing, so it is what stands in the empty frame */
        fr.setAttribute('data-note', img.getAttribute('alt') || 'This picture could not be loaded.');
      }

      /* A cached image is already complete before this line runs and will
         never fire load again. Missing this is the usual reason a placeholder
         sits there forever on a second visit. */
      if (img.complete) { (img.naturalWidth > 0 ? ok : err)(); return; }
      img.addEventListener('load', ok, { once: true });
      img.addEventListener('error', err, { once: true });
    });
  });

  /* =======================================================================
     ARTICLE TOOLS — a link to one article, and one article on one sheet
     A statement of faith gets quoted and handed to people, so each article
     has to be addressable and printable on its own. Both controls are built
     here rather than authored, because a control that does nothing without
     script must not exist on a page where the script never ran.
     ==================================================================== */
  safe('artTools', function () {
    var arts = $$('.art[id]');
    if (!arts.length) return;
    var MAC = /Mac|iPhone|iPad|iPod/.test(navigator.userAgent);
    var COPYKEY = MAC ? '⌘C' : 'Ctrl C';

    function copy(text) {
      /* The modern path needs a secure context, which a file:// preview and a
         plain-http LAN preview are both not, so the fallback is not
         theoretical. If neither works the URL is still put in the address bar
         by the caller, which is the last honest option. */
      if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(text);
      return new Promise(function (res, rej) {
        var ta = document.createElement('textarea');
        ta.value = text;
        ta.setAttribute('readonly', '');
        ta.style.cssText = 'position:fixed;top:-9999px;left:-9999px;opacity:0';
        document.body.appendChild(ta);
        ta.select();
        var done = false;
        try { done = document.execCommand('copy'); } catch (e) { }
        ta.parentNode.removeChild(ta);
        done ? res() : rej(new Error('copy refused'));
      });
    }

    arts.forEach(function (art) {
      var body = art.querySelector('div');
      if (!body || $('.art-tools', art)) return;
      var num = $('.n', art);
      var head = $('h3', art);
      var name = (num ? num.textContent.trim() + ', ' : '') + (head ? head.textContent.trim() : art.id);

      var tools = document.createElement('div');
      tools.className = 'art-tools';
      tools.innerHTML =
        '<button class="art-tool link" type="button"><span class="gl" aria-hidden="true"></span>Copy link</button>' +
        '<button class="art-tool print" type="button"><span class="gl" aria-hidden="true"></span>Print this one</button>';
      body.appendChild(tools);

      var lk = $('.art-tool.link', tools);
      var pr = $('.art-tool.print', tools);
      lk.setAttribute('aria-label', 'Copy a link to article ' + name);
      pr.setAttribute('aria-label', 'Print article ' + name);

      lk.addEventListener('click', function () {
        var url = location.origin + location.pathname + '#' + art.id;
        copy(url).then(function () {
          if (COTH.status) COTH.status('Link copied');
        }, function () {
          /* the address bar now holds the exact link, so the instruction is
             something a person can actually act on */
          location.hash = art.id;
          if (COTH.status) COTH.status('Press ' + COPYKEY + ' to copy the link', 4200);
        });
      });

      pr.addEventListener('click', function () {
        art.setAttribute('data-print', '');
        document.body.classList.add('print-one');
        var cleaned = false;
        function cleanup() {
          if (cleaned) return;
          cleaned = true;
          document.body.classList.remove('print-one');
          art.removeAttribute('data-print');
        }
        /* afterprint is not fired everywhere, and window.print() blocks in
           some browsers and returns at once in others, so all three paths
           lead to the same idempotent cleanup */
        window.addEventListener('afterprint', cleanup, { once: true });
        window.setTimeout(cleanup, 5000);
        window.print();
        window.setTimeout(cleanup, 0);
      });
    });
  });

  /* =======================================================================
     THE JUMP PANEL — every page, article and section, one keystroke away
     A native <dialog>, so the top layer, the focus trap, Escape, the inert
     background and focus restoration are the platform's rather than ours.
     On top of that it is the same select-only combobox as the site's other
     dropdown: DOM focus never leaves the text field and
     aria-activedescendant moves, which is what lets a screen reader hear the
     highlighted row without the field losing focus.

     The index is written by hand and every href in it points at a real page
     or a real id. npm run check fails the build if one of them does not.
     ==================================================================== */
  safe('jump', function () {
    var opens = $$('[data-jump-open]');
    if (!('showModal' in document.createElement('dialog'))) return;

    var A = 'about.html', V = 'visit.html', M = 'media.html';
    var INDEX = [
      { t: 'Home', k: 'Page', href: 'index.html' },
      { t: 'What we believe', k: 'Page', href: A },
      { t: 'Plan your visit', k: 'Page', href: V },
      { t: 'Media', k: 'Page', href: M },
      { t: 'The Final Hours', k: 'Page', href: 'jesus.html' },

      { t: 'Ask a question', k: 'Desk', act: 'ask' },

      { t: 'The Scriptures', k: 'Article 01', href: A + '#a-1' },
      { t: 'God', k: 'Article 02', href: A + '#a-2' },
      { t: 'Jesus Christ', k: 'Article 03', href: A + '#a-3' },
      { t: 'Salvation', k: 'Article 04', href: A + '#a-4' },
      { t: 'Who you are in Christ', k: 'Article 05', href: A + '#a-5' },
      { t: 'The Holy Spirit', k: 'Article 06', href: A + '#a-6' },
      { t: 'Prayer', k: 'Article 07', href: A + '#a-7' },
      { t: 'The Church', k: 'Article 08', href: A + '#a-8' },
      { t: 'Baptism and the table', k: 'Article 09', href: A + '#a-9' },
      { t: 'How we are meant to live', k: 'Article 10', href: A + '#a-10' },
      { t: 'The harvest to come', k: 'Article 11', href: A + '#a-11' },

      { t: 'The gospel in four sentences', k: 'Beliefs', href: A + '#gospel-h' },
      { t: 'All eleven articles', k: 'Beliefs', href: A + '#articles' },
      { t: 'Why this church exists', k: 'Beliefs', href: A + '#two-h' },
      { t: 'Bill and Vicki Clark, 1989', k: 'Beliefs', href: A + '#found-h' },

      { t: 'Your first Sunday, start to finish', k: 'Visit', href: V + '#arrive-h' },
      { t: 'What actually happens', k: 'Visit', href: V + '#hour-h' },
      { t: 'What it is actually like', k: 'Visit', href: V + '#strip-h' },
      { t: 'The questions people ask', k: 'Visit', href: V + '#q-h' },
      { t: 'Where we are, and who to call', k: 'Visit', href: V + '#here-h' },

      { t: 'The Final Hours, the film', k: 'Media', href: M + '#feat-h' },
      { t: 'The fifteen plates', k: 'Media', href: M + '#plate-h' },
      { t: 'What gets taught', k: 'Media', href: M + '#teach-h' },
      { t: 'Sunday recordings', k: 'Media', href: M + '#arch-h' },
      { t: 'How to hear a message', k: 'Media', href: M + '#listen-h' },

      { t: 'Sundays at 10:00 AM', k: 'Fact', href: V + '#hour-h' },
      { t: '110 Industrial Drive, Wayne City', k: 'Fact', href: V + '#here-h' },
      { t: '(618) 895-3229', k: 'Fact', href: 'tel:+16188953229' },
      { t: 'contactcoth@yahoo.com', k: 'Fact', href: 'mailto:contactcoth@yahoo.com' }
    ];

    var MAC = /Mac|iPhone|iPad|iPod/.test(navigator.userAgent);
    var dlg = document.createElement('dialog');
    dlg.className = 'jump';
    dlg.setAttribute('aria-label', 'Find a page');
    dlg.innerHTML =
      '<div class="jump-in">' +
        '<div class="jump-top">' +
          '<span class="jump-mk" aria-hidden="true">✦</span>' +
          '<input class="jump-q" type="text" role="combobox" aria-expanded="true" aria-controls="jump-list"' +
          ' aria-autocomplete="list" autocomplete="off" autocapitalize="off" spellcheck="false"' +
          ' aria-label="Find a page, an article or a section"' +
          ' placeholder="Find a page, an article or a section">' +
          '<button class="jump-x" type="button">Close</button>' +
        '</div>' +
        '<ul class="jump-list" id="jump-list" role="listbox" aria-label="Results"></ul>' +
        '<p class="jump-empty" hidden>Nothing on this site is called that. Everything the church has to say is on five pages, and if what you are after is not one of them, call <a href="tel:+16188953229">(618) 895-3229</a> and ask.</p>' +
        '<p class="jump-foot"><span>↑↓ to move</span><span>Enter to open</span><span>Esc to close</span></p>' +
      '</div>';
    document.body.appendChild(dlg);

    var q = $('.jump-q', dlg);
    var list = $('.jump-list', dlg);
    var none = $('.jump-empty', dlg);
    var xBtn = $('.jump-x', dlg);
    var rows = [], cursor = 0, hits = [];

    /* the trigger only exists once this panel does */
    opens.forEach(function (b) {
      b.hidden = false;
      var kbd = $('kbd', b);
      if (kbd) kbd.textContent = MAC ? '⌘K' : 'Ctrl K';
      b.addEventListener('click', function () { open(); });
    });

    function score(e, s) {
      var t = e.t.toLowerCase(), k = e.k.toLowerCase();
      var i = t.indexOf(s);
      if (i === 0) return 4;
      if (i > 0) return /[\s,]/.test(t.charAt(i - 1)) ? 3 : 2;
      return k.indexOf(s) > -1 ? 1 : 0;
    }

    /* built with text nodes, never innerHTML: the query is typed by a person
       and it is written back into the row as the highlighted range */
    function label(text, s) {
      var frag = document.createDocumentFragment();
      var i = s ? text.toLowerCase().indexOf(s) : -1;
      if (i < 0) { frag.appendChild(document.createTextNode(text)); return frag; }
      frag.appendChild(document.createTextNode(text.slice(0, i)));
      var mk = document.createElement('mark');
      mk.textContent = text.slice(i, i + s.length);
      frag.appendChild(mk);
      frag.appendChild(document.createTextNode(text.slice(i + s.length)));
      return frag;
    }

    function render() {
      var s = q.value.trim().toLowerCase();
      hits = (s ? INDEX.map(function (e) { return { e: e, s: score(e, s) }; })
                       .filter(function (r) { return r.s > 0; })
                       .sort(function (a, b) { return b.s - a.s; })
                       .map(function (r) { return r.e; })
                 : INDEX.slice(0, 6));
      list.textContent = '';
      rows = hits.map(function (e, i) {
        var li = document.createElement('li');
        li.className = 'jump-opt';
        li.id = 'jump-o-' + i;
        li.setAttribute('role', 'option');
        li.setAttribute('aria-selected', 'false');
        var t = document.createElement('span');
        t.className = 't';
        t.appendChild(label(e.t, s));
        var k = document.createElement('span');
        k.className = 'k';
        k.textContent = e.k;
        li.appendChild(t);
        li.appendChild(k);
        li.addEventListener('click', function () { pick(i); });
        li.addEventListener('pointerenter', function () { cursor = i; mark(); });
        list.appendChild(li);
        return li;
      });
      cursor = 0;
      list.hidden = !hits.length;
      none.hidden = !!hits.length;
      mark();
    }

    function mark() {
      rows.forEach(function (r, i) {
        var on = i === cursor;
        r.classList.toggle('cursor', on);
        r.setAttribute('aria-selected', on ? 'true' : 'false');
      });
      if (rows[cursor]) {
        q.setAttribute('aria-activedescendant', rows[cursor].id);
        rows[cursor].scrollIntoView({ block: 'nearest' });
      } else {
        q.removeAttribute('aria-activedescendant');
      }
    }

    function pick(i) {
      var e = hits[i];
      if (!e) return;
      close();
      if (e.act === 'ask') {
        /* the modal makes the rest of the document inert, so the desk cannot
           be opened, and could not take focus, until this dialog has closed */
        var opener = $('.ask-open');
        window.setTimeout(function () {
          if (opener) opener.click();
          else if (COTH.status) COTH.status('The answering desk is not on this page');
        }, reduce ? 20 : 320);
        return;
      }
      /* one assignment covers all three cases: another page, an id on this
         page, and a tel: or mailto: handoff */
      location.href = e.href;
    }

    function open() {
      if (dlg.open) return;
      document.documentElement.classList.add('jump-on');
      dlg.showModal();
      q.value = '';
      render();
      /* the class lands one frame after showModal so the wipe has a state to
         transition FROM; without the frame the panel is simply there */
      window.requestAnimationFrame(function () { dlg.classList.add('on'); });
      q.focus();
    }

    function close() {
      if (!dlg.open) return;
      dlg.classList.remove('on');
      document.documentElement.classList.remove('jump-on');
      /* the exit does not perform: it is the same 300ms every exit on this
         site takes, and the dialog closes at the end of it */
      window.setTimeout(function () { if (dlg.open) dlg.close(); }, reduce ? 0 : 300);
    }

    xBtn.addEventListener('click', close);
    q.addEventListener('input', render);
    /* clicking the ground outside the panel closes it, which is what the
       backdrop looks like it should do */
    dlg.addEventListener('click', function (e) { if (e.target === dlg) close(); });
    /* Escape reaches the dialog's own cancel, which would close it instantly
       and skip the wipe */
    dlg.addEventListener('cancel', function (e) { e.preventDefault(); close(); });

    q.addEventListener('keydown', function (e) {
      var n = rows.length;
      switch (e.key) {
        case 'ArrowDown': e.preventDefault(); cursor = Math.min(n - 1, cursor + 1); mark(); break;
        case 'ArrowUp': e.preventDefault(); cursor = Math.max(0, cursor - 1); mark(); break;
        case 'Home': e.preventDefault(); cursor = 0; mark(); break;
        case 'End': e.preventDefault(); cursor = n - 1; mark(); break;
        case 'PageDown': e.preventDefault(); cursor = Math.min(n - 1, cursor + 8); mark(); break;
        case 'PageUp': e.preventDefault(); cursor = Math.max(0, cursor - 8); mark(); break;
        case 'Enter': e.preventDefault(); pick(cursor); break;
      }
    });

    document.addEventListener('keydown', function (e) {
      var k = e.key === 'k' || e.key === 'K';
      if (!k || e.shiftKey || e.altKey) return;
      if (!(MAC ? e.metaKey : e.ctrlKey)) return;
      e.preventDefault();
      dlg.open ? close() : open();
    });

    COTH.jump = { open: open, close: close, index: INDEX };
  });

})();
