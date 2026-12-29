/* Level UP! state: load, save, reset, mission periods */
(function (LU) {
  'use strict';

  const KEY = 'levelup:v1';
  const pad = (n) => String(n).padStart(2, '0');

  LU.dayKey = (t) => { const d = new Date(t); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; };
  LU.monthKey = (t) => { const d = new Date(t); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}`; };
  LU.weekKey = (t) => {
    const d = new Date(t);
    d.setHours(0, 0, 0, 0);
    d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); // back to Monday
    return LU.dayKey(d.getTime());
  };

  // Daily missions reset each day, weekly and custom each week, monthly each month.
  LU.isDone = (m, now = Date.now()) => {
    if (!m.doneAt) return false;
    const key = m.tier === 'daily' ? LU.dayKey : m.tier === 'monthly' ? LU.monthKey : LU.weekKey;
    return key(m.doneAt) === key(now);
  };
  LU.resetsWhen = (tier) => (tier === 'daily' ? 'tomorrow' : tier === 'monthly' ? 'next month' : 'next week');

  LU.load = function () {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) {
        const s = JSON.parse(raw);
        if (s && s.v === 1 && s.me && Array.isArray(s.posts)) return s;
      }
    } catch (e) { /* storage blocked or corrupt: start fresh */ }
    return LU.seed();
  };

  LU.save = function () {
    const write = () => localStorage.setItem(KEY, JSON.stringify(LU.state));
    try { write(); return; } catch (e) { /* fall through */ }
    // Out of space: drop the oldest uploaded photos until it fits.
    try {
      const withPhotos = LU.state.posts.filter((p) => p.photo);
      for (let i = withPhotos.length - 1; i >= 1; i--) {
        withPhotos[i].photo = null;
        try { write(); return; } catch (e) { /* keep trimming */ }
      }
    } catch (e) { /* storage unavailable: keep running in memory */ }
  };

  LU.rollover = function () {
    const wk = LU.weekKey(Date.now());
    if (LU.state.custom.week !== wk) LU.state.custom = { week: wk, used: 0 };
  };

  LU.resetState = function () {
    LU.state = LU.seed();
    LU.state.onboarded = true;
    LU.save();
  };
})(window.LU = window.LU || {});
