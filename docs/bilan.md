# Bilan par phase

Ce bilan distingue ce qui fonctionne, ce qui a été mesuré et ce que personne n'a encore vérifié. Trois contrôles manquent : un vrai iPhone depuis la version 3.0, un vrai clavier MIDI, et l'oreille d'un musicien.

## Version 3.1, 27 décembre 2026

Demande : les rythmes tunisiens ne ressemblaient à rien, les familles marocaine et algérienne n'avaient pas à être là, et les sources étaient à vérifier.

Défauts trouvés à l'examen :

- le fazzani, le saadaoui, le btayhi, le barwal, le khatm et le khafif portaient la bonne mesure mais des frappes placées par supposition ; le fazzani tournait en plus à deux temps et trop lentement ;
- une batterie, des phrases et des frappes légères presque aussi fortes que les autres couvraient la mesure de base ;
- la darbouka tunisienne était un doumbek d'aluminium à peine baissé.

Fait :

- familles marocaine et algérienne retirées ;
- 23 rythmes tunisiens réécrits d'après des notations tunisiennes : partitions et démonstrations de Nasreddine Chebli, études de Hatem Lammous, Rochdi Toumi et Fethi Zghonda, mesures de Richard Jankowsky pour le stambeli ;
- darbouka, bendir, tabl, tar, naqqarat et mains ont chacun leur ligne, sans batterie ; la variation A joue la mesure de base telle qu'elle est notée ;
- darbouka tunisienne réaccordée sur les démonstrations de Chebli, frappe claquée ajoutée à la darbouka et au bendir, frappes légères ramenées onze décibels sous les fortes dans tous les rythmes arabes ;
- 107 autres rythmes arabes relus sur leur notation : rumba, aqsaq, fallahi, jerk, les deux mudawwar, sitt achar, boléro égyptien, zaffa des mariages, dodek et bandari corrigés, 25 rythmes sans notation vérifiable retirés, ainsi que le masmoudi saghir, qui doublait le baladi ;
- quatre rythmes du Golfe (ardah barriya, ardah qatarie, ayyala bahriya, achouri) avaient perdu leur ligne principale, effacée par une ligne d'accompagnement du même tambour : elle est revenue, et un essai le vérifie désormais pour tous ;
- la fiche de chaque rythme arabe nomme ses sources et y renvoie.

Contrôlé : les frappes fortes de chaque rythme tunisien comparées une à une à la notation (`tests/web/musique.test.mjs`) ; les percussions rendues par le moteur comparées aux démonstrations enregistrées, tak par tak, avec une corrélation de 0,76 à 0,92 pour neuf rythmes sur onze (barwal 0,70, ghita 0,58, où la démonstration traîne un peu derrière la mesure) ; le fazzani comparé à un enregistrement de fête, frappes aux mêmes places et claqué le plus fort au même endroit ; les 190 rythmes contrôlés un par un, sans défaut.

Limite : le jerbi, le khafif et la souga tunisiens, ainsi que la plupart des rythmes libyens, attendent une notation ou un enregistrement. L'oreille d'un musicien reste le dernier juge.

## Version 3.0, 27 décembre 2026

Demande : reconstruire le son et les rythmes au niveau d'un arrangeur du commerce, sans nappe ni bruit ajouté.

Origine des sons artificiels, trouvée à l'examen : une nappe de cordes tenue dans chaque variation, un bourdon permanent, un son de synthèse posé d'office à la main gauche, une salle de concert de 2,2 secondes sur tout, des instruments orientaux calculés, une batterie, une basse et une guitare de FluidR3, et des phrases de violon tirées au hasard par une seule recette commune à tous les rythmes.

Fait :

- 51 banques d'instruments enregistrés et libres de droits : cinq batteries à plusieurs micros, percussions orientales et latines, cinq basses, sept guitares, pianos, archets, vents, cuivres, plectres ;
- plus aucune nappe ni aucun bourdon dans les rythmes, réverbération courte, silence complet après la dernière note ;
- 225 rythmes : 74 nouveaux (algériens, marocains, occidentaux, latins, fête), les 151 arabes réorchestrés avec 49 formations différentes ;
- trois intros, quatre relances et trois fins par rythme, suites d'accords, 22 types d'accord reconnus, voix de guitare, basse sur la fondamentale à chaque changement ;
- écran : intros, fins, break, Sync Start, Tap Tempo, volume de chaque section, son assorti au rythme.

Comparaison avec la vidéo fournie (rythme « Muted Guitar Pop », 116 par minute) : le rythme « Pop guitare étouffée » a la même répartition à 2 dB près sous 500 Hz et de 2 à 8 kHz, 3 à 5 dB d'écart ailleurs, une dynamique voisine (19 dB contre 17) et un silence plus net entre les notes. Ni ses sons ni son rythme n'ont été copiés.

Contrôlé, rythme par rythme, avec le vrai moteur (`tests/native/rythmes.py`) : les quinze sections sonnent, les intros mènent à la variation, les fins s'arrêtent seules sur la tonique puis dans le silence (moins de −66 dB), les quatre variations diffèrent d'au moins 18 % de leurs notes de l'une à l'autre, 47 % en médiane, cinq accords successifs sont suivis, aucun trou pendant les changements, aucune saturation aux tempos extrêmes, aucune note tenue plus de 0,7 mesure. Aucune paire de rythmes ne dépasse 0,71 de ressemblance sur 1. Le détail, rythme par rythme, est dans [controle-rythmes.md](controle-rythmes.md).

Limite : la mesure ne remplace pas l'oreille. L'oud, le buzuq, le saz, le mizmar, la ghaita, le mezoued et le guembri restent des instruments voisins rapprochés, pas des prises d'origine.

## Version 2.0, 27 décembre 2026

Rythmes : six familles dans l'ordre demandé, puis la Libye. 151 rythmes et 63 variantes, chacun avec son nom arabe, sa mesure, ses frappes affichées et son écoute. La famille algérienne est retirée.

Répertoire : six artistes, 83 chansons, classées par artiste, style, rythme et maqâm. 78 ont un extrait officiel de 30 secondes. 51 maqâms, 8 rythmes et 36 ouvertures sont relevés dans des sources publiées, surtout les partitions d'Arabic Music Library. Chacune a son plan, ses rythmes et un accompagnement original qui s'ouvre dans l'éditeur.

Orgue : un seul écran de jeu, trois réglages (rythme, son, maqâm), un tempo, Lecture, Pause et Arrêt. Les fonctions avancées sont dans Plus. Disposition propre au téléphone droit, au téléphone couché et à l'ordinateur.

Contrôlé : les 151 rythmes, les 63 variantes et les 83 chansons lancés un par un dans la page, avec mesure du son ; 90 commandes essayées de bout en bout, téléphone et ordinateur ; tous les accompagnements rendus par le moteur, toutes les notes dans leur maqâm.

Limite : l'oreille d'un musicien reste nécessaire pour les rythmes « à valider » et les fiches « proposées ».

## Version 1.1, 26 décembre 2026

Défaut signalé : aucun son dans l'aperçu ouvert sur un iPhone.

Cause trouvée : le bouton Silence du téléphone. MyOrgue demandait à iOS de l'ignorer, mais Safari ne tient pas compte de cette demande dans une page encadrée. Sur l'iPhone simulé, le moteur de la version 1.0 jouait bien et iOS rangeait le son dans la catégorie « ambiance », celle que le bouton Silence coupe.

Correction : une boucle silencieuse fait passer la page pour un lecteur de musique. Le même essai montre ensuite la catégorie « lecture », que le bouton ne coupe pas.

Ajouté avec cette correction :

- le son part au premier toucher, il n'y a plus de bouton Allumer ;
- page d'installation dans Safari, avec les mots du téléphone ;
- sons rangés dans l'iPhone au premier lancement, nouvelle version annoncée ;
- accompagnement qui continue écran verrouillé, à partir d'iOS 18.4 ;
- contrôle du son dans les réglages.

Contrôlé dans Safari sur un iPhone simulé (iOS 26.5, en français) : premier toucher, rythme, installation en suivant les étapes affichées, plein écran, écran verrouillé, puis réouverture sans réseau.

Contrôlé ensuite sur la page en ligne, avec le même iPhone simulé : installation jusqu'à l'icône, première note, rythme, contrôle du son dans les réglages, sons rangés dans l'appareil. Ce contrôle repart après chaque publication.

Limite : un iPhone simulé n'a pas de bouton Silence. La catégorie audio posée par iOS est relue, l'effet du bouton reste à confirmer sur un vrai téléphone.

## 1. Architecture et interface

Terminé : moteur séparé de l'écran, quatre pages, portrait et paysage, petits iPhone, grands iPhone et iPad. Chaque bouton agit sur le moteur.

Contrôlé : parcours automatique de l'application dans un navigateur, avec plusieurs doigts posés en même temps. Captures relues à cinq tailles d'écran et sur un iPhone simulé.

## 2. Clavier et moteur audio

Terminé : 61 touches, polyphonie de 112 voix, vélocité, pitch bend, modulation, sustain, transposition, octave, quatre voix superposables, partage, effets, égaliseur, limiteur.

Contrôlé : la 440 juste à moins d'un demi-cent, 60 notes tenues sans saturation, environ 2 % d'un coeur de l'ordinateur d'essai, silence complet après relâchement.

Limite : les iPhone récents ne mesurent pas la force du doigt. La vélocité dépend de l'endroit touché, ou du clavier MIDI branché.

## 3. Sons orientaux

Terminé : 39 voix, dont tous les instruments demandés, plus huit orgues orientaux. Import de banques SoundFont.

Contrôlé : justesse de chaque son sur sa tessiture, niveaux égalisés, spectres relus.

Limite : oud, qanun, buzuq, saz, nay, ney, mizmar et zurna sont modélisés. Leur réalisme reste à juger à l'oreille.

## 4. Rythmes et arrangeur

Terminé : 151 rythmes et 63 variantes, avec intro, variations A à D, relance, break, fin, pause et départ à la première touche.

Contrôlé : changements de variation en mesure et sans trou, toutes les sections de tous les rythmes jouées par le moteur, percussions équilibrées par la mesure.

Limite : dix rythmes sont des versions d'auteur et quinze ont des frappes reconstituées. Voir [rythmes.md](rythmes.md).

## 5. Maqâms et quarts de ton

Terminé : 21 maqâms, tonique libre, trois systèmes, réglage au cent, douze boutons de quart de ton, accordages enregistrés.

Contrôlé : un quart de ton abaisse la note de 50 cents, à 0,3 cent près. L'accompagnement suit, y compris quand on coupe un quart de ton pendant le jeu.

## 6. Mode Oud

Terminé : cinq intensités, trois niveaux de percussions, bourdon, choix des instruments, parcours modifiable, évolution automatique, suivi des accords, introduction et fin.

Contrôlé : parcours, bourdon et percussions légères vérifiés par le moteur.

Limite : la reconnaissance d'accords lit le clavier, pas le son de l'oud au micro.

## 7. Bibliothèque et import

Terminé : 107 accompagnements originaux, éditeur de morceaux avec modulations, import MIDI avec choix des instruments et quarts de ton, import audio avec boucle.

Contrôlé : tous les accompagnements joués par le moteur, toutes les notes dans leur maqâm. Un fichier MIDI et un fichier audio importés puis joués.

Limite : aucun enregistrement existant n'est fourni. L'original s'écoute par l'extrait officiel d'Apple, avec une connexion.

## 8. Mixage, enregistrement, export

Terminé : dix pistes et quatre voix avec volume, coupure, solo, panoramique, égaliseur et envois d'effets. Prises en WAV et en MIDI, export d'un rythme ou d'un morceau, éditeur de rythmes, projets, sauvegarde complète.

Contrôlé : une prise relue contient bien le son joué, un fichier MIDI exporté se relit avec ses quarts de ton.

Limite : le MIDI ne sait pas donner deux écarts différents à deux notes tenues sur le même canal.

## 9. iPhone

Terminé : version Safari installable sur l'écran d'accueil et utilisable sans connexion ; application native avec claviers MIDI en USB et en Bluetooth, arrière-plan, interruptions et changement de sortie audio.

Contrôlé sur un iPhone simulé : la version Safari s'installe, joue, continue écran verrouillé et rouvre sans réseau ; l'application native s'allume, joue, enregistre et exporte.

Limite : l'application native n'a été installée sur aucun vrai téléphone. Le retard réel, le Bluetooth MIDI et le comportement pendant un appel restent à vérifier.
