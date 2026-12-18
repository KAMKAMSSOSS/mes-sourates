/* « Kiné douce » (v1.5.0) : exercices lents de kinésithérapie douce. Pas de torsion du dos, pas de charge, pas de diagnostic.
   Le « visage du jour » reste dans la tablette (localStorage 'kine-prog') et n'apparaît que dans Réglages. Texte médical à faire valider par le médecin ou le kiné. */
(()=>{
const C=window.CORPS;if(!C)return;const mv=C.mv;
const D=3.2;
mv('k_cheville',{fr:'Mes chevilles : pointes, talons',ar:'حَرِّكِي كَاحِلَيْكِ',zone:'feet',scene:'chair',d:D*.8,kf:[{b_fa:-25},{b_fa:25}]});
mv('k_cercle',{fr:'Mes chevilles en rond, un pied puis l\'autre',ar:'اِرْسُمِي دَائِرَةً بِقَدَمِكِ',zone:'feet',scene:'chair',d:D*.5,kf:[{l_fa:-20,r_fa:20},{l_fa:0,r_fa:0,l_lift:.3},{l_fa:20,r_fa:-20},{l_fa:0,r_fa:0,l_lift:0}]});
mv('k_jambe',{fr:'J\'étends une jambe, puis l\'autre',ar:'مُدِّي سَاقَكِ',zone:'legs',scene:'chair',d:D*.7,kf:[{l_ext:1,l_lift:.6},{l_ext:0,l_lift:0},{r_ext:1,r_lift:.6},{r_ext:0,r_lift:0}]});
mv('k_genou',{fr:'Je lève un genou, lentement',ar:'اِرْفَعِي رُكْبَتَكِ بِبُطْء',zone:'legs',scene:'chair',d:D*.6,kf:[{l_lift:1},{l_lift:0},{r_lift:1},{r_lift:0}]});
mv('k_mollet',{fr:'J\'étire mon mollet gauche, puis le droit',ar:'مُدِّي سَاقَكِ الْيُسْرَى ثُمَّ الْيُمْنَى',zone:'legs',scene:'chair',hold:15,d:2,doux:true,kf:[{l_ext:1,l_lift:.6,l_fa:-20},{l_ext:0,l_lift:0,l_fa:0},{r_ext:1,r_lift:.6,r_fa:-20},{r_ext:0,r_lift:0,r_fa:0}]});
mv('k_grandir',{fr:'Je grandis, dos droit',ar:'اِجْلِسِي بِظَهْرٍ مُسْتَقِيم',zone:'back',scene:'chair',d:D,kf:[{},{by:10,br:1,b_sa:12}]});
mv('k_omoplate',{fr:'Je serre mes épaules en arrière',ar:'اِفْتَحِي صَدْرَكِ',zone:'back',scene:'chair',d:D*.7,kf:[{b_sa:8,b_ea:6},{b_sa:30,b_ea:80,br:1}]});
mv('k_lateral',{fr:'Je penche un peu sur le côté',ar:'مِيلِي قَلِيلًا إِلَى الجَانِب',zone:'back',scene:'chair',d:D*.7,kf:[{tl:0},{tl:6,ht:3},{tl:0},{tl:-6,ht:-3}]});
mv('k_dos',{fr:'Mon dos, doucement en arrière et en avant',ar:'حَرِّكِي ظَهْرَكِ بِلُطْف',zone:'back',scene:'chair',d:D*.7,kf:[{tl:3},{tl:-3,ht:-4},{tl:3}]});
mv('k_epaule',{fr:'Mes épaules en rond',ar:'اِرْسُمِي دَائِرَةً بِكَتِفَيْكِ',zone:'shoulders',scene:'chair',d:D*.5,kf:[{sh:0},{sh:12,b_sa:14},{sh:-3,b_sa:4},{sh:0}]});
mv('k_main',{fr:'J\'ouvre et je ferme les mains',ar:'اِفْتَحِي يَدَيْكِ وَأَغْلِقِيهِمَا',zone:'hands',scene:'chair',d:D*.5,kf:[{b_sa:40,b_fw:1,b_ea:30,hc:0},{b_sa:40,b_fw:1,b_ea:30,hc:1}]});
mv('k_poignet',{fr:'Mes poignets',ar:'حَرِّكِي مِعْصَمَيْكِ',zone:'hands',scene:'chair',d:D*.5,kf:[{b_sa:40,b_fw:1,b_ea:30,wr:-25},{b_sa:40,b_fw:1,b_ea:30,wr:25}]});
mv('k_bras',{fr:'Mes bras à hauteur d\'épaules',ar:'اِرْفَعِي ذِرَاعَيْكِ إِلَى الكَتِفَيْن',zone:'arms',scene:'chair',d:D*.7,kf:[{b_sa:8},{b_sa:88},{b_sa:8}]});
mv('k_coude',{fr:'Je plie et j\'étends les coudes',ar:'اِثْنِي مِرْفَقَيْكِ وَمُدِّيهِمَا',zone:'arms',scene:'chair',d:D*.6,kf:[{b_sa:6,b_ea:0},{b_sa:6,b_ea:130}]});
mv('k_poitrine',{fr:'J\'ouvre ma poitrine',ar:'اِفْتَحِي ذِرَاعَيْكِ',zone:'chest',scene:'chair',d:D*.8,kf:[{b_sa:30,b_fw:1,b_ea:30},{b_sa:80,b_fw:0,b_ea:10,br:1}]});
mv('k_massage',{fr:'Je me caresse les épaules',ar:'دَلِّكِي كَتِفَيْكِ بِلُطْف',zone:'shoulders',scene:'chair',d:D*.6,kf:[{b_sa:25,b_fw:.6,b_ea:150},{b_sa:30,b_fw:.6,b_ea:155,sh:3}]});
mv('k_cou',{fr:'Ma tête, un peu à droite, un peu à gauche',ar:'أَمِلِي رَأْسَكِ بِبُطْء',zone:'neck',scene:'chair',d:D*.7,kf:[{ht:0},{ht:10},{ht:0},{ht:-10}]});
const s=(id,ic,name,sub,steps,short)=>({id,ic,name,sub,steps,short});
const R='k_respire';mv(R,{fr:'Je respire',ar:'تَنَفَّسِي بِهُدُوء',zone:'chest',scene:'chair',d:3,kf:[{b_sa:8,br:0},{b_sa:22,br:1,sm:2}]});
window.KI=CORPS.make({p:'ki',card:'go-ki',key:'kine-prog',ico:'🌿',title:'Kiné douce',reps:5,kine:true,slow:1,
 circuits:[
  s('jambes','🦵','Mes jambes','Chevilles, genoux',[R,'k_cheville','k_cercle','k_jambe','k_genou','k_mollet',R],[R,'k_cheville','k_jambe',R]),
  s('dos','🧍‍♀️','Mon dos','Droit, sans forcer',[R,'k_grandir','k_omoplate','k_lateral','k_dos','k_cou',R],[R,'k_grandir','k_omoplate',R]),
  s('bras','💪','Mes bras et épaules','Mains, poignets, épaules',[R,'k_epaule','k_main','k_poignet','k_bras','k_coude','k_poitrine','k_massage',R],[R,'k_epaule','k_bras',R]),
  s('tout','🌸','Tout le corps','Un peu de chaque',[R,'k_cheville','k_jambe','k_grandir','k_epaule','k_bras','k_massage',R],[R,'k_jambe','k_epaule',R])],
 pre:[['🧑‍⚕️','Ces exercices sont doux. Demande à ton médecin ou à ton kiné avant de commencer','اِسْأَلِي طَبِيبَكِ أَوْ المُعَالِجَ أَوَّلًا'],['✋','Arrête si douleur, vertige ou souffle court','تَوَقَّفِي إِذَا شَعَرْتِ بِأَلَمٍ أَوْ دُوَارٍ أَوْ ضِيقِ تَنَفُّسٍ'],['🐢','Lentement, sans forcer. Une petite gêne n\'est pas une douleur','بِبُطْءٍ وَبِدُونِ إِجْهَاد']],
 rem:[['💧','Bois de l\'eau','اِشْرَبِي المَاء'],['🍬','Un sucre ou un jus à côté de toi','ضَعِي قُرْبَكِ سُكَّرًا أَوْ عَصِيرًا'],['🪑','Assise sur une chaise solide','اِجْلِسِي عَلَى كُرْسِيٍّ ثَابِت'],['👟','Chaussures qui ne glissent pas','اِنْتَعِلِي حِذَاءً لَا يَنْزَلِق']],
 phrases:['أَحْسَنْتِ','مَا شَاءَ اللّٰه','بِبُطْءٍ وَبِثَبَات','جِسْمُكِ يَشْكُرُكِ','كُلُّ يَوْمٍ قَلِيلٌ يَكْفِي']});
})();
