/* =====================================================================
   THE GENESIS SEQUENCE — cinematic intro / loader
   ---------------------------------------------------------------------
   • Replaces the old loader (single loader system).
   • Decorative only: it never waits on third-party requests and always
     finishes (hard failsafe), so the portfolio is never blocked.
   • Modes are chosen in <head> (data-intro): full | short | skip | done
   ===================================================================== */
(function () {
  'use strict';

  /* >>> CONFIGURE: path of your ASCII portrait asset <<< */
  var PORTRAIT_SRC = 'assets/ascii-portrait.webp';

  var HARD_LIMIT_MS = 7000;   // absolute failsafe for the whole intro
  var IMAGE_DEADLINE_MS = 2000; // if the portrait is not ready by then → monogram fallback

  var root = document.documentElement;
  var loader = document.getElementById('loader');
  var mode = root.getAttribute('data-intro');

  function releaseHero() { root.removeAttribute('data-hero-hold'); }

  if (!loader) { releaseHero(); return; }
  if (mode !== 'full' && mode !== 'short') {            // skip / done → no loader at all
    loader.remove();
    releaseHero();
    return;
  }

  /* ---------- lifecycle bookkeeping (so everything can be cancelled) ---------- */
  var raf = 0, timers = [], listeners = [], finished = false, heroReleased = false;
  function on(t, ev, fn, opt) { t.addEventListener(ev, fn, opt); listeners.push([t, ev, fn, opt]); }
  function later(fn, ms) { var id = setTimeout(fn, ms); timers.push(id); return id; }
  function release() { if (!heroReleased) { heroReleased = true; releaseHero(); } }

  function finish() {
    if (finished) return;
    finished = true;
    cancelAnimationFrame(raf);
    timers.forEach(clearTimeout); timers = [];
    listeners.forEach(function (l) { l[0].removeEventListener(l[1], l[2], l[3]); }); listeners = [];
    clearTimeout(window.__bvIntroFail);
    try { sessionStorage.setItem('bv-intro', '1'); } catch (e) {}
    release();
    parts = null; off = null; samples = null; img = null;
    if (loader) {
      loader.setAttribute('aria-hidden', 'true');
      loader.remove();                                     // out of the tab order and the a11y tree
    }
    root.setAttribute('data-intro', 'done');
  }

  var parts = null, off = null, samples = null, img = null;

  try { run(); } catch (err) { if (window.console) console.warn('[genesis-intro] failed, opening site:', err); finish(); }

  function run() {
    var short = mode === 'short';
    var $ = function (id) { return document.getElementById(id); };
    var cv = $('gl-portrait'), fx = $('gl-fx'), status = $('gl-status'), skipBtn = $('gl-skip');
    var cls = function (c) { loader.classList.add(c); };
    var t0 = performance.now();

    later(finish, HARD_LIMIT_MS);                          // hard cap, independent of rAF

    /* ---------- short intro for repeat visits in the same tab session ---------- */
    if (short) {
      cls('is-short');
      later(function () { cls('is-open'); release(); }, 260);
      later(finish, 260 + 900);
      return;
    }

    /* ---------- skip control (pointer + keyboard) ---------- */
    function skip() {
      if (finished || loader.classList.contains('is-skip')) return;
      cls('is-skip'); release();
      later(finish, 260);
    }
    on(skipBtn, 'click', skip);
    on(document, 'keydown', function (e) {
      if (e.key === 'Escape') { e.preventDefault(); skip(); }
      else if (e.key === 'Tab') { e.preventDefault(); skipBtn.focus({ preventScroll: true }); }  // keep focus inside the intro
    });
    try { skipBtn.focus({ preventScroll: true }); } catch (e) {}

    /* ---------- prepare typography (split into words / characters) ---------- */
    var idx = 0;
    var nameEl = $('gl-name'), roleEl = $('gl-role'), lineEl = $('gl-line');
    nameEl.setAttribute('aria-label', nameEl.textContent);
    nameEl.innerHTML = nameEl.textContent.trim().split(/\s+/).map(function (w) {
      return '<span class="gl-nw" aria-hidden="true">' + w.split('').map(function (ch) {
        return '<span class="gl-ch" style="--i:' + (idx++) + '">' + ch + '</span>';
      }).join('') + '</span>';
    }).join('');
    function words(el) {
      var k = 0;
      var txt = el.textContent.trim();
      el.setAttribute('aria-label', txt);
      el.innerHTML = txt.split(/\s+/).map(function (w) {
        return '<span class="gl-w" aria-hidden="true" style="--i:' + (k++) + '">' + w + '</span>';
      }).join('');
    }
    words(roleEl); words(lineEl);

    /* ---------- portrait loading (monogram fallback on any failure) ---------- */
    var imgState = 'pending', imgAt = 0;
    img = new Image();
    img.decoding = 'async';
    img.onload = function () { if (imgState === 'pending') { imgState = 'ok'; imgAt = performance.now() - t0; } };
    img.onerror = function () { fail(); };
    img.src = PORTRAIT_SRC;
    function fail() {
      if (imgState === 'ok') return;
      if (imgState === 'pending') {
        imgState = 'fail'; imgAt = performance.now() - t0;
        loader.setAttribute('data-asset-missing', PORTRAIT_SRC);
        if (window.console) console.warn('[genesis-intro] Missing asset: "' + PORTRAIT_SRC + '" could not be loaded — showing the animated BV. monogram instead.');
      }
    }
    later(fail, IMAGE_DEADLINE_MS);

    /* ---------- portrait canvas ---------- */
    var ctx = null, W = 0, H = 0, dpr = 1, rowH = 3;
    var small = window.matchMedia('(max-width: 700px)').matches;
    function setupPortrait() {
      var r = cv.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = Math.max(2, Math.round(r.width * dpr)); H = Math.max(2, Math.round(r.height * dpr));
      cv.width = W; cv.height = H;
      ctx = cv.getContext('2d');
      off = document.createElement('canvas'); off.width = W; off.height = H;
      var o = off.getContext('2d'); o.imageSmoothingQuality = 'high'; o.drawImage(img, 0, 0, W, H);
      var sw = 56, sh = 84, sm = document.createElement('canvas'); sm.width = sw; sm.height = sh;
      var s = sm.getContext('2d'); s.drawImage(img, 0, 0, sw, sh);
      var d = s.getImageData(0, 0, sw, sh).data; samples = [];
      for (var y = 0; y < sh; y++) for (var x = 0; x < sw; x++) { if (d[(y * sw + x) * 4] > 110) samples.push(x / sw, y / sh); }
      rowH = Math.max(2, Math.round(3 * dpr));
    }

    function drawPortrait(p, t, sweepT) {
      ctx.clearRect(0, 0, W, H);
      var y = Math.floor(p * H);
      ctx.globalAlpha = 0.55 + 0.45 * p;                   // controlled luminance ramp
      if (y > 0) ctx.drawImage(off, 0, 0, W, y, 0, 0, W, y);
      ctx.globalAlpha = 1;
      if (p < 1 && y > 0) {
        var band = Math.round(H * 0.07), y0 = Math.max(0, y - band), r, dx, a;
        for (r = y0; r < y; r += rowH) {                    // fine digital jitter along the reconstruction frontier
          var k = (r - y0) / band;
          dx = Math.round((Math.random() - 0.5) * 9 * dpr * k);
          a = 0.45 + Math.random() * 0.55;
          ctx.clearRect(0, r, W, rowH);
          ctx.globalAlpha = a;
          ctx.drawImage(off, 0, r, W, rowH, dx, r, W, rowH);
        }
        ctx.globalAlpha = 1;
        ctx.globalCompositeOperation = 'multiply';          // ultraviolet tint on the frontier only
        var g = ctx.createLinearGradient(0, y0, 0, y);
        g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(176,120,255,1)');
        ctx.fillStyle = g; ctx.fillRect(0, y0, W, y - y0);
        ctx.globalCompositeOperation = 'source-over';
        ctx.fillStyle = 'rgba(205,175,255,.85)'; ctx.fillRect(0, y - Math.round(dpr), W, Math.round(1.5 * dpr));
        var n = small ? 50 : 95, i, ny;                     // sparse noise materialising ahead of / around the frontier
        for (i = 0; i < n; i++) {
          ny = y + (Math.random() - 0.35) * H * 0.13;
          if (ny < 0 || ny > H) continue;
          ctx.fillStyle = Math.random() < 0.25 ? 'rgba(180,130,255,' + (0.3 + Math.random() * 0.5) + ')' : 'rgba(255,255,255,' + (0.18 + Math.random() * 0.5) + ')';
          ctx.fillRect(Math.random() * W, ny, dpr, dpr);
        }
      } else if (sweepT >= 0 && sweepT <= 1) {              // gentle scanning light once complete
        var sy = Math.round(sweepT * (H + H * 0.1) - H * 0.05), sh2 = Math.round(H * 0.07);
        if (sy + sh2 > 0 && sy < H) {
          var yy = Math.max(0, sy), hh = Math.min(H, sy + sh2) - yy;
          if (hh > 0) {
            ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.5;
            ctx.drawImage(off, 0, yy, W, hh, 0, yy, W, hh);
            ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
          }
        }
      }
    }

    /* ---------- dissolve particles (sampled from the real portrait) ---------- */
    var fctx = null, fw = 0, fh = 0, lastFx = 0;
    function spawnParticles() {
      var pr = cv.getBoundingClientRect(), cx = pr.left + pr.width / 2, cy = pr.top + pr.height / 2;
      fw = window.innerWidth; fh = window.innerHeight; fx.width = fw; fx.height = fh; fctx = fx.getContext('2d');
      parts = [];
      var count = small ? 320 : 640, i, s, px, py, ang, sp, n = samples ? samples.length / 2 : 0;
      if (!n) return;
      for (i = 0; i < count; i++) {
        s = ((Math.random() * n) | 0) * 2;
        px = pr.left + samples[s] * pr.width; py = pr.top + samples[s + 1] * pr.height;
        ang = Math.atan2(py - cy, px - cx) + (Math.random() - 0.5) * 0.9;
        sp = 0.08 + Math.random() * 0.36;
        parts.push({ x: px, y: py, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp - 0.03, life: 0, max: 620 + Math.random() * 520, s: Math.random() < 0.2 ? 2 : 1, c: Math.random() < 0.24 });
      }
      lastFx = performance.now();
    }
    function drawParticles(now) {
      if (!parts || !fctx) return;
      var dt = Math.min(now - lastFx, 40); lastFx = now;
      fctx.clearRect(0, 0, fw, fh);
      var alive = 0, i, p, drag = Math.pow(0.985, dt / 16);
      for (i = 0; i < parts.length; i++) {
        p = parts[i]; p.life += dt; if (p.life >= p.max) continue; alive++;
        p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= drag; p.vy *= drag;
        fctx.fillStyle = (p.c ? 'rgba(190,150,255,' : 'rgba(255,255,255,') + (1 - p.life / p.max).toFixed(2) + ')';
        fctx.fillRect(p.x, p.y, p.s, p.s);
      }
      if (!alive) { parts = null; fctx.clearRect(0, 0, fw, fh); fx.width = 0; fx.height = 0; fctx = null; }
    }

    /* ---------- BV. fragment-to-signature scramble ---------- */
    var markEl = loader.querySelector('.gl-mark'), monoEl = loader.querySelector('.gl-monogram');
    var GL = '▓▒░█/\\<>{}01#';
    function scramble(el, final, t, start, per) {
      var out = '', i;
      for (i = 0; i < final.length; i++) out += (t >= start + i * per) ? final[i] : GL.charAt((Math.random() * GL.length) | 0);
      if (el.textContent !== out) el.textContent = out;
    }

    /* ---------- timeline ---------- */
    var easeOut = function (x) { return 1 - Math.pow(1 - x, 3); };
    var easeIO = function (x) { return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
    var domReadyAt = -1;
    function markDomReady() { if (domReadyAt < 0) domReadyAt = performance.now() - t0; }
    if (document.readyState !== 'loading') markDomReady(); else on(document, 'DOMContentLoaded', markDomReady);

    var tr = -1, ph = { p1: 0, p2: 0, p3: 0, ready: 0, dissolve: 0, open: 0 }, readyAt = 0, fallback = false, sweepStart = 0;

    cls('is-p1'); status.textContent = 'Initializing';

    function tick(now) {
      if (finished) return;
      var t = now - t0;

      if (t < 640 && markEl) scramble(markEl, 'BV.', t, 150, 150);

      // reconstruction starts once the portrait is settled (never before 380ms)
      if (tr < 0 && t >= 620 && imgState !== 'pending') {
        tr = t;
        if (imgState === 'ok') { try { setupPortrait(); } catch (e) { fallback = true; } } else { fallback = true; }
        if (fallback) { cls('is-fallback'); loader.setAttribute('data-asset-missing', loader.getAttribute('data-asset-missing') || PORTRAIT_SRC); }
        cls('is-p2'); status.textContent = 'Reconstructing identity';
        readyAt = tr + 1700;
      }

      if (tr >= 0) {
        var rt = t - tr;
        if (fallback) { if (monoEl) scramble(monoEl, 'BV.', rt, 40, 140); }
        else if (ctx && !ph.dissolve) {
          var p = easeOut(Math.min(1, Math.max(0, (rt - 30) / 1150)));
          var sw = (rt - 1200) / 480;
          drawPortrait(p, rt, p >= 1 ? sw : -1);
        }
        if (!ph.p3 && rt >= 560) { ph.p3 = 1; cls('is-p3'); }

        if (!ph.ready && rt >= 1700 && domReadyAt >= 0) {
          ph.ready = 1; readyAt = t; cls('is-ready'); status.textContent = 'System ready';
        }
        if (ph.ready && !ph.dissolve && t >= readyAt + 220) {
          ph.dissolve = 1; cls('is-dissolve'); cls('is-pulse');
          if (!fallback) spawnParticles();
        }
        if (ph.dissolve && !ph.open && t >= readyAt + 400) {
          ph.open = 1; cls('is-open'); release();          // hero starts animating exactly as the panels part
          later(finish, 800);
        }
      }

      if (parts) drawParticles(now);
      raf = requestAnimationFrame(tick);
    }
    raf = requestAnimationFrame(tick);

    // pause cheaply when the tab is hidden; the hard failsafe still guarantees completion
    on(document, 'visibilitychange', function () { if (!document.hidden && !finished) { cancelAnimationFrame(raf); raf = requestAnimationFrame(tick); } });
  }
})();
