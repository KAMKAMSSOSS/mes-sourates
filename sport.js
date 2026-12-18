/* « Bouger chaque jour » (v1.5.0) : mouvements doux et circuits. Pas de calories, pas de poids, pas de mouvement à risque.
   Moteur et personnage : corps.js. Progression : localStorage 'sport-prog'. Voix : arabe standard. */
(()=>{
const C=window.CORPS;if(!C)return;const mv=C.mv;
mv('respire',{fr:'Je respire',ar:'تَنَفَّسِي بِهُدُوء',zone:'chest',scene:'chair',d:2.6,kf:[{b_sa:8,br:0,sm:1},{b_sa:24,br:1,sm:2}]});
mv('epaules',{fr:'Mes épaules',ar:'حَرِّكِي كَتِفَيْكِ',zone:'shoulders',scene:'chair',kf:[{},{sh:14,b_sa:14},{sh:-3},{}]});
mv('bras_devant',{fr:'Bras devant, bras sur les côtés',ar:'مُدِّي ذِرَاعَيْكِ',zone:'arms',scene:'chair',d:2,kf:[{b_sa:8},{b_sa:22,b_fw:1,b_ea:0},{b_sa:88,b_fw:0,b_ea:0},{b_sa:8}]});
mv('genoux',{fr:'Je lève un genou, puis l\'autre',ar:'اِرْفَعِي رُكْبَتَكِ',zone:'legs',scene:'chair',d:1.6,kf:[{l_lift:1,tl:-2},{l_lift:0},{r_lift:1,tl:2},{r_lift:0}]});
mv('pieds',{fr:'Mes pieds : pointes, talons',ar:'حَرِّكِي قَدَمَيْكِ',zone:'feet',scene:'chair',d:1.5,kf:[{b_fa:-25},{b_fa:25}]});
mv('leve',{fr:'Je me lève un peu, si je peux',ar:'قُومِي قَلِيلًا إِنْ اسْتَطَعْتِ',zone:'legs',scene:'chair',d:2.2,kf:[{},{by:16,tl:5},{}]});
mv('etire',{fr:'Je m\'étire doucement',ar:'تَمَدَّدِي بِلُطْف',zone:'all',scene:'chair',d:2.4,kf:[{},{b_sa:80,b_ea:10,ht:4,br:1},{}]});
mv('marche_mur',{fr:'Je marche sur place, avec appui',ar:'اِمْشِي فِي مَكَانِكِ',zone:'legs',scene:'standchair',d:1.4,kf:[{l_lift:1,tl:-1,l_sa:30},{l_lift:0},{r_lift:1,tl:1},{r_lift:0}]});
mv('pousse_mur',{fr:'Je pousse le mur',ar:'اِدْفَعِي الحَائِط',zone:'arms',scene:'wall',d:2,kf:[{b_sa:30,b_fw:1,b_ea:0},{b_sa:30,b_fw:1,b_ea:50,tl:5}]});
mv('talons',{fr:'Je monte sur la pointe des pieds',ar:'اِرْفَعِي كَعْبَيْكِ',zone:'feet',scene:'standchair',d:2,kf:[{},{by:12},{}]});
mv('bras_epaule',{fr:'Mes bras à hauteur d\'épaules',ar:'اِرْفَعِي ذِرَاعَيْكِ حَتَّى الكَتِفَيْن',zone:'arms',scene:'stand',d:2,kf:[{b_sa:8},{b_sa:88},{b_sa:8}]});
mv('pas_cote',{fr:'Un petit pas sur le côté',ar:'خُطْوَةٌ صَغِيرَةٌ إِلَى الجَانِب',zone:'legs',scene:'standchair',d:1.6,kf:[{},{tx:-22,r_hip:10,l_hip:-4},{},{tx:22,l_hip:10,r_hip:-4}]});
mv('biceps',{fr:'Je plie les coudes avec des bouteilles',ar:'اِثْنِي مِرْفَقَيْكِ',zone:'arms',scene:'chair',item:'bottle',mat:'🧴🧴',d:2,kf:[{b_sa:6,b_ea:0},{b_sa:6,b_ea:130}]});
mv('pousse',{fr:'Je pousse devant moi',ar:'اِدْفَعِي إِلَى الأَمَام',zone:'arms',scene:'chair',item:'bottle',mat:'🧴🧴',d:2,kf:[{b_sa:25,b_fw:.2,b_ea:140},{b_sa:25,b_fw:1,b_ea:0}]});
mv('ouvre',{fr:'J\'ouvre les bras',ar:'اِفْتَحِي ذِرَاعَيْكِ',zone:'chest',scene:'chair',item:'band',mat:'🎀',d:2.2,kf:[{b_sa:40,b_fw:1,b_ea:20},{b_sa:88,b_fw:0,b_ea:10,br:1}]});
mv('rame',{fr:'Je tire vers moi',ar:'اِسْحَبِي نَحْوَكِ',zone:'back',scene:'chair',item:'band',mat:'🎀',d:2,kf:[{b_sa:20,b_fw:1,b_ea:0},{b_sa:10,b_fw:0,b_ea:110}]});
/* v2.0.20 : mouvements plus vifs (circuit « Énergie ») */
mv('bras_haut',{fr:'Je lève les bras au ciel',ar:'اِرْفَعِي ذِرَاعَيْكِ إِلَى السَّمَاء',zone:'arms',scene:'chair',d:1.3,wide:true,kf:[{b_sa:8},{b_sa:150,b_ea:0},{b_sa:8}]});
mv('alterne',{fr:'Un bras en haut, puis l\'autre',ar:'اِرْفَعِي ذِرَاعًا ثُمَّ الْأُخْرَى',zone:'arms',scene:'chair',d:.9,wide:true,kf:[{l_sa:150,l_ea:0,r_sa:8},{l_sa:8,r_sa:150,r_ea:0}]});
mv('boxe',{fr:'Je pousse devant moi, un bras puis l\'autre',ar:'اِدْفَعِي بِذِرَاعٍ ثُمَّ بِالْأُخْرَى',zone:'arms',scene:'chair',d:.7,kf:[{l_sa:25,l_fw:1,l_ea:0,r_sa:25,r_fw:0,r_ea:140,tl:3},{l_sa:25,l_fw:0,l_ea:140,r_sa:25,r_fw:1,r_ea:0,tl:-3}]});
mv('marche_assise',{fr:'Je marche vite, assise',ar:'اِمْشِي بِسُرْعَةٍ وَأَنْتِ جَالِسَة',zone:'legs',scene:'chair',d:.5,kf:[{l_lift:1,r_sa:35,l_sa:-12,tl:-2},{l_lift:0,r_sa:8,l_sa:8},{r_lift:1,l_sa:35,r_sa:-12,tl:2},{r_lift:0,r_sa:8,l_sa:8}]});
mv('danse',{fr:'Je me balance à droite et à gauche',ar:'مِيلِي يَمِينًا وَيَسَارًا',zone:'all',scene:'chair',d:.8,kf:[{tl:-6,tx:-10,b_sa:60},{tl:6,tx:10,b_sa:60}]});
const L=(id,ic,name,sub,steps,short)=>({id,ic,name,sub,steps,short});
const P=['Avant de bouger, demande à ton médecin si tu peux faire ces mouvements.'];
window.SP=CORPS.make({p:'sp',card:'go-sp',key:'sport-prog',ico:'🧘‍♀️',title:'Bouger chaque jour',reps:6,
 circuits:[
  L('chaise','🪑','Sur la chaise','Assise, sans risque',['respire','epaules','bras_devant','genoux','pieds','leve','etire','respire'],['respire','epaules','genoux','etire']),
  L('mur','🧱','Debout, près du mur','Avec un appui solide',['respire','marche_mur','pousse_mur','talons','bras_epaule','pas_cote','respire'],['respire','marche_mur','pousse_mur','respire']),
  L('poids','💧','Avec des bouteilles ou un élastique','Bras et dos, assise',['respire','biceps','pousse','ouvre','rame','etire','respire'],['respire','biceps','ouvre','etire']),
  L('energie','⚡','Énergie','Rapide et joyeux, assise',['respire','bras_haut','marche_assise','alterne','boxe','danse','genoux','etire','respire'],['respire','bras_haut','marche_assise','danse'])],
 pre:[['🧑‍⚕️','Demande d\'abord à ton médecin','اِسْأَلِي طَبِيبَكِ أَوَّلًا'],['🤒','Pas de mouvement si tu te sens mal','لَا تَتَحَرَّكِي إِذَا كُنْتِ مَرِيضَةً'],['✋','Arrête si douleur, vertige ou souffle court','تَوَقَّفِي إِذَا شَعَرْتِ بِأَلَمٍ أَوْ دُوَارٍ أَوْ ضِيقِ تَنَفُّسٍ']],
 rem:[['💧','Bois de l\'eau','اِشْرَبِي المَاء'],['🍬','Un sucre ou un jus à côté de toi','ضَعِي قُرْبَكِ سُكَّرًا أَوْ عَصِيرًا'],['🪑','Assise, ou près d\'une chaise solide','اِجْلِسِي أَوْ قِفِي قُرْبَ كُرْسِيٍّ ثَابِت'],['👟','Chaussures qui ne glissent pas','اِنْتَعِلِي حِذَاءً لَا يَنْزَلِق']],
 phrases:['أَحْسَنْتِ','مَا شَاءَ اللّٰه','خُطْوَةً خُطْوَة','كُلُّ يَوْمٍ قَلِيلٌ يَكْفِي','جَمِيلٌ أَنَّكِ هُنَا']});
})();
