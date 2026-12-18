/* Données du parcours d'anglais (v1.5.0). Format d'une ligne : [anglais, syllabes, image, arabe standard].
   Le sens en darija (champ d) n'est pas fourni ici : l'appli retombe sur l'arabe standard (voir Réglages). À faire relire par un locuteur avant d'ajouter. */
(()=>{
const T=(id,ic,t,sub,rows)=>({id,ic,t,sub,items:rows.map((r,i)=>{const m=/^([A-Z]), (.+)$/.exec(r[0]);return{id:id+'/'+(i+1),e:r[0],s:r[1],p:r[2],a:r[3],w:m?m[1]:null}})});
window.EN_DATA={themes:[
T('abc1','🔤','Les lettres A à I','Chaque lettre avec un mot',[
 ['A, apple','A, ap-ple','🍎','تُفَّاحَة'],['B, ball','B, ball','⚽','كُرَة'],['C, cat','C, cat','🐱','قِطَّة'],['D, dog','D, dog','🐶','كَلْب'],
 ['E, egg','E, egg','🥚','بَيْضَة'],['F, fish','F, fish','🐟','سَمَكَة'],['G, girl','G, girl','👧','بِنْت'],['H, house','H, house','🏠','بَيْت'],['I, ice cream','I, ice cream','🍦','مُثَلَّجَات']]),
T('abc2','🔤','Les lettres J à R','Chaque lettre avec un mot',[
 ['J, juice','J, juice','🧃','عَصِير'],['K, key','K, key','🔑','مِفْتَاح'],['L, lemon','L, lem-on','🍋','لَيْمُون'],['M, milk','M, milk','🥛','حَلِيب'],
 ['N, nose','N, nose','👃','أَنْف'],['O, orange','O, or-ange','🍊','بُرْتُقَالَة'],['P, pen','P, pen','🖊️','قَلَم'],['Q, queen','Q, queen','👸','مَلِكَة'],['R, rice','R, rice','🍚','أَرُزّ']]),
T('abc3','🔤','Les lettres S à Z','Chaque lettre avec un mot',[
 ['S, sun','S, sun','☀️','شَمْس'],['T, table','T, ta-ble','🍽️','طَاوِلَة'],['U, umbrella','U, um-brel-la','☂️','مِظَلَّة'],['V, van','V, van','🚐','سَيَّارَةُ نَقْل'],
 ['W, water','W, wa-ter','💧','مَاء'],['X, fox','X, fox','🦊','ثَعْلَب'],['Y, yellow','Y, yel-low','🟡','أَصْفَر'],['Z, zebra','Z, ze-bra','🦓','حِمَارٌ وَحْشِيّ']]),
T('num','🔢','Les chiffres','De zéro à dix',[
 ['Zero','Ze-ro','0️⃣','صِفْر'],['One','One','1️⃣','وَاحِد'],['Two','Two','2️⃣','اِثْنَان'],['Three','Three','3️⃣','ثَلَاثَة'],['Four','Four','4️⃣','أَرْبَعَة'],['Five','Five','5️⃣','خَمْسَة'],
 ['Six','Six','6️⃣','سِتَّة'],['Seven','Sev-en','7️⃣','سَبْعَة'],['Eight','Eight','8️⃣','ثَمَانِيَة'],['Nine','Nine','9️⃣','تِسْعَة'],['Ten','Ten','🔟','عَشَرَة']]),
T('sons','👂','Les sons difficiles','P et B, V et F, TH, I long et court',[
 ['Pen','Pen','🖊️','قَلَم'],['Bed','Bed','🛏️','سَرِير'],['Van','Van','🚐','سَيَّارَةُ نَقْل'],['Fish','Fish','🐟','سَمَكَة'],['Think','Think','🤔','يُفَكِّر'],
 ['Ship','Ship','🚢','سَفِينَة'],['Sheep','Sheep','🐑','خَرُوف'],['Cheese','Cheese','🧀','جُبْن'],['Bus','Bus','🚌','حَافِلَة'],['Three','Three','3️⃣','ثَلَاثَة']]),
T('family','👪','La famille','Maman, papa, les enfants',[
 ['Mother','Moth-er','👩','أُمّ'],['Father','Fa-ther','👨','أَب'],['Sister','Sis-ter','👧','أُخْت'],['Brother','Broth-er','👦','أَخ'],['Son','Son','👦','اِبْن'],
 ['Daughter','Daugh-ter','👧','اِبْنَة'],['Baby','Ba-by','👶','طِفْلٌ صَغِير'],['Grandmother','Grand-moth-er','👵','جَدَّة'],['Grandfather','Grand-fa-ther','👴','جَدّ'],
 ['Family','Fam-i-ly','👪','عَائِلَة'],['Friend','Friend','🧑‍🤝‍🧑','صَدِيق'],['Man','Man','🧔','رَجُل'],['Woman','Wom-an','👩','اِمْرَأَة'],['Boy','Boy','👦','وَلَد'],['Girl','Girl','👧','بِنْت']]),
T('body','🧍','Le corps','Tête, mains, pieds',[
 ['Head','Head','🗣️','رَأْس'],['Eye','Eye','👁️','عَيْن'],['Ear','Ear','👂','أُذُن'],['Nose','Nose','👃','أَنْف'],['Mouth','Mouth','👄','فَم'],['Tooth','Tooth','🦷','سِنّ'],
 ['Hand','Hand','✋','يَد'],['Arm','Arm','💪','ذِرَاع'],['Leg','Leg','🦵','رِجْل'],['Foot','Foot','🦶','قَدَم'],['Heart','Heart','❤️','قَلْب'],['Hair','Hair','💇','شَعْر']]),
T('doctor','🧑‍⚕️','Chez le médecin','Docteur, médicament, mal',[
 ['Doctor','Doc-tor','🧑‍⚕️','طَبِيب'],['Nurse','Nurse','👩‍⚕️','مُمَرِّضَة'],['Hospital','Hos-pi-tal','🏥','مُسْتَشْفَى'],['Medicine','Med-i-cine','💊','دَوَاء'],['Pharmacy','Phar-ma-cy','🏪','صَيْدَلِيَّة'],
 ['Sick','Sick','🤒','مَرِيضَة'],['Fever','Fe-ver','🌡️','حُمَّى'],['Pain','Pain','🤕','أَلَم'],['Help','Help','🆘','مُسَاعَدَة'],['Ambulance','Am-bu-lance','🚑','سَيَّارَةُ إِسْعَاف']]),
T('house','🏠','La maison','Porte, lit, cuisine',[
 ['House','House','🏠','بَيْت'],['Door','Door','🚪','بَاب'],['Window','Win-dow','🪟','نَافِذَة'],['Bed','Bed','🛏️','سَرِير'],['Chair','Chair','🪑','كُرْسِي'],['Key','Key','🔑','مِفْتَاح'],
 ['Light','Light','💡','ضَوْء'],['Phone','Phone','📱','هَاتِف'],['Television','Tel-e-vi-sion','📺','تِلْفَاز'],['Bath','Bath','🛁','حَمَّام'],['Clock','Clock','🕐','سَاعَة'],['Kitchen','Kitch-en','🍳','مَطْبَخ']].map(r=>r[0]==='Bed'?['Bedroom','Bed-room','🛏️','غُرْفَةُ النَّوْم']:r[0]==='Key'?['Keys','Keys','🔑','مَفَاتِيح']:r)),
T('food','🍞','La nourriture','Pain, lait, fruits',[
 ['Bread','Bread','🍞','خُبْز'],['Water','Wa-ter','💧','مَاء'],['Milk','Milk','🥛','حَلِيب'],['Egg','Egg','🥚','بَيْضَة'],['Rice','Rice','🍚','أَرُزّ'],['Chicken','Chick-en','🍗','دَجَاج'],
 ['Fish','Fish','🐟','سَمَك'],['Meat','Meat','🥩','لَحْم'],['Apple','Ap-ple','🍎','تُفَّاح'],['Banana','Ba-na-na','🍌','مَوْز'],['Orange','Or-ange','🍊','بُرْتُقَال'],['Tomato','To-ma-to','🍅','طَمَاطِم'],
 ['Potato','Po-ta-to','🥔','بَطَاطَا'],['Onion','On-ion','🧅','بَصَل'],['Cheese','Cheese','🧀','جُبْن'],['Tea','Tea','🍵','شَاي'],['Coffee','Cof-fee','☕','قَهْوَة'],['Soup','Soup','🍲','شُورْبَة'],['Salt','Salt','🧂','مِلْح']].map(r=>r[0]==='Cheese'?['Cheese slice','Cheese slice','🧀','قِطْعَةُ جُبْن']:r)),
T('shop','🛒','Les courses','Argent, prix, magasin',[
 ['Money','Mon-ey','💵','مَال'],['Euro','Eu-ro','💶','يُورُو'],['Shop','Shop','🏪','مَتْجَر'],['Market','Mar-ket','🛒','سُوق'],['Price','Price','🏷️','سِعْر'],['Bag','Bag','👜','حَقِيبَة'],
 ['Cheap','Cheap','🪙','رَخِيص'],['Expensive','Ex-pen-sive','💰','غَالٍ']]),
T('time','🕐','Le temps','Matin, soir, nombres jusqu\'à vingt',[
 ['Today','To-day','📅','الْيَوْم'],['Tomorrow','To-mor-row','➡️','غَداً'],['Yesterday','Yes-ter-day','⬅️','أَمْس'],['Morning','Morn-ing','🌅','الصَّبَاح'],['Evening','Eve-ning','🌆','الْمَسَاء'],['Night','Night','🌙','اللَّيْل'],
 ['Eleven','E-lev-en','1️⃣1️⃣','أَحَدَ عَشَرَ'],['Twelve','Twelve','1️⃣2️⃣','اِثْنَا عَشَرَ'],['Fifteen','Fif-teen','1️⃣5️⃣','خَمْسَةَ عَشَرَ'],['Twenty','Twen-ty','2️⃣0️⃣','عِشْرُون']]),
T('colors','🎨','Les couleurs','Rouge, bleu, vert',[
 ['Red','Red','🔴','أَحْمَر'],['Blue','Blue','🔵','أَزْرَق'],['Green','Green','🟢','أَخْضَر'],['Yellow','Yel-low','🟡','أَصْفَر'],['Black','Black','⚫','أَسْوَد'],['White','White','⚪','أَبْيَض'],['Purple','Pur-ple','🟣','بَنَفْسَجِيّ'],['Brown','Brown','🟤','بُنِّيّ']]),
T('clothes','👗','Les vêtements','Robe, chaussures, écharpe',[
 ['Dress','Dress','👗','فُسْتَان'],['Shirt','Shirt','👕','قَمِيص'],['Pants','Pants','👖','سِرْوَال'],['Shoes','Shoes','👟','حِذَاء'],['Scarf','Scarf','🧣','وِشَاح'],['Coat','Coat','🧥','مِعْطَف'],['Socks','Socks','🧦','جَوَارِب'],['Glasses','Glass-es','👓','نَظَّارَات']]),
T('verbs','🏃‍♀️','Les verbes','Manger, boire, aller',[
 ['Eat','Eat','🍽️','يَأْكُل'],['Drink','Drink','🥤','يَشْرَب'],['Sleep','Sleep','😴','يَنَام'],['Walk','Walk','🚶‍♀️','يَمْشِي'],['Go','Go','🚗','يَذْهَب'],['Come','Come','🤝','يَأْتِي'],['Want','Want','🙋','يُرِيد'],['Like','Like','😍','يُحِبّ'],
 ['See','See','👀','يَرَى'],['Listen','Lis-ten','🎧','يَسْتَمِع'],['Read','Read','📖','يَقْرَأ'],['Write','Write','✍️','يَكْتُب'],['Speak','Speak','🗣️','يَتَكَلَّم'],['Wash','Wash','🧼','يَغْسِل'],['Cook','Cook','👩‍🍳','يَطْبُخ'],['Pray','Pray','🕌','يُصَلِّي']]),
T('phr1','💬','Phrases : moi','Je suis, j\'ai, je veux',[
 ['I am happy','I am hap-py','😊','أَنَا سَعِيدَة'],['I am tired','I am tired','😴','أَنَا مُتْعَبَة'],['I am fine','I am fine','🙂','أَنَا بِخَيْر'],['I am hungry','I am hun-gry','🍽️','أَنَا جَائِعَة'],['I am thirsty','I am thirst-y','🥤','أَنَا عَطْشَانَة'],
 ['I am cold','I am cold','🥶','أَنَا أَشْعُرُ بِالْبَرْد'],['I am hot','I am hot','🥵','أَنَا أَشْعُرُ بِالْحَرّ'],['I am sick','I am sick','🤒','أَنَا مَرِيضَة'],['I have two children','I have two chil-dren','👩‍👧‍👦','عِنْدِي وَلَدَان'],
 ['I want water','I want wa-ter','💧','أُرِيدُ مَاءً'],['I want bread','I want bread','🍞','أُرِيدُ خُبْزاً'],['I like tea','I like tea','🍵','أُحِبُّ الشَّاي'],['My leg hurts','My leg hurts','🦵','رِجْلِي تُؤْلِمُنِي'],['My back hurts','My back hurts','🤕','ظَهْرِي يُؤْلِمُنِي'],
 ['I don\'t understand','I don\'t un-der-stand','🤷‍♀️','لَا أَفْهَم']]),
T('phr2','💬','Phrases : questions','Comment, où, combien',[
 ['How are you?','How are you','🤝','كَيْفَ حَالُكِ؟'],['What is your name?','What is your name','🙋','مَا اسْمُكِ؟'],['Nice to meet you','Nice to meet you','😊','تَشَرَّفْتُ بِمَعْرِفَتِكِ'],['Where is the bathroom?','Where is the bath-room','🚻','أَيْنَ الْحَمَّامُ؟'],
 ['Where is the doctor?','Where is the doc-tor','🧑‍⚕️','أَيْنَ الطَّبِيبُ؟'],['How much is it?','How much is it','💰','بِكَمْ هَذَا؟'],['It is too expensive','It is too ex-pen-sive','💸','هَذَا غَالٍ جِدّاً'],['What time is it?','What time is it','🕐','كَمِ السَّاعَةُ؟'],
 ['Please speak slowly','Please speak slow-ly','🐢','تَكَلَّمْ بِبُطْءٍ مِنْ فَضْلِكَ'],['Help me, please','Help me please','🆘','سَاعِدْنِي مِنْ فَضْلِكَ'],['I need a doctor','I need a doc-tor','🧑‍⚕️','أَحْتَاجُ إِلَى طَبِيبٍ'],['See you tomorrow','See you to-mor-row','👋','أَرَاكَ غَداً'],['Good evening','Good eve-ning','🌆','مَسَاءُ الْخَيْر']]),
T('dia1','🛒','Au marché','Petite conversation',[
 ['Hello, how much is this?','Hel-lo how much is this','🛒','مَرْحَباً، بِكَمْ هَذَا؟'],['Two euros, please','Two eu-ros please','💶','يُورُو اثْنَانِ مِنْ فَضْلِكَ'],['Thank you, goodbye','Thank you good-bye','👋','شُكْراً، مَعَ السَّلَامَة']]),
T('dia2','🏥','Chez le médecin (dialogue)','Petite conversation',[
 ['Hello, doctor','Hel-lo doc-tor','🧑‍⚕️','مَرْحَباً يَا دُكْتُور'],['My leg hurts a lot','My leg hurts a lot','🦵','رِجْلِي تُؤْلِمُنِي كَثِيراً'],['Thank you, doctor','Thank you doc-tor','🙏','شُكْراً يَا دُكْتُور']])
].map(t=>{const seen=new Set();t.items=t.items.filter(i=>!seen.has(i.e)&&seen.add(i.e));return t})};
})();
