# Contrôle des rythmes, un par un

225 rythmes joués par le vrai moteur, avec les sons livrés : 225 sans défaut. Mesures refaites par `python3 tests/native/rythmes.py`, puis `node --no-warnings tools/listes.mjs`.

Pour chaque rythme, le contrôle vérifie que :

- les quinze sections sonnent, sans saturation ;
- chaque intro mène à une variation, chaque fin s'arrête seule, sur la tonique ;
- après une fin ou un arrêt, le son retombe sous −66 dB, sans souffle ni note restée ;
- les accords successifs sont suivis (Fa, Sol7, Lam, Rém, Si♭ dans les rythmes tonals, trois degrés du maqâm dans les autres), la basse disant la fondamentale ;
- les passages A, B, C, D puis A se font en mesure, relances comprises, sans trou ;
- rien ne sature au tempo le plus lent ni au plus rapide.

Lecture du tableau : **notes** par mesure dans les variations A, B, C et D ; **écart** entre A et B, B et C, C et D (0 % : identiques) ; **tenue**, la plus longue note, en mesures ; **voix** jouées en même temps, au plus. Ces mesures ne disent pas si un rythme est beau : cela se juge à l'écoute.

## Tunisien

| Rythme | Tempos essayés | Notes A, B, C, D | Écarts | Tenue | Voix | Résultat |
| --- | --- | --- | --- | --- | --- | --- |
| Fazzani | 84 à 150 | 16, 30, 31, 35 | 44 %, 16 %, 16 % | 0,25 | 16 | conforme |
| Saadaoui | 60 à 120 | 16, 37, 42, 50 | 53 %, 26 %, 40 % | 0,37 | 10 | conforme |
| Mrabbaa | 80 à 140 | 38, 56, 64, 66 | 35 %, 18 %, 16 % | 0,13 | 14 | conforme |
| Mrabbaa bédoui | 76 à 130 | 12, 25, 29, 44 | 44 %, 16 %, 31 % | 0,25 | 9 | conforme |
| Bounawara | 80 à 140 | 16, 37, 44, 48 | 47 %, 22 %, 27 % | 0,34 | 12 | conforme |
| Alleji | 70 à 130 | 30, 49, 52, 54 | 35 %, 15 %, 14 % | 0,17 | 14 | conforme |
| Mdawer hawzi | 56 à 104 | 15, 28, 32, 37 | 49 %, 24 %, 48 % | 0,45 | 17 | conforme |
| Bouhalla | 66 à 120 | 10, 23, 27, 30 | 44 %, 25 %, 33 % | 0,68 | 10 | conforme |
| Halla | 66 à 120 | 13, 29, 34, 37 | 47 %, 20 %, 28 % | 0,45 | 12 | conforme |
| Ghita | 66 à 124 | 10, 19, 24, 28 | 48 %, 21 %, 27 % | 0,6 | 12 | conforme |
| Souga | 80 à 136 | 7, 18, 26, 38 | 54 %, 26 %, 45 % | 0,34 | 6 | conforme |
| Harbi | 84 à 140 | 12, 26, 30, 48 | 49 %, 27 %, 39 % | 0,25 | 10 | conforme |
| Kerkennien | 80 à 150 | 5, 13, 16, 21 | 59 %, 29 %, 40 % | 0,22 | 8 | conforme |
| Jerd | 130 à 250 | 8, 19, 22, 31 | 44 %, 19 %, 26 % | 0,27 | 10 | conforme |
| Chaabi tunisien moderne | 90 à 140 | 28, 56, 60, 67 | 48 %, 21 %, 19 % | 0,13 | 14 | conforme |
| Msaddar | 40 à 84 | 29, 53, 69, 92 | 45 %, 29 %, 38 % | 0,3 | 13 | conforme |
| Tawq du msaddar | 60 à 120 | 18, 32, 41, 54 | 43 %, 27 %, 41 % | 0,6 | 22 | conforme |
| Btayhi | 44 à 92 | 17, 38, 48, 59 | 51 %, 28 %, 42 % | 0,45 | 13 | conforme |
| Dkhoul barwal | 66 à 120 | 12, 30, 34, 44 | 53 %, 18 %, 45 % | 0,45 | 9 | conforme |
| Barwal | 90 à 170 | 14, 26, 31, 42 | 42 %, 28 %, 43 % | 0,45 | 23 | conforme |
| Draj | 50 à 96 | 16, 42, 48, 61 | 49 %, 23 %, 42 % | 0,3 | 8 | conforme |
| Khafif | 84 à 160 | 24, 52, 69, 90 | 45 %, 26 %, 36 % | 0,3 | 19 | conforme |
| Khatm | 120 à 220 | 12, 20, 22, 30 | 34 %, 22 %, 48 % | 0,6 | 13 | conforme |
| Abyat | 66 à 120 | 13, 27, 32, 50 | 57 %, 26 %, 52 % | 0,25 | 12 | conforme |
| Manoubia | 60 à 116 | 14, 34, 39, 61 | 42 %, 25 %, 49 % | 0,25 | 16 | conforme |
| Mashad | 66 à 120 | 12, 28, 35, 50 | 44 %, 24 %, 26 % | 0,34 | 8 | conforme |
| Stambeli | 80 à 150 | 26, 44, 51, 61 | 27 %, 17 %, 13 % | 0,15 | 9 | conforme |

## Oriental

| Rythme | Tempos essayés | Notes A, B, C, D | Écarts | Tenue | Voix | Résultat |
| --- | --- | --- | --- | --- | --- | --- |
| Maqsum | 70 à 140 | 23, 38, 45, 59 | 35 %, 41 %, 44 % | 0,34 | 15 | conforme |
| Baladi | 70 à 130 | 23, 38, 46, 59 | 31 %, 31 %, 39 % | 0,34 | 15 | conforme |
| Saidi | 80 à 130 | 27, 48, 54, 66 | 36 %, 17 %, 30 % | 0,34 | 13 | conforme |
| Malfouf | 80 à 170 | 13, 22, 27, 36 | 32 %, 32 %, 39 % | 0,68 | 21 | conforme |
| Wahda | 48 à 100 | 17, 37, 50, 57 | 46 %, 31 %, 31 % | 0,45 | 12 | conforme |
| Wahda Kebira | 56 à 104 | 30, 46, 53, 69 | 31 %, 21 %, 33 % | 0,22 | 9 | conforme |
| Masmoudi Kebir | 66 à 130 | 34, 76, 95, 118 | 51 %, 27 %, 29 % | 0,22 | 20 | conforme |
| Masmoudi Saghir | 56 à 100 | 23, 40, 56, 64 | 46 %, 38 %, 35 % | 0,34 | 14 | conforme |
| Ayoub | 76 à 160 | 14, 29, 32, 37 | 49 %, 12 %, 25 % | 0,45 | 20 | conforme |
| Karachi | 80 à 160 | 13, 23, 28, 35 | 43 %, 28 %, 32 % | 0,25 | 16 | conforme |
| Chiftetelli | 56 à 110 | 23, 68, 72, 90 | 60 %, 18 %, 30 % | 0,11 | 10 | conforme |
| Katakofti | 76 à 140 | 21, 40, 44, 56 | 43 %, 18 %, 35 % | 0,45 | 18 | conforme |
| Rumba orientale | 76 à 126 | 18, 32, 39, 56 | 37 %, 23 %, 43 % | 0,45 | 17 | conforme |
| Valse orientale | 90 à 190 | 15, 30, 40, 45 | 35 %, 32 %, 27 % | 0,6 | 16 | conforme |
| Fox et longa | 90 à 190 | 14, 21, 26, 28 | 32 %, 25 %, 24 % | 0,34 | 20 | conforme |
| Jerk | 96 à 160 | 22, 36, 46, 57 | 40 %, 28 %, 35 % | 0,22 | 12 | conforme |
| Samaï thaqil | 120 à 260 | 19, 40, 42, 52 | 48 %, 17 %, 38 % | 0,18 | 11 | conforme |
| Samaï darij | 90 à 180 | 10, 23, 27, 39 | 48 %, 16 %, 40 % | 0,6 | 15 | conforme |
| Yuruk samaï | 60 à 130 | 12, 19, 23, 32 | 40 %, 22 %, 44 % | 0,45 | 13 | conforme |
| Sankin samaï | 60 à 130 | 24, 52, 69, 88 | 45 %, 26 %, 39 % | 0,3 | 17 | conforme |
| Aqsaq | 140 à 320 | 14, 31, 38, 51 | 47 %, 27 %, 36 % | 0,15 | 12 | conforme |
| Jurjina | 160 à 340 | 13, 35, 42, 56 | 52 %, 20 %, 37 % | 0,13 | 9 | conforme |
| Dhikr à trois temps | 66 à 140 | 14, 16, 18, 27 | 13 %, 30 %, 48 % | 0,3 | 7 | conforme |

## Libanais

| Rythme | Tempos essayés | Notes A, B, C, D | Écarts | Tenue | Voix | Résultat |
| --- | --- | --- | --- | --- | --- | --- |
| Dabké nawari | 90 à 160 | 19, 39, 42, 56 | 43 %, 20 %, 24 % | 0,17 | 12 | conforme |
| Dabké à six temps | 90 à 160 | 22, 56, 60, 82 | 60 %, 20 %, 31 % | 0,11 | 15 | conforme |
| Dalouna | 90 à 144 | 30, 54, 59, 62 | 37 %, 15 %, 15 % | 0,17 | 13 | conforme |
| Hawwara | 96 à 150 | 14, 34, 40, 46 | 62 %, 20 %, 17 % | 0,37 | 21 | conforme |
| Dabké baalbakiyé | 96 à 150 | 22, 67, 73, 87 | 67 %, 15 %, 17 % | 0,25 | 22 | conforme |
| Zaffé libanaise | 90 à 140 | 28, 45, 50, 52 | 38 %, 15 %, 31 % | 0,34 | 13 | conforme |
| Dabké moderne | 110 à 160 | 42, 71, 86, 90 | 46 %, 24 %, 24 % | 0,22 | 20 | conforme |
| Maqsum de la chanson libanaise | 76 à 126 | 23, 40, 51, 60 | 42 %, 27 %, 25 % | 0,45 | 17 | conforme |
| Malfouf libanais | 100 à 170 | 18, 37, 47, 49 | 50 %, 26 %, 18 % | 0,32 | 32 | conforme |
| Valse libanaise | 90 à 180 | 15, 28, 38, 44 | 38 %, 32 %, 27 % | 0,6 | 17 | conforme |
| Boléro libanais | 66 à 112 | 20, 36, 46, 54 | 36 %, 29 %, 25 % | 0,45 | 18 | conforme |

## Syrien

| Rythme | Tempos essayés | Notes A, B, C, D | Écarts | Tenue | Voix | Résultat |
| --- | --- | --- | --- | --- | --- | --- |
| Nawari du Cham | 90 à 156 | 34, 45, 50, 55 | 29 %, 16 %, 17 % | 0,13 | 14 | conforme |
| Dabké houranaise | 90 à 144 | 12, 24, 28, 44 | 45 %, 26 %, 39 % | 0,25 | 9 | conforme |
| Joubi de l’Euphrate | 90 à 150 | 26, 46, 61, 70 | 47 %, 24 %, 29 % | 0,11 | 15 | conforme |
| Arada de Damas | 84 à 132 | 24, 33, 40, 54 | 33 %, 21 %, 21 % | 0,22 | 10 | conforme |
| Qudud d’Alep | 70 à 126 | 24, 36, 50, 62 | 28 %, 34 %, 32 % | 0,45 | 19 | conforme |
| Malfouf des qudud | 84 à 150 | 13, 23, 29, 36 | 41 %, 24 %, 45 % | 0,68 | 20 | conforme |
| Wahda alépine | 56 à 104 | 8, 26, 31, 42 | 51 %, 24 %, 42 % | 0,34 | 7 | conforme |
| Mudawwar chami | 70 à 140 | 59, 110, 145, 180 | 46 %, 27 %, 37 % | 0,15 | 18 | conforme |
| Mudawwar halabi | 70 à 140 | 36, 62, 73, 106 | 42 %, 27 %, 49 % | 0,15 | 9 | conforme |
| Dawr hindi | 140 à 300 | 13, 28, 32, 46 | 50 %, 16 %, 40 % | 0,26 | 11 | conforme |
| Nawakht | 60 à 130 | 13, 22, 26, 41 | 38 %, 38 %, 53 % | 0,26 | 6 | conforme |
| Muhajjar | 66 à 130 | 54, 100, 112, 143 | 46 %, 14 %, 44 % | 0,13 | 13 | conforme |
| Murabba | 66 à 130 | 24, 39, 51, 78 | 38 %, 39 %, 58 % | 0,14 | 6 | conforme |
| Rawan halabi | 66 à 130 | 31, 83, 95, 126 | 63 %, 24 %, 34 % | 0,14 | 12 | conforme |
| Mukhammas | 66 à 130 | 61, 112, 124, 158 | 46 %, 17 %, 43 % | 0,11 | 14 | conforme |
| Sitt achar halabi | 66 à 130 | 39, 102, 114, 149 | 62 %, 24 %, 31 % | 0,11 | 18 | conforme |
| Dharafat | 120 à 290 | 20, 50, 54, 75 | 59 %, 15 %, 35 % | 0,14 | 19 | conforme |
| Awis | 120 à 280 | 18, 32, 36, 52 | 40 %, 22 %, 42 % | 0,16 | 8 | conforme |
| Thurayya | 120 à 280 | 13, 25, 34, 42 | 38 %, 27 %, 46 % | 0,36 | 16 | conforme |

## Égyptien

| Rythme | Tempos essayés | Notes A, B, C, D | Écarts | Tenue | Voix | Résultat |
| --- | --- | --- | --- | --- | --- | --- |
| Maqsum égyptien | 80 à 130 | 30, 48, 66, 86 | 35 %, 31 %, 40 % | 0,34 | 24 | conforme |
| Wahda égyptienne (tarab) | 50 à 96 | 19, 34, 38, 48 | 36 %, 23 %, 36 % | 0,45 | 8 | conforme |
| Wahda sunbati | 40 à 90 | 12, 32, 37, 50 | 62 %, 27 %, 49 % | 0,45 | 10 | conforme |
| Boléro égyptien | 70 à 116 | 26, 36, 39, 45 | 30 %, 26 %, 36 % | 0,45 | 14 | conforme |
| Darij masri | 56 à 116 | 19, 32, 43, 54 | 42 %, 22 %, 32 % | 0,3 | 23 | conforme |
| Mudawwar masri | 70 à 140 | 53, 127, 162, 184 | 58 %, 28 %, 25 % | 0,15 | 20 | conforme |
| Baladi égyptien (tet) | 64 à 116 | 25, 32, 46, 59 | 19 %, 35 %, 22 % | 0,34 | 12 | conforme |
| Saidi égyptien | 84 à 136 | 28, 35, 50, 64 | 17 %, 33 %, 19 % | 0,12 | 11 | conforme |
| Fallahi | 90 à 170 | 16, 30, 33, 40 | 42 %, 14 %, 28 % | 0,45 | 20 | conforme |
| Ghawazi | 80 à 140 | 21, 48, 52, 62 | 47 %, 12 %, 25 % | 0,34 | 14 | conforme |
| Zaffa | 70 à 130 | 30, 54, 63, 78 | 46 %, 23 %, 35 % | 0,34 | 15 | conforme |
| Rifaïya | 76 à 150 | 9, 16, 19, 29 | 48 %, 24 %, 48 % | 0,45 | 16 | conforme |
| Bambi | 80 à 150 | 32, 51, 58, 68 | 38 %, 19 %, 28 % | 0,34 | 16 | conforme |
| Jerk nubien | 90 à 140 | 19, 56, 62, 73 | 57 %, 14 %, 14 % | 0,22 | 20 | conforme |
| Chaabi moderne | 90 à 140 | 27, 46, 66, 78 | 36 %, 39 %, 32 % | 0,22 | 18 | conforme |
| Mahragan | 100 à 160 | 22, 40, 49, 68 | 42 %, 24 %, 41 % | 0,22 | 17 | conforme |

## Khaliji

| Rythme | Tempos essayés | Notes A, B, C, D | Écarts | Tenue | Voix | Résultat |
| --- | --- | --- | --- | --- | --- | --- |
| Khaliji | 76 à 150 | 16, 29, 37, 47 | 46 %, 24 %, 37 % | 0,34 | 22 | conforme |
| Khaliji arabi | 76 à 112 | 58, 96, 116, 123 | 46 %, 19 %, 19 % | 0,17 | 39 | conforme |
| Rumba khaliji | 60 à 100 | 48, 86, 100, 110 | 50 %, 15 %, 21 % | 0,12 | 25 | conforme |
| Khaliji moderne | 80 à 130 | 28, 62, 93, 110 | 60 %, 35 %, 27 % | 0,17 | 32 | conforme |
| Chaabi imarati (dodek) | 60 à 96 | 53, 98, 115, 122 | 50 %, 16 %, 18 % | 0,17 | 28 | conforme |
| Charh adani | 48 à 84 | 37, 74, 87, 95 | 51 %, 17 %, 16 % | 0,17 | 35 | conforme |
| Darij khaliji | 50 à 100 | 14, 28, 40, 52 | 51 %, 26 %, 39 % | 0,6 | 17 | conforme |
| Bandari | 100 à 156 | 58, 98, 112, 119 | 43 %, 16 %, 16 % | 0,22 | 28 | conforme |
| Khobayti | 84 à 128 | 40, 54, 67, 76 | 29 %, 20 %, 30 % | 0,22 | 19 | conforme |
| Majrour | 66 à 104 | 16, 34, 38, 50 | 49 %, 20 %, 29 % | 0,25 | 10 | conforme |
| Dana yamani | 48 à 84 | 38, 64, 84, 104 | 44 %, 23 %, 32 % | 0,22 | 15 | conforme |
| Samri najdi | 70 à 112 | 28, 30, 34, 46 | 18 %, 15 %, 18 % | 0,23 | 9 | conforme |
| Ardah janoubiya | 100 à 150 | 25, 38, 42, 53 | 34 %, 18 %, 22 % | 0,22 | 14 | conforme |
| Laïb el Baha | 120 à 170 | 36, 47, 50, 54 | 24 %, 21 %, 20 % | 0,23 | 16 | conforme |
| Rayeh Bicha | 76 à 118 | 15, 28, 32, 43 | 41 %, 25 %, 27 % | 0,23 | 9 | conforme |
| Habachi | 80 à 120 | 44, 78, 92, 103 | 47 %, 18 %, 25 % | 0,22 | 22 | conforme |
| Hasawi | 80 à 140 | 8, 15, 18, 26 | 43 %, 21 %, 28 % | 0,45 | 13 | conforme |
| Sawt chami | 66 à 112 | 16, 34, 62, 69 | 47 %, 41 %, 28 % | 0,34 | 18 | conforme |
| Sawt arabi | 80 à 130 | 18, 43, 85, 94 | 53 %, 44 %, 27 % | 0,23 | 15 | conforme |
| Sawt khayyali | 50 à 90 | 13, 34, 46, 52 | 57 %, 25 %, 43 % | 0,38 | 10 | conforme |
| Samri | 70 à 140 | 15, 36, 39, 47 | 59 %, 32 %, 25 % | 0,15 | 12 | conforme |
| Samri koweïtien | 50 à 96 | 19, 20, 28, 41 | 20 %, 23 %, 20 % | 0,3 | 9 | conforme |
| Samri naggazi | 90 à 136 | 21, 31, 34, 44 | 23 %, 20 %, 16 % | 0,23 | 9 | conforme |
| Samri ancien à dix temps | 80 à 160 | 18, 32, 56, 70 | 44 %, 43 %, 43 % | 0,09 | 9 | conforme |
| Dosari | 140 à 210 | 18, 27, 37, 50 | 22 %, 29 %, 20 % | 0,23 | 18 | conforme |
| Ardah koweïtienne | 46 à 86 | 11, 26, 29, 39 | 50 %, 18 %, 22 % | 0,45 | 11 | conforme |
| Ardah barriya | 48 à 84 | 14, 24, 26, 35 | 41 %, 15 %, 26 % | 0,45 | 9 | conforme |
| Ardah bahriya | 48 à 84 | 11, 17, 20, 32 | 26 %, 24 %, 34 % | 0,45 | 13 | conforme |
| Qadri bahri | 50 à 88 | 17, 26, 30, 50 | 33 %, 24 %, 39 % | 0,25 | 11 | conforme |
| Qadri rifaï | 64 à 108 | 17, 27, 32, 44 | 43 %, 26 %, 42 % | 0,34 | 7 | conforme |
| Hadadi moukhalef | 80 à 130 | 24, 30, 53, 67 | 17 %, 41 %, 28 % | 0,22 | 16 | conforme |
| Khamari | 76 à 132 | 9, 16, 18, 28 | 59 %, 31 %, 36 % | 0,45 | 11 | conforme |
| Farissah | 56 à 100 | 10, 20, 24, 35 | 45 %, 19 %, 31 % | 0,45 | 9 | conforme |
| Besta | 80 à 124 | 31, 49, 62, 76 | 34 %, 22 %, 37 % | 0,34 | 21 | conforme |
| Achouri | 50 à 88 | 16, 19, 25, 37 | 13 %, 40 %, 37 % | 0,45 | 14 | conforme |
| Ardah qatarie | 42 à 76 | 23, 29, 31, 38 | 20 %, 12 %, 20 % | 0,45 | 10 | conforme |
| Janoubi | 84 à 136 | 12, 24, 28, 37 | 29 %, 26 %, 30 % | 0,23 | 7 | conforme |
| Ayyala bahriya | 80 à 124 | 23, 30, 32, 42 | 23 %, 19 %, 24 % | 0,22 | 9 | conforme |
| Ayyala barriya | 84 à 136 | 23, 34, 46, 62 | 20 %, 27 %, 35 % | 0,15 | 10 | conforme |
| Habban | 60 à 100 | 19, 27, 31, 48 | 41 %, 14 %, 31 % | 0,22 | 11 | conforme |
| Liwa | 72 à 116 | 36, 38, 51, 74 | 18 %, 23 %, 26 % | 0,23 | 17 | conforme |
| Liwa à six croches | 70 à 116 | 24, 30, 35, 40 | 24 %, 13 %, 15 % | 0,45 | 14 | conforme |
| Razha | 90 à 136 | 32, 34, 42, 60 | 14 %, 21 %, 26 % | 0,23 | 14 | conforme |
| Mdima | 100 à 150 | 29, 36, 46, 52 | 20 %, 24 %, 19 % | 0,23 | 11 | conforme |
| Adani | 80 à 130 | 28, 66, 82, 91 | 56 %, 21 %, 27 % | 0,22 | 32 | conforme |
| Sanaani | 80 à 136 | 12, 30, 34, 46 | 51 %, 21 %, 27 % | 0,25 | 10 | conforme |
| Yamani | 76 à 126 | 16, 35, 51, 67 | 48 %, 29 %, 41 % | 0,34 | 16 | conforme |
| Dan | 60 à 108 | 10, 20, 24, 36 | 38 %, 27 %, 54 % | 0,34 | 6 | conforme |

## Libyen

| Rythme | Tempos essayés | Notes A, B, C, D | Écarts | Tenue | Voix | Résultat |
| --- | --- | --- | --- | --- | --- | --- |
| Chaabi libyen | 84 à 150 | 14, 28, 30, 34 | 47 %, 20 %, 31 % | 0,25 | 14 | conforme |
| Marskawi | 70 à 120 | 16, 58, 63, 75 | 70 %, 15 %, 20 % | 0,22 | 25 | conforme |
| Danse tripolitaine | 90 à 150 | 12, 32, 36, 48 | 57 %, 18 %, 40 % | 0,34 | 10 | conforme |
| Reggae libyen | 64 à 110 | 14, 35, 50, 58 | 56 %, 38 %, 19 % | 0,34 | 13 | conforme |
| Tripolitain ancien | 60 à 110 | 22, 26, 30, 40 | 14 %, 26 %, 40 % | 0,45 | 9 | conforme |
| Malouf libyen : mrabba’ | 70 à 140 | 14, 34, 38, 51 | 59 %, 23 %, 47 % | 0,3 | 18 | conforme |
| Malouf libyen : alaji | 80 à 150 | 10, 22, 24, 27 | 45 %, 28 %, 36 % | 0,45 | 13 | conforme |

## Algérien

| Rythme | Tempos essayés | Notes A, B, C, D | Écarts | Tenue | Voix | Résultat |
| --- | --- | --- | --- | --- | --- | --- |
| Raï | 78 à 126 | 38, 64, 69, 84 | 41 %, 26 %, 39 % | 0,36 | 19 | conforme |
| Raï de Témouchent | 88 à 150 | 23, 50, 56, 63 | 54 %, 28 %, 36 % | 0,3 | 20 | conforme |
| Chaâbi algérois | 56 à 112 | 21, 39, 54, 74 | 46 %, 60 %, 55 % | 0,34 | 15 | conforme |
| Berouali | 92 à 160 | 18, 34, 43, 54 | 49 %, 32 %, 28 % | 0,3 | 23 | conforme |
| Alaoui | 72 à 124 | 10, 18, 24, 32 | 44 %, 50 %, 45 % | 0,34 | 12 | conforme |
| Kabyle | 84 à 150 | 44, 61, 84, 97 | 28 %, 41 %, 24 % | 0,17 | 23 | conforme |

## Marocain

| Rythme | Tempos essayés | Notes A, B, C, D | Écarts | Tenue | Voix | Résultat |
| --- | --- | --- | --- | --- | --- | --- |
| Chaâbi marocain | 84 à 176 | 18, 40, 51, 69 | 55 %, 32 %, 35 % | 0,3 | 27 | conforme |
| Chaâbi haddari | 76 à 140 | 13, 25, 36, 58 | 43 %, 46 %, 54 % | 0,22 | 20 | conforme |
| Aïta marsaouia | 120 à 230 | 20, 30, 43, 62 | 33 %, 50 %, 51 % | 0,27 | 12 | conforme |
| Aïta, partie vive | 96 à 180 | 19, 31, 43, 57 | 46 %, 44 %, 43 % | 0,15 | 14 | conforme |
| Gnawa | 76 à 150 | 10, 18, 28, 37 | 63 %, 49 %, 29 % | 0,3 | 12 | conforme |
| Reggada | 88 à 150 | 17, 36, 48, 67 | 53 %, 45 %, 36 % | 0,3 | 19 | conforme |
| Ahidous | 92 à 150 | 12, 24, 32, 53 | 50 %, 38 %, 38 % | 0,15 | 13 | conforme |

## Occidental

| Rythme | Tempos essayés | Notes A, B, C, D | Écarts | Tenue | Voix | Résultat |
| --- | --- | --- | --- | --- | --- | --- |
| Pop guitare étouffée | 84 à 150 | 29, 42, 46, 70 | 52 %, 24 %, 59 % | 0,06 | 17 | conforme |
| Pop à huit temps | 84 à 150 | 31, 61, 73, 90 | 49 %, 32 %, 43 % | 0,24 | 35 | conforme |
| Pop en doubles croches | 66 à 116 | 39, 47, 52, 68 | 24 %, 27 %, 25 % | 0,47 | 14 | conforme |
| Pop acoustique | 76 à 140 | 34, 60, 70, 93 | 53 %, 17 %, 27 % | 0,45 | 22 | conforme |
| Rock | 96 à 180 | 45, 58, 65, 41 | 22 %, 44 %, 74 % | 0,36 | 34 | conforme |
| Rock’n’roll | 120 à 210 | 30, 55, 58, 74 | 54 %, 14 %, 36 % | 0,23 | 35 | conforme |
| Ballade rock | 56 à 92 | 24, 24, 32, 42 | 15 %, 63 %, 61 % | 0,45 | 19 | conforme |
| Slow rock | 46 à 92 | 56, 68, 76, 74 | 18 %, 25 %, 31 % | 0,45 | 22 | conforme |
| Slow à l’italienne | 48 à 84 | 18, 50, 64, 66 | 64 %, 53 %, 14 % | 0,45 | 19 | conforme |
| Ballade au piano | 52 à 88 | 24, 31, 34, 41 | 23 %, 35 %, 55 % | 0,45 | 19 | conforme |
| Ballade en six-huit | 38 à 76 | 10, 22, 27, 36 | 55 %, 37 %, 43 % | 0,47 | 20 | conforme |
| Disco | 104 à 136 | 38, 76, 80, 101 | 50 %, 17 %, 34 % | 0,59 | 18 | conforme |
| Danse des années 80 | 108 à 140 | 38, 52, 58, 70 | 27 %, 26 %, 50 % | 0,06 | 15 | conforme |
| Funk | 84 à 124 | 52, 77, 82, 100 | 41 %, 22 %, 30 % | 0,06 | 20 | conforme |
| Soul | 92 à 136 | 34, 54, 58, 80 | 38 %, 33 %, 35 % | 0,17 | 20 | conforme |
| Jazz en trio | 96 à 220 | 16, 22, 27, 37 | 47 %, 37 %, 46 % | 0,23 | 33 | conforme |
| Ballade jazz aux balais | 48 à 92 | 10, 20, 37, 47 | 52 %, 54 %, 30 % | 0,45 | 18 | conforme |
| Valse jazz | 110 à 210 | 12, 18, 28, 37 | 64 %, 39 %, 31 % | 0,3 | 28 | conforme |
| Swing de grand orchestre | 120 à 220 | 32, 38, 40, 46 | 37 %, 34 %, 23 % | 0,23 | 18 | conforme |
| Swing manouche | 140 à 250 | 22, 42, 46, 58 | 48 %, 35 %, 38 % | 0,45 | 21 | conforme |
| Boogie | 110 à 200 | 23, 40, 43, 56 | 29 %, 13 %, 51 % | 0,08 | 38 | conforme |
| Country | 84 à 140 | 40, 56, 62, 78 | 32 %, 20 %, 48 % | 0,23 | 21 | conforme |
| Valse country | 84 à 150 | 16, 26, 33, 42 | 45 %, 23 %, 33 % | 0,3 | 13 | conforme |
| Reggae | 60 à 96 | 20, 41, 44, 56 | 58 %, 29 %, 32 % | 0,23 | 12 | conforme |
| Ska | 120 à 180 | 26, 38, 44, 48 | 38 %, 34 %, 15 % | 0,23 | 14 | conforme |
| Valse viennoise | 130 à 200 | 10, 16, 17, 20 | 50 %, 22 %, 32 % | 0,3 | 12 | conforme |
| Valse lente | 72 à 110 | 10, 22, 23, 26 | 50 %, 19 %, 24 % | 0,6 | 14 | conforme |
| Valse musette | 140 à 230 | 11, 18, 20, 26 | 40 %, 29 %, 49 % | 0,3 | 13 | conforme |
| Tango argentin | 104 à 138 | 28, 32, 34, 40 | 45 %, 19 %, 39 % | 0,22 | 10 | conforme |
| Tango habanera | 96 à 140 | 22, 34, 36, 46 | 35 %, 33 %, 40 % | 0,34 | 15 | conforme |
| Marche | 96 à 132 | 16, 18, 21, 27 | 38 %, 32 %, 27 % | 0,12 | 12 | conforme |
| Marche en six-huit | 92 à 128 | 14, 19, 21, 25 | 44 %, 26 %, 27 % | 0,16 | 12 | conforme |

## Latin

| Rythme | Tempos essayés | Notes A, B, C, D | Écarts | Tenue | Voix | Résultat |
| --- | --- | --- | --- | --- | --- | --- |
| Bossa nova | 96 à 168 | 24, 40, 50, 54 | 30 %, 35 %, 31 % | 0,34 | 34 | conforme |
| Bossa moderne | 72 à 126 | 33, 49, 55, 78 | 33 %, 27 %, 37 % | 0,22 | 14 | conforme |
| Samba | 84 à 140 | 59, 98, 140, 154 | 40 %, 40 %, 15 % | 0,17 | 42 | conforme |
| Batucada | 100 à 150 | 35, 90, 101, 109 | 61 %, 23 %, 19 % | 0,23 | 31 | conforme |
| Salsa | 150 à 220 | 30, 42, 50, 56 | 28 %, 32 %, 35 % | 0,34 | 20 | conforme |
| Son cubain | 120 à 190 | 18, 38, 48, 54 | 52 %, 31 %, 29 % | 0,34 | 17 | conforme |
| Cha-cha-cha | 104 à 136 | 24, 34, 50, 55 | 29 %, 39 %, 28 % | 0,34 | 14 | conforme |
| Rumba boléro | 72 à 124 | 27, 40, 60, 70 | 32 %, 39 %, 28 % | 0,39 | 18 | conforme |
| Merengue | 112 à 160 | 41, 55, 65, 81 | 25 %, 34 %, 25 % | 0,22 | 20 | conforme |
| Bachata | 104 à 144 | 37, 51, 54, 67 | 27 %, 19 %, 40 % | 0,11 | 14 | conforme |
| Cumbia | 76 à 116 | 17, 24, 35, 43 | 29 %, 51 %, 38 % | 0,45 | 11 | conforme |
| Béguine | 92 à 136 | 31, 45, 48, 52 | 31 %, 26 %, 33 % | 0,45 | 15 | conforme |
| Zouk love | 72 à 104 | 26, 57, 64, 83 | 54 %, 26 %, 38 % | 0,59 | 18 | conforme |
| Zouk béton | 108 à 144 | 28, 76, 82, 96 | 63 %, 28 %, 30 % | 0,06 | 18 | conforme |
| Pop latine | 80 à 126 | 26, 43, 88, 96 | 47 %, 64 %, 39 % | 0,24 | 25 | conforme |
| Latin urbain | 80 à 108 | 17, 43, 47, 68 | 60 %, 29 %, 47 % | 0,34 | 11 | conforme |
| Rumba gitane | 92 à 136 | 52, 79, 88, 123 | 34 %, 22 %, 36 % | 0,17 | 22 | conforme |

## Fête et mariage

| Rythme | Tempos essayés | Notes A, B, C, D | Écarts | Tenue | Voix | Résultat |
| --- | --- | --- | --- | --- | --- | --- |
| Mariage tunisien | 104 à 156 | 20, 45, 58, 76 | 56 %, 40 %, 34 % | 0,06 | 14 | conforme |
| Mariage oriental | 96 à 140 | 21, 47, 55, 72 | 55 %, 32 %, 28 % | 0,34 | 19 | conforme |
| Dakka marrakchia | 84 à 170 | 14, 25, 39, 56 | 44 %, 48 %, 35 % | 0,3 | 21 | conforme |
| Fête | 116 à 140 | 28, 52, 60, 72 | 46 %, 36 %, 32 % | 0,06 | 17 | conforme |
| Polka | 100 à 144 | 12, 23, 26, 31 | 48 %, 28 %, 62 % | 0,06 | 16 | conforme |
| Mazurka | 96 à 156 | 10, 14, 16, 26 | 31 %, 30 %, 61 % | 0,3 | 18 | conforme |
| Tarentelle | 120 à 180 | 24, 32, 40, 48 | 25 %, 38 %, 40 % | 0,3 | 18 | conforme |
| Farandole | 104 à 150 | 14, 30, 32, 40 | 53 %, 32 %, 32 % | 0,45 | 14 | conforme |
| Sirtaki | 72 à 180 | 14, 28, 40, 47 | 86 %, 48 %, 42 % | 0,23 | 13 | conforme |
| Danse des Balkans | 260 à 460 | 20, 36, 39, 47 | 44 %, 29 %, 49 % | 0,26 | 19 | conforme |
| Paso doble | 104 à 132 | 16, 43, 48, 54 | 63 %, 22 %, 34 % | 0,06 | 22 | conforme |
| Twist | 140 à 180 | 40, 52, 58, 66 | 23 %, 27 %, 45 % | 0,06 | 34 | conforme |
