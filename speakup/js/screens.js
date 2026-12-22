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
function renderHome(){const w=curWorld(),ms=w.missions,t=ms[nextIdx(ms)],L=levelOf(S.xp),[g1]=greeting();
 const cont=S.prog&&S.prog.date==today()&&!S.done[S.prog.id]&&ms.find(m=>m.id==S.prog.id);const m=cont||(ST().week&&ms.find(x=>x.id==ST().week&&!S.done[x.id]))||t;
 const done=ms.filter(x=>S.done[x.id]).length,first=!S.turns||S.turns<2;
 app.innerHTML=`<div class="home2">
 <section class="hello"><span class="hav lipbox">${lipImg('arthur','img/arthur_head.webp','')}</span><div><h1>${esc(g1)} 👋</h1><p>${first?'Start here! Tap the big yellow <b>PLAY</b> button.':'What do you want to do today? Choose 1, 2 or 3!'}</p></div>
  <div class="hstats"><span class="st s1">⭐ <b>${S.stars}</b><small>stars</small></span><span class="st s2">🏅 <b>${L.lv}</b><small>level</small></span><a class="st s3" href="#album">📒 <b>${albumCount()}</b><small>stickers</small></a></div></section>
 <div class="tiles3">
  <a class="tile t1" href="#stop/${m.id}"><span class="num">1</span><span class="ttl">🗺️ Adventure</span>
   <span class="tsc">${scene(m.id)}<span class="tplace">${esc(m.place||'')}</span></span>
   <b class="tt">${esc(m.title)}</b><span class="tdots">${ms.map(x=>`<i class="${S.done[x.id]?'d':x.id==m.id?'c':''}"></i>`).join('')}</span><small class="tsub">${esc(w.name)} · stop ${ms.indexOf(m)+1} of ${ms.length}</small>
   <span class="tbtn">▶ ${cont?'CONTINUE':'PLAY'}</span></a>
  <div class="tile t2"><span class="num">2</span><span class="ttl">📞 Call a friend</span>
   <div class="theads">${Object.keys(BUD).map(k=>`<a href="#call/${k}" aria-label="Call ${BUD[k].name}"><img src="img/${k}_call.webp" alt=""><b>${BUD[k].name}</b></a>`).join('')}</div>
   <small class="tsub">Talk face to face, like a real video call!</small>
   <a class="tbtn" href="#call/${pick(Object.keys(BUD))}">📞 CALL</a></div>
  <div class="tile t3"><span class="num">3</span><span class="ttl">🎮 Speaking games</span>
   <div class="glist">
    <a class="gi g1" href="#balloon"><span class="gim">${BALLOON}</span><span><b>Balloon race</b><small>Say words, fly!</small></span></a>
    <a class="gi g2" href="#guess"><span class="gim"><img src="img/lily_call.webp" alt=""></span><span><b>20 questions</b><small>Guess the animal</small></span></a>
    <a class="gi g3" href="#gym"><span class="gim"><img src="img/arthur_call.webp" alt=""></span><span><b>Speaking gym</b><small>Say it perfectly</small></span></a>
    <a class="gi g4" href="#wyr"><span class="gim"><img src="img/emma_call.webp" alt=""></span><span><b>Would you rather?</b><small>Choose and say why</small></span></a>
   </div>
   <a class="tbtn" href="#talk">🎮 ALL GAMES</a></div>
 </div>
 <a class="classroom-cta" href="#classroom"><span style="font-size:40px">🖥️</span><span><b>Classroom Mode · Mode Aula</b><small>Teacher-led on the big screen: the whole class speaks together. No pupil accounts.</small></span><span class="cta-arrow">▶</span></a>
 <section class="strip"><div class="lvbox"><b>Level ${L.lv} · ${lvName(L.lv)}</b><div class="bar"><i style="width:${Math.max(4,L.into/L.need*100)}%"></i></div><small>${L.into} / ${L.need} XP to the next level</small></div>
  <a class="sbtn sb1" href="#map">🗺️ My map<small>${done} / ${ms.length} stops</small></a><a class="sbtn sb2" href="#album">📒 My album<small>${albumCount()} / ${ALLW.length}</small></a><a class="sbtn sb3" href="#me">🏆 My trophies<small>${S.badges.length} / ${BADGES.length}</small></a></section>
 </div>`}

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
  ${open?`<button class="btn" id="go" style="width:100%;font-size:24px">${S.done[m.id]?'PLAY AGAIN':(TEACH[m.id]&&!(S.taught||{})[m.id]?'1. LEARN IT ▸':'START')} <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M7 4v16l13-8z"/></svg></button>${TEACH[m.id]&&(S.taught||{})[m.id]?`<button class="btn g" id="learn" style="width:100%">📘 Learn it again</button>`:''}${window.READWRITE&&READWRITE[m.id]?`<button class="btn g" id="rwRead" style="width:100%">📖 Reading</button><button class="btn g" id="rwWrite" style="width:100%">✏️ Writing</button>`:''}`:`<div class="btn g" style="width:100%;font-size:18px">${LOCKI} Finish “${esc(ms[mi-1].title)}” first</div>`}</div>
 <div class="mid"><span class="ribbon">${ic(micon(m))}${esc(m.title)}</span>${m.unit?`<p class="unit">${esc(m.place)} · ${esc(m.unit)}</p>`:''}
  <h3>Your mission:</h3><p class="goal">${esc(m.goal)}</p>${m.goal_ca&&ST().catalan?`<details class="ca"><summary>En català</summary>${esc(m.goal_ca)}</details>`:''}
  <h3>You will learn:</h3><div class="words learn">${m.learn.map(x=>`<button data-w="${esc(x)}">${ic('speaker')}${esc(x)}</button>`).join('')}</div>
  <h3>Your challenges:</h3><ol class="chl">${m.steps.map((s,i)=>`<li><b style="background:${s.g?'#ff9f1a':s.t=='listen'?'#8b6cf0':s.final?'#ff6b5b':colors[i%4]}">${s.g?'★':s.t=='listen'?'♪':i+1}</b>${esc(s.c)}</li>`).join('')}</ol>
  <a href="#map" class="seeall" style="margin-top:6px">← Back to the map</a></div>
 <div class="dside"><div class="card"><h3>Difficulty</h3><div class="dstars">${starsRow(d)}</div></div>
  <div class="card"><h3>Your stars</h3><div class="dstars">${starsRow(S.done[m.id]||0)}</div><span class="note">About ${Math.round(m.steps.length*1.2)} minutes</span></div>
  <div class="card"><h3>Your buddy</h3><div class="buds" style="border:0;padding:0;background:none"><span class="av" style="margin:0 auto">${avatar(m.bud)}</span></div><b>${BUD[m.bud].name}</b></div></div></section>`;
 for(const b of app.querySelectorAll('.learn [data-w]'))b.onclick=()=>speak(b.dataset.w.replace(/…/g,' '),m.bud);
 if(open){document.getElementById('go').onclick=()=>{if(TEACH[m.id]&&!(S.taught||{})[m.id]&&!S.done[m.id])startTeach(m);else startMission(m)};const l=document.getElementById('learn');if(l)l.onclick=()=>startTeach(m);const rr=document.getElementById('rwRead');if(rr)rr.onclick=()=>openReading(m.id);const rw=document.getElementById('rwWrite');if(rw)rw.onclick=()=>openWriting(m.id)}}

/* ---------- Win ---------- */
function renderWin(m,n,xp,said,nb,stk=[],share=1){const f=findMission(m.id),ms=f.w.missions,i=ms.indexOf(m),nxt=ms[i+1];const L=levelOf(S.xp);
 app.innerHTML=`<section class="frame win"><svg class="conf" viewBox="0 0 400 200" preserveAspectRatio="none" aria-hidden="true">${Array.from({length:46},(_,i)=>`<rect x="${(i*53)%400}" y="${(i*37)%200}" width="5" height="11" rx="2.5" fill="${['#ff6b5b','#2b6ff2','#2fc38b','#ffc21a','#8b6cf0'][i%5]}" transform="rotate(${i*29} ${(i*53)%400} ${(i*37)%200})" opacity=".75"/>`).join('')}</svg>
 <div class="hero2">${full(m.bud,'win')}</div>
 <div class="col"><div class="bigstars">${starsRow(n)}</div><p class="winstars">${n} / 3 stars</p>
 <h1>AMAZING JOB, ${esc((S.name||'friend').toUpperCase())}!</h1><p class="sub">You completed “${esc(m.title)}”! +${xp} XP · Level ${L.lv}${nxt?` · Next stop unlocked: ${esc(nxt.place||nxt.title)}`:' · You finished the whole world!'}</p>
 ${n<3?`<p class="note" style="margin:0">${share<.5?'✏️ Writing practice is great, but SpeakUp! stars are for speaking: use the microphone to win 2 or 3 stars! 🎙️':share<1?'🎙️ Say every answer out loud to win the 3rd star!':n==2?'Tip: use less help and do the final challenge on your own to get 3 stars!':'Play again to win more stars!'}</p>`:''}
 ${stk.length?`<div class="card newx"><h3>New stickers for your album! (${albumCount()} / ${ALLW.length})</h3><div class="cards small">${stk.map(w=>vcard(w)).join('')}</div><a class="seeall" href="#album">Open my album →</a></div>`:said.length?`<div class="card newx"><h3>Words you said:</h3><div class="cards small">${said.map(w=>vcard(w)).join('')}</div></div>`:''}
 <div class="card newx"><h3>New expressions:</h3><div class="words">${ic('bubble')}${m.learn.map(w=>`<button data-w="${esc(w)}">${esc(w)}</button>`).join('')}</div></div>
 ${nb.length?`<div class="card newx"><h3>New achievement!</h3><div class="words">${nb.map(b=>`<span class="bdgn"><img src="img/ic_medal.webp" alt="">${b[1]}</span>`).join('')}</div></div>`:''}
 <div style="display:flex;gap:14px;flex-wrap:wrap;justify-content:center"><a class="btn b" href="#map">${ic('rocket')}Go to the map</a><button class="btn g" id="again2">Play again</button></div></div></section>`;
 for(const b of app.querySelectorAll('[data-w]'))b.onclick=()=>speak(b.dataset.w.replace(/…/g,' '),m.bud);
 document.getElementById('again2').onclick=()=>startMission(m);speak(n==3?'Perfect! Three stars! See you at the next stop!':'Amazing job! See you at the next stop!',m.bud)}

/* ---------- Me: progress & collection ---------- */
function renderMe(){const L=levelOf(S.xp),done=Object.keys(S.done).length,tot=WORLDS.reduce((a,w)=>a+w.missions.length,0);
 const BI={first:['💬','#2b6ff2'],mission:['🚩','#ff6b5b'],perfect:['🌟','#ffb020'],ten:['🎙️','#2fc38b'],thirty:['🎤','#8b6cf0'],turns:['🦁','#ff8a3d'],friends:['🤝','#e85d9e'],stick20:['📒','#14b8a6'],gold:['🏆','#f5a524'],world:['🌍','#2b6ff2']};
 app.innerHTML=`<div class="mepage">
 <section class="mehead"><button class="bigav" id="av" aria-label="Change my avatar">${pav(S,'pav xl')}<i>✏️</i></button>
  <div class="mi"><h1>${esc(S.name)}</h1><span class="lvtag">Level ${L.lv} · ${lvName(L.lv)}</span>${S.uid?`<span class="cloudtag">☁️ Saved in your account</span>`:''}<div class="bar w"><i style="width:${Math.max(4,L.into/L.need*100)}%"></i></div><small>${L.into} / ${L.need} XP to level ${L.lv+1}</small></div></section>
 <div class="ctiles">${[['🎙️','Minutes talking',Math.floor(S.sec/60),'c1'],['🚩','Stops completed',done+' / '+tot,'c2'],['💬','Times you answered',S.turns,'c3'],['📅','Days practised',S.days.length,'c4']].map(([i,l,v,c])=>`<div class="ctile ${c}"><span>${i}</span><b>${v}</b><small>${l}</small></div>`).join('')}</div>
 <a class="albumlink" href="#album"><span>📒</span><div><b>My sticker album</b><small>${albumCount()} / ${ALLW.length} stickers · ${ALBUM.filter(p=>p.w.every(w=>(S.stickers||{})[w])).length} golden pages</small></div><em>Open ${ARROW}</em></a>
 <section class="trophies"><h2>🏆 My trophies <small>${S.badges.length} / ${BADGES.length}</small></h2><div class="tgrid2">${BADGES.map(b=>{const[i,c]=BI[b[0]]||['🏅','#2b6ff2'];const got=S.badges.includes(b[0]);return `<div class="tro ${got?'got':''}" style="--c:${c}"><span>${got?i:'🔒'}</span><b>${b[1]}</b><small>${b[2]}</small></div>`}).join('')}</div></section>
 <section class="phrases"><h2>📖 My phrase book</h2>${S.words.length?`<div class="words" style="justify-content:flex-start">${S.words.map(w=>`<button data-w="${esc(w)}">${ic('speaker')}${esc(w)}</button>`).join('')}</div>`:'<p style="font-weight:800;color:var(--soft)">Finish a mission to collect your first expressions!</p>'}</section>
 <div class="mebtns"><a class="btn g" href="../">🏁 Finish · Ludoteca</a><button class="btn g" id="sw">👥 Switch player</button>${S.uid?`<button class="btn g" id="out">🚪 Log out</button>`:`<button class="btn g" id="code">💾 Save my progress</button><button class="btn g" id="login">☁️ Log in with Google</button>`}<button class="btn g" id="tch">👩‍🏫 Teacher</button></div></div>`;
 for(const b of app.querySelectorAll('[data-w]'))b.onclick=()=>speak(b.dataset.w.replace(/…/g,' '),'arthur');
 document.getElementById('sw').onclick=()=>{location.hash='players'};
 document.getElementById('av').onclick=()=>pickAvatar(S.name,av=>{S.av=av;save();hdr();renderMe()});
 if(S.uid)document.getElementById('out').onclick=()=>askYes('<h2>Log out?</h2><p style="margin:0;font-weight:800">Your progress is saved. To come back, log in with Google.</p>').then(y=>{if(y)schoolSignOut()});
 else{document.getElementById('code').onclick=showCode;document.getElementById('login').onclick=()=>askLogin()}
 document.getElementById('tch').onclick=()=>{location.hash='teacher'}}

/* ---------- Progress code (no accounts) ---------- */
function packP(p){const o={n:p.name,a:p.av,s:p.stars,x:p.xp,c:p.sec,d:p.done,w:p.words,y:p.days.length,t:p.turns,b:p.badges,o:p.world};return btoa(unescape(encodeURIComponent(JSON.stringify(o))))}
function unpackP(c){const o=JSON.parse(decodeURIComponent(escape(atob(c.trim()))));const p=blankP(o.n,o.a);Object.assign(p,{stars:o.s,xp:o.x,sec:o.c,done:o.d||{},words:o.w||[],turns:o.t||0,badges:o.b||[],world:o.o});p.days=Array.from({length:o.y||0},()=>'old');return p}
function showCode(){const c=packP(S);modal(`<h2>Save my progress</h2><p style="margin:0;font-weight:800">Copy this code (or take a photo of it). On another device, choose <b>“I have a code”</b>.</p><textarea readonly class="code">${c}</textarea><div style="display:flex;gap:10px;flex-wrap:wrap;justify-content:center"><button class="btn b" data-c>Copy</button><button class="btn g" data-x>Close</button></div>`,(m,close)=>{m.querySelector('[data-x]').onclick=close;m.querySelector('[data-c]').onclick=()=>{navigator.clipboard&&navigator.clipboard.writeText(c);toast('Copied!')}})}

/* ---------- Players & welcome ---------- */
function renderPlayers(){const ps=Object.entries(DB.profiles);document.body.classList.add('gate');
 const L=[['S','#3b82f6'],['p','#8b5cf6'],['e','#f97316'],['a','#f5b400'],['k','#14b8a6'],['U','#ef4444'],['p','#ec4899'],['!','#f5b400']];
 app.innerHTML=`<section class="gatepg">
  <h1 class="glogo" aria-label="SpeakUp!">${L.map(([c,col])=>`<span style="color:${col}">${c}</span>`).join('')}</h1>
  <div class="gleft"><img class="gill" src="img/login_kids.webp" alt="Arthur, Emma, Ben and Lily say hello"><h2>Welcome to SpeakUp!</h2><p>Talk, play and travel in English!</p></div>
  <div class="gbox">${ps.length?`<div class="gwho"><b>Continue as</b><div>${ps.map(([id,p])=>`<button data-p="${id}">${pav(p,'pav sm')}<span>${esc(p.name)}</span><i>${STARI}${p.stars}</i></button>`).join('')}</div><em>or</em></div>`:''}
   <img class="gbag" src="img/login_bag.webp" alt=""><h2>Log in to save your progress</h2>${loginForm()}<small class="lnote">With Google your progress is saved in the cloud. Guests play on this device only.</small><a class="seeall" href="../">← Ludoteca</a></div>
 </section>`;
 for(const b of app.querySelectorAll('[data-p]'))b.onclick=()=>{const id=b.dataset.p;if(DB.profiles[id].uid)return openSchoolPlayer(id);useProfile(id);hdr();location.hash='home';route()};
 bindLogin(app.querySelector('.gbox'))}
function pickAvatar(name,done){modal(`<h2>Choose your avatar</h2><div class="avgrid">${Array.from({length:NAV},(_,i)=>`<button data-a="${i}"><img src="img/av_${i}.webp" alt="Avatar ${i+1}"></button>`).join('')}</div>`,(m,close)=>{for(const b of m.querySelectorAll('[data-a]'))b.onclick=()=>{close();done(+b.dataset.a)}})}
function askName(){modal(`${full('arthur','idle')}<h2>Hi! I'm Arthur.</h2><p style="margin:0;font-weight:800">What's your first name?</p><form id="nf" style="display:grid;gap:12px;width:100%"><input id="nin" maxlength="20" aria-label="Your first name" autocomplete="off"><button class="btn">Next ${ARROW}</button></form><p class="note" style="margin:0">Only your first name. It stays on this device.</p>`,(m,close)=>{const i=m.querySelector('#nin');i.focus();m.querySelector('#nf').onsubmit=e=>{e.preventDefault();const v=i.value.trim().slice(0,20);if(!v)return;close();pickAvatar(v,av=>{newProfile(cap(v),av);hdr();chooseWorld(firstHello)})}})}
/* A brand-new player chooses their course/world first, instead of landing in 6è A2 by default.
   Skipped when the teacher has enabled only one world on this device. */
function chooseWorld(done){const ws=worldsOn().slice().sort((a,b)=>(a.id=='w1'?0:1)-(b.id=='w1'?0:1));if(ws.length<2){done();return}
 const ico={w1:'🏘️',w3:'🌍'};
 modal(`<h2>Which class are you in? 🎓</h2><p style="margin:0;font-weight:800">Choose your adventure. You can change it later on the map.</p>
  <div class="worldpick">${ws.map(w=>`<button data-w="${w.id}"><span>${ico[w.id]||'🗺️'}</span><b>${esc(w.name)}</b><small>${esc(w.sub)}</small></button>`).join('')}</div>`,
  (m,close)=>{for(const b of m.querySelectorAll('[data-w]'))b.onclick=()=>{S.world=b.dataset.w;save();close();done()}})}
function firstHello(){app.innerHTML=`<section class="frame page welcome"><div class="wl">${full('arthur','talk')}</div><div class="wr"><h1>Nice to meet you, ${esc(S.name)}!</h1>
 <div class="card micinfo"><b>🎙️ Your browser will ask to use the microphone. Tap <u>Allow</u>!</b><span>El navegador et demanarà permís per fer servir el micròfon. Toca <u>Permetre</u>.</span></div>
 <p class="lead">Tap the microphone and say: <b>Hello!</b></p>
 <div class="micwrap">${RAYS}<button class="mic" id="mic" data-s="ready">${MIC}<span class="lab" id="mst">Tap to speak</span></button></div>
 <form class="type" id="typeF"><input id="typeIn" autocomplete="off" placeholder="Or type: Hello" aria-label="Type"><button class="btn b">Send</button></form>
 <p class="note" id="hint1"></p></div></section>`;
 T={mission:null,bud:'arthur',first:1,last:'',spoke:0,turns:0};
 /* Honest stars: the first "Hello!" earns XP, not silent stars — the old reward(5,10)
    put "5 stars" on a brand-new profile with 0 missions done. Stars only ever come
    from missions/games whose own end screens show those same stars. */
 const ok=how=>{T=null;S.turns++;if(how=='voice')S.vturns=(S.vturns||0)+1;S.words.push('Hello!');reward(0,10);modal(`${full('arthur','win')}<h2>Fantastic, ${esc(S.name)}!</h2><p style="margin:0;font-weight:800">${how=='voice'?'You said your first words! 🎙️':'Good writing! ✏️ Next time, try saying it out loud.'} Let's open the map!</p><a class="btn" href="#map">Go to the map ${ARROW}</a>`,(m,close)=>{m.querySelector('a').onclick=close})};
 window.firstSaid=(alts,how)=>{if(alts.map(norm).some(t=>/\b(hello|hi|hey|helo|ello)\b/.test(t)))ok(how);else{document.getElementById('hint1').textContent='Try again: Hello!';speak('Try again! Say: Hello!','arthur')}};
 document.getElementById('mic').onclick=startListen;
 document.getElementById('typeF').onsubmit=e=>{e.preventDefault();const v=document.getElementById('typeIn').value.trim();if(v)firstSaid([v],'type')};
 speak(`Nice to meet you, ${S.name}! Tap the microphone and say: Hello!`,'arthur')}

/* ---------- Teacher mode ---------- */
let teacherOk=false;
/* The teacher area is a convenience lock on this device, not real security: anyone with the device
   (or its browser storage) can see the local data. What must not happen is a pupil or guest setting
   the PIN first on a shared tablet, so setting/resetting the PIN requires signing in with a Google
   account that is a teacher in Explora (teachers/{email} in Firestore, as in the teachers' panel).
   The PIN then gives quick access on that device; wrong PINs are rate-limited. */
function renderTeacher(){const st=ST();
 if(!teacherOk){const locked=st.pinLockUntil&&Date.now()<st.pinLockUntil;
  app.innerHTML=`<section class="frame page tpin"><h1>👩‍🏫 Teacher</h1>
  ${st.pin?`<p class="lead">Enter your PIN</p><form id="pf"><input id="pin" inputmode="numeric" maxlength="4" pattern="[0-9]{4}" autocomplete="off" aria-label="PIN" ${locked?'disabled':''}><button class="btn" ${locked?'disabled':''}>Enter</button></form>
   <p class="note" id="pinmsg">${locked?'Too many tries. Wait a minute and try again.':'Forgot the PIN? Sign in as a teacher with Google to reset it.'}</p>`
  :`<p class="lead">For safety, the first PIN on this device can only be set by a teacher.</p><p class="note">Sign in with your teacher Google account (the same as Explora). Pupils and guests cannot set the PIN.</p>`}
  <button class="btn b" id="tgoog">👩‍🏫 Sign in as teacher with Google</button>
  <p class="note" id="tmsg"></p><a class="seeall" href="#${S?'home':'players'}">← Back</a></section>`;
  const pinEl=document.getElementById('pin');if(pinEl&&!locked)pinEl.focus();
  const pf=document.getElementById('pf');
  if(pf)pf.onsubmit=e=>{e.preventDefault();const v=pinEl.value;if(!/^\d{4}$/.test(v)){toast('4 digits, please');return}
   if(v==st.pin){st.pinFails=0;st.pinLockUntil=0;save();teacherOk=true;renderTeacher()}
   else{st.pinFails=(st.pinFails||0)+1;if(st.pinFails>=5){st.pinFails=0;st.pinLockUntil=Date.now()+60000}save();renderTeacher();
    const m=document.getElementById('pinmsg');if(m&&!(st.pinLockUntil&&Date.now()<st.pinLockUntil))m.textContent='Wrong PIN. Try again.'}};
  document.getElementById('tgoog').onclick=async e=>{const btn=e.currentTarget,msg=document.getElementById('tmsg');
   btn.disabled=true;msg.textContent='Checking your teacher account…';
   const r=await verifyTeacher();btn.disabled=false;
   if(r.ok){teacherOk=true;renderTeacher()}else msg.textContent=r.msg||''};
  return}
 const ps=Object.entries(DB.profiles);
 app.innerHTML=`<div class="frame page teacher"><div class="hdr"><h1 style="margin-right:auto">👩‍🏫 Teacher area</h1><button class="btn g" id="out">Exit</button></div>
 <div class="tgrid">
 <div class="card"><h2>Worlds</h2>${WORLDS.map(w=>`<label class="sw2"><input type="checkbox" data-wo="${w.id}" ${st.worlds.includes(w.id)?'checked':''}> <b>${esc(w.name)}</b> <span class="note">${esc(w.sub)}</span></label>`).join('')}
  <p class="note">The first active world is the one new players start in.</p>
  <label class="sw2"><input type="checkbox" id="all" ${st.all?'checked':''}> Unlock every stop (demo mode)</label>
  <label>Stop of the week: <select id="week"><option value="">—</option>${worldsOn().map(w=>w.missions.map(m=>`<option value="${m.id}" ${st.week==m.id?'selected':''}>${esc(w.name)} · ${esc(m.place||m.title)}</option>`).join('')).join('')}</select></label></div>
 <div class="card"><h2>Help</h2><label class="sw2"><input type="checkbox" id="cat" ${st.catalan?'checked':''}> Catalan help (mission goals)</label><label class="sw2"><input type="checkbox" id="slw" ${st.slow?'checked':''}> Slower voices for everyone</label>
  <p class="note">Microphone: ${canMic()?'✅ available in this browser':'❌ not available (use Chrome or Edge)'} · Voice: ${voice?esc(voice.name):'default'}</p></div>
 <div class="card"><h2>Teacher PIN</h2><p class="note">${st.pin?'A PIN is set on this device for quick access.':'No PIN yet on this device. Set one for quick access; pupils and guests cannot set or reset it.'}</p>
  <form id="pinform" style="display:flex;gap:10px;flex-wrap:wrap"><input id="newpin" inputmode="numeric" maxlength="4" pattern="[0-9]{4}" autocomplete="off" aria-label="New PIN" placeholder="4 digits" style="width:130px;min-height:48px;border-radius:14px;border:2px solid #dbe7fa;font:900 22px Nunito;text-align:center;letter-spacing:.3em"><button class="btn b">${st.pin?'Change PIN':'Set PIN'}</button></form></div>
 <div class="card wide"><h2>Words the class finds hard</h2><p class="note">From speaking attempts on this device (word level, not phonemes). Use Classroom Mode to practise them together.</p><div class="words">${(()=>{const agg={};for(const [,p] of ps)for(const [w,n] of Object.entries(p.weak||{}))agg[w]=(agg[w]||0)+n;const top=Object.entries(agg).sort((a,b)=>b[1]-a[1]).slice(0,12);return top.length?top.map(([w,n])=>`<button data-w="${esc(w)}">${ic('speaker')}${esc(w)} · ${n}</button>`).join(''):'<span class="note">No hard words recorded yet.</span>'})()}</div></div>
 <div class="card wide"><h2>Players on this device (${ps.length})</h2>${ps.length?`<table class="pt"><tr><th></th><th>Name</th><th>Stars</th><th>Stops</th><th>Minutes</th><th>Answers</th><th>Last day</th><th></th></tr>${ps.map(([id,p])=>`<tr><td>${pav(p,'pav sm')}</td><td><b>${esc(p.name)}</b></td><td>${p.stars}</td><td>${Object.keys(p.done).length}</td><td>${Math.floor(p.sec/60)}</td><td>${p.turns}</td><td>${esc(p.days[p.days.length-1]||'—')}</td><td><button class="mini-b" data-del="${id}">Delete</button></td></tr>`).join('')}</table>`:'<p>No players yet.</p>'}
  <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:10px"><button class="btn b" id="exp">⬇️ Export all (file)</button><label class="btn g">⬆️ Import file<input type="file" id="imp" accept=".json" hidden></label><button class="btn g" id="rep">🖨️ Report</button></div></div>
 </div></div>`;
 for(const c of app.querySelectorAll('[data-wo]'))c.onchange=()=>{const id=c.dataset.wo;st.worlds=st.worlds.filter(x=>x!=id);if(c.checked)st.worlds.push(id);if(!st.worlds.length)st.worlds=[id];save();renderTeacher()};
 document.getElementById('all').onchange=e=>{st.all=e.target.checked;save()};
 document.getElementById('week').onchange=e=>{st.week=e.target.value;save()};
 document.getElementById('cat').onchange=e=>{st.catalan=e.target.checked;save()};
 document.getElementById('slw').onchange=e=>{st.slow=e.target.checked;save()};
 document.getElementById('pinform').onsubmit=e=>{e.preventDefault();const v=document.getElementById('newpin').value;
  if(!/^\d{4}$/.test(v)){toast('4 digits, please');return}st.pin=v;st.pinFails=0;st.pinLockUntil=0;save();toast('PIN saved on this device');renderTeacher()};
 document.getElementById('out').onclick=()=>{teacherOk=false;location.hash=S?'home':'players'};
 for(const b of app.querySelectorAll('[data-del]'))b.onclick=()=>{const p=DB.profiles[b.dataset.del];if(confirm(`Delete ${p.name}? This cannot be undone.`)){delete DB.profiles[b.dataset.del];if(DB.current==b.dataset.del){DB.current=null;S=null}save();renderTeacher()}};
 for(const b of app.querySelectorAll('.teacher [data-w]'))b.onclick=()=>speak(b.dataset.w,'arthur');
 document.getElementById('exp').onclick=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify({speakup:2,date:today(),profiles:DB.profiles},null,1)],{type:'application/json'}));a.download=`speakup-players-${today()}.json`;a.click()};
 document.getElementById('imp').onchange=e=>{const f=e.target.files[0];if(!f)return;f.text().then(t=>{const o=JSON.parse(t);let n=0;for(const [id,p] of Object.entries(o.profiles||{})){DB.profiles[id]=p;n++}save();toast(n+' players imported');renderTeacher()}).catch(()=>toast('That file does not work'))};
 document.getElementById('rep').onclick=()=>{const w=window.open('','_blank');if(!w)return;w.document.write(`<title>SpeakUp! report</title><style>body{font:14px sans-serif;padding:20px}td,th{border:1px solid #ccc;padding:4px 8px}table{border-collapse:collapse}</style><h1>SpeakUp! · ${today()}</h1><table><tr><th>Name</th><th>Stars</th><th>Minutes</th><th>Answers</th>${WORLDS.flatMap(x=>x.missions).map(m=>`<th>${esc(m.place||m.title)}</th>`).join('')}</tr>${ps.map(([id,p])=>`<tr><td>${esc(p.name)}</td><td>${p.stars}</td><td>${Math.floor(p.sec/60)}</td><td>${p.turns}</td>${WORLDS.flatMap(x=>x.missions).map(m=>`<td>${p.done[m.id]?'★'.repeat(p.done[m.id]):''}</td>`).join('')}</tr>`).join('')}</table>`);w.document.close();w.print()}}

/* ---------- Router ---------- */
function route(){document.body.classList.remove('gate');for(const m of document.querySelectorAll('.modal'))m.remove();clearInterval(callTimer);lips(null,false);voiceStop();if(micState=='listening')stopListen();micState='ready';if(T&&!T.first){T=null}document.body.classList.remove('playing');
 const h=decodeURIComponent((location.hash||'#home').slice(1));
 if(h=='teacher'){nav('');renderTeacher();return}
 if(!S||h=='players'){nav('');renderPlayers();return}
 if(h=='chat'){nav('talk');openChat('arthur')}
 else if(h=='talk'){nav('talk');renderTalk()}
 else if(h.startsWith('call/')&&BUD[h.slice(5)]){nav('talk');startCall(h.slice(5))}
 else if(h=='gym'){nav('talk');startGym()}
 else if(h=='fluency'){nav('talk');startFluency()}
 else if(h=='classroom'){nav('talk');startClassroom()}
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
