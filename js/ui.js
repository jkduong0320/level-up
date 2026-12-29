/* Level UP! UI helpers */
(function (LU) {
  'use strict';

  const CFG = window.LEVELUP_CONFIG || {};
  LU.CFG = CFG;

  LU.esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const esc = LU.esc;

  /* ---------------- icons ---------------- */
  const ICONS = {
    home: '<path d="M4.6 10.4 12 4.1l7.4 6.3V18.2a1.9 1.9 0 0 1-1.9 1.9h-3.1v-4.4a2.4 2.4 0 0 0-4.8 0v4.4H6.5a1.9 1.9 0 0 1-1.9-1.9z"/>',
    missions: '<circle cx="4.9" cy="6.6" r="1.3" class="fill"/><circle cx="4.9" cy="12" r="1.3" class="fill"/><circle cx="4.9" cy="17.4" r="1.3" class="fill"/><path d="M9.4 6.6h10.4M9.4 12h10.4M9.4 17.4h10.4"/>',
    post: '<rect x="3.7" y="3.7" width="16.6" height="16.6" rx="3.4"/><path d="m7.9 12.3 2.9 2.9 5.4-6.4"/>',
    friends: '<circle cx="7" cy="6.9" r="2.4"/><circle cx="17" cy="6.9" r="2.4"/><circle cx="12" cy="12.4" r="2.5"/><path d="M2.9 15.3c.4-2.4 2-3.7 4.1-3.7.8 0 1.5.2 2.1.5"/><path d="M21.1 15.3c-.4-2.4-2-3.7-4.1-3.7-.8 0-1.5.2-2.1.5"/><path d="M7.3 20.4c.4-2.7 2.3-4.2 4.7-4.2s4.3 1.5 4.7 4.2"/>',
    profile: '<circle cx="12" cy="7.5" r="3.5"/><path d="M5.9 20.3c0-4.6 2.6-7.6 6.1-7.6s6.1 3 6.1 7.6z"/>',
    bell: '<path d="M6.3 10a5.7 5.7 0 0 1 11.4 0c0 4 1.3 5.4 1.8 6H4.5c.5-.6 1.8-2 1.8-6Z"/><path d="M10 19.2a2.2 2.2 0 0 0 4 0"/>',
    back: '<path d="M15 5 8 12l7 7"/>',
    comment: '<path d="M20 12.2c0 3.7-3.6 6.6-8 6.6-1 0-1.9-.1-2.7-.4L5 20.2l1.3-3.2A6.3 6.3 0 0 1 4 12.2C4 8.5 7.6 5.6 12 5.6s8 2.9 8 6.6Z"/>',
    pin: '<path d="M12 21.2s-6.3-5.6-6.3-11a6.3 6.3 0 1 1 12.6 0c0 5.4-6.3 11-6.3 11Z"/><circle cx="12" cy="10.1" r="2.3"/>',
    camera: '<path d="M3.6 8.4h3.3l1.6-2.4h7l1.6 2.4h3.3v10.1H3.6z"/><circle cx="12" cy="13.1" r="3.3"/>',
    check: '<path d="m5.5 12.4 4.2 4.2 8.8-9.2"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    gear: '<circle cx="12" cy="12" r="3"/><path d="M12 3.2v2.3M12 18.5v2.3M20.8 12h-2.3M5.5 12H3.2M18.2 5.8l-1.6 1.6M7.4 16.6l-1.6 1.6M18.2 18.2l-1.6-1.6M7.4 7.4 5.8 5.8"/>',
    lock: '<rect x="5.2" y="10.6" width="13.6" height="9.4" rx="2.4"/><path d="M8.6 10.6V8.2a3.4 3.4 0 0 1 6.8 0v2.4"/>',
    close: '<path d="M6.5 6.5 17.5 17.5M17.5 6.5 6.5 17.5"/>',
    pencil: '<path d="M15.4 4.8a2 2 0 0 1 2.8 0l1 1a2 2 0 0 1 0 2.8L8.9 18.9 4.6 20l1.1-4.3z"/>'
  };
  LU.icon = (name, cls = '') => `<svg class="ic ${cls}" viewBox="0 0 24 24" aria-hidden="true" focusable="false">${ICONS[name] || ''}</svg>`;

  /* ---------------- logo ----------------
     Vector redraw of the Level UP! cube: L on top, U on the left, arrow on the right. */
  LU.logo = (opts = {}) => {
    if (CFG.logo && !opts.vector) return `<img src="${esc(CFG.logo)}" alt="Level UP! logo" class="logo-img">`;
    const ink = opts.ink || '#000';
    const cut = opts.cut || '#34d399';
    const box = opts.full ? '0 0 402 402' : '41 41 320 320';
    return `<svg viewBox="${box}" class="logo" role="img" aria-label="Level UP! logo">
      <path fill="${ink}" d="M71 121 201 41 331 121 201 201Z"/>
      <path fill="${ink}" d="M71 121 201 201 201 361 71 281Z"/>
      <path fill="${cut}" d="M102.2 121 201 60.2 215.3 69 130.8 121 215.3 173 201 181.8Z"/>
      <path fill="${cut}" d="M86.6 154.6 102.2 164.2 102.2 268.2 162 305 162 217 177.6 226.6 177.6 330.6 86.6 274.6Z"/>
      <path fill="${ink}" d="M266 186.6 307.6 209 292 218.6 292 305 243.9 334.6 243.9 248.2 227 258.6Z"/>
    </svg>`;
  };

  /* ---------------- pixel avatars ---------------- */
  const OUTLINE = '#2b2321', EYE = '#2a1e1b', BLUSH = '#e8968c', MOUTH = '#9c4a3f', PANTS = '#c9b48a', SHOE = '#f4f4f4';

  function hashLook(u) {
    let h = 7;
    for (const ch of String(u)) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
    const themes = Object.keys(LU.THEMES);
    return {
      skin: LU.SKINS[h % LU.SKINS.length],
      hair: LU.HAIRS[(h >>> 3) % LU.HAIRS.length],
      shirt: LU.SHIRTS[(h >>> 6) % LU.SHIRTS.length],
      style: LU.STYLES[(h >>> 9) % LU.STYLES.length],
      theme: themes[(h >>> 12) % themes.length]
    };
  }
  LU.lookFor = (u) => (u === LU.ME && LU.state ? LU.state.me.look : LU.LOOKS[u]) || hashLook(u);
  LU.themeFor = (u) => LU.THEMES[LU.lookFor(u).theme] || LU.THEMES.green;

  function drawHead(rect, put, L) {
    const S = L.skin, H = L.hair, st = L.style || 'short';
    // hair that sits behind the head
    if (st === 'long') { rect(7, 8, 8, 24, H); rect(23, 8, 24, 24, H); }
    if (st === 'pony') { rect(23, 6, 25, 16, H); rect(24, 17, 25, 18, H); }
    if (st === 'curly') { rect(6, 10, 9, 16, H); rect(22, 10, 25, 16, H); }
    // head and face
    rect(11, 6, 20, 6, S); rect(9, 7, 22, 18, S); rect(10, 19, 21, 19, S);
    rect(8, 12, 8, 13, S); rect(23, 12, 23, 13, S);
    rect(12, 12, 13, 14, EYE); rect(18, 12, 19, 14, EYE);
    put(12, 12, '#ffffff'); put(18, 12, '#ffffff');
    put(11, 15, BLUSH); put(20, 15, BLUSH);
    rect(15, 16, 16, 16, MOUTH);
    // hair on top
    if (st === 'buzz') {
      rect(10, 5, 21, 5, H); rect(9, 6, 22, 7, H); put(9, 8, H); put(22, 8, H);
      return;
    }
    if (st === 'curly') {
      rect(10, 2, 21, 2, H); rect(8, 3, 23, 3, H); rect(7, 4, 24, 9, H);
      rect(9, 10, 12, 10, H); rect(19, 10, 22, 10, H);
      [[7, 4], [24, 4], [6, 10], [25, 10], [6, 16], [25, 16]].forEach(([x, y]) => put(x, y, 0));
      return;
    }
    rect(11, 4, 20, 4, H); rect(10, 5, 21, 5, H); rect(9, 6, 22, 7, H);
    rect(9, 8, 16, 8, H); rect(19, 8, 22, 8, H);
    rect(9, 9, 11, 9, H); rect(21, 9, 22, 9, H);
    rect(9, 10, 9, 11, H); rect(22, 10, 22, 11, H);
    if (st === 'long') { rect(8, 9, 9, 20, H); rect(22, 9, 23, 20, H); }
    if (st === 'bun') { rect(14, 0, 17, 0, H); rect(13, 1, 18, 3, H); }
  }

  function drawBust(rect, put, L) {
    const T = L.shirt, S = L.skin;
    rect(11, 21, 20, 21, T); rect(10, 22, 21, 31, T);
    rect(8, 23, 9, 31, T); rect(22, 23, 23, 31, T);
    put(9, 22, T); put(22, 22, T);
    rect(14, 20, 17, 21, S); put(15, 22, S); put(16, 22, S);
  }

  function drawFull(rect, put, L) {
    const T = L.shirt, S = L.skin;
    rect(11, 21, 20, 21, T); rect(10, 22, 21, 30, T);
    rect(8, 23, 9, 29, T); rect(22, 23, 23, 29, T);
    put(9, 22, T); put(22, 22, T);
    rect(8, 30, 9, 31, S); rect(22, 30, 23, 31, S);
    rect(14, 20, 17, 21, S); put(15, 22, S); put(16, 22, S);
    rect(11, 31, 20, 32, PANTS); rect(11, 33, 14, 37, PANTS); rect(17, 33, 20, 37, PANTS);
    rect(10, 38, 14, 39, SHOE); rect(17, 38, 21, 39, SHOE);
  }

  const spriteCache = new Map();
  function sprite(L, full) {
    const key = `${L.skin}|${L.hair}|${L.shirt}|${L.style}|${full ? 1 : 0}`;
    if (spriteCache.has(key)) return spriteCache.get(key);
    const W = 32, H = full ? 42 : 32;
    const g = Array.from({ length: H }, () => new Array(W).fill(0));
    const put = (x, y, c) => { if (x >= 0 && x < W && y >= 0 && y < H) g[y][x] = c; };
    const rect = (x0, y0, x1, y1, c) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) put(x, y, c); };
    (full ? drawFull : drawBust)(rect, put, L);
    // long hair falls over the shoulders
    drawHead(rect, put, L);
    // one-pixel outline around the silhouette
    const out = g.map((row) => row.slice());
    for (let y = 0; y < H; y++) {
      for (let x = 0; x < W; x++) {
        if (g[y][x]) continue;
        if ((y > 0 && g[y - 1][x]) || (y < H - 1 && g[y + 1][x]) || (x > 0 && g[y][x - 1]) || (x < W - 1 && g[y][x + 1])) out[y][x] = OUTLINE;
      }
    }
    let rects = '';
    for (let y = 0; y < H; y++) {
      let x = 0;
      while (x < W) {
        const c = out[y][x];
        if (!c) { x++; continue; }
        let x2 = x;
        while (x2 + 1 < W && out[y][x2 + 1] === c) x2++;
        rects += `<rect x="${x}" y="${y}" width="${x2 - x + 1}" height="1" fill="${c}"/>`;
        x = x2 + 1;
      }
    }
    const svg = `<svg viewBox="0 0 ${W} ${H}" shape-rendering="crispEdges" aria-hidden="true">${rects}</svg>`;
    spriteCache.set(key, svg);
    return svg;
  }

  // shape: 'round' (circle with tint) or 'body' (full character, no circle)
  LU.avatar = (u, size, shape = 'round') => {
    const L = LU.lookFor(u);
    const theme = LU.THEMES[L.theme] || LU.THEMES.green;
    const src = CFG.avatars && CFG.avatars[u];
    const inner = src ? `<img src="${esc(src)}" alt="" decoding="async">` : sprite(L, shape === 'body');
    return `<span class="av av-${shape}" style="--sz:${size}px;--tint:${theme.tint}" role="img" aria-label="${esc(u)}">${inner}</span>`;
  };

  /* ---------------- photos ----------------
     Real photos come from config.js. Until then, each scene gets a soft
     mesh gradient with grain so the layout still reads as photography. */
  const TONES = {
    hike:   ['#a9c7d3', '#d5e2cf', '#6f9a78', '#3e6650'],
    coffee: ['#ecdcc8', '#c89f78', '#8a5b3c', '#f3ebe0'],
    thrift: ['#e6c3bc', '#cbb8dd', '#e6d095', '#8fa4c6'],
    grass:  ['#d3e8c5', '#97c27f', '#eef3d9', '#5e9561'],
    park:   ['#cfe1eb', '#a9cbb1', '#f1e8d1', '#6b9a87'],
    food:   ['#f2d8ca', '#d98d60', '#f7ecdd', '#9c6849'],
    game:   ['#cbc8ee', '#7f7ac9', '#f0d5e7', '#3f3c7a']
  };
  const SPOTS = [
    [[22, 20], [80, 28], [38, 80], [86, 88]],
    [[72, 16], [16, 50], [62, 72], [28, 94]],
    [[30, 10], [88, 48], [12, 82], [60, 96]],
    [[50, 26], [10, 18], [90, 70], [42, 90]]
  ];
  LU.photoSrc = (scene, v = 0) => {
    const list = (CFG.photos && CFG.photos[scene]) || [];
    return list.length ? list[Math.min(v, list.length - 1)] : null;
  };
  LU.photo = (scene, v = 0, opts = {}) => {
    const src = opts.src || LU.photoSrc(scene, v);
    const alt = esc(opts.alt || '');
    if (src) return `<img class="ph" src="${esc(src)}" alt="${alt}" decoding="async"${opts.eager ? '' : ' loading="lazy"'}>`;
    const t = TONES[scene] || TONES.park;
    const s = SPOTS[v % SPOTS.length];
    const bg = s.map((p, i) => `radial-gradient(circle at ${p[0]}% ${p[1]}%, ${t[i]} 0, transparent ${52 + i * 3}%)`).join(',') +
      `,linear-gradient(160deg, ${t[1]}, ${t[2]})`;
    return `<div class="ph ph-mesh" style="background:${bg}" role="img" aria-label="${alt || 'Photo'}"></div>`;
  };

  /* ---------------- toast ---------------- */
  let toastTimer = 0;
  LU.toast = (html, ms = 2600) => {
    const el = document.getElementById('toast');
    el.innerHTML = html;
    el.classList.add('on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('on'), ms);
  };

  /* ---------------- modal + sheets ---------------- */
  let lastFocus = null;
  LU.openLayer = (html, kind = 'sheet', label = '') => {
    const wrap = document.getElementById('layer');
    if (!LU.ui.layer) lastFocus = document.activeElement;
    wrap.className = `layer is-${kind}`;
    wrap.innerHTML = `<div class="layer-card" role="dialog" aria-modal="true" aria-label="${esc(label)}" tabindex="-1">${html}</div>`;
    wrap.hidden = false;
    LU.ui.layer = kind;
    requestAnimationFrame(() => {
      wrap.classList.add('on');
      const card = wrap.querySelector('.layer-card');
      if (card) card.focus({ preventScroll: true });
    });
  };
  LU.updateLayer = (html) => {
    const card = document.querySelector('#layer .layer-card');
    if (card) card.innerHTML = html;
  };
  LU.closeLayer = () => {
    const wrap = document.getElementById('layer');
    if (!LU.ui.layer) return;
    LU.ui.layer = null;
    wrap.classList.remove('on');
    setTimeout(() => { if (!LU.ui.layer) { wrap.hidden = true; wrap.innerHTML = ''; } }, 220);
    if (lastFocus && document.contains(lastFocus)) lastFocus.focus({ preventScroll: true });
  };

  /* ---------------- formatting ---------------- */
  LU.fmtK = (n) => (n >= 1000 ? (Math.round(n / 100) / 10).toFixed(1).replace(/\.0$/, '') + 'K' : String(n));
  LU.ago = (t) => {
    const s = Math.max(0, (Date.now() - t) / 1000);
    if (s < 45) return 'now';
    if (s < 3600) return `${Math.round(s / 60)}m`;
    if (s < 86400) return `${Math.round(s / 3600)}h`;
    if (s < 604800) return `${Math.round(s / 86400)}d`;
    return new Date(t).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
  };
  // "mich_l, sara_h & 1 other"
  LU.names = (list) => {
    if (list.length <= 1) return list[0] || '';
    if (list.length === 2) return `${list[0]} & ${list[1]}`;
    const rest = list.length - 2;
    return `${list[0]}, ${list[1]} & ${rest} other${rest > 1 ? 's' : ''}`;
  };
  // "max_s & 2 others"
  LU.withNames = (list) => {
    if (list.length <= 1) return list[0] || '';
    if (list.length === 2) return `${list[0]} & ${list[1]}`;
    return `${list[0]} & ${list.length - 1} others`;
  };
})(window.LU = window.LU || {});
