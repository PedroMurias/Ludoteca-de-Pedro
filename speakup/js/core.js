/* ===== SpeakUp! core: utilities, characters, profiles & storage, voice ===== */

/* ---------- Utilities ---------- */
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const cap=s=>s.charAt(0).toUpperCase()+s.slice(1);
const plural=x=>/(fish|sheep|deer|moose)$/.test(x)?x:x=='mouse'?'mice':/(s|sh|ch|x)$/.test(x)?x+'es':x+'s';
const art=x=>/^[aeiou]/i.test(x)?'An':'A';
const fill=(t,x)=>t.replace('{X}',cap(x||'')).replace('{x}',x||'').replace('{P}',cap(plural(x||''))).replace('{p}',plural(x||'')).replace('{A}',art(x||''));
const today=()=>{const d=new Date();return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate()};
const pick=a=>a[Math.floor(Math.random()*a.length)];
const shuffle=a=>a.map(x=>[Math.random(),x]).sort((p,q)=>p[0]-q[0]).map(p=>p[1]);
function lev(a,b){if(Math.abs(a.length-b.length)>2)return 9;const d=Array.from({length:a.length+1},(_,i)=>[i]);for(let j=1;j<=b.length;j++)d[0][j]=j;
 for(let i=1;i<=a.length;i++)for(let j=1;j<=b.length;j++)d[i][j]=Math.min(d[i-1][j]+1,d[i][j-1]+1,d[i-1][j-1]+(a[i-1]==b[j-1]?0:1));return d[a.length][b.length]}
const NUMW={0:'zero',1:'one',2:'two',3:'three',4:'four',5:'five',6:'six',7:'seven',8:'eight',9:'nine',10:'ten',11:'eleven',12:'twelve'};
function norm(t){t=' '+String(t).toLowerCase().replace(/[’‘`]/g,"'").replace(/[^a-z0-9'\- ]+/g,' ').replace(/\s+/g,' ').trim()+' ';
 t=t.replace(/ (\d{1,2}) /g,(m,n)=>NUMW[n]?' '+NUMW[n]+' ':m);
 for(const [a,b] of RECOG)t=t.replace(a,b);return t}
/* typical recognizer slips with children's voices and Catalan/Spanish accents (grows with the pilot) */
const RECOG=[[/ pissa /g,' pizza '],[/ chocolat /g,' chocolate '],[/ sanwich /g,' sandwich '],[/ sandwitch /g,' sandwich '],[/ i would like /g," i'd like "],[/ i am /g," i'm "],[/ it is /g," it's "],[/ do not /g," don't "],[/ can not /g,' cannot '],[/ cannot /g," can't "],[/ have not /g," haven't "],[/ i have /g," i've "],[/ i will /g," i'll "],[/ what is /g," what's "],[/ is not /g," isn't "],[/ did not /g," didn't "],[/ are not /g," aren't "],[/ was not /g," wasn't "],[/ will not /g," won't "]];
const CATW=/\b(vull|vaig|quiero|gràcies|gracies|gracias|si us plau|por favor|no sé|no se|hola|adeu|adéu|perquè|porque|també|tambien|també)\b/;

/* ---------- Characters & images ---------- */
const BUD={
 arthur:{name:'Arthur',pitch:1.05,topic:'Everything!'},
 emma:{name:'Emma',pitch:1.25,topic:'Friends & school'},
 ben:{name:'Ben',pitch:.95,topic:'Shops & food'},
 lily:{name:'Lily',pitch:1.35,topic:'Nature & stories'}};
const IMG={};for(const k in BUD)IMG[k]={idle:`img/${k}_idle.webp`,talk:`img/${k}_talk.webp`,win:`img/${k}_win.webp`,think:`img/${k}_think.webp`,head:`img/${k}_head.webp`};
const avatar=k=>`<img src="${IMG[k].head}" alt="${BUD[k].name}">`;
const full=(k,pose)=>`<img class="fullav" src="${IMG[k][pose]||IMG[k].idle}" alt="${BUD[k].name}">`;
const SVGI=['coffee','rocket','bulb','speaker','turtle','house','cart','plane','leaf','people','palette'];
const ic=(n,cls='ico')=>`<img class="${cls}" src="img/ic_${n}.${SVGI.includes(n)?'svg':'webp'}" alt="">`;
const scene=id=>`<img class="scimg" src="img/scene_${id}.webp" alt="" loading="lazy">`;
const CATICON={'Everyday Life':'house','Food & Shopping':'cart','Travel':'plane','Nature':'leaf','Social English':'people','Creative English':'palette'};
const MICON={cafe:'coffee',shop:'cart',zoo:'leaf',school:'house',friend:'people',airport:'plane',island:'palette'};
const micon=m=>MICON[m.id]||CATICON[m.cat]||'rocket';
const AVS=['🦊','🐼','🐯','🐸','🐵','🦁','🐨','🐙','🦄','🐧','🐶','🐱','🐻','🦉','🐢','🐬'];
const AVC=['#ffd9a8','#e3f0ff','#ffe7a3','#d6f5d6','#f3e0c8','#ffe2b8','#e6e9ef','#ffd6e0','#efe1ff','#d9f2ff','#f4e6d6','#fff0c2','#f0dccb','#e8e0d4','#d7f3e3','#d4ecff'];
const NAV=12;const pav=(p,cls='pav')=>`<span class="${cls} img"><img src="img/av_${(p.av||0)%NAV}.webp" alt=""></span>`;

/* ---------- Store: several players per device ---------- */
const KEY='speakup.v2',OLDKEY='speakup.v1';
const blankP=(name,av)=>({name,av:av||0,stickers:{},created:today(),stars:0,xp:0,sec:0,done:{},words:[],days:[],turns:0,badges:[],world:null,weak:{},prog:null});
let DB={version:2,profiles:{},current:null,settings:{pin:'',worlds:['w3','w1'],catalan:true,all:false,unlocked:{},slow:false}};
try{const o=JSON.parse(localStorage.getItem(KEY)||'null');if(o&&o.version==2)DB=Object.assign(DB,o,{settings:Object.assign(DB.settings,o.settings||{})});
 else{const v1=JSON.parse(localStorage.getItem(OLDKEY)||'null');if(v1&&v1.name){const id='p'+Date.now();DB.profiles[id]=Object.assign(blankP(v1.name,0),v1,{world:'w1'});delete DB.profiles[id].all;DB.current=id}}}catch(e){}
let S=DB.current&&DB.profiles[DB.current]||null;
const save=quiet=>{try{localStorage.setItem(KEY,JSON.stringify(DB))}catch(e){}if(!quiet&&window.cloudKick)cloudKick()};
function newProfile(name,av){const id='p'+Date.now()+Math.floor(Math.random()*99);DB.profiles[id]=blankP(name,av);DB.profiles[id].world=DB.settings.worlds[0]||'w3';DB.current=id;S=DB.profiles[id];save();return id}
function useProfile(id){DB.current=id;S=DB.profiles[id];save()}
const ST=()=>DB.settings;

/* ---------- Worlds & unlocking ---------- */
const worldsOn=()=>DB.settings.worlds.map(id=>WORLDS.find(w=>w.id==id)).filter(Boolean);
const curWorld=()=>{const on=worldsOn();return on.find(w=>w.id==(S&&S.world))||on[0]||WORLDS[0]};
const W=()=>curWorld().missions;
const findMission=id=>{for(const w of WORLDS){const m=w.missions.find(x=>x.id==id);if(m)return{m,w}}return null};
const unlocked=(i,ms=W())=>DB.settings.all||i==0||!!S.done[ms[i-1].id]||!!DB.settings.unlocked[ms[i].id];
const nextIdx=(ms=W())=>{const i=ms.findIndex((m,k)=>unlocked(k,ms)&&!S.done[m.id]);return i<0?0:i};

/* ---------- Progress maths (see design doc, ch. 23) ---------- */
function levelOf(xp){let lv=1,need=50,base=0,step=50;while(xp>=base+need){base+=need;lv++;need=lv==2?70:need+30}return{lv,into:xp-base,need}}
const LVNAMES=['Explorer','Traveller','Adventurer','Navigator','Captain','Pathfinder','Globetrotter','Legend'];
const lvName=lv=>LVNAMES[Math.min(LVNAMES.length-1,lv-1)];
const BADGES=[
 ['first','First words','Say your first sentence',()=>S.turns>=1],
 ['mission','First mission','Complete a mission',()=>Object.keys(S.done).length>=1],
 ['perfect','Perfect stop','Get 3 stars in a mission',()=>Object.values(S.done).some(n=>n>=3)],
 ['ten','Chatterbox','Talk for 10 minutes',()=>S.sec>=600],
 ['thirty','Super speaker','Talk for 30 minutes',()=>S.sec>=1800],
 ['turns','Brave speaker','Answer 50 times',()=>S.turns>=50],
 ['friends','Friend of everyone','Chat with all four friends',()=>(S.chatted||[]).length>=4],
 ['stick20','Sticker hunter','Collect 20 stickers',()=>albumCount()>=20],
 ['gold','Golden page','Complete a page of your album',()=>ALBUM.some(p=>p.w.every(w=>(S.stickers||{})[w]))],
 ['world','World explorer','Finish a whole world',()=>WORLDS.some(w=>w.missions.every(m=>S.done[m.id]))]];
function addWords(a){for(const w of a)if(w&&!S.words.includes(w))S.words.push(w)}
function reward(stars,xp){S.stars+=stars;S.xp+=xp;if(!S.days.includes(today()))S.days.push(today());const nb=[];for(const b of BADGES)if(!S.badges.includes(b[0])&&b[3]()){S.badges.push(b[0]);nb.push(b)}save();hdr();return nb}

/* ---------- Icons ---------- */
const STARI=`<img src="img/ic_star.webp" alt="">`;
const SPK=`<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M3 9v6h4l5 4V5L7 9zm13.5 3a4.5 4.5 0 0 0-2.5-4v8a4.5 4.5 0 0 0 2.5-4zM14 3.2v2.1a7 7 0 0 1 0 13.4v2.1a9 9 0 0 0 0-17.6z"/></svg>`;
const MIC=`<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 14a3 3 0 0 0 3-3V5a3 3 0 0 0-6 0v6a3 3 0 0 0 3 3zm5-3a5 5 0 0 1-10 0H5a7 7 0 0 0 6 6.9V21h2v-3.1a7 7 0 0 0 6-6.9z"/></svg>`;
const ARROW=`<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5l7 7-7 7"/></svg>`;
const RAYS=`<svg class="rays" viewBox="0 0 220 220" aria-hidden="true"><g stroke="#ffc21a" stroke-width="7" stroke-linecap="round"><path d="M22 70l-16-8"/><path d="M14 110H-2"/><path d="M22 150l-16 8"/><path d="M198 70l16-8"/><path d="M206 110h16"/><path d="M198 150l16 8"/></g></svg>`;
const USR=`<span class="usr"><svg width="22" height="22" viewBox="0 0 24 24" fill="#fff"><circle cx="12" cy="8" r="4.5"/><path d="M3.5 21c.8-4.6 4.2-7 8.5-7s7.7 2.4 8.5 7z"/></svg></span>`;
const LOCKI=`<svg width="34" height="34" viewBox="0 0 24 24"><rect x="4" y="10" width="16" height="12" rx="3" fill="#ffc21a" stroke="#13254a" stroke-width="1.6"/><path d="M8 10V7a4 4 0 0 1 8 0v3" fill="none" stroke="#13254a" stroke-width="2.2"/></svg>`;
/* Honest stars everywhere (win screen, map, profile, gym): earned stars are the gold
   image; a star that was NOT earned is an empty outline (☆), never a gold image —
   a faded gold star still reads as "gold" to a child. */
const starsRow=n=>Array.from({length:3},(_,i)=>i<n?`<img src="img/ic_star.webp" alt="">`:`<span class="starempty" aria-hidden="true">☆</span>`).join('');

/* ---------- Voice: speaking ---------- */
const synth=window.speechSynthesis;let slow=false,voice=null;
function pickVoice(){if(!synth)return;const v=synth.getVoices();const gb=v.filter(x=>/en[-_]GB/i.test(x.lang));
 voice=gb.find(x=>/natural|online/i.test(x.name))||gb.find(x=>/google/i.test(x.name))||gb.find(x=>/female|libby|sonia|serena|hazel|kate/i.test(x.name))||gb[0]||v.find(x=>/^en/i.test(x.lang))||null}
if(synth){pickVoice();synth.onvoiceschanged=pickVoice}
let micState='ready';
/* Recorded character voices (Kokoro, generated offline → audio/{who}/{hash}.mp3).
   Every sentence the characters can say is pre-recorded; anything else (e.g. a pupil's name in a
   sentence we could not strip) falls back to the device voice for the whole line. */
const VNORM=s=>String(s).toLowerCase().replace(/[’‘]/g,"'").replace(/[^a-z0-9'?! ]+/g,' ').replace(/\s+/g,' ').trim();
const VHASH=s=>{let h=0x811c9dc5;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,0x01000193)>>>0}return h.toString(16).padStart(8,'0')};
const VSENT=t=>String(t).replace(/[“”"]/g,'').replace(/…/g,'...').split(/(?<=[.!?:])\s+/).map(x=>x.trim()).filter(x=>/[a-zA-Z]/.test(x));
const VSET={};if(window.VMAN)for(const k in VMAN)VSET[k]=new Set(VMAN[k].split(','));
function clipsFor(text,who){const set=VSET[who];if(!set)return null;const out=[];const nm=(typeof S!=='undefined'&&S&&S.name)||'';let miss=0,hit=0;
 const has=sn=>{const k=VNORM(sn);let h=VHASH(k);if(set.has(h))return h;h=VHASH(k.replace(/[?!]+$/,'').trim());return set.has(h)?h:null};
 for(let sn of VSENT(text)){let h=has(sn);
  if(!h&&nm){const st=sn.replace(new RegExp('\\s*\\b'+nm.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'\\b\\s*','gi'),' ').replace(/ ([,!?.])/g,'$1').trim();h=has(st)}
  if(h){hit++;out.push(`audio/${who}/${h}.mp3`)}else{miss+=VNORM(sn).split(' ').length;out.push({tts:sn})}}
 /* a short unknown bit (e.g. the child's own word echoed back) is said by the device voice; longer gaps → whole line by device voice */
 return hit&&miss<=3?out:null}
const CLIPC=new Map();
function getClip(u){if(!CLIPC.has(u))CLIPC.set(u,fetch(u).then(r=>{if(!r.ok)throw 0;return r.blob()}).then(b=>URL.createObjectURL(b)).catch(e=>{CLIPC.delete(u);throw e}));return CLIPC.get(u)}
function preloadLines(list,who){for(const t of list||[]){const c=clipsFor(t,who);if(c)c.forEach(u=>{if(typeof u==='string')getClip(u).catch(()=>{})})}}
let AUD=null,ACTX=null,ANA=null,ABUF=null,vToken=0,vDone=null,vSrc=null,vPlaying=false,vWait=null;
const BUFC=new Map();
function getBuf(u){if(!BUFC.has(u))BUFC.set(u,fetch(u).then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}).then(ab=>new Promise((ok,ko)=>{const p=ACTX.decodeAudioData(ab,ok,ko);if(p&&p.then)p.then(ok,ko)})).catch(e=>{BUFC.delete(u);throw e}));return BUFC.get(u)}
let AGEST=false;
/* iPhone/iPad: with the silent switch on, sound that goes through the Web Audio engine is muted.
   Ask for "playback" mode (iOS 16.4+); on older iPhones skip the engine so the <audio> element still sounds. */
const IOS=/iP(hone|ad|od)/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch(e){}
const WA_OK=!IOS||!!navigator.audioSession;
function audioEl(){if(AUD)return AUD;AUD=new Audio();AUD.preload='auto';try{AUD.preservesPitch=true;AUD.mozPreservesPitch=true;AUD.webkitPreservesPitch=true}catch(e){}
 if(AGEST&&WA_OK)try{const AC=window.AudioContext||window.webkitAudioContext;ACTX=new AC();const src=ACTX.createMediaElementSource(AUD);ANA=ACTX.createAnalyser();ANA.fftSize=512;ABUF=new Uint8Array(ANA.fftSize);src.connect(ANA);ANA.connect(ACTX.destination)}catch(e){ACTX=null;ANA=null}
 return AUD}
/* audio can only be unlocked inside a tap: build the player (with the analyser for the mouth) on the first tap */
function unlockAudio(){if(AGEST)return;AGEST=true;if(AUD&&!AUD.paused)return;AUD=null;const a=audioEl();try{if(ACTX)ACTX.resume().catch(()=>{});a.src='data:audio/wav;base64,UklGRuwAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YcgAAACAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgA==';a.play().catch(()=>{})}catch(e){}}
/* iPhone only lets sound start on touchend/click (not pointerdown) */
for(const ev of ['touchend','click','keydown'])addEventListener(ev,unlockAudio,{capture:true,once:false,passive:true});
/* mouth opening 0..1 from the real sound, used by lips() */
window.lipLevel=()=>{if(!ANA||(!vPlaying&&(!AUD||AUD.paused)))return null;ANA.getByteTimeDomainData(ABUF);let s=0;for(const v of ABUF){const d=(v-128)/128;s+=d*d}return Math.min(1,Math.sqrt(s/ABUF.length)*4.5)};
/* Stop ALL voice now: bump the generation token (queued clips/TTS segments of the old
   screen check it and die), stop the buffer source, pause the clip element, cancel the
   synth queue, resolve the clip-wait promise AT ONCE (pause() never fires onended, so
   without vWait the old loop slept until its watchdog and the "speaking" lock outlived
   the screen), and settle the pending speak() promise so blocked Send/mic unlock. */
function voiceStop(){vToken++;if(vWait){const w=vWait;vWait=null;w()}if(vSrc){try{vSrc.stop()}catch(e){}vSrc=null;vPlaying=false}if(AUD){try{AUD.pause()}catch(e){}}if(synth)synth.cancel();if(vDone){const f=vDone;vDone=null;f()}if(typeof lips=='function')lips(null,false);if(micState=='speaking')try{setMic('ready')}catch(e){micState='ready'}}
/* How a line is written is not always how it should be READ: "A / B" is two alternatives
   (say "or"), a lone "/" is a pause (never the word "slash"), and ALL-CAPS "GO!" is read
   by several synths as "GOAT!" — title-case reads as the word "go". Recorded clips are
   unaffected: clipsFor() hashes VNORM(text), which already strips "/". */
const ttsText=s=>String(s).replace(/[“”"]/g,'').replace(/…/g,'...').replace(/\bGO!/g,'Go!').replace(/\bGO\b/g,'Go').replace(/([A-Za-z]+[.!?]?)\s*\/\s*([A-Za-z]+)/g,'$1 or $2').replace(/\s*\/\s*/g,', ');
function playClips(urls,who){const tok=++vToken;let a=audioEl();
 return new Promise(res=>{let ended=false;const fin=()=>{if(ended)return;ended=true;if(vDone===fin)vDone=null;if(typeof lips=='function')lips(who,false);res()};vDone=fin;
  setMic('speaking');if(typeof lips=='function')lips(who,true);
  (async()=>{
   /* if the sound engine is still locked (some iPhones), play without it rather than in silence; the mouth then moves on its own */
   if(ACTX&&ACTX.state!=='running'){await Promise.race([ACTX.resume().catch(()=>{}),new Promise(r=>setTimeout(r,250))]);
    if(ACTX.state!=='running'){try{a.pause()}catch(e){}AUD=new Audio();try{AUD.preservesPitch=true;AUD.webkitPreservesPitch=true}catch(e){}ANA=null;ACTX=null;a=AUD}}
   for(const u of urls){if(tok!==vToken)return fin();
    if(typeof u==='object'){if(synth)await new Promise(r=>{let done=false;const fin2=()=>{if(done)return;done=true;if(vWait===fin2)vWait=null;r()};vWait=fin2;try{const x=new SpeechSynthesisUtterance(ttsText(u.tts));x.lang='en-GB';x.rate=(slow||DB.settings.slow)?.72:.92;x.pitch=(BUD[who]||BUD.arthur).pitch;if(voice)x.voice=voice;x.onend=x.onerror=fin2;setTimeout(fin2,3000+u.tts.length*90);synth.speak(x)}catch(e){fin2()}});continue}
    /* iPhone/iPad: play through the (unlocked) sound engine; a new <audio> outside a tap would stay silent there */
    if(IOS&&ACTX&&ACTX.state==='running'){let buf=null;try{buf=await getBuf(u)}catch(e){}if(tok!==vToken)return fin();
     if(buf){await new Promise(r=>{const sn=ACTX.createBufferSource();sn.buffer=buf;const rate=(slow||DB.settings.slow)?.85:1;sn.playbackRate.value=rate;sn.connect(ANA||ACTX.destination);
       let t;const done=()=>{clearTimeout(t);if(vSrc===sn){vSrc=null;vPlaying=false}r()};t=setTimeout(done,buf.duration*1000/rate+1500);sn.onended=done;vSrc=sn;vPlaying=true;try{sn.start()}catch(e){done()}});
      if(tok!==vToken)return fin();await new Promise(r=>setTimeout(r,140));continue}}
    let src;try{src=await getClip(u)}catch(e){continue}if(tok!==vToken)return fin();
    a.src=src;a.playbackRate=(slow||DB.settings.slow)?.78:1;
    await new Promise(r=>{let t;const fin2=()=>{clearTimeout(t);if(vWait===fin2)vWait=null;r()};t=setTimeout(fin2,15000);vWait=fin2;a.onended=a.onerror=fin2;a.onloadedmetadata=()=>{clearTimeout(t);t=setTimeout(fin2,(a.duration||8)*1000/(a.playbackRate||1)+1500)};a.play().catch(fin2)});
    if(tok!==vToken)return fin();await new Promise(r=>setTimeout(r,140))}
   fin()})()})}
function speak(text,who){who=BUD[who]?who:'arthur';voiceStop();
 let clips=DB.settings.devvoice?null:clipsFor(text,who);
 /* little "listening" reaction before the character answers what the child just said */
 if(clips&&typeof T!=='undefined'&&T&&who===T.bud&&Date.now()-(window.__kidAt||0)<2500){window.__kidAt=0;
  if(Math.random()<.4&&!/^\s*(yes|yay|great|well done|wow|oh|ooh|cool|nice|perfect|excellent|super|brilliant|good|correct|right|amazing|fantastic|awesome|hmm|ok|okay|mm)/i.test(text)&&!/try again|not quite|oops|sorry|again|listen/i.test(text)){
   const ack=clipsFor(pick(['Okay!','I see.','Oh!','Ah, okay.','Oh, I see.']),who);if(ack)clips=ack.concat(clips)}}
 if(clips)return playClips(clips,who).then(()=>{if(micState=='speaking')setMic('ready')});
 return new Promise(res=>{if(!synth){res();return}
 try{synth.cancel();const u=new SpeechSynthesisUtterance(ttsText(text));u.lang='en-GB';u.rate=(slow||DB.settings.slow)?.72:.92;u.pitch=(BUD[who]||BUD.arthur).pitch;if(voice)u.voice=voice;
 let done=false;const fin=()=>{if(!done){done=true;if(vDone===fin)vDone=null;if(typeof lips=='function')lips(who,false);res()}};vDone=fin;u.onend=fin;u.onerror=fin;u.onstart=()=>{if(typeof lips=='function')lips(who,true)};setTimeout(fin,4000+text.length*95);setMic('speaking');synth.speak(u)}catch(e){res()}}).then(()=>{if(micState=='speaking')setMic('ready')})}

/* ---------- Voice: listening ---------- */
const SR=window.SpeechRecognition||window.webkitSpeechRecognition;let dict=null,rec=null,srBroken=false,dictBuf='',listenStart=0,silenceT=null;
if(window.claude&&window.claude.use){window.claude.use('dictation').then(d=>{if(!d)return;dict=d;document.body.classList.add('hasmic');
 d.onPartial(({text})=>interim(dictBuf+' '+text));d.onFinal(({text})=>{dictBuf+=' '+text;interim(dictBuf)});
 d.onState(({state})=>{if(state=='idle'&&micState=='listening')heard([dictBuf.trim()])});updMicHint()}).catch(()=>{})}
function canMic(){return !!dict||(!!SR&&!srBroken)}
/* The microphone exists but could not be used (blocked, missing, offline, or we never hear the child):
   only then may "say it" steps be answered by typing instead of by voice. (Restored: engine.js calls
   voiceReady() in userSaid()/chips()/runStep(); when this was lost in the iPhone-audio merge, EVERY
   typed answer died with a ReferenceError — see the PR body.) */
let micFailed=false;
const voiceReady=()=>canMic()&&!micFailed;

/* ---------- Shadowing: hear your own voice next to the model ----------
   While the child speaks we also record locally with MediaRecorder, purely so they can
   play their own voice back and compare it with the model. Privacy: that recording lives
   only in memory (an object URL), is never uploaded and never stored in
   localStorage/IndexedDB, and is released when the child moves on. (The browser's own
   speech recognition is a separate service and may process audio outside the device;
   this comparison recording does not.) If MediaRecorder/getUserMedia is unavailable or
   denied, nothing changes: recognition and typing keep working exactly as before.
   (Restored together with voiceReady(): userSaid() calls clearShadow() for every typed
   answer, and its absence was the immediate crash that silently ate typed answers.) */
let shRec=null,shStream=null,shChunks=[],shUrl=null,shBar=null,shAudio=null;
const shadowOK=()=>!!(window.MediaRecorder&&navigator.mediaDevices&&navigator.mediaDevices.getUserMedia);
function clearShadow(){if(shAudio){try{shAudio.pause()}catch(e){}shAudio=null}
 if(shUrl){try{URL.revokeObjectURL(shUrl)}catch(e){}shUrl=null}
 if(shBar){shBar.remove();shBar=null}}
function shadowStart(){clearShadow();if(!shadowOK())return;
 try{navigator.mediaDevices.getUserMedia({audio:true}).then(st=>{
  if(micState!='listening'){st.getTracks().forEach(t=>t.stop());return}
  shStream=st;shChunks=[];
  try{shRec=new MediaRecorder(st)}catch(e){shRec=null;shStream=null;st.getTracks().forEach(t=>t.stop());return}
  shRec.ondataavailable=e=>{if(e.data&&e.data.size)shChunks.push(e.data)};
  try{shRec.start()}catch(e){shRec=null;shStream=null;st.getTracks().forEach(t=>t.stop())}
 }).catch(()=>{shRec=null;shStream=null})}catch(e){}}
function shadowStop(){return new Promise(res=>{
 if(!shRec||shRec.state=='inactive'){if(shStream){shStream.getTracks().forEach(t=>t.stop());shStream=null}shRec=null;return res()}
 const rec=shRec,mime=rec.mimeType||'audio/webm';let fin=false;
 const finish=()=>{if(fin)return;fin=true;
  try{if(shChunks.length){const blob=new Blob(shChunks,{type:mime});if(blob.size>0)shUrl=URL.createObjectURL(blob)}}catch(e){}
  shChunks=[];if(shStream){shStream.getTracks().forEach(t=>t.stop());shStream=null}if(shRec===rec)shRec=null;res()};
 rec.onstop=finish;try{rec.stop()}catch(e){finish()}setTimeout(finish,900)})}
function shadowDiscard(){shadowStop().then(clearShadow)}
addEventListener('hashchange',shadowDiscard);
function shadowPlayMine(){return new Promise(res=>{if(!shUrl)return res();voiceStop();
 try{shAudio=new Audio(shUrl);let done=false;const fin=()=>{if(!done){done=true;res()}};
  shAudio.onended=shAudio.onerror=fin;shAudio.play().catch(fin);setTimeout(fin,20000)}catch(e){res()}})}
/* Shows Model / My voice / Both / Next after a spoken attempt. Returns true when the bar
   is shown (advancing is then deferred to the Next button); false when there is no
   recording, so the caller advances exactly as before. Listening to yourself is practice
   only: it earns no extra stars. */
function shadowOffer(model,who,host,onNext){if(!host){clearShadow();return false}if(!shUrl)return false;clearShadowBarOnly();
 const bar=document.createElement('div');bar.className='shadowbar';bar.setAttribute('role','group');
 bar.setAttribute('aria-label','Listen and compare your voice with the model');
 const title=document.createElement('b');title.textContent='🎧 Listen and compare!';bar.appendChild(title);
 const row=document.createElement('div');row.className='shadowrow';bar.appendChild(row);
 const mk=(label,aria,fn,cls)=>{const b=document.createElement('button');b.type='button';b.className='shadowbtn '+(cls||'');
  b.textContent=label;b.setAttribute('aria-label',aria);b.onclick=fn;row.appendChild(b);return b};
 const busy=on=>{for(const b of row.children)b.disabled=on};
 mk('🔊 Model','Listen to the model sentence',async()=>{busy(true);if(shAudio)try{shAudio.pause()}catch(e){}await speak(model,who);busy(false)});
 mk('🎙️ My voice','Listen to your own voice',async()=>{busy(true);await shadowPlayMine();busy(false)});
 mk('▶ Both','Listen to the model, then your voice',async()=>{busy(true);await speak(model,who);await shadowPlayMine();busy(false)});
 const next=mk('Next ▶','Next exercise',()=>{clearShadow();onNext()},'shadownext');
 const note=document.createElement('small');note.className='shadownote';
 note.textContent='Your recording stays on this device, just for comparing. It is not saved or sent anywhere.';
 bar.appendChild(note);host.appendChild(bar);shBar=bar;
 const log=document.getElementById('log');if(log)log.scrollTop=log.scrollHeight;
 try{next.focus()}catch(e){}
 return true}
function clearShadowBarOnly(){if(shBar){shBar.remove();shBar=null}}
function startListen(){if(micState=='speaking'){voiceStop();setMic('ready')}
 if(micState=='listening'){stopListen();return}
 if(micState!='ready')return;
 if(dict){dictBuf='';setMic('listening');listenStart=Date.now();shadowStart();dict.start().catch(e=>{setMic('ready');if(e&&/not_granted/.test(e.message||e))dict=null;noMic()});return}
 if(!SR||srBroken){noMic();return}
 if(!navigator.onLine){toast('No internet: type your answer instead.');noMic(true);return}
 try{rec=new SR();rec.lang='en-GB';rec.interimResults=true;rec.maxAlternatives=4;rec.continuous=false;let alts=[],last='',err='';
  rec.onresult=e=>{clearTimeout(silenceT);for(let i=e.resultIndex;i<e.results.length;i++){const r=e.results[i];if(r.isFinal)alts=[...r].map(a=>a.transcript);else{last=r[0].transcript;interim(last)}}};
  rec.onerror=e=>{err=e.error;if(err=='not-allowed'||err=='service-not-allowed'){srBroken=true;micHelp('perm')}else if(err=='audio-capture')micHelp('nomic');else if(err=='network')micHelp('net')};
  rec.onend=()=>{clearTimeout(silenceT);if(micState=='listening'){if(!alts.length&&last)alts=[last];heard(alts)}};
  rec.start();listenStart=Date.now();setMic('listening');shadowStart();
  silenceT=setTimeout(()=>{if(micState=='listening'){try{rec.stop()}catch(e){}}},8000)}catch(e){srBroken=true;noMic()}}
function micHelp(kind){micFailed=true;document.body.classList.remove('hasmic');const msg={perm:'The microphone is blocked. Tap the 🔒 next to the web address and allow the microphone. / El micròfon està bloquejat: toca el cadenat de la barra d\'adreces i permet el micròfon.',nomic:'No microphone found. / No es troba cap micròfon.',net:'Voice needs internet. Type your answer for now. / La veu necessita internet.'}[kind];toast(msg)}
function stopListen(){if(dict&&micState=='listening'){dict.stop().catch(()=>{})}else if(rec){try{rec.stop()}catch(e){}}}
function heard(alts){shadowStop().then(()=>heard2(alts))}
function heard2(alts){(()=>{const d=Math.min(30,Math.round((Date.now()-listenStart)/1000));S.sec+=d;S.secd=S.secd||{};S.secd[today()]=(S.secd[today()]||0)+d})();const a=alts.map(x=>(x||'').trim()).filter(Boolean);clearInterim();
 if(!a.length){clearShadow();setMic('ready');window._miss=(window._miss||0)+1;if(window._miss>=2){micFailed=true;document.body.classList.remove('hasmic')}botSay(window._miss>=2?"I can't hear you. Speak a bit louder, closer to the microphone, or type your answer below.":"Sorry, I didn't hear you. Tap the microphone and try again!");return}
 window._miss=0;
 setMic('processing');const w=document.getElementById('whoAv');if(w&&T)w.innerHTML=full(T.bud,'think');setTimeout(()=>userSaid(a,'voice'),500)}
function noMic(quiet){micFailed=true;document.body.classList.remove('hasmic');setMic('ready');const t=document.getElementById('typeIn');if(t){t.focus();t.placeholder='Type your answer here'}if(!quiet)toast("The microphone isn't available here, so type your answer instead.")}

/* ---------- Small UI helpers ---------- */
function toast(t){const d=document.createElement('div');d.className='card toast';d.textContent=t;document.body.appendChild(d);setTimeout(()=>d.remove(),3500)}
function modal(html,bind){const m=document.createElement('div');m.className='modal';m.innerHTML=`<div class="card">${html}</div>`;document.body.appendChild(m);bind(m,()=>m.remove())}

/* ---------- What each step practises (for the teachers' panel) ---------- */
const SKILLS=[
 ['listen','Comprensió oral (listening)',null],
 ['perfect','Present perfect (I have been, I have never…)',/\b(i've|you've|we've|have you|has|hasn't|haven't|ever|never|been)\b|\bfor \w+ years\b/i],
 ['pastcont','Past continuous (was …ing)',/\b(was|were) \w+ing\b|\bwhile\b/i],
 ['past','Past simple (went, saw, ate…)',/\b(did|went|was|were|saw|ate|swam|had|got|bought|made|took|came|found|flew|met|climbed|travelled|played|visited|stayed|lived|watched)\b/i],
 ['future','Futur (going to, will, might)',/going to|\bwill\b|'ll\b|\bmight\b|\bnext (summer|week|year)\b/i],
 ['suggest','Propostes i consells (let\'s, could, should)',/\blet's\b|\bcould\b|\bshould\b|why don't|\bshall\b/i],
 ['compar','Comparatius i superlatius',/\b\w+er than\b|\bthe \w+est\b|\bmore \w+ than\b|\bthe most\b/i],
 ['request',"Demanar coses (I'd like, Can I have…)",/i'd like|\bcan i\b|\bcould i\b|\bmay i\b|\bplease\b|\bhow much\b|by card|\bi'm looking for\b/i],
 ['questions','Fer preguntes',/\?\s*$/],
 ['directions','Indicacions i llocs',/turn (left|right)|go straight|next to|opposite|between|\bon the (left|right)\b/i],
 ['feelings','Salut i sentiments',/hurts?|\bfeel|matter|\bsick\b|\bill\b|tired|scared|excited|worried/i],
 ['likes','Gustos, interessos i desitjos',/\b(like|love|hate|enjoy|prefer|favourite|want to|interested|good at|bad at|i'd love)\b/i],
 ['describe','Descriure (I can see, there is, it\'s…)',/\bcan see\b|\bthere (is|are)\b|\bit's\b|\bhe's\b|\bshe's\b|\bthis is\b|\bit had\b|\bi use it\b|\bwe can\b|\bin the end\b/i],
 ['present','Presentar-se (nom, edat, d\'on ets)',/\bmy name\b|\bi'm from\b|years old|\bi live\b|\bi'm (flying|travelling)\b|before school|every day|\busually\b/i],
 ['social','Frases socials (salutar, agrair, disculpar-se)',/\b(hello|hi|thank|here you are|sure|see you|sorry|be careful|fine|yes|great idea|good idea)\b/i],
 ['talk','Conversa',/.?/]];
const SKILLN=Object.fromEntries(SKILLS.map(x=>[x[0],x[1]]));
function skillOf(st){if(st.t=='listen')return 'listen';for(const t of [String(st.m||''),String(st.c||'')])for(const [k,,re] of SKILLS)if(re&&k!='talk'&&re.test(t))return k;return 'talk'}
function skillLog(m,st,ok,said){try{if(!S||!m)return;const k=skillOf(st);S.sk=S.sk||{};const v=S.sk[k]||(S.sk[k]={n:0,f:0,h:'',e:[],ms:[]});
 v.n++;if(ok)v.f++;v.h=(v.h+(ok?'1':'0')).slice(-12);if(!v.ms.includes(m.id))v.ms.push(m.id);
 if(!ok){v.e.push({d:today(),m:m.id,q:st.t=='listen'?st.q:(st.b||'').slice(0,120),said:String(said||'').trim().slice(0,80),model:st.t=='listen'?st.opts[st.a]:String(st.m||'')});v.e=v.e.slice(-8)}
 save()}catch(e){}}
