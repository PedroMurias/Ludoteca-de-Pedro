/* ===== SpeakUp! · 1-Minute Talk (fluency) — Bloque C =====
   New Talk game: the child gets a random topic, three help words and a
   sentence starter, then talks for 60 seconds. A live counter shows how
   many words they have said. NOTHING is checked, corrected or penalised:
   this game never calls test(), colorLine() or any slot matcher — fluency
   is about keeping going, not about being right.

   Where it lives: speakup/js/fluency.js, loaded from index.html AFTER
   talk.js (it uses pick/shuffle/esc/reward/starsRow/save/today/curWorld
   from core.js and burst2() from talk.js). Route + hub card: see
   informe-c.md ("Dónde se engancha").

   Voice: it does NOT reuse startListen()/heard()/userSaid(). Those are
   built for ONE short utterance (core.js sets rec.continuous=false and
   stops after 8 s of silence, and every result is routed into the chat).
   A 60-second monologue needs its own recogniser: same constructor and
   language as the rest of the game (SR from core.js, 'en-GB'), but
   continuous, with interim results for the live counter and an automatic
   restart when the browser ends a session early (Chrome does this a lot).

   Stars rule (the game's standing rule, see gameSaid() in engine.js:
   "Copying the line by typing is writing practice, not pronunciation"):
   typing here is ✏️ Practice mode — it earns a little XP, but NO speaking
   stars and it can NEVER set the personal record. The record follows the
   Balloon race precedent (talk.js, balloonEnd): S.best.<game>, and only
   a voice run can beat it.

   Privacy: no audio is recorded or stored (no MediaRecorder here at all),
   the transcript is kept only in memory while the game is on screen and
   is never saved — only the word COUNT, the mode and the topic id go into
   the local profile. Nothing leaves the device from this file. */

'use strict';

/* ---------- Topics, by world ----------
   w1 = Arthur's Town (Primària · Pre A1–A1) · w3 = Around the World (6º · A2).
   Any other/future world falls back to the w1 list (easier is safer).
   icon: big emoji shown on the topic card (the game already uses emoji as
   game icons on the Talk hub cards, e.g. 🏋️/🕵️/🤔).
   prompt: what to talk about · starter: first words to copy out loud ·
   help: exactly 3 help words/phrases, shown as chips. */
const FL_TOPICS = {
  w1: [ /* Arthur's Town · Pre A1–A1: present simple, I like…, my favourite… */
    { id: 'family',  icon: '👨‍👩‍👧', prompt: 'Talk about your family',        starter: 'My family is…',            help: ['my mum', 'my brother', 'we play together'] },
    { id: 'food',    icon: '🍕', prompt: 'Talk about food you like',        starter: 'I like…',                  help: ['pizza', 'for breakfast', 'yummy'] },
    { id: 'sports',  icon: '⚽', prompt: 'Talk about sports',               starter: 'I play…',                  help: ['football', 'with my friends', 'in the park'] },
    { id: 'animals', icon: '🐶', prompt: 'Talk about animals',              starter: 'My favourite animal is…',  help: ['big and small', 'it can run', 'I love it'] },
    { id: 'holidays',icon: '🏖️', prompt: 'Talk about your holidays',       starter: 'On holiday I…',            help: ['the beach', 'swim', 'ice cream'] },
    { id: 'school',  icon: '🏫', prompt: 'Talk about your school',          starter: 'At school I…',             help: ['my teacher', 'my friends', 'English'] },
    { id: 'house',   icon: '🏠', prompt: 'Talk about your house',           starter: 'My house is…',             help: ['my bedroom', 'the kitchen', 'a garden'] },
    { id: 'friends', icon: '🧑‍🤝‍🧑', prompt: 'Talk about your best friend',   starter: 'My best friend is…',       help: ['funny', 'we play', 'after school'] },
    { id: 'day',     icon: '🌞', prompt: 'Talk about your day',              starter: 'In the morning I…',        help: ['breakfast', 'school', 'then I play'] },
    { id: 'clothes', icon: '👕', prompt: 'Talk about your clothes',         starter: 'Today I am wearing…',      help: ['a T-shirt', 'blue', 'my favourite'] },
    { id: 'weather', icon: '🌦️', prompt: 'Talk about the weather today',   starter: 'Today it is…',             help: ['sunny', 'hot or cold', 'I like it'] },
    { id: 'toys',    icon: '🧸', prompt: 'Talk about your toys and games',  starter: 'I have got…',              help: ['my favourite game', 'play', 'fun'] }
  ],
  w3: [ /* Around the World · A2: past simple, future, because, comparatives */
    { id: 'family',  icon: '👨‍👩‍👧', prompt: 'Tell me about your family and a day you spent together', starter: 'In my family there are…', help: ['last weekend', 'we went to…', 'because'] },
    { id: 'food',    icon: '🍝', prompt: 'Talk about the best food you have ever eaten',               starter: 'The best food I have ever eaten is…', help: ['delicious', 'I ate it when…', 'I would like to try…'] },
    { id: 'sports',  icon: '🏀', prompt: 'Talk about a sport you love — or one you hate!',             starter: 'I am good at…',         help: ['better than', 'last year I…', 'because'] },
    { id: 'animals', icon: '🦁', prompt: 'Talk about the most amazing animal you have ever seen',      starter: 'The most amazing animal I have ever seen is…', help: ['bigger than', 'it can…', 'in the wild'] },
    { id: 'holidays',icon: '✈️', prompt: 'Talk about your last holiday — or your dream holiday',      starter: 'Last summer I went to…', help: ['we travelled by…', 'the weather was…', 'next time I will…'] },
    { id: 'school',  icon: '🎒', prompt: 'Talk about your school and your favourite subject',          starter: 'My favourite subject is… because…', help: ['every day', 'our teacher', 'when I grow up'] },
    { id: 'weekend', icon: '🎉', prompt: 'What did you do last weekend?',                              starter: 'Last weekend I…',       help: ['on Saturday', 'then', 'in the end'] },
    { id: 'future',  icon: '🚀', prompt: 'What will you do this summer?',                              starter: "This summer I'm going to…", help: ['I will…', 'maybe', 'I hope…'] },
    { id: 'town',    icon: '🏙️', prompt: 'Talk about your town or city',                               starter: 'I live in…',            help: ['there is a…', 'next to', 'my favourite place'] },
    { id: 'film',    icon: '🎬', prompt: 'Talk about the best film or book you know',                  starter: 'The best film I have ever seen is…', help: ['it is about…', 'the main character', 'because'] },
    { id: 'invention',icon:'💡', prompt: 'Talk about a gadget you cannot live without',                starter: "I can't live without my…", help: ['I use it to…', 'every day', 'in the future'] },
    { id: 'adventure',icon:'🧭', prompt: 'Tell me about an adventure you have had',                    starter: 'Once, I…',              help: ['suddenly', 'we were…ing', 'in the end'] }
  ]
};
const FL_SECONDS = 60;

/* Star thresholds, by world (VOICE runs only). Roughly: a Pre A1–A1 child
   who keeps talking lands near 35–60 words in a minute; an A2 child near
   60–100. Tune here, in one place, after the real-microphone test. */
const FL_STARS = {
  w1: [[40, 3], [25, 2], [10, 1]],   /* [minWords, stars], best first */
  w3: [[70, 3], [45, 2], [20, 1]]
};
function fluencyStars(words) {
  const table = FL_STARS[curWorld().id] || FL_STARS.w1;
  for (const [min, n] of table) if (words >= min) return n;
  return 0;
}

/* Word counting: raw transcript tokens, exactly as heard. No norm(), no
   correction, no minimum length — "um" said out loud still counts as
   trying, and trying is the whole point of this game. */
const flCount = text => (String(text || '').match(/[A-Za-zÀ-ÿ0-9']+/g) || []).length;

/* ---------- State (module-local; T is set like every other Talk mode) ---------- */
let FL = null; /* {topic, mode:'voice'|'type'|null, final:'', interim:'',
                  words:0, left:FL_SECONDS, timer:null, rec:null,
                  running:false, done:false, restarts:0} */

function flStopEngine() {
  if (!FL) return;
  if (FL.timer) { clearInterval(FL.timer); FL.timer = null; }
  FL.running = false;
  if (FL.rec) { const r = FL.rec; FL.rec = null; try { r.onend = r.onresult = r.onerror = null; r.stop(); } catch (e) {} }
}
function flCleanup() { flStopEngine(); FL = null; }
/* route() in screens.js cannot stop this game (its recogniser and timer are
   not the shared ones), so — same pattern as shadowDiscard in core.js —
   leaving by any link/hash change cleans up after itself. */
addEventListener('hashchange', () => { if (location.hash !== '#fluency') flCleanup(); });

/* ---------- Screens ---------- */
function startFluency() {
  flCleanup();
  const wid = curWorld().id;
  const list = FL_TOPICS[wid] || FL_TOPICS.w1;
  /* never the same topic twice in a row for this profile */
  const lastId = S.fluency && S.fluency.last && S.fluency.last.topic;
  const pool = list.filter(t => t.id !== lastId);
  const topic = pick(pool.length ? pool : list);
  FL = { topic, mode: null, final: '', interim: '', words: 0,
         left: FL_SECONDS, timer: null, rec: null, running: false, done: false, restarts: 0 };
  T = { mission: null, fluency: 1, bud: 'arthur', last: '', spoke: 0, turns: 0 };
  const best = (S.best && S.best.fluency) || 0;
  const micOK = (typeof SR !== 'undefined' && !!SR && !srBroken);
  app.innerHTML = `
  <div class="frame page fluency">
    <div class="hdr"><span class="abig">⏱️</span>
      <h1 style="margin-right:auto">1-Minute Talk<small class="wsub">One topic, one minute — just keep talking! Nobody corrects you here.</small></h1>
      <button class="btn g" id="flEnd">Stop</button></div>

    <div class="fl-topic card">
      <span class="fl-icon" aria-hidden="true">${topic.icon}</span>
      <div class="fl-topictext">
        <b class="fl-prompt">${esc(topic.prompt)}</b>
        <span class="fl-starter">Start like this: <b>“${esc(topic.starter)}”</b></span>
        <span class="fl-helps">${topic.help.map(w => `<span class="fl-help">${esc(w)}</span>`).join('')}</span>
      </div>
    </div>

    ${best ? `<p class="fl-best">🏆 Your record: <b>${best} words</b> in one minute. Can you beat it?</p>` : ''}

    <div class="fl-stage card">
      <div class="fl-toprow">
        <span class="fl-clock" id="flClock" aria-label="Seconds left">1:00</span>
        <span class="fl-count"><b id="flWords">0</b> words</span>
        <span class="fl-mode" id="flMode"></span>
      </div>
      <div class="fl-bar" aria-hidden="true"><i id="flProg"></i></div>
      <p class="fl-live" id="flLive">Think first… then tap <b>Start</b> and talk about the topic until the time runs out!</p>
      <div class="fl-practicebox" id="flPractice" hidden>
        <label class="fl-talab" for="flText">✏️ Practice mode — type what you would say:</label>
        <textarea class="fl-ta" id="flText" rows="4" autocomplete="off"
          placeholder="Type here while the clock runs…"></textarea>
      </div>
      <div class="fl-actions">
        <button class="btn" id="flStart">🎙️ Start talking!</button>
        <button class="btn g" id="flType">✏️ Practice mode</button>
      </div>
      <p class="fl-note" id="flNote">${micOK
        ? 'Tap Start, allow the microphone, and talk in English. Pauses are fine — just keep going!'
        : 'The microphone is not available in this browser, so this game opens in ✏️ Practice mode.'}</p>
    </div>
  </div>`;
  document.body.classList.add('playing');
  document.getElementById('flEnd').onclick = flAbort;
  document.getElementById('flStart').onclick = () => flBegin('voice');
  document.getElementById('flType').onclick = () => flBegin('type');
  if (!micOK) { /* no usable recogniser: voice button would only fail */
    const b = document.getElementById('flStart');
    b.disabled = true; b.textContent = '🎙️ No microphone here';
  }
  speak(`Your topic is: ${topic.prompt.replace(/—.*/, '')}. You have one minute. Ready?`, 'arthur');
}

function flAbort() {
  flCleanup(); T = null; document.body.classList.remove('playing');
  location.hash = 'talk';
}

/* ---------- Running the minute ---------- */
function flBegin(mode) {
  if (!FL || FL.running || FL.done) return;
  FL.mode = mode;
  FL.running = true;
  const startBtn = document.getElementById('flStart');
  const typeBtn = document.getElementById('flType');
  if (startBtn) startBtn.disabled = true;
  if (typeBtn) typeBtn.disabled = true;
  document.getElementById('flMode').innerHTML = mode === 'voice'
    ? '<span class="fl-live-dot" aria-hidden="true"></span> Listening…'
    : '✏️ Practice mode';
  document.getElementById('flLive').textContent = mode === 'voice'
    ? 'Talk now! 🎙️' : 'Type now! ✏️';
  if (mode === 'type') {
    const box = document.getElementById('flPractice'); box.hidden = false;
    const ta = document.getElementById('flText');
    ta.addEventListener('input', () => { FL.final = ta.value; FL.interim = ''; flShowWords(); });
    ta.focus();
    document.getElementById('flNote').textContent =
      '✏️ Practice mode: great for thinking of ideas! It gives XP, but no speaking stars and no record — records are for talking out loud.';
  } else {
    if (!flStartRec()) return; /* flStartRec falls back to practice on hard errors */
  }
  const t0 = Date.now();
  FL.timer = setInterval(() => {
    if (!FL) return;
    FL.left = Math.max(0, FL_SECONDS - Math.floor((Date.now() - t0) / 1000));
    const c = document.getElementById('flClock');
    if (c) c.textContent = Math.floor(FL.left / 60) + ':' + String(FL.left % 60).padStart(2, '0');
    const p = document.getElementById('flProg');
    if (p) p.style.width = ((FL_SECONDS - FL.left) / FL_SECONDS * 100) + '%';
    if (FL.left <= 0) flFinish();
  }, 250);
}

function flShowWords() {
  if (!FL) return;
  FL.words = flCount(FL.final) + flCount(FL.interim);
  const el = document.getElementById('flWords');
  if (el) el.textContent = FL.words;
  const live = document.getElementById('flLive');
  if (live && FL.mode === 'voice') {
    const said = (FL.final + ' ' + FL.interim).trim();
    live.textContent = said ? '🎙️ ' + said.slice(-140) : 'Talk now! 🎙️';
  }
}

/* Continuous recogniser. Returns false only when it cannot even start. */
function flStartRec() {
  if (typeof SR === 'undefined' || !SR) { flFallToPractice('nomike'); return false; }
  let rec;
  try { rec = new SR(); } catch (e) { flFallToPractice('nomike'); return false; }
  FL.rec = rec;
  rec.lang = 'en-GB';            /* same language as startListen() in core.js */
  rec.continuous = true;         /* ← the difference from the rest of the game */
  rec.interimResults = true;     /* live counter needs interim results */
  rec.maxAlternatives = 1;       /* alternatives are never judged here */
  rec.onresult = e => {
    if (!FL || FL.rec !== rec) return;
    let interim = '';
    for (let i = e.resultIndex; i < e.results.length; i++) {
      const r = e.results[i];
      if (r.isFinal) FL.final += (FL.final && !/\s$/.test(FL.final) ? ' ' : '') + r[0].transcript.trim();
      else interim += r[0].transcript;
    }
    FL.interim = interim;
    flShowWords();
  };
  rec.onerror = e => {
    if (!FL || FL.rec !== rec) return;
    const err = e && e.error;
    if (err === 'not-allowed' || err === 'service-not-allowed') { micHelp('perm'); flFallToPractice('perm'); }
    else if (err === 'audio-capture') { micHelp('nomic'); flFallToPractice('nomic'); }
    else if (err === 'network') {
      /* Chrome's recogniser is a network service: a blip mid-minute must
         not kill the run — onend restarts it. Only give up after repeats. */
      if (++FL.restarts > 6) flFallToPractice('net');
    }
    /* 'no-speech' and 'aborted' are normal in a quiet minute: ignore. */
  };
  rec.onend = () => {
    /* Chrome/Safari end continuous sessions on their own (silence, ~a
       minute, network hiccup). While the clock is still running, restart
       quietly and keep every word already counted in FL.final. */
    if (!FL || FL.rec !== rec || !FL.running || FL.done) return;
    setTimeout(() => {
      if (!FL || FL.rec !== rec || !FL.running || FL.done) return;
      try { rec.start(); } catch (e) { /* already started: harmless */ }
    }, 250);
  };
  try { rec.start(); } catch (e) { flFallToPractice('nomike'); return false; }
  return true;
}

/* Mic impossible/denied AFTER the child pressed Start talking: keep the
   minute, switch the run to clearly-labelled practice (no stars/record). */
function flFallToPractice(why) {
  if (!FL || FL.done) return;
  if (FL.rec) { const r = FL.rec; FL.rec = null; try { r.onend = r.onresult = r.onerror = null; r.stop(); } catch (e) {} }
  if (FL.mode === 'type') return;
  FL.mode = 'type';
  const m = document.getElementById('flMode'); if (m) m.textContent = '✏️ Practice mode';
  const box = document.getElementById('flPractice'); if (box) box.hidden = false;
  const ta = document.getElementById('flText');
  if (ta && !ta.dataset.on) { ta.dataset.on = '1'; ta.addEventListener('input', () => { FL.final = ta.value; FL.interim = ''; flShowWords(); }); ta.focus(); }
  const note = document.getElementById('flNote');
  if (note) note.textContent = (why === 'perm'
    ? 'The microphone is blocked, so keep going in ✏️ Practice mode. '
    : 'The microphone stopped working, so keep going in ✏️ Practice mode. ')
    + 'Practice gives XP, but no speaking stars and no record.';
  const live = document.getElementById('flLive'); if (live) live.textContent = 'Type now! ✏️';
}

/* ---------- Finish & celebration ---------- */
function flFinish() {
  if (!FL || FL.done) return;
  FL.done = true;
  const words = flCount(FL.final) + flCount(FL.interim);
  const mode = FL.mode, topic = FL.topic;
  flStopEngine();
  T = null; document.body.classList.remove('playing');

  const byVoice = mode === 'voice';
  const stars = byVoice ? fluencyStars(words) : 0;      /* typing: 0 speaking stars, always */
  const xp = byVoice ? 10 + stars * 5 + Math.min(10, Math.floor(words / 10)) : 5;

  /* Profile (same store as everything else: S inside DB, key 'speakup.v2',
     persisted with save() — reward() below calls save() too).
     Lazily created, Balloon-style, so old profiles need no migration:
       S.best.fluency        → number, best VOICE word count (the record)
       S.fluency             → { runs, voiceRuns, last:{words, mode, topic, date} } */
  S.best = S.best || {};
  const prevBest = S.best.fluency || 0;
  const isRecord = byVoice && words > prevBest;
  if (isRecord) S.best.fluency = words;
  S.fluency = S.fluency || { runs: 0, voiceRuns: 0, last: null };
  S.fluency.runs++;
  if (byVoice) {
    S.fluency.voiceRuns++;
    /* talking time counts like heard() in core.js does, so the
       "Chatterbox / Super speaker" badges (S.sec) stay honest */
    S.sec += FL_SECONDS;
    S.secd = S.secd || {}; S.secd[today()] = (S.secd[today()] || 0) + FL_SECONDS;
    S.turns++; S.vturns = (S.vturns || 0) + 1;
    addWords(topic.help.map(w => w.toLowerCase()).filter(w => !/…|\b(i|you|we|it|the|my)\b/.test(w) && w.split(' ').length <= 2));
  }
  S.fluency.last = { words, mode, topic: topic.id, date: today() };
  const nb = reward(stars, xp); save();
  FL = null;

  app.innerHTML = `
  <section class="frame win fluency">
    <div class="hero2">${full('arthur', 'win')}</div>
    <div class="col">
      ${byVoice ? `<div class="bigstars">${starsRow(stars)}</div>` : '<div class="fl-practicebig">✏️ Practice mode</div>'}
      <h1>${isRecord ? '🏆 NEW RECORD!' : byVoice ? 'YOU TALKED FOR A MINUTE! 🎉' : 'GOOD PRACTISING! ✏️'}</h1>
      <p class="sub">You said <b class="fl-bigwords">${words} words</b> about “${esc(topic.prompt)}”.</p>
      <p class="sub">${byVoice
        ? (isRecord ? `Your record was ${prevBest} words — now it is ${words}!`
                    : `Your record is ${prevBest} words. One more try?`)
        : 'Practice mode gives you ideas — but stars and the record are only for talking out loud. Try it with the microphone next time!'}
        <br>+${xp} XP${byVoice && stars ? ` · +${stars} speaking star${stars === 1 ? '' : 's'} ⭐` : ''}</p>
      ${nb && nb.length ? `<p class="sub">🏅 New badge: ${esc(nb[0][1])}!</p>` : ''}
      <div style="display:flex;gap:14px;flex-wrap:wrap;justify-content:center">
        <a class="btn" href="#fluency">🔁 New topic</a>
        <a class="btn g" href="#talk">More games</a>
      </div>
    </div>
  </section>`;
  flBurst();
  speak(isRecord ? `New record! ${words} words! Amazing!`
       : byVoice ? `Well done! You said ${words} words!`
                 : 'Good practising! Now try talking out loud!', 'arthur');
}

/* Celebration burst: same recipe/colours as burst2() in talk.js, but that
   helper only targets .gcard2/.bstage, which this screen does not have. */
function flBurst() {
  const b = document.querySelector('.fluency .col') || document.querySelector('.fluency');
  if (!b || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const d = document.createElement('div'); d.className = 'burst';
  d.innerHTML = Array.from({ length: 14 }, (_, i) =>
    `<i style="--a:${i * 26}deg;--c:${['#ffc21a', '#2b6ff2', '#2fc38b', '#ff6b5b', '#8b6cf0'][i % 5]}"></i>`).join('');
  b.appendChild(d); setTimeout(() => d.remove(), 900);
}

/* Optional belt-and-braces for the integrator (see informe-c.md): if the
   shared userSaid() ever routes words here (it should not — this game has
   no #mic/#typeF of the shared talk UI), just count them, never judge. */
function fluencySaid(ns, how) {
  if (!FL || FL.done) return;
  if (how === 'voice' && ns && ns[0]) { FL.final += ' ' + ns.join(' '); flShowWords(); }
}
