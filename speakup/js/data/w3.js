/* ===== World 3 · Around the World (6º · A2 · Amazing Journey 6) ===== */
(function(){
const PASTV='went,visited,stayed,swam,played,ate,saw,read,rode,climbed,watched,met,bought,flew,travelled,traveled,walked,danced,slept,camped,learned,learnt,made,had,took,found,fell,broke,cut,lost,won,got,drove,sailed,surfed,skated,cooked,listened,stood,threw,screamed,laughed,enjoyed,helped,was,were,did,spent,tried,caught,jumped,ran,wrote,sang,drew';
const PRES2PAST={go:'went',swim:'swam',play:'played',eat:'ate',see:'saw',read:'read',ride:'rode',visit:'visited',stay:'stayed',buy:'bought',fly:'flew',meet:'met',watch:'watched',make:'made',take:'took',have:'had',sleep:'slept',climb:'climbed',travel:'travelled',walk:'walked',dance:'danced',win:'won',fall:'fell',get:'got',sing:'sang',draw:'drew',write:'wrote',run:'ran'};
window.PRES2PAST=PRES2PAST;
Object.assign(window.SLOT,{
 pastverbs:PASTV.split(','),
 gadgets:'laptop,tablet,headphones,smartwatch,camera,games console,console,smartphone,phone,mobile,charger,keyboard,mouse,battery,printer,computer,speaker,drone,robot'.split(','),
 digital:'listening to music,listen to music,music,playing games,play games,games,video games,video calls,video call,calling,recording videos,record videos,videos,taking photos,take photos,photos,chatting,chat,talking to my friends,talk to my friends,messages,searching the internet,search the internet,the internet,internet,homework,doing homework,school work,reading,watching films,watch films,films,movies,watching videos,drawing,coding,programming,learning,studying'.split(','),
 camping:'tent,sleeping bag,torch,compass,map,rucksack,backpack,insect repellent,water bottle,water,canoe,campfire,binoculars,food,sandwiches,matches,first aid kit,jacket,hat,sun cream,boots'.split(','),
 countries:'spain,catalonia,france,italy,portugal,germany,england,scotland,ireland,wales,the uk,britain,the usa,america,the united states,canada,mexico,brazil,argentina,china,japan,india,morocco,australia,greece,andorra,romania,ukraine,russia,colombia,peru,pakistan,senegal,egypt,new zealand,netherlands,belgium,switzerland,sweden,norway,poland,turkey,new york,london,paris,rome,barcelona,madrid,tokyo,dublin,edinburgh,sydney'.split(','),
 jobs:'plumber,lifeguard,journalist,fashion designer,designer,firefighter,vet,chef,cook,pilot,doctor,teacher,police officer,policeman,policewoman,farmer,nurse,engineer,scientist,artist,actor,actress,singer,footballer,football player,dancer,writer,architect,astronaut,programmer,youtuber,photographer,dentist,shop assistant,hairdresser,mechanic,builder,lawyer,musician,video game designer,game designer'.split(','),
 clubs:'choir,drama,drama club,theatre,sewing,sewing class,film club,film,painting,art,photography,dance,dancing,band,music,chess,robotics,coding,cooking,science club,football,basketball,singing,comics'.split(','),
 feelings:'excited,interested,amazed,happy,bored,tired,confused,scared,surprised,curious,nervous,great,good,fine,relaxed,calm,sad,worried,proud,glad,annoyed,disappointed'.split(','),
 rides:'ferris wheel,big wheel,bouncy castle,ghost train,carousel,merry-go-round,roller coaster,rollercoaster,dodgems,bumper cars,slide,swings,train,water ride,teacups'.split(','),
 trip:'scotland,san francisco,canada,new york,london,ireland,the museum,museum,australia,sydney,the island,island,the fair,the castle,the lake'.split(','),
 transport:'by bus,bus,by car,car,by train,train,on foot,walk,walking,by bike,bike,by taxi,taxi,by underground,underground,by tram,tram,by boat'.split(',')
});
for(const w of 'laptop,tablet,headphones,smartwatch,camera,games console,smartphone,charger,keyboard,mouse,battery,printer,tent,sleeping bag,torch,compass,map,rucksack,insect repellent,water bottle,canoe,moose,campfire,binoculars,fossil,skeleton,mammoth,dinosaur,statue,coins,ferris wheel,bouncy castle,ghost train,carousel,juggler,roller coaster,plumber,lifeguard,journalist,fashion designer,firefighter,vet,chef,pilot,doctor,teacher,police officer,farmer,choir,drama,sewing,film club,painting,photography,dance,band,props,director,stage,costume'.split(','))VIMG.add(w);
Object.assign(EMO,{fossil:'🐚',skeleton:'🦴',mammoth:'🦣',dinosaur:'🦖',statue:'🗽',coins:'🪙',horns:'🦏',tusks:'🐘','ferris wheel':'🎡','bouncy castle':'🏰','ghost train':'👻',carousel:'🎠',juggler:'🤹','roller coaster':'🎢','candyfloss':'🍭','hot dog':'🌭',excited:'🤩',interested:'🧐',bored:'🥱',tired:'😴',confused:'😕',scared:'😨',amazed:'😲',happy:'😊'});

const W3=[
/* 1 ── Scotland · Unit 1 End of the holidays */
{id:'scotland',title:'Back from the holidays',place:'Scotland',unit:'Unit 1 · End of the holidays',cat:'Everyday Life',lv:'Medium',bud:'emma',pin:[50.8,22],
 goal:'Tell Emma about your summer holidays and help Arthur after his accident!',
 goal_ca:"Explica a l'Emma les teves vacances d'estiu i ajuda l'Arthur després del seu accident!",
 learn:['Where did you go?','I went to…','What did you do?','While I was…, …','What\'s the matter?','My … hurts'],
 steps:[
 {c:'Listen to Emma',t:'listen',b:"Welcome to Scotland! This summer I stayed with my granny in Edinburgh. We visited a castle and I heard the bagpipes. It was brilliant!",q:'Where did Emma stay this summer?',opts:['With her granny','In a hotel','At a campsite'],a:0},
 {c:'Where did you go?',b:"Now it's your turn. Where did you go this summer?",s:'countries',open:2,need:/\b(went|go|stayed|was|were|visited|travelled|at|to|in)\b/,recastPast:1,ok:'{X}? Lucky you!',ok2:'That sounds great!',m:'I went to the beach with my family.'},
 {c:'What did you do?',b:'What did you do there? Tell me two things.',s:'pastverbs',recastPast:1,ok:'Wow! You {x}… What a summer!',m:'I swam in the sea and played volleyball.'},
 {c:'Game: past tense',g:'qa',title:'Say the past tense!',rounds:5,items:[['go',['went']],['swim',['swam']],['eat',['ate']],['see',['saw']],['buy',['bought']],['fly',['flew']],['meet',['met']],['ride',['rode']],['throw',['threw']],['shake',['shook']],['think',['thought']],['catch',['caught']]],ask:'What is the past of {p}?'},
 {c:'Arthur is hurt!',b:"Oh look, here's Arthur. He can't move his arm! Ask him what happened.",re:/\b(what('s| is) (the matter|wrong)|what happened|are you (ok|okay|alright|all right)|is it ok|does it hurt|are you hurt)\b/,ok:"Arthur says: I fell off my bike in the park. My arm hurts!",m:"What's the matter, Arthur?"},
 {c:'Listen: the accident',t:'listen',b:"I was riding my bike in the park when a dog ran across the path. I fell off and hurt my arm!",who:'arthur',q:'What was Arthur doing when the dog ran across the path?',opts:['He was riding his bike','He was eating an ice cream','He was swimming'],a:0},
 {c:'Choose and say',t:'choose',b:"Emma's granny asks: What would you like to do today in Edinburgh?",opts:[{say:"I'd like to visit the castle.",k:/castle/,r:"Great! The castle is on a big rock. Let's go!"},{say:"I'd like to listen to the bagpipes.",k:/bagpipes?|pipes/,r:'Brilliant! Listen… they are so loud!'},{say:"I'd like to eat some shortbread.",k:/shortbread|biscuits?/,r:'Yum! Shortbread is a Scottish biscuit.'}],m:"I'd like to visit the castle."},
 {c:'Repeat after me',g:'repeat',line:'While I was swimming, a jellyfish stung me!'},
 {c:'Final challenge',final:1,b:'Final challenge! Tell me about the best day of your holidays: where you went and what you did.',open:6,need:/\b(went|was|were|visited|played|swam|saw|ate|had|stayed|did|rode|met|bought|made|took)\b/,recastPast:1,ok:'What a great day! Thank you for telling me.',m:'On the best day, I went to the mountains and I swam in a lake.'}
 ]},
/* 2 ── San Francisco · Unit 2 Using technology */
{id:'sf',title:'The gadget shop',place:'San Francisco',unit:'Unit 2 · Using technology',cat:'Food & Shopping',lv:'Medium',bud:'ben',pin:[9,53],
 goal:'Buy a gadget in Ben\'s shop and help him when his battery dies!',
 goal_ca:'Compra un aparell a la botiga del Ben i ajuda\'l quan se li acaba la bateria!',
 learn:['Can I help you?','What\'s it for?','It\'s for …ing','By card, please','I\'m good at…','You could…','Shall we…?'],
 steps:[
 {c:'Say hello',b:'Welcome to Golden Gadgets in San Francisco! Can I help you?',re:/\b(yes|yeah|please|hello|hi|i('m| am) looking for|i want|i'd like|i would like|can i (have|see|buy)|just looking)\b/,ok:"Great! Let's find something cool for you.",m:"Yes, please. I'm looking for a present."},
 {c:'Game: listen and tap',g:'tap',set:['laptop','tablet','headphones','smartwatch','camera','games console','smartphone','charger','keyboard','mouse','battery','printer'],rounds:4},
 {c:'What do you use it for?',b:'What do you use technology for?',s:'digital',open:3,ok:'{X}? Me too!',ok2:'Good idea!',m:'I use it for listening to music.',cards:['headphones','camera','games console','smartphone']},
 {c:'Listen to Ben',t:'listen',b:"This is my favourite: a smartwatch. It's for checking the time and counting your steps. You can also listen to music with it. It costs ninety-nine dollars.",q:'What is the smartwatch for?',opts:['Counting your steps','Making video calls','Taking photos'],a:0},
 {c:'Good at…',b:'Are you good at technology? What are you good at?',re:/\b(good at|bad at|great at|not (very )?good|i('m| am) (very )?good|yes|no|a bit)\b/,ok:"Cool! Everybody is good at something.",m:"I'm good at taking photos, but I'm bad at coding."},
 {c:'Pay',b:"That's forty-five dollars, please. How would you like to pay?",re:/\b(card|cash|money|credit|here you are|coins)\b/,ok:'Perfect. Thank you very much!',m:'By card, please.'},
 {c:'Repeat after me',g:'repeat',line:"What's it for? It's for listening to music."},
 {c:'Final challenge',final:1,b:'Oh no! My phone battery is dead and I need to call my mum! Give me a good idea. Use "You could…" or "Shall we…?"',re:/\b(you could|shall we|why don't you|let's|you should|use (the|a|my) (charger|phone)|charge|borrow|plug)\b/,ok:'Great idea! Thank you, you saved me!',m:'You could use the charger.'}
 ]},
/* 3 ── Canada · Unit 3 Adventures */
{id:'canada',title:'Camping by the lake',place:'Canada',unit:'Unit 3 · Adventures',cat:'Nature',lv:'Medium',bud:'lily',pin:[15.9,35.4],
 goal:'Get ready for a camping adventure with Lily and talk about your experiences!',
 goal_ca:'Prepara una aventura d\'acampada amb la Lily i parla de les teves experiències!',
 learn:['Have you ever…?','I\'ve already…','I haven\'t … yet','That\'s a good idea!','I\'d prefer to…'],
 steps:[
 {c:'Listen to Lily',t:'listen',b:"Tomorrow we're going camping by the lake. I've already packed my tent and my sleeping bag, but I haven't packed my torch yet!",q:"What hasn't Lily packed yet?",opts:['Her torch','Her tent','Her sleeping bag'],a:0},
 {c:'Game: listen and tap',g:'tap',set:['tent','sleeping bag','torch','compass','map','rucksack','insect repellent','water bottle','canoe','campfire','binoculars'],rounds:4},
 {c:'Have you ever been camping?',b:'Have you ever been camping?',re:/\b(yes|no|never|i have|i haven't|i've|once|twice|many times|a lot)\b/,ok:'Cool! Camping is a great adventure.',m:"Yes, I have. / No, I've never been camping."},
 {c:'Game: past participles',g:'qa',title:'Say the past participle!',rounds:5,items:[['ride',['ridden']],['see',['seen']],['eat',['eaten']],['swim',['swum']],['fly',['flown']],['catch',['caught']],['climb',['climbed']],['sleep',['slept']],['make',['made']],['be',['been']]],ask:'Have you ever… What is the participle of {p}?'},
 {c:'Tell me an experience',b:'Tell me something amazing you have done. For example: I\'ve ridden a horse!',re:/\b(i've|i have|i has) (ever |never |already )?(been|seen|ridden|climbed|swum|eaten|visited|tried|done|flown|caught|slept|made|met|won|played|travelled|watched|had|gone)\b/,ok:'Wow! That\'s amazing!',m:"I've ridden a camel!"},
 {c:'Plan the food',b:'What food should we take? I think we should take sandwiches.',re:/\b(good idea|great idea|i'd prefer|i would prefer|i prefer|ok|okay|yes|sure|let's|why not|no|pizza|fruit|apples|pasta|crisps|biscuits)\b/,ok:"Perfect! I've already put the sandwiches in the rucksack.",m:"That's a good idea!"},
 {c:'Listen: the moose',t:'listen',b:'We were canoeing on the lake when we saw a huge moose drinking water. Then it started to rain, so we went back to the tents!',q:'What did they see from the canoe?',opts:['A moose','A bear','A wolf'],a:0},
 {c:'Choose and say',t:'choose',b:"It's getting dark. What shall we do now?",opts:[{say:"Let's light the campfire.",k:/campfire|fire/,r:"Good idea! Now it's warm and bright."},{say:"Let's look at the stars.",k:/stars?|sky/,r:'Wow! You can see thousands of stars here.'},{say:"Let's tell a scary story.",k:/story|stories|scary/,r:'Ooh! Once upon a time, in a dark forest…'}],m:"Let's light the campfire."},
 {c:'Repeat after me',g:'repeat',line:"I haven't packed my torch yet."},
 {c:'Final challenge',final:1,b:'Final challenge! Tell me about an adventure you\'ve had. Start with "I\'ve…" or "Once, I…".',open:6,ok:'What an adventure! You are a real explorer.',m:"Once, I climbed a mountain with my dad and we saw an eagle."}
 ]},
/* 4 ── New York · Unit 4 Living abroad */
{id:'ny',title:'Living in New York',place:'New York',unit:'Unit 4 · Living abroad',cat:'Travel',lv:'Medium',bud:'arthur',pin:[32.4,46.7],
 goal:'Meet kids from all over the world in New York and talk about countries and languages!',
 goal_ca:'Coneix nens de tot el món a Nova York i parla de països i llengües!',
 learn:['Where are you from?','I\'m from…','I\'ve lived here for / since…','What does … mean?','Can you repeat that?'],
 steps:[
 {c:'Where are you from?',b:'New York is full of people from different countries! Where are you from?',s:'countries',ok:'{X}! How cool!',m:"I'm from Spain. I live in Barcelona."},
 {c:'Game: nationalities',g:'qa',title:'Say the nationality!',rounds:5,items:[['Italy',['italian']],['France',['french']],['Ireland',['irish']],['Portugal',['portuguese']],['Japan',['japanese']],['Germany',['german']],['Brazil',['brazilian']],['China',['chinese']],['Mexico',['mexican']],['England',['english']],['Scotland',['scottish']],['Spain',['spanish']]],ask:'Someone from {p} is…'},
 {c:'Listen to Mia',t:'listen',who:'emma',b:"Hi! My name is Mia. I'm Irish, but I've lived in New York since twenty twenty. I've studied Spanish for two years and I love it!",q:'How long has Mia studied Spanish?',opts:['For two years','Since 2020','For ten years'],a:0},
 {c:'Another country',b:'Have you ever been to another country?',re:/\b(yes|no|never|i've been|i have been|i went|once|twice|i haven't)\b/,ok:"Great! Travelling is the best way to learn.",m:"Yes, I've been to France."},
 {c:'How long…?',b:'How long have you lived in your town?',re:/\b(for|since|all my life|years|year|born|always)\b/,ok:"That's a long time! You must know it very well.",m:"I've lived here for eleven years."},
 {c:'A difficult word',b:'Look at the Statue of Liberty! It\'s enormous! … Oh, you don\'t know the word "enormous"? What can you say to ask?',re:/\b(what does .* mean|what('s| is) .*enormous|i don't understand|i do not understand|can you repeat|could you repeat|how do you say|sorry|pardon|what do you mean|meaning)\b/,ok:'Good question! "Enormous" means very, very big.',m:'Sorry, what does "enormous" mean?'},
 {c:'Repeat after me',g:'repeat',line:"I've never been to Italy, but I'd love to go!"},
 {c:'Final challenge',final:1,b:'Final challenge! Would you like to live in another country? Which one, and why?',open:5,need:/\b(because|yes|no|would|i'd|like|love)\b/,ok:"Great answer! Maybe one day you'll live there.",m:"I'd like to live in Canada because I love nature."}
 ]},
/* 5 ── London · Unit 5 A day in the life */
{id:'london',title:'A day in London',place:'London',unit:'Unit 5 · A day in the life',cat:'Everyday Life',lv:'Medium',bud:'emma',pin:[53,37.4],
 goal:'Be a reporter in London: interview people about their jobs and daily routines!',
 goal_ca:'Fes de reporter a Londres: entrevista gent sobre la seva feina i la seva rutina!',
 learn:["What's your job?",'It\'s a person who…','Before school, I…','After dinner, I…','I want to be…'],
 steps:[
 {c:'Game: jobs',g:'tap',set:['plumber','lifeguard','journalist','fashion designer','firefighter','vet','chef','pilot','doctor','teacher','police officer','farmer'],rounds:4},
 {c:'Listen to Tom',t:'listen',b:"This is Tom. He's a lifeguard. He gets up at six o'clock. Before work, he goes for a swim. He works at a swimming pool where lots of children learn to swim.",q:'Where does Tom work?',opts:['At a swimming pool','At a hospital','At a newspaper'],a:0},
 {c:'Game: who is it?',g:'qa',title:'Which job is it?',rounds:5,items:[['A person who writes for a newspaper is a…',['journalist','reporter']],['A person who fixes pipes and taps is a…',['plumber']],['A person who designs clothes is a…',['fashion designer','designer']],['A person who cooks in a restaurant is a…',['chef','cook']],['A person who flies planes is a…',['pilot']],['A person who looks after sick animals is a…',['vet']],['A person who saves people at the beach is a…',['lifeguard']],['A person who puts out fires is a…',['firefighter','fireman']]],ask:'{p}',full:1},
 {c:'Interview Emma',b:"Now you're the reporter! Ask me about my job.",re:/\b(what('s| is) your job|what do you do|where do you work|what('s| is) your work|do you (like|work)|what time do you|are you a)\b/,ok:"I'm a journalist! I work at a newspaper and I write about children's news.",m:"What's your job?"},
 {c:'Your routine',b:'What do you do every day before school?',re:/\b(before|after|get up|have breakfast|wake up|brush|clean my teeth|shower|get dressed|go to school|walk|i)\b/,open:3,ok:'Very organised!',m:'Before school, I have breakfast and clean my teeth.'},
 {c:'Your dream job',b:'What do you want to be when you grow up?',s:'jobs',ok:'{A} {x}? That\'s a great job!',ok2:'What a great dream!',open:3,m:'I want to be a vet.'},
 {c:'Repeat after me',g:'repeat',line:'A plumber is a person who fixes pipes.'},
 {c:'Final challenge',final:1,t:'guess',b:"Final challenge! Describe a job and I'll guess it. Don't say its name! Start with: It's a person who…",re:/\b(person who|someone who|people who|works (in|at|with)|he|she|they)\b/,
  guess:[['vet',/\b(animal|animals|pet|pets|dog|dogs|cat|cats)\b/],['chef',/\b(cook|cooks|food|restaurant|kitchen)\b/],['pilot',/\b(plane|planes|fly|flies|airport)\b/],['firefighter',/\b(fire|fires)\b/],['journalist',/\b(newspaper|news|write|writes)\b/],['plumber',/\b(pipe|pipes|tap|taps|bathroom|toilet)\b/],['lifeguard',/\b(beach|swimming pool|swim|sea|save)\b/],['teacher',/\b(school|teach|teaches|students|pupils)\b/],['doctor',/\b(hospital|ill|sick|medicine)\b/],['farmer',/\b(farm|cows|vegetables|tractor)\b/],['police officer',/\b(police|thief|thieves|crime)\b/],['fashion designer',/\b(clothes|dresses|fashion)\b/]],
  ok:'Great description!',m:"It's a person who looks after sick animals."}
 ]},
/* 6 ── Ireland · Unit 6 Let's get creative! */
{id:'ireland',title:'The school show',place:'Ireland',unit:"Unit 6 · Let's get creative!",cat:'Creative English',lv:'Medium',bud:'emma',pin:[44.8,38],
 goal:'Help Emma\'s class in Dublin prepare a show: choose a club, accept an invitation and make plans!',
 goal_ca:'Ajuda la classe de l\'Emma a Dublín a preparar un espectacle: tria un club, accepta una invitació i fes plans!',
 learn:["I'd like to join…",'Would you like to come…?',"I'd love to!",'We could go by…',"I'll…","It won't…"],
 steps:[
 {c:'Listen to Emma',t:'listen',b:"Our class is putting on a show on Friday. I'll be the director, and Ben will make the props. It won't be easy, but it'll be great fun!",q:'What will Ben do?',opts:['Make the props','Be the director','Sing in the choir'],a:0},
 {c:'Game: listen and tap',g:'tap',set:['choir','drama','sewing','film club','painting','photography','dance','band','props','director','stage','costume'],rounds:4},
 {c:'Choose a club',b:'Our school has lots of clubs. Which club would you like to join?',s:'clubs',ok:'The {x}? Great choice!',m:"I'd like to join the film club."},
 {c:'An invitation',b:'Would you like to come to our show on Friday?',re:/\b(yes|yeah|i'd love|i would love|sure|of course|ok|okay|great|i can't|sorry|no)\b/,ok:"Brilliant! See you on Friday!",m:"Yes, I'd love to!"},
 {c:'How will we get there?',b:'How will we get to the theatre? Any ideas?',s:'transport',re:/\b(we could|let's|by|walk|on foot)\b/,ok:'Good idea! Let\'s do that.',m:'We could go by bus.'},
 {c:'Game: sounds the same',g:'quiz',title:'Choose the right word',items:[["I can't hear you!",'I can\'t ___ you!',['hear','here'],0],['Come here, please!','Come ___, please!',['here','hear'],0],['I have two tickets.','I have ___ tickets.',['two','too','to'],0],['Please write your name.','Please ___ your name.',['write','right'],0],["I don't know the answer.","I don't ___ the answer.",['know','no'],0]],rounds:4},
 {c:'Repeat after me',g:'repeat',line:"The show will start at seven o'clock. Don't be late!"},
 {c:'Final challenge',final:1,b:"Final challenge! What will you do this weekend? Use \"I'll…\" or \"I'm going to…\".",re:/\b(i'll|i will|i'm going to|i am going to|going to|i want to|i'd like to)\b/,open:4,ok:'That sounds fantastic! Have a great weekend!',m:"I'll watch a film with my friends."}
 ]},
/* 7 ── The museum · Unit 7 A museum trip */
{id:'museum',title:'A museum trip',place:'The Great Museum',unit:'Unit 7 · A museum trip',cat:'Creative English',lv:'Challenge',bud:'lily',pin:[74.1,41.4],
 goal:'Explore the museum with Lily, use question tags and help her when she gets lost!',
 goal_ca:'Explora el museu amb la Lily, fes servir les question tags i ajuda-la quan es perd!',
 learn:["…, isn't it?","…, don't you?","I'm interested in…",'Do you think you could help me?','Let me try.'],
 steps:[
 {c:'Listen to Lily',t:'listen',b:"Look! This is a Triceratops skeleton. It had three horns and it ate plants. It lived sixty-six million years ago.",q:'What did the Triceratops eat?',opts:['Plants','Meat','Fish'],a:0},
 {c:'Game: museum words',g:'tap',set:['fossil','skeleton','mammoth','dinosaur','statue','coins'],rounds:4},
 {c:'Game: question tags',g:'qa',title:'Finish the question tag!',rounds:5,items:[["The skeleton is huge, …",["isn't it"]],["Mammoths had long tusks, …",["didn't they"]],['You like dinosaurs, …',["don't you"]],["There aren't any dinosaurs now, …",['are there']],["You can't fly, …",['can you']],["It was a long time ago, …",["wasn't it"]],["Lily is interested in fossils, …",["isn't she"]]],ask:'{p}',full:1},
 {c:'How do you feel?',b:'How do you feel when you visit a museum?',s:'feelings',ok:'{X}? I understand!',m:'I feel excited!',cards:['excited','interested','bored','tired']},
 {c:'Interested in…',b:"I'm interested in dinosaurs. What are you interested in?",re:/\b(interested in|i like|i love|i'm into|history|science|art|animals|space|football|music|dinosaurs|fossils|technology|books)\b/,ok:'That\'s really interesting!',m:"I'm interested in space."},
 {c:'Lily is lost',b:"Oh no! This map is so confusing. I'm lost!",re:/\b(can i help|let me|shall i|i can help|do you (want|need)|i'll help|don't worry|need help|this way|follow me|come with me)\b/,ok:'Thank you! You\'re very kind.',m:'Can I help you? Let me try.'},
 {c:'Repeat after me',g:'repeat',line:"The dinosaur is enormous, isn't it?"},
 {c:'Final challenge',final:1,b:"Final challenge! You're the museum guide. Describe your favourite object in the museum.",open:6,ok:'Wonderful! You are a great guide.',m:'This is a mammoth. It had long tusks and thick hair.'}
 ]},
/* 8 ── Australia · Unit 8 Fun at the fair! */
{id:'australia',title:'Fun at the fair',place:'Australia',unit:'Unit 8 · Fun at the fair!',cat:'Social English',lv:'Challenge',bud:'ben',pin:[83.5,80],
 goal:'Spend a day at the fair in Sydney with Ben: choose rides, make predictions and keep everybody safe!',
 goal_ca:'Passa un dia a la fira de Sydney amb el Ben: tria atraccions, fes prediccions i vigila que tothom estigui segur!',
 learn:['Be careful!','It might…','Nobody / Everybody / Somebody…',"He's …ing right now",'First…, then…'],
 steps:[
 {c:'Game: the fair',g:'tap',set:['ferris wheel','bouncy castle','ghost train','carousel','juggler','roller coaster'],rounds:4},
 {c:'Listen to Ben',t:'listen',b:"Everybody in my family loves the fair, except my dad. He doesn't like the roller coaster! And nobody wanted to go on the ghost train with me.",q:"Who doesn't like the roller coaster?",opts:["Ben's dad","Ben's mum",'Nobody'],a:0},
 {c:'Your first ride',b:'What do you want to ride first?',s:'rides',ok:'The {x}! Good choice. Let\'s go!',m:'I want to go on the roller coaster first.'},
 {c:'Will it rain?',b:'Look at those clouds. Do you think it will rain?',re:/\b(might|will|won't|maybe|perhaps|probably|i think|i don't think|yes|no)\b/,ok:"Hmm, let's take an umbrella, just in case!",m:'It might rain later.'},
 {c:'Game: nobody, everybody…',g:'quiz',title:'Choose the right word',items:[['Nobody went on the ghost train. It was empty.','___ went on the ghost train. It was empty.',['Nobody','Everybody','Somebody'],0],['Everybody loves candyfloss!','___ loves candyfloss! It\'s so sweet.',['Everybody','Nobody','Anybody'],0],['Is there anybody in the toilet?','Is there ___ in the toilet?',['anybody','nobody','everybody'],0],['Somebody has lost a necklace.','___ has lost a necklace. Look!',['Somebody','Anybody','Nobody'],0]],rounds:4},
 {c:'The juggler',b:'Look at the juggler! What is he doing right now?',re:/\b(juggl\w*|throwing|catching|(he's|he is|she's|she is) \w+ing|balls)\b/,ok:'Yes! He\'s amazing!',m:"He's juggling balls."},
 {c:'Choose and say',t:'choose',b:'Which ride shall we go on together?',opts:[{say:"Let's go on the Ferris wheel.",k:/ferris|wheel/,r:'Great! We can see the whole of Sydney from the top!'},{say:"Let's go on the ghost train.",k:/ghost/,r:"Oooh… it's dark in here! I'm a bit scared!"},{say:"Let's go on the roller coaster.",k:/roller|coaster/,r:'Aaaah! That was so fast!'}],m:"Let's go on the Ferris wheel."},
 {c:'Be careful!',b:'Oh no, the floor near the carousel is wet, and I\'m running! What do you say to me?',re:/\b(be careful|careful|watch out|look out|stop|slow down|don't run)\b/,ok:'Thanks! I nearly fell over!',m:'Be careful!'},
 {c:'Final challenge',final:1,b:'Final challenge! Plan the perfect day at the fair. Use First…, then…, after that…',open:7,need:/\b(first|then|after|next|finally|later)\b/,ok:'What a plan! That will be the best day ever!',m:"First, I'll go on the roller coaster, then I'll eat candyfloss, and after that I'll ride the Ferris wheel."}
 ]},
/* 9 ── Treasure island · Final mission */
{id:'treasure',title:'World reporter',place:'Treasure Island',unit:'Final mission · Review',cat:'Creative English',lv:'Challenge',bud:'arthur',pin:[91,58.7],
 goal:'You are a world reporter! Tell your viewers about the whole trip and open the treasure chest!',
 goal_ca:'Ets reporter del món! Explica als espectadors tot el viatge i obre el cofre del tresor!',
 learn:['I went to…','I\'ve been to…','My favourite place was…','Next summer I\'ll…'],
 steps:[
 {c:'Introduce yourself',b:"Welcome to Treasure Island, our last stop! You're a world reporter now. Introduce yourself to your viewers: your name and where you're from.",re:/\b(my name|i'm|i am|from|hello|hi|good (morning|afternoon|evening))\b/,ok:'Great start! The cameras love you!',m:"Hello! My name is Pau and I'm from Barcelona."},
 {c:'Your favourite place',b:'Which place did you like most on our trip?',s:'trip',ok:'{X}! That was amazing, wasn\'t it?',m:'My favourite place was Canada.'},
 {c:'What did you do there?',b:'What did you do there?',s:'pastverbs',recastPast:1,open:3,ok:'Wow, what an experience!',m:'I went camping and I saw a moose.'},
 {c:'Review quiz',g:'quiz',title:'Do you remember?',items:[['Where did Emma stay in the summer?','Where did Emma stay in the summer?',['With her granny','In a tent','In New York'],0],['What is the smartwatch for?','What is the smartwatch for?',['Counting your steps','Cooking','Swimming'],0],['What did Lily see from the canoe?','What did Lily see from the canoe?',['A moose','A dinosaur','A juggler'],0],["Who doesn't like the roller coaster?","Who doesn't like the roller coaster?",["Ben's dad",'Arthur','Emma'],0],['What did the Triceratops eat?','What did the Triceratops eat?',['Plants','Pizza','Fish'],0]],rounds:4},
 {c:'Balloon travel',b:'Have you ever travelled by hot-air balloon before?',re:/\b(yes|no|never|i have|i haven't|i've|first time)\b/,ok:'Me neither! It was the best way to travel.',m:"No, I've never travelled by balloon before!"},
 {c:'Next summer',b:'What will you do next summer?',re:/\b(i'll|i will|going to|i want to|i'd like to|i might|maybe)\b/,open:4,ok:'That sounds brilliant!',m:"Next summer I'm going to visit my cousins in Galicia."},
 {c:'Final report',final:1,b:'Final challenge! The cameras are on. Tell your viewers about the trip for as long as you can: where you went, what you did and what you liked.',open:12,ok:'And that was our world reporter! Fantastic report! Now… open the treasure chest!',m:'I travelled around the world in a balloon. I went to Scotland, Canada and Australia. My favourite place was Canada because I saw a moose.'}
 ]}
];
WORLDS.push({id:'w3',name:'Around the World',sub:'6º · A2 · Amazing Journey 6',map:'img/map_w3.webp',alt:'World map with nine stops',missions:W3});
})();
