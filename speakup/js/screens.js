/* ===== SpeakUp! screens: header, home, map, stop, win, me, welcome, teacher ===== */
const app=document.getElementById('app');
function hdr(){const n=document.getElementById('starN');if(n)n.textContent=S?S.stars:0;const a=document.getElementById('meAv');if(a)a.innerHTML=S?pav(S,'pav sm'):avatar('arthur')}
function nav(v){for(const a of document.querySelectorAll('#nav a'))a.classList.toggle('on',a.dataset.v==v)}

/* ---------- Home ---------- */
const mcard=(m,ms)=>{const i=ms.indexOf(m),op=unlocked(i,ms);return `<a class="mc${op?'':' lock'}" href="#stop/${m.id}"><span class="sc">${scene(m.id)}${op?'':`<span class="lk">${LOCKI}</span>`}${S.done[m.id]?`<span class="done" aria-label="${S.done[m.id]} stars">${Array.from({length:S.done[m.id]},()=>STARI).join('')}</span>`:''}</span><span class="t"><h3>${esc(m.title)}</h3><span class="pill ${m.lv}">${m.place||m.lv}</span><span class="arrowb">${ARROW}</span></span></a>`};
function greeting(){const last=S.days[S.days.length-1];if(!S.days.length)return['Hi, '+S.name+'!','Ready for your first adventure?'];
 if(last==today())return['Welcome back, '+S.name+'!','Let\'s keep going!'];
 const d=(new Date()-new Date(last.replace(/-(\d)(?!\d)/g,'-0$1')))/864e5;
 if(d>4)return['I missed you, '+S.name+'!','Ready for a new adventure?'];return['Hi, '+S.name+'!','Ready to practise English today?']}
function renderHome(){const w=curWorld(),ms=w.missions,t=ms[nextIdx(ms)],L=levelOf(S.xp),[g1,g2]=greeting();
 const cont=S.prog&&S.prog.date==today()&&!S.done[S.prog.id]&&ms.find(m=>m.id==S.prog.id);
 const allDone=ms.every(m=>S.done[m.id]);
 app.innerHTML=`<div class="home">
 <section class="frame hero"><div class="big">${full('arthur','idle')}</div>
  <div class="side"><div class="bubble">${esc(g1)}<span>${esc(g2)}</span></div>
  <div class="micwrap">${RAYS}<button class="talkbtn" id="goTalk"><svg viewBox="0 0 24 24" fill="#fff"><path d="M12 14.5a3.5 3.5 0 0 0 3.5-3.5V5a3.5 3.5 0 0 0-7 0v6a3.5 3.5 0 0 0 3.5 3.5zm6-3.5a6 6 0 0 1-12 0H4a8 8 0 0 0 7 7.9V21h2v-2.1A8 8 0 0 0 20 11z"/></svg>LET'S<br>TALK!</button></div></div></section>
 <section class="card today"><div class="hd">${ic(micon(t))}<h2>${cont?'Continue your mission':allDone?'You finished this world!':ST().week&&ms.find(m=>m.id==ST().week)?'Stop of the week':'Next stop on your map'}</h2><span class="plus">${STARI}+30</span></div>
  <div class="body"><div class="sc">${scene((cont||t).id)}</div><div><h3>${esc((cont||t).title)}</h3><p class="wtag">${esc(w.name)} · ${esc((cont||t).place||'')}</p><p>${esc((cont||t).goal)}</p></div></div>
  <a class="btn" href="#stop/${(cont||t).id}" style="justify-self:end">${cont?'Continue':allDone?'Play again':'Play'} ${ARROW}</a></section>
 <section class="card adv"><div class="hdr">${ic('rocket')}<h2>${esc(w.name)}</h2><a class="seeall" href="#map">Open the map →</a></div>
  <div class="mgrid">${ms.filter(m=>m.id!=t.id).slice(0,4).map(m=>mcard(m,ms)).join('')}</div></section>
 <section class="card lvl"><div class="hd">${ic('star')}<h2>Your Progress</h2></div>
  <div class="row"><span class="big">Level ${L.lv}</span><img src="img/ic_trophy.webp" alt=""></div><b class="lvn">${lvName(L.lv)}</b>
  <div class="bar" role="progressbar" aria-valuenow="${L.into}" aria-valuemax="${L.need}"><i style="width:${Math.max(4,L.into/L.need*100)}%"></i></div>
  <b style="color:#2a3f66">${L.into} / ${L.need} XP</b>
  <a class="btn g" href="#album" style="margin-top:6px">📒 My sticker album · ${albumCount()}/${ALLW.length}</a></section>
 </div>`;
 document.getElementById('goTalk').onclick=()=>{location.hash='talk'}}

/* ---------- Adventure map ---------- */
function renderMap(){const ws=worldsOn(),w=curWorld(),ms=w.missions,nx=nextIdx(ms),done=ms.filter(m=>S.done[m.id]).length;
 app.innerHTML=`<section class="frame mapf"><div class="hdr" style="padding:4px 6px 10px;flex-wrap:wrap">${ic('rocket')}<h1 style="font-size:30px;margin-right:auto">${esc(w.name)}<small class="wsub">${esc(w.sub)}</small></h1>
  ${ws.length>1?`<div class="wtabs">${ws.map(x=>`<button data-w="${x.id}" class="${x.id==w.id?'on':''}">${esc(x.name)}</button>`).join('')}</div>`:''}
  <span class="plus">${STARI}${done} / ${ms.length} stops</span></div>
 <div class="map"><img class="mapimg" src="${w.map}" alt="${esc(w.alt)}">
 ${ms.map((m,i)=>{const st=S.done[m.id]?'done':(unlocked(i,ms)?(i==nx?'cur':'open'):'locked');return `<a class="pin ${st}" href="#stop/${m.id}" style="left:${m.pin[0]}%;top:${m.pin[1]}%" aria-label="${esc(m.title)}${st=='locked'?' (locked)':''}"><span class="pb">${st=='locked'?LOCKI:(st=='done'?'<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>':`<b>${i+1}</b>`)}</span>${st=='cur'?`<span class="me2">${pav(S,'pav')}</span>`:''}<span class="pl">${esc(m.place||m.title)}${S.done[m.id]?` · ${'★'.repeat(S.done[m.id])}`:''}</span></a>`}).join('')}
 </div></section>
 <section class="frame" style="margin-top:18px;padding:18px"><h2 style="margin:0 0 10px">All stops</h2><div class="mgrid wide">${ms.map(m=>mcard(m,ms)).join('')}</div></section>`;
 for(const b of app.querySelectorAll('[data-w]'))b.onclick=()=>{S.world=b.dataset.w;save();renderMap()}}

/* ---------- Stop (mission detail) ---------- */
function renderDetail(m,w){const ms=w.missions,mi=ms.indexOf(m),open=unlocked(mi,ms);const colors=['#2fc38b','#8b6cf0','#ff9f1a','#2b6ff2'];const d={Easy:1,Medium:2,Challenge:3}[m.lv]||2;
 if(S.world!=w.id){S.world=w.id;save()}
 app.innerHTML=`<section class="frame det">
 <div class="scw"><div class="sc">${scene(m.id)}<img class="onsc" src="${IMG[m.bud].talk}" alt="${BUD[m.bud].name}"></div>
  ${open?`<button class="btn" id="go" style="width:100%;font-size:24px">${S.done[m.id]?'PLAY AGAIN':'START'} <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M7 4v16l13-8z"/></svg></button>`:`<div class="btn g" style="width:100%;font-size:18px">${LOCKI} Finish “${esc(ms[mi-1].title)}” first</div>`}</div>
 <div class="mid"><span class="ribbon">${ic(micon(m))}${esc(m.title)}</span>${m.unit?`<p class="unit">${esc(m.place)} · ${esc(m.unit)}</p>`:''}
  <h3>Your mission:</h3><p class="goal">${esc(m.goal)}</p>${m.goal_ca&&ST().catalan?`<details class="ca"><summary>En català</summary>${esc(m.goal_ca)}</details>`:''}
  <h3>You will learn:</h3><div class="words learn">${m.learn.map(x=>`<button data-w="${esc(x)}">${ic('speaker')}${esc(x)}</button>`).join('')}</div>
  <h3>Your challenges:</h3><ol class="chl">${m.steps.map((s,i)=>`<li><b style="background:${s.g?'#ff9f1a':s.t=='listen'?'#8b6cf0':s.final?'#ff6b5b':colors[i%4]}">${s.g?'★':s.t=='listen'?'♪':i+1}</b>${esc(s.c)}</li>`).join('')}</ol>
  <a href="#map" class="seeall" style="margin-top:6px">← Back to the map</a></div>
 <div class="dside"><div class="card"><h3>Difficulty</h3><div class="dstars">${starsRow(d)}</div></div>
  <div class="card"><h3>Your stars</h3><div class="dstars">${starsRow(S.done[m.id]||0)}</div><span class="note">About ${Math.round(m.steps.length*1.2)} minutes</span></div>
  <div class="card"><h3>Your buddy</h3><div class="buds" style="border:0;padding:0;background:none"><span class="av" style="margin:0 auto">${avatar(m.bud)}</span></div><b>${BUD[m.bud].name}</b></div></div></section>`;
 for(const b of app.querySelectorAll('.learn [data-w]'))b.onclick=()=>speak(b.dataset.w.replace(/…/g,' '),m.bud);
 if(open)document.getElementById('go').onclick=()=>startMission(m)}

/* ---------- Win ---------- */
function renderWin(m,n,xp,said,nb,stk=[]){const f=findMission(m.id),ms=f.w.missions,i=ms.indexOf(m),nxt=ms[i+1];const L=levelOf(S.xp);
 app.innerHTML=`<section class="frame win"><svg class="conf" viewBox="0 0 400 200" preserveAspectRatio="none" aria-hidden="true">${Array.from({length:46},(_,i)=>`<rect x="${(i*53)%400}" y="${(i*37)%200}" width="5" height="11" rx="2.5" fill="${['#ff6b5b','#2b6ff2','#2fc38b','#ffc21a','#8b6cf0'][i%5]}" transform="rotate(${i*29} ${(i*53)%400} ${(i*37)%200})" opacity=".75"/>`).join('')}</svg>
 <div class="hero2">${full(m.bud,'win')}</div>
 <div class="col"><div class="bigstars">${starsRow(n)}</div>
 <h1>AMAZING JOB, ${esc((S.name||'friend').toUpperCase())}!</h1><p class="sub">You completed “${esc(m.title)}”! +${xp} XP · Level ${L.lv}${nxt?` · Next stop unlocked: ${esc(nxt.place||nxt.title)}`:' · You finished the whole world!'}</p>
 ${n<3?`<p class="note" style="margin:0">${n==2?'Tip: use less help and do the final challenge on your own to get 3 stars!':'Play again to win more stars!'}</p>`:''}
 ${stk.length?`<div class="card newx"><h3>New stickers for your album! (${albumCount()} / ${ALLW.length})</h3><div class="cards small">${stk.map(w=>vcard(w)).join('')}</div><a class="seeall" href="#album">Open my album →</a></div>`:said.length?`<div class="card newx"><h3>Words you said:</h3><div class="cards small">${said.map(w=>vcard(w)).join('')}</div></div>`:''}
 <div class="card newx"><h3>New expressions:</h3><div class="words">${ic('bubble')}${m.learn.map(w=>`<button data-w="${esc(w)}">${esc(w)}</button>`).join('')}</div></div>
 ${nb.length?`<div class="card newx"><h3>New achievement!</h3><div class="words">${nb.map(b=>`<span class="bdgn"><img src="img/ic_medal.webp" alt="">${b[1]}</span>`).join('')}</div></div>`:''}
 <div style="display:flex;gap:14px;flex-wrap:wrap;justify-content:center"><a class="btn b" href="#map">${ic('rocket')}Go to the map</a><button class="btn g" id="again2">Play again</button></div></div></section>`;
 for(const b of app.querySelectorAll('[data-w]'))b.onclick=()=>speak(b.dataset.w.replace(/…/g,' '),m.bud);
 document.getElementById('again2').onclick=()=>startMission(m);speak(n==3?'Perfect! Three stars! See you at the next stop!':'Amazing job! See you at the next stop!',m.bud)}

/* ---------- Me: progress & collection ---------- */
function renderMe(){const L=levelOf(S.xp),done=Object.keys(S.done).length,tot=WORLDS.reduce((a,w)=>a+w.missions.length,0);
 const got=[...VIMG].filter(w=>S.weakSeen&&false);
 app.innerHTML=`<div class="frame page"><div class="hdr">${pav(S,'pav lg')}<h1 style="font-size:36px;margin-right:auto">${esc(S.name)}<small class="wsub">Level ${L.lv} · ${lvName(L.lv)}</small></h1><img src="img/ic_trophy.webp" alt="" style="width:54px"></div>
 <div class="card" style="padding:16px 18px;margin-top:6px"><div style="display:flex;justify-content:space-between;font-weight:900"><span>Next level</span><span>${L.into} / ${L.need} XP</span></div><div class="bar" style="margin-top:8px"><i style="width:${Math.max(4,L.into/L.need*100)}%"></i></div></div>
 <div class="tiles sec">${[['Minutes talking',Math.floor(S.sec/60),'#2b6ff2','mic'],['Stops completed',done+' / '+tot,'#ff6b5b','trophy'],['Times you answered',S.turns,'#2fc38b','bubble'],['Days practised',S.days.length,'#8b6cf0','medal']].map(([l,v,c,i])=>`<div class="card tile"><div style="display:flex;justify-content:space-between;align-items:center"><span class="n" style="color:${c}">${v}</span>${ic(i)}</div><b>${l}</b></div>`).join('')}</div>
 <a class="card albumlink sec" href="#album"><span>📒</span><div><b>My sticker album</b><small>${albumCount()} / ${ALLW.length} stickers · ${ALBUM.filter(p=>p.w.every(w=>(S.stickers||{})[w])).length} golden pages</small></div>${ARROW}</a>
 <div class="sec"><h2>Achievements</h2><div class="badges">${BADGES.map(b=>`<div class="card bdg ${S.badges.includes(b[0])?'':'off'}"><img src="img/ic_medal.webp" alt="">${b[1]}<span class="note">${b[2]}</span></div>`).join('')}</div></div>
 <div class="sec"><h2>My phrase book</h2>${S.words.length?`<div class="words" style="justify-content:flex-start">${S.words.map(w=>`<button data-w="${esc(w)}">${ic('speaker')}${esc(w)}</button>`).join('')}</div>`:'<p style="font-weight:800;color:var(--soft)">Finish a mission to collect your first expressions!</p>'}</div>
 <div class="sec" style="display:flex;gap:12px;flex-wrap:wrap"><button class="btn g" id="sw">👥 Switch player</button><button class="btn g" id="av">🎨 Change my avatar</button><button class="btn g" id="code">💾 Save my progress</button><button class="btn g" id="tch" style="margin-left:auto">👩‍🏫 Teacher</button></div></div>`;
 for(const b of app.querySelectorAll('[data-w]'))b.onclick=()=>speak(b.dataset.w.replace(/…/g,' '),'arthur');
 document.getElementById('sw').onclick=()=>{location.hash='players'};
 document.getElementById('av').onclick=()=>pickAvatar(S.name,av=>{S.av=av;save();hdr();renderMe()});
 document.getElementById('code').onclick=showCode;
 document.getElementById('tch').onclick=()=>{location.hash='teacher'}}

/* ---------- Progress code (no accounts) ---------- */
function packP(p){const o={n:p.name,a:p.av,s:p.stars,x:p.xp,c:p.sec,d:p.done,w:p.words,y:p.days.length,t:p.turns,b:p.badges,o:p.world};return btoa(unescape(encodeURIComponent(JSON.stringify(o))))}
function unpackP(c){const o=JSON.parse(decodeURIComponent(escape(atob(c.trim()))));const p=blankP(o.n,o.a);Object.assign(p,{stars:o.s,xp:o.x,sec:o.c,done:o.d||{},words:o.w||[],turns:o.t||0,badges:o.b||[],world:o.o});p.days=Array.from({length:o.y||0},()=>'old');return p}
function showCode(){const c=packP(S);modal(`<h2>Save my progress</h2><p style="margin:0;font-weight:800">Copy this code (or take a photo of it). On another device, choose <b>“I have a code”</b>.</p><textarea readonly class="code">${c}</textarea><div style="display:flex;gap:10px;flex-wrap:wrap;justify-content:center"><button class="btn b" data-c>Copy</button><button class="btn g" data-x>Close</button></div>`,(m,close)=>{m.querySelector('[data-x]').onclick=close;m.querySelector('[data-c]').onclick=()=>{navigator.clipboard&&navigator.clipboard.writeText(c);toast('Copied!')}})}

/* ---------- Players & welcome ---------- */
function renderPlayers(){const ps=Object.entries(DB.profiles);
 app.innerHTML=`<section class="frame page welcome"><div class="wl">${full('arthur','idle')}</div><div class="wr">
  <h1>${ps.length?'Who is playing?':'Welcome to SpeakUp!'}</h1>
  ${ps.length?`<div class="players">${ps.map(([id,p])=>`<button data-p="${id}">${pav(p,'pav lg')}<b>${esc(p.name)}</b><span>${STARI}${p.stars}</span></button>`).join('')}<button data-new class="addp"><span class="pav lg plus">+</span><b>New player</b></button></div>`
  :`<p class="lead">Hi! I'm Arthur. Let's travel and speak English together!</p><button class="btn" data-new style="font-size:22px">Start ${ARROW}</button>`}
  <button class="seeall" id="havecode" style="margin-top:14px">I have a progress code</button></div></section>`;
 for(const b of app.querySelectorAll('[data-p]'))b.onclick=()=>{useProfile(b.dataset.p);hdr();location.hash='home'};
 for(const b of app.querySelectorAll('[data-new]'))b.onclick=askName;
 document.getElementById('havecode').onclick=()=>modal(`<h2>I have a code</h2><textarea class="code" id="cin" placeholder="Paste your code here"></textarea><div style="display:flex;gap:10px;justify-content:center"><button class="btn b" data-y>Load</button><button class="btn g" data-x>Cancel</button></div>`,(m,close)=>{m.querySelector('[data-x]').onclick=close;m.querySelector('[data-y]').onclick=()=>{try{const p=unpackP(m.querySelector('#cin').value);const id='p'+Date.now();DB.profiles[id]=p;useProfile(id);close();hdr();location.hash='home'}catch(e){toast('That code doesn\'t work. Check it and try again.')}}})}
function pickAvatar(name,done){modal(`<h2>Choose your avatar</h2><div class="avgrid">${AVS.map((a,i)=>`<button data-a="${i}" style="background:${AVC[i]}">${a}</button>`).join('')}</div>`,(m,close)=>{for(const b of m.querySelectorAll('[data-a]'))b.onclick=()=>{close();done(+b.dataset.a)}})}
function askName(){modal(`${full('arthur','idle')}<h2>Hi! I'm Arthur.</h2><p style="margin:0;font-weight:800">What's your first name?</p><form id="nf" style="display:grid;gap:12px;width:100%"><input id="nin" maxlength="20" aria-label="Your first name" autocomplete="off"><button class="btn">Next ${ARROW}</button></form><p class="note" style="margin:0">Only your first name. It stays on this device.</p>`,(m,close)=>{const i=m.querySelector('#nin');i.focus();m.querySelector('#nf').onsubmit=e=>{e.preventDefault();const v=i.value.trim().slice(0,20);if(!v)return;close();pickAvatar(v,av=>{newProfile(cap(v),av);hdr();firstHello()})}})}
function firstHello(){app.innerHTML=`<section class="frame page welcome"><div class="wl">${full('arthur','talk')}</div><div class="wr"><h1>Nice to meet you, ${esc(S.name)}!</h1>
 <div class="card micinfo"><b>🎙️ Your browser will ask to use the microphone. Tap <u>Allow</u>!</b><span>El navegador et demanarà permís per fer servir el micròfon. Toca <u>Permetre</u>.</span></div>
 <p class="lead">Tap the microphone and say: <b>Hello!</b></p>
 <div class="micwrap">${RAYS}<button class="mic" id="mic" data-s="ready">${MIC}<span class="lab" id="mst">Tap to speak</span></button></div>
 <form class="type" id="typeF"><input id="typeIn" autocomplete="off" placeholder="Or type: Hello" aria-label="Type"><button class="btn b">Send</button></form>
 <p class="note" id="hint1"></p></div></section>`;
 T={mission:null,bud:'arthur',first:1,last:'',spoke:0,turns:0};
 const ok=()=>{T=null;S.turns++;S.words.push('Hello!');reward(5,10);modal(`${full('arthur','win')}<h2>Fantastic, ${esc(S.name)}!</h2><p style="margin:0;font-weight:800">You said your first words. Let's open the map!</p><a class="btn" href="#map">Go to the map ${ARROW}</a>`,(m,close)=>{m.querySelector('a').onclick=close})};
 window.firstSaid=(alts)=>{if(alts.map(norm).some(t=>/\b(hello|hi|hey|helo|ello)\b/.test(t)))ok();else{document.getElementById('hint1').textContent='Try again: Hello!';speak('Try again! Say: Hello!','arthur')}};
 document.getElementById('mic').onclick=startListen;
 document.getElementById('typeF').onsubmit=e=>{e.preventDefault();const v=document.getElementById('typeIn').value.trim();if(v)firstSaid([v])};
 speak(`Nice to meet you, ${S.name}! Tap the microphone and say: Hello!`,'arthur')}

/* ---------- Teacher mode ---------- */
let teacherOk=false;
function renderTeacher(){const st=ST();
 if(!teacherOk){app.innerHTML=`<section class="frame page tpin"><h1>👩‍🏫 Teacher</h1><p class="lead">${st.pin?'Enter your PIN':'Choose a 4-digit PIN for the teacher area'}</p><form id="pf"><input id="pin" inputmode="numeric" maxlength="4" pattern="[0-9]{4}" autocomplete="off" aria-label="PIN"><button class="btn">${st.pin?'Enter':'Save PIN'}</button></form>${st.pin?'<button class="seeall" id="forgot">I forgot the PIN</button>':''}</section>`;
  document.getElementById('pin').focus();
  document.getElementById('pf').onsubmit=e=>{e.preventDefault();const v=document.getElementById('pin').value;if(!/^\d{4}$/.test(v)){toast('4 digits, please');return}
   if(!st.pin){st.pin=v;save();teacherOk=true;renderTeacher()}else if(v==st.pin){teacherOk=true;renderTeacher()}else toast('Wrong PIN')};
  const f=document.getElementById('forgot');if(f)f.onclick=()=>{const a=37,b=24;const r=prompt(`${a} × ${b} = ?`);if(r&&+r==a*b){st.pin='';save();renderTeacher()}};return}
 const ps=Object.entries(DB.profiles);
 app.innerHTML=`<div class="frame page teacher"><div class="hdr"><h1 style="margin-right:auto">👩‍🏫 Teacher area</h1><button class="btn g" id="out">Exit</button></div>
 <div class="tgrid">
 <div class="card"><h2>Worlds</h2>${WORLDS.map(w=>`<label class="sw2"><input type="checkbox" data-wo="${w.id}" ${st.worlds.includes(w.id)?'checked':''}> <b>${esc(w.name)}</b> <span class="note">${esc(w.sub)}</span></label>`).join('')}
  <p class="note">The first active world is the one new players start in.</p>
  <label class="sw2"><input type="checkbox" id="all" ${st.all?'checked':''}> Unlock every stop (demo mode)</label>
  <label>Stop of the week: <select id="week"><option value="">—</option>${worldsOn().map(w=>w.missions.map(m=>`<option value="${m.id}" ${st.week==m.id?'selected':''}>${esc(w.name)} · ${esc(m.place||m.title)}</option>`).join('')).join('')}</select></label></div>
 <div class="card"><h2>Help</h2><label class="sw2"><input type="checkbox" id="cat" ${st.catalan?'checked':''}> Catalan help (mission goals)</label><label class="sw2"><input type="checkbox" id="slw" ${st.slow?'checked':''}> Slower voices for everyone</label>
  <p class="note">Microphone: ${canMic()?'✅ available in this browser':'❌ not available (use Chrome or Edge)'} · Voice: ${voice?esc(voice.name):'default'}</p></div>
 <div class="card wide"><h2>Players on this device (${ps.length})</h2>${ps.length?`<table class="pt"><tr><th></th><th>Name</th><th>Stars</th><th>Stops</th><th>Minutes</th><th>Answers</th><th>Last day</th><th></th></tr>${ps.map(([id,p])=>`<tr><td>${pav(p,'pav sm')}</td><td><b>${esc(p.name)}</b></td><td>${p.stars}</td><td>${Object.keys(p.done).length}</td><td>${Math.floor(p.sec/60)}</td><td>${p.turns}</td><td>${esc(p.days[p.days.length-1]||'—')}</td><td><button class="mini-b" data-del="${id}">Delete</button></td></tr>`).join('')}</table>`:'<p>No players yet.</p>'}
  <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:10px"><button class="btn b" id="exp">⬇️ Export all (file)</button><label class="btn g">⬆️ Import file<input type="file" id="imp" accept=".json" hidden></label><button class="btn g" id="rep">🖨️ Report</button></div></div>
 </div></div>`;
 for(const c of app.querySelectorAll('[data-wo]'))c.onchange=()=>{const id=c.dataset.wo;st.worlds=st.worlds.filter(x=>x!=id);if(c.checked)st.worlds.push(id);if(!st.worlds.length)st.worlds=[id];save();renderTeacher()};
 document.getElementById('all').onchange=e=>{st.all=e.target.checked;save()};
 document.getElementById('week').onchange=e=>{st.week=e.target.value;save()};
 document.getElementById('cat').onchange=e=>{st.catalan=e.target.checked;save()};
 document.getElementById('slw').onchange=e=>{st.slow=e.target.checked;save()};
 document.getElementById('out').onclick=()=>{teacherOk=false;location.hash=S?'home':'players'};
 for(const b of app.querySelectorAll('[data-del]'))b.onclick=()=>{const p=DB.profiles[b.dataset.del];if(confirm(`Delete ${p.name}? This cannot be undone.`)){delete DB.profiles[b.dataset.del];if(DB.current==b.dataset.del){DB.current=null;S=null}save();renderTeacher()}};
 document.getElementById('exp').onclick=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify({speakup:2,date:today(),profiles:DB.profiles},null,1)],{type:'application/json'}));a.download=`speakup-players-${today()}.json`;a.click()};
 document.getElementById('imp').onchange=e=>{const f=e.target.files[0];if(!f)return;f.text().then(t=>{const o=JSON.parse(t);let n=0;for(const [id,p] of Object.entries(o.profiles||{})){DB.profiles[id]=p;n++}save();toast(n+' players imported');renderTeacher()}).catch(()=>toast('That file does not work'))};
 document.getElementById('rep').onclick=()=>{const w=window.open('','_blank');if(!w)return;w.document.write(`<title>SpeakUp! report</title><style>body{font:14px sans-serif;padding:20px}td,th{border:1px solid #ccc;padding:4px 8px}table{border-collapse:collapse}</style><h1>SpeakUp! · ${today()}</h1><table><tr><th>Name</th><th>Stars</th><th>Minutes</th><th>Answers</th>${WORLDS.flatMap(x=>x.missions).map(m=>`<th>${esc(m.place||m.title)}</th>`).join('')}</tr>${ps.map(([id,p])=>`<tr><td>${esc(p.name)}</td><td>${p.stars}</td><td>${Math.floor(p.sec/60)}</td><td>${p.turns}</td>${WORLDS.flatMap(x=>x.missions).map(m=>`<td>${p.done[m.id]?'★'.repeat(p.done[m.id]):''}</td>`).join('')}</tr>`).join('')}</table>`);w.document.close();w.print()}}

/* ---------- Router ---------- */
function route(){for(const m of document.querySelectorAll('.modal'))m.remove();clearInterval(callTimer);lips(null,false);if(synth)synth.cancel();if(micState=='listening')stopListen();micState='ready';if(T&&!T.first){T=null}document.body.classList.remove('playing');
 const h=decodeURIComponent((location.hash||'#home').slice(1));
 if(h=='teacher'){nav('');renderTeacher();return}
 if(!S||h=='players'){nav('');renderPlayers();return}
 if(h=='chat'){nav('talk');openChat('arthur')}
 else if(h=='talk'){nav('talk');renderTalk()}
 else if(h.startsWith('call/')&&BUD[h.slice(5)]){nav('talk');startCall(h.slice(5))}
 else if(h=='gym'){nav('talk');startGym()}
 else if(h=='balloon'){nav('talk');startBalloon()}
 else if(h=='wyr'){nav('talk');startWyr()}
 else if(h=='guess'){nav('talk');startGuess()}
 else if(h=='map'||h=='missions'){nav('map');renderMap()}
 else if(h=='me'||h=='progress'){nav('me');renderMe()}
 else if(h=='album'){nav('me');renderAlbum()}
 else if(h.startsWith('stop/')&&findMission(h.slice(5))){nav('map');const f=findMission(h.slice(5));renderDetail(f.m,f.w)}
 else{nav('home');renderHome()}
 window.scrollTo(0,0)}
window.addEventListener('hashchange',route);
