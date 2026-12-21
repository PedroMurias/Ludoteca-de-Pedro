/* ===== SpeakUp! talking modes: lip-sync, video call, speaking gym, balloon race, would you rather, 20 questions ===== */

/* ---------- Lip-sync: closed / half / open mouth while a character speaks ---------- */
const LIPF=k=>[`img/${k}_m0.webp`,`img/${k}_m1.webp`,`img/${k}_talk.webp`];
for(const k of Object.keys(BUD))for(const s of LIPF(k)){const i=new Image();i.src=s}
let lipT=null,lipWho=null;
function lips(who,on){clearInterval(lipT);
 for(const el of document.querySelectorAll('img[data-lip]')){if(!on||el.dataset.lip!=who){if(el.dataset.rest)el.src=el.dataset.rest;el.closest('.lipbox')?.classList.remove('speaking')}}
 if(!on)return;lipWho=who;const imgs=[...document.querySelectorAll(`img[data-lip="${who}"]`)];if(!imgs.length)return;
 for(const el of imgs)el.closest('.lipbox')?.classList.add('speaking');
 const seq=[1,0,2,1,0,1,2,0,1,1,0,2];let n=Math.floor(Math.random()*seq.length);
 lipT=setInterval(()=>{const lv=window.lipLevel&&lipLevel();let f;if(lv!=null)f=lv<.06?0:lv<.22?1:2;else{lipK=(lipK||0)+1;if(lipK%2)n=(n+1+(Math.random()<.3?1:0))%seq.length;f=seq[n]}for(const el of imgs){const fr=el.dataset.frames?el.dataset.frames.split(','):LIPF(who);if(!el.src.endsWith(fr[f]))el.src=fr[f]}},68)}
let lipK=0;
setInterval(()=>{for(const el of document.querySelectorAll('img[data-blink]')){if(el.closest('.speaking'))continue;const r=el.src;el.src=el.dataset.blink;setTimeout(()=>{if(!el.closest('.speaking'))el.src=el.dataset.rest},150)}},3800);
const CALLF=k=>[`img/${k}_call.webp`,`img/${k}_c1.webp`,`img/${k}_c2.webp`];for(const k of Object.keys(BUD))for(const s of CALLF(k).concat(`img/${k}_cb.webp`)){const i=new Image();i.src=s}
const lipImg=(k,rest,cls='fullav')=>`<img class="${cls}" data-lip="${k}" data-rest="${rest||IMG[k].idle}" src="${rest||IMG[k].idle}" alt="${BUD[k].name}">`;

/* ---------- Word-by-word colour feedback (green = said, orange = try again) ---------- */
function colorLine(line,ns){const words=line.split(/\s+/);const toks=new Set(ns.flatMap(t=>t.trim().split(' ')));
 let ok=0;const html=words.map(w=>{const k=norm(w).trim();const hit=!k||toks.has(k)||[...toks].some(t=>t.length>=4&&lev(t,k)<=1);if(hit)ok++;return `<span class="${hit?'wg':'wo'}">${esc(w)}</span>`}).join(' ');
 return{html,score:ok/words.length}}

/* ---------- Talk hub ---------- */
function renderTalk(){const a2=curWorld().id=='w3';
 app.innerHTML=`<div class="frame page talkhub"><div class="hdr"><span class="abig">🎙️</span><h1 style="margin-right:auto">Let's talk!<small class="wsub">Choose how you want to practise speaking today</small></h1></div>
 <h2 class="sec">📞 Video call a friend</h2>
 <div class="callers">${Object.keys(BUD).map(k=>`<a class="caller" href="#call/${k}"><span class="lipbox"><img src="img/${k}_call.webp" alt=""></span><b>${BUD[k].name}</b><small>${BUD[k].topic}</small><i>📞 Call</i></a>`).join('')}</div>
 <h2 class="sec">🎮 Speaking games</h2>
 <div class="games">
  <a class="gcard" href="#gym" style="--c:#2fc38b"><span class="gimg"><img src="img/arthur_call.webp" alt=""><em>🏋️</em></span><b>Speaking gym</b><small>Quick workout: say phrases and words. Every word is coloured green when you say it well.</small></a>
  <a class="gcard" href="#fluency" style="--c:#ff9f1a"><span class="gimg"><img src="img/emma_call.webp" alt=""><em>⏱️</em></span><b>1-Minute Talk</b><small>One topic, one minute: talk and talk! Beat your own word record.</small></a>
  <a class="gcard" href="#balloon" style="--c:#2b6ff2"><span class="gimg">${BALLOON}</span><b>Balloon race</b><small>Say the words to fly the balloon to the island. Beat your own time!</small></a>
  <a class="gcard" href="#guess" style="--c:#ff9f1a"><span class="gimg"><img src="img/lily_call.webp" alt=""><em>🕵️</em></span><b>20 questions</b><small>Lily thinks of an animal. Ask yes/no questions and guess it!</small></a>
  <a class="gcard" href="#wyr" style="--c:#8b6cf0"><span class="gimg"><img src="img/emma_call.webp" alt=""><em>🤔</em></span><b>Would you rather…?</b><small>Choose and explain why. ${a2?'Great for 6º!':'Use "because"!'}</small></a>
  <a class="gcard" href="#chat" style="--c:#ff6b5b"><span class="gimg"><img src="img/ben_call.webp" alt=""><em>💬</em></span><b>Free chat</b><small>Chat with your favourite friend with picture ideas.</small></a>
 </div></div>`}

/* ---------- Video call ---------- */
const CALLQ={
 arthur:[{q:'What did you do last weekend?',s:'pastverbs',open:3,ok:'You {x}? Sounds fun!',ok2:'Sounds like a great weekend!',me:'I went to the cinema with my cousins.',h:'Last weekend I…'},
  {q:'Have you ever been to another country?',re:/\b(yes|no|never|i've|i have|i went|once|twice)\b/,ok:'Cool! Travelling is amazing.',me:"I've been to France twice.",h:"Yes, I've been to… / No, I haven't."},
  {q:"What's your favourite subject at school? Why?",s:'subjects',ok:'{X}! Good choice.',me:'I love science because we do experiments.',h:'My favourite subject is… because…'},
  {q:'What do you want to be when you grow up?',s:'jobs',open:3,ok:'{A} {x}? Brilliant!',ok2:'What a great dream!',me:'I want to be a pilot!',h:'I want to be a…'},
  {q:'What will you do this summer?',re:/\b(i'll|i will|going to|want to|i'd like|maybe|might)\b/,open:3,ok:'That sounds fantastic!',me:"I'm going to visit my granny in Scotland.",h:"This summer I'm going to…"},
  {q:"What gadget can't you live without?",s:'gadgets',ok:'Your {x}? I understand!',me:'My headphones! I listen to music every day.',h:"I can't live without my…"}],
 emma:[{q:'How do you feel today?',s:'feelings',ok:'{X}? Thanks for telling me!',me:"I'm a bit tired, but happy!",h:"I feel… / I'm…"},
  {q:'Who is your best friend? What is he or she like?',open:3,ok:'Your friend sounds really nice!',me:'My best friend is Lily. She is funny and kind.',h:'My best friend is… He/She is…'},
  {q:'What do you usually do after school?',open:3,ok:"That's a busy afternoon!",me:'I usually do my homework and then I play football.',h:'After school I usually…'},
  {q:'Which club would you like to join?',s:'clubs',ok:'The {x}? Me too!',me:"I'd like to join the drama club.",h:"I'd like to join the…"},
  {q:"What's the best film you've ever seen?",open:2,ok:'Ooh, I want to watch it!',me:'The best film I have ever seen is Coco.',h:"The best film I've ever seen is…"}],
 ben:[{q:'What did you have for dinner yesterday?',s:'food2',ok:'{X}? Yum!',me:'I had pasta and a yoghurt.',h:'I had… for dinner.'},
  {q:'Can you cook? What can you make?',re:/\b(yes|no|can|can't|cannot|a little|make|cook)\b/,ok:"Cooking is so much fun!",me:'Yes! I can make pancakes.',h:'Yes, I can make… / No, I can\'t.'},
  {q:'Do you prefer shopping online or in a shop?',re:/\b(online|shop|shops|store|both|internet)\b/,ok:'I agree with you!',me:'I prefer shops, because I can see things.',h:'I prefer… because…'},
  {q:"What's your favourite gadget?",s:'gadgets',ok:'A {x}! Great gadget.',me:'My games console!',h:'My favourite gadget is my…'},
  {q:"What's the most delicious thing you've ever eaten?",s:'food2',open:3,ok:'Mmm! Now I\'m hungry!',me:"The most delicious thing I've ever eaten is my granny's paella.",h:"The most delicious thing I've ever eaten is…"}],
 lily:[{q:'Have you ever been camping?',re:/\b(yes|no|never|i've|i have|once)\b/,ok:'Camping is the best adventure!',me:"Yes, I've been camping in the Pyrenees.",h:"Yes, I have. / No, I've never…"},
  {q:"What's the most amazing animal you've ever seen?",s:'animals',ok:'{A} {x}? Wow!',me:"I've seen a dolphin in the sea!",h:"I've seen a…"},
  {q:'Would you like to live in the mountains or by the sea?',re:/\b(mountains?|sea|beach|both|city)\b/,ok:'Good choice!',me:"I'd like to live by the sea.",h:"I'd like to live…"},
  {q:"What's the weather like today?",s:'weather',ok:'Oh, it\'s {x} today!',me:"Here it's sunny and warm.",h:"Today it's…"},
  {q:"Tell me about an adventure you've had.",open:4,ok:'What an adventure!',me:'Once, I got lost in a forest with my dad!',h:'Once, I…'}]};
let ccOn=true,callTimer=null;
function startCall(k){const lv=curWorld().id=='w3'?'a2':'a1';const qs=lv=='a2'?CALLQ[k]:Q[k];
 T={mission:null,call:1,bud:k,qs:shuffle(qs).slice(0,5),qi:0,n:0,last:'',spoke:0,turns:0,t0:Date.now()};
 app.innerHTML=`<div class="callscr">
 <div class="cvideo lipbox" id="cface"><img class="cimg" data-lip="${k}" data-frames="${CALLF(k).join(',')}" data-rest="img/${k}_call.webp" data-blink="img/${k}_cb.webp" src="img/${k}_call.webp" alt="${BUD[k].name}">
  <div class="ctop"><span class="live">● LIVE</span><b>${BUD[k].name}</b><span id="ctime">0:00</span></div>
  <div class="cself">${pav(S,'pav')}<span>${esc(S.name)}</span></div>
  <div class="ccap" id="ccap" ${ccOn?'':'hidden'}></div></div>
 <div class="chips" id="chips"></div>
 <div class="cbar"><button id="cc" class="cbtn ${ccOn?'on':''}" aria-label="Captions"><b>CC</b><small>Captions</small></button><button id="hint" class="cbtn" aria-label="Help"><b>💡</b><small>Help</small></button>
  <div class="micwrap">${RAYS}<button class="mic" id="mic" data-s="ready" aria-label="Tap to speak">${MIC}<span class="lab" id="mst">Tap to speak</span></button></div>
  <button id="again" class="cbtn" aria-label="Listen again"><b>🔊</b><small>Again</small></button><button id="end" class="cbtn red" aria-label="Hang up"><b>📞</b><small>Hang up</small></button></div>
 <form class="type" id="typeF"><input id="typeIn" autocomplete="off" placeholder="Type your answer…" aria-label="Type your answer"><button class="btn b">Send</button></form>
 <div id="log" hidden></div><div class="note" id="mhint"></div></div>`;
 document.body.classList.add('playing');
 document.getElementById('mic').onclick=startListen;
 document.getElementById('cc').onclick=e=>{ccOn=!ccOn;e.currentTarget.classList.toggle('on',ccOn);document.getElementById('ccap').hidden=!ccOn};
 document.getElementById('again').onclick=()=>{if(T&&T.last)speak(T.last,T.bud)};
 document.getElementById('typeF').onsubmit=e=>{e.preventDefault();const i=document.getElementById('typeIn');const v=i.value.trim();if(!v)return;if(micState=='speaking')voiceStop();if(micState=='processing')setMic('ready');i.value='';userSaid([v],'type')};
 document.getElementById('hint').onclick=()=>{const q=T.qs[T.qi];if(q){chips([q.h]);caption(q.h,'hint')}};
 document.getElementById('end').onclick=()=>endCall(true);
 clearInterval(callTimer);callTimer=setInterval(()=>{const s=Math.floor((Date.now()-T.t0)/1000),e=document.getElementById('ctime');if(e)e.textContent=Math.floor(s/60)+':'+String(s%60).padStart(2,'0');else clearInterval(callTimer)},1000);
 updMicHint();
 const hi=(window.SpeakUpReact&&Math.random()<.5)?SpeakUpReact.line('greeting',k,S.name):{arthur:`Hi ${S.name}! Great to see you!`,emma:`Hello ${S.name}! I'm so happy you called!`,ben:`Hey ${S.name}! I was just eating a sandwich.`,lily:`Hi ${S.name}! I'm in the forest right now!`}[k];
 botSay(hi).then(async()=>{if(!T)return;const r=window.SpeakUpMemory?SpeakUpMemory.recallLine(k):'';if(r)await botSay(r);if(T)botSay(T.qs[0].q)})}
function caption(t,cls){const c=document.getElementById('ccap');if(c){c.className='ccap '+(cls||'');c.textContent=t}}
function callTurn(ns){const q=T.qs[T.qi];let hit=null;for(const x of ns){hit=test(q,x);if(hit)break}
 if(!hit){if(!T.retry){T.retry=1;chips([q.h]);botSay(offTopic(q,ns)+' '+q.q);return}
  T.retry=0;T.qi++;const end=T.qi>=T.qs.length;botSay(`Let me help you. You can say: “${q.h}” Like me: ${q.me}`).then(()=>{if(!T)return;if(end)botSay(window.SpeakUpReact?SpeakUpReact.line('goodbye',T.bud,S.name):`It was great to talk to you, ${S.name}! Bye!`).then(()=>T&&endCall(false));else botSay(T.qs[T.qi].q)});return}
 const rc=recast(ns[0].trim());if(rc)addWords(rc.learn);
 T.retry=0;T.n++;reward(T.n%3==0?1:0,6);
 const r=(rc?rc.say+' ':'')+fill(hit.x?q.ok:(q.ok2||q.ok),hit.x)+' '+q.me;
 T.qi++;if(T.qi>=T.qs.length){botSay(r+' '+(window.SpeakUpReact?SpeakUpReact.line('goodbye',T.bud,S.name):`It was great to talk to you, ${S.name}! Bye!`)).then(()=>T&&endCall(false));return}
 botSay(r).then(()=>T&&botSay(T.qs[T.qi].q))}
function endCall(early){clearInterval(callTimer);voiceStop();if(micState=='listening')stopListen();lips(null,false);
 const log=document.getElementById('log');const lines=log?[...log.querySelectorAll('.msg')].map(m=>({you:m.classList.contains('you'),t:m.querySelector('span').textContent})):[];
 const n=T?T.n:0,k=T?T.bud:'arthur',secs=T?Math.floor((Date.now()-T.t0)/1000):0;T=null;document.body.classList.remove('playing');micState='ready';
 app.innerHTML=`<div class="frame page transcript"><div class="hdr"><span class="abig">📞</span><h1 style="margin-right:auto">Call with ${BUD[k].name}<small class="wsub">${Math.floor(secs/60)} min ${secs%60} s · You answered ${n} question${n==1?'':'s'}</small></h1></div>
 <p class="lead">${n>=4?'Fantastic call! 🌟':'Good job! Call again to answer more questions.'} Read the call again and listen to any sentence:</p>
 <div class="tlines">${lines.map(l=>`<div class="tl ${l.you?'you':''}"><b>${l.you?esc(S.name):BUD[k].name}</b><span>${esc(l.t)}</span>${l.you?'':`<button data-t="${esc(l.t)}" aria-label="Listen">${SPK}</button>`}</div>`).join('')||'<p>No messages.</p>'}</div>
 <div style="display:flex;gap:12px;flex-wrap:wrap;margin-top:14px"><a class="btn" href="#call/${k}">📞 Call again</a><a class="btn g" href="#talk">More ways to talk</a></div></div>`;
 for(const b of app.querySelectorAll('[data-t]'))b.onclick=()=>speak(b.dataset.t,k)}

/* ---------- Speaking gym ---------- */
function startGym(){const w=curWorld();const phr=[...new Set((S.words.length>=3?S.words:w.missions.flatMap(m=>m.learn)).filter(x=>!/…/.test(x)&&x.split(' ').length>=2))];
 const wordsW=[...new Set(w.missions.flatMap(m=>m.steps.flatMap(s=>s.set||s.cards||[])))].filter(x=>VIMG.has(x));
 const weak=Object.keys(S.weak||{}).filter(x=>VIMG.has(x));const missing=wordsW.filter(x=>!(S.stickers||{})[x]);
 const pw=shuffle([...weak,...missing,...wordsW]).filter((x,i,a)=>a.indexOf(x)==i).slice(0,4);
 const ph=shuffle(phr.length?phr:["Can I help you?","What's it for?","Have you ever been camping?"]).slice(0,4);
 const items=[];for(let i=0;i<4;i++){if(ph[i])items.push({t:'say',x:ph[i]});if(pw[i])items.push({t:'pic',x:pw[i]})}
 T={mission:null,gym:1,bud:'arthur',items,i:0,good:0,tries:0,last:'',spoke:0,turns:0};
 app.innerHTML=`<div class="frame page gym"><div class="hdr"><span class="abig">🏋️</span><h1 style="margin-right:auto">Speaking gym<small class="wsub" id="gstep"></small></h1><button class="btn g" id="end">Stop</button></div>
 <div class="gbar"><i id="gprog"></i></div>
 <div class="gmain"><div class="gcoach lipbox">${lipImg('arthur')}</div><div class="gcard2" id="gcard"></div></div>
 <div class="ctrl"><div class="chips" id="chips"></div><div class="micwrap">${RAYS}<button class="mic" id="mic" data-s="ready" aria-label="Tap to speak">${MIC}<span class="lab" id="mst">Tap to speak</span></button></div><div class="note" id="mhint"></div>
 <form class="type" id="typeF"><input id="typeIn" autocomplete="off" placeholder="Or type…" aria-label="Type"><button class="btn b">Send</button></form><div id="log" hidden></div></div></div>`;
 document.body.classList.add('playing');document.getElementById('mic').onclick=startListen;document.getElementById('end').onclick=()=>{T=null;document.body.classList.remove('playing');location.hash='talk'};
 document.getElementById('typeF').onsubmit=e=>{e.preventDefault();const i=document.getElementById('typeIn');const v=i.value.trim();if(!v)return;i.value='';userSaid([v],'type')};updMicHint();gymItem()}
function gymItem(){if(!T||!T.gym)return;const it=T.items[T.i];if(!it){gymEnd();return}T.tries=0;
 document.getElementById('gstep').textContent=`Exercise ${T.i+1} of ${T.items.length}`;document.getElementById('gprog').style.width=(T.i/T.items.length*100)+'%';
 const c=document.getElementById('gcard');
 if(it.t=='say'){c.innerHTML=`<p class="gq">Listen and say:</p><p class="gline" id="gline">${esc(it.x)}</p><button class="seeall" id="gl">${SPK} Listen again</button>`;document.getElementById('gl').onclick=()=>speak(it.x,'arthur');botSay(it.x)}
 else{c.innerHTML=`<p class="gq">What is it? Say the word!</p>${vcard(it.x,{nolabel:true,big:true})}<p class="gline" id="gline"></p>`;botSay(pick(["What's this?","What can you see?"]))}}
function gymSaid(ns,how){const it=T.items[T.i];const l=document.getElementById('gline');
 if(it.t=='say'){const r=colorLine(it.x,ns);l.innerHTML=r.html;const ok=r.score>=.75;
  if(ok||T.tries>=1){if(ok&&how=='voice'){T.good++;burst2()}T.i++;const saidByVoice=how=='voice';botSay(ok?(how=='voice'?pick(PRAISE):'Good writing! ✏️ Say it out loud next time for speaking points.'):'Good try! Next one.').then(()=>{if(!T)return;if(!(saidByVoice&&shadowOffer(it.x,'arthur',document.getElementById('gcard'),()=>T&&gymItem())))setTimeout(gymItem,500)})}else{T.tries++;botSay(window.SpeakUpReact?SpeakUpReact.line('encourage',T.bud):'Almost! Look at the orange words and try again.')}}
 else{const w=it.x,forms=[w,plural(w)].concat((typeof ALIAS!='undefined'&&ALIAS[w])||[]);const ok=ns.some(t=>forms.some(f=>t.includes(' '+f+' ')));
  if(ok){if(how=='voice'){T.good++;burst2()}l.innerHTML=`<span class="wg">${esc(vlabel(w))}</span>`;if(S.weak)delete S.weak[w];T.i++;const saidByVoice=how=='voice';botSay(how=='voice'?`${window.SpeakUpReact?SpeakUpReact.line('praise',T.bud):'Yes!'} It's ${aOrAn(vlabel(w))}!`:`Good writing! ✏️ It is ${aOrAn(vlabel(w))}.`).then(()=>{if(!T)return;if(!(saidByVoice&&shadowOffer(vlabel(w),'arthur',document.getElementById('gcard'),()=>T&&gymItem())))setTimeout(gymItem,400)})}
  else if(T.tries>=1){S.weak=S.weak||{};S.weak[w]=(S.weak[w]||0)+1;save();l.innerHTML=`<span class="wo">${esc(vlabel(w))}</span>`;T.i++;botSay(`It's ${aOrAn(vlabel(w))}. Say it next time!`).then(()=>T&&setTimeout(gymItem,500))}
  else{T.tries++;l.innerHTML=`<span class="wo">${esc(vlabel(w)[0])}…</span>`;botSay((window.SpeakUpReact?SpeakUpReact.line('encourage',T.bud):'Try again!')+' Look at the first letter.')}}}
function gymEnd(){const g=T.good,n=T.items.length;T=null;document.body.classList.remove('playing');reward(g>=n-1?3:g>=n/2?2:1,g*4);
 app.innerHTML=`<section class="frame win"><div class="hero2">${full('arthur','win')}</div><div class="col"><div class="bigstars">${starsRow(g>=n-1?3:g>=n/2?2:1)}</div><h1>WORKOUT DONE!</h1><p class="sub">You said ${g} of ${n} perfectly. +${g*4} XP</p><div style="display:flex;gap:14px;flex-wrap:wrap;justify-content:center"><a class="btn" href="#gym">Again</a><a class="btn g" href="#talk">More games</a></div></div></section>`;speak(window.SpeakUpReact?SpeakUpReact.line('praise','arthur')+' Great workout!':'Great workout!','arthur')}
function burst2(){const b=document.querySelector('.gcard2,.bstage');if(!b)return;const d=document.createElement('div');d.className='burst';d.innerHTML=Array.from({length:14},(_,i)=>`<i style="--a:${i*26}deg;--c:${['#ffc21a','#2b6ff2','#2fc38b','#ff6b5b','#8b6cf0'][i%5]}"></i>`).join('');b.appendChild(d);setTimeout(()=>d.remove(),900)}

/* ---------- Balloon race (voice-controlled) ---------- */
const BALLOON=`<svg viewBox="0 0 120 170" class="bln"><defs><clipPath id="bc"><path d="M60 4C28 4 8 30 8 58c0 30 26 52 40 66h24c14-14 40-36 40-66C112 30 92 4 60 4z"/></clipPath></defs><g clip-path="url(#bc)"><rect width="120" height="130" fill="#ff6b5b"/><rect x="24" width="18" height="130" fill="#ffc21a"/><rect x="60" width="18" height="130" fill="#2b6ff2"/><rect x="96" width="18" height="130" fill="#2fc38b"/></g><path d="M60 4C28 4 8 30 8 58c0 30 26 52 40 66h24c14-14 40-36 40-66C112 30 92 4 60 4z" fill="none" stroke="#13254a" stroke-width="4"/><path d="M48 124l-4 22M72 124l4 22" stroke="#7a4a1e" stroke-width="3"/><rect x="40" y="144" width="40" height="22" rx="5" fill="#b9772f" stroke="#13254a" stroke-width="4"/></svg>`;
function startBalloon(){const w=curWorld();let pool=[...new Set(w.missions.flatMap(m=>m.steps.flatMap(s=>s.set||s.cards||[])))].filter(x=>VIMG.has(x));if(pool.length<8)pool=[...VIMG];
 const words=shuffle(pool).slice(0,8);const best=(S.best||{}).balloon;
 T={mission:null,balloon:1,bud:'lily',words,i:0,tries:0,t0:0,last:'',spoke:0,turns:0};
 app.innerHTML=`<div class="frame page balloon"><div class="hdr"><span class="abig">🎈</span><h1 style="margin-right:auto">Balloon race<small class="wsub">Say each word to fly to the island! ${best?`Your best time: ${best} s`:''}</small></h1><span class="plus" id="btime">0 s</span><button class="btn g" id="end">Stop</button></div>
 <div class="bstage" id="bstage"><div class="bisle">🏝️</div><div class="bpath">${words.map((_,i)=>`<i style="left:${6+i*11.5}%"></i>`).join('')}</div><div class="bal" id="bal">${BALLOON}</div><div class="bword" id="bword"></div></div>
 <div class="ctrl"><div class="chips" id="chips"></div><div class="micwrap">${RAYS}<button class="mic" id="mic" data-s="ready" aria-label="Tap to speak">${MIC}<span class="lab" id="mst">Tap to speak</span></button></div><div class="note" id="mhint"></div>
 <form class="type" id="typeF"><input id="typeIn" autocomplete="off" placeholder="Or type…" aria-label="Type"><button class="btn b">Send</button></form><div id="log" hidden></div></div></div>`;
 document.body.classList.add('playing');document.getElementById('mic').onclick=startListen;document.getElementById('end').onclick=()=>{clearInterval(callTimer);voiceStop();T=null;document.body.classList.remove('playing');location.hash='talk'};
 document.getElementById('typeF').onsubmit=e=>{e.preventDefault();const i=document.getElementById('typeIn');const v=i.value.trim();if(!v)return;i.value='';userSaid([v],'type')};updMicHint();
 botSay('Ready? Say the words to fly! Three, two, one… go!').then(()=>{if(!T||!T.balloon)return;T.t0=Date.now();clearInterval(callTimer);callTimer=setInterval(()=>{const e=document.getElementById('btime');if(e&&T&&T.balloon)e.textContent=Math.floor((Date.now()-T.t0)/1000)+' s';else clearInterval(callTimer)},500);balloonWord()})}
function balloonWord(){const w=T.words[T.i];T.tries=0;/* The word is ALWAYS visible as text, not only as a picture:
   a reading-and-saying game cannot hide the word it asks for (live audit: with the voice
   queued or muted, the child had no way to know what to say). */
 document.getElementById('bword').innerHTML=vcard(w,{nolabel:true,big:true})+`<b class="bword-t">${esc(cap(vlabel(w)))}</b>`;
 const b=document.getElementById('bal');b.style.left=(2+T.i*11.5)+'%';b.style.bottom=(12+T.i*7)+'%'}
function balloonSaid(ns,how){const w=T.words[T.i];const forms=[w,plural(w)].concat((typeof ALIAS!='undefined'&&ALIAS[w])||[]);
 if(ns.some(t=>forms.some(f=>t.includes(' '+f+' ')))){if(how!='voice')T.typed=(T.typed||0)+1;burst2();T.i++;speak(cap(vlabel(w))+'!','lily');if(T.i>=T.words.length){balloonEnd();return}balloonWord()}
 else{T.tries++;if(T.tries>=2){chips([vlabel(w)],0);speak(`It's ${aOrAn(vlabel(w))}. Say: ${vlabel(w)}!`,'lily')}else speak(window.SpeakUpReact?SpeakUpReact.line('encourage','lily'):'Try again!','lily')}}
function balloonEnd(){clearInterval(callTimer);const s=Math.floor((Date.now()-T.t0)/1000),typed=T.typed||0;S.best=S.best||{};const rec=!typed&&(!S.best.balloon||s<S.best.balloon);if(rec)S.best.balloon=s;T=null;document.body.classList.remove('playing');reward(typed?1:2,25);
 const b=document.getElementById('bal');if(b){b.style.left='84%';b.style.bottom='58%'}
 setTimeout(()=>modal(`<div style="font-size:64px">🏝️🎈</div><h2>You made it in ${s} seconds!</h2><p style="margin:0;font-weight:800">${typed?'✏️ You typed some words. Say them all out loud to beat your record!':rec?'🏆 New personal record!':'Your best time is '+S.best.balloon+' s. Try again to beat it!'}</p><div style="display:flex;gap:10px;justify-content:center"><a class="btn" href="#balloon" data-x>Play again</a><a class="btn g" href="#talk" data-x>More games</a></div>`,(m,close)=>{for(const a of m.querySelectorAll('[data-x]'))a.onclick=close}),900);speak(rec?'New record! Amazing!':'You made it!','lily')}

/* ---------- Would you rather…? ---------- */
const WYR=[['be a bird or a fish',['bird','fish']],['live in a castle or on a boat',['castle','boat']],['have a dog or a cat',['dog','cat']],['go to the beach or to the mountains',['beach','mountain']],['eat pizza or burgers every day',['pizza','burger']],['be invisible or fly',['invisible','fly']],['visit the past or the future',['past','future']],['play football or basketball',['football','basketball']],['live in London or in New York',['london','new york']],['have a robot or a dragon',['robot','dragon']],['be a famous singer or a famous footballer',['singer','footballer']],['read a book or watch a film',['book','film']],['travel by balloon or by submarine',['balloon','submarine']],['never use your phone again or never eat chocolate again',['phone','chocolate']]];
function startWyr(){T={mission:null,wyr:1,bud:'emma',qs:shuffle(WYR).slice(0,6),i:0,stage:0,good:0,last:'',spoke:0,turns:0};
 app.innerHTML=`<div class="frame talk"><aside class="who"><div class="av lipbox" id="whoAv">${lipImg('emma')}</div><span class="nm">Emma</span><p style="margin:0;color:var(--soft);font-weight:800">Would you rather…?<br>Choose one and say why!</p></aside>
 <section class="chatcol"><div class="log" id="log" aria-live="polite"></div><div class="board" id="board" hidden></div>
 <div class="ctrl"><div class="chips" id="chips"></div><div class="micwrap">${RAYS}<button class="mic" id="mic" data-s="ready" aria-label="Tap to speak">${MIC}<span class="lab" id="mst">Tap to speak</span></button></div><div class="note" id="mhint"></div>
 <form class="type" id="typeF"><input id="typeIn" autocomplete="off" placeholder="Or type your answer…" aria-label="Type your answer"><button class="btn b">Send</button></form>
 <div class="tools"><button id="end"><span class="xr">✕</span>Stop</button><button id="hint">${ic('bulb')}Help</button><button id="again">${ic('speaker')}Listen again</button></div></div></section></div>`;
 document.body.classList.add('playing');document.getElementById('mic').onclick=startListen;document.getElementById('end').onclick=()=>{T=null;document.body.classList.remove('playing');location.hash='talk'};
 document.getElementById('again').onclick=()=>T&&speak(T.last,'emma');
 document.getElementById('hint').onclick=()=>{const q=T.qs[T.i];if(!q)return;chips(T.stage==0?[`I'd rather ${q[0].split(' or ')[0]}.`]:[`Because it's fun!`,`Because I love it!`])};
 document.getElementById('typeF').onsubmit=e=>{e.preventDefault();const i=document.getElementById('typeIn');const v=i.value.trim();if(!v)return;i.value='';userSaid([v],'type')};updMicHint();
 botSay(`Let's play "Would you rather"! I ask, you choose and tell me why.`).then(wyrAsk)}
function wyrAsk(){if(!T||!T.wyr)return;const q=T.qs[T.i];if(!q){const g=T.good;T=null;document.body.classList.remove('playing');reward(2,g*5);modal(`${full('emma','win')}<h2>Great answers!</h2><p style="margin:0;font-weight:800">You explained ${g} of your choices with "because". +${g*5} XP</p><a class="btn" href="#talk">More games</a>`,(m,close)=>{m.querySelector('a').onclick=close});return}
 T.stage=0;const o=q[0].split(' or ');const b=document.getElementById('board');b.hidden=false;b.innerHTML=`<div class="wyr"><span class="wyr-opt" data-o="${esc(o[0])}" role="button" tabindex="0" title="Tap to choose">${esc(o[0])}</span><b>or</b><span class="wyr-opt" data-o="${esc(o[1])}" role="button" tabindex="0" title="Tap to choose">${esc(o[1])}</span></div>`;
 /* Both options are tappable votes: a tap chooses (as typing, no speaking credit) and
    Emma then asks "why?" — the reason is the part to say or type. */
 for(const s of b.querySelectorAll('.wyr-opt')){const vote=()=>{if(T&&T.wyr&&T.stage==0)userSaid([`I'd rather ${s.dataset.o}`],'type')};s.onclick=vote;s.onkeydown=e=>{if(e.key=='Enter'||e.key==' '){e.preventDefault();vote()}}}
 botSay(`Would you rather ${q[0]}?`)}
function wyrSaid(ns){const q=T.qs[T.i];const t=ns.join(' ');
 if(T.stage==0){const pickd=q[1].find(w=>t.includes(' '+w)||t.includes(w+' '));if(!pickd){chips([`I'd rather ${q[0].split(' or ')[0]}.`]);botSay(`Choose one! Would you rather ${q[0]}?`);return}
  T.choice=pickd;if(/\bbecause\b/.test(t)){T.good++;T.i++;burst();botSay(pick(['Great reason!','I like your answer!','Good thinking!'])).then(wyrAsk);return}
  T.stage=1;botSay(`The ${pickd}? Why? Start with "because".`)}
 else{const ok=/\bbecause\b/.test(t)||t.trim().split(' ').length>=3;if(ok){T.good+=/\bbecause\b/.test(t)?1:0;burst()}T.i++;botSay(ok?pick(['Great reason!','Interesting!','I agree with you!']):'Okay! Next one.').then(wyrAsk)}}

/* ---------- 20 questions (guess the animal) ---------- */
const ANI={giraffe:{big:1,neck:1,africa:1,plants:1,legs:4,fur:1,spots:1},elephant:{big:1,trunk:1,africa:1,plants:1,legs:4,grey:1},lion:{big:1,africa:1,meat:1,legs:4,fur:1,danger:1,yellow:1},monkey:{climb:1,africa:1,plants:1,fur:1,tail:1,jump:1,legs:2},zebra:{big:1,stripes:1,africa:1,plants:1,legs:4},penguin:{small:1,swim:1,water:1,cold:1,wings:1,legs:2,fish:1,black:1,white:1},tiger:{big:1,stripes:1,meat:1,legs:4,fur:1,danger:1,orange:1},bear:{big:1,fur:1,legs:4,danger:1,fish:1,brown:1,climb:1},hippo:{big:1,water:1,swim:1,africa:1,plants:1,legs:4,danger:1,grey:1},kangaroo:{jump:1,legs:2,plants:1,tail:1,fur:1,brown:1},panda:{big:1,fur:1,legs:4,plants:1,black:1,white:1,climb:1},parrot:{small:1,fly:1,wings:1,legs:2,colours:1,pet:1,talk:1},moose:{big:1,cold:1,plants:1,legs:4,fur:1,brown:1,antlers:1}};
const AQ=[['big',/\b(big|huge|large|enormous)\b/],['small',/\b(small|little|tiny)\b/],['fly',/\b(fly|flies)\b/],['wings',/\bwings?\b/],['swim',/\bswim\b/],['water',/\b(water|sea|ocean|river)\b/],['africa',/\b(africa|savannah|jungle)\b/],['cold',/\b(cold|snow|ice|antarctica)\b/],['meat',/\b(meat|other animals|carnivore)\b/],['plants',/\b(plants?|grass|leaves|fruit|vegetables|bamboo|herbivore)\b/],['fish',/\beat fish\b/],['fur',/\b(fur|furry|hair|hairy)\b/],['stripes',/\b(stripes?|striped)\b/],['spots',/\bspots?\b/],['neck',/\bneck\b/],['trunk',/\btrunk\b/],['tail',/\btail\b/],['jump',/\b(jump|jumps|hop)\b/],['climb',/\b(climb|trees?)\b/],['danger',/\b(dangerous|scary|bite)\b/],['pet',/\b(pet|at home|in a house)\b/],['talk',/\b(talk|speak)\b/],['antlers',/\b(antlers|horns)\b/],['grey',/\b(grey|gray)\b/],['brown',/\bbrown\b/],['black',/\bblack\b/],['white',/\bwhite\b/],['orange',/\borange\b/],['yellow',/\byellow\b/],['colours',/\b(colourful|colorful|green|red|blue)\b/],['legs4',/\bfour legs\b/],['legs2',/\btwo legs\b/]];
function startGuess(){const k=pick(Object.keys(ANI));T={mission:null,guess:1,bud:'lily',ani:k,n:0,last:'',spoke:0,turns:0};
 app.innerHTML=`<div class="frame talk"><aside class="who"><div class="av lipbox" id="whoAv">${lipImg('lily')}</div><span class="nm">Lily</span><p style="margin:0;color:var(--soft);font-weight:800">I'm thinking of an animal.<br>Ask yes/no questions!</p></aside>
 <section class="chatcol"><div class="log" id="log" aria-live="polite"></div><div class="board" id="board"><div class="bt">Questions you can ask:</div><div class="qideas">${['Is it big?','Can it fly?','Does it live in Africa?','Does it eat meat?','Has it got stripes?','Can it swim?','Has it got four legs?','Is it dangerous?'].map(x=>`<span class="qidea" data-q="${x}" role="button" tabindex="0" title="Tap to ask">${x}</span>`).join('')}</div><div class="bt" style="margin-top:8px">Animals: ${Object.keys(ANI).map(esc).join(' · ')}</div></div>
 <div class="ctrl"><div class="chips" id="chips"></div><div class="micwrap">${RAYS}<button class="mic" id="mic" data-s="ready" aria-label="Tap to speak">${MIC}<span class="lab" id="mst">Tap to speak</span></button></div><div class="note" id="mhint"></div>
 <form class="type" id="typeF"><input id="typeIn" autocomplete="off" placeholder="Or type your question…" aria-label="Type your question"><button class="btn b">Send</button></form>
 <div class="tools"><button id="end"><span class="xr">✕</span>Stop</button><button id="hint">${ic('bulb')}Clue</button><span class="qcount" id="qc">0 / 20 questions</span></div></div></section></div>`;
 document.body.classList.add('playing');document.getElementById('mic').onclick=startListen;document.getElementById('end').onclick=()=>{voiceStop();T=null;document.body.classList.remove('playing');location.hash='talk'};
 /* The suggested questions are real buttons: tapping one ASKS it (and counts it). It goes
    through userSaid as typing — asking by tapping never pretends the child spoke it. */
 for(const s of app.querySelectorAll('.qidea')){const ask=()=>{if(T&&T.guess)userSaid([s.dataset.q],'type')};s.onclick=ask;s.onkeydown=e=>{if(e.key=='Enter'||e.key==' '){e.preventDefault();ask()}}}
 document.getElementById('hint').onclick=()=>{const a=ANI[T.ani];const f=Object.keys(a).filter(x=>!/legs/.test(x));const c=pick(f);botSay({big:"Here's a clue: it's big.",small:"Clue: it's small.",africa:'Clue: it lives in Africa.',plants:'Clue: it eats plants.',meat:'Clue: it eats meat.',fur:'Clue: it has got fur.',stripes:'Clue: it has got stripes.',neck:'Clue: it has got a very long neck.',trunk:'Clue: it has got a trunk.',fly:'Clue: it can fly.',swim:'Clue: it can swim.',cold:'Clue: it lives in a cold place.',jump:'Clue: it can jump very well.',climb:'Clue: it can climb trees.',danger:'Clue: it can be dangerous.'}[c]||`Clue: it begins with ${T.ani[0].toUpperCase()}.`)};
 document.getElementById('typeF').onsubmit=e=>{e.preventDefault();const i=document.getElementById('typeIn');const v=i.value.trim();if(!v)return;i.value='';userSaid([v],'type')};updMicHint();
 botSay("I'm thinking of an animal. Ask me yes or no questions, like: Is it big? Can it fly? Then guess!")}
function guessSaid(ns){const t=ns[0];const a=ANI[T.ani];
 const named=Object.keys(ANI).find(k=>ns.some(x=>x.includes(' '+k+' ')||x.includes(' '+plural(k)+' ')));
 if(named&&!/^ (is|can|does|has|have|do) /.test(t)||named&&/\b(is it an? |it's an? )/.test(t)){if(named==T.ani){const n=T.n;T=null;document.body.classList.remove('playing');reward(n<=10?3:2,15+Math.max(0,20-n));
   const b=document.getElementById('board');if(b)b.innerHTML=`<div class="cards">${vcard(named,{big:true})}</div>`;burst();
   speak(`Yes! It's ${aOrAn(named)}! You guessed it with ${n} questions!`,'lily').then(()=>modal(`${full('lily','win')}<h2>It's ${aOrAn(named)}!</h2><p style="margin:0;font-weight:800">You guessed it with ${n} question${n==1?'':'s'}.</p><div style="display:flex;gap:10px;justify-content:center"><a class="btn" href="#guess" data-x>Play again</a><a class="btn g" href="#talk" data-x>More games</a></div>`,(m,close)=>{for(const x of m.querySelectorAll('[data-x]'))x.onclick=close}));return}
  botSay(`No, it isn't ${aOrAn(named)}. Keep asking!`);return}
 const isQ=/^ (is|can|does|has|have|do|are|it) /.test(t)||/\?/.test(t);let key=null;for(const [k,re] of AQ)if(re.test(t)){key=k;break}
 if(!key){botSay(isQ?"Hmm, I don't know that one. Try: Is it big? Can it fly?":'Ask me a yes/no question, like: Can it swim?');return}
 T.n++;const qc=document.getElementById('qc');if(qc)qc.textContent=`${T.n} / 20 questions`;
 let yes=key=='legs4'?a.legs==4:key=='legs2'?a.legs==2:!!a[key];if(key=='swim'&&a.water)yes=true;
 const verb=(t.match(/^ (is|can|does|has|have|do|are) /)||[])[1]||'is';const v={is:'it is',are:'it is',can:'it can',does:'it does',do:'it does',has:'it has',have:'it has'}[verb];
 const neg={is:"it isn't",are:"it isn't",can:"it can't",does:"it doesn't",do:"it doesn't",has:"it hasn't",have:"it hasn't"}[verb];
 if(T.n>=20){botSay(`No more questions! It was ${aOrAn(T.ani)}.`);T=null;return}
 botSay(yes?`Yes, ${v}!`:`No, ${neg}.`)}

/* ---------- Route the child's words to the active mode ---------- */
function modeSaid(ns,how){if(T.fluency)return fluencySaid(ns,how),1;if(T.teach)return teachSaid(ns,how),1;if(T.call)return callTurn(ns),1;if(T.gym)return gymSaid(ns,how),1;if(T.balloon)return balloonSaid(ns,how),1;if(T.wyr)return wyrSaid(ns),1;if(T.guess)return guessSaid(ns),1;return 0}

/* ---------- Learn it! (teach the structures before a mission) ---------- */
const clean=s=>String(s).replace(/…/g,' ... ').replace(/ \/ /g,'. ').replace(/—/g,'.');
function startTeach(m){const items=TEACH[m.id]||[];if(!items.length){startMission(m);return}
 T={mission:null,teach:1,m,bud:m.bud,items,i:0,ok:0,last:'',spoke:0,turns:0};
 app.innerHTML=`<div class="frame teach"><div class="thd"><span class="tribbon">📘 Learn it!</span><b>${esc(m.title)}</b><div class="tdots2" id="tdots">${items.map((_,i)=>`<i data-i="${i}"></i>`).join('')}<i class="go">▶</i></div><button class="btn g" id="skip">Skip ▸</button></div>
 <div class="tbody"><div class="tchar lipbox">${lipImg(m.bud)}</div><div class="tcard" id="tcard"></div></div>
 <div class="ctrl"><div class="chips" id="chips"></div><div class="micwrap">${RAYS}<button class="mic" id="mic" data-s="ready" aria-label="Tap to speak">${MIC}<span class="lab" id="mst">Tap to speak</span></button></div><div class="note" id="mhint"></div>
 <form class="type" id="typeF"><input id="typeIn" autocomplete="off" placeholder="Or type…" aria-label="Type"><button class="btn b">Send</button></form><div id="log" hidden></div></div></div>`;
 document.body.classList.add('playing');document.getElementById('mic').onclick=startListen;
 document.getElementById('skip').onclick=()=>{const mm=T.m;T=null;startMission(mm)};
 document.getElementById('typeF').onsubmit=e=>{e.preventDefault();const i=document.getElementById('typeIn');const v=i.value.trim();if(!v)return;i.value='';userSaid([v],'type')};
 updMicHint();teachCard()}
function teachCard(){if(!T||!T.teach)return;const it=T.items[T.i],c=document.getElementById('tcard');
 for(const d of document.querySelectorAll('#tdots i'))d.className=d.classList.contains('go')?'go':(+d.dataset.i<T.i?'d':+d.dataset.i==T.i?'c':'');
 if(!it){document.querySelector('#tdots .go').classList.add('c');
  c.innerHTML=`<div class="tready"><span>🎉</span><h2>You're ready!</h2><p>Now use what you learned in the mission.</p><div class="tlearned">${T.items.map(x=>`<span>${esc(x.s)}</span>`).join('')}</div><button class="btn" id="tgo" style="font-size:24px">▶ START THE MISSION</button></div>`;
  S.taught=S.taught||{};S.taught[T.m.id]=today();save();reward(0,5);
  document.getElementById('tgo').onclick=()=>{const mm=T.m;T=null;startMission(mm)};botSay("Great! You're ready. Let's start the mission!");return}
 c.innerHTML=`<span class="tnum">${T.i+1} of ${T.items.length}</span>
  <h2 class="tstruct">${esc(it.s)}</h2>
  <p class="ttip">💡 ${esc(it.tip)}</p>${ST().catalan?`<details class="ca"><summary>En català</summary>${esc(it.ca)}</details>`:''}
  <div class="tex"><b>Examples:</b>${it.ex.map(x=>`<button data-x="${esc(x)}">${SPK}<span>${esc(x)}</span></button>`).join('')}</div>
  <div class="tyou"><b>🎙️ Your turn! Say:</b><p class="tsay" id="tsay">${esc(it.say)}</p></div>
  <button class="btn b" id="tnext">${T.i<T.items.length-1?'Next ▶':'Finish ▶'}</button>`;
 for(const b of c.querySelectorAll('[data-x]'))b.onclick=()=>speak(b.dataset.x,T.bud);
 document.getElementById('tnext').onclick=()=>{T.i++;teachCard()};
 const seq=async()=>{await botSay(`Let's learn: ${clean(it.s)}`);if(!T||!T.teach)return;for(const x of it.ex){const b=c.querySelector(`[data-x="${CSS.escape(x)}"]`);b&&b.classList.add('hi');await speak(x,T.bud);b&&b.classList.remove('hi');if(!T||!T.teach)return}
  await speak('Now you! Say: '+it.say,T.bud)};seq()}
function teachSaid(ns,how){const it=T.items[T.i];if(!it){return}const r=colorLine(it.say.replace(/…/g,''),ns);const p=document.getElementById('tsay');if(p)p.innerHTML=r.html;
 if(r.score>=.7){if(how=='voice'){T.ok++;burst2()}document.getElementById('tnext')?.classList.add('glow');speak(how=='voice'?pick(PRAISE)+' Tap Next!':'Good writing! Now say it out loud, then tap Next!',T.bud)}
 else speak(window.SpeakUpReact?SpeakUpReact.line('encourage',T.bud):'Almost! Look at the orange words and try again.',T.bud)}
