/* ===== Panell de seguiment: mateix Firebase i mateixos comptes que Explora ===== */
const FB_CFG={apiKey:"AIzaSyCtj2tZQdRfrEscevXyzeMwQiaOY57iGAU",authDomain:"balmesonlinecom.firebaseapp.com",projectId:"balmesonlinecom",storageBucket:"balmesonlinecom.firebasestorage.app",messagingSenderId:"740748900490",appId:"1:740748900490:web:3b1c724d0143c683245573"};
const SDK='https://www.gstatic.com/firebasejs/10.12.2/',DOMAIN='balmesonline.com',ADMINS=['pmurias6@gmail.com','pedro.murias@balmesonline.com'];
const $=s=>document.querySelector(s),app=$('#app');
const E=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let CREATING=false,fb,auth,db,ME=null,CLS=[],CUR=null,ROWS=[],SORT={k:'name',d:1},FILT='all',WIN=+(localStorage.getItem('panel.win')||7),DENIED=false;
const GOAL=15; // objectiu de minuts al dia per alumne (línia del gràfic)
function toast(t){const e=$('#toast');e.textContent=t;e.classList.add('on');clearTimeout(e._t);e._t=setTimeout(()=>e.classList.remove('on'),3200)}
function js(src){return new Promise((ok,ko)=>{const s=document.createElement('script');s.src=src;s.onload=ok;s.onerror=ko;document.head.appendChild(s)})}
async function load(){if(fb)return;await js(SDK+'firebase-app-compat.js');await Promise.all([js(SDK+'firebase-auth-compat.js'),js(SDK+'firebase-firestore-compat.js')]);
 fb=window.firebase;if(!fb.apps.length)fb.initializeApp(FB_CFG);auth=fb.auth();db=fb.firestore()}

/* ---------- entrar ---------- */
const LOGO=`<svg viewBox="0 0 48 48" class="plogo" aria-hidden="true"><defs><linearGradient id="lgg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#38bdf8"/><stop offset="1" stop-color="#1d4ed8"/></linearGradient></defs><rect width="48" height="48" rx="14" fill="url(#lgg)"/><path d="M9 33c5-3 10-3 15 0 5-3 10-3 15 0V17c-5-3-10-3-15 0-5-3-10-3-15 0z" fill="#fff" opacity=".95"/><path d="M24 17v16" stroke="#1d4ed8" stroke-width="1.6"/><path d="M14 27v-3M18 27v-6M30 27v-4M34 27v-7" stroke="#fbbf24" stroke-width="2.6" stroke-linecap="round"/></svg>`;
const EYE=`<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2"><path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7S1 12 1 12z"/><circle cx="12" cy="12" r="3"/></svg>`;
function loginView(msg){document.body.classList.add('lg');
 app.innerHTML=`<section class="login"><div class="lside"><div class="lbrand">${LOGO}<div><b>Panell de seguiment</b><span>Centre d'Estudis Jaume Balmes</span></div></div>
  <h1>Hola! 👋<br><em>Com van els teus alumnes?</em></h1>
  <p class="lsub">Tot el que fan a Explora, SpeakUp! i la resta de jocs, en un sol lloc i d'un cop d'ull.</p>
  <ul class="feats"><li><i>📚</i><div><b>Tots els jocs junts</b><span>Temes, missions, minuts i dies de pràctica</span></div></li><li><i>💡</i><div><b>Alertes</b><span>Qui fa dies que no juga o necessita un cop de mà</span></div></li><li><i>🎓</i><div><b>Resum per a la tutoria</b><span>Un text de cada alumne, llest per copiar</span></div></li></ul>
  <div class="mock"><div class="mk1"><small>Han jugat aquesta setmana</small><b>21<span>/25</span></b><div class="mbar"><i style="width:84%"></i></div></div><div class="mk2"><span class="md"></span><div><b>Marc Puig</b><small>No juga des de fa 10 dies</small></div></div><div class="mk3"><span>🥇</span><b>Ona</b><small>195 min</small></div></div>
  <div class="lfoot"><img class="lbalmes" src="../logo-balmes.png" alt="Centre d'Estudis Jaume Balmes" onerror="this.remove()"></div></div>
 <div class="lform"><div class="lcard"><div class="lhead"><h2>Entra al panell</h2><p>Amb el mateix correu i contrasenya d'Explora</p></div>
 <form id="lf"><label>Correu<input id="em" autocomplete="username" inputmode="email" autocapitalize="off" spellcheck="false" placeholder="nom.cognom@${DOMAIN}"></label>
  <label>Contrasenya<div class="pw"><input id="pw" type="password" autocomplete="current-password" placeholder="La teva contrasenya"><button type="button" id="eye" aria-label="Mostra la contrasenya">${EYE}</button></div></label>
  <p class="err">${E(msg||'')}</p><button class="b1" id="go">Entra →</button></form>
 <div class="or"><span>o bé</span></div><button class="b2" id="gg"><svg width="20" height="20" viewBox="0 0 48 48" aria-hidden="true"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.3 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3 0 5.8 1.1 7.9 3l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"/><path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3 0 5.8 1.1 7.9 3l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z"/></svg>Entra amb Google</button>

 <p class="lock">🔒 Només per a mestres i administració</p></div></div></section>`;
 $('#eye').onclick=()=>{const p=$('#pw');p.type=p.type==='password'?'text':'password'};
 $('#lf').onsubmit=e=>{e.preventDefault();signPw($('#em').value,$('#pw').value)};$('#gg').onclick=signGoogle;
 if(matchMedia('(pointer:fine)').matches)setTimeout(()=>$('#em').focus(),50)}
const errTxt=c=>/operation-not-allowed/.test(c)?'Aquesta manera d\'entrar no està activada a Firebase.':/too-many/.test(c)?'Massa intents. Torna-ho a provar d\'aquí a una estona.':/network/.test(c)?'No hi ha connexió.':/unauthorized-domain/.test(c)?'Aquesta web encara no està autoritzada a Firebase (Authentication → Settings → Authorized domains).':/popup-closed|cancelled/.test(c)?'':'No s\'ha pogut entrar. ('+c+')';
async function signPw(em,pw){em=String(em||'').trim().toLowerCase();pw=String(pw||'').trim();if(!em||!pw)return say('Escriu el correu i la contrasenya.');
 if(!em.includes('@'))em+='@'+DOMAIN;const btn=$('#go');btn.disabled=true;btn.textContent='Entrant…';
 try{await load()}catch(e){btn.disabled=false;btn.textContent='Entra →';return say('No hi ha connexió.')}
 try{await auth.signInWithEmailAndPassword(em,pw);return}catch(e){const c=e.code||'';if(!/invalid-credential|wrong-password|user-not-found|invalid-login/.test(c)){btn.disabled=false;btn.textContent='Entra →';return say(errTxt(c))}}
 // primer cop amb contrasenya: igual que a Explora (la contrasenya ha de coincidir amb la del document de mestre)
 const pl=pw.toLowerCase();let u=null;CREATING=true;try{u=(await auth.createUserWithEmailAndPassword(em,pl)).user}catch(e){CREATING=false;btn.disabled=false;btn.textContent='Entra →';return say(/email-already-in-use/.test(e.code||'')?'El correu o la contrasenya no són correctes.':errTxt(e.code||e.message))}
 try{await db.collection('claims').doc(u.uid).set({email:em,pw:pl,t:Date.now()})}catch(e){CREATING=false;try{await u.delete()}catch(x){await auth.signOut()}btn.disabled=false;btn.textContent='Entra →';return say('El correu o la contrasenya no són correctes.')}
 CREATING=false;onUser(auth.currentUser)}
async function signGoogle(){try{await load()}catch(e){return say('No hi ha connexió.')}
 const p=new fb.auth.GoogleAuthProvider();p.setCustomParameters({prompt:'select_account'});
 try{await auth.signInWithPopup(p)}catch(e){const c=e.code||e.message||'';
  if(/popup-blocked|operation-not-supported|web-storage-unsupported/.test(c)){try{await auth.signInWithRedirect(p)}catch(e2){say(errTxt(e2.code||e2.message))}}
  else{const t=errTxt(c);if(t)say(t)}}}
function say(m){const e=document.querySelector('.err');if(e)e.textContent=m}
async function out(){try{await auth.signOut()}catch(e){}ME=null;loginView()}

async function onUser(u){if(!u){loginView();return}
 const em=String(u.email||(u.providerData||[]).map(x=>x&&x.email).find(Boolean)||'').toLowerCase();app.innerHTML='<p class="loading">Carregant…</p>';
 let t=null;try{const d=await db.collection('teachers').doc(em).get();t=d.exists?d.data():null}catch(e){}
 const admin=ADMINS.includes(em)||!!(t&&t.admin);
 if(!t&&!admin){await auth.signOut();return loginView(`Has entrat amb ${em}, però aquest compte no és de mestre a Explora. Demana a l'administració que et doni d'alta.`)}
 ME={email:em,admin,name:(t&&t.name)||em.split('@')[0]};
 
 await loadClasses()}

/* ---------- classes ---------- */
async function loadClasses(){document.body.classList.remove('lg');const seen=new Set(),L=[];const add=q=>q.forEach(d=>{if(!seen.has(d.id)){seen.add(d.id);L.push(Object.assign({id:d.id},d.data()))}});
 try{if(ME.admin)add(await db.collection('classes').get());else{add(await db.collection('classes').where('teacher','==',ME.email).get());try{add(await db.collection('classes').where('staffList','array-contains',ME.email).get())}catch(e){}}}
 catch(e){app.innerHTML=`<p class="loading">No s'han pogut carregar les classes (${E(e.code||e.message)}).</p>`;return}
 CLS=L.sort((a,b)=>(+a.course||0)-(+b.course||0)||String(a.name).localeCompare(b.name));
 if(!CLS.length){topbar();app.innerHTML='<section class="empty"><div>🏫</div><h2>Encara no tens cap classe</h2><p>Crea-la des del panell de mestres d\'Explora i torna aquí.</p></section>';return}
 const last=localStorage.getItem('panel.cls');openClass(CLS.find(c=>c.id===last)?last:CLS[0].id)}
const role=c=>ME.admin?'admin':c.teacher===ME.email?'tutor':'staff';

async function openClass(id){CUR=CLS.find(c=>c.id===id);localStorage.setItem('panel.cls',id);FILT='all';
 topbar();app.innerHTML='<p class="loading"><span class="spin"></span> Carregant alumnes…</p>';
 let q=db.collection('students').where('classId','==',id);if(role(CUR)==='tutor')q=db.collection('students').where('teacher','==',ME.email).where('classId','==',id);
 let st=[];try{(await q.get()).forEach(d=>st.push(Object.assign({uid:d.id},d.data())))}catch(e){app.innerHTML=`<p class="loading">Error en carregar els alumnes (${E(e.code||e.message)}).</p>`;return}
 DENIED=false;
 await Promise.all(st.map(async s=>{try{const d=await db.collection('students').doc(s.uid).collection('apps').doc('speakup').get();if(d.exists)s._su=d.data()}catch(e){if(/permission/.test(e.code||''))DENIED=true}}));
 ROWS=st.map(s=>{const ex=readExplora(s),su=readSpeakUp(s._su);const name=s.name||String(s.email||'').split('@')[0];
  return{uid:s.uid,name,email:s.email,ex,su,av:su&&su.av!=null?su.av:null,last:Math.max(ex?ex.last:0,su?su.last:0)}});
 render()}

/* ---------- càlculs ---------- */
const T0=()=>dnToday();
const inWin=(d,w=WIN,off=0)=>d>T0()-w-off&&d<=T0()-off;
function minIn(r,w=WIN,off=0){let m=0;for(const x of [r.ex,r.su])if(x)for(const d in x.dayMin)if(inWin(+d,w,off))m+=x.dayMin[d];return m}
function daysOf(r){const s=new Set();for(const x of [r.ex,r.su])if(x)for(const d in x.dayMin)s.add(+d);return s}
const played=(r,w=WIN)=>[...daysOf(r)].some(d=>inWin(d,w));
function streak(r){const s=daysOf(r);let d=T0();if(!s.has(d))d--;let n=0;while(s.has(d)){n++;d--}return n}
const daysSince=t=>t?T0()-dnOf(t):null;
function alertsOf(r){const A=[],ds=daysSince(r.last);
 if(!r.last)A.push({lv:'red',ic:'🔒',t:'No ha entrat mai',sub:'Ni a Explora ni a SpeakUp',btn:'Copia avís',act:'never'});
 else if(ds>7)A.push({lv:'red',ic:'😴',t:`No juga des de fa ${ds} dies`,sub:'Sense activitat a cap joc',btn:'Copia recordatori',act:'remind'});
 if(r.ex&&r.ex.lowSubj.length){const x=r.ex.lowSubj[0];A.push({lv:'amber',ic:'📉',t:`${x.low} exàmens de ${sj(x.k)[1]} per sota del 50%`,sub:'Explora',btn:'Veure exàmens',act:'profile'})}
 if(r.su&&r.su.weak.length>=3)A.push({lv:'amber',ic:'🗣️',t:'Li costen: '+r.su.weak.slice(0,3).join(', '),sub:'SpeakUp!',btn:'Veure paraules',act:'profile'});
 return A}
const tone=r=>{const a=alertsOf(r);return a.some(x=>x.lv==='red')?'red':a.length?'amber':''};
const ring=r=>{const d=daysSince(r.last);return d==null?'off':d<=2?'g':d<=7?'y':'r'};
function when(t){if(!t)return'Mai';const d=daysSince(t),h=new Date(t).toLocaleTimeString('ca-ES',{hour:'2-digit',minute:'2-digit'});return d<=0?'Avui '+h:d==1?'Ahir '+h:`Fa ${d} dies`}
const AVC=['#fde68a','#bfdbfe','#fbcfe8','#bbf7d0','#ddd6fe','#fed7aa','#a5f3fc','#e9d5ff'];
function avatar(r,cls=''){const c=ring(r);if(r.av!=null)return `<span class="av ${cls} ${c}"><img src="../speakup/img/av_${(+r.av||0)%12}.webp" alt=""></span>`;
 const ini=r.name.split(/\s+/).map(w=>w[0]).slice(0,2).join('').toUpperCase();let h=0;for(const ch of r.name)h=(h*31+ch.charCodeAt(0))>>>0;
 return `<span class="av ${cls} ${c}" style="--b:${AVC[h%AVC.length]}"><i>${E(ini)}</i></span>`}
const pct=(a,b)=>b?Math.round(a/b*100):0;
const fmt=n=>Math.round(n).toLocaleString('ca-ES');
const WL={7:'Aquesta setmana',28:'Últimes 4 setmanes',3650:'Tot el curs'};
const DOW=['dg','dl','dt','dc','dj','dv','ds'];
const dowOf=dn=>DOW[new Date(dn*864e5).getUTCDay()];

/* ---------- barra superior ---------- */
function topbar(){const ini=ME.name.split(/[\s.]+/).map(w=>w[0]).slice(0,2).join('').toUpperCase();
 $('#top').innerHTML=`<div class="brand">${LOGO}<b>Panell de seguiment</b><span class="school">Centre d'Estudis Jaume Balmes</span></div>
 <div class="tctl">${CLS.length?`<div class="cpills">${CLS.map(c=>`<button data-c="${c.id}" class="${CUR&&c.id===CUR.id?'on':''}">${E(c.name||c.id)}</button>`).join('')}</div>`:''}
 <label class="per">📅<select id="win">${Object.entries(WL).map(([k,v])=>`<option value="${k}" ${+k===WIN?'selected':''}>${v}</option>`).join('')}</select></label></div>
 <div class="me"><span class="mav">${E(ini)}</span><span class="mn">${E(ME.name)}<small>${ME.admin?'Administració':CUR?({tutor:'Tutor/a',staff:'Mestre/a',admin:'Administració'})[role(CUR)]:'Mestre/a'}</small></span><button id="out" title="Surt">⎋ Surt</button></div>`;
 for(const b of document.querySelectorAll('[data-c]'))b.onclick=()=>openClass(b.dataset.c);
 const w=$('#win');if(w)w.onchange=e=>{WIN=+e.target.value;localStorage.setItem('panel.win',WIN);render()};$('#out').onclick=out}

/* ---------- pantalla de la classe ---------- */
function render(){topbar();const N=ROWS.length,t=T0(),wl=WIN>365?'aquest curs':WIN==7?'aquesta setmana':'aquestes 4 setmanes';
 const act=ROWS.filter(r=>played(r)).length,inact=N-act;
 const avgMin=N?ROWS.reduce((a,r)=>a+minIn(r),0)/N:0,prevMin=N&&WIN<365?ROWS.reduce((a,r)=>a+minIn(r,WIN,WIN),0)/N:0;
 const trend=prevMin?Math.round((avgMin-prevMin)/prevMin*100):null;
 const exOk=ROWS.reduce((a,r)=>a+(r.ex?r.ex.temesOk:0),0),exN=ROWS.filter(r=>r.ex).length;
 const suDone=ROWS.reduce((a,r)=>a+(r.su?r.su.done:0),0),suThree=ROWS.reduce((a,r)=>a+(r.su?r.su.three:0),0),suN=ROWS.filter(r=>r.su).length;
 const need=Math.max(1,Math.ceil(Math.min(WIN,28)*3/7)),reg=ROWS.filter(r=>[...daysOf(r)].filter(d=>inWin(d,Math.min(WIN,28))).length>=need).length;
 const AL=ROWS.flatMap(r=>alertsOf(r).map(a=>Object.assign({r},a))).sort((a,b)=>(a.lv==='red'?0:1)-(b.lv==='red'?0:1));
 const top=[...ROWS].map(r=>({r,m:minIn(r)})).filter(x=>x.m>0).sort((a,b)=>b.m-a.m).slice(0,3);
 const first=(ME.name||'').split(/[\s.]+/)[0];const hi=new Date().getHours()<14?'Bon dia':'Bona tarda';
 app.innerHTML=`
 <section class="hero"><div><h1>${hi}, ${E(first.charAt(0).toUpperCase()+first.slice(1))} 👋 · ${E(CUR.name||'')} ${wl}</h1><p>Resum de l'activitat de la classe a tots els jocs</p></div>
  <div class="hnums"><div><b>${act}<small> / ${N}</small></b><span>han jugat · ${pct(act,N)}% dels alumnes</span></div>
  <div><b>${fmt(avgMin)}<small> min</small></b><span>de mitjana per alumne${trend!=null?` · <em class="${trend>=0?'up':'down'}">${trend>=0?'▲ +':'▼ '}${trend}%</em> vs període anterior`:''}</span></div>
  <button class="hpill" data-f="inactive"><i class="pulse"></i>${inact} ${inact==1?'alumne':'alumnes'} sense activitat ⚠</button></div></section>
 ${DENIED?'<p class="warn">⚠️ Falten les regles noves de Firebase: encara no es poden veure els resums de SpeakUp!</p>':''}
 <section class="kpis">
  <div class="kc blue"><span class="ki">🧭</span><div><b>${fmt(exOk)}</b><p>Temes superats a Explora</p><small>Mitjana: ${exN?(exOk/exN).toFixed(1).replace('.',','):0} temes per alumne · ${exN} alumnes hi juguen</small></div></div>
  <div class="kc purple"><span class="ki">💬</span><div><b>${fmt(suDone)}</b><p>Missions completades a SpeakUp!</p><small>${suThree} amb 3 estrelles · ${suN} alumnes hi juguen</small></div></div>
  <div class="kc green"><span class="ki">🏆</span><div><b>${pct(reg,N)}%</b><p>Practiquen 3 dies o més per setmana</p><small>${reg} de ${N} alumnes · objectiu: tota la classe</small></div></div></section>
 <section class="alerts"><h2>Necessiten atenció ${AL.length?`<span class="badge">${AL.length} ${AL.length==1?'alerta':'alertes'}</span>`:''}${AL.length>4?`<button class="more" data-f="help">Veure-les totes →</button>`:''}</h2>
  ${AL.length?`<div class="agrid">${AL.slice(0,4).map((a,i)=>`<div class="acard ${a.lv}">${avatar(a.r,'lg')}<div class="at"><b>${E(a.r.name)}</b><p>${a.ic} ${E(a.t)}</p><small>${E(a.sub)}</small></div><button data-al="${i}">${E(a.btn)}</button></div>`).join('')}</div>`
  :`<div class="allok">🎉 Cap alerta: tota la classe està practicant. Bona feina!</div>`}</section>
 <section class="mid"><div class="card chart"><div class="ch"><h2>📈 Activitat de la classe <small>(minuts per alumne, últims 14 dies)</small></h2><div class="lg2"><i class="b"></i>Explora <i class="p"></i>SpeakUp!</div></div>${chart()}</div>
  <div class="card stars"><h2>⭐ Estrelles ${WIN==7?'de la setmana':WIN==28?'del mes':'del curs'}</h2>${top.length?`<div class="podium">${[1,0,2].filter(i=>top[i]).map(i=>`<div class="pod p${i+1}">${avatar(top[i].r,'lg')}<span class="medal">${['🥇','🥈','🥉'][i]}</span><b>${E(top[i].r.name.split(' ')[0])}</b><small>${fmt(top[i].m)} min</small></div>`).join('')}</div>`:'<p class="muted">Encara no hi ha activitat en aquest període.</p>'}</div></section>
 <section class="card tablecard"><div class="tbar"><div class="srch">🔍<input id="q" placeholder="Cerca un alumne…"></div>
  <div class="fchips">${[['all','Tots',N],['active','Actius',act],['inactive','Inactius',inact],['help','Necessiten ajuda',ROWS.filter(r=>alertsOf(r).length).length]].map(([k,l,n])=>`<button data-f="${k}" class="${FILT===k?'on':''}">${l} <b>${n}</b></button>`).join('')}</div>
  <button class="xls" id="csv">⬇️ Descarrega Excel</button></div>
  ${N?table():'<p class="loading">Aquesta classe encara no té alumnes que hagin entrat a Explora o SpeakUp!.</p>'}</section>
 <footer class="legend"><b>Llegenda:</b><span><i class="lgd g"></i>Actiu (últims 2 dies)</span><span><i class="lgd y"></i>Aquesta setmana</span><span><i class="lgd r"></i>Inactiu (+7 dies)</span><span><i class="lgd off"></i>Mai connectat</span>
  <b>Jocs:</b><span><i class="sq b"></i>Explora (Català, Castellano, English, Matemàtiques)</span><span><i class="sq p"></i>SpeakUp! (anglès oral)</span><span class="muted">Aviat: El Gran Repte, Biblioteca Màgica, Labs 3D</span></footer>`;
 for(const b of document.querySelectorAll('[data-f]'))b.onclick=()=>{FILT=b.dataset.f;render();setTimeout(()=>$('.tablecard').scrollIntoView({behavior:'smooth'}),30)};
 document.querySelectorAll('[data-al]').forEach(b=>b.onclick=()=>alertAct(AL[+b.dataset.al]));
 bindTable()}

function chart(){const t=T0(),D=[...Array(14)].map((_,i)=>t-13+i),N=Math.max(1,ROWS.length);
 const v=D.map(d=>{let e=0,s=0;for(const r of ROWS){if(r.ex&&r.ex.dayMin[d])e+=r.ex.dayMin[d];if(r.su&&r.su.dayMin[d])s+=r.su.dayMin[d]}return{d,e:e/N,s:s/N}});
 const mx=Math.max(GOAL*1.6,...v.map(x=>x.e+x.s)),H=170,y=m=>H-m/mx*H;
 return `<div class="bars" style="--h:${H}px"><span class="goal" style="bottom:${GOAL/mx*H}px"><em>objectiu ${GOAL} min/dia</em></span>
 ${v.map(x=>`<div class="bc ${x.d===t?'today':''}" title="${dowOf(x.d)}: Explora ${x.e.toFixed(1)} min · SpeakUp ${x.s.toFixed(1)} min"><div class="stk"><i class="p" style="height:${x.s/mx*H}px"></i><i class="b" style="height:${x.e/mx*H}px"></i></div><span>${x.d===t?'Avui':dowOf(x.d)}</span></div>`).join('')}</div>`}

/* ---------- taula ---------- */
function cols(){return{name:r=>r.name,last:r=>r.last||0,days:r=>minIn(r),temes:r=>r.ex?r.ex.temesOk:-1,mis:r=>r.su?r.su.done:-1,stars:r=>r.su?r.su.stars:-1,min:r=>r.su?r.su.min:-1}}
function rowsShown(){let R=[...ROWS];if(FILT==='active')R=R.filter(r=>played(r));if(FILT==='inactive')R=R.filter(r=>!played(r));if(FILT==='help')R=R.filter(r=>alertsOf(r).length);
 const f=cols()[SORT.k];R.sort((a,b)=>{const x=f(a),y=f(b);return(typeof x==='string'?x.localeCompare(y):x-y)*SORT.d});return R}
function sring(p,c){const r=11,C=2*Math.PI*r;return `<svg viewBox="0 0 28 28" class="sr"><circle cx="14" cy="14" r="${r}" fill="none" stroke="#e8ecf4" stroke-width="4"/><circle cx="14" cy="14" r="${r}" fill="none" stroke="${c}" stroke-width="4" stroke-linecap="round" stroke-dasharray="${C*p/100} ${C}" transform="rotate(-90 14 14)"/></svg>`}
function table(){const t=T0(),R=rowsShown(),best=[...ROWS].sort((a,b)=>minIn(b)-minIn(a))[0];const th=(k,l,cls='')=>`<th class="srt ${cls} ${SORT.k===k?'on':''}" data-s="${k}">${l}${SORT.k===k?(SORT.d>0?' ▲':' ▼'):''}</th>`;
 return `<div class="tw"><table><thead><tr class="grp"><th colspan="3"></th><th colspan="2" class="gx">🧭 EXPLORA</th><th colspan="3" class="gs">💬 SPEAKUP!</th><th></th></tr>
 <tr>${th('name','Alumne')}${th('last','Últim accés')}${th('days','Últims 7 dies')}<th class="gxl">Assignatures (temes superats)</th>${th('temes','Temes','gxl')}${th('mis','Missions','gsl')}${th('stars','Estrelles','gsl')}${th('min','Min. parlant','gsl')}<th>Acció</th></tr></thead><tbody>
 ${R.map(r=>{const tn=tone(r),sk=streak(r);return `<tr class="${tn}" data-u="${r.uid}"><td><div class="nm">${avatar(r)}<b>${E(r.name)}</b>${tn==='red'?'<span class="wi" title="Necessita atenció">⚠️</span>':''}${sk>=5?`<span class="fire" title="${sk} dies seguits">🔥${sk}</span>`:''}${best&&r===best&&minIn(r)>0?'<span title="El més actiu">🏆</span>':''}</div></td>
  <td class="${!r.last?'never':''}">${when(r.last)}</td>
  <td><div class="strip">${[6,5,4,3,2,1,0].map(k=>{const d=t-k,e=r.ex&&r.ex.dayMin[d],s=r.su&&r.su.dayMin[d];return `<i class="${e&&s?'bp':e?'b':s?'p':''}" title="${dowOf(d)}${e?' · Explora '+Math.round(r.ex.dayMin[d])+' min':''}${s?' · SpeakUp':''}"></i>`}).join('')}</div></td>
  <td>${r.ex&&r.ex.subj.length?`<div class="subs">${r.ex.subj.map(x=>`<span class="sb" title="${sj(x.k)[1]}: ${x.ok}/${x.tot} temes${x.lv&&r.ex.course&&x.lv!=r.ex.course?' · treballa a nivell de '+x.lv+'è':''}">${sring(x.pct,sj(x.k)[2])}<em>${sj(x.k)[0]}</em>${x.lv&&r.ex.course&&x.lv!=r.ex.course?`<sup>${x.lv}è</sup>`:''}</span>`).join('')}</div>`:'<span class="none">—</span>'}</td>
  <td>${r.ex?`<div class="pb"><b>${r.ex.temesOk}/${r.ex.temesTot}</b><span><i style="width:${pct(r.ex.temesOk,r.ex.temesTot)}%"></i></span></div>`:'<span class="none">—</span>'}</td>
  <td>${r.su?`<div class="pb p"><b>${r.su.done}/${r.su.tot}</b><span><i style="width:${pct(r.su.done,r.su.tot)}%"></i></span></div>`:'<span class="none">—</span>'}</td>
  <td>${r.su?`<b class="st">${r.su.stars} ⭐</b>`:'<span class="none">—</span>'}</td>
  <td>${r.su?`<b>${r.su.min}</b> min`:'<span class="none">—</span>'}</td>
  <td><button class="vp ${tn}">Veure perfil</button></td></tr>`}).join('')}</tbody></table></div>
  ${R.length?'':'<p class="loading">Cap alumne en aquest filtre.</p>'}`}
function bindTable(){const q=$('#q');if(q)q.oninput=e=>{const v=e.target.value.toLowerCase();for(const tr of document.querySelectorAll('tbody tr'))tr.style.display=tr.textContent.toLowerCase().includes(v)?'':'none'};
 for(const th of document.querySelectorAll('th[data-s]'))th.onclick=()=>{const k=th.dataset.s;SORT=SORT.k===k?{k,d:-SORT.d}:{k,d:k==='name'?1:-1};const tc=$('.tablecard .tw');tc.outerHTML=table();bindTable()};
 for(const tr of document.querySelectorAll('tbody tr'))tr.onclick=()=>profile(ROWS.find(r=>r.uid===tr.dataset.u));
 const c=$('#csv');if(c)c.onclick=csv}

/* ---------- accions de les alertes ---------- */
function alertAct(a){if(a.act==='profile')return profile(a.r);
 const nom=a.r.name.split(' ')[0];const txt=a.act==='never'?`Hola! Encara no hem vist en/na ${nom} a Explora ni a SpeakUp! Pot entrar amb el correu ${a.r.email||'de l\'escola'} i la contrasenya de l'agenda. Gràcies!`
  :`Hola! Fa ${daysSince(a.r.last)} dies que en/na ${nom} no practica a Explora ni a SpeakUp! Uns minuts al dia l'ajudaran molt. Gràcies!`;
 copy(txt,'Avís copiat: enganxa\'l a l\'agenda o al correu.')}
function copy(t,msg){(navigator.clipboard?navigator.clipboard.writeText(t):Promise.reject()).then(()=>toast(msg),()=>{prompt('Copia aquest text:',t)})}

/* ---------- fitxa de l'alumne ---------- */
function summaryText(r){const nom=r.name.split(' ')[0],ds=[...daysOf(r)].filter(d=>inWin(d,28)).length,out=[];
 if(!r.last)return `${nom} encara no ha entrat a cap joc.`;
 out.push(`${nom} ha practicat ${ds} ${ds==1?'dia':'dies'} les últimes 4 setmanes (${fmt(minIn(r,28))} min).`);
 if(r.ex&&r.ex.subj.length){const s=[...r.ex.subj].sort((a,b)=>b.pct-a.pct);const g=s[0],w=s[s.length-1];
  if(g.pct>0)out.push(`A Explora va millor a ${sj(g.k)[1]} (${g.ok}/${g.tot} temes)`+(w!==g?`; li costa més ${sj(w.k)[1]} (${w.ok}/${w.tot})`:'')+'.');
  const ad=r.ex.subj.filter(x=>x.lv&&r.ex.course&&x.lv!=r.ex.course);if(ad.length)out.push(`Treballa amb nivell adaptat a ${ad.map(x=>sj(x.k)[1]+' ('+x.lv+'è)').join(', ')}.`);
  if(r.ex.lowSubj.length)out.push(`Té exàmens per sota del 50% a ${r.ex.lowSubj.map(x=>sj(x.k)[1]).join(', ')}.`)}
 if(r.su){out.push(`A SpeakUp! ha fet ${r.su.done} de ${r.su.tot} missions (${r.su.stars} ⭐) i ha parlat ${r.su.min} min en anglès.`);if(r.su.weak.length)out.push(`Paraules a repassar: ${r.su.weak.slice(0,5).join(', ')}.`)}
 return out.join(' ')}
function heat(r){const t=T0(),start=t-55-((new Date(t*864e5).getUTCDay()+6)%7);const cells=[];
 for(let d=start;d<=t;d++){const m=(r.ex&&r.ex.dayMin[d]||0)+(r.su&&r.su.dayMin[d]||0);cells.push(`<i class="h${m<=0?0:m<5?1:m<15?2:m<30?3:4}" title="${new Date(d*864e5).toLocaleDateString('ca-ES',{timeZone:'UTC',day:'numeric',month:'short'})}: ${Math.round(m)} min"></i>`)}
 return `<div class="heat">${cells.join('')}</div><div class="hleg">Menys <i class="h0"></i><i class="h1"></i><i class="h2"></i><i class="h3"></i><i class="h4"></i> Més</div>`}
function profile(r){const m=document.createElement('div');m.className='modal';const ds=[...daysOf(r)].filter(d=>inWin(d,28)).length,al=alertsOf(r);
 m.innerHTML=`<div class="pf"><button class="x" aria-label="Tanca">✕</button>
 <header class="ph">${avatar(r,'xl')}<div><h2>${E(r.name)}</h2><p>${E(CUR.name||'')} · ${E(r.email||'')}</p><div class="tags"><span class="tag ${ring(r)}">${r.last?'Últim accés: '+when(r.last).toLowerCase():'No ha entrat mai'}</span>${streak(r)>=2?`<span class="tag fire">🔥 ${streak(r)} dies seguits</span>`:''}${al.map(a=>`<span class="tag ${a.lv}">${a.ic} ${E(a.t)}</span>`).join('')}</div></div>
  <div class="pnum"><b>${ds}</b><span>dies jugats<br>(4 setmanes)</span></div></header>
 <div class="pgrid"><div class="pmain">
  <section class="psec"><h3>📅 Activitat (últimes 8 setmanes)</h3>${heat(r)}</section>
  <section class="psec bl"><h3>🧭 Explora ${r.ex?`<span>${when(r.ex.last)} · ${fmt(minIn(r,7))} min aquesta setmana</span>`:''}</h3>
   ${r.ex?`<div class="subjc">${r.ex.subj.map(x=>`<div class="sc"><div class="sch">${sring(x.pct,sj(x.k)[2])}<div><b>${sj(x.k)[1]}</b><small>${x.ok} de ${x.tot} temes</small></div>${x.lv&&r.ex.course&&x.lv!=r.ex.course?`<span class="adapt">Nivell ${x.lv}è</span>`:''}</div>
    <div class="uch">${x.T.map((u,i)=>`<span class="${u.ok?'ok':u.b>0&&u.b<50?'low':u.n?'mid':''}" title="Tema ${i+1}: ${u.n}/12 estacions${u.b?' · examen '+u.b+'%':''}">${i+1}${u.ok?' ✓':u.b?' · '+u.b+'%':''}</span>`).join('')}</div></div>`).join('')}</div>
    ${r.ex.errs.length?`<h4>Errors recents</h4><ul class="errs">${r.ex.errs.slice(0,5).map(e=>`<li><span class="es" style="--c:${sj(e.s)[2]}">${sj(e.s)[0]}</span><b>${E(e.q)}</b>${e.a?`<small>Resposta correcta: ${E(e.a)}</small>`:''}</li>`).join('')}</ul>`:''}`:'<p class="muted">Encara no hi ha jugat.</p>'}</section>
  <section class="psec pl"><h3>💬 SpeakUp! ${r.su?`<span>${when(r.su.last)} · ${r.su.min} min parlant en total</span>`:''}</h3>
   ${r.su?`<div class="sunums"><div><b>${r.su.done}/${r.su.tot}</b><small>missions</small></div><div><b>${r.su.stars} ⭐</b><small>estrelles</small></div><div><b>${r.su.turns}</b><small>respostes</small></div><div><b>${r.su.friends}/4</b><small>amics</small></div></div>
    ${r.su.worlds.map(w=>`<div class="world"><b>${E(w.name)}</b><div class="uch">${w.m.map(x=>`<span class="${x[2]?'okp':''}">${E(x[1])}${x[2]?' '+'★'.repeat(x[2]):''}</span>`).join('')}</div></div>`).join('')}
    <div class="album"><span>📒 Àlbum d'adhesius</span><div class="ab"><i style="width:${pct(r.su.stickers,108)}%"></i></div><b>${r.su.stickers}/108</b></div>
    ${r.su.weak.length?`<h4>Paraules difícils</h4><div class="pills">${r.su.weak.map(w=>`<span>${E(w)}</span>`).join('')}</div>`:''}`:'<p class="muted">Encara no hi ha jugat.</p>'}</section>
 </div><aside class="pside"><section class="psec tut"><h3>📝 Per a la tutoria</h3><p id="sumtxt">${E(summaryText(r))}</p><button id="cp">📋 Copia per a l'agenda</button><button id="pr">🖨️ Imprimeix informe</button></section></aside></div></div>`;
 document.body.appendChild(m);document.body.classList.add('noscroll');const close=()=>{m.remove();document.body.classList.remove('noscroll')};
 m.querySelector('.x').onclick=close;m.onclick=e=>{if(e.target===m)close()};
 m.querySelector('#cp').onclick=()=>copy(summaryText(r),'Resum copiat.');m.querySelector('#pr').onclick=()=>{document.body.classList.add('printing');window.print();setTimeout(()=>document.body.classList.remove('printing'),500)};
 document.addEventListener('keydown',function k(e){if(e.key==='Escape'){close();document.removeEventListener('keydown',k)}})}

/* ---------- Excel ---------- */
function csv(){const head=['Alumne','Correu','Últim accés','Dies actius (període)','Minuts (període)','Explora: temes superats','Explora: temes totals',...['ca','es','en','ma'].map(k=>'Explora: '+sj(k)[1]),'SpeakUp: missions','SpeakUp: estrelles','SpeakUp: minuts parlant','Alertes'];
 const L=rowsShown().map(r=>[r.name,r.email||'',r.last?new Date(r.last).toLocaleDateString('ca-ES'):'Mai',[...daysOf(r)].filter(d=>inWin(d)).length,Math.round(minIn(r)),
  r.ex?r.ex.temesOk:'',r.ex?r.ex.temesTot:'',...['ca','es','en','ma'].map(k=>{const x=r.ex&&r.ex.subj.find(s=>s.k===k);return x?`${x.ok}/${x.tot}`:''}),
  r.su?r.su.done:'',r.su?r.su.stars:'',r.su?r.su.min:'',alertsOf(r).map(a=>a.t).join(' | ')]);
 const txt='﻿'+[head,...L].map(l=>l.map(x=>'"'+String(x).replace(/"/g,'""')+'"').join(';')).join('\r\n');
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([txt],{type:'text/csv'}));a.download=`seguiment_${(CUR.name||CUR.id).replace(/[^\wÀ-ÿ-]+/g,'_')}.csv`;a.click()}

/* ---------- inici ---------- */
(async()=>{app.innerHTML='<p class="loading"><span class="spin"></span> Carregant…</p>';try{await load()}catch(e){return loginView('No hi ha connexió a internet.')}
 try{await auth.getRedirectResult()}catch(e){loginView(errTxt(e.code||e.message))}
 auth.onAuthStateChanged(u=>{if(CREATING)return;if(u&&ME&&ME.email===String(u.email).toLowerCase())return;onUser(u).catch(e=>{console.warn(e);loginView('Error en entrar. Torna-ho a provar.')})})})();
