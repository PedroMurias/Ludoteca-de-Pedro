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
 if(!em)return 'Escribe tu correo del cole.';if(!em.includes('@'))em+='@'+SCHOOL;
 if(!em.endsWith('@'+SCHOOL))return 'Usa el correo del cole (@'+SCHOOL+').';if(!pw)return 'Escribe la contraseña.';
 try{await fbLoad()}catch(e){return 'No hay conexión. Conéctate a internet y vuelve a probar.'}
 const BAD='El correo o la contraseña no son correctos. Mira la agenda.';
 const msg=c=>/too-many-requests/.test(c)?'Demasiados intentos. Prueba otra vez dentro de un rato.':/network/.test(c)?'No hay conexión.':/referer|api-key|unauthorized-domain/.test(c)?'Esta web aún no está autorizada en Firebase. Avisa al maestro.':'No se ha podido entrar. ('+c+')';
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
 if(remote&&(!local||(remote._t||0)>=(local._t||0)))DB.profiles[id]=Object.assign(blankP(remote.name,remote.av),remote);
 else if(!local){const cur=S&&!S.uid&&S.xp>0?S:null;
  DB.profiles[id]=Object.assign(blankP(firstNameOf(u.email),0),{world:DB.settings.worlds[0]||'w3'});
  if(cur&&await askYes(`<h2>¿Pasar tu progreso?</h2><p style="margin:0;font-weight:800">Este dispositivo tiene el progreso de <b>${esc(cur.name)}</b> (${cur.stars} ⭐). ¿Es tuyo y lo guardamos en tu cuenta?</p>`))
   DB.profiles[id]=Object.assign(JSON.parse(JSON.stringify(cur)),{name:DB.profiles[id].name})}
 Object.assign(DB.profiles[id],{uid:u.uid,email:u.email});useProfile(id);lastPush='';await cloudPush(true);hdr()}
const askYes=html=>new Promise(res=>modal(`${html}<div style="display:flex;gap:10px;justify-content:center"><button class="btn b" data-y>Sí</button><button class="btn g" data-n>No</button></div>`,(m,close)=>{m.querySelector('[data-y]').onclick=()=>{close();res(true)};m.querySelector('[data-n]').onclick=()=>{close();res(false)}}));

/* Save to the cloud when the progress has changed (checked every 15 s and when the page is hidden). */
async function cloudPush(force){if(!cloudOn()||!fauth||!fauth.currentUser||fauth.currentUser.uid!==S.uid)return;
 const snap=JSON.stringify(Object.assign({},S,{_t:0}));if(!force&&snap===lastPush)return;
 S._t=Date.now();save();try{await cloudDoc(S.uid).set({p:JSON.stringify(S),t:S._t});lastPush=snap}catch(e){console.warn('cloud save',e)}}
setInterval(()=>cloudPush(),15000);
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden')cloudPush()});

/* On opening the app with a school player: reconnect quietly and bring the newest progress from other devices. */
async function cloudResume(){if(!cloudOn())return;try{await fbLoad()}catch(e){return}
 fauth.onAuthStateChanged(u=>{if(u&&S&&u.uid===S.uid){const id=DB.current;
  cloudDoc(u.uid).get().then(d=>{if(!d.exists||!d.data().p)return cloudPush(true);const r=JSON.parse(d.data().p);
   if((r._t||0)>(S._t||0)){DB.profiles[id]=Object.assign(blankP(r.name,r.av),r,{uid:u.uid,email:u.email});useProfile(id);lastPush=JSON.stringify(Object.assign({},S,{_t:0}));hdr();route()}
   else cloudPush()}).catch(e=>console.warn(e))}})}

async function schoolSignOut(){await cloudPush(true);const id=DB.current;try{if(fauth)await fauth.signOut()}catch(e){}
 delete DB.profiles[id];DB.current=null;S=null;save();hdr();location.hash='players';route()}

/* Login window */
function askLogin(pre){modal(`${full('emma','idle')}<h2>Entra con tu cuenta del cole</h2><p style="margin:0;font-weight:800">El mismo correo y la misma contraseña que en Explora.</p>
 <form id="lf" style="display:grid;gap:10px;width:100%"><input id="lem" type="text" inputmode="email" autocapitalize="off" spellcheck="false" autocomplete="username" placeholder="nom.cognom@${SCHOOL}" aria-label="Correo del cole"><div style="position:relative"><input id="lpw" type="password" autocomplete="current-password" placeholder="Contraseña" aria-label="Contraseña" style="width:100%"><button type="button" id="leye" aria-label="Mostrar la contraseña" style="position:absolute;right:8px;top:50%;transform:translateY(-50%);border:0;background:none;font-size:20px;cursor:pointer">👁️</button></div>
 <p class="lerr" style="margin:0;color:#d92d20;font-weight:800;min-height:1.2em"></p><button class="btn">Entrar ${ARROW}</button></form><button class="seeall" data-x>Cancelar</button>`,(m,close)=>{
 const em=m.querySelector('#lem'),pw=m.querySelector('#lpw'),er=m.querySelector('.lerr'),bt=m.querySelector('#lf .btn');if(pre){em.value=pre;pw.focus()}else em.focus();
 m.querySelector('#leye').onclick=()=>{pw.type=pw.type==='password'?'text':'password'};m.querySelector('[data-x]').onclick=close;
 m.querySelector('#lf').onsubmit=async e=>{e.preventDefault();er.textContent='';bt.disabled=true;bt.textContent='Entrando…';
  const r=await schoolSignIn(em.value,pw.value);if(r){er.textContent=r;bt.disabled=false;bt.innerHTML='Entrar '+ARROW;return}
  close();await cloudEnter();const fresh=!S.xp&&!S.turns;toast('¡Hola, '+S.name+'! Tu progreso se guarda en tu cuenta.');
  if(fresh)pickAvatar(S.name,av=>{S.av=av;save();hdr();firstHello()});else location.hash='home',route()}})}

/* Tapping a school player on the players screen */
async function openSchoolPlayer(id){const p=DB.profiles[id];try{await fbLoad()}catch(e){}
 const go=()=>{useProfile(id);hdr();location.hash='home';route()};
 if(fauth&&fauth.currentUser&&fauth.currentUser.uid===p.uid)return go();
 if(fauth)await new Promise(r=>{const un=fauth.onAuthStateChanged(()=>{un();r()})});
 if(fauth&&fauth.currentUser&&fauth.currentUser.uid===p.uid)return go();
 askLogin(p.email)}
