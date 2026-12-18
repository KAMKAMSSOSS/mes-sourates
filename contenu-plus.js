/* Contenu supplémentaire v2.0.15 — chargé avant les applis, fusionné par chacune d'elles.
   Tout l'arabe affiché porte ses harakat. Contenu A1, à faire relire par un humain (arabe + sens).
   fr  : thèmes de l'apprentissage du français, format {f, p (image), a (sens arabe)}
   ar  : thèmes de l'apprentissage de l'arabe, lignes [arabe vocalisé, image, sens français]
   en  : thèmes d'anglais, lignes [anglais, syllabes, image, sens arabe]
   dialogues / interprete / adhkar / moments / produits / recettes : applis « Foi », « Langues » et « Vie ». */
(() => {
window.CONTENU_PLUS = {

fr: [
 {id:'salut',items:[
  {f:'Bonne journée !',p:'🌞',a:'يَوْماً سَعِيداً'},{f:'Excusez-moi.',p:'🙇‍♀️',a:'عُذْراً'},{f:'Enchantée.',p:'🤝',a:'تَشَرَّفْنَا'},{f:'À demain.',p:'📅',a:'إِلَى الْغَد'}]},
 {id:'famille',items:[
  {f:'mon petit-fils',p:'🧒',a:'حَفِيدِي'},{f:'ma petite-fille',p:'👧🏻',a:'حَفِيدَتِي'},{f:'mon oncle',p:'👨‍🦳',a:'عَمِّي'},{f:'ma tante',p:'👩‍🦳',a:'خَالَتِي'},
  {f:'le voisin',p:'🏘️',a:'الْجَار'},{f:'la voisine',p:'🏡',a:'الْجَارَة'}]},
 {id:'nombres',items:[
  {f:'trente',p:'30',a:'ثَلَاثُون'},{f:'quarante',p:'40',a:'أَرْبَعُون'},{f:'soixante',p:'60',a:'سِتُّون'},{f:'mille',p:'1000',a:'أَلْف'}]},
 {id:'jours',items:[
  {f:'hier',p:'⬅️',a:'أَمْس'},{f:'le matin',p:'🌅',a:'الصَّبَاح'},{f:'le soir',p:'🌆',a:'الْمَسَاء'},{f:'la semaine',p:'🗓️',a:'الْأُسْبُوع'},{f:'le mois',p:'📆',a:'الشَّهْر'}]},
 {id:'courses',items:[
  {f:'le riz',p:'🍚',a:'الْأَرُزّ'},{f:'le poulet',p:'🍗',a:'الدَّجَاج'},{f:"l'huile",p:'🫒',a:'الزَّيْت'},{f:'le sucre',p:'🍬',a:'السُّكَّر'},
  {f:'les oignons',p:'🧅',a:'الْبَصَل'},{f:'les carottes',p:'🥕',a:'الْجَزَر'},{f:'les oranges',p:'🍊',a:'الْبُرْتُقَال'},{f:'le fromage',p:'🧀',a:'الْجُبْن'},
  {f:"Un sac, s'il vous plaît.",p:'🛍️',a:'كِيسٌ مِنْ فَضْلِكَ'},{f:'Je paie par carte.',p:'💳',a:'أَدْفَعُ بِالْبِطَاقَة'}]},
 {id:'sante',items:[
  {f:"J'ai mal au dos.",p:'🧍',a:'ظَهْرِي يُؤْلِمُنِي'},{f:'Je suis fatiguée.',p:'😴',a:'أَنَا مُتْعَبَة'},{f:"J'ai la tête qui tourne.",p:'😵',a:'أَشْعُرُ بِدُوَار'},
  {f:'la piqûre',p:'💉',a:'الْحُقْنَة'},{f:"l'ordonnance",p:'📄',a:'الْوَصْفَةُ الطِّبِّيَّة'},{f:'Je suis diabétique.',p:'🩸',a:'عِنْدِي مَرَضُ السُّكَّرِي'},
  {f:"J'ai mal au genou.",p:'🦵',a:'رُكْبَتِي تُؤْلِمُنِي'}]},
 {id:'aide',items:[
  {f:'Appelez ma famille.',p:'📞',a:'اِتَّصِلْ بِعَائِلَتِي'},{f:'Je suis perdue.',p:'🗺️',a:'أَنَا تَائِهَة'},{f:"Écrivez-le, s'il vous plaît.",p:'✍️',a:'اُكْتُبْهُ مِنْ فَضْلِكَ'},
  {f:"Attendez, s'il vous plaît.",p:'✋',a:'اِنْتَظِرْ مِنْ فَضْلِكَ'},{f:'Je lis mal, aidez-moi.',p:'👓',a:'لَا أَقْرَأُ جَيِّداً، سَاعِدْنِي'}]},
 {id:'couleurs',ic:'🎨',t:'Les couleurs',sub:'Rouge, bleu, vert…',pic:true,items:[
  {f:'rouge',p:'🔴',a:'أَحْمَر'},{f:'bleu',p:'🔵',a:'أَزْرَق'},{f:'vert',p:'🟢',a:'أَخْضَر'},{f:'jaune',p:'🟡',a:'أَصْفَر'},{f:'noir',p:'⚫',a:'أَسْوَد'},
  {f:'blanc',p:'⚪',a:'أَبْيَض'},{f:'orange',p:'🟠',a:'بُرْتُقَالِيّ'},{f:'violet',p:'🟣',a:'بَنَفْسَجِيّ'},{f:'marron',p:'🟤',a:'بُنِّيّ'},{f:'rose',p:'🌸',a:'وَرْدِيّ'}]},
 {id:'vetements',ic:'👗',t:'Les vêtements',sub:'La robe, le manteau, les chaussures…',pic:true,items:[
  {f:'la robe',p:'👗',a:'الْفُسْتَان'},{f:'le manteau',p:'🧥',a:'الْمِعْطَف'},{f:'les chaussures',p:'👞',a:'الْحِذَاء'},{f:"l'écharpe",p:'🧣',a:'الْوِشَاح'},
  {f:'les gants',p:'🧤',a:'الْقُفَّازَات'},{f:'le pantalon',p:'👖',a:'السِّرْوَال'},{f:'la chemise',p:'👔',a:'الْقَمِيص'},{f:'les chaussettes',p:'🧦',a:'الْجَوَارِب'},
  {f:'le foulard',p:'🧕',a:'الْحِجَاب'},{f:'le chapeau',p:'👒',a:'الْقُبَّعَة'},{f:'les lunettes',p:'👓',a:'النَّظَّارَة'},{f:'le sac',p:'👜',a:'الْحَقِيبَة'}]},
 {id:'maison',ic:'🏠',t:'La maison',sub:'La porte, le lit, la cuisine…',pic:true,items:[
  {f:'la porte',p:'🚪',a:'الْبَاب'},{f:'la fenêtre',p:'🪟',a:'النَّافِذَة'},{f:'le lit',p:'🛏️',a:'السَّرِير'},{f:'la chaise',p:'🪑',a:'الْكُرْسِيّ'},
  {f:'la table',p:'🍽️',a:'الطَّاوِلَة'},{f:'la cuisine',p:'🍳',a:'الْمَطْبَخ'},{f:'la douche',p:'🚿',a:'الْمِرَشّ'},{f:'les toilettes',p:'🚽',a:'الْمِرْحَاض'},
  {f:'la clé',p:'🔑',a:'الْمِفْتَاح'},{f:'la lampe',p:'💡',a:'الْمِصْبَاح'},{f:'la télévision',p:'📺',a:'التِّلْفَاز'},{f:'le canapé',p:'🛋️',a:'الْأَرِيكَة'}]},
 {id:'cuisine',ic:'🍳',t:'Dans la cuisine',sub:'La casserole, le couteau, le four…',pic:true,items:[
  {f:'la casserole',p:'🍲',a:'الْقِدْر'},{f:'le couteau',p:'🔪',a:'السِّكِّين'},{f:'la cuillère',p:'🥄',a:'الْمِلْعَقَة'},{f:'la fourchette',p:'🍴',a:'الشَّوْكَة'},
  {f:'le verre',p:'🥛',a:'الْكَأْس'},{f:"l'assiette",p:'🍽️',a:'الصَّحْن'},{f:'le four',p:'🔥',a:'الْفُرْن'},{f:'le frigo',p:'🧊',a:'الثَّلَّاجَة'},
  {f:'la théière',p:'🫖',a:'الْإِبْرِيق'},{f:'la poêle',p:'🍳',a:'الْمِقْلَاة'}]},
 {id:'ville',ic:'🏙️',t:'En ville',sub:'Le bus, la poste, à droite, à gauche',pic:true,items:[
  {f:'le bus',p:'🚌',a:'الْحَافِلَة'},{f:'le tramway',p:'🚋',a:'التِّرَام'},{f:'la gare',p:'🚉',a:'الْمَحَطَّة'},{f:'la rue',p:'🛣️',a:'الشَّارِع'},
  {f:'la boulangerie',p:'🥖',a:'الْمَخْبَزَة'},{f:'la poste',p:'📮',a:'الْبَرِيد'},{f:'la mairie',p:'🏛️',a:'الْبَلَدِيَّة'},{f:'la mosquée',p:'🕌',a:'الْمَسْجِد'},
  {f:'le parc',p:'🌳',a:'الْحَدِيقَة'},{f:'le feu rouge',p:'🚦',a:'إِشَارَةُ الْمُرُور'},{f:'à droite',p:'➡️',a:'عَلَى الْيَمِين'},{f:'à gauche',p:'⬅️',a:'عَلَى الْيَسَار'},
  {f:'tout droit',p:'⬆️',a:'إِلَى الْأَمَام'}]},
 {id:'meteo',ic:'🌦️',t:'Le temps qu\'il fait',sub:'Il fait beau, il pleut, il fait froid',pic:true,items:[
  {f:'Il fait beau.',p:'☀️',a:'الْجَوُّ جَمِيل'},{f:'Il pleut.',p:'🌧️',a:'إِنَّهَا تُمْطِر'},{f:'Il fait froid.',p:'🥶',a:'الْجَوُّ بَارِد'},{f:'Il fait chaud.',p:'🥵',a:'الْجَوُّ حَارّ'},
  {f:'la neige',p:'❄️',a:'الثَّلْج'},{f:'le vent',p:'🌬️',a:'الرِّيح'},{f:'les nuages',p:'☁️',a:'الْغُيُوم'},{f:"l'orage",p:'⛈️',a:'الْعَاصِفَة'},{f:'le parapluie',p:'☂️',a:'الْمِظَلَّة'}]},
 {id:'heure',ic:'🕐',t:"L'heure",sub:'Quelle heure est-il ? En retard, en avance',pic:false,items:[
  {f:'Quelle heure est-il ?',p:'🕐',a:'كَمِ السَّاعَة؟'},{f:'Il est huit heures.',p:'🕗',a:'السَّاعَةُ الثَّامِنَة'},{f:'midi',p:'🕛',a:'مُنْتَصَفُ النَّهَار'},
  {f:'minuit',p:'🌃',a:'مُنْتَصَفُ اللَّيْل'},{f:'et demie',p:'🕧',a:'وَالنِّصْف'},{f:'et quart',p:'🕒',a:'وَالرُّبْع'},{f:'moins le quart',p:'🕤',a:'إِلَّا رُبْعاً'},
  {f:'en avance',p:'⏩',a:'مُبَكِّراً'},{f:'en retard',p:'⏰',a:'مُتَأَخِّراً'}]},
 {id:'ressens',ic:'😊',t:'Ce que je ressens',sub:'Contente, fatiguée, j\'ai faim…',pic:true,items:[
  {f:'Je suis contente.',p:'😊',a:'أَنَا سَعِيدَة'},{f:'Je suis triste.',p:'😢',a:'أَنَا حَزِينَة'},{f:'Je suis fatiguée.',p:'😴',a:'أَنَا مُتْعَبَة'},
  {f:"J'ai faim.",p:'🍽️',a:'أَنَا جَائِعَة'},{f:"J'ai soif.",p:'💧',a:'أَنَا عَطْشَانَة'},{f:"J'ai froid.",p:'🥶',a:'أَشْعُرُ بِالْبَرْد'},{f:"J'ai chaud.",p:'🥵',a:'أَشْعُرُ بِالْحَرّ'},
  {f:"J'ai peur.",p:'😨',a:'أَنَا خَائِفَة'},{f:'Je suis malade.',p:'🤒',a:'أَنَا مَرِيضَة'},{f:'Ça va bien.',p:'👍',a:'أَنَا بِخَيْر'}]},
 {id:'mois',ic:'📆',t:"Les mois de l'année",sub:'Janvier, février, mars…',pic:true,items:[
  {f:'janvier',p:'1',a:'يَنَايِر'},{f:'février',p:'2',a:'فِبْرَايِر'},{f:'mars',p:'3',a:'مَارِس'},{f:'avril',p:'4',a:'أَبْرِيل'},{f:'mai',p:'5',a:'مَايُو'},
  {f:'juin',p:'6',a:'يُونْيُو'},{f:'juillet',p:'7',a:'يُولْيُو'},{f:'août',p:'8',a:'أَغُسْطُس'},{f:'septembre',p:'9',a:'سِبْتَمْبِر'},{f:'octobre',p:'10',a:'أُكْتُوبَر'},
  {f:'novembre',p:'11',a:'نُوفَمْبِر'},{f:'décembre',p:'12',a:'دِيسَمْبِر'}]},
 {id:'animaux',ic:'🐑',t:'Les animaux',sub:'Le chat, le mouton, l\'oiseau…',pic:true,items:[
  {f:'le chat',p:'🐱',a:'الْقِطّ'},{f:'le chien',p:'🐶',a:'الْكَلْب'},{f:'le mouton',p:'🐑',a:'الْخَرُوف'},{f:'la vache',p:'🐄',a:'الْبَقَرَة'},
  {f:'le cheval',p:'🐴',a:'الْحِصَان'},{f:"l'oiseau",p:'🐦',a:'الطَّائِر'},{f:'la poule',p:'🐔',a:'الدَّجَاجَة'},{f:'le poisson',p:'🐟',a:'السَّمَكَة'},
  {f:'le chameau',p:'🐪',a:'الْجَمَل'},{f:"l'abeille",p:'🐝',a:'النَّحْلَة'}]},
 {id:'actions',ic:'🏃‍♀️',t:'Les actions',sub:'Manger, boire, dormir, prier…',pic:true,items:[
  {f:'manger',p:'🍽️',a:'يَأْكُل'},{f:'boire',p:'🥤',a:'يَشْرَب'},{f:'dormir',p:'😴',a:'يَنَام'},{f:'marcher',p:'🚶‍♀️',a:'يَمْشِي'},
  {f:'parler',p:'🗣️',a:'يَتَكَلَّم'},{f:'écouter',p:'👂',a:'يَسْتَمِع'},{f:'lire',p:'📖',a:'يَقْرَأ'},{f:'écrire',p:'✍️',a:'يَكْتُب'},
  {f:'cuisiner',p:'🍳',a:'يَطْبُخ'},{f:'laver',p:'🧼',a:'يَغْسِل'},{f:'prier',p:'🤲',a:'يُصَلِّي'},{f:'téléphoner',p:'📞',a:'يَتَّصِل'}]},
 {id:'quotidien',ic:'💬',t:'Les phrases de tous les jours',sub:'Bon appétit, j\'arrive, fais attention…',pic:false,items:[
  {f:'Je voudrais un rendez-vous.',p:'📋',a:'أُرِيدُ مَوْعِداً'},{f:"J'arrive.",p:'🏃‍♀️',a:'أَنَا قَادِمَة'},{f:'Je suis à la maison.',p:'🏠',a:'أَنَا فِي الْبَيْت'},
  {f:'Viens manger.',p:'🍲',a:'تَعَالَ لِتَأْكُل'},{f:'Bon appétit.',p:'😋',a:'بِالْهَنَاءِ وَالشِّفَاء'},{f:'Bonne nuit.',p:'🌙',a:'تُصْبِحُ عَلَى خَيْر'},
  {f:'Fais attention.',p:'⚠️',a:'اِنْتَبِهْ'},{f:"Je t'aime.",p:'❤️',a:'أُحِبُّكَ'},{f:"C'est bon !",p:'👌',a:'هَذَا لَذِيذ'},{f:'Ferme la porte.',p:'🚪',a:'أَغْلِقِ الْبَاب'}]}
],

ar: [
 {id:'famille',rows:[['اِبْن','👦','le fils'],['اِبْنَة','👧','la fille'],['زَوْج','🧔','le mari'],['زَوْجَة','👩','l\'épouse'],['عَمّ','👨‍🦳','l\'oncle (côté du père)'],['خَالَة','👩‍🦳','la tante (côté de la mère)'],['حَفِيد','🧒','le petit-enfant'],['جَار','🏘️','le voisin']]},
 {id:'corps',rows:[['بَطْن','🤰','le ventre'],['ظَهْر','🧍','le dos'],['أَنْف','👃','le nez'],['فَم','👄','la bouche'],['شَعْر','💇‍♀️','les cheveux'],['رُكْبَة','🧎‍♀️','le genou'],['إِصْبَع','☝️','le doigt'],['دَم','🩸','le sang']]},
 {id:'maison',rows:[['طَاوِلَة','🍽️','la table'],['مِصْبَاح','💡','la lampe'],['ثَلَّاجَة','🧊','le frigo'],['حَمَّام','🚿','la salle de bain'],['تِلْفَاز','📺','la télévision'],['غُرْفَة','🛌','la chambre']]},
 {id:'nourriture',rows:[['أَرُزّ','🍚','le riz'],['دَجَاج','🍗','le poulet'],['سَمَك','🐟','le poisson'],['خُضَر','🥦','les légumes'],['فَوَاكِه','🍇','les fruits'],['زَيْت','🫒','l\'huile'],['مِلْح','🧂','le sel'],['سُكَّر','🍬','le sucre'],['تَمْر','🌴','les dattes'],['عَسَل','🍯','le miel']]},
 {id:'nombres',rows:[['عِشْرُون','20','vingt'],['خَمْسُون','50','cinquante'],['مِئَة','100','cent'],['أَلْف','1000','mille']]},
 {id:'temps',rows:[['أُسْبُوع','🗓️','la semaine'],['شَهْر','📆','le mois'],['سَنَة','🎆','l\'année'],['فَجْر','🌄','l\'aube'],['ظُهْر','🕛','midi'],['عَصْر','🌤️','l\'après-midi']]},
 {id:'lieux',rows:[['مَحَطَّة','🚉','la gare'],['شَارِع','🏙️','la rue'],['مَخْبَزَة','🥖','la boulangerie'],['بَرِيد','📮','la poste'],['حَدِيقَة','🌳','le jardin'],['بَحْر','🌊','la mer'],['قِطَار','🚆','le train'],['يَمِين','➡️','à droite'],['يَسَار','⬅️','à gauche']]},
 {id:'medecin',rows:[['حُقْنَة','💉','la piqûre'],['وَصْفَة','📄','l\'ordonnance'],['مُمَرِّضَة','👩‍⚕️','l\'infirmière'],['حَرَارَة','🌡️','la température'],['ضَغْط','🩺','la tension'],['صِحَّة','💪','la santé'],['شِفَاء','🌿','la guérison']]},
 {id:'fetes',rows:[['صَلَاة','🧎','la prière'],['رَمَضَان','🏮','le Ramadan'],['صَوْم','⏳','le jeûne'],['وُضُوء','💧','les ablutions'],['زَكَاة','🤝','l\'aumône obligatoire'],['حَجّ','🕋','le pèlerinage'],['سَحُور','🌃','le repas avant l\'aube'],['إِفْطَار','🍲','la rupture du jeûne'],['مِسْبَحَة','📿','le chapelet'],['أَذَان','📢','l\'appel à la prière']]},
 {id:'phrases',rows:[['نَعَمْ','👍','oui'],['لَا','👎','non'],['عَفْوًا','😊','de rien'],['آسِفَة','😔','pardon'],['أَنَا بِخَيْر','🙂','je vais bien'],['لَا أَفْهَمُ','🤷‍♀️','je ne comprends pas'],['إِنْ شَاءَ اللَّهُ','✨','si Dieu le veut'],['الْحَمْدُ لِلَّهِ','🙌','grâce à Dieu'],['تَفَضَّلْ','🫴','je t\'en prie (entre, sers-toi)'],['بِالتَّوْفِيق','🍀','bonne chance']]},
 {id:'couleurs',ic:'🎨',t:'Les couleurs',rows:[['أَحْمَر','🔴','rouge'],['أَزْرَق','🔵','bleu'],['أَخْضَر','🟢','vert'],['أَصْفَر','🟡','jaune'],['أَسْوَد','⚫','noir'],['أَبْيَض','⚪','blanc'],['بُنِّيّ','🟤','marron'],['بُرْتُقَالِيّ','🟠','orange']]},
 {id:'vetements',ic:'👗',t:'Les vêtements',rows:[['قَمِيص','👔','la chemise'],['سِرْوَال','👖','le pantalon'],['فُسْتَان','👗','la robe'],['حِذَاء','👞','les chaussures'],['جَوَارِب','🧦','les chaussettes'],['مِعْطَف','🧥','le manteau'],['حِجَاب','🧕','le foulard'],['نَظَّارَة','👓','les lunettes'],['حَقِيبَة','👜','le sac'],['خَاتَم','💍','la bague']]},
 {id:'animaux',ic:'🐑',t:'Les animaux',rows:[['قِطّ','🐱','le chat'],['كَلْب','🐶','le chien'],['خَرُوف','🐑','le mouton'],['بَقَرَة','🐄','la vache'],['حِصَان','🐴','le cheval'],['جَمَل','🐪','le chameau'],['دَجَاجَة','🐔','la poule'],['طَائِر','🐦','l\'oiseau'],['نَحْلَة','🐝','l\'abeille'],['سَمَكَة','🐠','un poisson']]},
 {id:'actions',ic:'🏃‍♀️',t:'Les actions',rows:[['أَكَلَ','🍽️','manger'],['شَرِبَ','🥤','boire'],['نَامَ','😴','dormir'],['مَشَى','🚶‍♀️','marcher'],['قَرَأَ','📖','lire'],['كَتَبَ','✍️','écrire'],['طَبَخَ','🍳','cuisiner'],['غَسَلَ','🧼','laver'],['صَلَّى','🤲','prier'],['سَمِعَ','👂','entendre'],['رَأَى','👀','voir'],['ذَهَبَ','🚶','aller']]},
 {id:'cuisine',ic:'🍳',t:'Dans la cuisine',rows:[['قِدْر','🍲','la casserole'],['سِكِّين','🔪','le couteau'],['مِلْعَقَة','🥄','la cuillère'],['شَوْكَة','🍴','la fourchette'],['صَحْن','🍽️','l\'assiette'],['كَأْس','🥛','le verre'],['فُرْن','🔥','le four'],['إِبْرِيق','🫖','la théière'],['مِقْلَاة','🍳','la poêle']]},
 {id:'meteo',ic:'🌦️',t:'La météo',rows:[['مَطَر','🌧️','la pluie'],['ثَلْج','❄️','la neige'],['رِيح','🌬️','le vent'],['حَرّ','🥵','la chaleur'],['بَرْد','🥶','le froid'],['غَيْم','☁️','les nuages'],['سَمَاء','🌌','le ciel']]}
],

en: [
 {id:'animals',ic:'🐑',t:'Les animaux',sub:'Cat, dog, bird',rows:[
  ['Cat','Cat','🐱','قِطَّة'],['Dog','Dog','🐶','كَلْب'],['Bird','Bird','🐦','طَائِر'],['Horse','Horse','🐴','حِصَان'],['Cow','Cow','🐄','بَقَرَة'],
  ['Sheep','Sheep','🐑','خَرُوف'],['Chicken','Chick-en','🐔','دَجَاجَة'],['Fish','Fish','🐟','سَمَكَة'],['Camel','Cam-el','🐪','جَمَل'],['Bee','Bee','🐝','نَحْلَة']]},
 {id:'weather',ic:'🌦️',t:'La météo',sub:'Sun, rain, cold',rows:[
  ['Sun','Sun','☀️','شَمْس'],['Rain','Rain','🌧️','مَطَر'],['Snow','Snow','❄️','ثَلْج'],['Wind','Wind','🌬️','رِيح'],['Cloud','Cloud','☁️','غَيْمَة'],
  ['It is hot','It is hot','🥵','الْجَوُّ حَارّ'],['It is cold','It is cold','🥶','الْجَوُّ بَارِد'],['Umbrella','Um-brel-la','☂️','مِظَلَّة']]},
 {id:'city',ic:'🏙️',t:'En ville',sub:'Bus, street, left, right',rows:[
  ['Bus','Bus','🚌','حَافِلَة'],['Train','Train','🚆','قِطَار'],['Car','Car','🚗','سَيَّارَة'],['Street','Street','🏙️','شَارِع'],['Mosque','Mosque','🕌','مَسْجِد'],
  ['Hospital','Hos-pi-tal','🏥','مُسْتَشْفَى'],['Pharmacy','Phar-ma-cy','💊','صَيْدَلِيَّة'],['Bakery','Ba-ker-y','🥖','مَخْبَزَة'],['Left','Left','⬅️','يَسَار'],
  ['Right','Right','➡️','يَمِين'],['Straight on','Straight on','⬆️','إِلَى الْأَمَام'],['Where is the bus stop?','Where is the bus stop','🚏','أَيْنَ مَوْقِفُ الْحَافِلَة؟']]},
 {id:'feel',ic:'😊',t:'Ce que je ressens',sub:'Happy, tired, hungry',rows:[
  ['I am happy','I am hap-py','😊','أَنَا سَعِيدَة'],['I am tired','I am tired','😴','أَنَا مُتْعَبَة'],['I am hungry','I am hun-gry','🍽️','أَنَا جَائِعَة'],
  ['I am thirsty','I am thirs-ty','💧','أَنَا عَطْشَانَة'],['I am cold','I am cold','🥶','أَشْعُرُ بِالْبَرْد'],['I am sick','I am sick','🤒','أَنَا مَرِيضَة'],
  ['I am fine','I am fine','👍','أَنَا بِخَيْر'],['I am sad','I am sad','😢','أَنَا حَزِينَة']]},
 {id:'days',ic:'📅',t:'Les jours',sub:'Monday, today, tomorrow',rows:[
  ['Monday','Mon-day','1️⃣','الِاثْنَيْن'],['Tuesday','Tues-day','2️⃣','الثُّلَاثَاء'],['Wednesday','Wens-day','3️⃣','الْأَرْبِعَاء'],['Thursday','Thurs-day','4️⃣','الْخَمِيس'],
  ['Friday','Fri-day','5️⃣','الْجُمُعَة'],['Saturday','Sat-ur-day','6️⃣','السَّبْت'],['Sunday','Sun-day','7️⃣','الْأَحَد'],['Today','To-day','📍','الْيَوْم'],
  ['Tomorrow','To-mor-row','➡️','غَداً'],['Yesterday','Yes-ter-day','⬅️','أَمْس']]},
 {id:'kitchen',ic:'🍳',t:'La cuisine',sub:'Plate, cup, spoon',rows:[
  ['Plate','Plate','🍽️','صَحْن'],['Cup','Cup','☕','فِنْجَان'],['Glass','Glass','🥛','كَأْس'],['Spoon','Spoon','🥄','مِلْعَقَة'],['Fork','Fork','🍴','شَوْكَة'],
  ['Knife','Knife','🔪','سِكِّين'],['Pot','Pot','🍲','قِدْر'],['Oven','Ov-en','🔥','فُرْن'],['Fridge','Fridge','🧊','ثَلَّاجَة']]},
 {id:'dia3',ic:'💊',t:'À la pharmacie (dialogue)',sub:'Petite conversation',rows:[
  ['Hello, I need medicine','Hel-lo I need med-i-cine','💊','مَرْحَباً، أَحْتَاجُ دَوَاءً'],['Here is my prescription','Here is my pre-scrip-tion','📄','هَذِهِ وَصْفَتِي'],
  ['How many times a day?','How man-y times a day','🔢','كَمْ مَرَّةً فِي الْيَوْمِ؟'],['Thank you very much','Thank you ver-y much','🙏','شُكْراً جَزِيلاً']]},
 {id:'dia4',ic:'🙋‍♀️',t:'Se présenter (dialogue)',sub:'Petite conversation',rows:[
  ['What is your name?','What is your name','🙋','مَا اسْمُكِ؟'],['Nice to meet you','Nice to meet you','🤝','تَشَرَّفْنَا'],['I live in France','I live in France','🏡','أَسْكُنُ فِي فَرَنْسَا'],
  ['I have children','I have chil-dren','👨‍👩‍👧','عِنْدِي أَوْلَاد'],['I speak a little English','I speak a lit-tle Eng-lish','🗣️','أَتَكَلَّمُ قَلِيلاً مِنَ الْإِنْجِلِيزِيَّة']]},
 {id:'dia5',ic:'🚌',t:'Dans le bus (dialogue)',sub:'Petite conversation',rows:[
  ['Excuse me','Ex-cuse me','🙇‍♀️','عُذْراً'],['Is this seat free?','Is this seat free','💺','هَلْ هَذَا الْمَقْعَدُ فَارِغٌ؟'],
  ['Does this bus go to the hospital?','Does this bus go to the hos-pi-tal','🚌','هَلْ تَذْهَبُ هَذِهِ الْحَافِلَةُ إِلَى الْمُسْتَشْفَى؟'],['I get off here','I get off here','🚏','أَنْزِلُ هُنَا']]}
],

dialogues: [
 { t: '🥖 À la boulangerie', l: [
  { fr: 'Je voudrais aussi un pain complet.', ar: 'أُرِيدُ أَيْضاً خُبْزاً أَسْمَرَ.' },
  { fr: 'Voici, gardez la monnaie.', ar: 'تَفَضَّلْ، اِحْتَفِظْ بِالْبَاقِي.' },
  { fr: 'Bonne journée !', ar: 'يَوْماً سَعِيداً!' } ] },
 { t: '🏥 Chez le médecin', l: [
  { fr: 'J’ai mal depuis trois jours.', ar: 'أَشْعُرُ بِالْأَلَمِ مُنْذُ ثَلَاثَةِ أَيَّامٍ.' },
  { fr: 'Je prends déjà ces médicaments.', ar: 'أَنَا آخُذُ هَذِهِ الْأَدْوِيَةَ.' },
  { fr: 'Je suis diabétique.', ar: 'عِنْدِي مَرَضُ السُّكَّرِيِّ.' },
  { fr: 'Pouvez-vous l’écrire, s’il vous plaît ?', ar: 'هَلْ يُمْكِنُكَ أَنْ تَكْتُبَهُ مِنْ فَضْلِكَ؟' },
  { fr: 'Quand dois-je revenir ?', ar: 'مَتَى أَرْجِعُ؟' } ] },
 { t: '💊 À la pharmacie', l: [
  { fr: 'Voici mon ordonnance.', ar: 'هَذِهِ وَصْفَتِي الطِّبِّيَّةُ.' },
  { fr: 'Avant ou après le repas ?', ar: 'قَبْلَ الْأَكْلِ أَمْ بَعْدَهُ؟' },
  { fr: 'Combien de fois par jour ?', ar: 'كَمْ مَرَّةً فِي الْيَوْمِ؟' },
  { fr: 'Voici ma carte Vitale.', ar: 'هَذِهِ بِطَاقَتِي الصِّحِّيَّةُ.' } ] },
 { t: '🛒 Au marché', l: [
  { fr: 'Elles sont fraîches ?', ar: 'هَلْ هِيَ طَازَجَةٌ؟' },
  { fr: 'Donnez-moi aussi des oignons.', ar: 'أَعْطِنِي أَيْضاً بَصَلاً.' },
  { fr: 'Je voudrais un sac.', ar: 'أُرِيدُ كِيساً.' } ] },
 { t: '👨‍👩‍👦 En famille', l: [
  { fr: 'Tu as bien dormi ?', ar: 'هَلْ نِمْتَ جَيِّداً؟' },
  { fr: 'Viens manger, c’est prêt.', ar: 'تَعَالَ كُلْ، الطَّعَامُ جَاهِزٌ.' },
  { fr: 'Appelle-moi ce soir.', ar: 'اِتَّصِلْ بِي هَذَا الْمَسَاءَ.' },
  { fr: 'Que Dieu te protège.', ar: 'حَفِظَكَ اللَّهُ.' } ] },
 { t: '🚌 Dans le bus', l: [
  { fr: 'Un ticket, s’il vous plaît.', ar: 'تَذْكِرَةٌ مِنْ فَضْلِكَ.' },
  { fr: 'Je descends au prochain arrêt.', ar: 'أَنْزِلُ فِي الْمَوْقِفِ الْقَادِمِ.' },
  { fr: 'Pouvez-vous me prévenir ?', ar: 'هَلْ يُمْكِنُكَ أَنْ تُنَبِّهَنِي؟' } ] },
 { t: '📮 À la poste', l: [
  { fr: 'Bonjour, je voudrais envoyer cette lettre.', ar: 'السَّلَامُ عَلَيْكُمْ، أُرِيدُ أَنْ أُرْسِلَ هَذِهِ الرِّسَالَةَ.' },
  { fr: 'J’ai un colis à récupérer.', ar: 'عِنْدِي طَرْدٌ أُرِيدُ أَنْ آخُذَهُ.' },
  { fr: 'Voici ma pièce d’identité.', ar: 'هَذِهِ بِطَاقَةُ هُوِيَّتِي.' },
  { fr: 'Où dois-je signer ?', ar: 'أَيْنَ أُوَقِّعُ؟' },
  { fr: 'Merci, bonne journée.', ar: 'شُكْرًا، يَوْماً سَعِيداً.' } ] },
 { t: '📞 Au téléphone', l: [
  { fr: 'Allô, qui est à l’appareil ?', ar: 'أَلُو، مَنِ الْمُتَكَلِّمُ؟' },
  { fr: 'Je n’entends pas bien.', ar: 'لَا أَسْمَعُ جَيِّداً.' },
  { fr: 'Parlez plus fort, s’il vous plaît.', ar: 'تَكَلَّمْ بِصَوْتٍ أَعْلَى مِنْ فَضْلِكَ.' },
  { fr: 'Je vous rappelle plus tard.', ar: 'سَأَتَّصِلُ بِكَ لَاحِقاً.' },
  { fr: 'Au revoir, à bientôt.', ar: 'مَعَ السَّلَامَةِ، إِلَى اللِّقَاءِ.' } ] },
 { t: '🕌 À la mosquée', l: [
  { fr: 'Que la paix soit sur vous.', ar: 'السَّلَامُ عَلَيْكُمْ.' },
  { fr: 'Et sur vous la paix.', ar: 'وَعَلَيْكُمُ السَّلَامُ.' },
  { fr: 'Où est la salle des femmes ?', ar: 'أَيْنَ مُصَلَّى النِّسَاءِ؟' },
  { fr: 'À quelle heure est la prière ?', ar: 'مَتَى الصَّلَاةُ؟' },
  { fr: 'Que Dieu accepte de nous et de vous.', ar: 'تَقَبَّلَ اللَّهُ مِنَّا وَمِنْكُمْ.' },
  { fr: 'Que Dieu te récompense.', ar: 'جَزَاكِ اللَّهُ خَيْراً.' } ] },
 { t: '🚕 Dans le taxi', l: [
  { fr: 'Bonjour, à l’hôpital, s’il vous plaît.', ar: 'السَّلَامُ عَلَيْكُمْ، إِلَى الْمُسْتَشْفَى مِنْ فَضْلِكَ.' },
  { fr: 'Voici l’adresse.', ar: 'هَذَا هُوَ الْعُنْوَانُ.' },
  { fr: 'Arrêtez-vous ici, s’il vous plaît.', ar: 'تَوَقَّفْ هُنَا مِنْ فَضْلِكَ.' },
  { fr: 'Combien je vous dois ?', ar: 'كَمْ عَلَيَّ؟' },
  { fr: 'Merci, au revoir.', ar: 'شُكْرًا، إِلَى اللِّقَاءِ.' } ] },
 { t: '🏘️ Avec la voisine', l: [
  { fr: 'Bonjour voisine, comment allez-vous ?', ar: 'صَبَاحُ الْخَيْرِ يَا جَارَتِي، كَيْفَ حَالُكِ؟' },
  { fr: 'Il fait beau aujourd’hui.', ar: 'الْجَوُّ جَمِيلٌ الْيَوْمَ.' },
  { fr: 'Venez boire un thé.', ar: 'تَفَضَّلِي لِشُرْبِ الشَّايِ.' },
  { fr: 'Vos enfants vont bien ?', ar: 'كَيْفَ حَالُ أَوْلَادِكِ؟' },
  { fr: 'Merci pour votre aide.', ar: 'شُكْرًا عَلَى مُسَاعَدَتِكِ.' } ] },
 { t: '🛍️ À la caisse', l: [
  { fr: 'Bonjour.', ar: 'السَّلَامُ عَلَيْكُمْ.' },
  { fr: 'Je paie par carte.', ar: 'أَدْفَعُ بِالْبِطَاقَةِ.' },
  { fr: 'Je paie en espèces.', ar: 'أَدْفَعُ نَقْداً.' },
  { fr: 'Vous pouvez me donner un sac ?', ar: 'هَلْ يُمْكِنُ أَنْ تُعْطِيَنِي كِيساً؟' },
  { fr: 'Je voudrais le ticket.', ar: 'أُرِيدُ الْوَصْلَ.' },
  { fr: 'Merci, bonne journée.', ar: 'شُكْرًا، يَوْماً سَعِيداً.' } ] },
 { t: '🏫 À l’école des petits-enfants', l: [
  { fr: 'Bonjour, je viens chercher mon petit-fils.', ar: 'السَّلَامُ عَلَيْكُمْ، جِئْتُ لِآخُذَ حَفِيدِي.' },
  { fr: 'Je suis sa grand-mère.', ar: 'أَنَا جَدَّتُهُ.' },
  { fr: 'À quelle heure finit l’école ?', ar: 'مَتَى تَنْتَهِي الْمَدْرَسَةُ؟' },
  { fr: 'Il a bien travaillé ?', ar: 'هَلْ دَرَسَ جَيِّداً؟' },
  { fr: 'Merci, au revoir.', ar: 'شُكْرًا، إِلَى اللِّقَاءِ.' } ] },
 { t: '🏛️ À la mairie', l: [
  { fr: 'Bonjour, je viens pour un papier.', ar: 'السَّلَامُ عَلَيْكُمْ، جِئْتُ مِنْ أَجْلِ وَثِيقَةٍ.' },
  { fr: 'J’ai rendez-vous à dix heures.', ar: 'عِنْدِي مَوْعِدٌ فِي السَّاعَةِ الْعَاشِرَةِ.' },
  { fr: 'Où dois-je attendre ?', ar: 'أَيْنَ أَنْتَظِرُ؟' },
  { fr: 'Pouvez-vous m’aider à remplir ?', ar: 'هَلْ يُمْكِنُكَ أَنْ تُسَاعِدَنِي فِي الْمَلْءِ؟' },
  { fr: 'Merci beaucoup.', ar: 'شُكْرًا جَزِيلًا.' } ] },
 { t: '🚑 En cas d’urgence', l: [
  { fr: 'Appelez le 15, s’il vous plaît !', ar: 'اُطْلُبُوا الْإِسْعَافَ مِنْ فَضْلِكُمْ!' },
  { fr: 'Je ne me sens pas bien.', ar: 'لَا أَشْعُرُ أَنِّي بِخَيْرٍ.' },
  { fr: 'J’ai mal à la poitrine.', ar: 'عِنْدِي أَلَمٌ فِي صَدْرِي.' },
  { fr: 'Je suis diabétique.', ar: 'عِنْدِي مَرَضُ السُّكَّرِيِّ.' },
  { fr: 'Appelez mon fils, voici son numéro.', ar: 'اِتَّصِلُوا بِابْنِي، هَذَا رَقْمُهُ.' } ] }
],

interprete: [
 { c: '🏥 Santé', l: [
  { fr: 'J’ai mal à la tête.', ar: 'رَأْسِي يُؤْلِمُنِي.' }, { fr: 'J’ai mal au ventre.', ar: 'بَطْنِي يُؤْلِمُنِي.' },
  { fr: 'Je suis diabétique.', ar: 'عِنْدِي مَرَضُ السُّكَّرِيِّ.' }, { fr: 'J’ai besoin de mes médicaments.', ar: 'أَحْتَاجُ إِلَى أَدْوِيَتِي.' },
  { fr: 'Appelez un médecin.', ar: 'اُطْلُبُوا طَبِيباً.' }, { fr: 'Je suis allergique.', ar: 'عِنْدِي حَسَاسِيَّةٌ.' },
  { fr: 'J’ai la tête qui tourne.', ar: 'أَشْعُرُ بِدُوَارٍ.' } ] },
 { c: '🛒 Courses', l: [
  { fr: 'Combien ça coûte ?', ar: 'بِكَمْ هَذَا؟' }, { fr: 'C’est trop cher.', ar: 'هَذَا غَالٍ جِدّاً.' },
  { fr: 'Je voudrais un kilo.', ar: 'أُرِيدُ كِيلُوغْرَاماً.' }, { fr: 'Où est le pain ?', ar: 'أَيْنَ الْخُبْزُ؟' },
  { fr: 'Je paie par carte.', ar: 'أَدْفَعُ بِالْبِطَاقَةِ.' }, { fr: 'Un sac, s’il vous plaît.', ar: 'كِيسٌ مِنْ فَضْلِكَ.' } ] },
 { c: '🚌 Se déplacer', l: [
  { fr: 'Où est l’arrêt de bus ?', ar: 'أَيْنَ مَوْقِفُ الْحَافِلَةِ؟' }, { fr: 'Je cherche cette adresse.', ar: 'أَبْحَثُ عَنْ هَذَا الْعُنْوَانِ.' },
  { fr: 'C’est loin ?', ar: 'هَلْ هُوَ بَعِيدٌ؟' }, { fr: 'Je suis perdue.', ar: 'أَنَا تَائِهَةٌ.' },
  { fr: 'À droite ou à gauche ?', ar: 'إِلَى الْيَمِينِ أَمْ إِلَى الْيَسَارِ؟' } ] },
 { c: '👨‍👩‍👧 Famille', l: [
  { fr: 'Comment vont les enfants ?', ar: 'كَيْفَ حَالُ الْأَوْلَادِ؟' }, { fr: 'Je pense à toi.', ar: 'أُفَكِّرُ فِيكَ.' },
  { fr: 'Viens me voir.', ar: 'تَعَالَ لِزِيَارَتِي.' }, { fr: 'Que Dieu te protège.', ar: 'حَفِظَكَ اللَّهُ.' },
  { fr: 'Je suis fière de toi.', ar: 'أَنَا فَخُورَةٌ بِكَ.' } ] },
 { c: '🏛️ Démarches', l: [
  { fr: 'J’ai un rendez-vous.', ar: 'عِنْدِي مَوْعِدٌ.' }, { fr: 'Je ne sais pas remplir ce papier.', ar: 'لَا أَعْرِفُ كَيْفَ أَمْلَأُ هَذِهِ الْوَرَقَةَ.' },
  { fr: 'Mon fils va vous appeler.', ar: 'سَيَتَّصِلُ بِكُمُ ابْنِي.' }, { fr: 'Pouvez-vous l’écrire, s’il vous plaît ?', ar: 'هَلْ يُمْكِنُكَ أَنْ تَكْتُبَهُ مِنْ فَضْلِكَ؟' },
  { fr: 'Où dois-je signer ?', ar: 'أَيْنَ أُوَقِّعُ؟' } ] }
],

adhkar: [
 { fr: 'Gloire et louange à Dieu', ar: 'سُبْحَانَ اللَّهِ وَبِحَمْدِهِ', n: 100 },
 { fr: 'Gloire à Dieu, le Très-Grand', ar: 'سُبْحَانَ اللَّهِ الْعَظِيمِ' },
 { fr: 'Il n’y a de divinité que Dieu', ar: 'لَا إِلَٰهَ إِلَّا اللَّهُ', n: 100 },
 { fr: 'Dieu est le plus grand', ar: 'اللَّهُ أَكْبَرُ', n: 33 },
 { fr: 'Dieu me suffit, Il est le meilleur garant', ar: 'حَسْبِيَ اللَّهُ وَنِعْمَ الْوَكِيلُ' },
 { fr: 'Ô Dieu, prie sur Muhammad', ar: 'اللَّهُمَّ صَلِّ عَلَى مُحَمَّدٍ', n: 10 },
 { fr: 'Seigneur, pardonne-moi', ar: 'رَبِّ اغْفِرْ لِي' },
 { fr: 'Seigneur, donne-nous le bien ici-bas et dans l’au-delà, et protège-nous du feu', ar: 'رَبَّنَا آتِنَا فِي الدُّنْيَا حَسَنَةً وَفِي الْآخِرَةِ حَسَنَةً وَقِنَا عَذَابَ النَّارِ' },
 { fr: 'Seigneur, fais-leur miséricorde comme ils m’ont élevé petit (pour les parents)', ar: 'رَبِّ ارْحَمْهُمَا كَمَا رَبَّيَانِي صَغِيرًا' },
 { fr: 'Ô Dieu, je Te demande la bonne santé', ar: 'اللَّهُمَّ إِنِّي أَسْأَلُكَ الْعَافِيَةَ' },
 { fr: 'Ô Vivant, ô Subsistant, par Ta miséricorde je demande secours', ar: 'يَا حَيُّ يَا قَيُّومُ بِرَحْمَتِكَ أَسْتَغِيثُ' },
 { fr: 'Ce que Dieu a voulu (pour admirer sans envier)', ar: 'مَا شَاءَ اللَّهُ' },
 { fr: 'Que Dieu te récompense par le bien', ar: 'جَزَاكِ اللَّهُ خَيْرًا' },
 { fr: 'Je cherche refuge auprès de Dieu contre Satan le maudit', ar: 'أَعُوذُ بِاللَّهِ مِنَ الشَّيْطَانِ الرَّجِيمِ' },
 { fr: 'Il n’y a de divinité que Toi, gloire à Toi, j’ai été injuste (invocation de Yunus)', ar: 'لَا إِلَٰهَ إِلَّا أَنْتَ سُبْحَانَكَ إِنِّي كُنْتُ مِنَ الظَّالِمِينَ' },
 { fr: 'Seigneur, augmente-moi en savoir', ar: 'رَبِّ زِدْنِي عِلْمًا' }
],

moments: [
 { m: '😋 Après le repas', fr: 'Louange à Dieu qui m’a nourrie', ar: 'الْحَمْدُ لِلَّهِ الَّذِي أَطْعَمَنِي هَٰذَا وَرَزَقَنِيهِ مِنْ غَيْرِ حَوْلٍ مِنِّي وَلَا قُوَّةٍ', h: [13, 20] },
 { m: '🏡 En entrant à la maison', fr: 'Au nom de Dieu nous entrons, au nom de Dieu nous sortons', ar: 'بِسْمِ اللَّهِ وَلَجْنَا، وَبِسْمِ اللَّهِ خَرَجْنَا، وَعَلَى رَبِّنَا تَوَكَّلْنَا' },
 { m: '🕌 En entrant à la mosquée', fr: 'Ô Dieu, ouvre-moi les portes de Ta miséricorde', ar: 'اللَّهُمَّ افْتَحْ لِي أَبْوَابَ رَحْمَتِكَ' },
 { m: '🚶‍♀️ En sortant de la mosquée', fr: 'Ô Dieu, je Te demande de Ta grâce', ar: 'اللَّهُمَّ إِنِّي أَسْأَلُكَ مِنْ فَضْلِكَ' },
 { m: '💧 Après les ablutions', fr: 'J’atteste qu’il n’y a de divinité que Dieu, et que Muhammad est Son serviteur et Son messager', ar: 'أَشْهَدُ أَنْ لَا إِلَٰهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، وَأَشْهَدُ أَنَّ مُحَمَّدًا عَبْدُهُ وَرَسُولُهُ' },
 { m: '🚻 Avant d’entrer aux toilettes', fr: 'Ô Dieu, je cherche refuge auprès de Toi contre les mauvais esprits', ar: 'اللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنَ الْخُبُثِ وَالْخَبَائِثِ' },
 { m: '🚪 En sortant des toilettes', fr: 'Je Te demande pardon', ar: 'غُفْرَانَكَ' },
 { m: '👗 En s’habillant', fr: 'Louange à Dieu qui m’a habillée', ar: 'الْحَمْدُ لِلَّهِ الَّذِي كَسَانِي هَٰذَا وَرَزَقَنِيهِ مِنْ غَيْرِ حَوْلٍ مِنِّي وَلَا قُوَّةٍ' },
 { m: '🌧️ Quand il pleut', fr: 'Ô Dieu, une pluie utile', ar: 'اللَّهُمَّ صَيِّبًا نَافِعًا' },
 { m: '😟 Quand je suis inquiète', fr: 'Dieu me suffit, il n’y a de divinité que Lui, en Lui je place ma confiance', ar: 'حَسْبِيَ اللَّهُ لَا إِلَٰهَ إِلَّا هُوَ عَلَيْهِ تَوَكَّلْتُ' },
 { m: '🤧 Quand j’éternue', fr: 'Louange à Dieu', ar: 'الْحَمْدُ لِلَّهِ' },
 { m: '😠 Quand je suis en colère', fr: 'Je cherche refuge auprès de Dieu contre Satan le maudit', ar: 'أَعُوذُ بِاللَّهِ مِنَ الشَّيْطَانِ الرَّجِيمِ' },
 { m: '💐 En visitant un malade', fr: 'Ce n’est rien, c’est une purification, si Dieu le veut', ar: 'لَا بَأْسَ طَهُورٌ إِنْ شَاءَ اللَّهُ' },
 { m: '🌅 Le matin', fr: 'Nous voici au matin, et le royaume appartient à Dieu', ar: 'أَصْبَحْنَا وَأَصْبَحَ الْمُلْكُ لِلَّهِ، وَالْحَمْدُ لِلَّهِ', h: [5, 11] },
 { m: '🌆 Le soir', fr: 'Nous voici au soir, et le royaume appartient à Dieu', ar: 'أَمْسَيْنَا وَأَمْسَى الْمُلْكُ لِلَّهِ، وَالْحَمْدُ لِلَّهِ', h: [17, 21] },
 { m: '🌇 À la rupture du jeûne', fr: 'La soif est partie, les veines sont humectées, et la récompense est acquise si Dieu le veut', ar: 'ذَهَبَ الظَّمَأُ وَابْتَلَّتِ الْعُرُوقُ وَثَبَتَ الْأَجْرُ إِنْ شَاءَ اللَّهُ' }
],

produits: [
 ['🍇', 'Raisin'], ['🍐', 'Poires'], ['🍑', 'Pêches'], ['🍉', 'Pastèque'], ['🍈', 'Melon'], ['🥑', 'Avocats'], ['🫑', 'Poivrons'],
 ['🍆', 'Aubergines'], ['🥬', 'Épinards'], ['🥦', 'Brocolis'], ['🌽', 'Maïs'], ['🌶️', 'Piments'], ['🫛', 'Petits pois'], ['🫒', 'Olives'],
 ['🌿', 'Menthe'], ['🌱', 'Coriandre'], ['🧆', 'Pois chiches'], ['🥣', 'Semoule'], ['🌾', 'Farine'], ['🍬', 'Sucre'], ['🧃', 'Jus de fruits'],
 ['🫧', 'Eau gazeuse'], ['🥫', 'Conserves'], ['🌴', 'Dattes'], ['🫓', 'Galettes'], ['🐑', 'Agneau'], ['🦃', 'Dinde'], ['🍦', 'Yaourts'],
 ['🧴', 'Shampoing'], ['🪥', 'Dentifrice'], ['🧽', 'Éponges'], ['🧺', 'Lessive'], ['🗑️', 'Sacs poubelle'], ['💡', 'Ampoules'], ['🔋', 'Piles']
],

recettes: [
 { t: '🍲 Chorba légère aux légumes', e: ['Coupez un oignon, deux tomates, une carotte et une courgette en petits dés.', 'Faites revenir l’oignon 3 minutes dans une cuillère d’huile d’olive.', 'Ajoutez les légumes, une poignée de pois chiches cuits, de la coriandre et un peu de sel.', 'Couvrez d’un litre d’eau et laissez cuire 30 minutes à feu doux.', 'Ajoutez un peu de menthe ou de citron au moment de servir.'] },
 { t: '🥘 Tajine de légumes', e: ['Coupez des pommes de terre, des carottes, des courgettes et un oignon.', 'Mettez un fond d’huile d’olive dans la marmite, puis l’oignon.', 'Rangez les légumes par-dessus, ajoutez du cumin, du curcuma et un peu de sel.', 'Versez un verre d’eau, couvrez et laissez mijoter 40 minutes.'] },
 { t: '🍳 Omelette aux épinards', e: ['Lavez une poignée d’épinards.', 'Faites-les fondre 2 minutes dans une poêle avec un peu d’huile.', 'Battez 2 œufs avec une pincée de sel.', 'Versez les œufs sur les épinards et laissez cuire 4 minutes à feu doux.'] },
 { t: '🥗 Salade de pois chiches', e: ['Rincez une boîte de pois chiches.', 'Ajoutez une tomate, un concombre et un oignon rouge coupés en dés.', 'Assaisonnez avec du citron, de l’huile d’olive, du cumin et du persil.', 'Mélangez et servez frais.'] },
 { t: '🍜 Soupe de lentilles corail', e: ['Rincez un verre de lentilles corail.', 'Faites revenir un oignon et une carotte coupés dans un peu d’huile.', 'Ajoutez les lentilles, du cumin et 1 litre d’eau.', 'Laissez cuire 20 minutes, puis mixez.', 'Ajoutez un filet de citron avant de servir.'] },
 { t: '🍋 Poulet au citron et aux olives', e: ['Coupez un oignon et faites-le revenir dans un peu d’huile.', 'Ajoutez les morceaux de poulet, du gingembre, du curcuma et un peu de sel.', 'Versez un verre d’eau, couvrez et laissez cuire 35 minutes.', 'Ajoutez les olives et le citron coupé, puis laissez cuire encore 10 minutes.'] },
 { t: '🫑 Salade de poivrons grillés', e: ['Faites griller 3 poivrons et 2 tomates au four, 30 minutes à 200 degrés.', 'Laissez refroidir, puis enlevez la peau.', 'Coupez-les en petits morceaux.', 'Ajoutez de l’ail écrasé, de l’huile d’olive, du cumin et un peu de sel.'] },
 { t: '🥣 Flocons d’avoine aux fruits', e: ['Mettez 4 cuillères de flocons d’avoine dans un bol.', 'Ajoutez un verre de lait chaud et attendez 5 minutes.', 'Coupez une demi-pomme ou quelques fraises par-dessus.', 'Ajoutez une pincée de cannelle.'] },
 { t: '🐟 Sardines au four', e: ['Préchauffez le four à 200 degrés.', 'Posez les sardines nettoyées dans un plat.', 'Ajoutez de l’ail, du persil, du citron et un filet d’huile d’olive.', 'Enfournez 15 minutes.'] },
 { t: '🥒 Salade de concombre à la menthe', e: ['Coupez un concombre en petits morceaux.', 'Ajoutez des feuilles de menthe coupées.', 'Arrosez de jus de citron et d’un peu d’huile d’olive.', 'Salez légèrement et servez frais.'] }
]
};
})();
