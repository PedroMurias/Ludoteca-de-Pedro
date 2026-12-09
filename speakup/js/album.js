/* ===== SpeakUp! sticker album: every word a child SAYS becomes a sticker (design doc 9.2) ===== */
const ALBUM=[
 {id:'animals',name:'Animals',ico:'🦁',w:['giraffe','elephant','lion','monkey','zebra','penguin','tiger','bear','hippo','kangaroo','panda','parrot','moose','mammoth','dinosaur']},
 {id:'food',name:'Food & drinks',ico:'🍕',w:['pizza','sandwich','cookie','cake','burger','ice cream','apple','orange juice','milk','hot chocolate','lemonade','water']},
 {id:'school',name:'School & toys',ico:'🎒',w:['pencil','rubber','ruler','book','scissors','school bag','t-shirt','cap','ball','teddy bear','robot','kite']},
 {id:'hobbies',name:'Hobbies & cities',ico:'⚽',w:['football','swimming','dancing','drawing','reading','video games','singing','cycling','london','paris','new york','rome']},
 {id:'tech',name:'Technology',ico:'💻',w:['laptop','tablet','headphones','smartwatch','camera','games console','smartphone','charger','keyboard','mouse','battery','printer']},
 {id:'adventure',name:'Adventure',ico:'⛺',w:['tent','sleeping bag','torch','compass','map','rucksack','insect repellent','water bottle','canoe','campfire','binoculars']},
 {id:'jobs',name:'Jobs',ico:'👩‍🚒',w:['plumber','lifeguard','journalist','fashion designer','firefighter','vet','chef','pilot','doctor','teacher','police officer','farmer']},
 {id:'creative',name:"Let's create",ico:'🎭',w:['choir','drama','sewing','film club','painting','photography','dance','band','props','director','stage','costume']},
 {id:'fun',name:'Museum & fair',ico:'🎡',w:['fossil','skeleton','statue','coins','ferris wheel','bouncy castle','ghost train','carousel','juggler','roller coaster']}];
const ALIAS={rucksack:['backpack'],smartphone:['phone','mobile','mobile phone'],rubber:['eraser'],football:['soccer'],'police officer':['policeman','policewoman','police'],firefighter:['fireman','firewoman'],'games console':['console','playstation','nintendo','xbox'],'roller coaster':['rollercoaster'],'ferris wheel':['big wheel'],carousel:['merry-go-round'],dinosaur:['t-rex','trex','triceratops'],'t-shirt':['t shirt','tshirt'],chef:['cook'],torch:['flashlight'],headphones:['headphone'],'school bag':['schoolbag'],cycling:['riding my bike','ride my bike'],'video games':['videogames','playing games'],teacher:['teachers'],'teddy bear':['teddy'],kite:['kites'],coins:['coin'],'new york':['nyc'],dance:['dancing'],painting:['paint'],singing:['sing']};
const ALLW=ALBUM.flatMap(p=>p.w);
const pageOf=w=>ALBUM.find(p=>p.w.includes(w));
function collect(ns){if(!S)return[];S.stickers=S.stickers||{};const got=[];
 for(const w of ALLW){if(S.stickers[w])continue;const forms=[w,plural(w)].concat(ALIAS[w]||[]);
  if(ns.some(t=>forms.some(f=>t.includes(' '+f+' ')))){S.stickers[w]=today();got.push(w)}}
 if(got.length){save();flyStickers(got);const done=got.map(pageOf).filter((p,i,a)=>p&&a.indexOf(p)==i&&p.w.every(x=>S.stickers[x]));
  for(const p of done)setTimeout(()=>toast(`🏆 You completed the ${p.name} page! Golden page!`),1600)}
 return got}
function flyStickers(ws){ws.slice(0,3).forEach((w,i)=>{const d=document.createElement('div');d.className='fly';d.innerHTML=`<img src="img/v_${w.replace(/ /g,'_')}.webp" alt=""><b>New sticker!</b><span>${esc(vlabel(w))}</span>`;d.style.animationDelay=(i*.5)+'s';document.body.appendChild(d);setTimeout(()=>d.remove(),2600+i*500)});
 const a=document.querySelector('a.me');if(a){a.classList.add('bump');setTimeout(()=>a.classList.remove('bump'),2800)}}
function albumCount(){S.stickers=S.stickers||{};return ALLW.filter(w=>S.stickers[w]).length}
let albumPage='animals';
function renderAlbum(){S.stickers=S.stickers||{};const p=ALBUM.find(x=>x.id==albumPage)||ALBUM[0];const n=albumCount();
 const pn=p.w.filter(w=>S.stickers[w]).length,full=pn==p.w.length;
 app.innerHTML=`<div class="frame page album"><div class="hdr"><span class="abig">📒</span><h1 style="margin-right:auto">My sticker album<small class="wsub">${n} / ${ALLW.length} stickers · Say a word in English to win its sticker!</small></h1><a class="btn g" href="#me">Me</a></div>
 <div class="atabs">${ALBUM.map(x=>{const k=x.w.filter(w=>S.stickers[w]).length;return `<button data-p="${x.id}" class="${x.id==p.id?'on':''}${k==x.w.length?' gold':''}"><i>${x.ico}</i>${esc(x.name)}<small>${k}/${x.w.length}</small></button>`}).join('')}</div>
 <section class="apage${full?' gold':''}"><h2>${p.ico} ${esc(p.name)} <span>${pn} / ${p.w.length}</span></h2>
 <div class="slots">${p.w.map(w=>S.stickers[w]?`<button class="slot got" data-w="${esc(w)}"><img src="img/v_${w.replace(/ /g,'_')}.webp" alt="${esc(w)}"><b>${esc(vlabel(w))}</b></button>`:`<button class="slot" data-s="${esc(w)}" aria-label="Empty sticker"><img src="img/v_${w.replace(/ /g,'_')}.webp" alt=""><b>?</b></button>`).join('')}</div>
 ${full?'<p class="goldmsg">🏆 Golden page! You said every word on this page.</p>':''}</section></div>`;
 for(const b of app.querySelectorAll('[data-p]'))b.onclick=()=>{albumPage=b.dataset.p;renderAlbum()};
 for(const b of app.querySelectorAll('.slot.got'))b.onclick=()=>{speak(vlabel(b.dataset.w),'arthur');b.classList.add('hi');setTimeout(()=>b.classList.remove('hi'),600)};
 for(const b of app.querySelectorAll('.slot:not(.got)'))b.onclick=()=>{speak(b.dataset.s,'arthur').then(()=>speak('Say it in a mission or in the chat to win this sticker!','arthur'));b.querySelector('b').textContent=vlabel(b.dataset.s)}}
