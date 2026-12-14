/* ===== SpeakUp! · Reading & Writing (Bloque D) =====
   One entry per mission id, in the same style as window.TEACH (js/data/teach.js).
   Load AFTER js/data/w3.js (it only reads the mission ids; it does not change them).

   reading : { title, text (3-5 original sentences),
               questions: exactly 2 — one kind:'literal', one kind:'inference'.
               opts has 3 options and `a` is the index of the correct one
               (the engine shuffles the options before showing them). }
   writing : { prompt (what to write, 1-2 sentences, NO model sentence to copy),
               keywords: list of requirements. Each requirement is either a word
               ("please") or an array of alternatives (["went","visited",...]) —
               the requirement counts as done when ANY alternative appears.
               need: how many requirements must appear (default: all of them). }
   The gentle checker (capital letter, final full stop, key words) and its
   friendly feedback live in js/reading-writing-engine.js. No marks, ever. */
window.READWRITE={

/* ================= World 1 · Arthur's Town (Primària · Pre A1–A1) ================= */

cafe:{
 reading:{title:'A Morning at Sunny Café',
  text:"Sunny Café is a small café in Arthur's town. Ben works there in the morning. He makes hot chocolate, lemonade and orange juice. The children love the big cookies and the sweet cakes.",
  questions:[
   {kind:'literal',q:'What does Ben make at the café?',opts:['Hot chocolate and lemonade','Pizza and salad','Tea and sandwiches'],a:0},
   {kind:'inference',q:'Why do the children love Sunny Café?',opts:['Because the cookies are big and the cakes are sweet','Because the café is very big','Because Ben sings songs'],a:0}]},
 writing:{prompt:'You are at Sunny Café. Write 1 or 2 sentences: say what you would like to drink or eat. Remember to say please!',
  keywords:[["I'd like","I would like","Can I have"],'please'],need:2}},

school:{
 reading:{title:"Emma's School Day",
  text:"Emma's school is big and friendly. Her favourite subject is art, and she loves English too. At school she has got a blue school bag, a pencil and a rubber. After school, Emma plays with her friends in the park.",
  questions:[
   {kind:'literal',q:"What is Emma's favourite subject?",opts:['Maths','Art','Music'],a:1},
   {kind:'inference',q:'Why is Emma happy at school?',opts:['She goes home very early','She has got a new bike','She likes her subjects and plays with her friends'],a:2}]},
 writing:{prompt:'Write 1 or 2 sentences about you at school: your favourite subject, and a school thing you have got.',
  keywords:[['favourite subject'],['pencil','book','rubber','ruler','school bag']],need:2}},

friend:{
 reading:{title:'A New Friend in the Park',
  text:'Alex is nine years old. He likes playing football and drawing. Today he meets Emma in the park. They play together, and Alex is very happy.',
  questions:[
   {kind:'literal',q:'How old is Alex?',opts:['Nine','Ten','Seven'],a:0},
   {kind:'inference',q:'Why is Alex very happy?',opts:['Because he wins a big prize','Because he plays with a new friend','Because it is his birthday'],a:1}]},
 writing:{prompt:'Write 2 sentences about you: your name and your age, and something you like playing.',
  keywords:[['my name is',"i'm called",'call me'],['years old'],['playing','football','drawing','reading','swimming','dancing','singing']],need:3}},

zoo:{
 reading:{title:'A Day at the Zoo',
  text:'Lily works at the zoo. She loves the animals. The giraffe is tall and yellow, and the elephant is big and grey. The penguins swim in the cold water.',
  questions:[
   {kind:'literal',q:'What colour is the elephant?',opts:['Yellow','Brown','Grey'],a:2},
   {kind:'inference',q:'Why does Lily like her job?',opts:['Because she loves the animals','Because she likes cold water','Because the zoo is very small'],a:0}]},
 writing:{prompt:'Write 1 or 2 sentences about your favourite animal: say its name and what it is like (big, small, tall, colours…).',
  keywords:[['favourite animal'],['big','small','tall','fast','slow','funny','long']],need:2}},

shop:{
 reading:{title:'A Present for Mum',
  text:'Ben is at the shop. He is looking for a present for his mum. He sees a red cap and a blue T-shirt. His mum loves blue. The T-shirt is eight euros, so Ben buys the T-shirt.',
  questions:[
   {kind:'literal',q:'How much is the T-shirt?',opts:['Five euros','Eight euros','Ten euros'],a:1},
   {kind:'inference',q:'Why does Ben choose the T-shirt, and not the cap?',opts:['Because it is red','Because it is very expensive','Because his mum loves blue'],a:2}]},
 writing:{prompt:'Write 1 or 2 sentences: you are at the shop, looking for a present. Say what you are looking for, and ask the price.',
  keywords:[['looking for'],['how much']],need:2}},

airport:{
 reading:{title:'Lily Flies to Rome',
  text:'Today Lily is at the airport. She is flying to Rome with her dad. She wants to visit the big museums there. She is happy and a little excited.',
  questions:[
   {kind:'literal',q:'Where is Lily flying to?',opts:['London','Paris','Rome'],a:2},
   {kind:'inference',q:'Is Lily travelling alone?',opts:['Yes, she is alone','No, she is with her dad','She is with her class'],a:1}]},
 writing:{prompt:'Write 1 or 2 sentences about a trip: where are you flying to, and who are you travelling with?',
  keywords:[['flying to'],['travelling with','traveling with','with my']],need:2}},

island:{
 reading:{title:'The Box on Adventure Island',
  text:'Arthur is on Adventure Island. There is a big tree near the beach, and there is a parrot in the tree. Under the tree there is an old box. Arthur opens the box… and inside there is a treasure map!',
  questions:[
   {kind:'literal',q:'Where is the old box?',opts:['In the sea','Under the tree','On a boat'],a:1},
   {kind:'inference',q:'What can Arthur do with the map?',opts:['Find the treasure','Fly home','Make a boat'],a:0}]},
 writing:{prompt:'Write 2 sentences to finish the story: say what there is on the island, and how the story ends.',
  keywords:[['there is','there are'],['in the end','treasure']],need:2}},

/* ================= World 3 · Around the World (6º · A2) ================= */

scotland:{
 reading:{title:'A Weekend in Edinburgh',
  text:'Last August, Marta travelled to Edinburgh with her family. They visited the castle and walked up a big hill. While they were walking, it started to rain, but they laughed and ran to a café. Marta ate shortbread and drank hot chocolate. It was the best day of her holidays!',
  questions:[
   {kind:'literal',q:'What did Marta eat in the café?',opts:['Shortbread','A sandwich','An ice cream'],a:0},
   {kind:'inference',q:'Why did they run to a café?',opts:['Because they were very hungry','Because the castle was closed','Because it started to rain'],a:2}]},
 writing:{prompt:'Write 2 sentences about a day of your holidays: say where you went, and two things you did there. Use the past!',
  keywords:[['went','visited','travelled','traveled','stayed'],['swam','played','saw','ate','rode','climbed','walked','bought']],need:2}},

sf:{
 reading:{title:'The Clever Smartwatch',
  text:"In a gadget shop in San Francisco, Ben showed me a new smartwatch. It is for counting your steps and checking the time. You can also use it for listening to music. Ben is good at technology, but his little sister is even better: she taught him a new game on his tablet!",
  questions:[
   {kind:'literal',q:'What is the smartwatch for?',opts:['Making hot chocolate','Counting your steps','Taking photos'],a:1},
   {kind:'inference',q:"What can we guess about Ben's little sister?",opts:['She is very good at technology',"She doesn't like games",'She works in the gadget shop'],a:0}]},
 writing:{prompt:'Write 2 sentences about a gadget you use: say what it is, and what you use it for.',
  keywords:[["it's for",'i use it for','for playing','for listening','for taking','for watching','for reading','for chatting'],['music','games','photos','videos','films','homework']],need:2}},

canada:{
 reading:{title:'Camping by the Lake',
  text:'Lily has been camping many times, but this trip was special. She had already put up her tent when she heard a noise by the lake. A huge moose was drinking water! She took a photo very quietly. She has never forgotten that evening.',
  questions:[
   {kind:'literal',q:'What was the moose doing?',opts:['Swimming in the lake','Eating the tent','Drinking water'],a:2},
   {kind:'inference',q:'Why did Lily take the photo very quietly?',opts:["Because she didn't want to scare the moose",'Because her camera was broken','Because it was raining'],a:0}]},
 writing:{prompt:'Write 2 sentences about an experience: something amazing you have done, or something you have never done.',
  keywords:[["i've",'i have',"i've never","i haven't",'i have never'],['been','seen','ridden','swum','eaten','visited','climbed','flown','slept']],need:2}},

ny:{
 reading:{title:"Mia's New Life in New York",
  text:'Mia is from Ireland, but she has lived in New York since 2021. She has studied Spanish for three years, and now she has friends from many countries. At the weekend she visits museums with a girl from Japan. Mia says New York is enormous, but she loves it.',
  questions:[
   {kind:'literal',q:'How long has Mia studied Spanish?',opts:['For three years','Since 2021','For ten years'],a:0},
   {kind:'inference',q:'Why does Mia have friends from many countries?',opts:['Because she travels every week','Because she works in a museum','Because people from all over the world live in New York'],a:2}]},
 writing:{prompt:'Write 2 sentences about you: where are you from, and how long have you lived in your town?',
  keywords:[['from'],['for','since']],need:2}},

london:{
 reading:{title:'A Day with Rosa the Journalist',
  text:'Rosa is a journalist in London. She gets up at half past six and has breakfast with her family. Before work, she reads the news on her phone. She works at a newspaper, and she writes stories about animals and children. She loves her job because every day is different.',
  questions:[
   {kind:'literal',q:'What does Rosa do before work?',opts:['She goes swimming','She reads the news','She writes a book'],a:1},
   {kind:'inference',q:'Rosa gets up at half past six. What does that tell us?',opts:['She starts her day early',"She doesn't like breakfast",'She works at night'],a:0}]},
 writing:{prompt:"Write 2 sentences describing a job — but DON'T write the name of the job! Say what the person does, and where the person works. Can a friend guess it?",
  keywords:[['person who'],['hospital','school','restaurant','beach','farm','office','shop','kitchen','plane']],need:2}},

ireland:{
 reading:{title:'The School Show in Dublin',
  text:"In Dublin, Niamh's class is putting on a show this Friday. Niamh will sing in the choir, and her friend Sean is going to play the guitar. They will perform in the school hall at seven o'clock. Niamh is excited, but a little nervous too.",
  questions:[
   {kind:'literal',q:'What is Sean going to do in the show?',opts:['Play the guitar','Sing in the choir','Make the props'],a:0},
   {kind:'inference',q:'Why is Niamh a little nervous?',opts:["Because she doesn't like music",'Because the show is cancelled','Because she will sing in front of people'],a:2}]},
 writing:{prompt:'Write 2 sentences about your plans for this weekend: what will you do?',
  keywords:[["i'll",'i will',"i'm going to",'i am going to','going to'],['play','watch','visit','go','read','meet','stay']],need:2}},

museum:{
 reading:{title:'The Old Coins',
  text:"In the museum there is a box of Roman coins. The coins are very small and very old: they are two thousand years old! Lily is interested in history, so she looks at the coins for a long time. 'These coins are amazing, aren't they?' she says.",
  questions:[
   {kind:'literal',q:'How old are the coins?',opts:['Two hundred years old','Twenty years old','Two thousand years old'],a:2},
   {kind:'inference',q:'Why does Lily look at the coins for a long time?',opts:['Because she wants to buy them','Because she is interested in history','Because she is lost'],a:1}]},
 writing:{prompt:'Write 2 sentences about a museum: say what you are interested in, and name an object you would like to see there.',
  keywords:[['interested in'],['dinosaur','fossil','mammoth','skeleton','coins','statue']],need:2}},

australia:{
 reading:{title:'A Day at the Fair',
  text:"Everybody in Ben's family loves the fair in Sydney. First, they go on the Ferris wheel, and then they eat candyfloss. Ben wants to try the ghost train, but nobody wants to go with him. Look at those clouds — it might rain later, so they take an umbrella.",
  questions:[
   {kind:'literal',q:'What do they do first at the fair?',opts:['Eat candyfloss','Go on the Ferris wheel','Try the ghost train'],a:1},
   {kind:'inference',q:'Why do they take an umbrella?',opts:['Because it is very sunny','Because the fair is closed','Because it might rain'],a:2}]},
 writing:{prompt:'Write 2 sentences to plan your perfect day at the fair: say what you will do first, and what you will do then.',
  keywords:[['first'],['then','after that','later']],need:2}},

treasure:{
 reading:{title:"The World Reporter's Big Day",
  text:'Arthur the reporter travelled around the world in a hot-air balloon. He went to Scotland, Canada and Australia. His favourite place was Canada, because he saw a moose by a lake. Next summer, he will travel again — this time by boat!',
  questions:[
   {kind:'literal',q:"What was Arthur's favourite place?",opts:['Scotland','Australia','Canada'],a:2},
   {kind:'inference',q:'Why was Canada his favourite place?',opts:['Because he likes boats','Because he saw a moose there','Because it rained all week'],a:1}]},
 writing:{prompt:'Write 2 or 3 sentences for your world report: say your favourite place on the trip, and what you did there.',
  keywords:[['favourite'],['went','visited','saw','played','swam','rode']],need:2}}
};
