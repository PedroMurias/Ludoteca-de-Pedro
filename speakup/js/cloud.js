/* ---------- School account: same login as Explora (Firebase project balmesonlinecom) ----------
   Progress is saved in students/{uid}/priv/speakup, which the current Explora rules already allow
   (only the student can read or write it). Nothing in Explora reads or changes this document. */
const FB_CFG={apiKey:"AIzaSyCtj2tZQdRfrEscevXyzeMwQiaOY57iGAU",authDomain:"balmesonlinecom.firebaseapp.com",projectId:"balmesonlinecom",storageBucket:"balmesonlinecom.firebasestorage.app",messagingSenderId:"740748900490",appId:"1:740748900490:web:3b1c724d0143c683245573"};
const FB_SDK='https://www.gstatic.com/firebasejs/10.12.2/',SCHOOL='balmesonline.com';
let fbx=null,fauth=null,fdb=null,lastPush='';
function fbScript(src){return new Promise((ok,ko)=>{const s=document.createElement('script');s.src=src;s.async=true;s.onload=ok;s.onerror=ko;document.head.appendChild(s)})}
async function fbLoad(){if(fbx)return fbx;
 const t=new Promise((_,ko)=>setTimeout(()=>ko(new Error('timeout')),12000));
 await Promise.race([(async()=>{await fbScript(FB_SDK+'firebase-app-compat.js');await Promise.all([fbScript(FB_SDK+'firebase-auth-compat.js'),fbScript(FB_SDK+'firebase-firestore-compat.js')])})(),t]);
 fbx=window.firebase;if(!fbx.apps.length)fbx.initializeApp(FB_CFG);fauth=fbx.auth();fdb=fbx.firestore();return fbx}
const cloudDoc=uid=>fdb.collection('students').doc(uid).collection('priv').doc('speakup');
const firstNameOf=em=>{const w=String(em||'').split('@')[0].split(/[._-]+/).filter(Boolean)[0]||'Player';return w[0].toUpperCase()+w.slice(1)};
const cloudOn=()=>!!(S&&S.uid);

/* Sign in with the school email + the password from the agenda (same as Explora). Returns an error text or ''. */
async function schoolSignIn(em,pw){em=String(em||'').trim().toLowerCase();pw=String(pw||'').trim().toLowerCase();
 if(!em)return 'Write your school email.';if(!em.includes('@'))em+='@'+SCHOOL;
 if(!em.endsWith('@'+SCHOOL))return 'Use your school email (@'+SCHOOL+').';if(!pw)return 'Write your password.';
 try{await fbLoad()}catch(e){return 'No internet. Connect and try again.'}
 const BAD='Wrong email or password. Check your school diary.';
 const msg=c=>/too-many-requests/.test(c)?'Too many tries. Wait a little and try again.':/network/.test(c)?'No internet. Connect and try again.':/invalid-email/.test(c)?'Oops! Check your school email and try again. 🙏':'Oops! Something went wrong. Ask your teacher for help. 🙏';
 try{await fauth.signInWithEmailAndPassword(em,pw);return ''}
 catch(e){const c=e&&e.code||e.message||'';if(!/invalid-credential|wrong-password|user-not-found|invalid-login/.test(c))return msg(c)}
 // First time ever (never entered Explora either): create the account and prove the password, exactly like Explora does.
 let u=null;try{u=(await fauth.createUserWithEmailAndPassword(em,pw)).user}catch(e){const c=e&&e.code||'';return /email-already-in-use/.test(c)?BAD:msg(c)}
 try{await fdb.collection('claims').doc(u.uid).set({email:em,pw,t:Date.now()});return ''}
 catch(e){try{await u.delete()}catch(x){try{await fauth.signOut()}catch(y){}}return BAD}}

/* After signing in: load the cloud progress (or start it) and make it the current player. */
async function cloudEnter(){const u=fauth.currentUser;if(!u)return;const id='u_'+u.uid;
 let remote=null;try{const d=await cloudDoc(u.uid).get();if(d.exists&&d.data().p)remote=JSON.parse(d.data().p)}catch(e){console.warn(e)}
 const local=DB.profiles[id];
 if(remote){delete remote.mem;DB.profiles[id]=Object.assign(blankP(remote.name,remote.av),local?mergeP(local,remote):remote);if(local&&local.mem)DB.profiles[id].mem=local.mem}
 else if(!local){const cur=S&&!S.uid&&S.xp>0?S:null;
  DB.profiles[id]=Object.assign(blankP(firstNameOf(u.email),0),{world:DB.settings.worlds[0]||'w3'});
  if(cur&&await askYes(`<h2>Keep this progress?</h2><p style="margin:0;font-weight:800">This device has <b>${esc(cur.name)}</b>'s progress (${cur.stars} ⭐). Is it yours? Save it in your account?</p>`))
   {const oid=Object.keys(DB.profiles).find(k=>DB.profiles[k]===cur);DB.profiles[id]=Object.assign(JSON.parse(JSON.stringify(cur)),{name:DB.profiles[id].name});if(oid)delete DB.profiles[oid]}}
 Object.assign(DB.profiles[id],{uid:u.uid,email:u.email});useProfile(id);lastPush='';await cloudPush(true);hdr()}
const askYes=html=>new Promise(res=>modal(`${html}<div style="display:flex;gap:10px;justify-content:center"><button class="btn b" data-y>Yes</button><button class="btn g" data-n>No</button></div>`,(m,close)=>{m.querySelector('[data-y]').onclick=()=>{close();res(true)};m.querySelector('[data-n]').onclick=()=>{close();res(false)}}));

/* ---------- Sync ----------
   Every change is saved on the device at once and sent to the cloud a few seconds later.
   Two devices never wipe each other: progress is merged (best stars, all stickers, all days...). */
function mergeP(a,b){if(!a)return b;if(!b)return a;const nw=(a._t||0)>=(b._t||0)?a:b,old=nw===a?b:a;
 const m=(x,y,newer)=>{if(Array.isArray(x)||Array.isArray(y)){const out=[...(x||[])];const seen=new Set(out.map(v=>JSON.stringify(v)));for(const v of y||[]){const k=JSON.stringify(v);if(!seen.has(k)){seen.add(k);out.push(v)}}return out}
  if(typeof x==='number'&&typeof y==='number')return Math.max(x,y);
  if(x&&y&&typeof x==='object'&&typeof y==='object'){const o={};for(const k of new Set([...Object.keys(x),...Object.keys(y)]))o[k]=k in x&&k in y?m(x[k],y[k],newer):(k in x?x[k]:y[k]);return o}
  return newer?x:y};
 const o={};for(const k of new Set([...Object.keys(nw),...Object.keys(old)])){
  o[k]=['name','av','world','prog','uid','email','_t'].includes(k)?(k in nw?nw[k]:old[k]):(k in nw&&k in old?m(nw[k],old[k],true):(k in nw?nw[k]:old[k]))}
 return o}
/* S.mem (what the buddies remember: favourite sport/food/animal, pet) is LOCAL-ONLY by decision:
   it never leaves the device. It is stripped from the sync snapshot, from the pushed profile and
   from anything merged in from the cloud, so what a child tells a buddy stays on this tablet. */
const snapOf=p=>JSON.stringify(Object.assign({},p,{_t:0,mem:undefined}));
const authed=()=>cloudOn()&&fauth&&fauth.currentUser&&fauth.currentUser.uid===S.uid;
/* Bring the cloud copy and merge it into this device. Returns true if something new arrived. */
async function cloudPull(){if(!authed())return false;const uid=S.uid;
 try{const d=await cloudDoc(uid).get();if(!d.exists||!d.data().p)return false;const r=JSON.parse(d.data().p);delete r.mem;
  if(!S||S.uid!==uid)return false;const before=snapOf(S),localMem=S.mem,merged=mergeP(S,r);
  for(const k of Object.keys(S))if(!(k in merged)&&k!=='mem')delete S[k];Object.assign(S,merged);if(localMem)S.mem=localMem;else delete S.mem;
  const changed=snapOf(S)!==before;if(changed)save(true);return changed}catch(e){console.warn('cloud pull',e);return false}}
/* Send this device's progress (merged with the cloud first, so nothing from another device is lost). */
/* Short summary for the teachers' panel (field apps.speakup of students/{uid}, which the current Explora rules already let the student write and the tutor read): only numbers, no recordings or answers. */
function appSummary(){return{app:'speakup',v:1,name:S.name,av:S.av||0,email:S.email||'',last:Date.now(),
 days:(S.days||[]).filter(d=>d!=='old').slice(-90),secd:Object.fromEntries(Object.entries(S.secd||{}).slice(-60)),stars:S.stars||0,xp:S.xp||0,sec:S.sec||0,turns:S.turns||0,
 stickers:Object.keys(S.stickers||{}).length,words:(S.words||[]).length,badges:(S.badges||[]).length,friends:(S.chatted||[]).length,
 weak:Object.entries(S.weak||{}).sort((a,b)=>b[1]-a[1]).slice(0,8).map(x=>x[0]),
 worlds:WORLDS.map(w=>({id:w.id,name:w.name,m:w.missions.map(m=>[m.id,m.place||m.title,S.done[m.id]||0])})),
 sk:Object.fromEntries(Object.entries(S.sk||{}).map(([k,v])=>[k,{name:SKILLN[k]||k,n:v.n,f:v.f,h:v.h,ms:v.ms.map(id=>{const r=findMission(id);return r&&r.m?(r.m.place||r.m.title):id}),e:v.e}]))}}
function saveSummary(){const ref=fdb.collection('students').doc(S.uid),sm=appSummary();
 // the document already exists if the student has used Explora: only touch our field
 return ref.update({'apps.speakup':sm}).catch(e=>{if(!/not-found/.test(e&&e.code||''))return console.warn('summary',e&&e.code);
  return ref.set({email:String(S.email||fauth.currentUser.email||'').toLowerCase(),name:S.name||'',classId:null,teacher:null,apps:{speakup:sm}},{merge:true}).catch(x=>console.warn('summary',x&&x.code))})}
let pushing=null;
async function cloudPush(force,quick){if(!authed())return;const snap=snapOf(S);if(!force&&snap===lastPush)return;
 if(pushing)return pushing;
 pushing=(async()=>{try{if(!quick)await cloudPull();S._t=Date.now();save(true);
  await cloudDoc(S.uid).set({p:JSON.stringify(Object.assign({},S,{mem:undefined})),t:S._t});lastPush=snapOf(S);
  saveSummary()}catch(e){console.warn('cloud save',e)}finally{pushing=null}})();return pushing}
let kickT=null;function cloudKick(){if(!cloudOn())return;clearTimeout(kickT);kickT=setTimeout(()=>cloudPush(),3000)}
setInterval(()=>cloudPush(),20000);
document.addEventListener('visibilitychange',async()=>{if(!cloudOn())return;
 if(document.visibilityState==='hidden')cloudPush(false,true);
 else if(await cloudPull()){hdr();if(!T)route()}});
window.addEventListener('pagehide',()=>cloudPush(false,true));

/* On opening the app with a school player: reconnect quietly and bring the newest progress from other devices. */
async function cloudResume(){if(!cloudOn())return;try{await fbLoad()}catch(e){return}
 const un=fauth.onAuthStateChanged(async u=>{un();if(!(u&&S&&u.uid===S.uid))return;
  const got=await cloudPull();lastPush='';await cloudPush(true);if(got){hdr();if(!T)route()}})}

async function schoolSignOut(){await cloudPush(true);const id=DB.current;try{if(fauth)await fauth.signOut()}catch(e){}
 delete DB.profiles[id];DB.current=null;S=null;save();hdr();location.hash='players';route()}

/* Login form (used on the welcome page and in a pop-up) */
const loginForm=()=>`<form class="lform" onsubmit="return false">
 <button type="button" class="lgoog"><svg viewBox="0 0 48 48" width="22" height="22"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3l5.7-5.7C34.1 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"/><path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3l5.7-5.7C34.1 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z"/></svg>Continue with Google</button>
 <p class="lerr"></p>
 <div class="lor"><span>or</span></div>
 <button type="button" class="lguest">🎈 Play as a guest</button></form>`;
/* Google account (popup; if the browser blocks it, a full-page redirect that is finished in cloudRedirect) */
async function googleSignIn(forTeacher){try{await fbLoad()}catch(e){return 'No internet. Connect and try again.'}
 const p=new firebase.auth.GoogleAuthProvider();p.setCustomParameters({prompt:'select_account'});
 try{await fauth.signInWithPopup(p);return ''}catch(e){const c=e&&e.code||e.message||'';
  if(/popup-closed|cancelled-popup/.test(c))return 'skip';
  if(/popup-blocked|operation-not-supported|web-storage-unsupported/.test(c)){const k=forTeacher?'su_tredir':'su_redir';try{sessionStorage.setItem(k,'1');await fauth.signInWithRedirect(p);return 'skip'}catch(e2){sessionStorage.removeItem(k);return 'Oops! Something went wrong. Ask your teacher for help. 🙏'}}
  return /network/.test(c)?'No internet. Connect and try again.':/invalid-email/.test(c)?'Oops! That email does not look right. Ask your teacher for help. 🙏':'Oops! Something went wrong. Ask your teacher for help. 🙏'}}
async function afterLogin(done){if(done)done();document.body.classList.remove('gate');await cloudEnter();if(!S)return;const fresh=!S.xp&&!S.turns;toast('Hi, '+S.name+'! Your progress is saved in your account.');
 if(fresh)pickAvatar(S.name,av=>{S.av=av;save();hdr();chooseWorld(firstHello)});else{location.hash='home';route()}}
async function cloudRedirect(){let f=null,tf=null;try{f=sessionStorage.getItem('su_redir');sessionStorage.removeItem('su_redir');tf=sessionStorage.getItem('su_tredir');sessionStorage.removeItem('su_tredir')}catch(e){}if(!f&&!tf)return;try{await fbLoad()}catch(e){return}
 try{const r=await fauth.getRedirectResult();if(!(r&&r.user))return;
  if(tf){const v=await verifyTeacher({noPopup:true});if(v.ok){teacherOk=true;location.hash='teacher';route()}else{location.hash='teacher';route();toast(v.msg)}return}
  await afterLogin(()=>{document.querySelector('.modal')&&document.querySelector('.modal').remove()})}catch(e){}}
function bindLogin(root,pre,done){const er=root.querySelector('.lerr');
 const gb=root.querySelector('.lgoog');gb.onclick=async()=>{er.textContent='';gb.disabled=true;const r=await googleSignIn();gb.disabled=false;if(r==='skip')return;if(r){er.textContent=r;return}await afterLogin(done)};
 root.querySelector('.lguest').onclick=()=>{if(done)done();askName()}}
function askLogin(pre){modal(`<img class="gbag" src="img/login_bag.webp" alt=""><h2>Log in to save your progress</h2>${loginForm()}<small class="lnote">Guests play on this device only.</small><button class="seeall" data-x>Cancel</button>`,(m,close)=>{
 m.querySelector('.card').classList.add('lcard');m.querySelector('[data-x]').onclick=close;bindLogin(m,pre,close)})}

/* Tapping a school player on the players screen */
async function openSchoolPlayer(id){const p=DB.profiles[id];try{await fbLoad()}catch(e){}
 const go=()=>{useProfile(id);hdr();location.hash='home';route()};
 if(fauth&&fauth.currentUser&&fauth.currentUser.uid===p.uid)return go();
 if(fauth)await new Promise(r=>{const un=fauth.onAuthStateChanged(()=>{un();r()})});
 if(fauth&&fauth.currentUser&&fauth.currentUser.uid===p.uid)return go();
 askLogin(p.email)}

/* ---------- Teacher check (same rule as the teachers' panel) ----------
   A teacher is an admin account or an email with a teachers/{email} document in Firestore.
   This only gates setting/resetting the local PIN and opening the local teacher area;
   it does not change any Firebase rule or production setting. */
const TEACHER_ADMINS=['pmurias6@gmail.com','pedro.murias@balmesonline.com'];
async function isTeacherEmail(em){if(!em)return false;if(TEACHER_ADMINS.includes(em))return true;
 try{const d=await fdb.collection('teachers').doc(em).get();return d.exists}catch(e){return false}}
const authEmail=u=>String(u&&(u.email||(u.providerData||[]).map(x=>x&&x.email).find(Boolean))||'').toLowerCase();
async function verifyTeacher(opts){opts=opts||{};
 try{await fbLoad()}catch(e){return{ok:false,msg:'No internet. Connect and try again.'}}
 let u=fauth.currentUser;
 if(u&&await isTeacherEmail(authEmail(u)))return{ok:true,email:authEmail(u)};
 if(opts.noPopup)return{ok:false,msg:'This Google account is not a teacher account. Ask your teacher for help. 🙏'};
 const r=await googleSignIn(true);
 if(r==='skip')return{ok:false,msg:''};
 if(r)return{ok:false,msg:r};
 u=fauth.currentUser;
 if(u&&await isTeacherEmail(authEmail(u)))return{ok:true,email:authEmail(u)};
 /* Not a teacher: do not leave that account signed in, unless it is the current player's own. */
 if(u&&!(S&&S.uid===u.uid)){try{await fauth.signOut()}catch(e){}}
 return{ok:false,msg:'This Google account is not a teacher account. Ask your teacher for help. 🙏'}}
