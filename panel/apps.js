/* ===== Lectura de les dades de cada joc =====
   Explora: el document students/{uid} (resum que ja desa Explora).
   SpeakUp: students/{uid}/apps/speakup (resum que desa SpeakUp).
   Per afegir un joc nou: que desi un resum a students/{uid}/apps/{id} i afegir-ne aquí la lectura. */
const dnOf=t=>{const d=new Date(t);return Math.floor((d-d.getTimezoneOffset()*60000)/864e5)};
const dnToday=()=>dnOf(Date.now());
const dnYMD=s=>{const [y,m,d]=String(s).split('-').map(Number);return y&&m&&d?Math.floor(Date.UTC(y,m-1,d)/864e5):null};
const SUBJ={ca:['CA','Català','#e11d48'],es:['ES','Castellano','#f59e0b'],en:['EN','English','#0ea5e9'],ma:['MA','Matemàtiques','#8b5cf6'],bi:['BI','Biologia','#16a34a'],hi:['HI','Història','#b45309'],fq:['FQ','Física i Química','#0d9488'],me:['ME','Medi','#65a30d']};
const sj=k=>SUBJ[k]||[String(k).toUpperCase(),k,'#64748b'];

function readExplora(s){if(!s||!s.last)return null;
 const dayMin={};for(const k in s.days||{}){const v=s.days[k]||{};const m=(v.ms||0)/60000;if(m>0||(v.n||0)>0)dayMin[+k]=Math.max(m,0.5)}
 const subj=Object.keys(s.tm||{}).map(k=>{const T=s.tm[k]||[];const ok=T.filter(x=>x.ok).length;
  const low=T.filter(x=>x.b>0&&x.b<50&&!x.ok).length;return{k,T,ok,tot:T.length,pct:T.length?Math.round(ok/T.length*100):0,low,lv:s.lv&&s.lv[k]?+s.lv[k]:null}});
 const temesOk=subj.reduce((a,x)=>a+x.ok,0),temesTot=subj.reduce((a,x)=>a+x.tot,0);
 return{last:s.last,dayMin,subj,temesOk,temesTot,course:s.course,errs:(s.errs||[]).slice(-8).reverse(),low:subj.reduce((a,x)=>a+x.low,0),lowSubj:subj.filter(x=>x.low>=2)}}

function readSpeakUp(a){if(!a||!a.last)return null;
 const dayMin={};for(const d of a.days||[]){const n=dnYMD(d);if(n!=null)dayMin[n]=dayMin[n]||0.5}
 for(const d in a.secd||{}){const n=dnYMD(d);if(n!=null)dayMin[n]=Math.max(0.5,(a.secd[d]||0)/60)}
 let done=0,tot=0,three=0;for(const w of a.worlds||[])for(const m of w.m){tot++;if(m[2])done++;if(m[2]>=3)three++}
 return{last:a.last,dayMin,done,tot,three,stars:a.stars||0,min:Math.round((a.sec||0)/60),weak:a.weak||[],worlds:a.worlds||[],stickers:a.stickers||0,words:a.words||0,friends:a.friends||0,turns:a.turns||0,av:a.av}}
