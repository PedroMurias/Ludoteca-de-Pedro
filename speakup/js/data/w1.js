/* ===== World 1 · Arthur's Town (Cicle inicial-mitjà) ===== */
(function(){
const DRINKS=['orange juice','milk','hot chocolate','lemonade'],FOODS=['pizza','sandwich','cookie','cake'],ANIMALS=['giraffe','elephant','lion','monkey','zebra','penguin'];
const W1=[
 {id:'cafe',title:'At the café',cat:'Food & Shopping',lv:'Easy',bud:'ben',pin:[11.5,76],goal:'Order your favourite drink and something to eat!',learn:["I'd like…","Can I have…, please?","Here you are","You're welcome"],steps:[
  {c:'Say hello',b:"Hello and welcome to Sunny Café! How are you today?",re:/\b(hi|hello|hey|good (morning|afternoon)|fine|good|great|ok|okay|well)\b/,ok:"I'm glad to hear that!",m:"Hello! I'm fine, thank you."},
  {c:'Order a drink',b:"What would you like to drink?",s:'drinks',cards:DRINKS,ok:"One {x}, coming right up!",m:"I'd like a hot chocolate, please."},
  {c:'Game: listen and tap',g:'tap',set:['pizza','sandwich','cookie','cake','burger','ice cream','apple'],rounds:3},
  {c:'Order something to eat',b:"Would you like something to eat?",s:'foods',cards:FOODS,ok:"Yum! One {x} for you.",m:"Can I have a sandwich, please?"},
  {c:'Game: repeat after me',g:'repeat',line:"Can I have a cookie, please?"},
  {c:'Choose and say',t:'choose',b:'Would you like something sweet?',opts:[{say:'Yes, an ice cream, please.',k:/ice ?cream/,r:'Here you are! A big ice cream for you.'},{say:'Yes, a cookie, please.',k:/cookie/,r:'One big cookie for you!'},{say:'No, thank you.',k:/\bno\b/,r:'Okay! Maybe next time.'}],m:'Yes, a cookie, please.'},
  {c:'Say thank you',b:"Here you are! That's three euros, please.",re:/\b(thank|thanks|cheers|here you are)\b/,ok:"You're welcome! Enjoy your food!",m:"Here you are. Thank you!"}]},
 {id:'school',title:'At school',cat:'Everyday Life',lv:'Easy',bud:'emma',pin:[35,75],goal:'Meet Emma on your first day and make a new friend!',learn:["My favourite subject is…","Here's a…","See you tomorrow!"],steps:[
  {c:'Say hello',b:"Hi! I'm Emma. Is it your first day at this school?",re:/\b(yes|no|yeah|hi|hello|hey|it is)\b/,ok:"Cool! Let me show you around.",m:"Hi! Yes, it is."},
  {c:'Your favourite subject',b:"What's your favourite subject?",s:'subjects',ok:"{X}? I like it too!",m:"My favourite subject is English."},
  {c:'Game: listen and tap',g:'tap',set:['pencil','rubber','ruler','book','scissors','school bag'],rounds:3},
  {c:'Help a friend',b:"Oh no, I haven't got a pencil. Can you lend me something?",s:'schoolthings',cards:['pencil','rubber','ruler','book'],re:/\b(here|yes|sure|of course)\b/,ok:"Thank you so much!",m:"Sure! Here's a pencil."},
  {c:'Game: repeat after me',g:'repeat',line:"See you tomorrow!"},
  {c:'Say goodbye',b:"The bell is ringing! See you tomorrow?",re:/\b(bye|goodbye|see you|yes|sure|later|yeah)\b/,ok:"Bye! Have a great day!",m:"Yes! See you tomorrow!"}]},
 {id:'friend',title:'A new friend',cat:'Social English',lv:'Easy',bud:'emma',pin:[30,47],goal:'Introduce yourself and invite Emma to play in the park!',learn:["My name is…","I'm … years old","I like playing…","Let's play together!"],steps:[
  {c:'Say your name',b:"Hi there! I'm Emma. What's your name?",name:1,ok:"Nice to meet you, {X}!",m:"Hi! My name is Alex."},
  {c:'Say your age',b:"How old are you?",re:/\b(\d+|six|seven|eight|nine|ten|eleven|twelve)\b/,ok:"Cool! I'm ten.",m:"I'm nine years old."},
  {c:'Game: what is it?',g:'say',set:['football','swimming','dancing','drawing','reading','singing'],rounds:3},
  {c:'Talk about a hobby',b:"What do you like doing after school?",s:'hobbies',cards:['football','swimming','dancing','drawing','reading','video games'],ok:"{X}? That's fun!",m:"I like playing football."},
  {c:'Say yes to playing',b:"Do you want to play together at the park?",re:/\b(yes|yeah|sure|ok|okay|of course|let's|lets|no)\b/,ok:"Great! Let's go!",m:"Yes, let's play together!"}]},
 {id:'zoo',title:'At the zoo',cat:'Nature',lv:'Easy',bud:'lily',pin:[56,48],goal:'Visit the zoo and talk about the animals you see!',learn:["I can see…","It's big and…","My favourite animal is…"],steps:[
  {c:'Say your name',b:"Hi! I'm Lily, your zoo guide. What's your name?",name:1,ok:"Nice to meet you, {X}!",m:"My name is Alex."},
  {c:'Name an animal',b:"Look around! Which animal can you see?",s:'animals',cards:ANIMALS,ok:"Wow, a {x}! I love that animal.",m:"I can see a giraffe."},
  {c:'Game: what is it?',g:'say',set:['giraffe','elephant','lion','monkey','zebra','penguin','tiger','bear','hippo','kangaroo','panda','parrot'],rounds:3},
  {c:'Describe it',b:"What is it like? Is it big or small? What colour is it?",s:'adjectives',cards:['big','small','yellow','grey','brown','orange'],ok:"Yes, it's {x}! Great describing!",m:"It's big and yellow."},
  {c:'Game: listen and tap',g:'tap',set:['tiger','bear','hippo','kangaroo','panda','parrot'],rounds:3},
  {c:'Choose and say',t:'choose',b:'Which animals shall we visit now?',opts:[{say:'The lions, please!',k:/lions?/,r:'Roar! The lions are sleeping in the sun.'},{say:'The monkeys, please!',k:/monkeys?/,r:'Look! The monkeys are jumping!'},{say:'The penguins, please!',k:/penguins?/,r:'The penguins are swimming. So cute!'}],m:'The monkeys, please!'},
  {c:'Say your favourite',b:"Which is your favourite animal at the zoo?",s:'animals',cards:['tiger','panda','kangaroo','parrot','lion','monkey'],ok:"{P} are amazing! Thanks for visiting the zoo!",m:"My favourite animal is the panda."}]},
 {id:'shop',title:'At the shop',cat:'Food & Shopping',lv:'Medium',bud:'ben',pin:[73,68],goal:'Buy a present for a friend and ask the price!',learn:["I'm looking for…","I'd like a … one","How much is it?"],steps:[
  {c:'Answer the shop assistant',b:"Good morning! Can I help you?",re:/\b(yes|please|hello|hi|good morning|looking for|want|like)\b/,ok:"Of course! Let's have a look.",m:"Yes, please. I'm looking for a present."},
  {c:'Say what you want',b:"What are you looking for?",s:'shopitems',cards:['t-shirt','cap','ball','teddy bear','robot','kite'],ok:"Here's a lovely {x}.",m:"I'm looking for a teddy bear."},
  {c:'Game: listen and tap',g:'tap',set:['t-shirt','cap','ball','teddy bear','robot','kite'],rounds:3},
  {c:'Choose a colour',b:"What colour would you like?",s:'colours',cards:['red','blue','green','yellow','pink','purple'],ok:"A {x} one. Good choice!",m:"I'd like a blue one, please."},
  {c:'Game: repeat after me',g:'repeat',line:"How much is it?"},
  {c:'Ask the price',b:"Great! Now ask me the price.",re:/\b(how much|price|cost)\b/,ok:"It's eight euros. Here you are. Have a nice day!",m:"How much is it?"}]},
 {id:'airport',title:'At the airport',cat:'Travel',lv:'Medium',bud:'lily',pin:[91,50],goal:'Check in for your flight and talk about your trip!',learn:["Here you are","I'm flying to…","I'm travelling with…","I want to visit…"],steps:[
  {c:'Give your passport',b:"Good afternoon! Can I see your passport, please?",re:/\b(here|yes|sure|of course|good afternoon|hello|hi)\b/,ok:"Thank you!",m:"Here you are."},
  {c:'Say where you are going',b:"Where are you flying to today?",s:'places',cards:['london','paris','new york','rome'],ok:"{X}! What a fantastic trip!",m:"I'm flying to London."},
  {c:'Game: what is it?',g:'say',set:['london','paris','new york','rome'],rounds:2},
  {c:'Say who is with you',b:"Who are you travelling with?",s:'family',ok:"How nice, with your {x}!",m:"I'm travelling with my mum."},
  {c:'Game: repeat after me',g:'repeat',line:"Have a good flight!"},
  {c:'Talk about your plans',b:"What do you want to do there?",any:2,ok:"That sounds amazing! Have a good flight!",m:"I want to visit the museums."}]},
 {id:'island',title:'Adventure Island',cat:'Creative English',lv:'Challenge',bud:'arthur',pin:[83.5,20],goal:'Invent a story with Arthur on a magic island!',learn:["I can see…","There is…","We can…","In the end…"],steps:[
  {c:'Start the story',b:"Let's make a story! We are on Adventure Island. What can you see?",any:3,cards:['parrot','monkey','kite','ball'],ok:"Wow! Let's go and look.",m:"I can see a big tree and a beach."},
  {c:'Open the box',b:"Look! There's a box under the tree. What's inside it?",any:3,ok:"Amazing! What a surprise!",m:"There is a map inside!"},
  {c:'Game: repeat after me',g:'repeat',line:"Let's find the treasure!"},
  {c:'Solve a problem',b:"Oh no! It's raining and it's very windy. What do we do?",any:3,ok:"Good idea! We are safe now.",m:"We can go into the cave."},
  {c:'Finish the story',b:"The sun is back. How does our story end?",any:3,ok:"What a brilliant ending! You are a great storyteller.",m:"In the end we find the treasure and go home."}]}
];
WORLDS.push({id:'w1',name:"Arthur's Town",sub:'Primària · Pre A1–A1',map:'img/map.webp',alt:"Map of Arthur's town",missions:W1});
})();
