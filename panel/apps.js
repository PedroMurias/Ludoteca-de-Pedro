/* ===== Jocs que apareixen al panell =====
   Per afegir-ne un: el joc ha de desar un resum a students/{uid}/apps/{id} (com SpeakUp)
   i aquí s'hi afegeix una entrada amb com es llegeix. Explora és especial: el seu resum és el mateix document de l'alumne. */
const dnOf=t=>{const d=new Date(t);return Math.floor((d-d.getTimezoneOffset()*60000)/864e5)};
const dnToday=()=>dnOf(Date.now());
const dnYMD=s=>{const [y,m,d]=String(s).split('-').map(Number);return y&&m&&d?Math.floor(Date.UTC(y,m-1,d)/864e5):null};
const SUBJ={ca:'Català',es:'Castellano',en:'English',ma:'Matemàtiques',bi:'Biologia',hi:'Història',fq:'Física i Química',me:'Medi'};
const pct=(a,b)=>b?Math.round(a/b*100):0;

const APPS=[
 {id:'explora',name:'Explora',icon:'🧭',color:'#2b6ff2',
  from:'student', // les dades són el document students/{uid}
  read(s){if(!s||!s.last)return null;
   const days=new Set();let min7=0;const t=dnToday();
   for(const k in s.days||{}){const v=s.days[k]||{};if((v.ms||0)>0||(v.n||0)>0){days.add(+k);if(+k>t-7)min7+=(v.ms||0)/60000}}
   let st=0,ok=0,nt=0;for(const sj in s.tm||{})for(const tm of s.tm[sj]||[]){st+=tm.n||0;nt++;if(tm.ok)ok++}
   return{last:s.last,days,min7:Math.round(min7),
    cells:[{v:st,l:'estacions'},{v:`${ok}/${nt}`,l:'temes superats'}],
    detail(){const out=[];for(const sj in s.tm||{}){const T=s.tm[sj]||[];const done=T.filter(x=>x.ok).length;
      out.push(`<div class="dsub"><div class="dsh"><b>${SUBJ[sj]||sj}</b><span>${done}/${T.length} temes</span></div><div class="trow">${T.map((x,i)=>`<span class="tchip ${x.ok?'ok':x.n?'mid':''}" title="Tema ${i+1}: ${x.n} estacions · examen ${x.b}%">${i+1}${x.ok?' ✓':x.b?` · ${x.b}%`:''}</span>`).join('')}</div></div>`)}
     return `<p class="dline">Curs ${s.course||'—'}${s.lv&&Object.keys(s.lv).length?` · nivell adaptat: ${Object.entries(s.lv).map(([k,v])=>(SUBJ[k]||k)+' '+v+'º').join(', ')}`:''}</p>${out.join('')||'<p class="muted">Encara no hi ha temes.</p>'}`}}}},
 {id:'speakup',name:'SpeakUp!',icon:'🗣️',color:'#8b5cf6',
  from:'app',
  read(a){if(!a||!a.last)return null;
   const days=new Set((a.days||[]).map(dnYMD).filter(x=>x!=null));
   let done=0,tot=0;for(const w of a.worlds||[])for(const m of w.m){tot++;if(m[2])done++}
   return{last:a.last,days,min7:null,
    cells:[{v:`${done}/${tot}`,l:'missions'},{v:`${a.stars||0} ⭐`,l:`${Math.round((a.sec||0)/60)} min parlant`}],
    detail(){return `<p class="dline">${a.turns||0} respostes · ${a.stickers||0} adhesius · ${a.words||0} expressions · ${a.friends||0}/4 amics</p>
     ${(a.worlds||[]).map(w=>`<div class="dsub"><div class="dsh"><b>${w.name}</b><span>${w.m.filter(m=>m[2]).length}/${w.m.length}</span></div><div class="trow">${w.m.map(m=>`<span class="tchip ${m[2]?'ok':''}" title="${m[1]}">${m[1]}${m[2]?' '+'★'.repeat(m[2]):''}</span>`).join('')}</div></div>`).join('')}
     ${a.weak&&a.weak.length?`<p class="dline"><b>Paraules que li costen:</b> ${a.weak.join(', ')}</p>`:''}`}}}}
];
