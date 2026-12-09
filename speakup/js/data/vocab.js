/* ===== Shared vocabulary, chat topics and recasts ===== */
window.WORLDS=[];
window.CATS=[['Everyday Life','#2f7bf5'],['Food & Shopping','#ff7a63'],['Travel','#9b7bf0'],['Nature','#3cc99a'],['Social English','#f5a524'],['Creative English','#e85d9e']];
window.COLHEX={red:'#e8453c',blue:'#2b6ff2',green:'#2fb35a',yellow:'#ffd21f',pink:'#ff7fb0',purple:'#8b5cf0',orange:'#ff9420',brown:'#8a5a2b',grey:'#9aa3ad',black:'#222',white:'#fff',big:'',small:''};
window.VIMG=new Set(['giraffe','elephant','lion','monkey','zebra','penguin','tiger','bear','hippo','kangaroo','panda','parrot','pizza','sandwich','cookie','cake','burger','ice cream','orange juice','milk','hot chocolate','lemonade','water','apple','t-shirt','cap','ball','teddy bear','robot','kite','pencil','rubber','ruler','book','scissors','school bag','football','swimming','dancing','drawing','reading','video games','singing','cycling','london','paris','new york','rome']);
window.EMO={};
/* ---------- Word lists ---------- */
const L=s=>s.split(',');
window.SLOT={
 drinks:L('hot chocolate,orange juice,apple juice,milkshake,lemonade,juice,milk,water,tea,coffee,cola,chocolate'),
 foods:L('ice cream,pancakes,pancake,pizza,sandwich,cookie,biscuit,cake,croissant,muffin,toast,salad,apple,banana,chips,burger,hamburger,pasta,spaghetti,cereal,eggs,egg,yoghurt,yogurt,fruit,rice,chicken,fish,soup,sushi,paella,bread,cheese,tortilla,strawberries'),
 animals:L('giraffe,lion,elephant,monkey,tiger,zebra,penguin,polar bear,bear,snake,hippo,crocodile,kangaroo,panda,dolphin,parrot,cat,dog,puppy,kitten,horse,rabbit,bunny,fish,bird,shark,whale,owl,fox,wolf,cow,pig,duck,frog,turtle,tortoise,hamster,butterfly,koala,camel,gorilla,seal,deer,mouse,spider,unicorn,dinosaur,octopus,cheetah,eagle,bee,sheep,goat,chicken'),
 colours:L('red,blue,green,yellow,orange,pink,purple,black,white,brown,grey,gray,gold,silver'),
 adjectives:L('big,small,tall,long,short,fast,slow,funny,cute,beautiful,scary,fat,thin,strong,little,huge,tiny,happy,sleepy,dangerous,friendly,red,blue,green,yellow,orange,pink,purple,black,white,brown,grey,gray'),
 subjects:L('english,maths,math,science,art,music,pe,p e,history,geography,catalan,spanish,computers,reading,natural science,social science'),
 schoolthings:L('pencil,pen,rubber,eraser,ruler,book,crayon,scissors,glue,sharpener,notebook,colour pencil'),
 shopitems:L('teddy bear,t-shirt,t shirt,tshirt,shirt,cap,hat,ball,teddy,doll,game,book,shoes,trainers,car,robot,puzzle,jacket,dress,skirt,scarf,kite,lego'),
 places:L('new york,london,paris,rome,madrid,barcelona,dublin,tokyo,italy,england,france,berlin,lisbon,america,scotland,ireland,japan,mallorca,menorca,ibiza,disneyland,portugal,germany,greece,china,mexico,australia,canada,egypt,the beach,the mountains'),
 family:L('grandma,grandpa,granny,grandparents,mum,mom,mummy,dad,daddy,mother,father,brother,sister,family,friends,friend,cousin,aunt,uncle,parents,teacher,class'),
 hobbies:L('football,basketball,tennis,swimming,dancing,drawing,painting,reading,singing,video games,playing games,minecraft,cycling,riding my bike,skating,music,piano,guitar,cooking,running,karate,handball,volleyball,gymnastics,watching tv,playing'),
 weather:L('sunny,rainy,raining,cloudy,windy,cold,hot,warm,snowy,snowing,foggy,stormy,nice'),
 days:L('monday,tuesday,wednesday,thursday,friday,saturday,sunday,weekend'),
 seasons:L('spring,summer,autumn,fall,winter'),
 nature:L('beach,mountains,mountain,forest,river,lake,city,countryside,jungle,desert,sea,park,snow')
};
SLOT.food2=SLOT.foods.concat(SLOT.drinks);
SLOT.shops='toy shop,bakery,supermarket,bookshop,book shop,sweet shop,clothes shop,shoe shop,sports shop,butcher,greengrocer,market,pet shop,game shop,games shop,ice cream shop,pharmacy,shopping centre,mall,toyshop,candy shop,flower shop,music shop,computer shop,phone shop,cake shop'.split(',');

/* ---------- Free chat topics ---------- */
window.Q={
 arthur:[
  {q:"What's your favourite animal?",s:'animals',ok:"{P} are amazing!",me:"My favourite animal is the dolphin.",h:"My favourite animal is the…"},
  {q:"What's your favourite colour?",s:'colours',ok:"{X} is a lovely colour!",me:"I love blue, like my hoodie.",h:"My favourite colour is…"},
  {q:"What do you like doing at the weekend?",s:'hobbies',ok:"{X} sounds like fun!",me:"I like reading comics.",h:"At the weekend I like…"},
  {q:"What's the weather like today?",s:'weather',ok:"Oh, it's {x} today!",me:"Here it's sunny!",h:"Today it's…"},
  {q:"What did you have for breakfast today?",s:'food2',ok:"Mmm, {x}! Yummy.",me:"I had toast and orange juice.",h:"I had… for breakfast."},
  {q:"Have you got a pet?",s:'animals',ok:"A {x}! I'd love one too.",me:"I haven't got a pet, but I want a dog!",h:"Yes, I've got a… / No, I haven't."},
  {q:"Tell me about your best friend. What's his or her name?",any:1,ok:"That's a nice name!",me:"My best friend is Emma!",h:"My best friend is…"}],
 emma:[
  {q:"What's your favourite subject at school?",s:'subjects',ok:"{X}? Cool!",me:"I love art.",h:"My favourite subject is…"},
  {q:"Have you got any brothers or sisters?",s:'family',ok:"Oh, a {x}! That's nice.",me:"I've got one little brother.",h:"I've got a… / No, I haven't."},
  {q:"What do you do after school?",s:'hobbies',ok:"{X}! That's great.",me:"I go to dance class.",h:"After school I…"},
  {q:"What's your favourite day of the week?",s:'days',ok:"{X}! Good choice.",me:"Friday! Because it's pizza night.",h:"My favourite day is…"},
  {q:"Who is your best friend?",any:1,ok:"You're lucky to have a good friend!",me:"Lily is my best friend.",h:"My best friend is…"},
  {q:"What do you like doing with your family?",any:2,ok:"That sounds lovely!",me:"I like cooking with my dad.",h:"With my family I like…"}],
 ben:[
  {q:"What's your favourite food?",s:'foods',ok:"I love {x} too!",me:"Pizza! With lots of cheese.",h:"My favourite food is…"},
  {q:"What do you like to drink?",s:'drinks',ok:"{X}! Very good.",me:"I like lemonade.",h:"I like…"},
  {q:"Do you like sweet or salty food?",re:/\b(sweet|salty|both)\b/,ok:"Me too, sometimes!",me:"I like sweet things, like cake.",h:"I like… food."},
  {q:"Can you cook?",re:/\b(yes|no|a little|can|can't|cannot)\b/,ok:"Cooking is so much fun!",me:"Yes! I can make pancakes.",h:"Yes, I can make… / No, I can't."},
  {q:"What do you buy at the supermarket?",s:'food2',ok:"{X}! Good idea.",me:"I buy bread and apples.",h:"I buy…"},
  {q:"What's your favourite shop?",s:'shops',ok:"The {x}? Nice! I love the bakery.",me:"I love the bakery.",h:"My favourite shop is the…"}],
 lily:[
  {q:"Do you like the beach or the mountains?",s:'nature',ok:"The {x}! Beautiful.",me:"I love the mountains.",h:"I like the…"},
  {q:"What's your favourite season?",s:'seasons',ok:"{X} is wonderful!",me:"Spring, because of the flowers.",h:"My favourite season is…"},
  {q:"Where do you want to travel one day?",s:'places',ok:"{X}! What an adventure!",me:"I want to go to Japan.",h:"I want to go to…"},
  {q:"If you were an animal, what animal would you be?",s:'animals',ok:"A {x}! That's so cool.",me:"I'd be a bird, so I could fly.",h:"I would be a…"},
  {q:"What wild animals live near your town?",s:'animals',ok:"Wow, {p}!",me:"There are lots of birds and squirrels here.",h:"There are…"},
  {q:"Tell me a little story. Once upon a time, there was a…",any:3,ok:"Ooh, I love it! What a great story.",me:"There was a little fox who wanted to fly!",h:"Once upon a time, there was a…"}]
};
window.GREET={arthur:"Hi, {n}! I'm Arthur.",emma:"Hello, {n}! I'm Emma.",ben:"Hey, {n}! I'm Ben.",lily:"Hi, {n}! I'm Lily."};
window.FALL=["Cool!","Oh, really? That's interesting!","Nice!","I see!","Great answer!","Wow!"];

/* ---------- Gentle recasts ---------- */
window.FIX=[[/\bgoed\b/,'went'],[/\beated\b/,'ate'],[/\bbuyed\b/,'bought'],[/\brunned\b/,'ran'],[/\bswimmed\b/,'swam'],[/\bdrinked\b/,'drank'],[/\bseed\b/,'saw'],[/\bmaked\b/,'made'],[/\bhaved\b/,'had'],[/\bi('ve| have) (\d+|six|seven|eight|nine|ten|eleven|twelve) years\b/,'i am $2 years old'],[/\b(he|she|it) have\b/,'$1 has'],[/\b(he|she|it) don't\b/,"$1 doesn't"],[/\bi am agree\b/,'i agree'],[/\bi is\b/,'i am'],[/\bpeoples\b/,'people'],[/\bchilds\b/,'children'],[/\bmouses\b/,'mice'],[/\bsheeps\b/,'sheep'],[/\bfishs\b/,'fish'],[/\bmore big\b/,'bigger'],[/\bmore small\b/,'smaller'],[/\bi want a\b/,"i'd like a"]];
window.recast=function recast(t){let f=t;const used=[];for(const [r,w] of FIX){if(r.test(f)){f=f.replace(r,w);used.push(w.replace(/\$\d ?/g,''))}}
 if(f==t||f.split(' ').length>10)return null;
 const you=f.replace(/\bi'm\b/g,"you're").replace(/\bi am\b/g,'you are').replace(/\bi'd\b/g,"you'd").replace(/\bi\b/g,'you').replace(/\bmy\b/g,'your').replace(/\bme\b/g,'you');
 return {say:'Oh, '+you+'!',learn:used}}

FIX.push([/\b(i'm|i am) interesting in\b/,'$1 interested in'],[/\bsince (two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|\d+) years\b/,'for $1 years'],[/\bi('ve| have) (\w+) years\b/,'i am $2 years old'],[/\bpeople is\b/,'people are'],[/\bi am agree\b/,'i agree'],[/\bdid you went\b/,'did you go'],[/\bhave you ever go\b/,'have you ever been'],[/\bi didn't went\b/,"i didn't go"]);
