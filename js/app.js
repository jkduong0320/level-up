/* Level UP! app controller: navigation, flows, and the simulated crew */
(function (LU) {
  'use strict';

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const reduceMotion = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };

  LU.ui = {
    screen: 'home', friendsView: 'card', selecting: false, query: '',
    draft: null, result: null, layer: null, onb: 0, seenBefore: 0,
    customDraft: null, confirmReset: false, tap: 'idle', lastAdded: null,
    commentPost: null, preselect: null
  };
  const socialTimers = [];

  LU.missionById = (id) => LU.state.missions.find((m) => m.id === id);
  LU.friend = (u) => LU.state.friends.find((f) => f.u === u);
  LU.unreadCount = () => LU.state.activity.filter((a) => a.t > LU.state.seenActivityAt).length;

  /* ---------------- rendering ---------------- */
  const TABS = [['home', 'Home'], ['missions', 'Missions'], ['post', 'Post'], ['friends', 'Friends'], ['profile', 'Profile']];
  const NO_NAV = new Set(['intro', 'onboard', 'summary']);

  function render(opts = {}) {
    const ui = LU.ui, screen = $('#screen');
    const y = screen.scrollTop;
    screen.innerHTML = LU.screens[ui.screen]();
    screen.dataset.screen = ui.screen;
    document.documentElement.dataset.screen = ui.screen;
    screen.scrollTop = opts.keep ? y : 0;
    renderNav();
    renderBar();
    const meta = $('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', ui.screen === 'intro' ? '#34d399' : '#ffffff');
    if (ui.screen === 'summary') animateSummary();
    if (!opts.keep && !opts.initial) screen.focus({ preventScroll: true });
  }
  LU.render = render;

  function renderNav() {
    const ui = LU.ui, nav = $('#nav');
    nav.hidden = NO_NAV.has(ui.screen) || (ui.screen === 'friends' && ui.selecting);
    const active = ui.screen === 'activity' ? 'home' : ui.screen;
    nav.innerHTML = TABS.map(([id, label]) =>
      `<button class="nav-btn${active === id ? ' on' : ''}" data-act="go" data-to="${id}" aria-label="${label}"${active === id ? ' aria-current="page"' : ''}>${LU.icon(id)}<i class="dot"></i></button>`
    ).join('');
  }

  function renderBar() {
    const ui = LU.ui, bar = $('#actionbar');
    bar.className = 'actionbar';
    bar.hidden = true;
    bar.disabled = false;
    bar.removeAttribute('data-act');
    if (ui.screen === 'friends' && ui.selecting && ui.draft) {
      const m = LU.missionById(ui.draft.missionId);
      const need = m.min - ui.draft.picked.length;
      bar.hidden = false;
      bar.classList.add('is-confirm');
      if (need > 0) {
        bar.disabled = true;
        bar.textContent = ui.draft.picked.length ? `Pick ${need} more` : `Pick ${m.min > 1 ? `${m.min} friends` : 'a friend'}`;
      } else {
        bar.textContent = 'Confirm';
        bar.dataset.act = 'confirmInvite';
      }
    } else if (ui.screen === 'post' && ui.draft) {
      const d = ui.draft;
      bar.hidden = false;
      bar.classList.add('is-submit');
      if (!d.hasPhoto) {
        bar.textContent = 'Add Your Photo';
        bar.dataset.act = 'pickPhoto';
        bar.classList.add('is-dark');
      } else if (d.ready.length < d.picked.length) {
        bar.disabled = true;
        bar.innerHTML = 'Waiting for Friends to Add Photos<span class="wait-dots" aria-hidden="true"><i></i><i></i><i></i></span>';
      } else {
        bar.textContent = 'Mission Complete!';
        bar.dataset.act = 'submit';
        bar.classList.add('is-ready');
      }
    }
  }

  // Update the post screen without touching the caption field.
  function refreshPost() {
    if (LU.ui.screen !== 'post' || !LU.ui.draft) return;
    const tmp = document.createElement('div');
    tmp.innerHTML = LU.screens.post();
    ['.canvas', '.under'].forEach((sel) => {
      const cur = $(`#screen ${sel}`), next = tmp.querySelector(sel);
      if (cur && next) cur.replaceWith(next);
    });
    renderBar();
  }

  function go(to) {
    const ui = LU.ui;
    LU.closeLayer();
    if (ui.selecting && to !== 'friends') { ui.selecting = false; clearDraft(); }
    if (to !== 'missions') ui.preselect = null;
    if (to === 'activity') {
      ui.seenBefore = LU.state.seenActivityAt;
      LU.state.seenActivityAt = Date.now();
      LU.save();
    }
    ui.screen = to;
    render();
  }
  LU.go = go;

  /* ---------------- missions, invites, posting ---------------- */
  function clearDraft() {
    const d = LU.ui.draft;
    if (d) d.timers.forEach(clearTimeout);
    LU.ui.draft = null;
  }

  function startInvite(m) {
    const ui = LU.ui;
    clearDraft();
    ui.draft = { missionId: m.id, picked: ui.preselect ? [ui.preselect] : [], photoSrc: null, hasPhoto: false, caption: '', ready: [], slide: 0, location: false, timers: [] };
    ui.preselect = null;
    ui.selecting = true;
    ui.query = '';
    LU.closeLayer();
    ui.screen = 'friends';
    render();
  }

  function readPhoto(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = () => reject(new Error('read'));
      reader.onload = () => {
        const img = new Image();
        img.onerror = () => reject(new Error('decode'));
        img.onload = () => {
          const scale = Math.min(1, 1080 / Math.max(img.naturalWidth, img.naturalHeight));
          const w = Math.max(1, Math.round(img.naturalWidth * scale));
          const h = Math.max(1, Math.round(img.naturalHeight * scale));
          const canvas = document.createElement('canvas');
          canvas.width = w;
          canvas.height = h;
          canvas.getContext('2d').drawImage(img, 0, 0, w, h);
          resolve(canvas.toDataURL('image/jpeg', 0.8));
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    });
  }

  function setPhoto(src) {
    const d = LU.ui.draft;
    if (!d) return;
    const first = !d.hasPhoto;
    d.photoSrc = src;
    d.hasPhoto = true;
    d.slide = 0;
    refreshPost();
    if (!first) return;
    LU.toast('Photo added. Waiting on your crew...');
    d.picked.forEach((u, i) => {
      d.timers.push(setTimeout(() => {
        if (LU.ui.draft !== d) return;
        d.ready.push(u);
        refreshPost();
        if (d.ready.length === d.picked.length) {
          LU.toast(`${LU.esc(LU.withNames(d.picked))} added ${d.picked.length > 1 ? 'their photos' : 'a photo'}`);
        }
      }, 1300 + i * 900));
    });
  }

  function showSlide(i) {
    const d = LU.ui.draft;
    if (!d || !d.hasPhoto) return;
    const n = LU.draftSlides().length;
    d.slide = Math.max(0, Math.min(n - 1, i));
    const track = $('#screen .slides');
    if (track) track.style.transform = `translateX(-${d.slide * 100}%)`;
    $$('#screen .dots button').forEach((b, k) => {
      b.classList.toggle('on', k === d.slide);
      b.setAttribute('aria-selected', String(k === d.slide));
    });
  }

  function addXp(f, n) {
    f.xp += n;
    let leveled = false;
    while (f.xp >= LU.capFor(f.lvl)) {
      f.xp -= LU.capFor(f.lvl);
      f.lvl += 1;
      leveled = true;
    }
    return leveled;
  }

  function completeMission() {
    const d = LU.ui.draft;
    if (!d) return;
    const st = LU.state, m = LU.missionById(d.missionId), now = Date.now();
    const rows = d.picked.map((u) => {
      const f = LU.friend(u);
      const from = { lvl: f.lvl, xp: f.xp }, tagFrom = LU.tagFor(f.lvl);
      const leveled = addXp(f, m.xp);
      f.missions += 1;
      f.streak = (f.streak || 0) + 1;
      return { u, gain: m.xp, from, to: { lvl: f.lvl, xp: f.xp }, leveled, tagFrom, tagTo: LU.tagFor(f.lvl) };
    });
    m.doneAt = now;
    st.me.missions += 1;
    st.me.xpTotal += m.xp * d.picked.length;
    st.me.arch[m.arch] = (st.me.arch[m.arch] || 0) + 1;
    const post = {
      id: `u${now}`, mine: true, owner: LU.ME, people: [LU.ME, ...d.picked],
      name: m.name, emoji: m.emoji, xp: m.xp, tier: m.tier, scene: m.scene, variant: 0,
      photo: d.photoSrc, caption: d.caption.trim(), location: d.location,
      shots: d.picked.slice(0, 3).map((u, i) => [u, m.scene, i + 1]),
      comments: [], reactions: 0, t: now
    };
    st.posts.unshift(post);
    LU.save();
    const lead = d.picked.slice().sort((a, b) => LU.friend(b).streak - LU.friend(a).streak)[0];
    LU.ui.result = { missionId: m.id, photo: d.photoSrc, picked: d.picked.slice(), rows, streak: { u: lead, n: LU.friend(lead).streak }, postId: post.id };
    clearDraft();
    LU.ui.screen = 'summary';
    render();
  }

  function animateSummary() {
    const r = LU.ui.result;
    if (!r) return;
    $$('#screen .sum-row').forEach((row, idx) => {
      const data = r.rows[Number(row.dataset.row)];
      const bar = row.querySelector('.bar i');
      const to = Number(bar.dataset.to);
      const levelUp = () => {
        row.classList.add('is-leveled');
        row.querySelector('[data-lv]').textContent = `Lvl ${data.to.lvl}${data.tagTo !== data.tagFrom ? ` · Now ${data.tagTo}s` : ''}`;
        row.querySelector('[data-prog]').textContent = `${data.to.xp}/${LU.capFor(data.to.lvl)}`;
      };
      if (reduceMotion.matches) {
        if (data.leveled) levelUp();
        bar.style.width = `${to}%`;
        return;
      }
      setTimeout(() => {
        if (!data.leveled) { bar.style.width = `${to}%`; return; }
        let done = false;
        const after = () => {
          if (done) return;
          done = true;
          levelUp();
          bar.style.transition = 'none';
          bar.style.width = '0%';
          void bar.offsetWidth;
          bar.style.transition = '';
          bar.style.width = `${to}%`;
        };
        bar.addEventListener('transitionend', after, { once: true });
        setTimeout(after, 1100);
        bar.style.width = '100%';
      }, 380 + idx * 240);
    });
  }

  /* Friends react after you post. Reactions add XP to the friendship. */
  function simulateSocial(postId) {
    const post = LU.postById(postId);
    if (!post) return;
    const pool = LU.REPLIES[post.scene] || LU.REPLIES.park;
    const lead = post.people[1];
    const plan = [
      [3200, 'comment', pool[0]],
      [6000, 'react', pool[0][0], 12],
      [9000, 'comment', pool[1]],
      [12500, 'comment', pool[2]],
      [15500, 'react', pool[2][0], 23]
    ];
    plan.forEach(([at, kind, a, n]) => {
      socialTimers.push(setTimeout(() => {
        const p = LU.postById(postId);
        if (!p) return;
        const t = Date.now();
        if (kind === 'comment') {
          p.comments.push(a);
          LU.state.activity.push({ id: `a${t}`, type: 'comment', who: a[0], text: a[1], t, postId });
          if (LU.ui.screen !== 'activity') LU.toast(`<b>${LU.esc(a[0])}</b> commented: ${LU.esc(a[1])}`);
        } else {
          const gain = n + 1;
          p.reactions = (p.reactions || 0) + gain;
          const f = LU.friend(lead);
          if (f) addXp(f, gain);
          LU.state.me.xpTotal += gain;
          LU.state.activity.push({ id: `a${t}`, type: 'react', who: a, n, xp: gain, to: lead, t, postId });
        }
        if (LU.ui.screen === 'activity') LU.state.seenActivityAt = Date.now();
        LU.save();
        quietRefresh();
      }, at));
    });
  }

  function quietRefresh() {
    const ui = LU.ui, active = document.activeElement;
    if (ui.layer || (active && /^(INPUT|TEXTAREA)$/.test(active.tagName))) return;
    if (ui.screen === 'home' || ui.screen === 'activity' || ui.screen === 'profile') render({ keep: true });
  }

  function hardReset() {
    clearDraft();
    socialTimers.splice(0).forEach(clearTimeout);
    LU.resetState();
    Object.assign(LU.ui, { screen: 'home', selecting: false, result: null, query: '', friendsView: 'card', tap: 'idle', confirmReset: false, preselect: null, seenBefore: LU.state.seenActivityAt });
    LU.closeLayer();
    render();
    LU.toast('Demo reset');
  }

  function scrollComments() {
    const list = $('#layer .cm-list');
    if (list) list.scrollTop = list.scrollHeight;
  }

  function refocus(sel) {
    const el = $(sel);
    if (el) el.focus({ preventScroll: true });
  }

  /* ---------------- actions (data-act) ---------------- */
  const ACT = {
    go: (el) => go(el.dataset.to),
    close: () => LU.closeLayer(),

    start() { LU.ui.onb = 0; LU.ui.screen = 'onboard'; render(); },
    onbNext() { LU.ui.onb = Math.min(LU.ui.onb + 1, 2); render(); },
    onbDone() { LU.state.onboarded = true; LU.save(); go('home'); },

    mission(el) {
      const m = LU.missionById(el.dataset.id);
      if (m) LU.openLayer(LU.missionModal(m), 'modal', m.name);
    },
    invite(el) {
      const m = LU.missionById(el.dataset.id);
      if (m && !LU.isDone(m)) startInvite(m);
    },
    missionWith(el) {
      const u = el.dataset.u;
      go('missions');
      LU.ui.preselect = u;
      LU.toast(`Pick a mission to do with ${LU.esc(u)}`);
    },
    cancelInvite() { go('missions'); },
    friend(el) {
      const ui = LU.ui, u = el.dataset.u;
      if (ui.selecting && ui.draft) {
        const picked = ui.draft.picked, i = picked.indexOf(u);
        if (i >= 0) picked.splice(i, 1); else picked.push(u);
        const hadFocus = document.activeElement === el;
        $('#friendsList').innerHTML = LU.friendsList();
        renderBar();
        if (hadFocus) refocus(`#friendsList [data-u="${u}"]`);
        return;
      }
      const f = LU.friend(u);
      if (f) LU.openLayer(LU.friendSheet(f), 'sheet', `You and ${u}`);
    },
    view(el) {
      LU.ui.friendsView = el.dataset.v;
      $$('#screen .toggle .tg').forEach((b) => {
        const on = b.dataset.v === LU.ui.friendsView;
        b.classList.toggle('on', on);
        b.setAttribute('aria-pressed', String(on));
      });
      $('#friendsList').innerHTML = LU.friendsList();
    },
    confirmInvite() { LU.ui.selecting = false; LU.ui.screen = 'post'; render(); },

    pickPhoto() { $('#filePick').click(); },
    samplePhoto() { setPhoto(null); },
    location() {
      const d = LU.ui.draft;
      if (!d) return;
      d.location = !d.location;
      const b = $('#screen .loc');
      if (b) {
        b.classList.toggle('on', d.location);
        b.setAttribute('aria-pressed', String(d.location));
        b.setAttribute('aria-label', d.location ? 'Remove location' : 'Add location');
      }
      LU.toast(d.location ? 'Location shared with your crew only' : 'Location removed');
    },
    slide(el) { showSlide(Number(el.dataset.i)); },
    submit() { completeMission(); },
    finish() {
      const r = LU.ui.result;
      LU.ui.result = null;
      go('home');
      if (!r) return;
      const total = r.rows.reduce((s, x) => s + x.gain, 0);
      LU.toast(`+${total} XP across ${r.rows.length} friendship${r.rows.length > 1 ? 's' : ''}`);
      simulateSocial(r.postId);
    },

    comments(el) {
      const p = LU.postById(el.dataset.id);
      if (!p) return;
      LU.ui.commentPost = p.id;
      LU.openLayer(LU.commentsSheet(p), 'sheet', 'Comments');
      requestAnimationFrame(scrollComments);
    },
    sendComment() {
      const input = $('#cmInput');
      const text = input && input.value.trim();
      const p = LU.postById(LU.ui.commentPost);
      if (!text || !p) return;
      p.comments.push([LU.ME, text]);
      LU.save();
      LU.updateLayer(LU.commentsSheet(p));
      render({ keep: true });
      scrollComments();
      refocus('#cmInput');
    },

    newCustom() {
      if (LU.state.custom.used >= LU.CUSTOM_SLOTS) return;
      LU.ui.customDraft = { emoji: LU.EMOJIS[0], name: '', desc: '', min: 1 };
      LU.openLayer(LU.customSheet(), 'sheet', 'New custom mission');
    },
    cEmoji(el) {
      LU.ui.customDraft.emoji = el.dataset.e;
      LU.updateLayer(LU.customSheet());
      refocus(`#layer [data-act="cEmoji"][data-e="${el.dataset.e}"]`);
    },
    cMin(el) {
      LU.ui.customDraft.min = Number(el.dataset.n);
      LU.updateLayer(LU.customSheet());
      refocus(`#layer [data-act="cMin"][data-n="${el.dataset.n}"]`);
    },
    saveCustom() {
      const c = LU.ui.customDraft;
      if (!c || !c.name.trim() || LU.state.custom.used >= LU.CUSTOM_SLOTS) return;
      const m = { id: `c${Date.now()}`, tier: 'custom', emoji: c.emoji, name: c.name.trim(), desc: c.desc.trim() || 'Created by you', xp: 10, min: c.min, scene: 'park', arch: 'Socialite' };
      LU.state.missions.push(m);
      LU.state.custom.used += 1;
      LU.save();
      LU.closeLayer();
      render({ keep: true });
      LU.toast(`${m.emoji} ${LU.esc(m.name)} added to Custom`);
    },

    settings() { LU.ui.confirmReset = false; LU.openLayer(LU.settingsSheet(), 'sheet', 'Settings'); },
    about() { LU.updateLayer(LU.aboutSheet()); },
    replayIntro() { LU.closeLayer(); LU.ui.screen = 'intro'; render(); },
    reset() {
      if (!LU.ui.confirmReset) {
        LU.ui.confirmReset = true;
        LU.updateLayer(LU.settingsSheet());
        refocus('#layer [data-act="reset"]');
        return;
      }
      hardReset();
    },

    addFriend() { LU.ui.tap = 'idle'; LU.openLayer(LU.addFriendSheet(), 'sheet', 'Add friends in person'); },
    tapPhones() {
      const next = LU.state.nearby[0];
      if (!next || LU.ui.tap === 'tapping') return;
      LU.ui.tap = 'tapping';
      LU.updateLayer(LU.addFriendSheet());
      setTimeout(() => {
        LU.state.nearby.shift();
        LU.state.friends.push({ u: next, lvl: 1, xp: 0, missions: 0, streak: 0 });
        LU.save();
        LU.ui.tap = 'done';
        LU.ui.lastAdded = next;
        if (LU.ui.layer) LU.updateLayer(LU.addFriendSheet());
        if (LU.ui.screen === 'profile' || LU.ui.screen === 'friends') render({ keep: true });
      }, 1600);
    },

    editLook() { LU.openLayer(LU.lookSheet(), 'sheet', 'Customize your character'); },
    look(el) {
      const k = el.dataset.k, c = el.dataset.c;
      LU.state.me.look[k] = c;
      LU.save();
      LU.updateLayer(LU.lookSheet());
      render({ keep: true });
      refocus(`#layer [data-act="look"][data-k="${k}"][data-c="${c}"]`);
    },
    memories() { LU.openLayer(LU.memoriesSheet(), 'sheet', 'Pinned memories'); }
  };

  /* ---------------- events ---------------- */
  document.addEventListener('click', (e) => {
    const el = e.target.closest('[data-act]');
    if (!el) {
      if (e.target.id === 'layer') LU.closeLayer();
      return;
    }
    if (el.disabled) return;
    const fn = ACT[el.dataset.act];
    if (fn) {
      e.preventDefault();
      fn(el, e);
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && LU.ui.layer) { e.preventDefault(); LU.closeLayer(); return; }
    const el = e.target;
    if ((e.key === 'Enter' || e.key === ' ') && el.matches && el.matches('[data-act][role="button"], [data-act][role="checkbox"]')) {
      e.preventDefault();
      el.click();
      return;
    }
    if (e.key === 'Enter' && el.id === 'cmInput') { e.preventDefault(); ACT.sendComment(); }
    if (e.key === 'Enter' && el.id === 'cName') { e.preventDefault(); ACT.saveCustom(); }
  });

  document.addEventListener('input', (e) => {
    const t = e.target, ui = LU.ui;
    if (t.id === 'friendSearch') {
      ui.query = t.value;
      $('#friendsList').innerHTML = LU.friendsList();
    } else if (t.id === 'caption' && ui.draft) {
      ui.draft.caption = t.value;
    } else if (t.id === 'cName' && ui.customDraft) {
      ui.customDraft.name = t.value;
      const b = $('#layer [data-act="saveCustom"]');
      if (b) b.disabled = !t.value.trim();
    } else if (t.id === 'cDesc' && ui.customDraft) {
      ui.customDraft.desc = t.value;
    }
  });

  $('#filePick').addEventListener('change', async (e) => {
    const file = e.target.files && e.target.files[0];
    e.target.value = '';
    if (!file || !LU.ui.draft) return;
    try {
      setPhoto(await readPhoto(file));
    } catch (err) {
      LU.toast('Couldn’t read that photo. Try a JPG or PNG.');
    }
  });

  // Swipe through the crew's photos
  let swipeX = null;
  document.addEventListener('pointerdown', (e) => {
    swipeX = e.target.closest && e.target.closest('.slides') ? e.clientX : null;
  });
  document.addEventListener('pointerup', (e) => {
    if (swipeX === null || !LU.ui.draft) return;
    const dx = e.clientX - swipeX;
    swipeX = null;
    if (Math.abs(dx) > 40) showSlide(LU.ui.draft.slide + (dx < 0 ? 1 : -1));
  });

  /* ---------------- desktop frame + side panel ---------------- */
  function fit() {
    const s = Math.min(1, (window.innerHeight - 40) / 898, (window.innerWidth - 24) / 426);
    document.documentElement.style.setProperty('--s', Math.max(0.5, s).toFixed(4));
  }

  function setupSide() {
    const about = LU.CFG.about || {};
    const credit = $('#sideCredit');
    if (credit) credit.textContent = about.designer ? `Designed by ${about.designer}` : '';
    const link = $('#sideCase');
    if (link) {
      if (about.caseStudy) link.href = about.caseStudy;
      else link.hidden = true;
    }
    const mark = $('#sideMark');
    if (mark) mark.innerHTML = LU.logo({ vector: true });
    const qrBox = $('#qr');
    const block = qrBox && qrBox.closest('.qr-block');
    if (qrBox && /^https?:$/.test(location.protocol) && typeof window.qrcode === 'function') {
      const qr = window.qrcode(0, 'M');
      qr.addData(location.href.split('#')[0]);
      qr.make();
      qrBox.innerHTML = qr.createSvgTag({ cellSize: 4, margin: 0, scalable: true });
    } else if (block) {
      block.hidden = true;
    }
    const reset = $('#sideReset');
    if (reset) {
      reset.addEventListener('click', () => {
        if (reset.dataset.armed) {
          delete reset.dataset.armed;
          reset.textContent = 'Reset demo';
          hardReset();
          return;
        }
        reset.dataset.armed = '1';
        reset.textContent = 'Tap again to reset';
        setTimeout(() => {
          if (!reset.dataset.armed) return;
          delete reset.dataset.armed;
          reset.textContent = 'Reset demo';
        }, 3000);
      });
    }
  }

  /* ---------------- start ---------------- */
  function init() {
    LU.state = LU.load();
    LU.rollover();
    LU.ui.screen = LU.state.onboarded ? 'home' : 'intro';
    LU.ui.seenBefore = LU.state.seenActivityAt;
    setupSide();
    fit();
    window.addEventListener('resize', fit);
    render({ initial: true });
    if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) {
      navigator.serviceWorker.register('sw.js').catch(() => {});
    }
  }
  init();
})(window.LU = window.LU || {});
