/* Cours de Tajwîd (lecture Hafs), année 2026-2027. Pour ajouter un cours : ajouter un bloc dans TAJWID_COURS.
   Exemple tiré du Coran : {v:[sourate, verset, premierMot, dernierMot]} : les mots viennent de coran-data.js (jamais retapés).
   Autre texte arabe : {ar:'…'}. Textes à faire relire par la professeure. */
window.TAJWID_COURS = [{
  id: 'c1', titre: 'Cours 1', date: '5 décembre',
  pdf: { fichier: 'taj-c1.pdf', pages: ['taj-c1-p1.jpg', 'taj-c1-p2.jpg', 'taj-c1-p3.jpg', 'taj-c1-p4.jpg'] },
  chapitres: [
    { id: 'base', ico: '📖', titre: 'C’est quoi ?', fiches: [
      { t: 'Le Coran', fr: ['Le Coran est la parole d’Allah.', 'Il a été donné au Prophète Mohammed, paix et salut sur lui.', 'Le lire est une belle adoration.'], ar: 'الْقُرْآنُ الْكَرِيمُ' },
      { t: 'Le Tajwîd', fr: ['Tajwîd veut dire : bien faire, embellir.', 'C’est lire le Coran doucement et correctement.', 'On donne à chaque lettre son vrai son.'], ar: 'عِلْمُ التَّجْوِيدِ' }
    ] },
    { id: 'noun', ico: '👃', titre: 'Le N : 4 façons', fiches: [
      { t: 'On regarde après', fr: ['Il y a un N sans voyelle, ou un double signe.', 'On regarde la lettre qui vient juste après.', 'Il y a 4 façons de lire.'], ar: 'نْ    ً  ٍ  ٌ' },
      { t: '1. Lire clair', c: 'bleu', ico: '🔊', nom: 'الْإِظْهَارُ', fr: ['On dit le N bien clair.', 'On ne le garde pas dans le nez.', 'Devant les 6 lettres de la gorge.'], lettres: 'ء  هـ  ع  ح  غ  خ', ex: [{ v: [101, 8, 1, 2] }, { v: [101, 11, 0, 1] }, { v: [87, 5, 1, 2] }] },
      { t: '2. Coller', c: 'vert', ico: '🔗', nom: 'الْإِدْغَامُ', fr: ['Le N disparaît dans la lettre d’après.', 'Il y a 6 lettres.'], lettres: 'ي  ر  م  ل  و  ن' },
      { t: 'Coller avec le nez', c: 'vert', ico: '🔗', fr: ['On colle, avec un petit son dans le nez.', 'Devant ces 4 lettres.'], lettres: 'ي  ن  م  و', ex: [{ v: [87, 17, 1, 2] }, { v: [87, 10, 1, 2] }] },
      { t: 'Coller sans le nez', c: 'vert', ico: '🔗', fr: ['On colle, sans son dans le nez.', 'Devant ces 2 lettres.'], lettres: 'ل  ر', ex: [{ v: [101, 7, 2, 3] }] },
      { t: 'Collage total ou doux', c: 'vert', ico: '🔗', fr: ['Le collage est total sur ces 4 lettres : première ligne.', 'Il est doux sur ces 2 lettres : deuxième ligne.'], lettres: 'ل  ر  ن  م\nو  ي' },
      { t: '3. Changer en M', c: 'or', ico: '🔄', nom: 'الْإِقْلَابُ', fr: ['Le N devient un petit M doux.', 'Avec un son dans le nez.', 'Devant une seule lettre.'], lettres: 'ب', ex: [{ v: [104, 4, 2, 2] }] },
      { t: '4. Cacher', c: 'violet', ico: '👃', nom: 'الْإِخْفَاءُ', fr: ['On cache le N, avec le nez.', 'C’est entre lire clair et coller.', 'Devant les 15 autres lettres.', 'Le son est fort ou doux selon la lettre d’après.'], ex: [{ v: [101, 5, 3, 3] }, { v: [101, 6, 1, 2] }, { v: [87, 14, 2, 3] }] }
    ] },
    { id: 'mim', ico: '👄', titre: 'Le M sans voyelle', fiches: [
      { t: 'M devant B', c: 'violet', ico: '👃', nom: 'إِخْفَاءٌ شَفَوِيٌّ', fr: ['Le M est suivi de la lettre B.', 'On cache le M doucement, avec le nez.'], lettres: 'مْ  ←  ب', ex: [{ v: [100, 11, 0, 2] }] },
      { t: 'M devant M', c: 'vert', ico: '🔗', nom: 'إِدْغَامٌ شَفَوِيٌّ', fr: ['Le M est suivi d’un autre M.', 'On les colle, avec un son dans le nez.'], lettres: 'مْ  ←  م', ex: [{ v: [22, 50, 4, 5] }] }
    ] },
    { id: 'madd', ico: '⏱️', titre: 'Les sons longs', fiches: [
      { t: 'Tirer la voix', fr: ['On tire la voix sur une lettre longue.', 'On compte les temps sur ses doigts.'], lettres: 'ا  و  ي' },
      { t: '2 temps : à l’arrêt', temps: [2], nom: 'مَدُّ الْعِوَضِ', fr: ['Le mot finit par le son « an ».', 'Quand on s’arrête, on dit un « a » long.'], ex: [{ v: [4, 99, 10, 10] }, { ar: 'غَفُورَا', note: 'Ce qu’on dit à l’arrêt' }] },
      { t: '2 temps : après la hamza', temps: [2], nom: 'مَدُّ الْبَدَلِ', fr: ['La hamza est juste avant la lettre longue.'], ex: [{ v: [103, 3, 2, 2] }, { ar: 'أُوتُوا' }, { ar: 'إِيمَانًا' }] },
      { t: '2 temps : petit « hou »', temps: [2], nom: 'صِلَةٌ صُغْرَى', fr: ['Le petit « hou » ou « hi » de la fin du mot.', 'Il n’y a pas de hamza après.'], ex: [{ v: [111, 2, 3, 5] }] },
      { t: '4 ou 5 : même mot', temps: [4, 5], nom: 'مَدٌّ مُتَّصِلٌ', fr: ['La lettre longue et la hamza sont dans le même mot.'], ex: [{ v: [4, 69, 13, 13] }, { v: [2, 5, 0, 0] }] },
      { t: '4 ou 5 : mot d’après', temps: [4, 5], nom: 'مَدٌّ مُنْفَصِلٌ', fr: ['La lettre longue est à la fin du mot.', 'La hamza commence le mot d’après.', 'Parfois on tire seulement 2 temps, selon la lecture.'], ex: [{ v: [2, 4, 2, 3] }] },
      { t: '4 ou 5 : grand « hou »', temps: [4, 5], nom: 'صِلَةٌ كُبْرَى', fr: ['Le petit « hou » ou « hi » de la fin du mot.', 'Cette fois, une hamza vient après.'], ex: [{ v: [104, 3, 2, 3] }] },
      { t: '2, 4 ou 6 : à l’arrêt', temps: [2, 4, 6], nom: 'عَارِضٌ لِلسُّكُونِ', fr: ['On s’arrête à la fin du mot.', 'On choisit 2, 4 ou 6 temps.'], ex: [{ v: [2, 32, 11, 11] }, { v: [2, 32, 12, 12] }] },
      { t: '6 temps : lettre doublée', temps: [6], nom: 'مَدٌّ لَازِمٌ مُثَقَّلٌ', fr: ['Après la lettre longue, il y a une lettre doublée, dans le même mot.'], ex: [{ v: [6, 80, 4, 4] }] },
      { t: '6 temps : lettre avec soukoun', temps: [6], nom: 'مَدٌّ لَازِمٌ مُخَفَّفٌ', fr: ['Après la lettre longue, il y a un soukoun qui reste toujours.'], ex: [{ v: [10, 51, 7, 7] }] },
      { t: '6 temps : lettres du début', temps: [6], nom: 'مَدٌّ لَازِمٌ حَرْفِيٌّ', fr: ['Des lettres seules au début de certaines sourates.'], ex: [{ v: [2, 1, 0, 0] }, { v: [13, 1, 0, 0] }, { v: [50, 1, 0, 0] }, { v: [38, 1, 0, 0] }] },
      { t: '6 temps : la question', temps: [6], nom: 'مَدُّ الْفَرْقِ', fr: ['La voix longue au début montre que c’est une question.'], ex: [{ v: [6, 143, 11, 11] }, { v: [10, 59, 13, 13] }] }
    ] },
    { id: 'dua', ico: '🤲', titre: 'Mes invocations', fiches: [
      { t: 'Pour bien apprendre', dua: 'اللَّهُمَّ نَوِّرْ بِالْكِتَابِ بَصَرِي، وَاشْرَحْ بِهِ صَدْرِي، وَاسْتَعْمِلْ بِهِ بَدَنِي، وَأَطْلِقْ بِهِ لِسَانِي، وَقَوِّ بِهِ جَنَانِي، وَأَسْرِعْ بِهِ فَهْمِي، وَقَوِّ بِهِ عَزْمِي بِحَوْلِكَ وَقُوَّتِكَ، فَإِنَّهُ لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِكَ يَا أَرْحَمَ الرَّاحِمِينَ.', fr: ['Ô Allah, éclaire mes yeux avec le Coran.', 'Ouvre mon cœur. Aide mon corps à T’obéir.', 'Rends ma langue facile. Donne de la force à mon cœur.', 'Aide-moi à vite comprendre. Donne-moi du courage, par Ta force.', 'Il n’y a de force qu’en Toi, ô le Plus Miséricordieux.'] },
      { t: 'Matin et soir', dua: 'يَا رَبِّ مَا لِي غَيْرُكَ، أُصْبِحُ وَأُمْسِي بِخَيْرِكَ، لَا تُنْسِنِي ذِكْرَكَ، وَلَا تَحْرِمْنِي يُسْرَكَ.', fr: ['Ô mon Seigneur, je n’ai que Toi.', 'Je commence mon matin et mon soir grâce à Ton bien.', 'Ne me fais pas oublier de penser à Toi.', 'Et donne-moi Ta facilité.'] }
    ] }
  ]
}];

/* rappel reçu le 13 décembre : texte arabe d'origine, français simplifié, et le document à lire en entier */
window.TAJWID_COURS.push({
  id: 'r1', titre: 'Rappel', date: '13 décembre',
  pdf: { fichier: 'taj-r1.pdf', pages: ['taj-r1-p1.jpg', 'taj-r1-p2.jpg'], nom: 'Le rappel en PDF' },
  chapitres: [{ id: 'coran', ico: '💚', titre: 'La douceur du Coran', fiches: [
    { t: 'Le Coran fait du bien', ico: '✨', fr: ['Lire le Coran, ce n’est pas seulement lire des mots.', 'C’est une nourriture pour l’âme.', 'C’est un remède pour le cœur.', 'C’est une lumière dans les moments difficiles.'],
      dua: 'تِلَاوَةُ الْقُرْآنِ لَيْسَتْ مُجَرَّدَ قِرَاءَةِ كَلِمَاتٍ، بَلْ غِذَاءٌ لِلرُّوحِ، وَشِفَاءٌ لِلصُّدُورِ، وَنُورٌ يُبَدِّدُ ظُلُمَاتِ الْحَيَاةِ.' },
    { t: 'La paix du cœur', ico: '🤍', fr: ['Chaque lettre lue réveille le cœur.', 'Elle vous rapproche d’Allah et vous élève.', 'Le Coran donne une paix que rien d’autre ne donne.'],
      dua: 'كُلُّ حَرْفٍ يُتْلَى يُحْيِي الْقَلْبَ، وَيُقَرِّبُكَ إِلَى اللَّهِ، وَيَرْفَعُكَ دَرَجَاتٍ. مَنْ ذَاقَ حَلَاوَةَ التِّلَاوَةِ، أَدْرَكَ أَنَّ فِي الْقُرْآنِ سَكِينَةً لَا تُعَادِلُهَا سَكِينَةٌ، وَأَنَّ فِي آيَاتِهِ سِرًّا لَا يُدْرِكُهُ إِلَّا مَنْ خَالَطَتْ أَنْفَاسَهُ أَنْوَارُ الْوَحْيِ.' },
    { t: 'Un peu chaque jour', ico: '📖', fr: ['Mes chères sœurs, gardez votre lecture de chaque jour.', 'Les occupations ne finissent jamais.', 'Prenez un moment pour Allah.', 'Le Coran met la bénédiction dans la vie et dans le temps.'],
      dua: 'حَافِظُوا عَلَى وِرْدِكُمُ الْيَوْمِيِّ يَا حَبِيبَاتُ، فَالدُّنْيَا لَا تَنْتَهِي وَلَا تَنْقَضِي مَشَاغِلُهَا. اِنْتَزِعُوا أَوْقَاتاً مِنْ يَوْمِكُمْ لِطَاعَةِ اللَّهِ وَفَرِّغُوا قُلُوبَكُمْ لِكِتَابِهِ، فَالْقُرْآنُ بَرَكَةٌ لِلْأَعْمَارِ وَالْأَوْقَاتِ.' },
    { t: 'L’invocation', ico: '🤲', fr: ['Qu’Allah nous aide à nous préparer pour l’Au-delà, avec un cœur digne de Le rencontrer.'],
      dua: 'ثَبَّتَكُنَّ اللَّهُ عَلَى الْخَيْرِ، وَنَسْأَلُهُ تَعَالَى أَنْ يُعِينَنَا عَلَى التَّوْفِيقِ لِلِاسْتِعْدَادِ لِلْآخِرَةِ بِقُلُوبٍ تَلِيقُ بِلِقَائِهِ سُبْحَانَهُ.' }
  ] }]
});
