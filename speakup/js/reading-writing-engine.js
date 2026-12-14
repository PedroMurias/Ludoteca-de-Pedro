/* ===== SpeakUp! · Reading & Writing engine (Bloque D) =====
   Minimal engine for the two new activities. It does NOT touch the mission
   flow: missions keep their steps, stars (missionStars) and voice share
   (voiceShare) exactly as they are. Reading/Writing are optional, ungraded
   extras opened from the stop screen (renderDetail in js/screens.js).

   It reuses the game's own helpers, in the game's style:
     modal(html,bind) and esc() and cap()  from js/core.js
     speak(text,who)                       from js/core.js (buddy voice)
     findMission(id)                       from js/core.js (buddy + title)
     shuffle()                             from js/core.js
     S / save()                            profile + persistence (guarded)
   Data comes from window.READWRITE (js/data/reading-writing.js).

   Load order (index.html): after js/engine.js, e.g. right after
   <script src="js/engine.js"></script> add
   <script src="js/reading-writing-engine.js"></script>
   and add the data file with the other data files (after js/data/teach.js). */

/* ---------- Friendly feedback (predefined, no marks, ever) ---------- */
const RWFB={
 great:['Fantastic writing! ⭐','Brilliant! ⭐','Super writing! ⭐'],
 empty:'Write something first! Even one short sentence is great. ✏️',
 capital:'Good writing! Remember: a sentence starts with a CAPITAL letter. Look at your first word and try again. 💪',
 stop:'Good writing! Your sentence needs a full stop ( . ) at the end. Add it and try again! 💪',
 key:w=>`Good try! Try to use this word too: “${w}”. You can do it! 💪`,
 readOk:['Great reading! ⭐','You read it all! ⭐'],
 readTry:'Not quite. Read the text again and try! 📖'};

/* ---------- Writing checker (gentle, automatic) ----------
   Criteria, in this order: capital letter at the start · key words present ·
   full stop at the end. Returns what is missing so the UI can give ONE
   friendly hint at a time, exactly like the speaking steps do. */
function rwNormText(t){return ' '+String(t||'').toLowerCase().replace(/[’‘`]/g,"'").replace(/[^a-z0-9' ]+/g,' ').replace(/\s+/g,' ').trim()+' '}
function rwEntryList(e){return Array.isArray(e)?e:[e]}
function rwEntryDone(entry,text){return rwEntryList(entry).some(a=>text.includes(' '+rwNormText(a).trim()+' '))}
function checkWriting(text,spec){
 const raw=String(text||'').trim();
 if(!raw)return{ok:false,empty:true,capital:false,fullStop:false,keysOk:false,got:0,need:0,missingKey:null};
 const firstLetter=(raw.match(/[A-Za-zÀ-Þ]/)||[''])[0];
 const capital=!!firstLetter&&firstLetter===firstLetter.toUpperCase()&&firstLetter!==firstLetter.toLowerCase();
 const fullStop=/[.!?]["'”’)]?\s*$/.test(raw);
 const entries=(spec&&spec.keywords)||[];
 const norm=rwNormText(raw);
 const need=(spec&&spec.need)||entries.length;
 let got=0,missingKey=null;
 for(const e of entries){if(rwEntryDone(e,norm))got++;else if(missingKey===null)missingKey=cap(rwEntryList(e)[0])}
 const keysOk=got>=need;
 return{ok:capital&&fullStop&&keysOk,empty:false,capital,fullStop,keysOk,got,need,missingKey}}
function rwFeedback(r){if(r.empty)return RWFB.empty;if(r.ok)return pick(RWFB.great);
 if(!r.capital)return RWFB.capital;if(!r.fullStop)return RWFB.stop;if(!r.keysOk)return RWFB.key(r.missingKey||'');return RWFB.great[0]}

/* ---------- Optional progress (no stars, no marks) ---------- */
function rwMarkDone(id,kind){try{if(typeof S==='undefined'||!S)return;S.rw=S.rw||{};S.rw[id+':'+kind]=1;if(typeof save==='function')save()}catch(e){}}
function rwBuddy(id){try{const f=typeof findMission==='function'?findMission(id):null;return f?f.m.bud:'arthur'}catch(e){return'arthur'}}
function rwSay(t,id){try{if(typeof speak==='function')speak(t,rwBuddy(id))}catch(e){}}

/* ---------- Reading ----------
   Text stays VISIBLE (unlike the 'listen' steps, which hide the transcript):
   the child reads, then answers the 2 questions. One gentle retry per
   question, then the answer is shown — the same rhythm as listenPick(). */
function openReading(id){
 const d=(window.READWRITE||{})[id];if(!d||!d.reading)return;
 const r=d.reading,bud=rwBuddy(id);let qi=0,tries=0;
 modal(`<h2>📖 ${esc(r.title)}</h2>
  <p class="rwtext" style="margin:0;font-weight:800;font-size:19px;line-height:1.5;text-align:left">${esc(r.text)}</p>
  <button class="btn b" data-listen style="min-height:46px;font-size:17px">🔊 Listen</button>
  <div class="rwq" style="display:grid;gap:10px;width:100%"></div>
  <div class="rwfb" aria-live="polite" style="min-height:24px;font-weight:900"></div>
  <button class="btn g" data-x>Close</button>`,(m,close)=>{
  m.querySelector('[data-x]').onclick=close;
  m.querySelector('[data-listen]').onclick=()=>rwSay(r.text,id);
  const box=m.querySelector('.rwq'),fb=m.querySelector('.rwfb');
  const ask=()=>{tries=0;const q=r.questions[qi];if(!q){box.innerHTML='';fb.textContent=pick(RWFB.readOk);rwMarkDone(id,'reading');rwSay(fb.textContent,id);return}
   const ord=shuffle(q.opts.map((_,i)=>i));
   box.innerHTML=`<b style="font-size:19px">${esc(q.q)}</b><div class="opts">${ord.map(i=>`<button data-i="${i}">${esc(q.opts[i])}</button>`).join('')}</div>`;
   for(const b of box.querySelectorAll('.opts button'))b.onclick=()=>{const real=+b.dataset.i;
    if(real===q.a){b.classList.add('ok');fb.textContent='';setTimeout(()=>{qi++;ask()},450)}
    else{b.classList.add('no');tries++;
     if(tries>=2){box.querySelectorAll('.opts button').forEach(x=>{if(+x.dataset.i===q.a)x.classList.add('ok')});fb.textContent='';setTimeout(()=>{qi++;ask()},1100)}
     else fb.textContent=RWFB.readTry}}};
  ask()})}

/* ---------- Writing ----------
   The prompt is a task, never a model sentence to copy (no `m:` field here,
   on purpose). The key words are shown as chips; tapping one hears it.
   Checking is automatic and kind: one hint at a time, unlimited tries,
   and success is celebrated — there is no number and no mark. */
function openWriting(id){
 const d=(window.READWRITE||{})[id];if(!d||!d.writing)return;
 const w=d.writing;
 const chips=[...new Set(w.keywords.flatMap(e=>rwEntryList(e)))];
 modal(`<h2>✏️ Writing</h2>
  <p style="margin:0;font-weight:800;font-size:19px">${esc(w.prompt)}</p>
  <div class="words" style="justify-content:center">${chips.map(c=>`<button type="button" data-w="${esc(c)}">🔊 ${esc(c)}</button>`).join('')}</div>
  <textarea id="rwText" rows="3" autocomplete="off" placeholder="Write here…"
   style="width:100%;border-radius:16px;border:2px solid #dbe7fa;padding:12px 16px;font:800 19px Nunito;color:var(--ink)"></textarea>
  <div class="rwfb" aria-live="polite" style="min-height:24px;font-weight:900"></div>
  <div style="display:flex;gap:10px;flex-wrap:wrap;justify-content:center">
   <button class="btn" data-check>Check ✓</button>
   <button class="btn g" data-x>Close</button></div>`,(m,close)=>{
  m.querySelector('[data-x]').onclick=close;
  for(const b of m.querySelectorAll('.words [data-w]'))b.onclick=()=>rwSay(b.dataset.w,id);
  const ta=m.querySelector('#rwText'),fb=m.querySelector('.rwfb');ta.focus();
  m.querySelector('[data-check]').onclick=()=>{const r=checkWriting(ta.value,w);fb.textContent=rwFeedback(r);
   if(r.ok){rwMarkDone(id,'writing');rwSay(fb.textContent,id)}}})}
