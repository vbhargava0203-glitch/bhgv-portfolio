/* =====================================================================
   TOOLKIT — interactive engineering showcase
   One data source (TECH + PROJECTS) drives: grid, filters, search,
   detail sheet (with "Built With" projects) and the console.
   Everything here is taken from the portfolio itself — nothing invented.
   ===================================================================== */
(function () {
  'use strict';
  var app = document.getElementById('tk-app');
  if (!app) return;
  var root = document.documentElement;
  var section = document.getElementById('skills');

  /* ------------------------------ DATA ------------------------------ */
  var CATS = [
    { id: 'core', label: 'Core', hue: 262 },
    { id: 'web', label: 'Web', hue: 236 },
    { id: 'ai', label: 'AI / Data', hue: 286 },
    { id: 'systems', label: 'Systems', hue: 250 },
    { id: 'security', label: 'Security', hue: 312 }
  ];
  var GH = 'https://github.com/vbhargava0203-glitch/';

  var PROJECTS = [
    { id: 'neuralshift', card: 'project-card-neuralshift', title: 'NeuralShift Lab — ML Reliability Research',
      blurb: 'Reproducible evaluation of confidence, calibration and error detection under controlled image corruptions.',
      tags: ['Python', 'PyTorch', 'ML Reliability', 'Reproducible Research'], stack: ['python', 'ml', 'sysdesign'],
      repo: GH + 'NeuralShift-Lab' },
    { id: 'orbital', card: 'project-card-orbital', title: 'Orbital999 — Crisis Intelligence Platform',
      blurb: 'Map-centric command center simulating disasters, emergency resources and infrastructure health in real time.',
      tags: ['React + TypeScript', 'MapLibre GL', 'Recharts'], stack: ['react', 'ts'],
      repo: GH + 'Orbital999', live: 'https://orbital999.netlify.app/' },
    { id: 'syncspace', card: 'project-card-syncspace', title: 'SyncSpace — Real-Time Collaborative Editor',
      blurb: 'Collaborative editor using Yjs CRDTs, WebSocket sync via Hocuspocus and offline-first editing.',
      tags: ['React + TypeScript', 'Yjs CRDTs', 'WebSockets', 'Hocuspocus'], stack: ['react', 'ts', 'websockets', 'distributed', 'sysdesign'],
      repo: GH + 'syncspace-realtime-collaborative-editor' },
    { id: 'aiei', card: 'project-card-aiei', title: 'AI Engineering Intelligence',
      blurb: 'GitHub API → PostgreSQL → ML risk scoring → interactive Streamlit dashboard.',
      tags: ['Python', 'PostgreSQL', 'Machine Learning', 'Streamlit'], stack: ['python', 'postgres', 'sql', 'sklearn', 'ml', 'streamlit', 'sysdesign'],
      repo: GH + 'AI-Engineering-Intelligence' },
    { id: 'vsp', card: 'project-card-vsp', title: 'Mini Video Streaming Platform',
      blurb: 'Streaming pipeline built from scratch: chunked uploads, FFmpeg renditions and adaptive HLS delivery.',
      tags: ['Node.js / Express', 'FFmpeg', 'HLS Streaming', 'Chunked Uploads'], stack: ['nodejs', 'js', 'ffmpeg', 'sysdesign'],
      repo: GH + 'video-streaming-platform' },
    { id: 'titanic', card: 'project-card-titanic', title: 'Titanic Survival Prediction',
      blurb: 'Five classifiers compared on accuracy, precision, recall, F1 and ROC-AUC, served through Streamlit.',
      tags: ['Python', 'Scikit-learn', 'Model Comparison', 'Streamlit'], stack: ['python', 'sklearn', 'ml', 'streamlit'],
      repo: GH + 'Titanic-Survival-Prediction', live: 'https://titanic-survival-prediction-bhgv.streamlit.app/' },
    { id: 'nexora', card: 'project-card-nexora', title: 'Nexora — Where Campus Comes Alive',
      blurb: 'Campus-festival event discovery and registration in dependency-free HTML, CSS and JavaScript.',
      tags: ['HTML5', 'CSS3', 'Vanilla JavaScript'], stack: ['html', 'css', 'js'], repo: GH + 'Nexora', live: 'https://nexora-cfzb.onrender.com/' },
    { id: 'cartshare', card: 'project-card-cartshare', title: 'CartShare',
      blurb: 'Shared group shopping cart with a live activity log and a printable receipt.',
      tags: ['Real-time Sync', 'Activity Log', 'Shared State'], stack: [],
      repo: GH + 'CartShare', live: 'https://cartshareweb.netlify.app/' },
    { id: 'imdb', card: 'project-card-imdb', title: 'IMDb Movie Analytics',
      blurb: 'CSV-driven movie analytics with ratings, genres, votes, box-office charts and an interactive explorer.',
      tags: ['Python', 'Pandas', 'Streamlit', 'Plotly'], stack: ['python', 'streamlit', 'uiux'],
      repo: GH + 'IMDb_Movie_Analytics_Streamlit', live: 'https://imdbmovieanalyticsappbybhargava.streamlit.app/' }
  ];

  var TECH = [
    /* ---- CORE ---- */
    { id: 'c', name: 'C', mono: 'C', cats: ['core'], desc: 'Core language for systems and problem-solving practice.',
      uses: 'Low-level programming and understanding how programs map onto the machine.', concepts: ['Pointers & memory', 'Structs', 'Manual allocation', 'Compilation model'],
      where: 'Core language in my coursework and problem-solving practice. No standalone portfolio project yet.', related: ['cpp', 'dsa'] },
    { id: 'cpp', name: 'C++', mono: 'C++', cats: ['core'], desc: 'Used for DSA practice and algorithmic problem-solving.',
      uses: 'Algorithmic problem solving with the standard library and object-oriented design.', concepts: ['STL containers', 'OOP', 'Templates', 'Complexity analysis'],
      where: 'Used for DSA practice and algorithmic problem-solving. No standalone portfolio project yet.', related: ['c', 'dsa'] },
    { id: 'python', name: 'Python', mono: 'Py', cats: ['core', 'ai'], aliases: ['py'], desc: 'Go-to for scripting, automation and AI experimentation.',
      uses: 'Scripting, data work and machine-learning experiments.', concepts: ['Data wrangling', 'Scikit-learn pipelines', 'Virtual environments', 'Scripting & automation'],
      where: 'Powers NeuralShift Lab, IMDb Movie Analytics, AI Engineering Intelligence and Titanic Survival Prediction.', related: ['sklearn', 'streamlit', 'ml', 'sql'] },
    { id: 'js', name: 'JavaScript', mono: 'JS', cats: ['core'], aliases: ['js', 'javascript'], desc: 'Front ends, Node servers and vanilla builds.',
      uses: 'Interactive interfaces and server code in the browser and in Node.js.', concepts: ['Event loop & async', 'DOM & events', 'ES modules', 'Web Storage'],
      where: 'Vanilla JavaScript in Nexora, Node.js in the Mini Video Streaming Platform — and this portfolio itself is plain JavaScript.', related: ['ts', 'nodejs', 'html', 'css'] },
    { id: 'ts', name: 'TypeScript', mono: 'TS', cats: ['core'], aliases: ['ts', 'typescript'], desc: 'Typed JavaScript for larger, safer front ends.',
      uses: 'Building maintainable React apps and real-time clients with static types.', concepts: ['Static typing', 'Interfaces & generics', 'Type inference', 'Compile-time safety'],
      where: 'Used in Orbital999 and SyncSpace (React + TypeScript).', related: ['js', 'react'] },
    { id: 'dsa', name: 'Data Structures & Algorithms', short: 'DSA', mono: 'DSA', cats: ['core'], aliases: ['dsa', 'algorithms', 'data structures'], desc: 'Arrays, trees, graphs — regular practice and problem-solving.',
      uses: 'Choosing the right structure and reasoning about time and space.', concepts: ['Arrays & hash maps', 'Trees & graphs', 'Sorting & searching', 'Big-O'],
      where: 'Regular practice through peer sessions and problem-solving, mainly in C++.', related: ['c', 'cpp', 'linalg'] },
    { id: 'linalg', name: 'Linear Algebra', mono: 'LA', cats: ['core'], desc: 'Coursework foundation underpinning ML and graphics.',
      uses: 'Vectors, matrices and transformations behind machine learning and graphics.', concepts: ['Vectors & matrices', 'Transformations', 'Dot products', 'Linear systems'],
      where: 'University coursework — the foundation under my machine-learning work.', related: ['ml', 'dsa'] },
    /* ---- WEB ---- */
    { id: 'react', name: 'React', mono: 'Re', cats: ['web'], desc: 'Component-driven UIs for dashboards and real-time apps.',
      uses: 'Building interactive, stateful interfaces.', concepts: ['Components', 'State & hooks', 'Declarative rendering', 'Composition'],
      where: 'Used in Orbital999 and SyncSpace.', related: ['ts', 'js', 'nodejs'] },
    { id: 'nodejs', name: 'Node.js', mono: 'No', cats: ['web'], aliases: ['node', 'express'], desc: 'JavaScript runtime for servers, APIs and media pipelines.',
      uses: 'Servers, REST APIs and tooling.', concepts: ['Event loop', 'Streams', 'Express routing', 'File uploads'],
      where: 'Mini Video Streaming Platform (Node.js / Express).', related: ['js', 'ffmpeg', 'react'] },
    { id: 'html', name: 'HTML', mono: 'H5', cats: ['web'], aliases: ['html5'], desc: 'Semantic structure and accessible markup.',
      uses: 'Document structure for every page I ship.', concepts: ['Semantic elements', 'Forms & validation', 'Accessibility (ARIA)', 'SEO basics'],
      where: 'Nexora (HTML5) and throughout this portfolio.', related: ['css', 'js'] },
    { id: 'css', name: 'CSS', mono: 'C3', cats: ['web'], aliases: ['css3'], desc: 'Layout, theming and motion without frameworks.',
      uses: 'Responsive layout, design tokens, theming and animation.', concepts: ['Flexbox & grid', 'Custom properties', 'Transitions & keyframes', 'Responsive design'],
      where: 'Nexora (CSS3) and this portfolio’s dark/light theming and animation.', related: ['html', 'js'] },
    { id: 'uiux', name: 'UI/UX Design', mono: 'UX', cats: ['web'], aliases: ['ui', 'ux', 'design'], desc: 'Interfaces that feel considered, not just functional.',
      uses: 'Designing flows and interactions people actually enjoy using.', concepts: ['Information hierarchy', 'Interaction states', 'Form UX', 'Accessibility'],
      where: 'Applied to the IMDb Movie Analytics explorer, Nexora, and every interface on this site.', related: ['html', 'css', 'react'] },
    /* ---- AI / DATA ---- */
    { id: 'sklearn', name: 'scikit-learn', mono: 'sk', cats: ['ai'], aliases: ['sklearn', 'scikit'], desc: 'Classical ML: training, comparison and evaluation.',
      uses: 'Training and comparing classical machine-learning models.', concepts: ['Classification', 'Train / test split', 'Metrics (F1, ROC-AUC)', 'Pipelines'],
      where: 'Risk model in AI Engineering Intelligence; five-model comparison in Titanic Survival Prediction.', related: ['python', 'ml', 'streamlit'] },
    { id: 'streamlit', name: 'Streamlit', mono: 'St', cats: ['ai'], desc: 'Interactive Python dashboards and model demos.',
      uses: 'Turning Python scripts into interactive data apps.', concepts: ['Widgets & state', 'Rerun model', 'Caching', 'Data display'],
      where: 'Dashboards for IMDb Movie Analytics, AI Engineering Intelligence and Titanic Survival Prediction.', related: ['python', 'sklearn'] },
    { id: 'powerbi', name: 'Power BI', mono: 'BI', cats: ['ai'], aliases: ['powerbi'], desc: 'Data analytics module from MANTRA Summer School.',
      uses: 'Building reports and dashboards from tabular data.', concepts: ['Data modelling', 'DAX basics', 'Visual reports', 'Dashboards'],
      where: 'Studied in MANTRA Module 2 (Data Analytics & Power BI) — certificate on this page. No portfolio project yet.', related: ['python', 'sql'] },
    { id: 'ml', name: 'Machine Learning', mono: 'ML', cats: ['ai'], aliases: ['ml'], desc: 'Scikit-learn classification and model comparison.',
      uses: 'Learning predictive models from data and judging them honestly.', concepts: ['Features & labels', 'Overfitting', 'Cross-validation', 'Evaluation metrics'],
      where: 'AI Engineering Intelligence (repository risk scoring) and Titanic Survival Prediction.', related: ['python', 'sklearn', 'linalg'] },
    { id: 'genai', name: 'Generative AI', mono: 'GA', cats: ['ai'], aliases: ['genai', 'llm'], desc: 'Hands-on use across coursework and personal projects.',
      uses: 'Using generative models responsibly as a building and learning aid.', concepts: ['Prompting', 'Model limits', 'Responsible AI', 'Evaluation'],
      where: 'MANTRA Module 4 — Generative AI and Responsible AI (certificate on this page).', related: ['agentic', 'ml'] },
    { id: 'agentic', name: 'Agentic AI (n8n)', mono: 'n8n', cats: ['ai'], aliases: ['n8n', 'agents'], desc: 'Certified workshop on automated agent workflows.',
      uses: 'Chaining tools and models into automated workflows.', concepts: ['Triggers & nodes', 'Tool calling', 'Workflow automation', 'Error handling'],
      where: 'Agentic AI & Workflow Automation workshop (Apr 2026) and MANTRA Module 3 — n8n and Agentic AI.', related: ['genai', 'ml'] },
    /* ---- SYSTEMS ---- */
    { id: 'websockets', name: 'WebSockets', mono: 'WS', cats: ['systems'], aliases: ['websocket', 'realtime'], desc: 'Low-latency two-way connections for live apps.',
      uses: 'Real-time sync between clients and servers.', concepts: ['Persistent connections', 'Message framing', 'Reconnection', 'Presence'],
      where: 'SyncSpace syncs documents live over WebSockets (Hocuspocus).', related: ['distributed', 'ts', 'react'] },
    { id: 'postgres', name: 'PostgreSQL', mono: 'PG', cats: ['systems'], aliases: ['postgres', 'postgresql', 'database', 'db'], desc: 'Relational storage for engineering data.',
      uses: 'Persisting structured data with SQL.', concepts: ['Tables & relations', 'Transactions', 'Indexes', 'Constraints'],
      where: 'Stores collected GitHub activity in AI Engineering Intelligence.', related: ['sql', 'python'] },
    { id: 'sql', name: 'SQL', mono: 'SQL', cats: ['systems'], desc: 'Relational schema design and querying.',
      uses: 'Modelling and querying relational data.', concepts: ['Schema design', 'Joins', 'Indexes', 'Aggregation'],
      where: 'Used with PostgreSQL in AI Engineering Intelligence.', related: ['postgres', 'python'] },
    { id: 'git', name: 'Git', mono: 'Git', cats: ['systems'], aliases: ['version control'], desc: 'Version control behind every project.',
      uses: 'Tracking change, branching and collaborating safely.', concepts: ['Commits & branches', 'Merging', 'History', 'Remotes'],
      where: 'Used for every repository on my GitHub.', related: ['github'] },
    { id: 'github', name: 'GitHub', mono: 'GH', cats: ['systems'], aliases: ['gh'], desc: 'Hosting, collaboration and the GitHub API.',
      uses: 'Hosting repositories and collaborating on code.', concepts: ['Repositories', 'Pull requests', 'Issues', 'REST API'],
      where: 'Hosts my project repositories; AI Engineering Intelligence reads repository data through the GitHub API.', related: ['git', 'python'] },
    { id: 'distributed', name: 'Distributed Systems', mono: 'DS', cats: ['systems'], aliases: ['crdt', 'crdts'], desc: 'CRDTs, conflict resolution and sync.',
      uses: 'Reasoning about state that lives on many machines at once.', concepts: ['CRDTs', 'Eventual consistency', 'Conflict resolution', 'Offline-first'],
      where: 'Explored while building SyncSpace.', related: ['websockets', 'sysdesign'] },
    { id: 'sysdesign', name: 'System Design', mono: 'SD', cats: ['systems'], aliases: ['architecture'], desc: 'Pipelines, APIs and real-time services end to end.',
      uses: 'Breaking a product into components that scale and fail gracefully.', concepts: ['Components & APIs', 'Data flow', 'Trade-offs', 'Persistence'],
      where: 'Applied across AI Engineering Intelligence, SyncSpace and the Mini Video Streaming Platform.', related: ['distributed', 'postgres', 'websockets'] },
    { id: 'ffmpeg', name: 'FFmpeg & HLS', mono: 'HLS', cats: ['systems'], aliases: ['ffmpeg', 'hls', 'video', 'streaming'], desc: 'Transcoding and adaptive-bitrate video delivery.',
      uses: 'Turning uploads into multiple renditions and streaming them adaptively.', concepts: ['Transcoding', 'Adaptive bitrate', 'HLS playlists', 'Range requests'],
      where: 'Mini Video Streaming Platform.', related: ['nodejs', 'js'] },
    /* ---- SECURITY ---- */
    { id: 'ethical', name: 'Ethical Hacking', mono: 'EH', cats: ['security'], aliases: ['pentest', 'hacking'], desc: 'Internship covering offensive-security fundamentals.',
      uses: 'Finding weaknesses the way an attacker would — in order to fix them.', concepts: ['Reconnaissance', 'Vulnerability assessment', 'Responsible disclosure', 'Threat modelling'],
      where: 'Ethical Hacking internship at Internship Studio (Jun–Aug 2026).', related: ['netsec', 'cyber'] },
    { id: 'netsec', name: 'Network Security', mono: 'NS', cats: ['security'], aliases: ['network'], desc: 'How data moves, and is protected, across networks.',
      uses: 'Securing communication, traffic and network boundaries.', concepts: ['Protocols & ports', 'Firewalls', 'Encryption in transit', 'Monitoring'],
      where: 'Part of my cybersecurity study path alongside the Ethical Hacking internship. No standalone project yet.', related: ['ethical', 'cyber'] },
    { id: 'cyber', name: 'Cybersecurity', mono: 'Sec', cats: ['security'], aliases: ['security'], desc: 'Defensive thinking and the AI-for-security landscape.',
      uses: 'Building safer systems and understanding how they fail.', concepts: ['Threats & defences', 'Privacy', 'Risk', 'Secure design'],
      where: 'LinkedIn Learning — AI for Cybersecurity (Jun 2026), the Ethical Hacking internship, and one of SVBG Labs’ focus areas.', related: ['ethical', 'netsec'] }
  ];

  var byId = {}; TECH.forEach(function (t) { byId[t.id] = t; });
  var catLabel = {}; CATS.forEach(function (c) { catLabel[c.id] = c.label; });
  var catHue = {}; CATS.forEach(function (c) { catHue[c.id] = c.hue; });
  function projectsFor(id) {
    if (id === 'git' || id === 'github') return PROJECTS.filter(function (p) { return p.repo; });
    return PROJECTS.filter(function (p) { return p.stack.indexOf(id) > -1; });
  }
  function resolve(q) {
    q = (q || '').trim().toLowerCase(); if (!q) return null;
    var i, t, k;
    for (i = 0; i < TECH.length; i++) { t = TECH[i]; if (t.id === q || t.name.toLowerCase() === q || (t.aliases || []).indexOf(q) > -1) return t; }
    for (i = 0; i < TECH.length; i++) { t = TECH[i]; if (t.name.toLowerCase().indexOf(q) === 0) return t; }
    return null;
  }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

  /* ------------------------------ helpers ------------------------------ */
  var mqReduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  function reduced() { return root.getAttribute('data-motion') === 'off' || mqReduced.matches; }
  var $ = function (id) { return document.getElementById(id); };
  var grid = $('tk-grid'), filtersEl = $('tk-filters'), searchEl = $('tk-search'), countEl = $('tk-count');
  var emptyEl = $('tk-empty'), emptyQ = $('tk-empty-q'), modal = $('modal-tech'), modalBody = $('tk-modal-body');
  var state = { cat: 'all', q: '' };
  var lastTrigger = null;
  function bindCursor(scope) { if (window.bvBindCursor) window.bvBindCursor(scope); }
  function tileLabel(t) { return t.short || t.name; }

  function icon(id) {
    var ic = (window.BV_TECH_ICONS || {})[id];
    if (!ic) return '<span class="tk-mono">' + esc(byId[id].mono) + '</span>';
    if (ic.t === 'f') return '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false"><path d="' + ic.d + '"/></svg>';
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' + ic.m + '</svg>';
  }

  function matches(t) {
    if (state.cat !== 'all' && t.cats.indexOf(state.cat) < 0) return false;
    var q = state.q.trim().toLowerCase(); if (!q) return true;
    var hay = [t.name, t.desc, t.mono].concat(t.aliases || []).concat(t.cats.map(function (c) { return catLabel[c]; })).join(' ').toLowerCase();
    return hay.indexOf(q) > -1;
  }

  /* ------------------------------ render: filters + tiles ------------------------------ */
  filtersEl.innerHTML = [{ id: 'all', label: 'All' }].concat(CATS).map(function (c) {
    return '<button type="button" class="tk-filter' + (c.id === 'all' ? ' is-active' : '') + '" data-cat="' + c.id + '" aria-pressed="' + (c.id === 'all') + '">' + esc(c.label) + '</button>';
  }).join('');

  grid.innerHTML = TECH.map(function (t) {
    return '<button type="button" role="listitem" class="tk-tile" data-id="' + t.id + '" aria-haspopup="dialog" aria-label="' + esc(t.name) + ' — open details">' +
      '<span class="tk-tile-ico">' + icon(t.id) + '</span><span class="tk-tile-name">' + esc(tileLabel(t)) + '</span></button>';
  }).join('');
  var tiles = Array.prototype.slice.call(grid.querySelectorAll('.tk-tile'));
  section.classList.add('tk-js');
  bindCursor(app);

  /* staggered entrance on scroll */
  function enter() {
    tiles.forEach(function (c, i) {
      var d = reduced() ? 0 : Math.min(i * 28, 560);
      c.style.transitionDelay = d + 'ms'; c.classList.add('tk-in');
      setTimeout(function () { c.style.transitionDelay = ''; }, d + 900);
    });
  }
  if ('IntersectionObserver' in window && !reduced()) {
    var eo = new IntersectionObserver(function (es) { if (es.some(function (x) { return x.isIntersecting; })) { enter(); eo.disconnect(); } }, { threshold: 0.08 });
    eo.observe(grid);
  } else { enter(); }

  /* funnel layout: rows narrow toward the bottom (like the reference). Rows are made with zero-height breaks. */
  var GAP = 14, TILE_W = 104;
  function layoutRows() {
    Array.prototype.forEach.call(grid.querySelectorAll('.tk-break'), function (b) { b.remove(); });
    var vis = tiles.filter(function (c) { return !c.classList.contains('is-hidden'); });
    var W = Math.min(grid.clientWidth || 0, 1040), n = vis.length;
    var M = Math.max(1, Math.floor((W + GAP) / (TILE_W + GAP)));
    if (M <= 4 || n <= M) return;                               // phones: plain centered wrap
    var rows = [], i = 0, left = n;
    while (left > 0) { var s = Math.min(left, Math.max(1, Math.round(M * (1 - i * 0.14)))); rows.push(s); left -= s; i++; }
    var idx = 0;
    rows.forEach(function (s, r) {
      idx += s;
      if (r < rows.length - 1) { var br = document.createElement('span'); br.className = 'tk-break'; br.setAttribute('aria-hidden', 'true'); vis[idx - 1].after(br); }
    });
  }
  var rzT = 0;
  window.addEventListener('resize', function () { clearTimeout(rzT); rzT = setTimeout(layoutRows, 120); });

  /* ------------------------------ filtering (FLIP) ------------------------------ */
  function applyFilter(animate) {
    var first = tiles.map(function (c) { return c.classList.contains('is-hidden') ? null : c.getBoundingClientRect(); });
    var shown = 0;
    tiles.forEach(function (c) { var ok = matches(byId[c.dataset.id]); c.classList.toggle('is-hidden', !ok); if (ok) shown++; });
    layoutRows();
    countEl.textContent = shown === TECH.length ? TECH.length + ' technologies' : shown + ' of ' + TECH.length + ' technologies';
    var none = shown === 0;
    emptyEl.hidden = !none; grid.hidden = none;
    emptyQ.textContent = state.q ? '“' + state.q.trim() + '”' : 'this category';
    if (animate && !reduced()) {
      tiles.forEach(function (c, i) {
        if (c.classList.contains('is-hidden') || !c.animate) return;
        var f = first[i], l = c.getBoundingClientRect();
        if (f) {
          var dx = f.left - l.left, dy = f.top - l.top;
          if (dx || dy) c.animate([{ transform: 'translate(' + dx + 'px,' + dy + 'px)' }, { transform: 'none' }], { duration: 380, easing: 'cubic-bezier(.19,1,.22,1)' });
        } else {
          c.animate([{ opacity: 0, transform: 'scale(.9)' }, { opacity: 1, transform: 'none' }], { duration: 320, easing: 'cubic-bezier(.19,1,.22,1)' });
        }
      });
    }
  }
  filtersEl.addEventListener('click', function (e) {
    var b = e.target.closest('.tk-filter'); if (!b) return;
    state.cat = b.dataset.cat;
    Array.prototype.forEach.call(filtersEl.children, function (x) { var on = x === b; x.classList.toggle('is-active', on); x.setAttribute('aria-pressed', on); });
    applyFilter(true);
  });
  searchEl.addEventListener('input', function () { state.q = searchEl.value; applyFilter(true); });
  $('tk-reset').addEventListener('click', function () {
    state.cat = 'all'; state.q = ''; searchEl.value = '';
    Array.prototype.forEach.call(filtersEl.children, function (x) { var on = x.dataset.cat === 'all'; x.classList.toggle('is-active', on); x.setAttribute('aria-pressed', on); });
    applyFilter(true); searchEl.focus();
  });

  /* tile glow follows the cursor (pointer devices only) */
  if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    grid.addEventListener('pointermove', function (e) {
      if (e.pointerType !== 'mouse') return;
      var c = e.target.closest('.tk-tile'); if (!c) return;
      var r = c.getBoundingClientRect();
      c.style.setProperty('--mx', ((e.clientX - r.left) / r.width * 100).toFixed(1) + '%'); c.style.setProperty('--my', ((e.clientY - r.top) / r.height * 100).toFixed(1) + '%');
    });
  }

  /* ------------------------------ detail sheet (uses the site's modal) ------------------------------ */
  function chipList(arr) { return '<ul class="tk-chips">' + arr.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>'; }
  function renderSheet(t) {
    var ps = projectsFor(t.id);
    var built = ps.length ? '<ul class="tk-built-list">' + ps.map(function (p) {
      return '<li class="tk-proj"><h4>' + esc(p.title) + '</h4><p>' + esc(p.blurb) + '</p>' +
        '<ul class="tk-chips tk-chips-sm">' + p.tags.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>' +
        '<div class="tk-proj-links"><button type="button" class="tk-link" data-open-card="' + p.card + '">Case study</button>' +
        (p.repo ? '<a class="tk-link" href="' + p.repo + '" target="_blank" rel="noopener noreferrer">GitHub ↗</a>' : '') +
        (p.live ? '<a class="tk-link" href="' + p.live + '" target="_blank" rel="noopener noreferrer">Live demo ↗</a>' : '') + '</div></li>';
    }).join('') + '</ul>' : '<p class="tk-built-none">No dedicated portfolio project uses this yet — it comes from coursework, certifications or internships (see “Where I’ve used it”).</p>';
    modalBody.innerHTML =
      '<header class="tk-d-head"><span class="tk-ico-lg" aria-hidden="true">' + icon(t.id) + '</span>' +
      '<div class="tk-d-title"><h3 id="tk-m-title">' + esc(t.name) + '</h3><p class="tk-d-cats">' + t.cats.map(function (c) { return '<span class="tk-pill">' + esc(catLabel[c]) + '</span>'; }).join('') + '</p></div></header>' +
      '<p class="tk-d-desc">' + esc(t.desc) + '</p>' +
      '<dl class="tk-d-list">' +
      '<div><dt>What it’s used for</dt><dd>' + esc(t.uses) + '</dd></div>' +
      '<div><dt>Key technical concepts</dt><dd>' + chipList(t.concepts) + '</dd></div>' +
      '<div><dt>Where I’ve used it</dt><dd>' + esc(t.where) + '</dd></div>' +
      '<div><dt>Related technologies</dt><dd><ul class="tk-chips">' + t.related.map(function (r) { return '<li><button type="button" class="tk-rel" data-go="' + r + '">' + esc(byId[r].name) + '</button></li>'; }).join('') + '</ul></dd></div>' +
      '<div><dt>Built with ' + esc(t.name) + '</dt><dd>' + built + '</dd></div>' +
      '</dl>';
    bindCursor(modalBody);
  }
  function openSheet(id, trigger) {
    var t = byId[id]; if (!t) return;
    if (trigger) lastTrigger = trigger;
    renderSheet(t); modalBody.scrollTop = 0; modal.querySelector('.modal-card').scrollTop = 0;
    if (!modal.classList.contains('open') && window.bvModal) window.bvModal.open('modal-tech');
    setTimeout(function () { try { modalBody.focus({ preventScroll: true }); } catch (e) {} }, 90);   // after the overlay becomes visible
  }
  grid.addEventListener('click', function (e) { var c = e.target.closest('.tk-tile'); if (c) openSheet(c.dataset.id, c); });
  modalBody.addEventListener('click', function (e) {
    var g = e.target.closest('[data-go]'); if (g) { openSheet(g.dataset.go); return; }
    var o = e.target.closest('[data-open-card]');
    if (o) { var card = document.getElementById(o.dataset.openCard); if (window.bvModal) window.bvModal.close(modal); if (card) setTimeout(function () { card.click(); }, 60); }
  });
  /* restore focus to the tile that opened the sheet */
  new MutationObserver(function () {
    if (!modal.classList.contains('open') && lastTrigger) { var t = lastTrigger; lastTrigger = null; setTimeout(function () { if (!document.querySelector('.modal-overlay.open')) try { t.focus({ preventScroll: true }); } catch (e) {} }, 30); }
  }).observe(modal, { attributes: true, attributeFilter: ['class'] });

  /* ------------------------------ BV / ENGINEERING CONSOLE ------------------------------ */
  var term = { out: $('tk-term-out'), form: $('tk-term-form'), input: $('tk-term-in'), toggle: $('tk-console-toggle'), body: $('tk-console-body') };
  var history = [], hIdx = 0, typingToken = 0, welcomed = false;

  function line(text, cls) { return { t: text, c: cls || 'out' }; }
  function typeLines(lines) {
    var token = ++typingToken, i = 0, speed = lines.length > 9 ? 2 : 1;
    function next() {
      if (token !== typingToken || i >= lines.length) return;
      var L = lines[i++], el = document.createElement('div'); el.className = 'tk-ln tk-ln-' + L.c; term.out.appendChild(el);
      if (reduced() || L.t.length < 3) { el.textContent = L.t; term.out.scrollTop = term.out.scrollHeight; next(); return; }
      var pos = 0, step = (3 + Math.ceil(L.t.length / 36)) * speed;
      (function tick() {
        if (token !== typingToken) { el.textContent = L.t; return; }
        pos = Math.min(L.t.length, pos + step); el.textContent = L.t.slice(0, pos); term.out.scrollTop = term.out.scrollHeight;
        if (pos < L.t.length) setTimeout(tick, 12); else next();
      })();
    }
    next();
  }
  function echo(cmd) { var el = document.createElement('div'); el.className = 'tk-ln tk-ln-cmd'; el.textContent = 'bv@portfolio:~$ ' + cmd; term.out.appendChild(el); }

  var COMMANDS = {
    help: function () {
      return [line('Available commands:', 'head'), line('  help               list available commands'), line('  skills             display available technologies'), line('  skills <name>      show details for one technology (e.g. skills python)'),
        line('  projects           list documented projects'), line('  projects <name>    projects that use a technology (e.g. projects python)'), line('  about              brief technical introduction'), line('  clear              clear the terminal')];
    },
    skills: function (arg) {
      if (!arg) {
        return CATS.map(function (c) { return line(c.label.toUpperCase().padEnd(11) + TECH.filter(function (t) { return t.cats.indexOf(c.id) > -1; }).map(function (t) { return t.name; }).join(' · ')); })
          .concat([line('Tip: run `skills <name>` for details.', 'dim')]);
      }
      var t = resolve(arg); if (!t) return [line('No technology matching "' + arg + '". Run `skills` to list them.', 'err')];
      var ps = projectsFor(t.id);
      var out = [line(t.name + '  [' + t.cats.map(function (c) { return catLabel[c]; }).join(' / ') + ']', 'head'), line(t.desc), line('Used for : ' + t.uses), line('Concepts : ' + t.concepts.join(', ')), line('Where     : ' + t.where),
        line('Related   : ' + t.related.map(function (r) { return byId[r].name; }).join(', '))];
      out.push(line('Projects  : ' + (ps.length ? ps.map(function (p) { return p.title.split(' — ')[0]; }).join(', ') : 'none documented yet (coursework / certifications / internship)')));
      return out;
    },
    projects: function (arg) {
      var list = PROJECTS, head = 'Documented projects (' + PROJECTS.length + '):';
      if (arg) {
        var t = resolve(arg);
        if (t) { list = projectsFor(t.id); head = 'Projects using ' + t.name + ' (' + list.length + '):'; }
        else { list = PROJECTS.filter(function (p) { return p.title.toLowerCase().indexOf(arg.toLowerCase()) > -1; }); head = 'Projects matching "' + arg + '" (' + list.length + '):'; }
        if (!list.length) return [line(t ? 'No documented project uses ' + t.name + ' yet.' : 'No project or technology matching "' + arg + '".', 'err')];
      }
      var out = [line(head, 'head')];
      list.forEach(function (p) { out.push(line('• ' + p.title)); out.push(line('    ' + p.tags.join(' · '), 'dim')); });
      return out;
    },
    about: function () {
      return [line('Bhargava Vagathuri', 'head'), line('B.Tech Computer Science & Engineering student at Sai University (2025–2029), Chennai.'),
        line('Founding SVBG Labs — building across software, AI and cybersecurity.'), line('Run `projects` to see what I have shipped, or `skills` for the toolkit.', 'dim')];
    }
  };
  function run(raw) {
    var txt = raw.trim(); if (!txt) return;
    history.push(txt); hIdx = history.length;
    var parts = txt.split(/\s+/), cmd = parts[0].toLowerCase(), arg = parts.slice(1).join(' ');
    if (cmd === 'clear') { typingToken++; term.out.innerHTML = ''; return; }
    echo(txt);
    if (COMMANDS[cmd]) typeLines(COMMANDS[cmd](arg));
    else typeLines([line('command not found: ' + cmd + '  — type `help`', 'err')]);
    term.out.scrollTop = term.out.scrollHeight;
  }
  term.form.addEventListener('submit', function (e) { e.preventDefault(); var v = term.input.value; term.input.value = ''; run(v); });
  term.input.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowUp') { e.preventDefault(); if (hIdx > 0) { hIdx--; term.input.value = history[hIdx]; } }
    else if (e.key === 'ArrowDown') { e.preventDefault(); if (hIdx < history.length - 1) { hIdx++; term.input.value = history[hIdx]; } else { hIdx = history.length; term.input.value = ''; } }
    else if (e.key === 'Tab') {
      var v = term.input.value; if (v && v.indexOf(' ') < 0) { var m = Object.keys(COMMANDS).concat(['clear']).filter(function (c) { return c.indexOf(v.toLowerCase()) === 0; }); if (m.length === 1) { e.preventDefault(); term.input.value = m[0]; } }
    } else if (e.key === 'Escape') { setConsole(false); term.toggle.focus(); }
  });
  term.out.addEventListener('click', function () { term.input.focus(); });
  function setConsole(open) {
    term.toggle.setAttribute('aria-expanded', open); term.body.hidden = !open; $('tk-console').classList.toggle('is-open', open);
    if (open) {
      if (!welcomed) { welcomed = true; typeLines([line('BV / ENGINEERING CONSOLE', 'head'), line('Reads the same data as the cards above. Type `help` to begin.', 'dim')]); }
      term.input.focus({ preventScroll: true });
    }
  }
  term.toggle.addEventListener('click', function () { setConsole(term.toggle.getAttribute('aria-expanded') !== 'true'); });
  bindCursor($('tk-console'));

  /* ------------------------------ init ------------------------------ */
  applyFilter(false);
})();
