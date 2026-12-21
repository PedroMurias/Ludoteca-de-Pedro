/* ===== SpeakUp! voice.js (Bloque A) — best available English device voice =====
   Drop-in companion for js/core.js. Load AFTER core.js and BEFORE engine.js
   (see informe-a-b.md). It does NOT replace the recorded Kokoro clips: it only
   improves the speechSynthesis fallback that core.js speak()/playClips() use
   when a line has no recorded clip.

   What it does
   - Scores every voice from speechSynthesis.getVoices() and keeps the ranking
     fresh on 'voiceschanged' (Chrome/Edge deliver voices asynchronously).
   - Priority: "natural / neural / premium / enhanced" voices first, then
     Google UK English Female, then the Microsoft Natural voices of Edge
     (Sonia, Libby, Ryan…), then any good en-GB voice, then en-US, then any
     en-*, and only as a last resort the browser default voice.
   - Per character: Emma/Lily prefer a female voice, Ben/Arthur a male one
     (when the device offers both), and the pitch comes from BUD[who].pitch,
     exactly as core.js already does (arthur 1.05, emma 1.25, ben .95, lily 1.35).
   - Questions sound slightly different from statements: a question is spoken
     a touch slower and with a slightly higher pitch (speechSynthesis has no
     real intonation control; this is the closest free, offline trick).
   - Slow mode: it respects the game's EXISTING slow mode, i.e. the same check
     core.js uses everywhere — the session flag `slow` (the 🐢 "Slower" button
     in engine.js talkUI) OR the persisted `DB.settings.slow`. Rates match
     core.js exactly: 0.72 slow / 0.92 normal for TTS utterances.

   Public API
   - SpeakUpVoice.speak(text, {character, type}) -> Promise (resolves at end)
       character: 'emma' | 'ben' | 'lily' | 'arthur' | 'mission'
                  ('mission' = whoever is running the current mission/call,
                   i.e. T.bud when a session is open, else Arthur; case-insensitive)
       type:      'question' | 'statement'  (optional; guessed from a final '?')
   - SpeakUpVoice.makeUtt(text, {character, type}) -> SpeechSynthesisUtterance
       For the integrator: use it inside core.js speak()/playClips() so the
       recorded-clip flow, lips and mic state stay exactly as they are today.
   - SpeakUpVoice.forCharacter(who) -> SpeechSynthesisVoice | null
   - SpeakUpVoice.best()             -> best overall voice | null
   - SpeakUpVoice.list()             -> ranked [{name, lang, score}] (debug)
   - SpeakUpVoice.refresh()          -> re-read getVoices() now
   No external services, no network, no cost: this is the device's own TTS. */
(function () {
  'use strict';
  var synth = window.speechSynthesis || null;
  if (!synth) { window.SpeakUpVoice = { speak: function () { return Promise.resolve(); }, available: false }; return; }

  /* ---------- character table (pitch reuses BUD from core.js when present) ---------- */
  function budPitch(who) {
    try { if (typeof BUD !== 'undefined' && BUD[who]) return BUD[who].pitch; } catch (e) {}
    return { arthur: 1.05, emma: 1.25, ben: .95, lily: 1.35 }[who] || 1.05;
  }
  var CHAR = {
    arthur: { gender: 'm' },
    ben:    { gender: 'm' },
    emma:   { gender: 'f' },
    lily:   { gender: 'f' }
  };
  function resolveChar(c) {
    c = String(c || 'arthur').toLowerCase();
    if (c === 'mission') {
      try { if (typeof T !== 'undefined' && T && T.bud) return T.bud; } catch (e) {}
      return 'arthur';
    }
    return CHAR[c] ? c : 'arthur';
  }

  /* ---------- slow mode: the game's own check, do not invent a new one ---------- */
  function isSlow() {
    var s = false;
    try { if (typeof slow !== 'undefined' && slow) s = true; } catch (e) {}            // session flag, core.js `let slow`
    try { if (typeof DB !== 'undefined' && DB.settings && DB.settings.slow) s = true; } catch (e) {} // persisted setting
    return s;
  }
  var RATE_NORMAL = .92, RATE_SLOW = .72; // identical to core.js speak()/playClips()

  /* ---------- voice scoring ---------- */
  // Known good voice names (substring, lower-case). Female / male are kept apart
  // so a character can prefer "a girl's voice" or "a boy's voice" when possible.
  var FEMALE = ['female', 'sonia', 'libby', 'maisie', 'serena', 'kate', 'martha', 'hazel',
    'samantha', 'aria', 'jenny', 'emma', 'joanna', 'salli', 'kimberly', 'amy', 'nicole',
    'zira', 'catherine', 'karen', 'moira', 'fiona', 'veena', 'lekha', 'allison', 'ava', 'susan'];
  var MALE = ['male', 'ryan', 'thomas', 'daniel', 'oliver', 'arthur', 'george', 'brian',
    'guy', 'davis', 'christopher', 'eric', 'alex', 'david', 'fred', 'james', 'william', 'ravi'];
  function hasAny(name, list) { for (var i = 0; i < list.length; i++) if (name.indexOf(list[i]) >= 0) return list[i]; return null; }

  function scoreVoice(v, gender) {
    var name = (v.name || '').toLowerCase(), lang = (v.lang || '').replace('_', '-').toLowerCase();
    if (!/^en(-|$)/.test(lang)) return -1000;                       // English only
    var s = 0;
    /* language: British first (the game is en-GB everywhere), then US, then other English */
    if (/^en-gb/.test(lang)) s += 30; else if (/^en-us/.test(lang)) s += 18;
    else if (/^en-(au|ie|ca|nz|za)/.test(lang)) s += 10; else s += 6;
    /* quality words in the name — the single biggest signal */
    if (/natural/.test(name)) s += 45;
    if (/neural/.test(name)) s += 45;
    if (/premium/.test(name)) s += 35;
    if (/enhanced/.test(name)) s += 30;
    if (/online/.test(name)) s += 8;                                // Edge "Online" voices are the Natural ones
    /* named favourites */
    if (name.indexOf('google uk english female') >= 0) s += 60;
    else if (name.indexOf('google uk english') >= 0) s += 45;
    else if (name.indexOf('google') === 0 || name.indexOf('google ') >= 0) s += 22;
    if (/microsoft/.test(name) && /natural/.test(name)) s += 10;    // Edge Natural family bonus
    /* 'female' contains the substring 'male', so the generic words are tested
       first and a female voice is never also counted as male. */
    var f = /female/.test(name) ? 'female' : hasAny(name, FEMALE.slice(1));
    var m = f ? null : (/male/.test(name) ? 'male' : hasAny(name, MALE.slice(1)));
    if (f) s += 20; if (m) s += 20;
    /* gender preference for the character (soft: never beats a big quality gap) */
    if (gender === 'f') { if (f) s += 15; if (m && !f) s -= 15; }
    if (gender === 'm') { if (m) s += 15; if (f && !m) s -= 15; }
    if (v.default) s += 2;
    return s;
  }

  var ranked = { any: [], f: [], m: [] };
  function refresh() {
    var vs = [];
    try { vs = synth.getVoices() || []; } catch (e) {}
    if (!vs.length) return false;
    function rank(gender) {
      return vs.map(function (v) { return { v: v, s: scoreVoice(v, gender) }; })
        .filter(function (x) { return x.s > -1000; })
        .sort(function (a, b) { return b.s - a.s; })
        .map(function (x) { return x.v; });
    }
    ranked = { any: rank(null), f: rank('f'), m: rank('m') };
    /* Backwards compatibility: core.js keeps a global `voice` used by its two
       TTS fallback blocks. Keep it pointing at the best overall voice so even
       un-patched call sites benefit. (`voice` is a `let` in core.js; assigning
       it from here is legal because both scripts share the global scope.) */
    try { if (ranked.any.length) voice = ranked.any[0]; } catch (e) {}
    return true;
  }
  refresh();
  /* NOTE: use addEventListener, NOT synth.onvoiceschanged = …, because core.js
     already assigns onvoiceschanged to its own pickVoice(); both must survive. */
  if (typeof synth.addEventListener === 'function') synth.addEventListener('voiceschanged', refresh);
  else synth.onvoiceschanged = (function (prev) { return function () { if (prev) prev(); refresh(); }; })(synth.onvoiceschanged);
  /* Some browsers (notably iOS Safari) only fill the list after the first call. */
  setTimeout(refresh, 250); setTimeout(refresh, 1000);

  function forCharacter(who) {
    var c = CHAR[resolveChar(who)] || {};
    var pool = (c.gender && ranked[c.gender] && ranked[c.gender].length) ? ranked[c.gender] : ranked.any;
    return pool && pool.length ? pool[0] : null;
  }
  function best() { return ranked.any.length ? ranked.any[0] : null; }

  /* ---------- utterances ---------- */
  function typeOf(text, type) {
    if (type === 'question' || type === 'statement') return type;
    return /\?\s*$/.test(String(text || '').trim()) ? 'question' : 'statement';
  }
  function makeUtt(text, opts) {
    opts = opts || {};
    var who = resolveChar(opts.character || opts.who);
    var type = typeOf(text, opts.type);
    var clean = (typeof ttsText === 'function') ? ttsText(text) : String(text).replace(/[“”"]/g, '').replace(/…/g, '...');
    var u = new SpeechSynthesisUtterance(clean);
    var v = forCharacter(who);
    if (v) { u.voice = v; u.lang = v.lang; } else u.lang = 'en-GB';
    var rate = isSlow() ? RATE_SLOW : RATE_NORMAL;
    var pitch = budPitch(who);
    if (type === 'question') { rate = Math.max(.6, rate * .96); pitch = Math.min(1.6, pitch + .05); }
    u.rate = (typeof opts.rate === 'number') ? opts.rate : rate;
    u.pitch = (typeof opts.pitch === 'number') ? opts.pitch : pitch;
    return u;
  }
  function speak(text, opts) {
    return new Promise(function (res) {
      if (!text) return res();
      try {
        synth.cancel();
        var u = makeUtt(text, opts || {});
        var done = false, fin = function () { if (!done) { done = true; res(); } };
        u.onend = fin; u.onerror = fin;
        setTimeout(fin, 4000 + String(text).length * 95); // same watchdog as core.js speak()
        synth.speak(u);
      } catch (e) { res(); }
    });
  }

  window.SpeakUpVoice = {
    available: true,
    speak: speak,
    makeUtt: makeUtt,
    forCharacter: forCharacter,
    best: best,
    refresh: refresh,
    isSlow: isSlow,
    score: scoreVoice,
    list: function () {
      return ranked.any.map(function (v) { return { name: v.name, lang: v.lang, score: scoreVoice(v, null) }; });
    }
  };
})();
