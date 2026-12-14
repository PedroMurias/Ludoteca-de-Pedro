/* ===== SpeakUp! reactions.js (Bloque B2) — no more single fixed phrases =====
   Load AFTER core.js (uses pick() from core.js) and BEFORE engine.js / talk.js.
   See informe-a-b.md for the exact call sites to swap.

   Today the game already varies praise a little — engine.js line 3:
       const PRAISE=['Great job!','Brilliant!','Well done!','Super!',
                     'Fantastic!','Excellent!','Spot on!'];
   — but almost everything else is ONE hard-coded sentence said the same way
   every time ('Try again!', 'Almost! Look at the orange words and try again.',
   "It was great to talk to you, …! Bye!", the four fixed call greetings in
   talk.js startCall(), the GREET table in vocab.js, …).

   This file provides drop-in variant banks, generic + per character:
     SpeakUpReact.line('praise'|'encourage'|'greeting'|'goodbye', who, name?)
   - 'praise'    : the child got it right
   - 'encourage' : the child got it wrong / must retry (kind, never negative)
   - 'greeting'  : start of a call / chat. '{n}' is replaced by the child's
                   name, following the convention GREET in vocab.js already uses.
   - 'goodbye'   : end of a call / chat ('{n}' works here too)
   It never repeats the same line twice in a row for the same kind+character.
   SpeakUpReact.PRAISE is a ready-made replacement array for engine.js PRAISE,
   so every existing pick(PRAISE) call site is varied with a one-line change.
   All lines are plain sentences with no {} placeholders except {n}, so they
   are safe for botSay()/speak() and — importantly — for the recorded-voice
   lookup in core.js clipsFor(): unknown lines simply fall back to the device
   voice, exactly like any other unrecorded sentence today. */
(function () {
  'use strict';

  var BANK = {
    praise: {
      generic: ['Great job!', 'Brilliant!', 'Well done!', 'Super!', 'Fantastic!',
        'Excellent!', 'Spot on!', 'Yes, that\'s it!', 'You did it!', 'Amazing!',
        'Wonderful!', 'Perfect!', 'That was great speaking!', 'I\'m proud of you!',
        'Wow, listen to you!', 'Superstar!', 'That\'s the way!', 'Lovely English!'],
      arthur: ['Brilliant! You sound like a real traveller!', 'Great job, explorer!',
        'Excellent! That\'s how you do it in English!', 'Spot on! High five!'],
      emma: ['Yay! That was lovely!', 'Well done, superstar!', 'I knew you could do it!',
        'Fantastic! I\'m so happy!', 'Yes! Great speaking, my friend!'],
      ben: ['Yummy English! Well done!', 'Brilliant! That deserves a cookie!',
        'Great job! Chef\'s kiss!', 'Super! You nailed it!'],
      lily: ['Wow! Like a bird learning to fly!', 'Wonderful! The forest is clapping!',
        'Excellent! You did it!', 'Amazing! What a discovery!']
    },
    encourage: {
      generic: ['Almost! Look at the orange words and try again.', 'Good try! Have another go!',
        'Nearly! Listen once more and try again.', 'Don\'t worry! Try again, a bit slower.',
        'That was close! One more try!', 'Good effort! Let\'s try that again.',
        'Oops! Nearly. You can do it!', 'Keep going! Try once more.',
        'Hmm, not quite. Listen and try again!', 'Brave try! Again, together this time.'],
      arthur: ['Explorers always try again! Go on!', 'Almost, traveller! One more try!',
        'Good try! Every explorer makes mistakes. Again!'],
      emma: ['Don\'t worry, I\'m here! Try again.', 'Nearly, my friend! Once more!',
        'Good try! Friends help each other. Listen and try again.'],
      ben: ['Oops! Even chefs burn the first pancake. Try again!', 'Nearly! One more bite… I mean, one more try!',
        'Good try! Let\'s cook that sentence again.'],
      lily: ['Even little birds fall the first time. Try again!', 'Almost! Listen to the sounds and try again.',
        'Good try! The forest believes in you. Once more!']
    },
    greeting: {
      generic: ['Hi {n}! Great to see you!', 'Hello {n}! I\'m happy you called!',
        'Hey {n}! Ready to talk?', 'Hi {n}! What a nice surprise!'],
      arthur: ['Hi {n}! Great to see you!', 'Hello {n}! Ready for a new adventure?',
        'Hey {n}! I\'ve got so many questions for you!', 'Hi {n}! Traveller to traveller: hello!'],
      emma: ['Hello {n}! I\'m so happy you called!', 'Hi {n}! I missed you!',
        'Hello, hello, {n}! How are you today?', 'Hi {n}! Tell me everything!'],
      ben: ['Hey {n}! I was just eating a sandwich.', 'Hi {n}! You caught me in the kitchen!',
        'Hello {n}! Hungry for English today?', 'Hey {n}! Come in, come in!'],
      lily: ['Hi {n}! I\'m in the forest right now!', 'Hello {n}! Listen… can you hear the birds?',
        'Hi {n}! I found something amazing today!', 'Hello {n}! Welcome to my forest!']
    },
    goodbye: {
      generic: ['It was great to talk to you, {n}! Bye!', 'Great talking to you, {n}! See you soon!',
        'I had so much fun, {n}! Bye for now!', 'See you next time, {n}! Keep speaking English!',
        'Bye, {n}! You did great today!'],
      arthur: ['It was great to talk to you, {n}! See you on the next adventure!',
        'Bye, {n}! Keep exploring!', 'Safe travels, {n}! Bye!'],
      emma: ['Bye, {n}! I\'m already missing you!', 'See you soon, {n}! Hugs!',
        'It was lovely to talk to you, {n}! Bye!'],
      ben: ['Bye, {n}! Time for my snack now!', 'See you, {n}! Next time, bring a recipe!',
        'Great chat, {n}! Bye for now!'],
      lily: ['Bye, {n}! The forest says goodbye too!', 'See you, {n}! Say hello to the birds for me!',
        'Bye for now, {n}! What a lovely chat!']
    }
  };

  var lastLine = {}; // kind|who -> last line used, to avoid immediate repeats
  function choose(a) {
    if (!a || !a.length) return '';
    if (a.length === 1) return a[0];
    try { if (typeof pick === 'function') { var v = pick(a); if (a.length > 2 && v === choose._l) v = pick(a); choose._l = v; return v; } } catch (e) {}
    return a[Math.floor(Math.random() * a.length)];
  }
  function line(kind, who, name) {
    var bank = BANK[kind]; if (!bank) return '';
    who = String(who || '').toLowerCase();
    /* ~40% character-flavoured line, ~60% generic: variety without losing the character */
    var pool = (bank[who] && bank[who].length && Math.random() < .4) ? bank[who] : bank.generic;
    var key = kind + '|' + who, out = choose(pool), guard = 0;
    while (out && out === lastLine[key] && pool.length > 1 && guard++ < 4) out = choose(pool);
    lastLine[key] = out;
    return String(out).replace('{n}', name || 'friend');
  }

  window.SpeakUpReact = {
    BANK: BANK,
    line: line,
    /* drop-in replacement for engine.js: const PRAISE=[…] */
    PRAISE: BANK.praise.generic.slice(),
    praiseFor: function (who) { return (BANK.praise[who] || []).concat(BANK.praise.generic); },
    encourageFor: function (who) { return (BANK.encourage[who] || []).concat(BANK.encourage.generic); }
  };
})();
