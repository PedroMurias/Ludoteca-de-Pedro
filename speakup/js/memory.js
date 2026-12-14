/* ===== SpeakUp! memory.js (Bloque B1) — the buddies remember the child =====
   Load AFTER core.js (it uses S, save(), today(), norm(), SLOT and pick() from
   core.js / vocab.js) and BEFORE engine.js / talk.js. See informe-a-b.md.

   What it does
   - Listens to what the child answers in a call / free chat and extracts three
     simple facts by keyword: favourite/liked SPORT, favourite FOOD and
     favourite ANIMAL — plus a PET (kind and, if said, its name).
   - Stores them in the child's EXISTING local profile: the same object the
     game already persists. No new storage, no new key, nothing leaves the
     device and no pupil data is touched anywhere else:
       localStorage key : 'speakup.v2'          (core.js: const KEY='speakup.v2')
       structure        : DB.profiles[DB.current]  == the global `S`
       new field        : S.mem = { sport, food, animal, petKind, petName,
                                    updated, lastFact }
     `S.mem` is created lazily (S.mem = S.mem || {...}), the same pattern the
     game already uses for S.sk, S.best, S.chatted, S.taught…, and persisted
     with the game's own save(). Old profiles without `mem` keep working.
   - On the NEXT call it produces one natural recall line per character, e.g.
       "Last time you told me you like football. Did you play this weekend?"
     It rotates facts (it will not open with the same fact twice in a row when
     another fact exists) and it returns '' when there is nothing to recall,
     so callers can simply skip it.

   Public API
   - SpeakUpMemory.observe(textOrAlts, {question, slot, bud})
       Call it with what the child just said. `textOrAlts` may be the raw
       sentence or the alternatives array userSaid() receives. `slot` is the
       question's own slot (q.s in CALLQ / Q: 'hobbies', 'foods', 'food2',
       'animals', …) and `question` its text — both are optional but make the
       extraction far more reliable than keywords alone.
       Returns the facts it found, e.g. {sport:'football'} ({} if none).
   - SpeakUpMemory.recallLine(who)  -> string ('' if nothing stored)
   - SpeakUpMemory.get()            -> S.mem | null
   - SpeakUpMemory.forget()         -> clears S.mem (teacher/parent reset)
*/
(function () {
  'use strict';

  /* Sports are a subset of SLOT.hobbies in vocab.js (football, basketball,
     tennis, swimming, cycling, running, karate, handball, volleyball,
     gymnastics, skating, dancing). Kept as its own list so "reading" or
     "drawing" are never remembered as a sport. */
  var SPORTS = ['football', 'basketball', 'tennis', 'swimming', 'cycling', 'running',
    'karate', 'handball', 'volleyball', 'gymnastics', 'skating', 'padminton', 'padel',
    'rugby', 'hockey', 'skiing', 'surfing', 'climbing', 'boxing', 'judo', 'dancing', 'dance'];
  var SPORT_LABEL = { swimming: 'swimming', cycling: 'cycling', running: 'running', dancing: 'dancing', skating: 'skating', skiing: 'skiing', surfing: 'surfing', climbing: 'climbing' };
  /* questions to re-open a conversation about each fact, per fact type */
  var FOLLOW = {
    sportPlay: ['Did you play this weekend?', 'Did you play this week?', 'Do you play with your friends?'],
    sportDo: ['Did you go this weekend?', 'Did you go this week?', 'Do you do it with your friends?'],
    food: ['Did you eat it this week?', 'Do you eat it at home or at school?', 'Can you cook it?'],
    animal: ['Did you see one this week?', 'Where did you see one?', 'Do you want one as a pet?'],
    pet: ['How is {pet} today?', 'Did you play with {pet} this weekend?', 'What does {pet} like to do?']
  };
  var OPEN = {
    generic: ['Last time you told me you like {x}.', 'You told me you like {x}!', 'I remember: you like {x}!'],
    emma: ['I was thinking about you! Last time you told me you like {x}.', 'Guess what I remember? You like {x}!'],
    ben: ['Hey! I remember you like {x}.', 'Last time you told me you like {x}. Yum, I mean… fun!'],
    lily: ['I remember something about you: you like {x}!', 'Last time you told me you like {x}.'],
    arthur: ['I remember! You told me you like {x}.', 'Last time you told me you like {x}.']
  };

  function mem() {
    try {
      if (typeof S === 'undefined' || !S) return null;
      if (!S.mem) S.mem = { sport: '', food: '', animal: '', petKind: '', petName: '', updated: '', lastFact: '' };
      return S.mem;
    } catch (e) { return null; }
  }
  function persist(m) {
    try { m.updated = (typeof today === 'function') ? today() : ''; if (typeof save === 'function') save(true); } catch (e) {}
  }
  /* Normalise exactly like the game does (core.js norm(): lower-case, padded
     with spaces, recogniser slips fixed). Fall back to a local version so this
     file can also be unit-tested on its own. */
  function normText(t) {
    try { if (typeof norm === 'function') return norm(t); } catch (e) {}
    return ' ' + String(t || '').toLowerCase().replace(/[^a-z0-9' ]+/g, ' ').replace(/\s+/g, ' ').trim() + ' ';
  }
  function slotList(name) {
    try { if (typeof SLOT !== 'undefined' && SLOT[name]) return SLOT[name]; } catch (e) {}
    return [];
  }
  function findIn(list, t) { // same idea as engine.js findSlot()
    for (var i = 0; i < list.length; i++) {
      var w = list[i];
      if (t.indexOf(' ' + w + ' ') >= 0 || t.indexOf(' ' + w + 's ') >= 0) return w;
    }
    return '';
  }
  function firstOf(list, t) { var out = []; for (var i = 0; i < list.length; i++) if (t.indexOf(' ' + list[i] + ' ') >= 0) out.push(list[i]); return out; }

  /* ---------------- extraction ---------------- */
  function observe(input, ctx) {
    var m = mem(); if (!m) return {};
    ctx = ctx || {};
    var raw = Array.isArray(input) ? (input[0] || '') : String(input || '');
    var t = normText(raw);
    var q = String(ctx.question || '').toLowerCase();
    var slot = ctx.slot || '';
    var found = {};
    function set(key, val) { if (val && m[key] !== val) { m[key] = val; found[key] = val; } }

    /* 1) Explicit "my favourite … is …" — the strongest signal, no context needed */
    var fav;
    if ((fav = t.match(/favourite (?:sport|game) is (?:the )?([a-z ]+?)(?:\.|!|$)/)) || (fav = t.match(/favourite sport is ([a-z]+)/)))
      set('sport', firstOf(SPORTS, ' ' + fav[1].trim() + ' ')[0] || '');
    if ((fav = t.match(/favourite food is (?:the )?([a-z ]+?)(?:\.|!|$)/)))
      set('food', findIn(slotList('foods'), ' ' + fav[1].trim() + ' ') || fav[1].trim().split(' ').slice(0, 2).join(' '));
    if ((fav = t.match(/favourite animal is (?:the )?([a-z ]+?)(?:\.|!|$)/)))
      set('animal', findIn(slotList('animals'), ' ' + fav[1].trim() + ' ') || '');

    /* 2) Slot-driven: the question itself says what the answer is about.
          This is how CALLQ / Q already work (q.s), so reuse it. */
    if (slot === 'hobbies' || /sport|weekend|after school|play/.test(q)) {
      var sp = firstOf(SPORTS, t)[0]; if (sp) set('sport', sp);
    }
    if (slot === 'foods' || slot === 'food2' || /food|eat|dinner|breakfast|lunch|hungry/.test(q)) {
      var fd = findIn(slotList('foods'), t) || findIn(slotList('food2'), t); if (fd) set('food', fd);
    }
    if (slot === 'animals' || /animal/.test(q)) {
      var an = findIn(slotList('animals'), t); if (an && !/pet/.test(q)) set('animal', an);
    }

    /* 3) "I like / I love / I play …" + a sport, even without context */
    if (/\b(i like|i love|i play|i do|i go)\b/.test(t)) {
      var sp2 = firstOf(SPORTS, t)[0]; if (sp2) set('sport', sp2);
    }

    /* 4) Pets: "I've got a dog", "I have a cat called Rocky", "my dog's name is…" */
    var petKinds = ['dog', 'cat', 'rabbit', 'hamster', 'fish', 'bird', 'turtle', 'horse', 'parrot', 'snake', 'mouse', 'guinea pig'];
    var pm = t.match(/\b(?:i've got|i have got|i have|we've got|we have|my pet is)\s+(?:a|an|one|two)\s+([a-z ]+?)(?:\s+called|\s+named|\.|!|$)/)
          || t.match(/\bmy (dog|cat|rabbit|hamster|fish|bird|turtle|horse|parrot|snake|mouse)\b/);
    if (pm) {
      var kind = findIn(petKinds, ' ' + pm[1].trim() + ' ') || pm[1].trim();
      if (kind) { set('petKind', kind); if (!m.animal) set('animal', kind); }
      var nm = t.match(/(?:called|named|name is|his name|her name)\s+([a-z]+)/);
      if (nm && !/^(is|a|the)$/.test(nm[1])) set('petName', nm[1].charAt(0).toUpperCase() + nm[1].slice(1));
    }

    if (Object.keys(found).length) persist(m);
    return found;
  }

  /* ---------------- recall ---------------- */
  function pickOf(a) {
    try { if (typeof pick === 'function') return pick(a); } catch (e) {}
    return a[Math.floor(Math.random() * a.length)];
  }
  function facts(m) {
    var f = [];
    if (m.petKind) f.push({ key: 'pet', label: m.petName ? (m.petName + ', your ' + m.petKind) : ('your ' + m.petKind),
      ask: pickOf(FOLLOW.pet).replace('{pet}', m.petName || ('your ' + m.petKind)) });
    if (m.sport) f.push({ key: 'sport', label: m.sport,
      ask: pickOf(SPORT_LABEL[m.sport] ? FOLLOW.sportDo : FOLLOW.sportPlay) });
    if (m.food) f.push({ key: 'food', label: m.food, ask: pickOf(FOLLOW.food) });
    if (m.animal && m.animal !== m.petKind) f.push({ key: 'animal', label: m.animal, ask: pickOf(FOLLOW.animal) });
    return f;
  }
  function recallLine(who) {
    var m = mem(); if (!m) return '';
    var f = facts(m); if (!f.length) return '';
    var choice = f[0];
    if (f.length > 1 && m.lastFact) { // rotate: don't open with the same fact twice running
      var other = f.filter(function (x) { return x.key !== m.lastFact; });
      if (other.length) choice = other[0];
    }
    m.lastFact = choice.key; persist(m);
    var open = pickOf(OPEN[who] || OPEN.generic).replace('{x}', choice.label);
    return open + ' ' + choice.ask;
  }

  window.SpeakUpMemory = {
    observe: observe,
    recallLine: recallLine,
    get: function () { return mem(); },
    forget: function () { var m = mem(); if (m) { try { delete S.mem; if (typeof save === 'function') save(true); } catch (e) {} } },
    SPORTS: SPORTS
  };
})();
