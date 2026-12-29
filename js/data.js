/* Level UP! seed data and game rules */
(function (LU) {
  'use strict';

  LU.ME = 'jaden_d';
  LU.TIER_ORDER = ['daily', 'weekly', 'monthly', 'custom'];
  LU.TIER_LABEL = { daily: 'Daily', weekly: 'Weekly', monthly: 'Monthly', custom: 'Custom' };
  LU.CUSTOM_SLOTS = 3;

  // XP needed for the next level grows with the friendship,
  // so new friendships level up fast and old ones feel earned.
  LU.capFor = (lvl) => lvl * 100;
  LU.tagFor = (lvl) => (lvl >= 10 ? 'Best Friend' : lvl >= 4 ? 'Close Friend' : 'New Friend');

  // Friend color themes: avatar tint + friendship bar
  LU.THEMES = {
    green:  { tint: '#e3f4e0', bar: '#3cbea0' },
    purple: { tint: '#e0dafb', bar: '#7f6fdd' },
    amber:  { tint: '#fdf0da', bar: '#ba7618' },
    blue:   { tint: '#dfe9f7', bar: '#1960af' }
  };

  // Pixel characters
  LU.LOOKS = {
    jaden_d: { skin: '#d9a377', hair: '#231c1a', shirt: '#3f9a5e', style: 'short', theme: 'green' },
    max_s:   { skin: '#f0c49b', hair: '#6b3f26', shirt: '#c8453a', style: 'short', theme: 'green' },
    mich_l:  { skin: '#c98d62', hair: '#4a2c1c', shirt: '#e0a03a', style: 'pony',  theme: 'purple' },
    sara_r:  { skin: '#7a4a33', hair: '#1f1716', shirt: '#d24b4b', style: 'curly', theme: 'amber' },
    tyler_k: { skin: '#6e4430', hair: '#1a1514', shirt: '#2f5fa8', style: 'buzz',  theme: 'blue' },
    alex_a:  { skin: '#f6d7b8', hair: '#e2bb55', shirt: '#7a4fc2', style: 'long',  theme: 'green' },
    isaac_c: { skin: '#cf9c76', hair: '#221c1a', shirt: '#5f9a7e', style: 'short', theme: 'purple' }
  };
  LU.SKINS  = ['#f6d7b8', '#f0c49b', '#d9a377', '#c98d62', '#8d5a3c', '#6e4430'];
  LU.HAIRS  = ['#231c1a', '#4a2c1c', '#6b3f26', '#a8743a', '#e2bb55', '#b2452f'];
  LU.SHIRTS = ['#3f9a5e', '#2f5fa8', '#c8453a', '#7a4fc2', '#e0a03a', '#2b2b30'];
  LU.STYLES = ['short', 'buzz', 'long', 'pony', 'curly', 'bun'];
  LU.STYLE_LABEL = { short: 'Short', buzz: 'Buzz', long: 'Long', pony: 'Ponytail', curly: 'Curly', bun: 'Bun' };

  LU.EMOJIS = ['☕️', '🍜', '🏀', '🎨', '🎤', '🛹', '🎳', '🧗'];

  // Replies friends leave after you post, by scene
  LU.REPLIES = {
    hike:   [['rohan_s', 'where is this?'], ['michael_j', 'i love hiking'], ['oscar_n', 'i don’t like touching grass...']],
    grass:  [['mich_l', 'they finally went outside'], ['melo_d', 'it’s so nice out'], ['j_cho', 'walkmaxxing']],
    coffee: [['melo_d', 'aww so cute'], ['kay_lee', 'where’s my invite'], ['morg_an', 'what did y’all get?']],
    food:   [['rohan_s', 'save me a plate'], ['mia_kim_h', 'the plating??'], ['john_p', 'recipe pls']],
    game:   [['oscar_n', 'who won'], ['michael_j', 'rematch next week'], ['mia_kim_h', 'invite me next time']],
    thrift: [['mich_l', 'im expecting a haul'], ['morg_an', 'any good finds?'], ['oscar_n', 'fit check?']],
    park:   [['rohan_s', 'this is so fun'], ['mia_kim_h', 'invite me next time'], ['john_p', 'love this']]
  };

  const HOUR = 3600e3;

  function missions(now) {
    return [
      { id: 'touch-grass', tier: 'daily', emoji: '🌿', name: 'Touch Grass', desc: 'Walk 20 min with a friend', xp: 10, min: 1, scene: 'grass', arch: 'Explorer' },
      { id: 'morning-check-in', tier: 'daily', emoji: '☀️', name: 'Morning Check-in', desc: 'Message a friend good morning', xp: 5, min: 1, scene: 'coffee', arch: 'Socialite', doneAt: now },
      { id: 'capture-the-moment', tier: 'daily', emoji: '📸', name: 'Capture the Moment', desc: 'Post a photo with a friend', xp: 10, min: 1, scene: 'park', arch: 'Socialite' },
      { id: 'let-him-cook', tier: 'weekly', emoji: '🍳', name: 'Let Him Cook!', desc: 'Cook a meal with 2+ friends', xp: 25, min: 2, scene: 'food', arch: 'Foodie' },
      { id: 'watch-party', tier: 'weekly', emoji: '🎬', name: 'Watch Party', desc: 'Watch the same movie (remote ok)', xp: 25, min: 1, scene: 'game', arch: 'Socialite' },
      { id: 'game-night', tier: 'weekly', emoji: '🎮', name: 'Game Night', desc: 'Play a game with 2+ friends', xp: 25, min: 2, scene: 'game', arch: 'Gamer' },
      { id: 'wilderness-explorer', tier: 'monthly', emoji: '🌲', name: 'Wilderness Explorer', desc: 'Go on a hike with 3+ friends', xp: 100, min: 3, scene: 'hike', arch: 'Explorer' },
      { id: 'long-distance-link', tier: 'monthly', emoji: '🗺️', name: 'Long-Distance Link', desc: 'Complete a remote mission with a faraway friend', xp: 100, min: 1, scene: 'park', arch: 'Socialite' },
      { id: 'coffee-run', tier: 'custom', emoji: '☕️', name: 'Coffee Run', desc: 'Grab coffee with a friend', xp: 10, min: 1, scene: 'coffee', arch: 'Foodie' }
    ];
  }

  function friends() {
    return [
      { u: 'max_s',   lvl: 14, xp: 1050, missions: 67, streak: 11 },
      { u: 'mich_l',  lvl: 9,  xp: 440,  missions: 41, streak: 5 },
      { u: 'sara_r',  lvl: 3,  xp: 260,  missions: 21, streak: 3 },
      { u: 'tyler_k', lvl: 2,  xp: 20,   missions: 8,  streak: 1 },
      { u: 'alex_a',  lvl: 1,  xp: 5,    missions: 1,  streak: 1 },
      { u: 'isaac_c', lvl: 7,  xp: 285,  missions: 12, streak: 4 }
    ];
  }

  function posts(now) {
    return [
      {
        id: 'p-coffee', owner: 'mich_l', people: ['mich_l', 'sara_h', 'alex_a'],
        name: 'Coffee Run', emoji: '☕️', xp: 10, tier: 'custom', scene: 'coffee', variant: 0,
        shots: [['sara_h', 'coffee', 1], ['alex_a', 'coffee', 2]],
        comments: [['melo_d', 'aww so cute'], ['morg_an', 'what did y’all get?'], ['kay_lee', 'where’s my invite'], ['sara_h', 'iced oat latte, obviously'], ['alex_a', 'next one is on me']],
        t: now - 2 * HOUR
      },
      {
        id: 'p-thrift', owner: 'jay_bg', people: ['nico_l', 'j_cho', 'jay_bg'],
        name: 'Feeling Thrifty', emoji: '👕', xp: 100, tier: 'monthly', scene: 'thrift', variant: 1,
        shots: [['nico_l', 'thrift', 2], ['j_cho', 'thrift', 3]],
        comments: [['mich_l', 'im expecting a haul'], ['morg_an', 'any good finds?'], ['oscar_n', 'fit check?'], ['j_cho', 'vintage jacket for $12. no notes']],
        t: now - 5 * HOUR
      },
      {
        id: 'p-grass', owner: 'clair_o', people: ['alex_a', 'clair_o'],
        name: 'Touch Grass', emoji: '🌿', xp: 10, tier: 'daily', scene: 'grass', variant: 2,
        shots: [['alex_a', 'grass', 3]],
        comments: [['mich_l', 'they finally went outside'], ['melo_d', 'it’s so nice out'], ['j_cho', 'walkmaxxing'], ['clair_o', 'my screen time is thanking me']],
        t: now - 9 * HOUR
      }
    ];
  }

  function activity(now) {
    return [
      { id: 'a1', type: 'react', who: 'mia_kim_h', n: 23, xp: 24, to: 'mich_l', t: now - 26 * HOUR, scene: 'coffee', v: 2 },
      { id: 'a2', type: 'comment', who: 'john_p', text: 'this place looks so cozy', t: now - 27 * HOUR, scene: 'coffee', v: 2 },
      { id: 'a3', type: 'emoji', who: 'mia_kim_h', emoji: '😎', t: now - 50 * HOUR, scene: 'thrift', v: 3 },
      { id: 'a4', type: 'emoji', who: 'john_p', emoji: '👍', t: now - 52 * HOUR, scene: 'hike', v: 0 }
    ];
  }

  LU.seed = function () {
    const now = Date.now();
    return {
      v: 1,
      onboarded: false,
      me: {
        u: LU.ME, missions: 202, friendsBase: 24, xpTotal: 6700,
        look: Object.assign({}, LU.LOOKS.jaden_d),
        arch: { Explorer: 41, Foodie: 23, Socialite: 19, Gamer: 8 }
      },
      friends: friends(),
      pinned: ['max_s', 'mich_l', 'sara_r'],
      missions: missions(now),
      custom: { week: LU.weekKey(now), used: 2 },
      posts: posts(now),
      activity: activity(now),
      seenActivityAt: now - 30 * HOUR,
      nearby: ['dev_p', 'nina_t', 'sam_w']
    };
  };
})(window.LU = window.LU || {});
