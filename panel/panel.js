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

/* ---------- classes i alumnes ---------- */
let SHOWALL=false,VIEW='resum',SUBJ_SEL=null,PER=+(localStorage.getItem('panel.per')||7),FAILSEL=0,CURSTU=null;
const PERS=[[7,'Setmana'],[30,'Mes'],[91,'Trimestre'],[3650,'Curs']];
const role=c=>ME.admin?'admin':c.teacher===ME.email?'tutor':'staff';
async function loadClasses(){document.body.classList.remove('lg');const seen=new Set(),L=[];const add=q=>q.forEach(d=>{if(!seen.has(d.id)){seen.add(d.id);L.push(Object.assign({id:d.id},d.data()))}});
 try{if(ME.admin)add(await db.collection('classes').get());else{add(await db.collection('classes').where('teacher','==',ME.email).get());try{add(await db.collection('classes').where('staffList','array-contains',ME.email).get())}catch(e){}}}
 catch(e){app.innerHTML=`<p class="loading">No s'han pogut carregar les classes (${E(e.code||e.message)}).</p>`;return}
 CLS=L.sort((a,b)=>(+a.course||0)-(+b.course||0)||String(a.name).localeCompare(b.name));
 if(!CLS.length){shell('<section class="empty"><div>🏫</div><h2>Encara no tens cap classe</h2><p>Crea-la des del panell de mestres d\'Explora i torna aquí.</p></section>');return}
 const last=localStorage.getItem('panel.cls');await openClass(CLS.find(c=>c.id===last)?last:CLS[0].id)}
async function openClass(id){CUR=CLS.find(c=>c.id===id);localStorage.setItem('panel.cls',id);shell('<p class="loading"><span class="spin"></span> Carregant alumnes…</p>');
 const mine=role(CUR)==='tutor';
 let st=[],ros=[];
 try{const q=mine?db.collection('students').where('teacher','==',ME.email).where('classId','==',id):db.collection('students').where('classId','==',id);(await q.get()).forEach(d=>st.push(Object.assign({uid:d.id},d.data())))}
 catch(e){shell(`<p class="loading">Error en carregar els alumnes (${E(e.code||e.message)}).</p>`);return}
 try{const q=role(CUR)==='admin'||!mine?db.collection('roster').where('classId','==',id):db.collection('roster').where('teacher','==',ME.email).where('classId','==',id);(await q.get()).forEach(d=>ros.push(Object.assign({email:d.id},d.data())))}catch(e){}
 ROWS=st.map(readStudent);const have=new Set(ROWS.map(r=>r.email.toLowerCase()));
 for(const x of ros)if(!have.has(String(x.email).toLowerCase()))ROWS.push(readStudent({uid:'r_'+x.email,name:x.name||x.email.split('@')[0],email:x.email,course:CUR.course}));
 ROWS.sort((a,b)=>a.name.localeCompare(b.name,'ca'));
 const subs=new Set();ROWS.forEach(r=>Object.keys(r.subj).forEach(k=>subs.add(k)));CUR.subs=['ca','es','en','oral','ma','bi','hi','fq'].filter(k=>subs.has(k));if(!CUR.subs.length)CUR.subs=['ca','es','en','ma'];
 route()}

/* ---------- navegació ---------- */
let NAVN=0;window.addEventListener('hashchange',()=>{NAVN++;if(CUR)route()});
const backBtn=()=>VIEW==='resum'&&!location.hash.startsWith('#alumne')?'':`<button id="back" class="backb" title="Torna enrere">←</button>`;
function route(){const h=decodeURIComponent(location.hash.slice(1));const [v,arg]=h.split('/');
 if(v==='alumne'){const r=ROWS.find(x=>x.uid===arg);if(r){CURSTU=r;return viewStudent(r)}}
 VIEW=['resum','assignatures','alumnes','informes'].includes(v)?v:'resum';if(v==='assignatures'&&arg)SUBJ_SEL=arg;
 ({resum:viewResum,assignatures:viewAssig,alumnes:viewAlumnes,informes:viewInformes})[VIEW]()}
const go=h=>{if(location.hash==='#'+h)route();else location.hash=h};
function shell(body,top){const ini=(ME.name||'').split(/[\s.]+/).map(w=>w[0]).slice(0,2).join('').toUpperCase();const R=CUR?role(CUR):'';
 const need=ROWS.filter(r=>alertsOf(r).length).length;
 const nav=[['resum','🏠','Resum'],['assignatures','📚','Assignatures'],['alumnes','👧','Alumnes',need],['informes','📄','Informes']];
 app.innerHTML=`<div class="lay"><aside class="side"><div class="sbrand">${LOGO}<div><b>Panell de seguiment</b><small>Centre d'Estudis Jaume Balmes</small></div></div>
 ${CLS.length?`<label class="cls2"><span class="cbad">${E(String((CUR&&(CUR.course||CUR.name))||'').replace(/[^0-9]/g,'').slice(0,1)||'·')}<i>${CUR&&+CUR.course>6?'ESO':'PRI'}</i></span><span class="ctx"><small>La teva classe</small><b>${E(CUR?(CUR.name||CUR.id):'')}</b><em>${ROWS.length} alumnes</em></span>${CLS.length>1?'<span class="cchev">⌄</span>':''}<select id="clsSel" aria-label="Canvia de classe">${CLS.map(c=>`<option value="${c.id}" ${CUR&&c.id===CUR.id?'selected':''}>${E(c.name||c.id)}</option>`).join('')}</select></label>`:''}
 <nav class="snav">${nav.map(([k,i,l,n])=>`<a href="#${k}" class="${VIEW===k?'on':''}"><i>${i}</i>${l}${n?`<em>${n}</em>`:''}</a>`).join('')}</nav>
 <div class="sme"><span class="mav">${E(ini)}</span><div>${E(ME.name)}<small>${ME.admin?'Administració':'Mestre/a'}</small></div><button id="out" title="Surt">⎋</button></div></aside>
 <main class="mn">${top||''}${body}</main></div>`;
 const cs=$('#clsSel');if(cs)cs.onchange=e=>openClass(e.target.value);
 document.querySelectorAll('[data-app]').forEach(b=>b.onclick=()=>{APPF=b.dataset.app;localStorage.setItem('panel.app',APPF);if(SUBJ_SEL&&!subsV().includes(SUBJ_SEL))SUBJ_SEL=null;route()});
 const bk=$('#back');if(bk)bk.onclick=()=>{if(NAVN>0){NAVN-=2;history.back()}else go('resum')};$('#out').onclick=out;
 for(const b of document.querySelectorAll('[data-per]'))b.onclick=()=>{PER=+b.dataset.per;localStorage.setItem('panel.per',PER);route()};
 const ob=$('#ordb');if(ob)ob.onclick=()=>{ORD=ORD==='asc'?'desc':'asc';try{localStorage.setItem('panel.ord',ORD)}catch(x){}const y=scrollY;route();setTimeout(()=>scrollTo(0,y),60)};
 const q=$('#srch');if(q){q.oninput=()=>{const v=q.value.toLowerCase().trim();const box=$('#srchres');const L=v?ROWS.filter(r=>r.name.toLowerCase().includes(v)).slice(0,8):[];
  box.innerHTML=L.map(r=>`<a href="#alumne/${encodeURIComponent(r.uid)}">${avatar(r,'sm')}${E(r.name)}</a>`).join('');box.hidden=!L.length}}}
function topbar(title,sub){return `<div class="top">${backBtn()}<div class="ttl"><h1>${title}</h1><p>${sub}</p></div>
 <div class="srchw"><input id="srch" placeholder="🔍 Cerca un alumne…" autocomplete="off"><div id="srchres" class="srchres" hidden></div></div></div>
 <div class="tools"><div class="tg"><small>Dades de</small>${appSeg()}</div><div class="tg"><small>Període</small><div class="seg">${PERS.map(([d,l])=>`<button data-per="${d}" class="${PER===d?'on':''}">${l}</button>`).join('')}</div></div><div class="tg"><small>Ordre de notes</small>${ordBtn()}</div></div>`}
const perTxt=()=>({7:'aquesta setmana',30:'aquest mes',91:'aquest trimestre',3650:'aquest curs'})[PER];

/* ---------- ordre de notes: pitjor primer (asc) o millor primer (desc) ---------- */
let ORD=(()=>{try{return localStorage.getItem('panel.ord')||'asc'}catch(e){return'asc'}})();
const cmpA=f=>(a,b)=>{const x=f(a),y=f(b);if(x==null&&y==null)return 0;if(x==null)return 1;if(y==null)return -1;return ORD==='asc'?x-y:y-x};
const appSeg=()=>`<div class="appf2" title="De quina web vols veure les dades">${[['all','Totes dues'],['ex','🧭 Explora'],['su','🗣️ SpeakUp']].map(([k,l])=>`<button data-app="${k}" class="${APPF===k?'on':''}">${l}</button>`).join('')}</div>`;
const ordBtn=()=>`<button class="ordb" id="ordb" title="Canvia l'ordre de totes les notes i percentatges">${ORD==='asc'?'⬆️ Pitjor primer':'⬇️ Millor primer'}</button>`;
/* ---------- utilitats de presentació ---------- */
const AVC=['#fde68a','#bfdbfe','#fbcfe8','#bbf7d0','#ddd6fe','#fed7aa','#a5f3fc','#e9d5ff'];
const ini=n=>String(n).split(/\s+/).map(w=>w[0]).slice(0,2).join('').toUpperCase();
function ring(r){const d=sinceDays(lst(r));return d==null?'off':d<=2?'g':d<=7?'y':'r'}
function avatar(r,cls=''){if(r.av!=null)return `<span class="av ${cls} ${ring(r)}"><img src="../speakup/img/av_${(+r.av||0)%12}.webp" alt=""></span>`;
 let h=0;for(const ch of r.name)h=(h*31+ch.charCodeAt(0))>>>0;return `<span class="av ${cls} ${ring(r)}" style="--b:${AVC[h%AVC.length]}"><i>${E(ini(r.name))}</i></span>`}
const chip=l=>{const c=LVC(l);return `<span class="chip" style="background:${c[2]};color:${c[3]}">${l||'—'}</span>`};
const sjb=(k,w)=>`<span class="sj" style="background:${sj(k)[2]}${w?';width:'+w+'px':''}">${sj(k)[0]}</span>`;
const pcol=a=>a==null?'#94a3b8':a>=85?'#15803d':a>=70?'#16a34a':a>=55?'#b45309':'#dc2626';
const bcol=a=>a==null?'#cbd5e1':a>=70?'#4ade80':a>=55?'#f59e0b':'#ef4444';
const bar=a=>`<div class="bar"><i style="width:${a||0}%;background:${bcol(a)}"></i></div>`;
function when(t){if(!t)return'mai';const d=sinceDays(t);return d<=0?'avui':d==1?'ahir':`fa ${d} dies`}
const DOW=['dg','dl','dt','dc','dj','dv','ds'];const dow=d=>DOW[new Date(d*864e5).getUTCDay()];
const dstr=d=>new Date(d*864e5).toLocaleDateString('ca-ES',{timeZone:'UTC',day:'numeric',month:'short'});
const ago=d=>{const k=dnToday()-d;return k<=0?'avui':k==1?'ahir':`fa ${k} dies`};
function copy(t,msg){(navigator.clipboard?navigator.clipboard.writeText(t):Promise.reject()).then(()=>toast(msg||'Copiat'),()=>prompt('Copia aquest text:',t))}

/* ---------- anàlisi de la classe ---------- */
function alertsOf(r){const A=[],d=sinceDays(lst(r));
 if(!lst(r))A.push({lv:'grey',t:'No ha entrat mai'});else if(d>7)A.push({lv:'red',t:`Fa ${d} dies que no practica`});
 for(const k in r.subj){const x=r.subj[k];if(x.lvl==='NA')A.push({lv:'red',t:`${sj(k)[1]}: per sota del 55%`});const tr=trendTxt(x);if(tr.s==='↘'&&x.lvl!=='NA')A.push({lv:'amber',t:`${sj(k)[1]} baixant`})}
 return A}
function weakItems(){const M={},SV=subsV();
 for(const r of ROWS){for(const k in r.subj){if(!SV.includes(k))continue;const x=r.subj[k];
  if(k==='oral'){for(const s of x.skills||[])if(s.a!=null){const id='oral|'+s.k;const m=M[id]||(M[id]={id,sj:'oral',name:'EN oral · '+s.name.split(' (')[0],sum:0,n:0,low:[],ex:{}});m.sum+=s.a;m.n++;if(s.a<55)m.low.push(r);for(const e of s.e||[]){const q=e.said&&e.model?`«${e.said}» en lloc de «${e.model}»`:e.model;m.ex[q]=(m.ex[q]||0)+1}}}
  else for(const c of x.comps||[])if(c.a!=null){const id=k+'|'+c.c;const m=M[id]||(M[id]={id,sj:k,name:compName(c.c),c:c.c,sum:0,n:0,low:[],ex:{}});m.sum+=c.a;m.n++;if(c.a<55)m.low.push(r)}}
  for(const e of (APPF==='su'?[]:r.errs)){const id=e.s+'|'+(e.c||'gen');const m=M[id];if(m){const q=`«${e.q}» → ${e.a}`;m.ex[q]=(m.ex[q]||0)+1}}}
 return Object.values(M).map(m=>{const top=Object.entries(m.ex).sort((a,b)=>b[1]-a[1])[0];return{...m,acc:Math.round(m.sum/m.n),top:top?{q:top[0],n:top[1]}:null}}).filter(m=>m.n>=2).sort((a,b)=>a.acc-b.acc)}
const inactive=()=>ROWS.filter(r=>!lst(r)||sinceDays(lst(r))>7);
const ready=()=>ROWS.filter(r=>{const L=Object.values(r.subj).filter(x=>x.acc!=null);return L.length>=2&&L.every(x=>x.acc>=85)});

/* ---------- RESUM ---------- */
function viewResum(){VIEW='resum';const t=dnToday(),a=t-PER+1,N=ROWS.length,act=ROWS.filter(r=>[...dOf(r)].some(d=>d>=a)).length;
 let n=0,f=0,pn=0,pf=0;for(const r of ROWS){const x=accIn(r,a,t),y=accIn(r,a-PER,a-1);n+=x.n;f+=x.f;pn+=y.n;pf+=y.f}
 const acc=n?Math.round(f/n*100):null,pacc=pn?Math.round(pf/pn*100):null,min=N?ROWS.reduce((s,r)=>s+mIn(r,a,t),0)/N:0,pmin=N?ROWS.reduce((s,r)=>s+mIn(r,a-PER,a-1),0)/N:0;
 const mis=ROWS.reduce((s,r)=>s+(r.subj.oral?r.subj.oral.done:0),0);
 const W=weakItems(),inact=inactive(),rd=ready();
 const groups=[];W.filter(w=>w.low.length).slice(0,3).forEach((w,i)=>groups.push({kind:'reforc',w,cls:i?'amber':'red',t:`Reforç · ${w.name}${w.sj!=='oral'?' ('+sj(w.sj)[0]+')':''}`,L:w.low}));
 if(rd.length)groups.push({kind:'repte',cls:'green',t:'Llestos per a un repte 🚀',sub:'+85% a totes les assignatures',L:rd});
 if(inact.length)groups.push({kind:'inactiu',cls:'grey',t:'Sense activitat fa +7 dies',L:inact,agenda:true});
 GROUPS=groups;
 const first=(ME.name||'').split(/[\s.]+/)[0];const hi=new Date().getHours()<14?'Bon dia':'Bona tarda';
 const trend=(v,p,u)=>v!=null&&p?(()=>{const d=Math.round(v-p);return d>=0?`<em class="up">▲ +${d}${u} vs període anterior</em>`:`<em class="dn">▼ ${d}${u} vs període anterior</em>`})():'';
 const lvRows=subsV().map(k=>{const c={AE:0,AN:0,AS:0,NA:0};let m=0;ROWS.forEach(r=>{const x=r.subj[k];if(x&&x.lvl){c[x.lvl]++;m++}});const avg=(()=>{const L=ROWS.map(r=>r.subj[k]&&r.subj[k].acc).filter(x=>x!=null);return L.length?levelOf(L.reduce((a,b)=>a+b,0)/L.length):null})();
  return m?`<div class="lv"><span>${sj(k)[1]}</span><div class="stack">${['AE','AN','AS','NA'].map(l=>c[l]?`<i style="width:${c[l]/m*100}%;background:${LVC(l)[2]};color:${LVC(l)[3]}">${c[l]}</i>`:'').join('')}</div><b>${avg||'—'}</b></div>`:''}).join('');
 shell(`
 <section class="kpis">
  <div class="k"><span class="ic" style="background:#e0edff">👧</span><div><b>${act}<small>/${N}</small></b><p>han practicat ${perTxt()}</p>${N-act?`<em class="dn">${N-act} sense activitat</em>`:'<em class="up">tota la classe!</em>'}</div></div>
  ${APPF==='su'?(()=>{const L=ROWS.map(r=>r.subj.oral&&r.subj.oral.acc).filter(x=>x!=null);const v=L.length?Math.round(L.reduce((a,b)=>a+b,0)/L.length):null;return `<div class="k"><span class="ic" style="background:#dcfce7">🎯</span><div><b>${v==null?'—':v+'%'}</b><p>encerts a la primera (SpeakUp)</p></div></div>`})():`<div class="k"><span class="ic" style="background:#dcfce7">🎯</span><div><b>${acc==null?'—':acc+'%'}</b><p>encerts a la primera (Explora)</p>${trend(acc,pacc,'')}</div></div>`}
  <div class="k"><span class="ic" style="background:#fef3c7">⏱️</span><div><b>${Math.round(min)}<small> min</small></b><p>mitjana per alumne</p>${trend(min,pmin,' min')}</div></div>
  ${APPF==='ex'?(()=>{const R=ROWS.filter(r=>Object.keys(r.tm).length);const tt=R.reduce((a,r)=>a+Object.values(r.tm).reduce((b,T)=>b+T.filter(x=>x.ok).length,0),0);return `<div class="k"><span class="ic" style="background:#e0edff">📘</span><div><b>${tt}</b><p>temes superats a Explora</p><em class="mu">${R.length} alumnes hi juguen</em></div></div>`})():`<div class="k"><span class="ic" style="background:#ede9fe">🗣️</span><div><b>${mis}</b><p>missions orals fetes (SpeakUp)</p><em class="mu">${ROWS.filter(r=>r.su).length} alumnes hi juguen</em></div></div>`}</section>
 <section class="g2">
  <div class="card"><h2>🎯 ${ORD==='asc'?'Què cal repassar a classe':'Continguts que van millor'} <small>${ORD==='asc'?'continguts amb menys encerts':'continguts amb més encerts'}</small></h2>
   ${W.length?W.slice().sort(cmpA(w=>w.acc)).slice(0,5).map(w=>`<a class="q" href="#assignatures/${w.sj}">${sjb(w.sj)}<div><b>${E(w.name)}</b><small>${w.top?'Error típic: '+E(w.top.q)+(w.top.n>1?` (${w.top.n} cops)`:''):sj(w.sj)[1]}</small></div>${bar(w.acc)}<div class="qr"><span style="color:${pcol(w.acc)}">${w.acc}%</span><small>${w.low.length} alumne${w.low.length==1?'':'s'}</small></div></a>`).join(''):'<p class="muted">Encara no hi ha prou respostes per saber què costa.</p>'}</div>
  <div class="card"><h2>👥 Grups per atendre <small>toca un grup per veure què fer</small></h2>
   ${groups.length?groups.map((g,i)=>`<button class="grp ${g.cls}" data-gi="${i}"><div><b>${E(g.t)}</b><small>${g.L.length} alumne${g.L.length==1?'':'s'}: ${E(g.L.slice(0,6).map(r=>r.name.split(' ')[0]).join(', '))}${g.L.length>6?` +${g.L.length-6}`:''}${g.sub?' · '+g.sub:''}</small></div><span class="gar">Veure →</span></button>`).join(''):'<div class="allok">🎉 Cap grup per atendre ara mateix.</div>'}</div></section>
 <section class="card" id="lvcard">${lvCard()}</section>
 <section class="card"><h2>📈 Constància de la classe <small>minuts per alumne · 14 dies</small></h2>${classChart()}</section>`,
 topbar(`${hi}, ${E(first.charAt(0).toUpperCase()+first.slice(1))} 👋`,`${E(CUR.name)} · ${perTxt()} · Explora i SpeakUp!`));
 wireLv();
 document.querySelectorAll('[data-gi]').forEach(b=>b.onclick=()=>groupDetail(groups[+b.dataset.gi]))}
let GROUPS=[];
/* ---- detall d'un grup: què és, per què hi són, què fer i amb qui ---- */
async function groupDetail(g){const m=document.createElement('div');m.className='drawer';
 m.innerHTML=`<div class="dw"><button class="x" aria-label="Tanca">✕</button><p class="loading"><span class="spin"></span></p></div>`;document.body.appendChild(m);
 const close=()=>{m.remove();document.body.classList.remove('noscroll')};document.body.classList.add('noscroll');m.onclick=e=>{if(e.target===m)close()};
 const esc=e=>{if(e.key==='Escape'){close();removeEventListener('keydown',esc)}};addEventListener('keydown',esc);
 const dw=m.querySelector('.dw');let body='',stuRows='',acts=[],extra='';
 const first=r=>r.name.split(' ')[0];
 if(g.kind==='reforc'){const w=g.w,isOral=w.sj==='oral',k=w.sj;const sk=isOral?w.id.split('|')[1]:null;const tip=isOral?(TIPS_SU[sk]||TIPS_SU.talk):tipFor(k,w.c);
  const avgAll=w.acc;const accOf=r=>{const x=r.subj[k];if(!x)return null;if(isOral){const s=(x.skills||[]).find(s=>s.k===sk);return s?s.a:null}const c=(x.comps||[]).find(c=>c.c===w.c);return c?c.a:null};
  stuRows=g.L.slice().sort(cmpA(accOf)).map(r=>`<a class="gs" href="#alumne/${encodeURIComponent(r.uid)}">${avatar(r,'sm')}<span>${E(r.name)}</span>${bar(accOf(r))}<b style="color:${pcol(accOf(r))}">${accOf(r)??'—'}%</b></a>`).join('');
  // exemples per treballar
  let ex=[];if(!isOral){const b=await bankFor(+(CUR.course||g.L[0].course||0),k);if(b){const cand=[];b.temes.forEach((T,ti)=>T.st.forEach(st=>{if(st.c===w.c)st.ex.forEach(e=>{if(e.q&&e.a!=null&&String(e.q).length<140)cand.push({...e,T:ti+1,n:st.n})})}));
   const cur=Math.min(...g.L.map(r=>{const x=r.subj[k];return x&&x.cur>=0?x.cur+1:99}));ex=cand.filter(e=>e.T<=Math.max(cur,1)+1).slice(-40);for(let i=ex.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[ex[i],ex[j]]=[ex[j],ex[i]]}ex=ex.slice(0,4);g._ex=cand.filter(e=>e.T<=Math.max(cur,1)+1)}}
  else{const seen=new Set();for(const r of g.L){const s=((r.subj.oral||{}).skills||[]).find(s=>s.k===sk);for(const e of (s&&s.e)||[]){if(!seen.has(e.model)){seen.add(e.model);ex.push({said:e.said,model:e.model,who:first(r)})}}}ex=ex.slice(0,4)}
  body=`<section><h3>📌 Què és aquest grup</h3><p>Alumnes que encerten <b>menys del 55%</b> a la primera en <b>${E(w.name.replace('EN oral · ',''))}</b>${isOral?' quan parlen a SpeakUp!':' ('+E(sj(k)[1])+', Explora)'}. Són els que més es beneficiaran d'una explicació en petit grup abans de continuar.</p></section>
  <section><h3>📊 Per què hi són</h3><div class="gst"><div><b style="color:${pcol(avgAll)}">${avgAll}%</b><small>mitjana de la classe en aquest contingut</small></div><div><b>${g.L.length}</b><small>alumnes per sota del 55%</small></div><div><b>${w.n}</b><small>alumnes amb dades</small></div></div>
   ${w.top?`<p class="mu">Error més repetit: ${E(w.top.q)}${w.top.n>1?` (${w.top.n} cops)`:''}</p>`:''}</section>
  <section><h3>💡 Què els passa</h3><div class="whybox">${E(tip.why)}</div></section>
  <section><h3>✅ Com treballar-ho (proposta de sessió de 30 min)</h3><ol class="plan">
   <li><b>Explicació (5–10 min).</b> ${E(tip.classe)}</li>
   <li><b>Pràctica guiada (10 min).</b> Resoldre junts ${ex.length?'aquests exemples':'exemples curts'}, en veu alta, explicant cada pas.</li>
   <li><b>${isOral?'A SpeakUp!':'A Explora'} (10 min).</b> ${isOral?'Repetir les missions on falla i fer «Learn it» abans de parlar.':`Fer les estacions de ${E(compName(w.c).toLowerCase())} amb nivell de reforç (fitxa de l'alumne → Nivell).`}</li>
   <li><b>A casa.</b> ${E(tip.casa)}</li></ol></section>
  ${ex.length?`<section><h3>✏️ Exemples per treballar a classe</h3>${isOral?ex.map(e=>`<div class="exq"><span>${e.said?`Diuen «${E(e.said)}»`:'Frase model'}</span><b>→ «${E(e.model)}»</b></div>`).join(''):ex.map(e=>`<div class="exq"><span>${E(e.q)}</span><b>→ ${E(e.a)}</b>${e.why?`<small>${E(e.why)}</small>`:''}<em>Tema ${e.T} · ${E(e.n)}</em></div>`).join('')}</section>`:''}`;
  acts=[['copy','📋 Copia el grup'],...(!isOral&&g._ex&&g._ex.length?[['print','🖨️ Imprimeix fitxa per al grup']]:[])]}
 else if(g.kind==='repte'){const W=weakItems();const pairs=[];const rf=(W[0]&&W[0].low)||[];g.L.forEach((r,i)=>{if(rf[i])pairs.push([r,rf[i],W[0].name])});
  stuRows=g.L.map(r=>`<a class="gs" href="#alumne/${encodeURIComponent(r.uid)}">${avatar(r,'sm')}<span>${E(r.name)}</span><span class="lvs">${subsV().filter(k=>r.subj[k]).map(k=>chip(r.subj[k].lvl)).join(' ')}</span></a>`).join('');
  body=`<section><h3>📌 Què és aquest grup</h3><p>Alumnes que tenen <b>85% o més d'encerts</b> a totes les assignatures on tenen dades. Ja dominen el que es treballa ara i poden avançar o ajudar.</p></section>
  <section><h3>✅ Idees per donar-los repte</h3><ol class="plan">
   <li><b>Repte final dels temes.</b> A Explora, l'estació «Repte final» de cada tema barreja tot el contingut i és més difícil.</li>
   <li><b>Tutoria entre iguals.</b> Que expliquin a un company del grup de reforç: explicar consolida el que saben.</li>
   <li><b>Anglès oral.</b> Les missions més llargues de SpeakUp! (Treasure hunt, Australia) i explicar-les a la classe.</li>
   <li><b>Problemes oberts.</b> Inventar problemes o preguntes per als companys sobre el tema actual.</li></ol></section>
  ${pairs.length?`<section><h3>🤝 Parelles suggerides (${E(pairs[0][2])})</h3>${pairs.map(([a,b])=>`<div class="pair">${avatar(a,'sm')}<b>${E(first(a))}</b><span>ajuda</span>${avatar(b,'sm')}<b>${E(first(b))}</b></div>`).join('')}</section>`:''}`;
  acts=[['copy','📋 Copia el grup']]}
 else{stuRows=g.L.map(r=>`<a class="gs" href="#alumne/${encodeURIComponent(r.uid)}">${avatar(r,'sm')}<span>${E(r.name)}</span><span class="mu sm">${lst(r)?'fa '+sinceDays(lst(r))+' dies':'no ha entrat mai'}</span></a>`).join('');
  const never=g.L.filter(r=>!lst(r)).length;
  body=`<section><h3>📌 Què és aquest grup</h3><p>Alumnes que fa <b>més d'una setmana</b> que no practiquen${APPF==='ex'?' a Explora':APPF==='su'?' a SpeakUp!':' a Explora ni a SpeakUp!'}${never?`, i ${never} que no hi han entrat mai`:''}.</p></section>
  <section><h3>📊 Per què importa</h3><p>Amb 10–15 minuts al dia és quan més es nota la millora. Si un alumne para unes setmanes, després li costa més tornar a agafar el ritme i el panell no té dades per avisar-te de què li costa.</p></section>
  <section><h3>✅ Què pots fer</h3><ol class="plan">
   <li><b>Avís a la família.</b> Copia un missatge per a l'agenda (botó de sota).</li>
   ${never?'<li><b>Comprova l\'accés.</b> Els que no han entrat mai potser no tenen la contrasenya: a Explora, fitxa de l\'alumne → Compte.</li>':''}
   <li><b>10 minuts a classe.</b> Deixa'ls jugar a l'aula uns minuts per reprendre l'hàbit.</li>
   <li><b>Pregunta'ls.</b> A vegades és que no tenen dispositiu a casa o que s'han encallat en una estació.</li></ol></section>`;
  acts=[['agenda','✉️ Avisos per a l\'agenda'],['copy','📋 Copia el grup']]}
 dw.innerHTML=`<button class="x" aria-label="Tanca">✕</button><div class="dwh ${g.cls}"><small>GRUP</small><h2>${E(g.t)}</h2><p>${g.L.length} alumne${g.L.length==1?'':'s'} · ${E(CUR.name)}</p></div>
  <div class="dwb">${body}<section><h3>👧 A qui va dirigit</h3><div class="gsl">${stuRows}</div></section>${extra}</div>
  <div class="dwa">${acts.map(([k,l],i)=>`<button class="${i?'ghost':'pr'}" data-act="${k}">${l}</button>`).join('')}</div>`;
 dw.querySelector('.x').onclick=close;dw.querySelectorAll('a.gs').forEach(a=>a.addEventListener('click',close));
 dw.querySelectorAll('[data-act]').forEach(b=>b.onclick=()=>{const k=b.dataset.act;
  if(k==='copy')copy(g.t+':\n'+g.L.map(r=>'· '+r.name).join('\n'),'Grup copiat');
  if(k==='agenda')copy(g.L.map(r=>lst(r)?`Hola! Fa ${sinceDays(lst(r))} dies que en/na ${first(r)} no practica a Explora ni a SpeakUp! Uns minuts al dia l'ajudaran molt. Gràcies!`:`Hola! Encara no hem vist en/na ${first(r)} a Explora ni a SpeakUp!. Pot entrar amb el correu de l'escola i la contrasenya de l'agenda. Gràcies!`).join('\n\n'),'Avisos copiats');
  if(k==='print')printGroupSheet(g)})}
function printGroupSheet(g){const w=g.w,items=(g._ex||[]).slice();for(let i=items.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[items[i],items[j]]=[items[j],items[i]]}const L=items.slice(0,12);
 const win=open('','_blank');if(!win)return toast('Permet les finestres emergents per imprimir');
 win.document.write(`<!DOCTYPE html><html lang="ca"><head><meta charset="utf-8"><title>Fitxa · ${E(w.name)}</title><style>body{font:15px/1.5 system-ui,sans-serif;max-width:720px;margin:24px auto;color:#111}h1{font-size:22px;margin:0}h2{font-size:15px;color:#555;margin:2px 0 18px}ol li{margin:0 0 16px}.ln{border-bottom:1px solid #999;height:22px;margin-top:6px}.sol{page-break-before:always}@media print{button{display:none}}</style></head><body>
 <button onclick="print()">🖨️ Imprimeix</button><h1>Repàs: ${E(w.name)}</h1><h2>${E(sj(w.sj)[1])} · Nom: ____________________ · Data: ________</h2>
 <ol>${L.map(e=>`<li>${E(e.q)}${e.w?`<div>${[e.a,...e.w].sort().map(o=>'☐ '+E(o)).join(' &nbsp; ')}</div>`:'<div class="ln"></div>'}</li>`).join('')}</ol>
 <div class="sol"><h2>Solucions</h2><ol>${L.map(e=>`<li><b>${E(e.a)}</b>${e.why?' — '+E(e.why):''}</li>`).join('')}</ol></div></body></html>`);win.document.close()}
let LVSJ=null,LVLV=null,LVSTU=null;
function lvCard(){const SV=subsV().filter(k=>ROWS.some(r=>r.subj[k]&&r.subj[k].lvl));if(!SV.length)return '<h2>📊 Nivell estimat per assignatura</h2><p class="muted">Encara no hi ha prou dades.</p>';
 if(!LVSJ||!SV.includes(LVSJ))LVSJ=SV[0];
 const avgOf=k=>{const L=ROWS.map(r=>r.subj[k]&&r.subj[k].acc).filter(x=>x!=null);return L.length?Math.round(L.reduce((a,b)=>a+b,0)/L.length):null};
 const rows=SV.map(k=>{const c={AE:0,AN:0,AS:0,NA:0};let m=0;ROWS.forEach(r=>{const x=r.subj[k];if(x&&x.lvl){c[x.lvl]++;m++}});const av=avgOf(k);
  return `<button class="lv ${k===LVSJ?'on':''}" data-lsj="${k}"><span>${sj(k)[1]}</span><div class="stack">${['AE','AN','AS','NA'].map(l=>c[l]?`<i data-llv="${l}" data-lsj2="${k}" class="${k===LVSJ&&LVLV===l?'sel':''}" style="width:${c[l]/m*100}%;background:${LVC(l)[2]};color:${LVC(l)[3]}" title="${c[l]} alumnes en ${l}">${c[l]}</i>`:'').join('')}</div><b>${levelOf(av)||'—'}</b></button>`}).join('');
 const k=LVSJ;let L=ROWS.filter(r=>r.subj[k]&&r.subj[k].acc!=null);if(LVLV)L=L.filter(r=>r.subj[k].lvl===LVLV);L.sort(cmpA(r=>r.subj[k].acc));
 const stu=LVSTU&&ROWS.find(r=>r.uid===LVSTU);
 const list=L.map(r=>{const x=r.subj[k],tr=trendTxt(x);return `<button class="sb ${stu===r?'on':''}" data-lst="${E(r.uid)}"><span class="snm">${avatar(r,'sm')}${E(r.name)}</span><div class="sbar"><i style="width:${x.acc}%;background:${LVC(x.lvl)[2]}"></i><u style="left:55%"></u><u style="left:70%"></u><u style="left:85%"></u></div><b style="color:${pcol(x.acc)}">${x.acc}%</b><span style="color:${tr.c}">${tr.s}</span></button>`}).join('');
 const det=stu?(()=>{const al=alertsOf(stu);return `<div class="sdet"><div class="nm">${avatar(stu)}<div><b>${E(stu.name)}</b><small>últim accés ${when(lst(stu))}</small></div></div>
  <div class="sdg">${subsV().filter(q=>stu.subj[q]).map(q=>{const x=stu.subj[q],tr=trendTxt(x);return `<div class="${q===k?'cur':''}"><span>${sj(q)[1]}</span>${chip(x.lvl)}<b>${x.acc==null?'—':x.acc+'%'}</b><em style="color:${tr.c}">${tr.s}${tr.t?' '+tr.t:''}</em></div>`}).join('')}</div>
  ${(()=>{const x=stu.subj[k];if(k==='oral'){const w=(x.skills||[]).filter(s=>s.a!=null).sort((a,b)=>a.a-b.a).slice(0,3);return w.length?`<p class="mu sm">Li costa més: ${E(w.map(s=>s.name.split(' (')[0]+' '+s.a+'%').join(' · '))}</p>`:''}const w=(x.comps||[]).filter(c=>c.a!=null).sort((a,b)=>a.a-b.a).slice(0,3);return w.length?`<p class="mu sm">A ${E(sj(k)[1])}, li costa més: ${E(w.map(c=>compName(c.c)+' '+c.a+'%').join(' · '))}</p>`:''})()}
  ${al.length?`<div class="tags">${al.slice(0,3).map(a=>`<span class="tag ${a.lv}">${E(a.t)}</span>`).join('')}</div>`:''}
  <a class="pr opn" href="#alumne/${encodeURIComponent(stu.uid)}">Obre la fitxa →</a></div>`})():`<div class="sdet empty2">👆 Toca un alumne de la llista per veure com està a cada assignatura.</div>`;
 return `<h2>📊 Nivell estimat per assignatura <small>toca una assignatura o un color per veure els alumnes</small></h2>
 <div class="lvwrap"><div class="lvl">${rows}<div class="lg">${LEVELS.map(l=>`<span><i style="background:${l[2]}"></i>${l[0]} ${l[0]==='AE'?'≥85%':l[0]==='AN'?'70–84%':l[0]==='AS'?'55–69%':'&lt;55%'}</span>`).join('')}</div></div>
 <div class="lvs2"><div class="lvh"><b>${sj(k)[1]}${LVLV?' · '+LVLV:''}</b><small>${L.length} alumne${L.length==1?'':'s'} · de menys a més encerts</small>${LVLV?'<button class="ghost sm" id="lvclr">✕ Tots els nivells</button>':''}</div><div class="slist">${list||'<p class="muted">Cap alumne.</p>'}</div></div>
 ${det}</div>`}
function wireLv(){const c=$('#lvcard');if(!c)return;const re=()=>{c.innerHTML=lvCard();wireLv()};
 c.querySelectorAll('[data-lsj]').forEach(b=>b.onclick=e=>{const lv=e.target.closest('[data-llv]');LVSJ=b.dataset.lsj;LVLV=lv?(LVLV===lv.dataset.llv&&LVSJ===b.dataset.lsj&&lv.classList.contains('sel')?null:lv.dataset.llv):null;re()});
 c.querySelectorAll('[data-lst]').forEach(b=>b.onclick=()=>{LVSTU=LVSTU===b.dataset.lst?null:b.dataset.lst;re();if(innerWidth<1100){const d=c.querySelector('.sdet');if(d)d.scrollIntoView({behavior:'smooth',block:'nearest'})}});
 const x=$('#lvclr');if(x)x.onclick=()=>{LVLV=null;re()}}
function classChart(){const t=dnToday(),D=[...Array(14)].map((_,i)=>t-13+i),N=Math.max(1,ROWS.length),GOAL=15;
 const v=D.map(d=>{let e=0,s=0;for(const r of ROWS){if(APPF!=='su')e+=r.exMin[d]||0;if(APPF!=='ex')s+=r.suMin[d]||0}return{d,e:e/N,s:s/N}});const mx=Math.max(GOAL*1.5,...v.map(x=>x.e+x.s)),H=130;
 return `<div class="cbars" style="--h:${H}px"><span class="goal" style="bottom:${GOAL/mx*H+20}px"><em>objectiu ${GOAL} min/dia</em></span>${v.map(x=>`<div class="cb ${x.d===t?'today':''}" title="${dow(x.d)}: ${Math.round(x.e+x.s)} min"><div class="cst"><i class="p" style="height:${x.s/mx*H}px"></i><i class="b" style="height:${x.e/mx*H}px"></i></div><span>${x.d===t?'avui':dow(x.d)}</span></div>`).join('')}</div>
 <div class="lg"><span><i style="background:#2563eb"></i>Explora</span><span><i style="background:#8b5cf6"></i>SpeakUp!</span></div>`}

/* ---------- ASSIGNATURES ---------- */
async function viewAssig(){VIEW='assignatures';const subs=subsV();if(!SUBJ_SEL||!subs.includes(SUBJ_SEL))SUBJ_SEL=subs.includes('ma')?'ma':subs[0];const k=SUBJ_SEL;
 const avgLv=s=>{const L=ROWS.map(r=>r.subj[s]&&r.subj[s].acc).filter(x=>x!=null);return L.length?levelOf(L.reduce((a,b)=>a+b,0)/L.length):null};
 const tabs=`<div class="stabs">${subs.map(s=>`<a href="#assignatures/${s}" class="${s===k?'on':''}" style="--c:${sj(s)[2]}">${sj(s)[1]} ${chip(avgLv(s))}</a>`).join('')}</div>`;
 const R=ROWS.filter(r=>r.subj[k]);const accs=R.map(r=>r.subj[k].acc).filter(x=>x!=null);const acc=accs.length?Math.round(accs.reduce((a,b)=>a+b,0)/accs.length):null;
 const befs=R.map(r=>r.subj[k].before).filter(x=>x!=null);const bef=befs.length?Math.round(befs.reduce((a,b)=>a+b,0)/befs.length):null;
 const nNA=R.filter(r=>r.subj[k].lvl==='NA').length;
 let unitsHTML='',kp3='';
 if(k==='oral'){const W=(ROWS.find(r=>r.su)||{}).su;const worlds=W?W.worlds:[];const ms=[];for(const w of worlds)for(const m of w.m)ms.push({id:m[0],name:m[1]});
  const st=ms.map(m=>{let d=0,s=0;for(const r of R){const x=(r.su.worlds||[]).flatMap(w=>w.m).find(y=>y[0]===m.id);if(x&&x[2]){d++;s+=x[2]}}return{...m,p:R.length?Math.round(d/R.length*100):0,stars:d?(s/d).toFixed(1):'—'}});
  unitsHTML=`<div class="card"><h2>🗺️ Missions de SpeakUp! <small>% de la classe que l'ha feta · estrelles de mitjana</small></h2><div class="units">${st.map(m=>`<div class="u ${m.p?'':'lock'}">${uring(m.p,'#7c3aed')}<b>${E(m.name)}</b><small>${m.p?'⭐ '+m.stars:'cap encara'}</small></div>`).join('')}</div></div>`;
  const dn=R.reduce((a,r)=>a+r.subj.oral.done,0);kp3=`<b>${R.length?(dn/R.length).toFixed(1).replace('.',','):0}<small>/${(R[0]&&R[0].subj.oral.tot)||16}</small></b><p>missions fetes (mitjana)</p>`}
 else{const course=+(CUR.course||(R[0]&&R[0].course)||0);const b=course?await bankFor(course,k):null;const nT=Math.max(0,...R.map(r=>r.subj[k].temesTot),b?b.temes.length:0);
  const U=[...Array(nT)].map((_,i)=>{let ok=0,sum=0,cnt=0,started=0;for(const r of R){const x=(r.tm[k]||[])[i];if(x){if(x.ok)ok++;if(x.b){sum+=x.b;cnt++}if(x.n)started++}}return{t:b&&b.temes[i]?b.temes[i].t:'Tema '+(i+1),p:R.length?Math.round(ok/R.length*100):0,ex:cnt?Math.round(sum/cnt):null,started}});
  unitsHTML=`<div class="card"><h2>📘 Temes del llibre <small>% de la classe que l'ha superat · nota mitjana de l'examen</small></h2><div class="units">${U.map((u,i)=>`<div class="u ${u.started?'':'lock'}">${uring(u.p,u.ex!=null&&u.ex<55?'#ef4444':sj(k)[2])}<b>T${i+1} ${E(u.t)}</b><small>${u.started?(u.ex!=null?'examen '+u.ex+'%':'en curs'):'sense començar'}</small></div>`).join('')||'<p class="muted">Encara no hi ha temes.</p>'}</div></div>`;
  const tt=R.reduce((a,r)=>a+r.subj[k].temesOk,0);kp3=`<b>${R.length?(tt/R.length).toFixed(1).replace('.',','):0}<small>/${nT||'—'}</small></b><p>temes superats (mitjana)</p>`}
 // alumnes
 const rows=[...R].filter(r=>passF(r,k)).sort(cmpA(r=>r.subj[k].acc));
 const weakOf=r=>{const x=r.subj[k];if(k==='oral'){const s=(x.skills||[]).filter(s=>s.a!=null).sort((a,b)=>a.a-b.a)[0];return s?s.name.split(' (')[0]:'—'}const c=(x.comps||[]).filter(c=>c.a!=null).sort((a,b)=>a.a-b.a)[0];return c&&c.a<85?compName(c.c):'—'};
 const W=weakItems().filter(w=>w.sj===k);
 // errors més repetits
 const EM={};if(k!=='oral'){for(const r of R)for(const e of r.errs)if(e.s===k){const q=e.q+'|'+e.a;const m=EM[q]||(EM[q]={q:e.q,a:e.a,c:e.c,who:new Set()});m.who.add(r.name.split(' ')[0])}}
 else for(const r of R)for(const s of r.subj.oral.skills||[])for(const e of s.e||[]){const q=(e.model||'')+'|'+s.k;const m=EM[q]||(EM[q]={q:e.said?`«${e.said}»`:e.q,a:e.model,c:s.name,who:new Set()});m.who.add(r.name.split(' ')[0])}
 const EL=Object.values(EM).sort((a,b)=>b.who.size-a.who.size).slice(0,4);
 shell(`${tabs}
 <section class="kpis">
  <div class="k"><span class="ic" style="background:#fef3c7">📊</span><div><b>${avgLv(k)||'—'}</b><p>nivell mitjà de la classe</p>${nNA?`<em class="dn">${nNA} alumne${nNA>1?'s':''} en NA</em>`:'<em class="up">ningú en NA</em>'}</div></div>
  <div class="k"><span class="ic" style="background:#dcfce7">🎯</span><div><b>${acc==null?'—':acc+'%'}</b><p>encerts a la primera (recents)</p>${acc!=null&&bef!=null?(acc-bef>=0?`<em class="up">▲ +${acc-bef} respecte al total</em>`:`<em class="dn">▼ ${acc-bef} respecte al total</em>`):''}</div></div>
  <div class="k"><span class="ic" style="background:#e0edff">📘</span><div>${kp3}</div></div>
  <div class="k"><span class="ic" style="background:#ede9fe">👧</span><div><b>${R.length}<small>/${ROWS.length}</small></b><p>alumnes amb dades</p></div></div></section>
 ${unitsHTML}
 <section class="g2 w">
  <div class="card"><h2>👧 Alumnes a ${sj(k)[1]} <small>${rows.length} de ${R.length} · primer qui necessita ajuda</small></h2>${filterBar(k)}
   ${rows.length?`<div class="tw"><table class="tb"><thead><tr><th>Alumne</th><th>Nivell</th><th>Encerts</th><th>${k==='oral'?'Missions':'Temes'}</th><th>On més falla</th><th>Tend.</th></tr></thead><tbody>
   ${rows.map(r=>{const x=r.subj[k],tr=trendTxt(x);return `<tr class="${x.lvl==='NA'?'r':x.lvl==='AS'?'a':''}" data-u="${E(r.uid)}"><td><div class="nm">${avatar(r,'sm')}<b>${E(r.name)}</b></div></td><td>${chip(x.lvl)}${x.adapt?`<sup class="ad">${x.adapt}è</sup>`:''}</td><td><span class="mini"><i style="width:${x.acc||0}%;background:${sj(k)[2]}"></i></span>${x.acc==null?'—':x.acc+'%'}</td><td>${k==='oral'?x.done+'/'+x.tot:x.temesOk+'/'+x.temesTot}</td><td class="mu">${E(weakOf(r))}</td><td style="color:${tr.c};font-size:17px">${tr.s}</td></tr>`}).join('')}</tbody></table></div>`:'<p class="muted">Cap alumne té dades en aquesta assignatura.</p>'}</div>
  <div class="card"><h2>🧩 ${ORD==='asc'?'Continguts que costen':'Continguts que van millor'} <small>tota la classe</small></h2>
   ${W.length?W.slice().sort(cmpA(w=>w.acc)).slice(0,5).map(w=>`<div class="cont"><div class="h"><span>${E(w.name.replace('EN oral · ',''))}</span><span style="color:${pcol(w.acc)}">${w.acc}%</span></div><small>${w.low.length} alumne${w.low.length==1?'':'s'} per sota del 55%</small>${bar(w.acc)}</div>`).join(''):'<p class="muted">Encara no hi ha prou respostes.</p>'}
   <h3>❌ Errors més repetits</h3>
   ${EL.length?EL.map(e=>`<div class="errq">«${E(e.q)}» → <b class="ok">${E(e.a)}</b><small>${e.who.size} alumne${e.who.size>1?'s':''}: ${E([...e.who].slice(0,5).join(', '))}${k==='oral'?'':' · '+E(compName(e.c||'gen'))}</small></div>`).join(''):'<p class="muted">Cap error recent.</p>'}</div></section>`,
 topbar('Assignatures',`${E(CUR.name)} · Explora i SpeakUp!`));
 document.querySelectorAll('tr[data-u]').forEach(tr=>tr.onclick=()=>go('alumne/'+encodeURIComponent(tr.dataset.u)));wireFilter(viewAssig)}
function uring(p,c){const r=22,C=2*Math.PI*r;return `<svg class="ring" viewBox="0 0 54 54"><circle cx="27" cy="27" r="${r}" fill="none" stroke="#edf1f7" stroke-width="6"/>${p?`<circle cx="27" cy="27" r="${r}" fill="none" stroke="${c}" stroke-width="6" stroke-linecap="round" stroke-dasharray="${(C*p/100).toFixed(1)} ${C.toFixed(1)}" transform="rotate(-90 27 27)"/>`:''}<text x="27" y="31" text-anchor="middle">${p?p+'%':'—'}</text></svg>`}

/* ---------- FILTRE PER WEB (Tot / Explora / SpeakUp) ---------- */
let APPF=localStorage.getItem('panel.app')||'all';
const subsV=()=>APPF==='su'?CUR.subs.filter(k=>k==='oral'):APPF==='ex'?CUR.subs.filter(k=>k!=='oral'):CUR.subs;
const lst=r=>APPF==='ex'?r.exLast:APPF==='su'?r.suLast:r.last;
function mIn(r,a,b){let m=0;if(APPF!=='su')for(const d in r.exMin)if(+d>=a&&+d<=b)m+=r.exMin[d];if(APPF!=='ex')for(const d in r.suMin)if(+d>=a&&+d<=b)m+=r.suMin[d];return m}
function dOf(r){const s=new Set();if(APPF!=='su')Object.keys(r.exMin).forEach(d=>s.add(+d));if(APPF!=='ex')Object.keys(r.suMin).forEach(d=>s.add(+d));return s}

/* ---------- FILTRES ---------- */
let FLT={st:'all',sj:'all',lv:'all',q:''},FAILF='all';
const ST_OPTS=[['all','Tots'],['help','Necessiten ajuda'],['ready','Llestos per a repte'],['active','Actius'],['inactive','Sense activitat +7 dies'],['never','No han entrat mai']];
function stOf(r,k){const d=sinceDays(lst(r));return k==='all'||(k==='help'&&alertsOf(r).length>0)||(k==='ready'&&ready().includes(r))||(k==='active'&&lst(r)&&d<=7)||(k==='inactive'&&lst(r)&&d>7)||(k==='never'&&!lst(r))}
function passF(r,fixSj){if(!stOf(r,FLT.st))return false;if(FLT.q&&!r.name.toLowerCase().includes(FLT.q.toLowerCase()))return false;
 const sjk=fixSj||FLT.sj;if(FLT.lv!=='all'){if(sjk==='all'){if(!Object.values(r.subj).some(x=>x.lvl===FLT.lv))return false}else if(!r.subj[sjk]||r.subj[sjk].lvl!==FLT.lv)return false}
 else if(sjk!=='all'&&!fixSj&&!r.subj[sjk])return false;return true}
function filterBar(fixSj){const cnt=k=>ROWS.filter(r=>stOf(r,k)).length;const any=FLT.st!=='all'||FLT.lv!=='all'||FLT.q||(!fixSj&&FLT.sj!=='all');
 return `<div class="fbar"><div class="fchips">${ST_OPTS.map(([k,l])=>{const n=cnt(k);return k!=='all'&&!n?'':`<button data-fs="${k}" class="${FLT.st===k?'on':''}">${l} <b>${n}</b></button>`}).join('')}</div>
 <div class="fsel">${fixSj?'':`<label>Assignatura<select id="fsj"><option value="all">Totes</option>${subsV().map(k=>`<option value="${k}" ${FLT.sj===k?'selected':''}>${sj(k)[1]}</option>`).join('')}</select></label>`}
 <label>Nivell<select id="flv"><option value="all">Tots</option>${['AE','AN','AS','NA'].map(l=>`<option ${FLT.lv===l?'selected':''}>${l}</option>`).join('')}</select></label>
 <input id="fq" placeholder="Nom de l'alumne…" value="${E(FLT.q)}">${any?'<button class="ghost sm" id="fclr">✕ Treu filtres</button>':''}</div></div>`}
function wireFilter(redraw){document.querySelectorAll('[data-fs]').forEach(b=>b.onclick=()=>{FLT.st=b.dataset.fs;redraw()});
 const a=$('#fsj');if(a)a.onchange=e=>{FLT.sj=e.target.value;redraw()};const l=$('#flv');if(l)l.onchange=e=>{FLT.lv=e.target.value;redraw()};
 const q=$('#fq');if(q){q.oninput=()=>{FLT.q=q.value;clearTimeout(q._t);q._t=setTimeout(()=>{const pos=q.selectionStart;redraw();const n=$('#fq');if(n){n.focus();n.setSelectionRange(pos,pos)}},250)}}
 const c=$('#fclr');if(c)c.onclick=()=>{FLT={st:'all',sj:'all',lv:'all',q:''};redraw()}}

/* ---------- ALUMNES ---------- */
let ASORT='need';
function viewAlumnes(){VIEW='alumnes';const t=dnToday();const subs=subsV();
 const score=r=>alertsOf(r).reduce((a,x)=>a+(x.lv==='red'?3:x.lv==='grey'?4:1),0);
 const avg=r=>{const v=subs.map(k=>r.subj[k]&&r.subj[k].acc).filter(x=>x!=null);return v.length?Math.round(v.reduce((a,b)=>a+b,0)/v.length):null};
 const L=[...ROWS].filter(r=>passF(r)).sort(ASORT==='nota'?cmpA(avg):ASORT.startsWith('s:')?cmpA(r=>r.subj[ASORT.slice(2)]&&r.subj[ASORT.slice(2)].acc):ASORT==='need'?(a,b)=>score(b)-score(a)||a.name.localeCompare(b.name):ASORT==='name'?(a,b)=>a.name.localeCompare(b.name):(a,b)=>(b.last||0)-(a.last||0));
 shell(`<div class="card"><div class="tbar"><h2>👧 Alumnes de ${E(CUR.name)} <small>${L.length} de ${ROWS.length}</small></h2><div class="seg sm">${[['need','Necessiten ajuda'],['nota','Nota mitjana'],['name','Nom'],['last','Últim accés']].map(([k,l])=>`<button data-s="${k}" class="${ASORT===k?'on':''}">${l}</button>`).join('')}</div><button class="ghost" id="csv">⬇️ Excel</button></div>${filterBar()}
 ${L.length?'':'<p class="muted">Cap alumne amb aquests filtres.</p>'}<div class="tw"><table class="tb"><thead><tr><th>Alumne</th><th>Últim accés</th><th>Setmana</th><th class="c">Mitjana</th>${subs.map(k=>`<th class="c sth ${ASORT==='s:'+k?'on':''}" data-s="s:${k}" title="Ordena per ${E(sj(k)[1])}">${sj(k)[0]} ${ASORT==='s:'+k?(ORD==='asc'?'↑':'↓'):'⇅'}</th>`).join('')}<th>Avisos</th></tr></thead><tbody>
 ${L.map(r=>{const al=alertsOf(r);return `<tr data-u="${E(r.uid)}" class="${al.some(a=>a.lv==='red'||a.lv==='grey')?'r':al.length?'a':''}"><td><div class="nm">${avatar(r,'sm')}<b>${E(r.name)}</b></div></td><td class="mu">${when(lst(r))}</td>
  <td><div class="dots7">${[6,5,4,3,2,1,0].map(k=>{const e=APPF!=='su'&&r.exMin[t-k],u=APPF!=='ex'&&r.suMin[t-k];return `<i class="${e&&u?'bp':e?'b':u?'p':''}" title="${dow(t-k)}"></i>`}).join('')}</div><small class="mu">${Math.round(mIn(r,t-6,t))} min</small></td><td class="c"><b style="color:${pcol(avg(r))}">${avg(r)??'—'}${avg(r)!=null?'%':''}</b></td>
  ${subs.map(k=>{const x=r.subj[k];const tr=trendTxt(x);return `<td class="c">${x?chip(x.lvl)+(x.acc!=null?`<small class="pc">${x.acc}%</small>`:'')+`<span style="color:${tr.c}"> ${tr.s==='→'?'':tr.s}</span>`:'<span class="mu">—</span>'}</td>`}).join('')}
  <td class="mu sm">${E(al.slice(0,2).map(a=>a.t).join(' · '))}</td></tr>`}).join('')}</tbody></table></div>
 <div class="lg"><span><i style="background:#2563eb"></i>Explora</span><span><i style="background:#8b5cf6"></i>SpeakUp</span><span><i style="background:linear-gradient(135deg,#2563eb 50%,#8b5cf6 50%)"></i>tots dos</span><span>· nivell: AE ≥85% · AN 70–84% · AS 55–69% · NA &lt;55% · fletxa = tendència</span></div></div>`,
 topbar('Alumnes',`${E(CUR.name)} · ${ROWS.length} alumnes`));
 document.querySelectorAll('[data-s]').forEach(b=>b.onclick=e=>{e.stopPropagation();if(ASORT===b.dataset.s&&ASORT.startsWith('s:')){ORD=ORD==='asc'?'desc':'asc';try{localStorage.setItem('panel.ord',ORD)}catch(x){}}ASORT=b.dataset.s;viewAlumnes()});
 document.querySelectorAll('tr[data-u]').forEach(tr=>tr.onclick=()=>go('alumne/'+encodeURIComponent(tr.dataset.u)));$('#csv').onclick=csv;wireFilter(viewAlumnes)}
function csv(){const subs=subsV();const head=['Alumne','Correu','Últim accés','Minuts (7 dies)',...subs.flatMap(k=>[sj(k)[1]+' nivell',sj(k)[1]+' encerts %']),'Avisos'];const t=dnToday();
 const L=ROWS.filter(r=>passF(r)).map(r=>[r.name,r.email,lst(r)?new Date(lst(r)).toLocaleDateString('ca-ES'):'Mai',Math.round(mIn(r,t-6,t)),...subs.flatMap(k=>{const x=r.subj[k];return[x&&x.lvl||'',x&&x.acc!=null?x.acc:'']}),alertsOf(r).map(a=>a.t).join(' | ')]);
 const txt='﻿'+[head,...L].map(l=>l.map(x=>'"'+String(x).replace(/"/g,'""')+'"').join(';')).join('\r\n');
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([txt],{type:'text/csv'}));a.download=`seguiment_${String(CUR.name||CUR.id).replace(/[^\wÀ-ÿ-]+/g,'_')}.csv`;a.click()}

/* ---------- INFORMES ---------- */
function reportText(r){const nom=r.name.split(' ')[0],t=dnToday(),d30=[...dOf(r)].filter(d=>d>t-30).length,out=[];
 if(!lst(r))return `${nom} encara no ha entrat a Explora ni a SpeakUp.`;
 out.push(`${nom} ${d30>=12?'practica amb molta regularitat':d30>=6?'practica amb regularitat':'practica poc'} (${d30} ${d30==1?'dia':'dies'} l'últim mes).`);
 const S=Object.entries(r.subj).filter(([k,x])=>x.acc!=null&&subsV().includes(k)).sort((a,b)=>b[1].acc-a[1].acc);
 if(S.length){const LOW={ca:'català',es:'castellà',en:"l'anglès",oral:"l'anglès oral",ma:'matemàtiques',bi:'biologia',hi:'història',fq:'física i química'};const g=S.filter(([,x])=>x.acc>=80).map(([k])=>LOW[k]||k);
  if(g.length)out.push(`Mostra un bon domini de ${g.slice(0,3).join(', ').replace(/, ([^,]*)$/,' i $1')}.`);
  const join=L=>L.join(', ').replace(/, ([^,]*)$/,' i $1');
  const weak=S.filter(([,x])=>x.acc<65).reverse().map(([k,x])=>{let w='';if(k==='oral'){const s=(x.skills||[]).filter(s=>s.a!=null).sort((a,b)=>a.a-b.a)[0];if(s)w=s.name.split(' (')[0].toLowerCase()}else{const c=(x.comps||[]).filter(c=>c.a!=null).sort((a,b)=>a.a-b.a)[0];if(c)w=compName(c.c).toLowerCase()}return{k,t:(LOW[k]||k)+(w?' ('+w+')':''),down:trendTxt(x).s==='↘'}});
  if(weak.length)out.push(`Li convé reforçar ${join(weak.slice(0,3).map(x=>x.t))}.`);
  const dn=weak.filter(x=>x.down).map(x=>LOW[x.k]||x.k);if(dn.length)out.push(`Les últimes setmanes ha baixat el rendiment en ${join(dn)}.`);
  const up=S.filter(([,x])=>trendTxt(x).s==='↗'&&x.acc>=65).map(([k])=>LOW[k]||k);if(up.length)out.push(`Progressa en ${up.slice(0,3).join(', ').replace(/, ([^,]*)$/,' i $1')}.`)}
 return out.join(' ')}
function viewInformes(){VIEW='informes';const RR=ROWS.filter(r=>passF(r));
 shell(`<div class="card"><div class="tbar"><h2>📄 Textos per als informes <small>${RR.length} de ${ROWS.length}</small></h2><button class="pr" id="cpall">📋 Copia tots</button><button class="ghost" id="csv">⬇️ Excel</button><button class="ghost" id="prall">🖨️ Imprimeix</button></div>
 ${filterBar()}<p class="muted">Un esborrany per alumne, fet amb les dades d'Explora i SpeakUp. Revisa'l i ajusta'l abans de posar-lo al butlletí.</p>
 ${RR.length?'':'<p class="muted">Cap alumne amb aquests filtres.</p>'}${RR.map(r=>`<div class="rep2"><div class="nm">${avatar(r,'sm')}<b><a href="#alumne/${encodeURIComponent(r.uid)}">${E(r.name)}</a></b><span class="lvs">${subsV().map(k=>r.subj[k]?`<span class="mu">${sj(k)[0]}</span>${chip(r.subj[k].lvl)}`:'').join(' ')}</span><button data-c="${E(r.uid)}" class="ghost sm">📋 Copia</button></div><p>${E(reportText(r))}</p></div>`).join('')}</div>`,
 topbar('Informes',`${E(CUR.name)} · esborranys per al butlletí`));
 $('#cpall').onclick=()=>copy(RR.map(r=>r.name+'\n'+reportText(r)).join('\n\n'),RR.length+' textos copiats');wireFilter(viewInformes);$('#csv').onclick=csv;$('#prall').onclick=()=>print();
 document.querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>{const r=ROWS.find(x=>x.uid===b.dataset.c);copy(reportText(r),'Text copiat')})}

/* ---------- INFORME DETALLAT ---------- */
let REPF='all';
const LOWN={ca:'català',es:'castellà',en:"anglès escrit",oral:"anglès oral",ma:'matemàtiques',bi:'biologia',hi:'història',fq:'física i química'};
const joinY=L=>L.join(', ').replace(/, ([^,]*)$/,' i $1');
const lvTxt=l=>({AE:'assoliment excel·lent',AN:'assoliment notable',AS:'assoliment satisfactori',NA:'no assoliment'})[l]||'sense prou dades';
function partsOf(r,k){const x=r.subj[k];if(!x)return[];return k==='oral'?(x.skills||[]).filter(s=>s.a!=null).map(s=>({id:s.k,n:s.name.split(' (')[0],a:s.a,cnt:s.n,before:s.n?Math.round(s.f/s.n*100):null})):(x.comps||[]).filter(c=>c.a!=null).map(c=>({id:c.c,n:compName(c.c),a:c.a,cnt:c.n,before:c.n?Math.round(c.f/c.n*100):null}))}
function habit(r){const t=dnToday();let e=0,u=0,d=0;for(let x=t-27;x<=t;x++){const ee=APPF!=='su'?r.exMin[x]||0:0,uu=APPF!=='ex'?r.suMin[x]||0:0;e+=ee;u+=uu;if(ee||uu)d++}
 let pe=0,pd=0;for(let x=t-55;x<=t-28;x++){const m=(APPF!=='su'?r.exMin[x]||0:0)+(APPF!=='ex'?r.suMin[x]||0:0);pe+=m;if(m)pd++}
 return{e:Math.round(e),u:Math.round(u),d,wk:Math.round((e+u)/4),prev:Math.round(pe/4),pd}}
function repData(r,F,k){const nom=r.name.split(' ')[0],ks=subsV().filter(x=>r.subj[x]);
 if(k==='all'){const h=habit(r),S=ks.filter(x=>r.subj[x].acc!=null).map(x=>[x,r.subj[x]]).sort((a,b)=>b[1].acc-a[1].acc);const ST=S.slice().sort(cmpA(e=>e[1].acc));
  const P=[];
  P.push(!lst(r)?`${nom} encara no ha entrat a ${APPF==='ex'?'Explora':APPF==='su'?'SpeakUp!':'Explora ni a SpeakUp!'}.`:
   `En les últimes 4 setmanes, ${nom} ha practicat ${h.d} ${h.d==1?'dia':'dies'} (uns ${h.wk} minuts per setmana${APPF==='all'&&h.e+h.u?`: ${h.e} min a Explora i ${h.u} min a SpeakUp!`:''}). ${h.d>=12?'És un hàbit molt constant.':h.d>=6?'És un ritme regular, però encara pot ser més constant.':'Practica poc: li aniria bé fer-ne una mica cada dia.'}${h.prev||h.pd?` ${h.wk>h.prev*1.25?'Ha practicat més que el mes anterior.':h.wk<h.prev*.75?'Ha practicat menys que el mes anterior.':''}`:''}`);
  if(S.length){const good=S.filter(([,x])=>x.acc>=70),bad=S.filter(([,x])=>x.acc<55),mid=S.filter(([,x])=>x.acc>=55&&x.acc<70);
   P.push(`Pel que fa als resultats, ${good.length?`va bé a ${joinY(good.map(([q,x])=>`${LOWN[q]||q} (${x.acc}%)`))}`:'encara no destaca en cap assignatura'}${mid.length?`; està en un nivell justet a ${joinY(mid.map(([q,x])=>`${LOWN[q]||q} (${x.acc}%)`))}`:''}${bad.length?`; i on més li costa és ${joinY(bad.map(([q,x])=>`${LOWN[q]||q} (${x.acc}%)`))}`:''}.`);
   const up=S.filter(([,x])=>trendTxt(x).s==='↗'),dn=S.filter(([,x])=>trendTxt(x).s==='↘');
   if(up.length||dn.length)P.push(`${up.length?`Ha millorat a ${joinY(up.map(([q,x])=>`${LOWN[q]||q} (${trendTxt(x).t} punts)`))}. `:''}${dn.length?`En canvi, ha baixat a ${joinY(dn.map(([q,x])=>`${LOWN[q]||q} (${trendTxt(x).t} punts)`))}, cal vigilar-ho.`:''}`.trim())}
  const strong=[],weak=[];ks.forEach(q=>partsOf(r,q).forEach(p=>{if(p.a>=80&&p.cnt>=3)strong.push([q,p]);if(p.a<60)weak.push([q,p])}));strong.sort((a,b)=>b[1].a-a[1].a);weak.sort((a,b)=>a[1].a-b[1].a);
  const errN=F.reduce((s,g)=>s+g.errs.length,0);
  if(weak.length)P.push(`Les dificultats més clares són ${joinY(weak.slice(0,3).map(([q,p])=>`${p.n.toLowerCase()} (${LOWN[q]||q}, ${p.a}%)`))}.${errN?` Ha fet ${errN} errors recents que es poden revisar a l'apartat «On falla».`:''}`);
  const rec=[];weak.slice(0,3).forEach(([q,p])=>{const tp=q==='oral'?(TIPS_SU[p.id]||TIPS_SU.talk):tipFor(q,p.id);rec.push({t:`${p.n} (${sj(q)[1]})`,d:tp.classe,c:tp.casa})});
  if(lst(r)&&habit(r).d<6)rec.unshift({t:'Hàbit',d:'Pactar uns minuts fixos cada dia (10–15 min) a classe o a casa.',c:'Posar una hora fixa per jugar-hi cada dia.'});
  const fam=!lst(r)?`Encara no ha començat a practicar a les plataformes. Pot entrar amb el correu de l'escola.`:
   `${nom} ${habit(r).d>=6?'practica amb regularitat':'hauria de practicar més sovint'}${strong.length?` i té bon domini de ${joinY(strong.slice(0,2).map(([q,p])=>p.n.toLowerCase()))}`:''}. ${weak.length?`A casa el podeu ajudar amb ${joinY(weak.slice(0,2).map(([q,p])=>p.n.toLowerCase()))}: ${(rec.find(x=>x.t!=='Hàbit')||{}).c||''}`:'Continueu animant-lo a practicar una mica cada dia.'}`;
  return{k,P,strong:strong.slice(0,5),weak:weak.slice(0,5),rec,fam,S,ST,h:lst(r)?habit(r):null}}
 // una assignatura
 const x=r.subj[k],parts=partsOf(r,k).sort((a,b)=>a.a-b.a),tr=trendTxt(x),P=[],nm=LOWN[k]||k;
 if(x.acc==null)P.push(`Encara no hi ha prou respostes de ${nm} per valorar-lo.`);
 else{P.push(`A ${nm}, ${nom} encerta a la primera el ${x.acc}% de les preguntes recents, que correspon a ${lvTxt(x.lvl)} (${x.lvl}).${x.before!=null?` Al llarg del curs portava un ${x.before}%, ${tr.s==='↗'?'així que està millorant':tr.s==='↘'?'així que ha baixat les últimes setmanes':'així que es manté estable'}.`:''}`);
  if(k==='oral')P.push(`Ha completat ${x.done} de ${x.tot} missions de SpeakUp!${x.stars?` amb ${x.stars} estrelles`:''}${x.min?` i ha parlat en anglès uns ${x.min} minuts en total`:''}.`);
  else if(x.temesTot)P.push(`${x.adapt?`Treballa amb el nivell adaptat de ${x.adapt}è. `:''}Té ${x.temesOk} de ${x.temesTot} temes superats${x.cur>=0?` i ara és al tema ${x.cur+1}`:''}.`);
  const g=parts.filter(p=>p.a>=80),b=parts.filter(p=>p.a<60);
  if(g.length)P.push(`Domina bé ${joinY(g.slice(-3).reverse().map(p=>`${p.n.toLowerCase()} (${p.a}%)`))}.`);
  if(b.length)P.push(`On més li costa és ${joinY(b.slice(0,3).map(p=>`${p.n.toLowerCase()} (${p.a}%)`))}.`)}
 const G=F.filter(g=>g.s===k),errs=G.reduce((s,g)=>s+g.errs.length,0);
 if(errs)P.push(`Té ${errs} errors recents concentrats sobretot a ${joinY(G.slice(0,2).map(g=>`«${g.name}»`))}.`);
 const rec=parts.filter(p=>p.a<70).slice(0,3).map(p=>{const tp=k==='oral'?(TIPS_SU[p.id]||TIPS_SU.talk):tipFor(k,p.id);return{t:p.n,w:tp.why,d:tp.classe,c:tp.casa}});
 const ex=G.flatMap(g=>g.errs.slice(-2).map(e=>({g,e}))).slice(0,4);
 return{k,P,parts,rec,ex,x}}
function repText(r,D){const L=[`${r.name} · ${D.k==='all'?'Informe general':sj(D.k)[1]}`,'',...D.P];
 if(D.k==='all'){if(D.strong.length)L.push('','Punts forts: '+D.strong.map(([q,p])=>`${p.n} (${sj(q)[1]}, ${p.a}%)`).join('; '));if(D.weak.length)L.push('A millorar: '+D.weak.map(([q,p])=>`${p.n} (${sj(q)[1]}, ${p.a}%)`).join('; '));if(D.rec.length)L.push('','Propostes:',...D.rec.map(x=>`- ${x.t}: ${x.d}`));L.push('','Per a la família: '+D.fam)}
 else{if(D.parts.length)L.push('','Per apartats: '+D.parts.slice().sort((a,b)=>b.a-a.a).map(p=>`${p.n} ${p.a}%`).join(' · '));if(D.rec.length)L.push('','Propostes:',...D.rec.map(x=>`- ${x.t}: ${x.d} A casa: ${x.c}`))}
 return L.join('\n')}
function repCard(r,F){const ks=subsV().filter(x=>r.subj[x]);if(REPF!=='all'&&!ks.includes(REPF))REPF='all';const D=repData(r,F,REPF);
 const tabs=`<div class="fchips sm rtabs">${[['all','📋 General'],...ks.map(q=>[q,sj(q)[1]])].map(([q,l])=>`<button data-rf="${q}" class="${REPF===q?'on':''}">${q==='all'?'':sjb(q)+' '}${l}</button>`).join('')}</div>`;
 const head=`<div class="rh"><h2>📋 Informe detallat <small>${REPF==='all'?'visió general':E(sj(REPF)[1])}</small></h2><div class="rb"><button class="ghost sm" id="rcp">📋 Copia</button><button class="ghost sm" id="rpr">🖨️ Imprimeix</button></div></div>${tabs}`;
 let body='';
 if(D.k==='all'){const h=D.h;
  body=`<div class="rgrid"><div class="rtxt">${D.P.map(p=>`<p>${E(p)}</p>`).join('')}</div>
  <div class="rside">${h?`<div class="rkpi"><div><b>${h.d}</b><small>dies practicats (4 setm.)</small></div><div><b>${h.wk}'</b><small>minuts per setmana</small></div><div><b>${when(lst(r))}</b><small>últim accés</small></div></div>`:''}
   ${D.ST.length?`<table class="rtab"><tr><th>Assignatura</th><th>Nivell</th><th>Ara</th><th>Abans</th><th></th></tr>${D.ST.map(([q,x])=>{const t=trendTxt(x);return `<tr data-rf="${q}"><td>${sjb(q)} ${E(sj(q)[1])}</td><td>${chip(x.lvl)}</td><td><b style="color:${pcol(x.acc)}">${x.acc}%</b></td><td class="mu">${x.before??'—'}${x.before!=null?'%':''}</td><td style="color:${t.c};font-weight:900">${t.s} ${t.t}</td></tr>`}).join('')}</table><small class="mu">Toca una assignatura per veure'n el detall.</small>`:''}</div></div>
  <div class="r3"><div><h3>💪 Punts forts</h3>${D.strong.length?D.strong.map(([q,p])=>`<div class="rl">${sjb(q)}<span>${E(p.n)}</span><b style="color:${pcol(p.a)}">${p.a}%</b></div>`).join(''):'<p class="mu">Encara cap apartat per sobre del 80%.</p>'}</div>
   <div><h3>🎯 A millorar</h3>${D.weak.length?D.weak.map(([q,p])=>`<div class="rl">${sjb(q)}<span>${E(p.n)}</span><b style="color:${pcol(p.a)}">${p.a}%</b></div>`).join(''):'<p class="mu">Cap apartat per sota del 60%. 🎉</p>'}</div>
   <div><h3>✅ Propostes</h3>${D.rec.length?D.rec.map(x=>`<div class="rr"><b>${E(x.t)}</b>${E(x.d)}</div>`).join(''):'<p class="mu">Continuar així i provar els reptes finals dels temes.</p>'}</div></div>
  <div class="rfam"><b>🏠 Per a la família</b><p>${E(D.fam)}</p><button class="ghost sm" id="rfam">Copia</button></div>`}
 else{const x=D.x;
  body=`<div class="rgrid"><div class="rtxt">${D.P.map(p=>`<p>${E(p)}</p>`).join('')}</div>
  <div class="rside"><div class="rkpi"><div><b style="color:${pcol(x.acc)}">${x.acc??'—'}${x.acc!=null?'%':''}</b><small>${x.rN?`${x.rF} de ${x.rN} bé a la primera`:'encerts recents'}</small></div><div><b>${chip(x.lvl)}</b><small>${lvTxt(x.lvl)}</small></div><div><b>${D.k==='oral'?`${x.done}/${x.tot}`:x.temesTot?`${x.temesOk}/${x.temesTot}`:'—'}</b><small>${D.k==='oral'?'missions':'temes superats'}</small></div></div>
   ${D.parts.length?`<h3>Per apartats</h3>${D.parts.slice().sort(cmpA(p=>p.a)).map(p=>`<div class="rp"><span>${E(p.n)}</span>${bar(p.a)}<b style="color:${pcol(p.a)}">${p.a}%</b><small class="mu">${p.cnt} resp.${p.before!=null&&Math.abs(p.a-p.before)>=4?` · ${p.a>p.before?'↗':'↘'}`:''}</small></div>`).join('')}`:''}</div></div>
  <div class="r3 two">${D.ex.length?`<div><h3>❌ Exemples d'errors</h3>${D.ex.map(({g,e})=>`<div class="rr"><b>${E(g.name)}</b>${g.src==='su'?`${e.said?`Va dir «${E(e.said)}» → `:''}«${E(e.model)}»`:`«${E(e.q)}» → ${E(e.a)}`}</div>`).join('')}</div>`:''}
   <div><h3>✅ Com ajudar-lo</h3>${D.rec.length?D.rec.map(x=>`<div class="rr"><b>${E(x.t)}</b><i>${E(x.w)}</i>🧱 ${E(x.d)}<br>🏠 ${E(x.c)}</div>`).join(''):'<p class="mu">Tots els apartats per sobre del 70%. Pot passar als reptes finals.</p>'}</div></div>`}
 return head+body}
function wireRep(r,F){const el=$('#irep');if(!el)return;
 el.querySelectorAll('[data-rf]').forEach(b=>b.onclick=()=>{REPF=b.dataset.rf;el.innerHTML=repCard(r,F);wireRep(r,F)});
 const D=()=>repData(r,F,REPF);
 $('#rcp').onclick=()=>copy(repText(r,D()),'Informe copiat');
 const fb=$('#rfam');if(fb)fb.onclick=()=>copy(D().fam,'Text per a la família copiat');
 $('#rpr').onclick=()=>{const w=open('','_blank');if(!w)return toast('Permet les finestres emergents per imprimir');
  w.document.write(`<!DOCTYPE html><html lang="ca"><head><meta charset="utf-8"><title>Informe · ${E(r.name)}</title><style>body{font:14px/1.6 system-ui,sans-serif;max-width:720px;margin:28px auto;color:#111;white-space:pre-wrap}h1{font-size:20px;margin:0 0 4px;white-space:normal}@media print{button{display:none}}</style></head><body><button onclick="print()">🖨️ Imprimeix</button><h1>Centre d'Estudis Jaume Balmes · ${E(CUR.name)}</h1>${E(repText(r,D()))}</body></html>`);w.document.close()}}

/* ---------- FITXA DE L'ALUMNE ---------- */
async function failList(r){const L=[];
 // Explora: errors agrupats per estació (amb el banc de preguntes)
 const groups={};for(const e of r.errs){const loc=await locateErr(r.course,r.lv[e.s],e);const key=loc?`${e.s}|${loc.course}|${loc.ti}|${loc.si}`:`${e.s}|c|${e.c||'gen'}`;
  const g=groups[key]||(groups[key]={src:'ex',s:e.s,c:e.c||(loc&&loc.st.c)||'gen',loc,errs:[]});g.errs.push({...e,loc})}
 for(const g of Object.values(groups)){const x=r.subj[g.s];const comp=x&&(x.comps||[]).find(c=>c.c===g.c);g.acc=comp?comp.a:null;g.rN=comp?comp.rN:0;g.rF=comp?comp.rF:0;g.before=comp&&comp.n?Math.round(comp.f/comp.n*100):null;
  g.name=g.loc?g.loc.st.n:compName(g.c);g.sub=`${sj(g.s)[1]}${g.loc?' · T'+(g.loc.ti+1):''}: ${compName(g.c)} · ${g.errs.length} error${g.errs.length>1?'s':''}`;L.push(g)}
 // competències fluixes sense errors recents
 for(const k in r.subj){if(k==='oral')continue;for(const c of r.subj[k].comps||[])if(c.a!=null&&c.a<60&&!L.some(g=>g.s===k&&g.c===c.c))L.push({src:'ex',s:k,c:c.c,rN:c.rN,rF:c.rF,name:compName(c.c),sub:`${sj(k)[1]} · ${c.n} respostes`,acc:c.a,before:c.n?Math.round(c.f/c.n*100):null,errs:[]})}
 // SpeakUp
 if(r.subj.oral)for(const s of r.subj.oral.skills||[])if(s.a!=null&&s.a<80&&(s.e||[]).length)L.push({src:'su',s:'oral',k:s.k,rN:s.rN,rF:s.rF,name:s.name,sub:`${s.ms.length?'Missions '+s.ms.slice(0,2).join(' i '):'SpeakUp'} · ${(s.e||[]).length} error${(s.e||[]).length>1?'s':''}`,acc:s.a,before:s.n?Math.round(s.f/s.n*100):null,errs:s.e||[],ms:s.ms});
 const ord=(a,b)=>(a.acc??50)-(b.acc??50)||b.errs.length-a.errs.length;
 const ex=L.filter(g=>g.src==='ex').sort(ord),su=L.filter(g=>g.src==='su').sort(ord);
 // primer els apartats amb errors concrets; les competències sense errors recents, al final
 ex.sort((a,b)=>(b.errs.length?1:0)-(a.errs.length?1:0)||ord(a,b));
 if(ORD==='desc'){ex.sort(cmpA(g=>g.acc));su.sort(cmpA(g=>g.acc))}
 return APPF==='ex'?ex:APPF==='su'?su:[...ex,...su]}
async function viewStudent(r){VIEW='alumnes';if(CURSTU&&CURSTU.__shown!==r.uid){SHOWALL=false;FAILSEL=0;FAILF='all';REPF='all'}r.__shown=r.uid;shell('<p class="loading"><span class="spin"></span> Preparant la fitxa…</p>');const F=await failList(r);if(CURSTU!==r)return;if(FAILSEL>=F.length)FAILSEL=0;
 const t=dnToday(),al=alertsOf(r),d30=[...dOf(r)].filter(d=>d>t-30).length;
 const tags=[...al.map(a=>`<span class="tag ${a.lv}">${a.lv==='red'?'📉':a.lv==='grey'?'🔒':'⚠️'} ${E(a.t)}</span>`),lst(r)?`<span class="tag green">📅 ${d30} dies practicats aquest mes</span>`:''].join('');
 const cards=subsV().filter(k=>r.subj[k]).map(k=>{const x=r.subj[k],tr=trendTxt(x);
  const pos=k==='oral'?`${x.done} de ${x.tot} missions`:x.adapt?`Treballa a nivell de ${x.adapt}è`:x.temesTot?`Tema ${x.cur<0?x.temesTot:x.cur+1} de ${x.temesTot}`:'';
  return `<div class="sc" style="--c:${sj(k)[2]}"><div class="t"><span>${sj(k)[1]}</span>${chip(x.lvl)}</div><b class="p">${x.acc==null?'—':x.acc+'%'}</b><small>${x.rN?`${x.rF} de ${x.rN} bé a la primera`:'encerts a la primera'} ${tr.t?`· <span style="color:${tr.c}">${tr.s} ${tr.t}</span>`:''}</small>
  ${x.before!=null&&x.acc!=null?`<div class="ba"><span>abans ${x.before}%</span><div class="bar"><i style="width:${x.before}%;background:#cbd5e1"></i></div><span>ara ${x.acc}%</span><div class="bar"><i style="width:${x.acc}%;background:${sj(k)[2]}"></i></div></div>`:''}<small>${pos}</small></div>`}).join('');
 const strong=[];for(const k in r.subj){if(!subsV().includes(k))continue;if(k==='oral'){for(const s of r.subj.oral.skills||[])if(s.a>=80)strong.push(['oral',s.name.split(' (')[0],s.a])}else for(const c of r.subj[k].comps||[])if(c.a>=80)strong.push([k,compName(c.c),c.a])}
 strong.sort((a,b)=>b[2]-a[2]);
 shell(`<div class="top">${backBtn()}<a class="back" href="#alumnes">Alumnes de ${E(CUR.name)}</a></div><div class="tools"><div class="tg"><small>Dades de</small>${appSeg()}</div><div class="tg"><small>Ordre de notes</small>${ordBtn()}</div></div>
 <section class="ph">${avatar(r,'xl')}<div><h1>${E(r.name)}</h1><p>${E(CUR.name)} · ${E(r.email)} · últim accés ${when(lst(r))}</p><div class="tags">${tags}</div></div>
  <div class="pbtn"><button class="pr" id="cprep">📋 Copia per a l'informe</button><button class="ghost" id="prst">🖨️ Imprimeix la fitxa</button></div></section>
 <section class="card irep" id="irep">${repCard(r,F)}</section>
 ${cards?`<section class="subs">${cards}</section>`:''}
 ${cards?`<p class="pcnote">ℹ️ El % funciona com la nota d'un examen: de les últimes respostes que ha donat (fins a 12 per apartat), quantes ha encertat <b>al primer intent</b>. Si en fa 10 i n'encerta 8, és un 80%. «Abans» és el mateix càlcul amb totes les respostes del curs. Les preguntes que no ha fet no compten.</p>`:''}
 <section class="fail"><div class="fl"><h2>🔎 On falla</h2><p class="s">Toca un apartat per veure els errors i com millorar-lo</p>
  ${F.length?`<div class="fchips sm">${[['all','Tot'],...[...new Set(F.map(g=>g.s))].map(k=>[k,sj(k)[1]])].map(([k,l])=>`<button data-ff="${k}" class="${FAILF===k?'on':''}">${l}</button>`).join('')}</div>`:''}
  ${F.length?['ex','su'].map(src=>{const G0=F.map((g,i)=>[g,i]).filter(([g])=>g.src===src&&(FAILF==='all'||g.s===FAILF)),lim=src==='ex'?6:4,G=SHOWALL?G0:G0.slice(0,lim);return G0.length?`<div class="grpL">${src==='ex'?'EXPLORA':'SPEAKUP · ANGLÈS ORAL'}</div>`+(G0.length>G.length?'':'')+G.map(([g,i])=>`<button class="it ${i===FAILSEL?'on':''}" data-f="${i}">${sjb(g.s)}<div><b>${E(g.name)}</b><small>${E(g.sub)}</small></div><em style="color:${pcol(g.acc)}">${g.acc==null?'—':g.acc+'%'}</em></button>`).join('')+(G0.length>G.length?`<button class="more" id="more">Veure'n ${G0.length-G.length} més ↓</button>`:''):''}).join(''):'<p class="muted">🎉 No hi ha cap apartat on falli de manera clara.</p>'}</div>
  <div class="fd" id="fd">${F.length?failDetail(r,F[FAILSEL]):'<p class="muted">Quan l\'alumne falli preguntes, aquí veuràs quins errors fa i com ajudar-lo.</p>'}</div></section>
 <section class="g2"><div class="card"><h2>⏱️ Quant practica <small>minuts per setmana · últimes 8 setmanes</small></h2>${weekChart(r)}</div>
  <div class="card"><h2>📝 Per a l'informe</h2><div class="rep">${E(reportText(r))}</div>
   ${strong.length?`<h3>💪 Punts forts</h3><div class="pills">${strong.slice(0,4).map(([k,n,a])=>`<span>${sj(k)[0]} · ${E(n)} ${a}%</span>`).join('')}</div>`:''}</div></section>`);
 $('#cprep').onclick=()=>copy(reportText(r),'Text copiat');$('#prst').onclick=()=>print();
 document.querySelectorAll('[data-f]').forEach(b=>b.onclick=()=>{FAILSEL=+b.dataset.f;document.querySelectorAll('[data-f]').forEach(x=>x.classList.toggle('on',x===b));$('#fd').innerHTML=failDetail(r,F[FAILSEL]);wireDetail(r,F[FAILSEL]);if(innerWidth<900)$('#fd').scrollIntoView({behavior:'smooth'})});
 document.querySelectorAll('#more').forEach(b=>b.onclick=()=>{SHOWALL=true;viewStudent(r)});
 document.querySelectorAll('[data-ff]').forEach(b=>b.onclick=()=>{FAILF=b.dataset.ff;const i=F.findIndex(g=>FAILF==='all'||g.s===FAILF);FAILSEL=i<0?0:i;viewStudent(r)});
 wireRep(r,F);
 if(F.length)wireDetail(r,F[FAILSEL])}
function failDetail(r,g){const tr=g.acc!=null&&g.before!=null?g.acc-g.before:null;
 const crumb=g.src==='ex'?`${sj(g.s)[1]}${g.loc?` › Tema ${g.loc.ti+1} · ${E(g.loc.T.t)}`:''} › ${E(compName(g.c))}`:`English oral › ${E((g.ms||[]).join(', ')||'SpeakUp')}`;
 const tip=g.src==='ex'?tipFor(g.s,g.c):(TIPS_SU[g.k]||TIPS_SU.talk);
 let errs='';
 if(g.src==='ex'){const M=new Map();for(const e of g.errs){const k=e.q+'|'+e.a;const m=M.get(k);if(m){m.n++;m.d=Math.max(m.d,e.d)}else M.set(k,{...e,n:1})}
  errs=[...M.values()].sort((a,b)=>b.n-a.n||b.d-a.d).map(e=>errCard(e,g)).join('')}
 else errs=g.errs.slice().reverse().map(e=>`<div class="er"><span>${e.q&&!e.said?'«'+E(e.q)+'»':''}${e.said?`va dir <b class="ans">«${E(e.said)}»</b>`:''}</span><span>model: <b class="ok">«${E(e.model)}»</b></span><small>${e.d&&dnYMD(e.d)!=null?ago(dnYMD(e.d)):''} · missió ${E(misName(r,e.m))}</small></div>`).join('');
 // què li passa: les explicacions dels errors típics del banc (ww) si n'hi ha
 let ww=[];if(g.src==='ex')for(const e of g.errs){const it=e.loc&&e.loc.e;if(it&&it.ww){if(e.g!=null&&it.w){const i=it.w.map(String).indexOf(String(e.g));if(i>=0&&it.ww[i])ww.push(it.ww[i])}else ww.push(it.ww[0])}}
 ww=[...new Set(ww)].slice(0,2);
 const app=g.src==='ex'?(g.loc?`Tornar a fer l'estació «${E(g.loc.st.n)}» del tema ${g.loc.ti+1}. A Explora pots posar-li nivell de reforç a ${E(sj(g.s)[1])} (fitxa de l'alumne → Nivell).`:`Repetir a Explora les estacions de ${E(compName(g.c).toLowerCase())} amb menys estrelles.`)
  :`Repetir ${g.ms&&g.ms.length?'les missions '+E(g.ms.join(' i ')):'les missions'} de SpeakUp! i fer servir «Learn it» abans de parlar.`;
 return `<div class="crumb">${crumb}</div><h2>${E(g.name)}</h2>
 <div class="mini3"><div><b style="color:${pcol(g.acc)}">${g.acc==null?'—':g.acc+'%'}</b><small>${g.rN?`${g.rF} de ${g.rN} bé a la primera (últimes respostes)`:'encerts a la primera'}</small></div><div><b>${g.errs.length}</b><small>errors recents</small></div><div><b style="color:${tr==null?'#64748b':tr>=4?'#16a34a':tr<=-4?'#dc2626':'#64748b'}">${tr==null?'—':tr>=4?'↗':tr<=-4?'↘':'→'}</b><small>${g.before!=null?`abans ${g.before}% · ${tr>=4?'millora':tr<=-4?'empitjora':'estable'}`:'tendència'}</small></div></div>
 ${errs?`<div class="sec">❌ Errors que ha fet</div>${errs}`:''}
 <div class="sec">💡 Què li passa</div><div class="whybox">${ww.length?ww.map(x=>E(x)).join('<br>')+'<br>':''}${E(tip.why)}</div>
 <div class="sec">✅ Com millorar-ho</div><div class="how"><div class="hw"><b>🧱 A classe</b>${E(tip.classe)}</div><div class="hw"><b>${g.src==='ex'?'🧭 A Explora':'🗣️ A SpeakUp!'}</b>${app}</div><div class="hw"><b>🏠 A casa</b>${E(tip.casa)}${g.src==='ex'&&g.loc?`<button class="go" id="fitxa">🖨️ Imprimeix fitxa</button>`:''}</div></div>`}
/* ---- explicació d'un error d'Explora: què li demanaven, on s'ha equivocat i per què ---- */
const ERRK={
 or:["Ordenar les paraules d'una frase","Ha de construir la frase en l'ordre correcte. Sol fallar quan no localitza el verb, quan comença per una paraula que no porta majúscula o quan posa els complements abans del verb."],
 err:["Trobar la paraula mal escrita","Ha de llegir la frase i trobar l'error. Si falla, sovint és perquè llegeix de pressa i reconeix la paraula pel sentit sense mirar com està escrita, o perquè no coneix la norma."],
 cloze:["Completar el text amb paraules","Ha de triar la paraula que encaixa a cada forat. L'error sol venir de no llegir la frase sencera, de confondre paraules semblants o de deixar-se enganyar per la paraula trampa."],
 ch:["Triar la resposta correcta","Ha triat una de les altres opcions. Sovint passa quan respon per la primera paraula que reconeix sense llegir tota la pregunta."],
 wr:["Escriure la resposta","Ha d'escriure la paraula exacta. Pot ser que sàpiga la resposta però l'escrigui amb una falta d'ortografia."],
 n:["Calcular i escriure el resultat","Ha d'escriure el número. Pot fallar per un error de càlcul, per no portar-se'n o per no entendre què demana la pregunta."],
 sp:["Escriure una paraula dictada","Ha d'escriure la paraula sencera. Els errors solen ser de lletres que sonen igual (b/v, s/ss, g/j) o d'accents."],
 gap:["Completar la lletra que falta","Ha de triar la lletra correcta. És un error d'ortografia: confon lletres que sonen igual."],
 seq:["Posar en ordre","Ha d'ordenar els elements. Sol fallar quan no té clar què va primer o quan no llegeix tots els elements abans de començar."],
 sort:["Classificar","Ha de posar cada element al grup correcte. Pot fallar per no conèixer el significat d'alguna paraula."],
 vf:["Cert o fals","Ha de decidir si l'afirmació és certa. Sovint s'equivoca amb les frases que són gairebé certes però tenen un detall incorrecte."],
 pa:["Fer parelles","Ha d'unir cada element amb la seva parella. Pot fallar per confondre dos significats semblants."],
 ps:["Resoldre un problema","Ha de llegir el problema, triar l'operació i calcular. L'error pot ser en entendre l'enunciat o en el càlcul."],
 rd:["Comprensió lectora","Ha de respondre a partir del text. Sol fallar quan no torna al text a buscar la resposta i respon de memòria."]};
function errCard(e,g){const it=e.loc&&e.loc.e,k=it&&it.k,K=ERRK[k]||null;let what='';
 if(it){if(k==='or')what=`<div class="ex1">Paraules desordenades: ${shuf(String(it.s).split(' '),e.a).map(w=>`<span class="wd">${E(w)}</span>`).join(' ')}</div><div class="ex1">Frase correcta: <b class="ok">${E(it.s)}</b></div>`;
  else if(k==='err')what=`<div class="ex1">${E(it.s).replace(new RegExp('\\b'+(it.bad||'').replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'\\b'),m=>`<b class="bad">${m}</b>`)}</div><div class="ex1">Havia de corregir <b class="bad">${E(it.bad||'')}</b> → <b class="ok">${E(it.fix||'')}</b></div>`;
  else if(k==='cloze'){let i=0;what=`<div class="ex1">${E(it.tx||'').replace(/___/g,()=>`<b class="ok">[${E((it.a||[])[i++]||'')}]</b>`)}</div>${it.w&&it.w.length?`<div class="ex1 mu">Paraula trampa: ${it.w.map(w=>`<span class="wd">${E(w)}</span>`).join(' ')}</div>`:''}`}
  else if(it.w&&Array.isArray(it.w)&&it.a!=null)what=`<div class="ex1">${E(it.q||e.q)}</div><div class="ex1">Opcions: <b class="ok">${E(it.a)}</b> ✓ ${it.w.map(w=>`<span class="wd">${E(w)}</span>`).join(' ')}</div>`;
  else if(k==='sp'||k==='gap')what=`<div class="ex1">Paraula: <b class="ok">${E(it.w)}</b></div>`;
  else what=`<div class="ex1">${E(it.q||e.q)}</div><div class="ex1">Resposta correcta: <b class="ok">${E(e.a)}</b></div>`}
 else what=`<div class="ex1">${E(e.q)}</div><div class="ex1">Resposta correcta: <b class="ok">${E(e.a)}</b></div>`;
 // per què s'ha pogut equivocar
 const why=[];if(e.g!=null){why.push(`Va respondre <b class="bad">${E(e.g)}</b>.`);if(it&&it.ww&&it.w){const i=it.w.map(String).indexOf(String(e.g));if(i>=0&&it.ww[i])why.push(E(it.ww[i]))}}
 if(it&&it.why)why.push(`<b>Explicació:</b> ${E(it.why)}`);
 if(K)why.push(`<b>Error probable:</b> ${E(K[1])}`);
 if(e.g==null&&it&&it.ww&&it.w&&it.w.length)why.push(`<b>Si va triar…</b><br>${it.w.map((w,i)=>it.ww[i]?`«${E(w)}»: ${E(it.ww[i])}`:'').filter(Boolean).join('<br>')}`);
 return `<div class="er2"><div class="eh"><span class="kk">${E(K?K[0]:e.q)}</span>${e.n>1?`<span class="nn">${e.n} cops</span>`:''}<small>${ago(e.d)}${e.loc?' · «'+E(e.loc.st.n)+'»':''}</small></div>${what}${why.length?`<div class="ewhy">💡 ${why.join('<br>')}</div>`:''}</div>`}
function shuf(a,seed){a=a.slice();let h=0;for(const c of String(seed))h=(h*31+c.charCodeAt(0))>>>0;for(let i=a.length-1;i>0;i--){h=(h*1103515245+12345)>>>0;const j=h%(i+1);[a[i],a[j]]=[a[j],a[i]]}return a}
function misName(r,id){for(const w of (r.su&&r.su.worlds)||[])for(const m of w.m)if(m[0]===id)return m[1];return id||''}
function wireDetail(r,g){const b=$('#fitxa');if(b)b.onclick=()=>printFitxa(r,g)}
function printFitxa(r,g){const st=g.loc.st,T=g.loc.T;const items=st.ex.filter(e=>e.q&&e.a!=null).slice(0,12);
 const w=open('','_blank');if(!w)return toast('Permet les finestres emergents per imprimir');
 w.document.write(`<!DOCTYPE html><html lang="ca"><head><meta charset="utf-8"><title>Fitxa · ${E(st.n)}</title><style>body{font:15px/1.5 system-ui,sans-serif;max-width:720px;margin:24px auto;color:#111}h1{font-size:22px;margin:0}h2{font-size:15px;color:#555;margin:2px 0 18px}ol li{margin:0 0 16px}.ln{border-bottom:1px solid #999;height:22px;margin-top:6px}.op{color:#333}.sol{page-break-before:always}.sol li{margin:0 0 6px}@media print{button{display:none}}</style></head><body>
 <button onclick="print()">🖨️ Imprimeix</button><h1>${E(st.n)}</h1><h2>${E(sj(g.s)[1])} · Tema ${g.loc.ti+1}: ${E(T.t)} · Nom: ____________________</h2>
 <ol>${items.map(e=>`<li>${E(e.q)}${e.w?`<div class="op">${[e.a,...e.w].sort().map(o=>'☐ '+E(o)).join(' &nbsp; ')}</div>`:'<div class="ln"></div>'}</li>`).join('')}</ol>
 <div class="sol"><h2>Solucions</h2><ol>${items.map(e=>`<li><b>${E(e.a)}</b>${e.why?' — '+E(e.why):''}</li>`).join('')}</ol></div></body></html>`);w.document.close()}
function weekChart(r){const t=dnToday(),W=[];for(let k=7;k>=0;k--){const b=t-k*7,a=b-6;let e=0,s=0,d=0;for(let x=a;x<=b;x++){const ee=APPF!=='su'?r.exMin[x]||0:0,ss=APPF!=='ex'?r.suMin[x]||0:0;e+=ee;s+=ss;if(ee||ss)d++}W.push({e,s,d,l:k==0?'aquesta':k==1?'passada':`fa ${k}`})}
 const GOAL=75,mx=Math.max(GOAL*1.25,...W.map(w=>w.e+w.s)),H=120,avg=Math.round(W.reduce((a,w)=>a+w.e+w.s,0)/8);
 return `<div class="wk" style="--h:${H}px"><span class="goal" style="bottom:${GOAL/mx*H+34}px"><em>objectiu ${GOAL} min/setmana</em></span>${W.map(w=>`<div class="wc"><strong>${Math.round(w.e+w.s)} min</strong><div class="cst" style="height:${(w.e+w.s)/mx*H}px"><i class="p" style="height:${w.e+w.s?w.s/(w.e+w.s)*100:0}%"></i><i class="b" style="height:${w.e+w.s?w.e/(w.e+w.s)*100:0}%"></i></div><div class="dots">${[0,1,2,3,4].map(i=>`<i class="${i<Math.min(5,w.d)?'on':''}"></i>`).join('')}</div><span class="${w.l==='aquesta'?'now':''}">${w.l}</span></div>`).join('')}</div>
 <div class="lg"><span><i style="background:#2563eb"></i>Explora</span><span><i style="background:#8b5cf6"></i>SpeakUp</span><span><i style="background:#16a34a;border-radius:50%"></i>dies practicats (de 5)</span><span class="r">Mitjana: ${avg} min/setmana</span></div>`}

/* ---------- inici ---------- */
(async()=>{app.innerHTML='<p class="loading"><span class="spin"></span> Carregant…</p>';try{await load()}catch(e){return loginView('No hi ha connexió a internet.')}
 try{await auth.getRedirectResult()}catch(e){loginView(errTxt(e.code||e.message))}
 auth.onAuthStateChanged(u=>{if(CREATING)return;if(u&&ME&&ME.email===String(u.email).toLowerCase())return;onUser(u).catch(e=>{console.warn(e);loginView('Error en entrar. Torna-ho a provar.')})})})();
