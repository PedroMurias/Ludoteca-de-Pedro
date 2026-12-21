/* ===== SpeakUp! · Mejora 2026-12-21: Pronunciation Coach + Classroom Mode =====
   (c) Feedback per paraula + Mode Aula (pissarra)

   1) SpeakUpPron.analyse(expected, heardAlts)
      - Reutilitza norm() i lev() de core.js (mateixa tolerància que colorLine).
      - Retorna per paraula: ok / near (lev<=1, so semblant) / try (no escoltada).
      - NO és un fonema-ASR tipus ELSA: és feedback honest a nivell de paraula
        a partir de la transcripció del reconeixedor del navegador. Es diu així
        a la UI ("words I heard"), mai "pronunciation score" fonètic.
      - SpeakUpPron.render(host, expected, heardAlts, who): pinta xips,
        botó "Practise the orange words" que les diu a poc a poc, paraula a
        paraula (speak() existent), i botó per tornar-ho a dir sencer.
        Practicar NO dóna estrelles extra: només escoltar-se i repetir.

   2) Mode Aula (#classroom) — el buit de mercat que cap competidor cobreix bé:
      ELSA/Duolingo/Lingokids són 1 compte = 1 nen = 1 mòbil. Aquí: 1 pissarra,
      cap compte de menor, el mestre condueix, la classe respon a cor.
      - Frases grosses (clamp 34-64px), personatge gran, 🔊 Model / 🐢 Slow /
        🎙️ Listen to the class (reconeixedor existent, sense guardar res) /
        Següent frase. La transcripció només viu en memòria de la pantalla.
      - Llistes per món (w1 Pre A1-A1 / w3 A2), alineades amb les missions.
      - No escriu a S.done, no dóna estrelles: és pràctica col·lectiva, no
        avaluació individual. Això es diu a la pantalla del mestre.
   Privacitat: cap gravació nova, cap pujada, cap localStorage nou.
*/
'use strict';
window.SpeakUpPron = (function(){
  function analyse(expected, heardAlts){
    var heard = (heardAlts||[]).map(function(t){return norm(t).trim()}).filter(Boolean);
    var toks = new Set(); heard.forEach(function(t){t.split(' ').forEach(function(w){if(w)toks.add(w)})});
    var words = String(expected||'').replace(/…/g,' ').split(/\s+/).filter(Boolean);
    var items = words.map(function(w){
      var k = norm(w).trim();
      if(!k) return {w:w, s:'ok'};
      if(toks.has(k)) return {w:w, s:'ok'};
      var near=false; toks.forEach(function(t){ if(t.length>=3 && k.length>=3 && lev(t,k)<=1) near=true; });
      return {w:w, s: near?'near':'try'};
    });
    var ok = items.filter(function(i){return i.s==='ok'}).length;
    return {items:items, ok:ok, total:items.length, score: items.length? ok/items.length : 0,
            missed: items.filter(function(i){return i.s!=='ok'}).map(function(i){return i.w})};
  }
  function render(host, expected, heardAlts, who, onRetry){
    if(!host) return null;
    var r = analyse(expected, heardAlts);
    var box = document.createElement('div'); box.className='pronbox';
    box.setAttribute('role','group'); box.setAttribute('aria-label','Words I heard');
    var head = document.createElement('b'); head.className='pronhead';
    head.textContent = r.score>=0.99 ? '🌟 I heard every word!' : r.score>=0.6 ? '🎧 Words I heard — nearly there!' : '🎧 Words I heard — let\u2019s practise the orange ones!';
    box.appendChild(head);
    var line = document.createElement('p'); line.className='pronline';
    r.items.forEach(function(it){ var s=document.createElement('span'); s.className='pronw '+it.s; s.textContent=it.w; line.appendChild(s); line.appendChild(document.createTextNode(' ')); });
    box.appendChild(line);
    var note=document.createElement('small'); note.className='pronnote';
    note.textContent='Green = I heard it clearly · Orange = close, try again · Red = I didn\u2019t hear it. This checks words, not every sound.';
    box.appendChild(note);
    if(r.missed.length){
      var b=document.createElement('button'); b.type='button'; b.className='pronbtn';
      b.textContent='🐢 Practise: '+r.missed.join(' · ');
      b.onclick=async function(){ b.disabled=true; for(var i=0;i<r.missed.length;i++){ await speak(r.missed[i].replace(/[.!?,]/g,''), who||'arthur'); await new Promise(function(res){setTimeout(res,180)}); } b.disabled=false; };
      box.appendChild(b);
    }
    if(onRetry){ var rb=document.createElement('button'); rb.type='button'; rb.className='pronbtn retry'; rb.textContent='🎙️ Say the whole sentence again'; rb.onclick=onRetry; box.appendChild(rb); }
    host.appendChild(box); return r;
  }
  return {analyse:analyse, render:render};
})();

/* ---------- Classroom Mode (pissarra) ---------- */
var CLASS_PHRASES = {
  w1:[ 'Hello! My name is…','I like pizza.','I can play football.','This is my family.','I have got a dog.','It is sunny today.','Can I have some water, please?','I am happy today!' ],
  w3:[ 'Last weekend I went to the beach.','I would like a sandwich, please.','The elephant is bigger than the horse.','I have never been to London.','This summer I am going to visit my cousins.','My favourite subject is science because it is fun.','Excuse me, where is the museum?','I think reading is more interesting than gaming.' ]
};
var classIdx=0, classWho='arthur', classRec=null;
function startClassroom(){
  /* Same voice-queue cut as every other screen: entering Classroom Mode (or moving to the
     next phrase) kills any clip/TTS still pending from the previous screen, and stops a
     class recognizer left listening. speak() alone could not be trusted for this because
     fire-and-forget speaks on other screens are not chained. */
  if(typeof voiceStop==='function') voiceStop();
  if(classRec){ try{ classRec.stop(); }catch(e){} classRec=null; }
  var w = (typeof curWorld==='function' && curWorld() && curWorld().id==='w3') ? 'w3':'w1';
  var list = CLASS_PHRASES[w]; var phrase = list[classIdx % list.length];
  app.innerHTML = '<div class="frame page classroom">'
    + '<div class="hdr"><span class="abig">🖥️</span><h1 style="margin-right:auto">Classroom Mode <small class="wsub">Mode Aula · Tota la classe, una pissarra — sense comptes dels alumnes</small></h1><a class="btn g" href="#talk" id="classExit">Exit</a></div>'
    + '<div class="class-stage"><span class="lipbox class-bud">'+ (typeof lipImg==='function'? lipImg(classWho, null, 'fullav') : '') +'</span>'
    + '<p class="class-phrase" id="classPhrase">'+esc(phrase)+'</p>'
    + '<p class="class-heard" id="classHeard" aria-live="polite">Teacher: play the model, the class repeats together, then tap “Listen to the class”.</p>'
    + '<div class="class-actions">'
    + '<button class="btn" id="classModel">🔊 Model</button>'
    + '<button class="btn g" id="classSlow">🐢 Slow model</button>'
    + '<button class="btn b" id="classListen">🎙️ Listen to the class</button>'
    + '<button class="btn g" id="classNext">Next phrase ▶</button></div>'
    + '<div id="classPron"></div>'
    + '<p class="fl-note">Collective practice only: no stars, no individual record, nothing is saved or uploaded. El reconeixement de veu és el del navegador.</p></div></div>';
  document.getElementById('classModel').onclick=function(){ speak(phrase, classWho); };
  document.getElementById('classSlow').onclick=function(){ var was=slow; slow=true; speak(phrase, classWho).then(function(){ slow=was; }); };
  document.getElementById('classNext').onclick=function(){ classIdx++; classWho=Object.keys(BUD)[classIdx%4]; startClassroom(); };
  document.getElementById('classExit').onclick=function(){ if(typeof voiceStop==='function') voiceStop(); if(classRec){ try{ classRec.stop(); }catch(e){} classRec=null; } };
  document.getElementById('classListen').onclick=function(){
    var heardEl=document.getElementById('classHeard');
    var SRw = window.SpeechRecognition||window.webkitSpeechRecognition;
    if(!SRw){ heardEl.textContent='Speech recognition is not available in this browser (use Chrome/Edge). The class can still repeat after the model.'; return; }
    var rec; try{ rec=new SRw(); }catch(e){ heardEl.textContent='Microphone blocked. Check the browser permission and try again.'; return; }
    classRec=rec; rec.onend=function(){ if(classRec===rec) classRec=null; };
    rec.lang='en-GB'; rec.interimResults=false; rec.maxAlternatives=3;
    heardEl.textContent='🎙️ Listening… the whole class, say it together!';
    rec.onresult=function(ev){ var alts=[]; for(var i=0;i<ev.results[0].length;i++) alts.push(ev.results[0][i].transcript);
      heardEl.textContent='I heard: “'+alts[0]+'”';
      var host=document.getElementById('classPron'); if(host){ host.innerHTML=''; window.SpeakUpPron.render(host, phrase, alts, classWho, null); } };
    rec.onerror=function(){ heardEl.textContent='I didn\'t hear the class. Move closer to the microphone and try again.'; };
    try{ rec.start(); }catch(e){ heardEl.textContent='Microphone blocked. Check the browser permission and try again.'; }
  };
  speak(phrase, classWho);
}
window.startClassroom=startClassroom;
