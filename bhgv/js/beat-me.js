/* =====================================================================
   BEAT ME — The Developer Challenge
   A five-round reaction duel against a *programmed* virtual Bhargava.
   • Lazy: nothing is built or running until the first "Challenge" click.
   • State machine: IDLE → COUNTDOWN → WAITING → TARGET_ACTIVE → ROUND_RESULT → MATCH_RESULT
   • Every timer is generation-guarded, so stale callbacks can never fire.
   • No network, no accounts — records live in this browser's localStorage only.
   ===================================================================== */
(function () {
  'use strict';

  /* ------------------------------ config ------------------------------ */
  var TOTAL = 5;
  var DIFFICULTY = {                       // programmed opponent reaction ranges (ms) — game-balance values, not science
    easy:       { label: 'Easy — Warm Up',            short: 'EASY',       min: 450, max: 650, rank: 1 },
    hard:       { label: 'Hard — Developer Mode',      short: 'HARD',       min: 250, max: 400, rank: 2 },
    impossible: { label: 'Impossible — Legendary Mode', short: 'IMPOSSIBLE', min: 130, max: 220, rank: 3 }
  };
  var WAIT_MIN = 900, WAIT_MAX = 2400;     // random pre-target delay
  var STORE_KEY = 'beatme.v1', SOUND_KEY = 'beatme.sound';

  var QUIPS_LOSE = ['Too slow. Try again.', 'I saw that coming.', 'My keyboard is disappointed.', 'You almost had me.', 'Developer instincts: activated.'];
  var QUIPS_WIN = ['Okay, that was fast.', 'I underestimated you.', 'Respect. That was clean.', 'You actually beat me?', 'Well played.'];
  var JOKES_WIN = ['I will be updating my résumé to include “defeated by a visitor”.', 'Screenshot this. I will deny everything.', 'Somewhere, a keyboard is being retrained.'];
  var JOKES_LOSE = ['Reflexes compiled successfully. Yours threw a warning.', 'Good news: the bug is in your latency, not your talent.', 'Rematch? I promise to blink at least once.'];

  var root = document.documentElement;
  var overlay = null, shell = null, built = false, isOpen = false;
  var els = {};

  /* ------------------------------ state ------------------------------ */
  var S = {
    state: 'IDLE', diff: 'hard', matchDiff: 'hard', round: 0, you: 0, dev: 0,
    results: [], gen: 0, settled: false, oppTime: 0, t0: 0, penalty: false, rec: null
  };
  var timers = [], fxTimers = [];
  var lastFocus = null, savedScroll = 0, prevOverflow = '';

  function motionOn() { return root.getAttribute('data-motion') !== 'off' && !window.matchMedia('(prefers-reduced-motion: reduce)').matches; }
  function rand(a, b) { return a + Math.random() * (b - a); }
  function pick(arr) { return arr[(Math.random() * arr.length) | 0]; }
  function pad2(n) { return (n < 10 ? '0' : '') + n; }

  /* ------------------------------ timers (generation-guarded) ------------------------------ */
  function later(fn, ms) {
    var g = S.gen, id = setTimeout(function () {
      var i = timers.indexOf(id); if (i > -1) timers.splice(i, 1);
      if (g !== S.gen) return;               // stale callback from a previous match/reset → ignore
      fn();
    }, ms);
    timers.push(id); return id;
  }
  function clearTimers() {
    timers.forEach(clearTimeout); timers = [];
    S.gen++;                                  // invalidates anything that was already queued
  }
  function clearFx() { fxTimers.forEach(clearTimeout); fxTimers = []; if (els.fx) els.fx.textContent = ''; }

  /* ------------------------------ records (localStorage, fully optional) ------------------------------ */
  var memoryRec = null;
  function defaultRec() { return { best: null, played: 0, wins: 0, streak: 0, bestStreak: 0, topDiff: 0 }; }
  function loadRec() {
    try {
      var raw = window.localStorage.getItem(STORE_KEY);
      if (raw) { var o = JSON.parse(raw); return Object.assign(defaultRec(), o); }
    } catch (e) { /* storage unavailable */ }
    return memoryRec ? Object.assign(defaultRec(), memoryRec) : defaultRec();
  }
  function saveRec(r) {
    memoryRec = r;
    try { window.localStorage.setItem(STORE_KEY, JSON.stringify(r)); } catch (e) { /* ignore */ }
  }
  function loadSound() { try { return window.localStorage.getItem(SOUND_KEY) !== 'off'; } catch (e) { return true; } }
  function saveSound(on) { try { window.localStorage.setItem(SOUND_KEY, on ? 'on' : 'off'); } catch (e) { /* ignore */ } }

  /* ------------------------------ sound (Web Audio, created only after a user gesture) ------------------------------ */
  var Sound = {
    ctx: null, on: true,
    init: function () {
      if (this.ctx) { if (this.ctx.state === 'suspended') this.ctx.resume(); return; }
      var AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
      try { this.ctx = new AC(); } catch (e) { this.ctx = null; }
    },
    tone: function (f, d, type, gain, to, at) {
      if (!this.on || !this.ctx) return;
      try {
        var c = this.ctx, t = c.currentTime + (at || 0), o = c.createOscillator(), g = c.createGain();
        o.type = type || 'sine'; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + d);
        g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(gain || 0.08, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
        o.connect(g); g.connect(c.destination); o.start(t); o.stop(t + d + 0.03);
      } catch (e) { /* audio is optional */ }
    },
    tick: function () { this.tone(520, 0.08, 'sine', 0.06); },
    go: function () { this.tone(880, 0.2, 'triangle', 0.09); },
    spawn: function () { this.tone(740, 0.07, 'square', 0.035); },
    hit: function () { this.tone(520, 0.16, 'triangle', 0.1, 1040); },
    miss: function () { this.tone(240, 0.24, 'sawtooth', 0.06, 130); },
    early: function () { this.tone(180, 0.18, 'square', 0.05); },
    win: function () { var s = this; [523, 659, 784, 1047].forEach(function (f, i) { s.tone(f, 0.18, 'triangle', 0.08, 0, i * 0.11); }); },
    lose: function () { var s = this; [392, 330, 262, 196].forEach(function (f, i) { s.tone(f, 0.22, 'sawtooth', 0.05, 0, i * 0.13); }); }
  };

  /* ------------------------------ overlay DOM (built once, on first open) ------------------------------ */
  function build() {
    if (built) return; built = true;
    overlay = document.createElement('div');
    overlay.id = 'beat-me'; overlay.className = 'bm-overlay'; overlay.hidden = true;
    overlay.setAttribute('role', 'dialog'); overlay.setAttribute('aria-modal', 'true'); overlay.setAttribute('aria-labelledby', 'bm-title');
    overlay.setAttribute('data-state', 'IDLE');
    overlay.innerHTML =
      '<div class="bm-shell" id="bm-shell">' +
        '<header class="bm-top">' +
          '<div class="bm-logo" id="bm-title">BEAT ME <i aria-hidden="true">⚡</i></div>' +
          '<div class="bm-round" aria-hidden="true">Round <b id="bm-round">01</b> / ' + pad2(TOTAL) + '<small id="bm-diff-tag"></small></div>' +
          '<button type="button" class="bm-close" id="bm-close" aria-label="Close game"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M18 6L6 18M6 6l12 12"/></svg></button>' +
        '</header>' +
        '<div class="bm-score" role="group" aria-label="Scoreboard">' +
          '<div class="bm-side bm-you"><div class="bm-who"><span class="bm-name">YOU</span><span class="bm-pips" id="bm-pips-you" aria-hidden="true"></span></div><span class="bm-pts" id="bm-you" aria-label="Your score">0</span></div>' +
          '<div class="bm-vs" aria-hidden="true">VS</div>' +
          '<div class="bm-side bm-dev"><div class="bm-who"><span class="bm-name"><span class="bm-avatar" aria-hidden="true">BV</span>BHARGAVA</span><span class="bm-pips" id="bm-pips-dev" aria-hidden="true"></span></div><span class="bm-pts" id="bm-dev" aria-label="Bhargava\u2019s score">0</span></div>' +
        '</div>' +
        '<div class="bm-arena" id="bm-arena" tabindex="-1">' +
          '<div class="bm-field" id="bm-field">' +
            '<div class="bm-msg" id="bm-msg" aria-hidden="true"></div><div class="bm-sub" id="bm-sub" aria-hidden="true"></div>' +
            '<button type="button" class="bm-target" id="bm-target" aria-label="Target. Click, tap, or press Space."><span class="bm-ring"></span><span class="bm-core"></span></button>' +
            '<div class="bm-fx" id="bm-fx" aria-hidden="true"></div>' +
          '</div>' +
          '<section class="bm-panel bm-lobby" id="bm-lobby" aria-label="Game intro">' +
            '<p class="bm-kicker">Mini game</p><h2 class="bm-h">BEAT ME</h2>' +
            '<p class="bm-lead">Think you\u2019re faster than the developer? Prove it.</p>' +
            '<p class="bm-note">Five rounds. When the glowing target appears, hit it before Bhargava\u2019s reaction. Your opponent is a <b>programmed virtual version of Bhargava</b> \u2014 not a live person or real-time AI \u2014 and its speed follows the difficulty you choose.</p>' +
            '<div class="bm-records"><h3>Your records \u00b7 this browser only</h3><dl class="bm-stats" id="bm-records"></dl></div>' +
            '<p class="bm-note">Saved locally in your browser \u2014 not a global leaderboard.</p>' +
          '</section>' +
          '<section class="bm-panel bm-results" id="bm-results" aria-label="Match results">' +
            '<p class="bm-kicker" id="bm-r-kicker"></p><h2 class="bm-h" id="bm-r-title"></h2><p class="bm-sub2" id="bm-r-sub"></p>' +
            '<dl class="bm-grid" id="bm-r-grid"></dl>' +
            '<p class="bm-fine">Reaction times count only rounds you won by hitting the target in time. Rounds lost have no reaction time, so they\u2019re never counted in the average.</p>' +
            '<p class="bm-joke" id="bm-r-joke"></p>' +
            '<div class="bm-actions">' +
              '<button type="button" class="btn btn-primary" id="bm-rematch">REMATCH</button>' +
              '<button type="button" class="btn btn-ghost" id="bm-change">CHANGE DIFFICULTY</button>' +
              '<button type="button" class="btn btn-ghost" id="bm-back">BACK TO PORTFOLIO</button>' +
              '<button type="button" class="btn btn-ghost" id="bm-share">SHARE MY RESULT</button>' +
            '</div><p class="bm-status" id="bm-share-status" role="status"></p>' +
          '</section>' +
        '</div>' +
        '<footer class="bm-controls">' +
          '<button type="button" class="btn btn-primary bm-start" id="bm-start">CHALLENGE BHARGAVA</button>' +
          '<div class="bm-diff" id="bm-diff" role="group" aria-label="Difficulty">' +
            '<button type="button" data-diff="easy" aria-pressed="false">EASY</button>' +
            '<button type="button" data-diff="hard" aria-pressed="true">HARD</button>' +
            '<button type="button" data-diff="impossible" aria-pressed="false">IMPOSSIBLE</button>' +
          '</div>' +
          '<button type="button" class="bm-sound" id="bm-sound" aria-pressed="true" aria-label="Sound on"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5L6 9H3v6h3l5 4V5z"/><path class="bm-wave" d="M15.5 8.5a5 5 0 010 7M18.5 5.5a9 9 0 010 13"/><path class="bm-x" d="M16 9l5 6M21 9l-5 6"/></svg></button>' +
          '<p class="bm-help" id="bm-help"><b>Click, tap or press Space</b> on the target before the virtual developer reacts. Too early? No penalty \u2014 just wait.</p>' +
        '</footer>' +
        '<div class="bm-sr" id="bm-live" role="status" aria-live="polite"></div>' +
      '</div>';
    document.body.appendChild(overlay);
    shell = overlay.querySelector('#bm-shell');
    ['bm-round', 'bm-diff-tag', 'bm-you', 'bm-dev', 'bm-pips-you', 'bm-pips-dev', 'bm-arena', 'bm-field', 'bm-msg', 'bm-sub', 'bm-target', 'bm-fx', 'bm-records',
      'bm-results', 'bm-r-kicker', 'bm-r-title', 'bm-r-sub', 'bm-r-grid', 'bm-r-joke', 'bm-start', 'bm-diff', 'bm-sound', 'bm-help', 'bm-live', 'bm-share-status', 'bm-close']
      .forEach(function (id) { els[id.replace(/^bm-/, '').replace(/-([a-z])/g, function (m, c) { return c.toUpperCase(); })] = overlay.querySelector('#' + id); });
    els.fx = els.fx; els.liveEl = els.live;

    /* events (all bound once; removed together with the overlay never — the overlay lives for the page) */
    els.close.addEventListener('click', close);
    els.start.addEventListener('click', onStartClick);
    overlay.querySelector('#bm-rematch').addEventListener('click', startMatch);
    overlay.querySelector('#bm-change').addEventListener('click', backToLobby);
    overlay.querySelector('#bm-back').addEventListener('click', close);
    overlay.querySelector('#bm-share').addEventListener('click', share);
    els.diff.addEventListener('click', function (e) { var b = e.target.closest('button[data-diff]'); if (b) setDifficulty(b.dataset.diff); });
    els.sound.addEventListener('click', toggleSound);
    els.arena.addEventListener('pointerdown', onArenaPointer);
    els.target.addEventListener('pointerdown', onTargetPointer);
    els.target.addEventListener('click', function (e) { if (e.detail === 0) reaction(); });   // keyboard / assistive-tech activation
    overlay.addEventListener('contextmenu', function (e) { e.preventDefault(); });
    if (window.bvBindCursor) window.bvBindCursor(overlay);

    Sound.on = loadSound(); syncSoundUI();
    S.rec = loadRec(); renderRecords(); renderPips(); syncDifficultyUI(); syncStartButton();
  }

  /* ------------------------------ UI helpers ------------------------------ */
  function announce(text) { if (!els.liveEl) return; els.liveEl.textContent = ''; setTimeout(function () { els.liveEl.textContent = text; }, 30); }
  function setState(st) { S.state = st; overlay.setAttribute('data-state', st); syncStartButton(); }
  function showMsg(text, sub, cls) {
    var m = els.msg; m.textContent = text || ''; m.className = 'bm-msg' + (text ? ' is-show' : '') + (cls ? ' ' + cls : '');
    if (text && motionOn()) { void m.offsetWidth; m.classList.add('bm-in'); }
    els.sub.textContent = sub || ''; els.sub.classList.toggle('is-show', !!sub);
  }
  function hideMsg() { showMsg('', ''); }
  function bump(el) { if (!motionOn()) return; el.classList.remove('is-bump'); void el.offsetWidth; el.classList.add('is-bump'); }

  function renderPips() {
    ['you', 'dev'].forEach(function (side) {
      var html = '';
      for (var i = 0; i < TOTAL; i++) {
        var r = S.results[i], won = r && r.winner === side;
        html += '<i class="bm-pip' + (won ? ' is-win' : '') + '">' + (won ? '\u2713' : '') + '</i>';
      }
      els['pips' + (side === 'you' ? 'You' : 'Dev')].innerHTML = html;
    });
  }
  function renderScores(bumpSide) {
    els.you.textContent = S.you; els.dev.textContent = S.dev;
    if (bumpSide === 'you') bump(els.you); else if (bumpSide === 'dev') bump(els.dev);
    renderPips();
  }
  function updateRoundUI() {
    els.round.textContent = pad2(Math.max(1, S.round));
    var active = S.state !== 'IDLE';
    els.diffTag.textContent = (active ? DIFFICULTY[S.matchDiff] : DIFFICULTY[S.diff]).label;
  }
  function syncDifficultyUI() {
    Array.prototype.forEach.call(els.diff.querySelectorAll('button'), function (b) { b.setAttribute('aria-pressed', String(b.dataset.diff === S.diff)); });
    updateRoundUI();
  }
  function syncSoundUI() { els.sound.setAttribute('aria-pressed', String(Sound.on)); els.sound.setAttribute('aria-label', Sound.on ? 'Sound on — click to mute' : 'Sound muted — click to unmute'); }
  function syncStartButton() {
    if (!els.start) return;
    var st = S.state;
    els.start.classList.toggle('is-off', st === 'MATCH_RESULT');
    els.start.textContent = st === 'IDLE' ? 'CHALLENGE BHARGAVA' : 'RESTART MATCH';
    els.start.disabled = false;
  }
  function renderRecords() {
    var r = S.rec || defaultRec(), top = r.topDiff ? DIFFICULTY[['', 'easy', 'hard', 'impossible'][r.topDiff]].short : '\u2014';
    var items = [[r.best ? r.best + ' ms' : '\u2014', 'Best reaction'], [r.played, 'Matches'], [r.wins, 'Victories'], [r.streak + (r.bestStreak > r.streak ? ' / ' + r.bestStreak : ''), 'Win streak'], [top, 'Hardest beaten']];
    els.records.innerHTML = items.map(function (it) { return '<div class="bm-stat"><dt>' + it[1] + '</dt><dd>' + it[0] + '</dd></div>'; }).join('');
  }

  /* ------------------------------ difficulty (applies at the start of the *next* match) ------------------------------ */
  function setDifficulty(key) {
    if (!DIFFICULTY[key]) return;
    S.diff = key; syncDifficultyUI();
    var active = S.state !== 'IDLE' && S.state !== 'MATCH_RESULT';
    els.help.innerHTML = active
      ? '<b>' + DIFFICULTY[key].short + '</b> will apply from your next match \u2014 this one keeps <b>' + DIFFICULTY[S.matchDiff].short + '</b>.'
      : '<b>Click, tap or press Space</b> on the target before the virtual developer reacts. Too early? No penalty \u2014 just wait.';
    if (!active) announce('Difficulty set to ' + DIFFICULTY[key].label);
    else els.arena.focus({ preventScroll: true });       // keep Space / Enter live for the duel
  }

  /* ------------------------------ match flow ------------------------------ */
  function onStartClick() { startMatch(); }

  function startMatch() {
    Sound.init();
    clearTimers(); clearFx();
    S.matchDiff = S.diff; S.round = 0; S.you = 0; S.dev = 0; S.results = []; S.settled = true; S.t0 = 0; S.penalty = false;
    resetTarget(); renderScores(); syncDifficultyUI();
    els.help.innerHTML = '<b>Click, tap or press Space</b> on the target before the virtual developer reacts. Too early? No penalty \u2014 just wait.';
    setState('COUNTDOWN'); updateRoundUI();
    announce('Match starting. Difficulty ' + DIFFICULTY[S.matchDiff].label + '. Five rounds.');
    els.arena.focus({ preventScroll: true });
    var seq = ['3', '2', '1', 'GO!'], i = 0;
    (function step() {
      showMsg(seq[i], i === 0 ? 'Get ready' : '');
      if (seq[i] === 'GO!') Sound.go(); else Sound.tick();
      i++;
      if (i < seq.length) later(step, 700); else later(function () { beginRound(1); }, 620);
    })();
  }

  function beginRound(n) {
    S.round = n; S.settled = false; S.t0 = 0; S.penalty = false; S.oppTime = Math.round(rand(DIFFICULTY[S.matchDiff].min, DIFFICULTY[S.matchDiff].max));
    updateRoundUI(); resetTarget(); setState('WAITING');
    showMsg('ROUND ' + pad2(n), 'Wait for the target\u2026');
    announce('Round ' + n + ' of ' + TOTAL + '. Wait for the target.');
    later(function () { showMsg('WAIT FOR IT\u2026', 'Hit it the instant it appears'); }, 650);
    later(spawnTarget, 650 + rand(WAIT_MIN, WAIT_MAX));
  }

  function resetTarget() {
    var t = els.target; if (!t) return;
    t.classList.remove('is-on', 'is-hit', 'is-expire');
  }

  function spawnTarget() {
    if (S.state !== 'WAITING' || S.penalty) return;
    var f = els.field, t = els.target, w = f.clientWidth, h = f.clientHeight, size = t.offsetWidth || 84, pad = 10;
    var maxX = Math.max(pad, w - size - pad), maxY = Math.max(pad, h - size - pad);
    t.style.setProperty('--x', Math.round(rand(pad, maxX)) + 'px');
    t.style.setProperty('--y', Math.round(rand(pad, maxY)) + 'px');
    hideMsg();
    setState('TARGET_ACTIVE');
    t.classList.remove('is-hit', 'is-expire'); t.classList.add('is-on');
    announce('Target! Press Space or tap now.');
    var gen = S.gen;
    requestAnimationFrame(function () {          // first frame in which the target is actually painted → start the clock
      if (gen !== S.gen || S.state !== 'TARGET_ACTIVE') return;
      S.t0 = performance.now(); Sound.spawn();
      later(function () { settleRound('dev', null); }, S.oppTime);   // the virtual opponent's deadline
    });
  }

  /* player reaction — mouse, touch, or keyboard all funnel here */
  function reaction() {
    if (S.state === 'WAITING') { tooEarly(); return; }
    if (S.state !== 'TARGET_ACTIVE' || S.settled || !S.t0) return;   // ignore until the target is visibly actionable
    var rt = performance.now() - S.t0;
    if (rt < S.oppTime) settleRound('you', Math.max(1, Math.round(rt)));   // strict: a tie goes to the developer
    else settleRound('dev', null);                                          // clicked after the deadline → cannot win
  }

  function tooEarly() {
    if (S.state !== 'WAITING' || S.penalty) return;
    S.penalty = true; clearTimers();                       // cancels the pending spawn; no score change
    Sound.early(); showMsg('TOO EARLY!', 'No penalty \u2014 wait for the target.', 'is-bad'); announce('Too early. No penalty. Wait for the target.');
    later(function () {
      S.penalty = false; showMsg('WAIT FOR IT\u2026', 'Hit it the instant it appears');
      later(spawnTarget, rand(WAIT_MIN, WAIT_MAX));
    }, 900);
  }

  function settleRound(winner, rt) {
    if (S.settled || (S.state !== 'TARGET_ACTIVE')) return;        // exactly one result per round
    S.settled = true; clearTimers();
    setState('ROUND_RESULT');
    S.results.push({ winner: winner, rt: rt, opp: S.oppTime });
    var t = els.target, cx = 0, cy = 0;
    if (winner === 'you') {
      S.you++;
      var fr = els.field.getBoundingClientRect(), tr = t.getBoundingClientRect(); cx = tr.left - fr.left + tr.width / 2; cy = tr.top - fr.top + tr.height / 2;
      t.classList.remove('is-on'); t.classList.add('is-hit'); burst(cx, cy); Sound.hit();
      showMsg(rt + ' ms', 'Round won \u2713 \u2014 ' + pick(QUIPS_WIN));
      announce('You won round ' + S.round + ' with ' + rt + ' milliseconds. ' + pick(QUIPS_WIN) + ' Score ' + S.you + ' to ' + S.dev + '.');
    } else {
      S.dev++;
      t.classList.remove('is-on'); t.classList.add('is-expire'); Sound.miss();
      showMsg('TOO SLOW', 'Bhargava reacted in ' + S.oppTime + ' ms \u2014 ' + pick(QUIPS_LOSE), 'is-bad');
      announce('Bhargava won round ' + S.round + ' in ' + S.oppTime + ' milliseconds. ' + pick(QUIPS_LOSE) + ' Score ' + S.you + ' to ' + S.dev + '.');
    }
    renderScores(winner);
    later(function () { if (S.round < TOTAL) beginRound(S.round + 1); else endMatch(); }, 1900);
  }

  function burst(x, y) {
    if (!motionOn()) return;
    var frag = document.createDocumentFragment(), n = 14, i, p, a, d;
    for (i = 0; i < n; i++) {
      p = document.createElement('i'); p.className = 'bm-p'; a = (Math.PI * 2 * i) / n + rand(-0.2, 0.2); d = rand(50, 110);
      p.style.left = x + 'px'; p.style.top = y + 'px'; p.style.setProperty('--dx', Math.cos(a) * d + 'px'); p.style.setProperty('--dy', Math.sin(a) * d + 'px');
      frag.appendChild(p);
    }
    els.fx.appendChild(frag);
    fxTimers.push(setTimeout(function () { if (els.fx) els.fx.textContent = ''; }, 800));
  }

  /* ------------------------------ match result ------------------------------ */
  function endMatch() {
    var youWon = S.you > S.dev, rts = S.results.filter(function (r) { return r.winner === 'you' && r.rt != null; }).map(function (r) { return r.rt; });
    var fastest = rts.length ? Math.min.apply(null, rts) : null, avg = rts.length ? Math.round(rts.reduce(function (a, b) { return a + b; }, 0) / rts.length) : null;
    /* records */
    var rec = S.rec = loadRec(), newBest = false;
    rec.played++; if (fastest != null && (rec.best == null || fastest < rec.best)) { rec.best = fastest; newBest = true; }
    if (youWon) { rec.wins++; rec.streak++; rec.bestStreak = Math.max(rec.bestStreak, rec.streak); rec.topDiff = Math.max(rec.topDiff, DIFFICULTY[S.matchDiff].rank); } else rec.streak = 0;
    saveRec(rec); renderRecords();
    S.last = { youWon: youWon, you: S.you, dev: S.dev, diff: S.matchDiff, fastest: fastest, avg: avg };

    hideMsg(); resetTarget(); setState('MATCH_RESULT'); updateRoundUI();
    els.results.classList.toggle('is-win', youWon);
    els.rKicker.textContent = youWon ? 'PLAYER VICTORY' : 'DEVELOPER VICTORY';
    els.rTitle.textContent = youWon ? 'YOU DEFEATED THE DEVELOPER.' : 'BHARGAVA WINS.';
    els.rSub.textContent = youWon ? 'Respect +100. You earned this one.' : 'The developer still holds the crown.';
    els.rJoke.textContent = pick(youWon ? JOKES_WIN : JOKES_LOSE) + (newBest ? ' \u2605 New personal best reaction!' : '');
    var cells = [[S.you + ' \u2013 ' + S.dev, 'Final score'], [DIFFICULTY[S.matchDiff].short, 'Difficulty'], [fastest != null ? fastest + ' ms' : '\u2014', 'Fastest reaction'],
      [avg != null ? avg + ' ms' : '\u2014', 'Average reaction'], [S.you + ' / ' + TOTAL, 'Rounds won']];
    els.rGrid.innerHTML = cells.map(function (c) { return '<div class="bm-stat"><dt>' + c[1] + '</dt><dd>' + c[0] + '</dd></div>'; }).join('');
    els.shareStatus.textContent = '';
    els.help.innerHTML = '<b>Click, tap or press Space</b> on the target before the virtual developer reacts. Too early? No penalty \u2014 just wait.';
    if (youWon) { Sound.win(); } else { Sound.lose(); if (motionOn()) { shell.classList.remove('bm-shake'); void shell.offsetWidth; shell.classList.add('bm-shake'); fxTimers.push(setTimeout(function () { shell.classList.remove('bm-shake'); }, 560)); } }
    announce((youWon ? 'Player victory. You defeated the developer. ' : 'Developer victory. Bhargava wins. ') + 'Final score ' + S.you + ' to ' + S.dev + '.');
    setTimeout(function () { var b = overlay.querySelector('#bm-rematch'); if (b && S.state === 'MATCH_RESULT' && isOpen) b.focus({ preventScroll: true }); }, 450);
  }

  function backToLobby() {
    clearTimers(); clearFx(); resetTarget(); hideMsg();
    S.round = 0; S.you = 0; S.dev = 0; S.results = []; S.settled = true;
    renderScores(); setState('IDLE'); syncDifficultyUI(); updateRoundUI();
    S.rec = loadRec(); renderRecords();
    els.help.innerHTML = '<b>Click, tap or press Space</b> on the target before the virtual developer reacts. Too early? No penalty \u2014 just wait.';
    announce('Back at the start. Choose a difficulty and press Challenge Bhargava.');
    var g = els.diff.querySelector('button[aria-pressed="true"]'); if (g) g.focus({ preventScroll: true });
  }

  /* ------------------------------ share ------------------------------ */
  function shareText() {
    var L = S.last || {};
    var base = L.youWon ? 'I beat Bhargava\u2019s virtual developer ' + L.you + '\u2013' + L.dev + ' on ' + DIFFICULTY[L.diff].short + ' mode' : 'Bhargava\u2019s virtual developer beat me ' + L.dev + '\u2013' + L.you + ' on ' + DIFFICULTY[L.diff].short + ' mode';
    return base + (L.fastest != null ? ' (fastest reaction ' + L.fastest + ' ms)' : '') + ' \u26a1 Think you can beat him?';
  }
  function pageUrl() { try { return location.href.split('#')[0]; } catch (e) { return ''; } }
  function share() {
    var text = shareText(), url = pageUrl(), st = els.shareStatus;
    function copy() {
      var full = text + (url ? ' ' + url : '');
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(full).then(function () { st.textContent = 'Result copied to your clipboard.'; }, fallback);
      } else fallback();
      function fallback() {
        try { var ta = document.createElement('textarea'); ta.value = full; ta.setAttribute('readonly', ''); ta.style.cssText = 'position:fixed;left:-9999px;top:0'; document.body.appendChild(ta); ta.select(); var ok = document.execCommand('copy'); ta.remove(); st.textContent = ok ? 'Result copied to your clipboard.' : 'Copy this: ' + full; }
        catch (e) { st.textContent = 'Copy this: ' + full; }
      }
    }
    if (navigator.share) { navigator.share({ title: 'BEAT ME — Bhargava\u2019s reaction duel', text: text, url: url }).then(function () { st.textContent = 'Shared!'; }, function (e) { if (!e || e.name !== 'AbortError') copy(); }); }
    else copy();
  }

  function toggleSound() { Sound.on = !Sound.on; saveSound(Sound.on); if (Sound.on) { Sound.init(); Sound.tick(); } syncSoundUI(); announce(Sound.on ? 'Sound on' : 'Sound muted'); if (S.state === 'WAITING' || S.state === 'TARGET_ACTIVE' || S.state === 'COUNTDOWN' || S.state === 'ROUND_RESULT') els.arena.focus({ preventScroll: true }); }

  /* ------------------------------ pointer input ------------------------------ */
  function onTargetPointer(e) {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    e.preventDefault(); e.stopPropagation(); reaction();
  }
  function onArenaPointer(e) {
    if (e.target.closest('.bm-panel')) return;              // lobby / results are interactive panels
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    e.preventDefault();
    if (S.state === 'WAITING') tooEarly();                  // a click anywhere before the target appears
  }

  /* ------------------------------ open / close, focus trap, keyboard ------------------------------ */
  function focusables() {
    return Array.prototype.filter.call(shell.querySelectorAll('button, [href], select, input, [tabindex]:not([tabindex="-1"])'), function (n) {
      return !n.disabled && !n.hidden && n.offsetParent !== null && !n.closest('[hidden]') && getComputedStyle(n).visibility !== 'hidden';
    });
  }
  function onKey(e) {
    if (!isOpen) return;
    var k = e.key;
    if (k === 'Escape') { e.preventDefault(); e.stopPropagation(); close(); return; }
    if (k === 'Tab') {
      var f = focusables(); if (!f.length) { e.preventDefault(); return; }
      var first = f[0], last = f[f.length - 1], cur = document.activeElement;
      if (!shell.contains(cur)) { e.preventDefault(); first.focus(); }
      else if (e.shiftKey && (cur === first || cur === els.arena)) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && cur === last) { e.preventDefault(); first.focus(); }
      e.stopPropagation(); return;
    }
    if (k === ' ' || k === 'Spacebar' || k === 'Enter') {
      var t = e.target, onControl = t && t.closest && t.closest('button, a, select, input') && !t.closest('.bm-target');
      if (!onControl && (S.state === 'WAITING' || S.state === 'TARGET_ACTIVE')) { e.preventDefault(); if (!e.repeat) reaction(); }
      else if (t && t.closest && t.closest('.bm-target') && (S.state === 'WAITING' || S.state === 'TARGET_ACTIVE')) { e.preventDefault(); if (!e.repeat) reaction(); }
    }
    e.stopPropagation();                                     // keep the portfolio's global shortcuts out of the game
  }

  function open(trigger) {
    var intro = root.getAttribute('data-intro');
    if (intro === 'full' || intro === 'short') return;       // never interrupt the cinematic intro
    if (isOpen) return;
    build();
    isOpen = true; lastFocus = trigger || document.activeElement; savedScroll = window.scrollY || window.pageYOffset || 0;
    prevOverflow = document.body.style.overflow; document.body.style.overflow = 'hidden';
    overlay.hidden = false;
    S.rec = loadRec(); renderRecords(); setState('IDLE'); S.settled = true; S.round = 0; S.you = 0; S.dev = 0; S.results = []; renderScores(); syncDifficultyUI(); updateRoundUI();
    window.addEventListener('keydown', onKey, true);
    requestAnimationFrame(function () { overlay.classList.add('is-open'); });
    setTimeout(function () { if (isOpen) els.start.focus({ preventScroll: true }); }, 120);
    announce('Beat Me game opened. Press Challenge Bhargava to start.');
  }

  function close() {
    if (!isOpen) return;
    isOpen = false;
    clearTimers(); clearFx(); resetTarget(); hideMsg(); S.settled = true; S.state = 'IDLE';
    window.removeEventListener('keydown', onKey, true);
    overlay.classList.remove('is-open'); shell.classList.remove('bm-shake');
    document.body.style.overflow = prevOverflow;
    var done = function () { if (!isOpen) overlay.hidden = true; };
    if (motionOn()) setTimeout(done, 380); else done();
    window.scrollTo({ top: savedScroll, left: 0, behavior: 'instant' });   // return to exactly where the visitor was
    var back = lastFocus; try { if (back && document.body.contains(back)) back.focus({ preventScroll: true }); } catch (e) { /* ignore */ }
    if (Sound.ctx && Sound.ctx.state === 'running') { try { Sound.ctx.suspend(); } catch (e) { /* ignore */ } }
  }

  /* ------------------------------ triggers (nav, mobile menu, hero invitation) ------------------------------ */
  document.addEventListener('click', function (e) {
    var el = e.target.closest && e.target.closest('[data-beat-me]');
    if (!el) return;
    e.preventDefault();
    var menu = document.getElementById('mobile-menu'); if (menu && menu.classList.contains('open')) { var cb = document.getElementById('close-menu'); if (cb) cb.click(); }
    open(el);
  });

  window.BeatMe = { open: open, close: close };   // tiny public surface (handy for testing / future triggers)
})();
