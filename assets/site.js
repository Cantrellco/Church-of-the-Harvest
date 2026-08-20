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
  /* a computed colour with no alpha channel, or alpha 1, covers what is under it */
  var isOpaque = function (c) {
    var m = /rgba?\(([^)]+)\)/.exec(c || '');
    if (!m) return false;
    var ch = m[1].split(',');
    return ch.length < 4 || parseFloat(ch[3]) >= 1;
  };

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
    /* The field only shows where the page paints nothing over it. The fused
       home body (.v2body) carries an opaque ground of its own, the hero is a
       painting and the footer is cream, so on that page the canvas would be
       driving 190 motes at 60fps under a plane nothing can see through: a
       measurable battery cost on a phone with no pixel to show for it
       (2026-08-19). Decided from the computed colour, not a flag, so if that
       body is ever made transparent the field lets itself back in. */
    var over = $('.v2body');
    if (over && isOpaque(getComputedStyle(over).backgroundColor)) return;
    var ctx = cv.getContext('2d');

    var W = 0, H = 0, dpr = 1;
    var dust = [];
    var COUNT = 190;

    /* Caffeine: primary, foreground, light secondary */
    var GOLD = [255, 209, 163];
    var IVORY = [238, 238, 238];
    var AMBER = [255, 223, 181];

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
     THE BAR
     Interiors carry it from the first pixel and it hides on the way down,
     returns on the way up. The home page holds it back entirely until its
     hero has left, so nothing sits over the painting.
     Requires 10px of accumulated delta before flipping, so a trackpad
     twitch cannot make it flicker, and it never hides in the top 120px.
     ==================================================================== */
  safe('bar', function () {
    var bar = $('.bar');
    if (!bar) return;
    var hero = $('.hero');
    var isStatic = bar.classList.contains('static');
    var last = window.pageYOffset || 0;
    var acc = 0, ticking = false;

    function check() {
      ticking = false;
      var y = window.pageYOffset || document.documentElement.scrollTop || 0;
      /* the menu closing puts the page back where it was in one jump; that
         is not the reader scrolling down, so it must not hide the bar */
      if (COTH.barSkip) { COTH.barSkip = false; last = y; acc = 0; return; }
      var d = y - last;
      last = y;

      if (!isStatic && hero) {
        bar.classList.toggle('on', hero.getBoundingClientRect().bottom < 40);
        return;
      }
      if (y < 120) { acc = 0; bar.classList.remove('hide'); return; }
      acc = (d > 0) === (acc > 0) ? acc + d : d;
      if (acc > 10) bar.classList.add('hide');
      else if (acc < -10) bar.classList.remove('hide');
    }
    window.addEventListener('scroll', function () {
      if (!ticking) { ticking = true; window.requestAnimationFrame(check); }
    }, { passive: true });
    check();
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
      document.body.style.position = '';
      document.body.style.top = '';
      document.body.style.width = '';
      document.documentElement.style.scrollbarGutter = '';
      /* put the page back in one move. html{scroll-behavior:smooth} would
         otherwise animate it from the top down to where the reader was, a
         visible fly on a phone, and the bar would read that travel as a
         scroll-down and hide itself (2026-08-19). */
      var root = document.documentElement, sb = root.style.scrollBehavior;
      root.style.scrollBehavior = 'auto';
      /* armed only when the jump will fire a scroll event: opened at the top,
         nothing moves and an armed flag would swallow the next real scroll */
      if (window.pageYOffset !== scrollY) COTH.barSkip = true;
      window.scrollTo(0, scrollY);
      root.style.scrollBehavior = sb;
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
     THE POINTER
     There is no cursor companion: the native cursor is the only pointer on
     this site. The pointer is still tracked, because the home field's dust
     is stirred by it. The rAF loop stops once the pointer settles, because a
     permanently running one is a measurable battery cost.
     ==================================================================== */
  safe('pointer', function () {
    if (coarse) return;
    if (!$('#field')) return;
    /* the field runs first; if it stood down (nothing to see through) there
       is nothing to stir and no loop to start */
    if (!COTH.stir) return;
    var mx = -300, my = -300, px = -300, py = -300;
    var lastT = 0, idle = 0, running = false, shown = false;

    document.addEventListener('pointermove', function (e) {
      if (e.pointerType !== 'mouse') return;
      mx = e.clientX; my = e.clientY;
      if (!shown) { shown = true; px = mx; py = my; }
      idle = 0;
      if (!running) { running = true; lastT = 0; window.requestAnimationFrame(frame); }
    }, { passive: true });

    document.addEventListener('pointerleave', function () {
      shown = false;
      if (COTH.unstir) COTH.unstir();
    });

    function frame(now) {
      var dt = lastT ? Math.min(33, now - lastT) : 16;
      lastT = now;

      if (shown && COTH.stir) {
        var sx = mx - px, sy = my - py;
        px = mx; py = my;
        COTH.stir(mx, my, Math.sqrt(sx * sx + sy * sy));
      }

      idle += dt;
      if (idle > 220) { running = false; return; }
      window.requestAnimationFrame(frame);
    }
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
    if (!list.id) list.id = (drop.id || 'drop') + '-list';
    btn.setAttribute('role', 'combobox');
    btn.setAttribute('aria-haspopup', 'listbox');
    btn.setAttribute('aria-controls', list.id);
    btn.setAttribute('aria-expanded', 'false');
    /* the <li> wrappers are structure, not options, to a screen reader */
    $$('li', list).forEach(function (li) { li.setAttribute('role', 'none'); });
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
    function open() {
      drop.classList.add('open'); btn.setAttribute('aria-expanded', 'true');
      /* a phone has no room under a control sat low on the screen: if the
         list would open off the bottom edge, lift the control to the top
         (its scroll-margin keeps it under the bar) so the list opens into view */
      var panel = $('.drop-panel', drop);
      if (panel && panel.getBoundingClientRect().bottom > window.innerHeight) {
        /* in one move, as the menu does on closing: under the page's smooth
           scroll the control flew for 300ms while the list wiped open, and
           the bar read the travel as a scroll-down and hid itself */
        var root = document.documentElement, sb = root.style.scrollBehavior;
        root.style.scrollBehavior = 'auto';
        COTH.barSkip = true;
        drop.scrollIntoView({ block: 'start' });
        root.style.scrollBehavior = sb;
      }
      mark();
    }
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

})();
