/* ===== Panell de seguiment: mateix Firebase i mateixos comptes que Explora ===== */
const FB_CFG={apiKey:"AIzaSyCtj2tZQdRfrEscevXyzeMwQiaOY57iGAU",authDomain:"balmesonlinecom.firebaseapp.com",projectId:"balmesonlinecom",storageBucket:"balmesonlinecom.firebasestorage.app",messagingSenderId:"740748900490",appId:"1:740748900490:web:3b1c724d0143c683245573"};
const SDK='https://www.gstatic.com/firebasejs/10.12.2/',DOMAIN='balmesonline.com',ADMINS=['pmurias6@gmail.com','pedro.murias@balmesonline.com'];
const $=s=>document.querySelector(s),app=$('#app');
const E=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let CREATING=false,fb,auth,db,ME=null,CLS=[],CUR=null,ROWS=[],SORT='name';
function toast(t){const e=$('#toast');e.textContent=t;e.classList.add('on');clearTimeout(e._t);e._t=setTimeout(()=>e.classList.remove('on'),3200)}
function js(src){return new Promise((ok,ko)=>{const s=document.createElement('script');s.src=src;s.onload=ok;s.onerror=ko;document.head.appendChild(s)})}
async function load(){if(fb)return;await js(SDK+'firebase-app-compat.js');await Promise.all([js(SDK+'firebase-auth-compat.js'),js(SDK+'firebase-firestore-compat.js')]);
 fb=window.firebase;if(!fb.apps.length)fb.initializeApp(FB_CFG);auth=fb.auth();db=fb.firestore()}

/* ---------- entrar ---------- */
function loginView(msg){$('#who').innerHTML='';
 app.innerHTML=`<section class="login"><div class="lcard"><div class="lic">📊</div><h1>Panell de seguiment</h1><p>Mira el progrés dels teus alumnes a tots els jocs de la Ludoteca.<br>Entra amb el teu compte de mestre d'Explora.</p>
 <form id="lf"><input id="em" autocomplete="username" inputmode="email" autocapitalize="off" spellcheck="false" placeholder="nom.cognom@${DOMAIN}"><div class="pw"><input id="pw" type="password" autocomplete="current-password" placeholder="Contrasenya"><button type="button" id="eye" aria-label="Mostra la contrasenya">👁️</button></div>
 <p class="err">${E(msg||'')}</p><button class="b1" id="go">Entra</button></form>
 <div class="or"><span>o bé</span></div><button class="b2" id="ms"><svg width="18" height="18" viewBox="0 0 21 21"><rect width="10" height="10" fill="#f25022"/><rect x="11" width="10" height="10" fill="#7fba00"/><rect y="11" width="10" height="10" fill="#00a4ef"/><rect x="11" y="11" width="10" height="10" fill="#ffb900"/></svg>Entra amb Microsoft</button>
 <small class="muted">Només per a mestres i administració. Els alumnes no hi tenen accés.</small></div></section>`;
 $('#eye').onclick=()=>{const p=$('#pw');p.type=p.type==='password'?'text':'password'};
 $('#lf').onsubmit=e=>{e.preventDefault();signPw($('#em').value,$('#pw').value)};$('#ms').onclick=signMs;
 setTimeout(()=>$('#em').focus(),50)}
const errTxt=c=>/too-many/.test(c)?'Massa intents. Torna-ho a provar d\'aquí a una estona.':/network/.test(c)?'No hi ha connexió.':/unauthorized-domain/.test(c)?'Aquesta web encara no està autoritzada a Firebase (Authentication → Settings → Authorized domains).':/popup-closed|cancelled/.test(c)?'':'No s\'ha pogut entrar. ('+c+')';
async function signPw(em,pw){em=String(em||'').trim().toLowerCase();pw=String(pw||'').trim();if(!em||!pw)return say('Escriu el correu i la contrasenya.');
 if(!em.includes('@'))em+='@'+DOMAIN;const btn=$('#go');btn.disabled=true;btn.textContent='Entrant…';
 try{await load()}catch(e){btn.disabled=false;btn.textContent='Entra';return say('No hi ha connexió.')}
 try{await auth.signInWithEmailAndPassword(em,pw);return}catch(e){const c=e.code||'';if(!/invalid-credential|wrong-password|user-not-found|invalid-login/.test(c)){btn.disabled=false;btn.textContent='Entra';return say(errTxt(c))}}
 // primer cop amb contrasenya: igual que a Explora (la contrasenya ha de coincidir amb la del document de mestre)
 const pl=pw.toLowerCase();let u=null;CREATING=true;try{u=(await auth.createUserWithEmailAndPassword(em,pl)).user}catch(e){CREATING=false;btn.disabled=false;btn.textContent='Entra';return say(/email-already-in-use/.test(e.code||'')?'El correu o la contrasenya no són correctes.':errTxt(e.code||e.message))}
 try{await db.collection('claims').doc(u.uid).set({email:em,pw:pl,t:Date.now()})}catch(e){CREATING=false;try{await u.delete()}catch(x){await auth.signOut()}btn.disabled=false;btn.textContent='Entra';return say('El correu o la contrasenya no són correctes.')}
 CREATING=false;onUser(auth.currentUser)}
async function signMs(){try{await load()}catch(e){return say('No hi ha connexió.')}
 const p=new fb.auth.OAuthProvider('microsoft.com');p.addScope('email');p.setCustomParameters({prompt:'select_account',tenant:'organizations'});
 try{await auth.signInWithPopup(p)}catch(e){const t=errTxt(e.code||e.message);if(t)say(t)}}
function say(m){const e=document.querySelector('.err');if(e)e.textContent=m}
async function out(){try{await auth.signOut()}catch(e){}ME=null;loginView()}

async function onUser(u){if(!u){loginView();return}
 const em=String(u.email||'').toLowerCase();app.innerHTML='<p class="loading">Carregant…</p>';
 let t=null;try{const d=await db.collection('teachers').doc(em).get();t=d.exists?d.data():null}catch(e){}
 const admin=ADMINS.includes(em)||!!(t&&t.admin);
 if(!t&&!admin){await auth.signOut();return loginView('Aquest compte no és de mestre. Demana a l\'administració que et doni d\'alta a Explora.')}
 ME={email:em,admin,name:(t&&t.name)||em.split('@')[0]};
 $('#who').innerHTML=`<span>${E(ME.name)}${admin?' · admin':''}</span><button id="out">Surt</button>`;$('#out').onclick=out;
 await loadClasses()}

/* ---------- classes ---------- */
async function loadClasses(){const seen=new Set(),L=[];const add=q=>q.forEach(d=>{if(!seen.has(d.id)){seen.add(d.id);L.push(Object.assign({id:d.id},d.data()))}});
 try{if(ME.admin)add(await db.collection('classes').get());else{add(await db.collection('classes').where('teacher','==',ME.email).get());try{add(await db.collection('classes').where('staffList','array-contains',ME.email).get())}catch(e){}}}
 catch(e){app.innerHTML=`<p class="loading">No s'han pogut carregar les classes (${E(e.code||e.message)}).</p>`;return}
 CLS=L.sort((a,b)=>(+a.course||0)-(+b.course||0)||String(a.name).localeCompare(b.name));
 if(!CLS.length){app.innerHTML='<section class="empty"><h2>Encara no tens cap classe</h2><p>Crea-la des del panell de mestres d\'Explora i torna aquí.</p></section>';return}
 const last=localStorage.getItem('panel.cls');openClass(CLS.find(c=>c.id===last)?last:CLS[0].id)}
const role=c=>ME.admin?'admin':c.teacher===ME.email?'tutor':'staff';

async function openClass(id){CUR=CLS.find(c=>c.id===id);localStorage.setItem('panel.cls',id);
 app.innerHTML=`${tabs()}<p class="loading">Carregant alumnes…</p>`;bindTabs();
 let q=db.collection('students').where('classId','==',id);if(role(CUR)==='tutor')q=db.collection('students').where('teacher','==',ME.email).where('classId','==',id);
 let st=[];try{(await q.get()).forEach(d=>st.push(Object.assign({uid:d.id},d.data())))}catch(e){app.innerHTML=`${tabs()}<p class="loading">Error en carregar els alumnes (${E(e.code||e.message)}).</p>`;bindTabs();return}
 // resums dels altres jocs
 const others=APPS.filter(a=>a.from==='app');let denied=false;
 await Promise.all(st.map(async s=>{s._apps={};await Promise.all(others.map(async a=>{try{const d=await db.collection('students').doc(s.uid).collection('apps').doc(a.id).get();if(d.exists)s._apps[a.id]=d.data()}catch(e){if(/permission/.test(e.code||''))denied=true}}))}));
 ROWS=st.map(s=>{const r={s,name:s.name||String(s.email||'').split('@')[0],email:s.email,a:{}};
  for(const A of APPS){try{r.a[A.id]=A.read(A.from==='student'?s:s._apps[A.id])}catch(e){r.a[A.id]=null}}
  const all=Object.values(r.a).filter(Boolean);r.last=Math.max(0,...all.map(x=>x.last||0));
  const days=new Set();all.forEach(x=>x.days.forEach(d=>days.add(d)));const t=dnToday();r.act7=[...days].filter(d=>d>t-7).length;r.days=days;return r});
 render(denied)}

function tabs(){return `<nav class="tabs">${CLS.map(c=>`<button data-c="${c.id}" class="${CUR&&c.id===CUR.id?'on':''}">${E(c.name||c.id)}<small>${c.course?c.course+'º':''}</small></button>`).join('')}</nav>`}
function bindTabs(){for(const b of document.querySelectorAll('[data-c]'))b.onclick=()=>openClass(b.dataset.c)}
const ago=t=>{if(!t)return'mai';const d=dnToday()-dnOf(t);return d<=0?'avui':d==1?'ahir':`fa ${d} dies`};
const dot=t=>{if(!t)return'off';const d=dnToday()-dnOf(t);return d<=2?'g':d<=7?'y':'r'};

function render(denied){const t=dnToday(),n=ROWS.length,act=ROWS.filter(r=>r.act7>0).length,never=ROWS.filter(r=>!r.last).length;
 const rows=[...ROWS].sort(SORT==='last'?(a,b)=>(a.last||0)-(b.last||0):SORT==='act'?(a,b)=>b.act7-a.act7:(a,b)=>a.name.localeCompare(b.name));
 const appUse=APPS.map(A=>({A,n:ROWS.filter(r=>r.a[A.id]&&[...r.a[A.id].days].some(d=>d>t-7)).length}));
 app.innerHTML=`${tabs()}
 <section class="kpis"><div class="k"><b>${n}</b><span>alumnes</span></div><div class="k g"><b>${act}</b><span>han jugat aquesta setmana</span></div>
  ${appUse.map(x=>`<div class="k" style="--c:${x.A.color}"><b>${x.n}</b><span>${x.A.icon} ${x.A.name} (7 dies)</span></div>`).join('')}
  <div class="k r"><b>${never}</b><span>encara no han entrat</span></div></section>
 ${denied?'<p class="warn">⚠️ Falten les regles noves de Firebase: encara no es poden veure els resums de SpeakUp.</p>':''}
 <div class="bar"><label>Ordena: <select id="sort"><option value="name">Nom</option><option value="last">Fa més temps que no juga</option><option value="act">Més actius</option></select></label><input id="q" placeholder="Cerca un alumne…"><button id="csv">⬇️ Excel (CSV)</button></div>
 ${n?`<div class="tw"><table><thead><tr><th class="sn">Alumne</th><th>Últim accés</th><th>Dies (7)</th>${APPS.map(A=>`<th colspan="2" class="ah" style="--c:${A.color}">${A.icon} ${A.name}</th>`).join('')}</tr></thead>
 <tbody>${rows.map((r,i)=>`<tr data-i="${ROWS.indexOf(r)}"><td class="sn"><span class="nm"><i class="dot ${dot(r.last)}"></i><b>${E(r.name)}</b></span></td><td>${ago(r.last)}</td><td><div class="wk">${[6,5,4,3,2,1,0].map(k=>`<i class="${r.days.has(t-k)?'on':''}"></i>`).join('')}</div></td>
  ${APPS.map(A=>{const x=r.a[A.id];return x?x.cells.map(c=>`<td class="ac"><b>${E(c.v)}</b><small>${E(c.l)}</small></td>`).join(''):`<td colspan="2" class="ac none">—</td>`}).join('')}</tr>`).join('')}</tbody></table></div>`:'<p class="loading">Aquesta classe encara no té alumnes que hagin entrat a Explora o SpeakUp.</p>'}
 <p class="muted foot">Punt verd: ha jugat els últims 2 dies · groc: aquesta setmana · vermell: fa més d'una setmana. Toca un alumne per veure'n el detall.</p>`;
 bindTabs();$('#sort').value=SORT;$('#sort').onchange=e=>{SORT=e.target.value;render(denied)};
 $('#q').oninput=e=>{const v=e.target.value.toLowerCase();for(const tr of document.querySelectorAll('tbody tr'))tr.style.display=tr.textContent.toLowerCase().includes(v)?'':'none'};
 for(const tr of document.querySelectorAll('tbody tr'))tr.onclick=()=>detail(ROWS[+tr.dataset.i]);
 $('#csv').onclick=csv}

function detail(r){const m=document.createElement('div');m.className='modal';
 m.innerHTML=`<div class="mc"><button class="x" aria-label="Tanca">✕</button><h2>${E(r.name)}</h2><p class="muted">${E(r.email||'')} · últim accés ${ago(r.last)}</p>
 ${APPS.map(A=>{const x=r.a[A.id];return `<section class="da" style="--c:${A.color}"><h3>${A.icon} ${A.name}${x?`<span>${ago(x.last)}${x.min7!=null?` · ${x.min7} min aquesta setmana`:''}</span>`:''}</h3>${x?x.detail():'<p class="muted">Encara no hi ha jugat.</p>'}</section>`}).join('')}</div>`;
 document.body.appendChild(m);const close=()=>m.remove();m.querySelector('.x').onclick=close;m.onclick=e=>{if(e.target===m)close()};
 document.addEventListener('keydown',function k(e){if(e.key==='Escape'){close();document.removeEventListener('keydown',k)}})}

function csv(){const head=['Alumne','Correu','Últim accés','Dies actius (7)'];APPS.forEach(A=>A.cellsHead=null);
 const lines=ROWS.map(r=>{const v=[r.name,r.email||'',r.last?new Date(r.last).toLocaleDateString('ca-ES'):'',r.act7];
  APPS.forEach(A=>{const x=r.a[A.id];(x?x.cells:[{},{}]).forEach((c,i)=>{v.push(c.v!=null?String(c.v).replace(' ⭐',''):'')})});return v});
 APPS.forEach(A=>{const s=ROWS.map(r=>r.a[A.id]).find(Boolean);(s?s.cells:[{l:'1'},{l:'2'}]).forEach(c=>head.push(A.name+' · '+c.l))});
 const txt='﻿'+[head,...lines].map(l=>l.map(x=>'"'+String(x).replace(/"/g,'""')+'"').join(';')).join('\n');
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([txt],{type:'text/csv'}));a.download=`seguiment_${(CUR.name||CUR.id).replace(/[^\w-]+/g,'_')}.csv`;a.click()}

/* ---------- inici ---------- */
(async()=>{app.innerHTML='<p class="loading">Carregant…</p>';try{await load()}catch(e){return loginView('No hi ha connexió a internet.')}
 auth.onAuthStateChanged(u=>{if(CREATING)return;if(u&&ME&&ME.email===String(u.email).toLowerCase())return;onUser(u).catch(e=>{console.warn(e);loginView('Error en entrar. Torna-ho a provar.')})})})();
