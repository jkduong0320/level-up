/* Level UP! screens */
(function (LU) {
  'use strict';

  const esc = LU.esc, icon = LU.icon, avatar = LU.avatar, photo = LU.photo;
  const S = (LU.screens = {});

  const tagCls = (lvl) => (lvl >= 10 ? 'tag-best' : lvl >= 4 ? 'tag-close' : 'tag-new');
  const pct = (xp, lvl) => Math.min(100, Math.round((xp / LU.capFor(lvl)) * 100));
  LU.postById = (id) => LU.state.posts.find((p) => p.id === id);

  /* ---------------- intro + onboarding ---------------- */
  S.intro = () => `
    <section class="intro">
      <h1 class="intro-word">LEVEL UP</h1>
      <div class="intro-logo">${LU.logo({ full: true })}</div>
      <p class="intro-tag">Level up friendships<br>through real-life missions</p>
      <button class="intro-cta" data-act="start">Get started</button>
    </section>`;

  function artMissions() {
    const rows = [
      ['daily', '🌿', 'Touch Grass', 'Walk 20 min with a friend', 10],
      ['weekly', '🍳', 'Let Him Cook!', 'Cook a meal with 2+ friends', 25],
      ['monthly', '🌲', 'Wilderness Explorer', 'Go on a hike with 3+ friends', 100]
    ];
    return `<div class="art-missions">${rows.map(([tier, e, n, d, xp]) => `
      <div class="m-row tier-${tier}" aria-hidden="true">
        <span class="m-icon">${e}</span>
        <span class="m-text"><span class="m-name">${n}</span><span class="m-desc">${d}</span></span>
        <span class="m-xp">+${xp}XP</span>
      </div>`).join('')}</div>`;
  }
  function artCrew() {
    return `<div class="art-crew" aria-hidden="true">
      <div class="art-photo">${photo('hike', 1)}
        <div class="crew">${avatar(LU.ME, 46)}${avatar('max_s', 46)}${avatar('sara_r', 46)}<span class="crew-wait">+</span></div>
      </div>
      <span class="art-chip">Waiting for 1 friend</span>
    </div>`;
  }
  function artLevel() {
    return `<div class="art-level" aria-hidden="true">
      <div class="fship" style="--bar:${LU.THEMES.amber.bar}">
        <div class="fship-top">${avatar('sara_r', 30)}
          <span class="fship-id"><b>sara_r</b><span>22 missions · Close Friend</span></span>
          <b class="fship-lv">Lvl 4</b></div>
        <div class="bar thick"><i class="art-fill"></i></div>
        <span class="fship-amt">60/400 XP</span>
      </div>
      <span class="lvlup is-on">LEVEL UP</span>
      <p class="art-lock">${icon('lock')}Only you and sara_r can see this</p>
    </div>`;
  }

  const ONB = [
    { title: 'Pick a mission', body: 'Daily, weekly, and monthly missions you do with friends in real life.', art: artMissions },
    { title: 'Post it together', body: 'Everyone on the mission adds a photo. The post goes up once the whole crew is in.', art: artCrew },
    { title: 'Level up your friendships', body: 'XP goes to the friendship, not to you. Only the two of you can see its level.', art: artLevel }
  ];
  S.onboard = () => {
    const i = LU.ui.onb, step = ONB[i], last = i === ONB.length - 1;
    return `
    <section class="onb">
      <button class="onb-skip" data-act="onbDone">Skip</button>
      <div class="onb-art">${step.art()}</div>
      <div class="onb-dots" aria-label="Step ${i + 1} of ${ONB.length}">${ONB.map((_, j) => `<i class="${j === i ? 'on' : ''}"></i>`).join('')}</div>
      <h1 class="onb-title">${step.title}</h1>
      <p class="onb-body">${step.body}</p>
      <button class="btn-brand onb-next" data-act="${last ? 'onbDone' : 'onbNext'}">${last ? 'Let’s go' : 'Next'}</button>
    </section>`;
  };

  /* ---------------- home feed ---------------- */
  S.home = () => {
    const unread = LU.unreadCount();
    return `
    <header class="hdr-home">
      <span class="wordmark">LVL UP</span>
      <button class="icon-btn" data-act="go" data-to="activity" aria-label="Activity${unread ? `, ${unread} new` : ''}">${icon('bell')}${unread ? '<i class="badge"></i>' : ''}</button>
    </header>
    <div class="feed">${LU.state.posts.map(postCard).join('')}</div>
    <div class="spacer"></div>`;
  };

  function postCard(p, idx) {
    const main = photo(p.scene, p.variant || 0, { src: p.photo, alt: `${p.name} photo`, eager: idx === 0 });
    const shots = (p.shots || []).slice(0, 3);
    const comments = p.comments || [];
    return `
    <article class="post tier-${p.tier}" id="post-${p.id}">
      <div class="post-photo">
        ${main}
        <span class="owner">${esc(p.owner)}</span>
        ${shots.length ? `<div class="shots">${shots.map(([u, sc, v]) => `<figure class="shot">${photo(sc, v || 1, { alt: `Photo by ${u}` })}<figcaption>${esc(u)}</figcaption></figure>`).join('')}</div>` : ''}
      </div>
      <div class="post-meta">
        <div class="stack">${p.people.slice(0, 4).map((u) => avatar(u, 50)).join('')}</div>
        <span class="post-names">${esc(LU.names(p.people))}${p.location ? ` ${icon('pin', 'pin-sm')}` : ''}</span>
        <button class="icon-btn sm" data-act="comments" data-id="${p.id}" aria-label="Comments">${icon('comment')}</button>
      </div>
      <div class="pill"><span>${p.emoji}</span><span class="pill-name">${esc(p.name)}</span><span class="pill-xp">+${p.xp}XP</span></div>
      <div class="cmts">
        ${p.caption ? `<p><b>${esc(p.owner)}</b> ${esc(p.caption)}</p>` : ''}
        ${comments.slice(0, 3).map(([u, c]) => `<p><b>${esc(u)}</b> ${esc(c)}</p>`).join('')}
        <button class="see-more" data-act="comments" data-id="${p.id}">${comments.length ? 'See more...' : 'Add a comment...'}</button>
      </div>
    </article>`;
  }
  LU.postThumb = (id) => {
    const p = LU.postById(id);
    return p ? photo(p.scene, p.variant || 0, { src: p.photo }) : '';
  };

  /* ---------------- missions ---------------- */
  S.missions = () => {
    const now = Date.now();
    let html = `<header class="hdr"><h1>Missions</h1></header>`;
    LU.TIER_ORDER.forEach((tier) => {
      const rows = LU.state.missions.filter((m) => m.tier === tier);
      const done = rows.filter((m) => LU.isDone(m, now)).length;
      const count = tier === 'custom' ? `${LU.state.custom.used} / ${LU.CUSTOM_SLOTS} this week` : `${done} / ${rows.length} done`;
      html += `
      <section class="tier tier-${tier}" aria-label="${LU.TIER_LABEL[tier]} missions">
        <div class="tier-head"><span class="tier-pill">${LU.TIER_LABEL[tier]}</span><span class="tier-count">${count}</span></div>
        ${rows.map((m) => missionRow(m, now)).join('')}
        ${tier === 'custom' ? customFoot() : ''}
      </section>`;
    });
    return html + '<div class="spacer"></div>';
  };

  function missionRow(m, now) {
    const done = LU.isDone(m, now);
    const custom = m.tier === 'custom';
    return `
    <div class="m-row${done ? ' is-done' : ''}" role="button" tabindex="0" data-act="mission" data-id="${m.id}" aria-label="${esc(m.name)}, ${m.xp} XP${done ? ', completed' : ''}">
      <span class="m-icon">${custom ? '✏️' : m.emoji}</span>
      <span class="m-text"><span class="m-name">${esc(m.name)}</span><span class="m-desc">${custom ? 'Created by you' : esc(m.desc)}</span></span>
      <span class="m-xp">${done ? '<em>COMPLETED | </em>' : ''}+${m.xp}XP${custom ? '<small>per friend</small>' : ''}</span>
    </div>`;
  }
  function customFoot() {
    const left = LU.CUSTOM_SLOTS - LU.state.custom.used;
    return left > 0
      ? `<button class="custom-foot" data-act="newCustom">+ Create a custom mission (${left} slot${left > 1 ? 's' : ''} left this week)</button>`
      : `<div class="custom-foot is-off">No custom slots left this week</div>`;
  }

  LU.missionModal = (m) => {
    const done = LU.isDone(m);
    return `
    <div class="mm tier-${m.tier}">
      <div class="mm-icon">${m.emoji}</div>
      <h2>${esc(m.name)}</h2>
      <p>${esc(m.desc)}</p>
      <div class="mm-xp">+${m.xp} XP${m.tier === 'custom' ? '<small> per friend</small>' : ''}</div>
      <button class="btn-cta" data-act="invite" data-id="${m.id}"${done ? ' disabled' : ''}>${done ? 'Completed' : 'Invite Friends to Mission'}</button>
      ${done ? `<p class="mm-note">Resets ${LU.resetsWhen(m.tier)}</p>` : ''}
    </div>`;
  };

  /* ---------------- friends ---------------- */
  S.friends = () => {
    const ui = LU.ui, sel = ui.selecting;
    const m = sel ? LU.missionById(ui.draft.missionId) : null;
    const note = sel
      ? `Pick ${m.min > 1 ? `${m.min}+ friends` : 'a friend'} for ${esc(m.name)}`
      : 'Note: XP Levels are private between friends!';
    const view = ui.friendsView;
    return `
    <header class="fr-head">
      <div class="fr-top">
        ${sel ? `<button class="icon-btn back" data-act="cancelInvite" aria-label="Back to missions">${icon('back')}</button>` : ''}
        <h1>${sel ? 'Invite Friends' : 'Friends'}</h1>
        <div class="toggle" role="group" aria-label="Layout">
          <button class="tg${view === 'card' ? ' on' : ''}" data-act="view" data-v="card" aria-pressed="${view === 'card'}" aria-label="Card view"><span class="ic-grid"><i></i><i></i><i></i><i></i></span></button>
          <button class="tg${view === 'list' ? ' on' : ''}" data-act="view" data-v="list" aria-pressed="${view === 'list'}" aria-label="List view"><span class="ic-list"><i></i><i></i><i></i></span></button>
        </div>
      </div>
      <label class="search"><span class="sr">Search friends</span><input id="friendSearch" type="search" placeholder="Search friends..." value="${esc(ui.query)}" autocomplete="off" enterkeyhint="search"></label>
    </header>
    <p class="note">${note}</p>
    <div id="friendsList">${LU.friendsList()}</div>
    <div class="spacer"></div>`;
  };

  LU.friendsList = () => {
    const ui = LU.ui, q = ui.query.trim().toLowerCase();
    const list = LU.state.friends.filter((f) => !q || f.u.toLowerCase().includes(q));
    if (!list.length) return `<p class="empty">No friends match “${esc(ui.query)}”.</p>`;
    return ui.friendsView === 'card'
      ? `<div class="cards">${list.map(friendCard).join('')}</div>`
      : `<div class="rows">${list.map(friendRow).join('')}</div>`;
  };

  function selState(u) {
    const sel = LU.ui.selecting, on = sel && LU.ui.draft.picked.includes(u);
    return { sel, on, attrs: sel ? `role="checkbox" aria-checked="${on}"` : 'role="button"' };
  }
  function friendCard(f) {
    const { sel, on, attrs } = selState(f.u);
    return `
    <div class="fcard" ${attrs} tabindex="0" data-act="friend" data-u="${f.u}" aria-label="${esc(f.u)}, level ${f.lvl}">
      ${sel ? `<span class="tick${on ? ' on' : ''}">${icon('check')}</span>` : ''}
      ${avatar(f.u, 52)}
      <span class="fname">${esc(f.u)}</span>
      <span class="flvl">Lvl ${f.lvl}</span>
      <span class="tag ${tagCls(f.lvl)}">${LU.tagFor(f.lvl)}</span>
    </div>`;
  }
  function friendRow(f) {
    const { sel, on, attrs } = selState(f.u);
    return `
    <div class="frow" ${attrs} tabindex="0" data-act="friend" data-u="${f.u}" aria-label="${esc(f.u)}, level ${f.lvl}" style="--bar:${LU.themeFor(f.u).bar}">
      <div class="frow-main">
        ${sel ? `<span class="tick${on ? ' on' : ''}">${icon('check')}</span>` : ''}
        ${avatar(f.u, 40)}
        <span class="frow-id"><span class="fname">${esc(f.u)}</span><span class="fsub">${f.missions} mission${f.missions === 1 ? '' : 's'}</span></span>
        <span class="tag ${tagCls(f.lvl)}">${LU.tagFor(f.lvl)}</span>
        <span class="frow-lv"><b>Lvl ${f.lvl}</b><small>${f.xp}/${LU.capFor(f.lvl)} XP</small></span>
      </div>
      <div class="bar"><i style="width:${pct(f.xp, f.lvl)}%"></i></div>
    </div>`;
  }

  LU.friendSheet = (f) => `
    <div class="sheet-grab"></div>
    <div class="fs" style="--bar:${LU.themeFor(f.u).bar}">
      <div class="fs-pair">${avatar(LU.ME, 60)}${avatar(f.u, 60)}</div>
      <h2>You &amp; ${esc(f.u)}</h2>
      <span class="tag ${tagCls(f.lvl)}">${LU.tagFor(f.lvl)}</span>
      <div class="fs-lv"><b>Lvl ${f.lvl}</b><span>${f.xp}/${LU.capFor(f.lvl)} XP</span></div>
      <div class="bar thick"><i style="width:${pct(f.xp, f.lvl)}%"></i></div>
      <div class="fs-stats">
        <div><b>${f.missions}</b><span>Missions</span></div>
        <div><b>🔥 ${f.streak}</b><span>Streak</span></div>
        <div><b>${LU.capFor(f.lvl) - f.xp}</b><span>XP to Lvl ${f.lvl + 1}</span></div>
      </div>
      <p class="fs-private">${icon('lock')}Only you and ${esc(f.u)} can see this level</p>
      <button class="btn-cta wide" data-act="missionWith" data-u="${f.u}">Start a mission together</button>
    </div>`;

  /* ---------------- post ---------------- */
  LU.draftSlides = () => {
    const d = LU.ui.draft, m = LU.missionById(d.missionId);
    const out = [{ u: LU.ME, src: d.photoSrc, scene: m.scene, v: 0 }];
    d.picked.forEach((u, i) => { if (d.ready.includes(u)) out.push({ u, src: null, scene: m.scene, v: i + 1 }); });
    return out;
  };

  S.post = () => {
    const d = LU.ui.draft;
    if (!d) {
      return `
      <header class="hdr"><h1>Post</h1></header>
      <div class="empty-post">
        <div class="ep-art">${icon('post')}</div>
        <h2>No mission in progress</h2>
        <p>Posts on Level UP! come from missions you do together. Pick one to get started.</p>
        <button class="btn-cta" data-act="go" data-to="missions">Browse missions</button>
      </div>`;
    }
    const m = LU.missionById(d.missionId);
    const slides = d.hasPhoto ? LU.draftSlides() : [];
    return `
    <div class="post-top">
      <div class="pt-text"><b>${esc(m.name)}</b><span>${esc(m.desc)}</span></div>
      <b class="pt-xp">${m.xp} XP</b>
    </div>
    <div class="canvas">
      ${d.hasPhoto
        ? `<div class="slides" style="transform:translateX(-${d.slide * 100}%)">${slides.map((s) => `<div class="slide">${photo(s.scene, s.v, { src: s.src, alt: `Photo by ${s.u}` })}<span class="who">${esc(s.u)}</span></div>`).join('')}</div>`
        : `<div class="addphoto">
             <button class="addphoto-btn" data-act="pickPhoto"><span class="ring">${icon('camera')}</span><b>Add your photo</b><span>Your crew’s photos land here too</span></button>
             <button class="linkish" data-act="samplePhoto">Use a sample photo</button>
           </div>`}
      <div class="crew">
        ${avatar(LU.ME, 50)}
        ${d.picked.map((u) => (d.ready.includes(u) ? avatar(u, 50) : `<span class="crew-wait" role="img" aria-label="Waiting on ${esc(u)}">+</span>`)).join('')}
      </div>
      <button class="loc${d.location ? ' on' : ''}" data-act="location" aria-pressed="${d.location}" aria-label="${d.location ? 'Remove location' : 'Add location'}">${icon('pin')}</button>
    </div>
    <div class="under">
      <span></span>
      <div class="dots" role="tablist" aria-label="Photos">${slides.length > 1 ? slides.map((s, i) => `<button role="tab" aria-selected="${i === d.slide}" aria-label="Photo by ${esc(s.u)}" class="${i === d.slide ? 'on' : ''}" data-act="slide" data-i="${i}"></button>`).join('') : ''}</div>
      ${d.hasPhoto ? '<button class="linkish small" data-act="pickPhoto">Change photo</button>' : '<span></span>'}
    </div>
    <label class="caption"><span class="sr">Caption</span><input id="caption" type="text" maxlength="80" placeholder="Add a caption..." value="${esc(d.caption)}" autocomplete="off"></label>
    <div class="spacer tall"></div>`;
  };

  /* ---------------- mission summary ---------------- */
  S.summary = () => {
    const r = LU.ui.result, m = LU.missionById(r.missionId);
    return `
    <div class="sum tier-${m.tier}">
      <div class="sum-hero">${photo(m.scene, 0, { src: r.photo, alt: 'Your mission photo', eager: true })}</div>
      <div class="sum-sheet">
        <div class="sum-badge"><span>${m.emoji}</span>${esc(m.name)} · +${m.xp}XP</div>
        <div class="sum-crew">${[LU.ME, ...r.picked].map((u) => avatar(u, 46)).join('')}</div>
        <p class="sum-with">w/ ${esc(LU.withNames(r.picked))}</p>
        <hr>
        ${r.rows.map(sumRow).join('')}
        <hr>
        <div class="streak">🔥&nbsp; Streak x${r.streak.n} with ${esc(r.streak.u)}</div>
        <button class="btn-big" data-act="finish">Mission Complete!</button>
      </div>
    </div>`;
  };
  function sumRow(row, i) {
    const from = pct(row.from.xp, row.from.lvl), to = pct(row.to.xp, row.to.lvl);
    const burst = row.leveled
      ? `<span class="burst" aria-hidden="true">${[[-22, -14], [22, -14], [-28, 4], [28, 4], [-12, -22], [12, -22], [-18, 16], [18, 16]].map(([x, y], k) => `<i style="--x:${x}px;--y:${y}px;--c:${['#34d399', '#7f6fdd', '#ba7618', '#1960af'][k % 4]}"></i>`).join('')}</span>`
      : '';
    return `
    <div class="sum-row" data-row="${i}" style="--bar:${LU.themeFor(row.u).bar}">
      <div class="sum-top">${avatar(row.u, 26)}
        <span class="sum-id"><span class="sum-name"><b>${esc(row.u)}</b><span class="gain">+${row.gain}XP</span>${row.leveled ? `<span class="lvlup">LEVEL UP${burst}</span>` : ''}</span>
        <span class="sum-lv" data-lv>Lvl ${row.from.lvl}</span></span>
        <span class="sum-prog" data-prog>${row.leveled ? LU.capFor(row.from.lvl) : row.to.xp}/${LU.capFor(row.from.lvl)}</span>
      </div>
      <div class="bar thick"><i data-to="${to}" data-leveled="${row.leveled ? 1 : 0}" style="width:${from}%"></i></div>
    </div>`;
  }

  /* ---------------- profile ---------------- */
  LU.archetype = () => {
    const a = LU.state.me.arch;
    return Object.keys(a).sort((x, y) => a[y] - a[x])[0] || 'Explorer';
  };
  LU.memories = () => {
    const mine = LU.state.posts.filter((p) => p.mine).map((p) => ({ src: p.photo, scene: p.scene, v: 0, alt: p.name }));
    return mine.concat([
      { scene: 'hike', v: 0, alt: 'Hike' },
      { scene: 'coffee', v: 2, alt: 'Coffee' },
      { scene: 'thrift', v: 3, alt: 'Thrift run' }
    ]);
  };
  const memTile = (x) => `<div class="mem">${photo(x.scene, x.v, { src: x.src, alt: x.alt })}</div>`;

  S.profile = () => {
    const st = LU.state, me = st.me;
    const pinned = st.pinned.map((u) => LU.friend(u)).filter(Boolean);
    const customAvatar = LU.CFG.avatars && LU.CFG.avatars[LU.ME];
    return `
    <div class="pf-top">
      <button class="sq-btn" data-act="addFriend" aria-label="Add a friend">${icon('plus')}</button>
      <button class="sq-btn" data-act="settings" aria-label="Settings">${icon('gear')}</button>
    </div>
    <div class="pf-hero">
      ${customAvatar
        ? `<div class="pf-frame">${avatar(LU.ME, 68, 'body')}</div>`
        : `<button class="pf-frame" data-act="editLook" aria-label="Customize your character">${avatar(LU.ME, 64, 'body')}<span class="pf-edit">${icon('pencil')}</span></button>`}
      <h1 class="pf-name">${esc(me.u)}</h1>
      <span class="pf-arch">${esc(LU.archetype())} Archetype</span>
    </div>
    <div class="stats">
      <div><b>${me.missions}</b><span>Missions</span></div>
      <div><b>${me.friendsBase + st.friends.length}</b><span>Friends</span></div>
      <div><b>${LU.fmtK(me.xpTotal)}</b><span>Total XP</span></div>
    </div>
    <h2 class="sec">YOUR FRIENDSHIPS</h2>
    ${pinned.map(fship).join('')}
    <div class="sec-row"><h2 class="sec">PINNED MEMORIES</h2><button class="see-link" data-act="memories">See More</button></div>
    <div class="mems">${LU.memories().slice(0, 3).map(memTile).join('')}</div>
    <div class="spacer"></div>`;
  };
  function fship(f) {
    return `
    <div class="fship" role="button" tabindex="0" data-act="friend" data-u="${f.u}" style="--bar:${LU.themeFor(f.u).bar}" aria-label="Friendship with ${esc(f.u)}, level ${f.lvl}">
      <div class="fship-top">${avatar(f.u, 30)}
        <span class="fship-id"><b>${esc(f.u)}</b><span>${f.missions} missions · ${LU.tagFor(f.lvl)}</span></span>
        <b class="fship-lv">Lvl ${f.lvl}</b></div>
      <div class="bar thick"><i style="width:${pct(f.xp, f.lvl)}%"></i></div>
      <span class="fship-amt">${f.xp}/${LU.capFor(f.lvl)} XP</span>
    </div>`;
  }

  /* ---------------- activity ---------------- */
  S.activity = () => {
    const items = LU.state.activity.slice().sort((a, b) => b.t - a.t);
    return `
    <header class="hdr hdr-activity">
      <button class="icon-btn back" data-act="go" data-to="home" aria-label="Back to home">${icon('back')}</button>
      <h1>ACTIVITY</h1>
    </header>
    ${items.length ? items.map(actItem).join('') : '<p class="empty">Nothing yet. Post a mission and your friends will show up here.</p>'}
    <div class="spacer"></div>`;
  };
  function actItem(a) {
    let l1, l2;
    if (a.type === 'comment') { l1 = `<b>${esc(a.who)}</b> commented: ${esc(a.text)}`; l2 = LU.ago(a.t); }
    else if (a.type === 'react') { l1 = `<b>${esc(a.who)}</b> and ${a.n} friends reacted`; l2 = `<span class="xp">+${a.xp} XP</span> added to ${esc(a.to)} · ${LU.ago(a.t)}`; }
    else { l1 = `<b>${esc(a.who)}</b> reacted: ${a.emoji}`; l2 = LU.ago(a.t); }
    const thumb = a.postId && LU.postById(a.postId) ? LU.postThumb(a.postId) : photo(a.scene, a.v || 0);
    return `
    <div class="act${a.t > LU.ui.seenBefore ? ' is-new' : ''}">
      <div class="act-txt"><p>${l1}</p><p class="act-sub">${l2}</p></div>
      <div class="act-th">${thumb}</div>
    </div>`;
  }

  /* ---------------- sheets ---------------- */
  LU.commentsSheet = (p) => {
    const items = (p.caption ? [[p.owner, p.caption]] : []).concat(p.comments || []);
    return `
    <div class="sheet-grab"></div>
    <h2 class="sheet-title">Comments</h2>
    <div class="cm-list">
      ${items.length ? items.map(([u, c]) => `<div class="cm">${avatar(u, 32)}<p><b>${esc(u)}</b> ${esc(c)}</p></div>`).join('') : '<p class="empty slim">No comments yet. Start the conversation.</p>'}
    </div>
    <div class="cm-form">
      ${avatar(LU.ME, 32)}
      <label class="sr" for="cmInput">Add a comment</label>
      <input id="cmInput" type="text" maxlength="120" placeholder="Add a comment..." autocomplete="off" enterkeyhint="send">
      <button class="cm-send" data-act="sendComment">Post</button>
    </div>`;
  };

  LU.customSheet = () => {
    const c = LU.ui.customDraft, left = LU.CUSTOM_SLOTS - LU.state.custom.used;
    return `
    <div class="sheet-grab"></div>
    <h2 class="sheet-title">New custom mission</h2>
    <p class="sheet-sub">${left} slot${left === 1 ? '' : 's'} left this week. Custom missions earn +10XP per friend.</p>
    <div class="emoji-row" role="radiogroup" aria-label="Icon">
      ${LU.EMOJIS.map((e) => `<button role="radio" aria-checked="${c.emoji === e}" class="${c.emoji === e ? 'on' : ''}" data-act="cEmoji" data-e="${e}">${e}</button>`).join('')}
    </div>
    <label class="field"><span>Name</span><input id="cName" maxlength="24" placeholder="Sunset Picnic" value="${esc(c.name)}" autocomplete="off"></label>
    <label class="field"><span>What do you do?</span><input id="cDesc" maxlength="44" placeholder="Watch the sunset with a friend" value="${esc(c.desc)}" autocomplete="off"></label>
    <div class="field"><span>Friends needed</span>
      <div class="seg-wide" role="radiogroup" aria-label="Friends needed">
        ${[1, 2, 3].map((n) => `<button role="radio" aria-checked="${c.min === n}" class="${c.min === n ? 'on' : ''}" data-act="cMin" data-n="${n}">${n === 1 ? '1' : n + '+'}</button>`).join('')}
      </div>
    </div>
    <button class="btn-cta wide" data-act="saveCustom"${c.name.trim() ? '' : ' disabled'}>Create mission</button>`;
  };

  LU.settingsSheet = () => `
    <div class="sheet-grab"></div>
    <h2 class="sheet-title">Settings</h2>
    <div class="menu">
      <button data-act="replayIntro">Replay intro</button>
      <button data-act="about">About Level UP!</button>
      <button class="danger" data-act="reset">${LU.ui.confirmReset ? 'Tap again to reset everything' : 'Reset demo'}</button>
    </div>
    <p class="sheet-foot">Demo data stays on this device.</p>`;

  LU.aboutSheet = () => {
    const a = LU.CFG.about || {};
    return `
    <div class="sheet-grab"></div>
    <div class="about">
      <div class="about-mark">${LU.logo()}</div>
      <h2>Level UP!</h2>
      <p>A social app where friends complete real-life missions together. XP goes to the friendship, not the person, and levels stay private between friends.</p>
      ${a.designer ? `<p class="about-by">Designed by ${esc(a.designer)}</p>` : ''}
      ${a.caseStudy ? `<a class="btn-cta wide" href="${esc(a.caseStudy)}" target="_blank" rel="noopener">View the case study</a>` : ''}
    </div>`;
  };

  LU.addFriendSheet = () => {
    const ui = LU.ui, next = LU.state.nearby[0];
    const right = ui.tap === 'tapping' ? avatar(next, 52) : ui.tap === 'done' ? avatar(ui.lastAdded, 52) : '<span class="af-q">?</span>';
    const label = !next && ui.tap !== 'tapping' ? 'No one else nearby' : ui.tap === 'tapping' ? 'Connecting...' : ui.tap === 'done' ? 'Tap phones again' : 'Tap phones (demo)';
    return `
    <div class="sheet-grab"></div>
    <div class="af">
      <div class="af-art${ui.tap === 'tapping' ? ' is-tapping' : ''}">
        <span class="af-phone">${avatar(LU.ME, 52)}</span>
        <span class="af-pulse" aria-hidden="true"><i></i><i></i><i></i></span>
        <span class="af-phone">${right}</span>
      </div>
      <h2>Add friends in person</h2>
      <p>Level UP! friendships start IRL. Hold your phones together to connect.</p>
      ${ui.tap === 'done' ? `<p class="af-done">You and <b>${esc(ui.lastAdded)}</b> are now friends.</p>` : ''}
      <button class="btn-cta wide" data-act="tapPhones"${!next || ui.tap === 'tapping' ? ' disabled' : ''}>${label}</button>
    </div>`;
  };

  LU.lookSheet = () => {
    const look = LU.state.me.look;
    const swatches = (label, key, opts) => `
      <div class="look-row"><span>${label}</span>
        <div class="swatches" role="radiogroup" aria-label="${label}">
          ${opts.map((c) => `<button role="radio" aria-checked="${look[key] === c}" class="sw${look[key] === c ? ' on' : ''}" style="--c:${c}" data-act="look" data-k="${key}" data-c="${c}" aria-label="${label} ${c}"></button>`).join('')}
        </div>
      </div>`;
    return `
    <div class="sheet-grab"></div>
    <h2 class="sheet-title">Your character</h2>
    <div class="look-preview">${avatar(LU.ME, 80, 'body')}</div>
    <div class="look-row"><span>Hair</span>
      <div class="chips" role="radiogroup" aria-label="Hair style">
        ${LU.STYLES.map((s) => `<button role="radio" aria-checked="${look.style === s}" class="${look.style === s ? 'on' : ''}" data-act="look" data-k="style" data-c="${s}">${LU.STYLE_LABEL[s]}</button>`).join('')}
      </div>
    </div>
    ${swatches('Hair color', 'hair', LU.HAIRS)}
    ${swatches('Skin', 'skin', LU.SKINS)}
    ${swatches('Outfit', 'shirt', LU.SHIRTS)}
    <button class="btn-cta wide" data-act="close">Done</button>`;
  };

  LU.memoriesSheet = () => `
    <div class="sheet-grab"></div>
    <h2 class="sheet-title">Pinned memories</h2>
    <div class="mems all">${LU.memories().map(memTile).join('')}</div>`;
})(window.LU = window.LU || {});
