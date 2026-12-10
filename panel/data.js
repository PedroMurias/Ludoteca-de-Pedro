/* ===== Dades: com es llegeix i es calcula el que veu el mestre =====
   Explora: document students/{uid} (resum que desa Explora: days, tm, cp, errs, lv…).
   SpeakUp: camp apps.speakup del mateix document (sk per estructura, secd, worlds…). */
const dnOf=t=>{const d=new Date(t);return Math.floor((d-d.getTimezoneOffset()*60000)/864e5)};
const dnToday=()=>dnOf(Date.now());
const dnYMD=s=>{const [y,m,d]=String(s).split('-').map(Number);return y&&m&&d?Math.floor(Date.UTC(y,m-1,d)/864e5):null};
const SUBJ={ca:['CA','Català','#e11d48'],es:['ES','Castellano','#f59e0b'],en:['EN','English','#0ea5e9'],oral:['🗣️','English oral','#7c3aed'],ma:['MA','Matemàtiques','#8b5cf6'],bi:['BI','Biologia','#16a34a'],hi:['HI','Història','#b45309'],fq:['FQ','Física i Química','#0d9488']};
const sj=k=>SUBJ[k]||[String(k).toUpperCase(),k,'#64748b'];
const COMPN={lectura:'Comprensió lectora',escolta:'Comprensió oral',vocabulari:'Vocabulari',ortografia:'Ortografia',gramatica:'Gramàtica',expressio:'Expressió',literatura:'Literatura',repte:'Repte final',
 numeracio:'Numeració',mental:'Càlcul mental',calcul:'Càlcul',problemes:'Problemes',mesura:'Mesura',geometria:'Geometria',dades:'Dades',conceptes:'Conceptes',classificacio:'Classificació',processos:'Processos',
 experiments:'Experiments',salut:'Salut i entorn',critic:'Pensament crític',cronologia:'Cronologia',fonts:'Fonts',causes:'Causes i conseqüències',territori:'Territori',societat:'Societat',
 vocabulary:'Vocabulary',listening:'Listening',phonics:'Phonics',grammar:'Grammar',reading:'Reading',speaking:'Speaking',challenge:'Challenge',gen:'Activitats'};
const compName=c=>COMPN[c]||c;
const LEVELS=[['AE',85,'#15803d','#fff'],['AN',70,'#4ade80','#14532d'],['AS',55,'#fbbf24','#713f12'],['NA',0,'#ef4444','#fff']];
const levelOf=a=>a==null?null:LEVELS.find(l=>a>=l[1])[0];
const LVC=l=>LEVELS.find(x=>x[0]===l)||['—',0,'#e2e8f0','#64748b'];
const accH=h=>{h=String(h||'');return h.length?Math.round(h.split('').filter(x=>x==='1').length/h.length*100):null};

/* ---- normalitzar un alumne ---- */
function readStudent(s){
 const ex=s.last?s:null,su=s.apps&&s.apps.speakup||null;
 const r={uid:s.uid,name:s.name||String(s.email||'').split('@')[0],email:s.email||'',course:+s.course||null,lv:s.lv||{},av:su&&su.av!=null?su.av:null};
 // minuts per dia
 r.exMin={};r.exN={};if(ex)for(const k in s.days||{}){const v=s.days[k]||{};if((v.ms||0)>0||(v.n||0)>0){r.exMin[+k]=(v.ms||0)/60000;r.exN[+k]={n:v.n||0,f:v.f||0}}}
 r.suMin={};if(su){for(const d of su.days||[]){const n=dnYMD(d);if(n!=null)r.suMin[n]=r.suMin[n]||0.5}for(const d in su.secd||{}){const n=dnYMD(d);if(n!=null)r.suMin[n]=Math.max(0.5,(su.secd[d]||0)/60)}}
 r.last=Math.max(ex?ex.last||0:0,su?su.last||0:0);r.exLast=ex?ex.last:0;r.suLast=su?su.last:0;
 r.tm=ex?s.tm||{}:{};r.cp=ex?s.cp||{}:{};r.errs=ex?(s.errs||[]):[];r.su=su;
 // nivell per assignatura
 r.subj={};
 const bySj={};for(const k in r.cp){const [sk,c]=k.split('_');(bySj[sk]=bySj[sk]||[]).push({c,...r.cp[k]})}
 for(const k in bySj){const L=bySj[k].filter(x=>x.a!=null&&x.r);const w=L.reduce((a,x)=>a+x.r,0);
  const acc=w?Math.round(L.reduce((a,x)=>a+x.a*x.r,0)/w):null;const nn=bySj[k].reduce((a,x)=>a+x.n,0),ff=bySj[k].reduce((a,x)=>a+x.f,0);
  const T=r.tm[k]||[];const rN=w,rF=Math.round(L.reduce((a,x)=>a+x.a*x.r/100,0));r.subj[k]={acc,rN,rF,nn,ff,before:nn?Math.round(ff/nn*100):null,lvl:levelOf(acc),comps:bySj[k].map(x=>({c:x.c,a:x.a,n:x.n,f:x.f,l:x.l,rN:x.r||0,rF:x.a!=null&&x.r?Math.round(x.a*x.r/100):0})),temesOk:T.filter(x=>x.ok).length,temesTot:T.length,cur:T.findIndex(x=>!x.ok),adapt:r.lv[k]&&r.course&&+r.lv[k]!==r.course?+r.lv[k]:null}}
 for(const k in r.tm)if(!r.subj[k]){const T=r.tm[k];r.subj[k]={acc:null,before:null,lvl:null,comps:[],temesOk:T.filter(x=>x.ok).length,temesTot:T.length,cur:T.findIndex(x=>!x.ok),adapt:null}}
 if(su&&su.sk){const L=Object.entries(su.sk).filter(([k])=>k!=='listen'||true);let n=0,f=0,hh='';for(const [,v] of L){n+=v.n||0;f+=v.f||0;hh+=v.h||''}
  const acc=accH(hh);let done=0,tot=0;for(const w of su.worlds||[])for(const m of w.m){tot++;if(m[2])done++}
  r.subj.oral={acc,before:n?Math.round(f/n*100):null,lvl:levelOf(acc),skills:Object.entries(su.sk).map(([k,v])=>({k,name:v.name,a:accH(v.h),rN:String(v.h||'').length,rF:String(v.h||'').split('').filter(c=>c==='1'||c===1).length,n:v.n,f:v.f,ms:v.ms||[],e:v.e||[]})),done,tot,stars:su.stars||0,min:Math.round((su.sec||0)/60)}}
  if(r.subj.oral){const o=r.subj.oral;o.rN=o.skills.reduce((a,x)=>a+x.rN,0);o.rF=o.skills.reduce((a,x)=>a+x.rF,0)}
 return r}
const daysOf=r=>{const s=new Set([...Object.keys(r.exMin),...Object.keys(r.suMin)].map(Number));return s};
const minIn=(r,a,b)=>{let m=0;for(const d in r.exMin)if(+d>=a&&+d<=b)m+=r.exMin[d];for(const d in r.suMin)if(+d>=a&&+d<=b)m+=r.suMin[d];return m};
const accIn=(r,a,b)=>{let n=0,f=0;for(const d in r.exN)if(+d>=a&&+d<=b){n+=r.exN[d].n;f+=r.exN[d].f}return{n,f}};
const sinceDays=t=>t?dnToday()-dnOf(t):null;
function trendTxt(x){if(!x||x.acc==null||x.before==null)return{t:'',c:'#64748b',s:'→'};const d=x.acc-x.before;return d>=4?{t:'+'+d,c:'#16a34a',s:'↗'}:d<=-4?{t:String(d),c:'#dc2626',s:'↘'}:{t:'',c:'#64748b',s:'→'}}

/* ---- banc de preguntes d'Explora (per saber el tema, l'estació i l'explicació de cada error) ---- */
const BANK={};
const nq=s=>String(s||'').toLowerCase().replace(/<[^>]+>/g,' ').replace(/[«»"“”'’.,;:!?¿¡()\[\]]/g,' ').replace(/\s+/g,' ').trim().slice(0,70);
const ansOf=e=>e.k==='or'?e.s:e.k==='err'?(e.fix||''):e.k==='cloze'?(e.a||[]).join(' · '):(e.k==='sp'||e.k==='gap')?e.w:e.a!=null?String(e.a):'';
async function bankFor(course,subj){const k=course+'_'+subj;if(k in BANK)return BANK[k];
 BANK[k]=fetch('bank/'+k+'.json').then(r=>r.ok?r.json():null).then(d=>{if(!d)return null;d.idx={};d.qn={};d.aidx={};
  d.temes.forEach((T,ti)=>T.st.forEach((st,si)=>st.ex.forEach(e=>{const h={ti,si,e};const q=nq(e.q||e.s||e.tx||'');if(q){if(!(q in d.idx))d.idx[q]=h;d.qn[q]=(d.qn[q]||0)+1}
   const a=nq(ansOf(e));if(a&&!(a in d.aidx))d.aidx[a]=h;if(e.s){const s2=nq(e.s);if(!(s2 in d.idx))d.idx[s2]=h}})));return d}).catch(()=>null);return BANK[k]}
async function locateErr(course,lv,x){const q=nq(x.q),A=String(x.a||''),a=nq(A.includes('→')?A.split('→').pop():A);let weak=null;
 for(const c of [lv,course,course-1,course+1].filter(Boolean)){const b=await bankFor(c,x.s);if(!b)continue;
  const mk=h=>({course:c,b,...h,T:b.temes[h.ti],st:b.temes[h.ti].st[h.si]});
  const hq=b.idx[q];// una pregunta concreta (no una consigna genèrica com «Ordena les paraules»)
  if(hq&&(b.qn[q]||1)===1)return mk(hq);
  const ha=a&&b.aidx[a];if(ha)return mk(ha);
  if(hq&&!weak)weak=mk(hq)}
 return weak}
