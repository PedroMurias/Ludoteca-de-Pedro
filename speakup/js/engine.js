/* ===== SpeakUp! engine: talk screen, missions, evaluation, mini-games, free chat ===== */
let T=null;
const PRAISE=(window.SpeakUpReact&&SpeakUpReact.PRAISE)||['Great job!','Brilliant!','Well done!','Super!','Fantastic!','Excellent!','Spot on!'];
/* help costs (design doc 19.5) */
const COST={hint:.25,chip:.25,model:.5,after:.75,listen1:.25,listen2:.75,game:.25};

/* ---------- Cards ---------- */
const vlabel=w=>({'london':'London','paris':'Paris','new york':'New York','rome':'Rome'}[w]||w);
function vcard(w,o={}){const lab=o.nolabel?'':`<span>${esc(vlabel(w))}</span>`;let pic;
 if(VIMG.has(w))pic=`<img src="img/v_${w.replace(/ /g,'_')}.webp" alt="${o.nolabel?'':esc(w)}">`;
 else if(EMO[w])pic=`<i class="emo">${EMO[w]}</i>`;
 else if(COLHEX[w])pic=`<i class="sw" style="background:${COLHEX[w]}"></i>`;
 else if(w=='big'||w=='small')pic=`<i class="sw sz" style="--s:${w=='big'?1:.45}"></i>`;
 else pic=`<b class="wd">${esc(w)}</b>`;
 const showLab=(!VIMG.has(w)&&!EMO[w]&&!COLHEX[w]&&w!='big'&&w!='small')?'':lab;
 return `<button class="vc${o.big?' bigc':''}" data-w="${esc(w)}" aria-label="${o.nolabel?'Card':esc(w)}">${pic}${showLab}</button>`}
function board(list,o={}){const b=document.getElementById('board');if(!b)return;if(!list||!list.length){b.innerHTML='';b.hidden=true;return}b.hidden=false;
 b.innerHTML=(o.title?`<div class="bt">${o.title}</div>`:'')+`<div class="cards">${list.map(w=>vcard(w,o)).join('')}</div>`;
 for(const c of b.querySelectorAll('.vc'))c.onclick=()=>{if(o.onTap)o.onTap(c.dataset.w,c);else{speak(c.dataset.w,T?T.bud:'arthur');c.classList.add('hi');setTimeout(()=>c.classList.remove('hi'),600)}}}
function optsBoard(opts,title,onPick){const b=document.getElementById('board');if(!b)return;b.hidden=false;
 b.innerHTML=(title?`<div class="bt">${esc(title)}</div>`:'')+`<div class="opts">${opts.map((o,i)=>`<button data-i="${i}">${esc(o)}</button>`).join('')}</div>`;
 for(const x of b.querySelectorAll('.opts button'))x.onclick=()=>onPick(+x.dataset.i,x)}
function lightCard(w){const c=document.querySelector(`#board .vc[data-w="${CSS.escape(w)}"]`);if(c)c.classList.add('ok')}

/* ---------- Talk screen ---------- */
function talkUI(){const m=T.mission;
 app.innerHTML=`<div class="frame talk ${m?'mission':''}">
 <aside class="who"><div class="av lipbox" id="whoAv">${lipImg(T.bud)}</div><span class="nm">${BUD[T.bud].name}</span>
 ${m?`<div class="goalbox"><span class="ribbon" style="font-size:19px;margin-bottom:8px">${ic(micon(m))}${esc(m.title)}</span><div style="margin-bottom:8px">${esc(m.goal)}</div><ol class="chl" id="chl">${m.steps.map((s,i)=>`<li data-i="${i}"><b style="background:#9db3d6">${s.g?'★':i+1}</b>${esc(s.c)}</li>`).join('')}</ol></div>`:`<p style="margin:0;color:var(--soft);font-weight:800">Loves talking about:<br>${BUD[T.bud].topic}</p>`}</aside>
 <section class="chatcol"><div class="log" id="log" aria-live="polite"></div><div class="board" id="board" hidden></div>
 <div class="ctrl"><div class="chips" id="chips"></div>
 <div class="micwrap">${RAYS}<button class="mic" id="mic" data-s="ready" aria-label="Tap to speak">${MIC}<span class="lab" id="mst">Tap to speak</span></button></div>
 <div class="note" id="mhint"></div>
 <form class="type" id="typeF"><input id="typeIn" autocomplete="off" placeholder="Or type your answer…" aria-label="Type your answer"><button class="btn b">Send</button></form>
 <div class="tools"><button id="end"><span class="xr">✕</span>${m?'Finish':'End chat'}</button><button id="switchp">👥 Switch player</button><button id="hint">${ic('bulb')}Help</button><button id="again">${ic('speaker')}Listen again</button><button id="slow" aria-pressed="${slow}">${ic('turtle')}Slower</button>${m&&ST().catalan?`<button id="ca">🗨️ Català</button>`:''}</div></div></section>
 ${m?'':`<aside class="buds"><h3>Choose your buddy:</h3>${Object.keys(BUD).map(k=>`<button data-b="${k}" class="${k==T.bud?'on':''}"><span class="av">${avatar(k)}</span>${BUD[k].name}</button>`).join('')}</aside>`}</div>`;
 document.getElementById('mic').onclick=startListen;
 document.getElementById('typeF').onsubmit=e=>{e.preventDefault();const i=document.getElementById('typeIn');const v=i.value.trim();if(!v)return;
  /* Never eat a typed answer in silence: if the character is still talking, Send cuts the
     voice (voiceStop also frees the mic state) and the answer is judged like any other. */
  if(micState=='speaking')voiceStop();if(micState=='processing')setMic('ready');
  i.value='';listenStart=Date.now();userSaid([v],'type')};
 document.getElementById('hint').onclick=showHint;
 document.getElementById('again').onclick=()=>{if(T.last)speak(T.last,T.lastWho||T.bud)};
 document.getElementById('slow').onclick=e=>{slow=!slow;e.currentTarget.setAttribute('aria-pressed',slow)};
 document.getElementById('end').onclick=endTalk;
 document.getElementById('switchp').onclick=switchPlayer;
 const ca=document.getElementById('ca');if(ca)ca.onclick=()=>toast(m.goal_ca||'Demana ajuda al mestre!');
 for(const b of app.querySelectorAll('[data-b]'))b.onclick=()=>openChat(b.dataset.b);
 document.body.classList.add('playing');updMicHint()}
function updMicHint(){const h=document.getElementById('mhint');if(h)h.textContent=canMic()?(dict?'Tap, talk, then tap again':''):'Microphone not available here: type your answer below'}
function setMic(s){micState=s;document.body.dataset.mic=s;const b=document.getElementById('mic');if(!b)return;b.dataset.s=s;const st=document.getElementById('mst');if(st)st.textContent={ready:'Tap to speak',listening:'Listening…',processing:'Thinking…',speaking:BUD[T?(T.lastWho||T.bud):'arthur'].name+' is talking'}[s]}
function add(cls,html){const l=document.getElementById('log');if(!l)return;const d=document.createElement('div');d.className='msg '+cls;d.innerHTML=html;l.appendChild(d);l.scrollTop=l.scrollHeight;return d}
function interim(t){let d=document.getElementById('intr');if(!d){d=add('you interim','<span></span>'+USR);if(!d)return;d.id='intr'}d.querySelector('span').textContent=t}
function clearInterim(){const d=document.getElementById('intr');if(d)d.remove()}
/* opts.hide: listening comprehension — the transcript stays hidden until the child has answered
   once; then a "Show text" button appears (like the CC captions on a call). */
function botSay(t,who,opts){if(!T)return Promise.resolve();who=who||T.bud;T.last=t;T.lastWho=who;const hide=!!(opts&&opts.hide);
 const d=add('bot'+(who!=T.bud?' other':''),`${who!=T.bud?`<i class="mini">${avatar(who)}</i>`:''}<span></span>${hide?'<button class="showtext" hidden>👀 Show text</button>':''}<button class="sp" aria-label="Listen">${SPK}</button>`);
 if(d){const sp=d.querySelector('span');if(hide){sp.textContent='🎧 Listen…';const st=d.querySelector('.showtext');st.onclick=()=>{sp.textContent=t;st.remove()}}else sp.textContent=t;d.querySelector('.sp').onclick=()=>speak(t,who)}
 if(T.call)caption(t);const a=document.getElementById('whoAv');if(a&&who==T.bud&&!a.querySelector('[data-lip]'))a.innerHTML=lipImg(T.bud);return speak(t,who)}
/* Help phrases can be read and heard, but tapping one NEVER sends it as the child's own answer:
   the child still has to say it (or type it themselves). Help is charged when the phrase is shown. */
function chips(list,cost=COST.chip){const c=document.getElementById('chips');if(!c)return;
 if(list.length&&T&&T.mission&&cost)T.help+=cost;
 c.innerHTML=list.map(x=>`<button type="button" aria-label="Listen to the help phrase">🔊 ${esc(x)}</button>`).join('');
 for(const b of c.children)b.onclick=()=>{speak(b.textContent.replace(/^🔊\s*/,''),T?T.bud:'arthur');toast(voiceReady()?'Now say it with the microphone! 🎙️':'Now type it yourself! ✏️')}}

/* ---------- Being kind & staying on topic ---------- */
const RUDE=/\b(fuck\w*|shit\w*|bitch\w*|ass ?hole|stupid|idiot\w*|dumb|shut up|hate you|ugly|loser|bastard|damn|crap|sucks?|puta|puto|mierda|joder|gilipollas|imbecil|cabron|polla|tonto|tonta|estupid\w*|merda|collons|capullo|subnormal|retrasad\w*|kill you|caca|culo|pedo)\b/;
function rudeReply(){S.rude=(S.rude||0)+1;save();T.rude=(T.rude||0)+1;
 const again=T.call?T.qs[T.qi]&&T.qs[T.qi].q:T.mission?T.mission.steps[T.i]&&T.mission.steps[T.i].b:T.q?T.q.q:'';
 return botSay(T.rude>1?"Please, use kind words. If you don't want to talk now, you can hang up. 🙂":"Hey! That's not a kind word. 🙁 In SpeakUp! we always speak nicely.").then(()=>{if(T&&again&&T.rude<2)botSay("Let's try again: "+again)})}
const OTHER=['foods','drinks','animals','shopitems','places','hobbies','nature','jobs','gadgets','colours','subjects','schoolthings','family','weather','shops'];
function offTopic(q,ns){const t=ns[0];for(const c of OTHER){if(c==q.s||(q.s=='food2'&&(c=='foods'||c=='drinks')))continue;const w=findSlot(c,t);if(w&&!(q.s&&findSlot(q.s,t)))return `${cap(vlabel(w))}? Hmm, that doesn't answer my question! 😄`}
 return pick(["Hmm, I'm not sure that answers my question.","Sorry? I don't understand.","Hmm, that doesn't answer my question."])}
/* ---------- Evaluating an answer ---------- */
function findSlot(slot,t){const L=SLOT[slot]||[];for(const w of L){if(t.includes(' '+w+' ')||t.includes(' '+plural(w)+' '))return w}
 /* fuzzy: one typo in words of 5+ letters */
 const toks=t.trim().split(' ');for(const w of L){if(w.length<5||w.includes(' '))continue;for(const k of toks)if(k.length>=4&&lev(k,w)<=1)return w}return null}
const GREETW=new Set(['hi','hello','hey','how','are','you','fine','good','morning','afternoon','thanks','thank','ok','okay','yes','no','and','the','what','is','my','name','i','am',"i'm",'its',"it's",'call','me']);
function test(st,t){const toks=t.trim().split(' ').filter(Boolean),n=toks.length;
 if(st.name){const m=t.match(/(?:my name is|my name's|i'm|i am|call me|it's|name is)\s+([a-zÀ-ɏ]+)/);if(m&&!GREETW.has(m[1]))return{x:m[1]};const w=toks.filter(x=>!GREETW.has(x));if(w.length&&w.length<=2&&n<=3)return{x:w[w.length-1]};return null}
 if(st.s){const x=findSlot(st.s,t);if(x)return{x}}
 if(st.re&&st.re.test(t))return{x:''};
 if(st.all&&st.all.every(w=>t.includes(' '+w+' ')))return{x:''};
 if(st.any&&n>=st.any)return{x:''};
 if(st.open&&n>=st.open&&(!st.need||st.need.test(t)))return{x:'',open:1};
 return null}

/* ---------- Mission flow ---------- */
function startMission(m){T={mission:m,bud:m.bud,i:0,tries:0,help:0,learned:[],last:'',game:null,finalOk:false,said:[],spoke:0,turns:0,stepHow:{}};try{const L=[`Welcome to ${m.place||m.title}.`];for(const st of m.steps.slice(0,6))for(const k of ['b','ok','r','line'])if(typeof st[k]=='string'&&!/\{/.test(st[k]))L.push(st[k]);preloadLines(L,m.bud)}catch(x){}talkUI();markStep();
 S.prog={id:m.id,date:today()};save();
 botSay(`Hi, ${S.name||'friend'}! Welcome to ${m.place||m.title}. Ready? Let's go!`).then(runStep)}
function markStep(){for(const li of document.querySelectorAll('#chl li')){const i=+li.dataset.i;li.classList.toggle('ok',i<T.i);li.classList.toggle('cur',i==T.i);li.querySelector('b').style.background=i<T.i?'':(i==T.i?'#2b6ff2':'#9db3d6')}
 const c=document.querySelector('#chl li.cur');if(c&&c.scrollIntoView&&window.innerWidth>820)c.scrollIntoView({block:'nearest'})}
function runStep(){if(!T||!T.mission)return;voiceStop();const m=T.mission;if(T.i>=m.steps.length){setTimeout(finishMission,400);return}
 const st=m.steps[T.i];T.tries=0;markStep();chips([]);board([]);
 if(st.g){startGame(st);return}
 if(st.t=='listen'){runListen(st);return}
 if(st.t=='choose'){botSay(st.b).then(()=>{if(!T)return;const b=document.getElementById('board');b.hidden=false;
  b.innerHTML=`<div class="bt">Choose one, listen to it, then SAY it yourself!</div><div class="saybubs">${st.opts.map((o,i)=>`<button data-i="${i}"><i>${MIC}</i>${esc(o.say)}</button>`).join('')}</div><div class="bt" id="choosenote">${voiceReady()?'Tap one to hear it, then tap the microphone and say it! 🎙️':'No microphone here: tap one to hear it, then type it yourself below. ✏️'}</div>`;
  for(const x of b.querySelectorAll('.saybubs button'))x.onclick=()=>{for(const y of b.querySelectorAll('.saybubs button'))y.classList.toggle('sel',y===x);speak(st.opts[+x.dataset.i].say,T.bud);
   const n=document.getElementById('choosenote');if(n)n.textContent=voiceReady()?'🎙️ Now tap the microphone and say it out loud!':'✏️ Now type that sentence yourself below.'}});return}
 if(st.cards)board(st.cards,{title:'Ideas: tap a picture to hear it'});
 else if(st.s&&!st.final){const l=(SLOT[st.s]||[]).filter(w=>VIMG.has(w)||EMO[w]);if(l.length>=3)board(shuffle(l).slice(0,4),{title:'Ideas: tap a picture to hear it'})}
 botSay(st.b)}
function nextStep(){if(!T)return;T.game=null;T.i++;runStep()}
function chooseTurn(st,ns,how){const o=st.opts.find(o=>ns.some(t=>o.k.test(t)))||st.opts.find(o=>{const w=norm(o.say).trim().split(' ');return ns.some(t=>w.filter(x=>t.includes(' '+x+' ')).length/w.length>=.6)});
 if(o){const i=st.opts.indexOf(o);const bt=document.querySelector(`.saybubs button[data-i="${i}"]`);if(bt)bt.classList.add('ok');burst();markStepHow(how);if(st.final&&T.tries==0&&how=='voice')T.finalOk=true;botSay(o.r).then(nextStep);return}
 T.tries++;if(T.tries==1){T.help+=COST.hint;botSay(voiceReady()?'Choose one of the bubbles, listen to it, then say it with the microphone!':'Choose one of the bubbles and type it yourself!')}else{T.help+=COST.after;const o2=st.opts[0];botSay(`Let's say: “${o2.say}” ${o2.r}`).then(nextStep)}}
function missionTurn(ns,shown,how){const st=T.mission.steps[T.i];if(!st||st.g||st.t=='listen')return;if(st.t=='choose'){chooseTurn(st,ns,how);return}
 let hit=null,src=ns[0];for(const t of ns){hit=test(st,t);if(hit){src=t;break}}
 if(!hit&&CATW.test(src)){T.tries++;chips([st.m]);botSay(`In English, please! You can say: ${st.m}`);return}
 let rc=recast(src.trim());
 if(!rc&&st.recastPast){const ws=src.trim().split(' ');const pv=new Set(SLOT.pastverbs);if(!ws.some(w=>pv.has(w))){for(const w of ws)if(PRES2PAST[w]){rc={say:`Oh, you ${PRES2PAST[w]}…`,learn:[PRES2PAST[w]]};break}}}
 if(rc)T.learned.push(...rc.learn);
 if(hit){markStepHow(how);if(st.final&&T.tries==0&&how=='voice')T.finalOk=true;if(hit.x){lightCard(hit.x);if(how=='voice')T.said.push(hit.x)}burst();
  let reply=fill(hit.x?st.ok:(st.ok2||st.ok),hit.x);
  if(st.t=='guess'){const g=(st.guess||[]).find(([j,re])=>re.test(src));reply=g?`Is it ${art(g[0]).toLowerCase()} ${g[0]}? ${st.ok}`:`Hmm… I'm not sure! ${st.ok} Tell me the answer!`}
  if(T.tries==0&&how=='voice')skillLog(T.mission,st,true);
  botSay((rc?rc.say+' ':'')+reply).then(nextStep)}
 else{T.tries++;if(T.tries==1&&how=='voice')skillLog(T.mission,st,false,src);
  if(T.tries==1){T.help+=COST.hint;botSay("Hmm, let's try again! "+st.b);chips([st.m])}
  else{T.help+=COST.after;botSay(`Good try! You can say: “${st.m}”`).then(nextStep)}}}
function showHint(){if(!T)return;
 if(T.game){const g=T.game;if(g.type=='repeat'){chips([g.line]);speak(g.line,T.bud)}else if(g.type=='qa'&&g.cur){T.help+=COST.game/2;chips([g.cur[1][0]]);speak(g.cur[1][0],T.bud)}else if(g.target){T.help+=COST.game/2;speak(g.target,T.bud);if(g.type=='say')chips([vlabel(g.target)])}return}
 if(T.mission){const st=T.mission.steps[T.i];if(!st)return;if(st.t=='listen'){speak(st.b,st.who||T.bud);return}T.help+=COST.model;chips([st.m]);botSay('You can say: '+st.m)}
 else{const q=T.q;if(q){chips([q.h]);botSay('Try: '+q.h)}}}
/* listening comprehension step */
function runListen(st){T.lt=0;add('game',`<span class="gtag">${ic('speaker')}Listening</span><b>Listen carefully!</b>`);
 botSay(st.b,st.who||T.bud,{hide:1}).then(()=>{if(!T)return;botSay(st.q,T.bud,{hide:1}).then(()=>{if(!T)return;optsBoard(shuffleIdx(st),'🎧 Listen and choose',(i,el)=>listenPick(st,i,el))})})}
function enableShowText(){for(const b of document.querySelectorAll('.showtext'))b.hidden=false}
function shuffleIdx(st){st._ord=shuffle(st.opts.map((_,i)=>i));return st._ord.map(i=>st.opts[i])}
function listenPick(st,i,el){if(micState=='speaking')return;enableShowText();const real=st._ord[i];if(T.lt==0)skillLog(T.mission,st,real==st.a,st.opts[real]);
 if(real==st.a){el.classList.add('ok');burst();T.turns++;botSay(`${pick(PRAISE)} ${st.opts[st.a]}!`).then(nextStep)}
 else{el.classList.add('no');T.lt++;
  if(T.lt==1){T.help+=COST.listen1;botSay("Not quite. Listen again!").then(()=>botSay(st.b,st.who||T.bud,{hide:1}))}
  else{T.help+=COST.listen2-COST.listen1;botSay(`The answer is: ${st.opts[st.a]}.`).then(nextStep)}}}
/* ---------- Skip/Next safety net (no usable microphone) ----------
   Typing is writing practice, never speaking credit — but a child with no usable mic must
   never be trapped: after 2 typed attempts on the SAME step that did not advance, a visible
   "Skip this one" button appears. It is never offered while the voice path works. */
function saidKey(){if(!T)return '';if(T.mission)return 'm'+T.i;if(T.gym)return 'g'+T.i;if(T.balloon)return 'b'+T.i;if(T.wyr)return 'w'+T.i+'.'+T.stage;if(T.guess)return 'q';if(T.teach)return 't'+T.i;if(T.call)return 'c'+T.qi;return 'x'}
function noteTypeTry(k){if(!T||voiceReady()||saidKey()!==k)return;if(T._sk!==k){T._sk=k;T._skn=0}T._skn=(T._skn||0)+1;
 if(T._skn<2||document.getElementById('skipBtn'))return;const host=document.getElementById('chips');if(!host)return;
 const b=document.createElement('button');b.id='skipBtn';b.type='button';b.className='skipbtn';b.textContent='Skip this one ▶';b.onclick=skipStep;host.appendChild(b)}
function skipStep(){if(!T)return;voiceStop();chips([]);
 if(T.mission){const st=T.mission.steps[T.i];if(st&&!st.g&&st.t!='listen'&&st.t!='choose'){markStepHow('type');botSay(`You can say: “${st.m||st.b}”`).then(nextStep)}else if(st&&st.t=='choose'){markStepHow('type');const o=st.opts[0];botSay(`Let's say: “${o.say}” ${o.r}`).then(nextStep)}else nextStep();return}
 if(T.gym){T.i++;gymItem();return}
 if(T.balloon){T.i++;if(T.i>=T.words.length)balloonEnd();else balloonWord();return}
 if(T.wyr){T.i++;wyrAsk();return}
 if(T.guess){const gg=T;botSay(`It was ${aOrAn(T.ani)}! Ask me again soon.`).then(()=>{if(T===gg){T=null;document.body.classList.remove('playing');location.hash='talk'}});return}
 if(T.teach){T.i++;teachCard();return}}
function userSaid(alts,how){if(!T)return;if(how=='type')clearShadow();window.__kidAt=Date.now();const _sk=how=='type'?saidKey():null;if(T.first){setMic('ready');firstSaid(alts,how);return}if(T.mission&&T.mission.steps[T.i]&&T.mission.steps[T.i].t=='listen'&&!T.game){toast('Tap an answer!');setMic('ready');return}
 /* "Choose and say" must really be said: typing is only accepted when there is no usable microphone. */
 if(how=='type'&&voiceReady()&&T.mission&&T.mission.steps[T.i]&&T.mission.steps[T.i].t=='choose'&&!T.game){toast('🎙️ Tap the microphone and say it out loud!');setMic('ready');return}
 const shown=alts[0];const d=add('you','<span></span>'+USR);if(d)d.querySelector('span').textContent=shown;S.turns++;chips([]);
 if(how=='voice'){T.spoke++;S.vturns=(S.vturns||0)+1}T.turns++;
 const ns=alts.map(norm);try{if(window.SpeakUpMemory)SpeakUpMemory.observe(alts,{question:(T.call?(T.qs&&T.qs[T.qi]&&T.qs[T.qi].q):(T.q&&T.q.q))||'',slot:(T.call?(T.qs&&T.qs[T.qi]&&T.qs[T.qi].s):(T.q&&T.q.s))||'',bud:T.bud})}catch(e){}
 if(!S.days.includes(today()))S.days.push(today());save();setMic('ready');
 if(RUDE.test(ns.join(' '))){if(T.call)caption(shown,'you');rudeReply();return}
 /* Stickers are for words the child SAYS: copying/typing a word does not win its sticker. */
 if(how=='voice'){const got=collect(ns);if(T.mission)T.stk=(T.stk||[]).concat(got)}
 if(T.call)caption(shown,'you');
 if(modeSaid(ns,how)){if(_sk)noteTypeTry(_sk);return}
 if(T.game)gameSaid(ns,how);else if(T.mission)missionTurn(ns,shown,how);else chatTurn(ns);
 if(_sk)noteTypeTry(_sk)}

/* ---------- Mini-games ---------- */
const GNAME={tap:'Listen and tap!',say:'What is it? Say the word!',repeat:'Repeat after me!',qa:'Quick answers!',quiz:'Listen and choose!'};
function startGame(st){voiceStop();const g={type:st.g,set:st.set||[],rounds:st.rounds||1,round:0,line:st.line,good:0,tries:0,st};T.game=g;
 if(g.type=='qa'){g.items=shuffle(st.items).slice(0,Math.min(st.rounds||5,st.items.length));g.rounds=g.items.length}
 if(g.type=='quiz'){g.items=shuffle(st.items).slice(0,Math.min(st.rounds||4,st.items.length));g.rounds=g.items.length}
 add('game',`<span class="gtag">${ic('star')}Mini-game</span><b>${esc(st.title||GNAME[g.type])}</b>`);
 if(g.type=='repeat'){board([]);botSay(`Repeat after me: ${g.line}`).then(()=>chips([g.line],0))}
 else gameRound()}
function gameRound(){const g=T.game;if(!g)return;
 if(g.round>=g.rounds){board([]);chips([]);const miss=g.rounds-g.good;T.help+=Math.max(0,miss-1)*COST.game;
  botSay(`${pick(PRAISE)} You got ${g.good} out of ${g.rounds}!`).then(nextStep);return}
 g.tries=0;
 if(g.type=='tap'){if(!g.set.length){nextStep();return}const d=tapDeal(g.set);g.target=d.target;board(d.cards,{nolabel:true,title:`Round ${g.round+1} of ${g.rounds}: listen and tap`,onTap:tapCard});const b=document.getElementById('board');if(b){const fb=document.createElement('div');fb.className='tapfb';fb.id='tapFb';fb.setAttribute('aria-live','polite');b.appendChild(fb)}botSay(pick([`Where is the ${vlabel(g.target)}?`,`Find the ${vlabel(g.target)}!`,`Tap the ${vlabel(g.target)}.`]),T.bud,{hide:1})}
 else if(g.type=='say'){const pool=shuffle(g.set);g.target=pool[0];board([g.target],{nolabel:true,big:true,title:`Round ${g.round+1} of ${g.rounds}: say what you see`,onTap:()=>speak('What is it?',T.bud)});botSay(pick(["What's this?","What can you see?","What is it?"]))}
 else if(g.type=='qa'){const it=g.items[g.round];g.cur=it;const prompt=fill(g.st.ask||'{p}',it[0]).replace(it[0].toLowerCase(),it[0]);
  const b=document.getElementById('board');b.hidden=false;b.innerHTML=`<div class="bt">Round ${g.round+1} of ${g.rounds}</div><div class="qa">${esc(g.st.full?it[0]:it[0])}</div>`;
  botSay(g.st.ask?g.st.ask.replace('{p}',it[0]):it[0])}
 else if(g.type=='quiz'){const it=g.items[g.round];g.cur=it;const ord=shuffle(it[2].map((_,i)=>i));g.ord=ord;
  botSay(it[0],T.bud,{hide:1}).then(()=>{if(!T||!T.game)return;optsBoard(ord.map(i=>it[2][i]),`Round ${g.round+1} of ${g.rounds}: ${it[1]}`,(i,el)=>quizPick(i,el))})}}
function quizPick(i,el){const g=T.game;if(!g||micState=='speaking')return;enableShowText();const it=g.cur,real=g.ord[i];
 if(real==it[3]){el.classList.add('ok');g.good+=g.tries?0:1;g.round++;burst();speak(pick(['Yes!','Correct!','Right!']),T.bud).then(gameRound)}
 else{el.classList.add('no');g.tries++;if(g.tries>=2){g.round++;botSay(`It's “${it[2][it[3]]}”. ${it[0]}`).then(gameRound)}else speak('Try again!',T.bud).then(()=>speak(it[0],T.bud))}}
/* Deal one "listen and tap" round: the cards are chosen FIRST and the target is
   picked FROM the dealt cards, so the word the child is asked for is always on
   the board — by construction, not by luck of two separate draws. */
function tapDeal(set){const cards=shuffle(set).slice(0,Math.min(4,set.length));const target=cards[Math.floor(Math.random()*cards.length)];return{target,cards}}
function tapFb(msg){const f=document.getElementById('tapFb');if(f)f.textContent=msg}
function tapCard(w,el){const g=T.game;if(!g||g.type!='tap')return;
 /* Never swallow a tap in silence (the old soft-lock): if the character is still
    talking, a tap cuts the voice — like Send does — and is judged at once. */
 if(micState=='speaking')voiceStop();
 enableShowText();
 if(w==g.target){el.classList.add('ok');g.good+=g.tries?0:1;g.round++;burst();speak(`Yes! ${vlabel(w)}!`,T.bud).then(gameRound)}
 else{el.classList.add('no');setTimeout(()=>el.classList.remove('no'),900);g.tries++;
  if(g.tries>=2){/* Progressive help: after 2 misses the round can never stay blocked —
     the target word is SAID and SHOWN, and its card pulses until the child taps it. */
   tapFb(`That's ${vlabel(w)}. Listen again: where is the ${vlabel(g.target)}?`);
   const c=document.querySelector(`#board .vc[data-w="${CSS.escape(g.target)}"]`);if(c)c.classList.add('hint');
   const rd=g.round,tg=g.target; speak(`That's ${aOrAn(vlabel(w))}. Listen again!`,T.bud).then(()=>{if(T&&T.game&&T.game.type=='tap'&&T.game.round===rd&&T.game.target===tg)speak(`Where is the ${vlabel(tg)}?`,T.bud)})}
  else{tapFb(`That's ${vlabel(w)} — listen again!`);speak(`That's ${aOrAn(vlabel(w))}. Try again: ${vlabel(g.target)}.`,T.bud)}}}
const aOrAn=w=>/^[A-Z]/.test(w)?w:(SLOT.hobbies||[]).includes(w)||/s$/.test(w)?w:(/^[aeiou]/.test(w)?'an ':'a ')+w;
function gameSaid(ns,how){const g=T.game;
 if(g.type=='repeat'){const tw=norm(g.line).trim().split(' ');let best=0;for(const t of ns){const s=t.trim().split(' ');const hit=tw.filter(w=>s.includes(w)||s.some(k=>k.length>=4&&lev(k,w)<=1)).length;best=Math.max(best,hit/tw.length)}
  const n=best>=.9?3:best>=.6?2:best>=.3?1:0;
  const cl=colorLine(g.line,ns);
  if(how!='voice'){/* Copying the line by typing is writing practice, not pronunciation: no speaking stars. */
   add('game cline',`<span>✏️</span><b>Writing practice!</b><b class="cl">${cl.html}</b>`);
   if(n>=2||g.tries>=1){chips([]);markStepHow(how);T.help+=COST.model;botSay(voiceReady()?'Good writing! ✏️ Next time, say it out loud to win speaking stars.':'Good writing! ✏️').then(nextStep)}
   else{g.tries++;botSay(window.SpeakUpReact?SpeakUpReact.line('encourage',T.bud):'Almost! Look at the orange words and try again.')}return}
  const card=add('game cline',`<span class="gstars">${starsRow(Math.max(n,1))}</span><b class="cl">${cl.html}</b>`);
  if(n>=2||g.tries>=1){chips([]);markStepHow(how);if(n>=2)burst();else T.help+=COST.game;botSay(n>=2?pick(PRAISE):`Good try! Listen: ${g.line}`).then(()=>{if(T&&!shadowOffer(g.line,T.bud,card,nextStep))nextStep()})}
  else{g.tries++;botSay((window.SpeakUpReact?SpeakUpReact.line('encourage',T.bud):'Almost! Look at the orange words.')+` Listen again: ${g.line}`)}return}
 if(g.type=='say'){const w=g.target;const hit=ns.some(t=>t.includes(' '+w+' ')||t.includes(' '+plural(w)+' '));
  if(hit){markStepHow(how);g.good+=g.tries?0:1;g.round++;lightCard(w);burst();botSay(`Yes! It's ${aOrAn(vlabel(w))}!`).then(gameRound)}
  else{g.tries++;if(g.tries>=2){g.round++;botSay(`It's ${aOrAn(vlabel(w))}. Say it with me: ${vlabel(w)}!`).then(gameRound)}else{botSay('Try again! Look carefully.');chips([vlabel(w)])}}return}
 if(g.type=='qa'){const it=g.cur;const ok=ns.some(t=>it[1].some(a=>t.includes(' '+a+' ')||t.trim().split(' ').some(k=>k.length>=5&&lev(k,a)<=1)));
  if(ok){markStepHow(how);g.good+=g.tries?0:1;g.round++;burst();botSay(`${pick(['Yes!','Correct!','Right!'])} ${it[1][0]}!`).then(gameRound)}
  else{g.tries++;if(g.tries>=2){g.round++;botSay(`The answer is: ${it[1][0]}.`).then(gameRound)}else{botSay('Try again!');chips([it[1][0]],0)}}return}
 if(g.type=='tap'||g.type=='quiz'){botSay('Tap your answer!')}}
function burst(){const b=document.querySelector('.chatcol');if(!b||matchMedia('(prefers-reduced-motion: reduce)').matches)return;const d=document.createElement('div');d.className='burst';d.innerHTML=Array.from({length:14},(_,i)=>`<i style="--a:${i*26}deg;--c:${['#ffc21a','#2b6ff2','#2fc38b','#ff6b5b','#8b6cf0'][i%5]}"></i>`).join('');b.appendChild(d);setTimeout(()=>d.remove(),900)}

/* ---------- Stars & end of mission ---------- */
/* How each speaking step was answered. Listening steps (listen/tap/quiz) are answered by tapping
   and do not count here. A step answered by typing can never be upgraded by later voice rounds. */
function markStepHow(how){if(!T||!T.mission)return;T.stepHow=T.stepHow||{};
 if(how!='voice')T.stepHow[T.i]='type';else if(!T.stepHow[T.i])T.stepHow[T.i]='voice'}
function voiceShare(){const total=T.mission.steps.filter(s=>s.t!='listen'&&s.g!='tap'&&s.g!='quiz').length;
 if(!total)return 1;return Object.values(T.stepHow||{}).filter(x=>x=='voice').length/total}
/* Speaking is what scores: 3 stars only when every speaking step was said out loud (and little help
   was used); 2 stars when at least half were said; copying/typing everything earns 1 star. */
function missionStars(){const h=T.help;const hasFinal=T.mission.steps.some(s=>s.final);const share=voiceShare();
 let n=(h<1&&(T.finalOk||!hasFinal))?3:(h<2.5?2:1);
 if(share<.5)n=Math.min(n,1);else if(share<1)n=Math.min(n,2);
 return n}
function finishMission(){const m=T.mission,n=missionStars(),share=voiceShare(),prev=S.done[m.id]||0;
 S.done[m.id]=Math.max(prev,n);S.prog=null;addWords(m.learn.concat(T.learned));
 for(const w of T.said)S.weak[w]=0;
 const xp=prev?(n>prev?(n-prev)*10+10:15):20+10*n;
 /* Honest stars: the profile counter grows by EXACTLY the mission stars the win screen
    and the map show (n, minus any already earned on a replay). The old formula credited
    n*10+10 "stars" for a first completion, so a 1-star mission silently added 20 to the
    counter the child sees in the header/profile — three different numbers called "stars". */
 const nb=reward(Math.max(0,n-prev),xp);
 const said=[...new Set(T.said)],stk=T.stk||[];T=null;document.body.classList.remove('playing');renderWin(m,n,xp,said,nb,stk,share)}

/* ---------- Free chat ---------- */
function openChat(k){T={mission:null,bud:k,qi:0,order:Q[k].map((_,i)=>i).sort(()=>Math.random()-.5),n:0,last:'',spoke:0,turns:0};talkUI();T.q=Q[k][T.order[0]];chatCards();
 S.chatted=S.chatted||[];if(!S.chatted.includes(k)){S.chatted.push(k);save()}
 const greet=(window.SpeakUpReact&&Math.random()<.5)?SpeakUpReact.line('greeting',k,S.name||'friend'):GREET[k].replace('{n}',S.name||'friend');
 botSay(greet).then(async()=>{if(!T)return;const r=window.SpeakUpMemory?SpeakUpMemory.recallLine(k):'';if(r)await botSay(r);if(T)botSay(T.q.q)})}
function chatTurn(ns){const q=T.q;const t=ns[0];let hit=null;for(const x of ns){hit=test(q,x);if(hit)break}
 const asksBack=/\b(what about you|and you|how about you)\b/.test(t)||/\b(you|your)\b.*\?/.test(t);
 if(!hit&&!asksBack){if(!T.retry){T.retry=1;chips([q.h]);botSay(offTopic(q,ns)+' '+q.q);return}
  T.retry=0;T.qi=(T.qi+1)%T.order.length;const prev=q;T.q=Q[T.bud][T.order[T.qi]];botSay(`You can say: “${prev.h}” For example: ${prev.me}`).then(()=>{if(!T)return;chatCards();botSay(T.q.q)});return}
 T.retry=0;const rc=recast(t.trim());if(rc)addWords(rc.learn);
 let r=(rc?rc.say+' ':'')+(hit?fill(hit.x?q.ok:(q.ok2||q.ok),hit.x):pick(FALL));if(asksBack)r+=' '+q.me;
 T.n++;reward(T.n%4==0?1:0,5);
 if(T.n>=7){if(hit&&hit.x)lightCard(hit.x);botSay(r+' '+(window.SpeakUpReact?SpeakUpReact.line('goodbye',T.bud,S.name):`That was a great chat, ${S.name}! See you next time!`)).then(()=>{if(T)endTalk()});return}
 T.qi=(T.qi+1)%T.order.length;T.q=Q[T.bud][T.order[T.qi]];if(hit&&hit.x)lightCard(hit.x);botSay(r).then(()=>{if(!T)return;chatCards();botSay(T.q.q)})}
function chatCards(){const q=T.q;const l=q&&q.s?shuffle(SLOT[q.s].filter(w=>VIMG.has(w)||COLHEX[w])).slice(0,6):[];board(l,{title:l.length?'Ideas: tap a picture to hear it':''})}
function switchPlayer(){voiceStop();if(micState=='listening')stopListen();T=null;micState='ready';document.body.classList.remove('playing');location.hash='players';route()}
function endTalk(){voiceStop();if(micState=='listening')stopListen();const wasChat=T&&!T.mission;const n=T?T.n||0:0;T=null;micState='ready';document.body.classList.remove('playing');
 if(wasChat&&n>0)setTimeout(()=>{modal(`${full('arthur','win')}<h2>Great chat!</h2><p style="margin:0;font-weight:800">You answered ${n} question${n>1?'s':''}. Keep talking every day!</p><a class="btn" href="#home">Back to Home</a>`,(m,close)=>{m.querySelector('a').onclick=close})},60)
 location.hash='home';if(location.hash=='#home')route()}
