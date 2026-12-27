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
| Fazzani | 84 à 150 | 14, 30, 33, 35 | 58 %, 24 %, 29 % | 0,25 | 16 | conforme |
| Saadaoui | 60 à 120 | 15, 37, 61, 50 | 59 %, 64 %, 65 % | 0,37 | 10 | conforme |
| Mrabbaa | 80 à 140 | 37, 58, 77, 76 | 36 %, 46 %, 32 % | 0,13 | 15 | conforme |
| Mrabbaa bédoui | 76 à 130 | 12, 25, 31, 44 | 54 %, 54 %, 57 % | 0,25 | 9 | conforme |
| Bounawara | 80 à 140 | 14, 37, 42, 48 | 61 %, 60 %, 54 % | 0,34 | 12 | conforme |
| Alleji | 70 à 130 | 28, 49, 48, 60 | 43 %, 49 %, 45 % | 0,17 | 14 | conforme |
| Mdawer hawzi | 56 à 104 | 14, 29, 36, 37 | 51 %, 43 %, 53 % | 0,45 | 17 | conforme |
| Bouhalla | 66 à 120 | 9, 23, 33, 30 | 61 %, 64 %, 60 % | 0,68 | 10 | conforme |
| Halla | 66 à 120 | 11, 29, 34, 37 | 62 %, 62 %, 57 % | 0,45 | 11 | conforme |
| Ghita | 66 à 124 | 10, 19, 22, 28 | 51 %, 26 %, 28 % | 0,6 | 12 | conforme |
| Souga | 80 à 136 | 7, 18, 25, 38 | 62 %, 45 %, 51 % | 0,34 | 6 | conforme |
| Harbi | 84 à 140 | 12, 26, 32, 48 | 55 %, 49 %, 58 % | 0,25 | 10 | conforme |
| Kerkennien | 80 à 150 | 5, 13, 16, 21 | 59 %, 30 %, 43 % | 0,22 | 8 | conforme |
| Jerd | 130 à 250 | 6, 19, 20, 31 | 68 %, 51 %, 45 % | 0,27 | 10 | conforme |
| Chaabi tunisien moderne | 90 à 140 | 28, 56, 60, 67 | 53 %, 22 %, 24 % | 0,13 | 14 | conforme |
| Msaddar | 40 à 84 | 29, 53, 78, 92 | 45 %, 66 %, 63 % | 0,3 | 13 | conforme |
| Tawq du msaddar | 60 à 120 | 18, 32, 43, 54 | 45 %, 62 %, 61 % | 0,6 | 22 | conforme |
| Btayhi | 44 à 92 | 17, 38, 56, 59 | 55 %, 61 %, 60 % | 0,45 | 13 | conforme |
| Dkhoul barwal | 66 à 120 | 11, 30, 37, 44 | 63 %, 47 %, 60 % | 0,45 | 9 | conforme |
| Barwal | 90 à 170 | 14, 26, 36, 42 | 45 %, 54 %, 55 % | 0,45 | 23 | conforme |
| Draj | 50 à 96 | 14, 42, 51, 61 | 66 %, 53 %, 59 % | 0,3 | 8 | conforme |
| Khafif | 84 à 160 | 24, 52, 73, 90 | 53 %, 69 %, 61 % | 0,3 | 19 | conforme |
| Khatm | 120 à 220 | 12, 20, 26, 30 | 43 %, 36 %, 56 % | 0,6 | 13 | conforme |
| Abyat | 66 à 120 | 13, 29, 34, 50 | 55 %, 43 %, 52 % | 0,25 | 12 | conforme |
| Manoubia | 60 à 116 | 14, 34, 38, 61 | 58 %, 54 %, 62 % | 0,25 | 16 | conforme |
| Mashad | 66 à 120 | 8, 28, 32, 50 | 70 %, 52 %, 47 % | 0,34 | 8 | conforme |
| Stambeli | 80 à 150 | 26, 44, 48, 65 | 27 %, 39 %, 25 % | 0,15 | 10 | conforme |

## Oriental

| Rythme | Tempos essayés | Notes A, B, C, D | Écarts | Tenue | Voix | Résultat |
| --- | --- | --- | --- | --- | --- | --- |
| Maqsum | 70 à 140 | 22, 38, 48, 59 | 42 %, 53 %, 48 % | 0,34 | 15 | conforme |
| Baladi | 70 à 130 | 22, 38, 52, 59 | 41 %, 48 %, 50 % | 0,34 | 15 | conforme |
| Saidi | 80 à 130 | 25, 48, 48, 66 | 47 %, 39 %, 47 % | 0,34 | 13 | conforme |
| Malfouf | 80 à 170 | 12, 22, 27, 36 | 46 %, 50 %, 54 % | 0,68 | 21 | conforme |
| Wahda | 48 à 100 | 15, 37, 50, 57 | 59 %, 62 %, 53 % | 0,45 | 12 | conforme |
| Wahda Kebira | 56 à 104 | 30, 46, 56, 69 | 38 %, 28 %, 39 % | 0,22 | 9 | conforme |
| Masmoudi Kebir | 66 à 130 | 31, 76, 106, 118 | 59 %, 63 %, 59 % | 0,22 | 20 | conforme |
| Masmoudi Saghir | 56 à 100 | 21, 40, 56, 64 | 47 %, 56 %, 45 % | 0,34 | 14 | conforme |
| Ayoub | 76 à 160 | 13, 29, 32, 37 | 56 %, 30 %, 40 % | 0,45 | 20 | conforme |
| Karachi | 80 à 160 | 12, 23, 28, 35 | 48 %, 57 %, 60 % | 0,25 | 16 | conforme |
| Chiftetelli | 56 à 110 | 22, 68, 62, 90 | 67 %, 61 %, 62 % | 0,11 | 10 | conforme |
| Katakofti | 76 à 140 | 20, 40, 48, 56 | 49 %, 58 %, 62 % | 0,45 | 18 | conforme |
| Rumba orientale | 76 à 126 | 18, 32, 52, 56 | 44 %, 68 %, 73 % | 0,45 | 17 | conforme |
| Valse orientale | 90 à 190 | 15, 30, 38, 45 | 51 %, 73 %, 59 % | 0,6 | 16 | conforme |
| Fox et longa | 90 à 190 | 12, 22, 28, 28 | 45 %, 40 %, 29 % | 0,34 | 20 | conforme |
| Jerk | 96 à 160 | 20, 36, 50, 57 | 53 %, 67 %, 73 % | 0,22 | 12 | conforme |
| Samaï thaqil | 120 à 260 | 19, 40, 45, 52 | 52 %, 38 %, 51 % | 0,18 | 11 | conforme |
| Samaï darij | 90 à 180 | 7, 23, 28, 39 | 70 %, 50 %, 55 % | 0,6 | 15 | conforme |
| Yuruk samaï | 60 à 130 | 10, 19, 22, 32 | 45 %, 48 %, 60 % | 0,45 | 13 | conforme |
| Sankin samaï | 60 à 130 | 24, 52, 73, 88 | 53 %, 69 %, 64 % | 0,3 | 17 | conforme |
| Aqsaq | 140 à 320 | 12, 31, 40, 51 | 60 %, 63 %, 62 % | 0,15 | 12 | conforme |
| Jurjina | 160 à 340 | 12, 35, 47, 56 | 67 %, 55 %, 54 % | 0,13 | 9 | conforme |
| Dhikr à trois temps | 66 à 140 | 12, 16, 17, 27 | 21 %, 40 %, 55 % | 0,3 | 7 | conforme |

## Libanais

| Rythme | Tempos essayés | Notes A, B, C, D | Écarts | Tenue | Voix | Résultat |
| --- | --- | --- | --- | --- | --- | --- |
| Dabké nawari | 90 à 160 | 18, 39, 44, 56 | 54 %, 53 %, 57 % | 0,17 | 12 | conforme |
| Dabké à six temps | 90 à 160 | 21, 56, 58, 82 | 63 %, 59 %, 64 % | 0,11 | 15 | conforme |
| Dalouna | 90 à 144 | 30, 54, 54, 72 | 46 %, 56 %, 45 % | 0,17 | 14 | conforme |
| Hawwara | 96 à 150 | 14, 34, 39, 46 | 58 %, 31 %, 32 % | 0,37 | 21 | conforme |
| Dabké baalbakiyé | 96 à 150 | 22, 67, 76, 87 | 66 %, 22 %, 29 % | 0,25 | 22 | conforme |
| Zaffé libanaise | 90 à 140 | 28, 45, 54, 54 | 41 %, 41 %, 49 % | 0,34 | 28 | conforme |
| Dabké moderne | 110 à 160 | 41, 72, 92, 91 | 46 %, 33 %, 30 % | 0,22 | 35 | conforme |
| Maqsum de la chanson libanaise | 76 à 126 | 23, 40, 58, 60 | 44 %, 50 %, 46 % | 0,45 | 18 | conforme |
| Malfouf libanais | 100 à 170 | 18, 37, 50, 51 | 56 %, 41 %, 33 % | 0,32 | 44 | conforme |
| Valse libanaise | 90 à 180 | 15, 28, 42, 44 | 46 %, 68 %, 57 % | 0,6 | 17 | conforme |
| Boléro libanais | 66 à 112 | 20, 36, 56, 54 | 44 %, 66 %, 57 % | 0,45 | 18 | conforme |

## Syrien

| Rythme | Tempos essayés | Notes A, B, C, D | Écarts | Tenue | Voix | Résultat |
| --- | --- | --- | --- | --- | --- | --- |
| Nawari du Cham | 90 à 156 | 32, 46, 54, 64 | 31 %, 41 %, 31 % | 0,13 | 14 | conforme |
| Dabké houranaise | 90 à 144 | 12, 24, 29, 44 | 49 %, 54 %, 61 % | 0,25 | 9 | conforme |
| Joubi de l’Euphrate | 90 à 150 | 26, 46, 64, 72 | 48 %, 42 %, 44 % | 0,11 | 29 | conforme |
| Arada de Damas | 84 à 132 | 20, 33, 38, 54 | 37 %, 30 %, 35 % | 0,22 | 10 | conforme |
| Qudud d’Alep | 70 à 126 | 22, 36, 55, 62 | 41 %, 50 %, 45 % | 0,45 | 19 | conforme |
| Malfouf des qudud | 84 à 150 | 13, 23, 30, 36 | 45 %, 58 %, 62 % | 0,68 | 20 | conforme |
| Wahda alépine | 56 à 104 | 8, 26, 32, 42 | 71 %, 51 %, 53 % | 0,34 | 7 | conforme |
| Mudawwar chami | 70 à 140 | 59, 110, 151, 180 | 46 %, 63 %, 63 % | 0,15 | 19 | conforme |
| Mudawwar halabi | 70 à 140 | 35, 62, 64, 106 | 44 %, 48 %, 64 % | 0,15 | 9 | conforme |
| Dawr hindi | 140 à 300 | 10, 28, 37, 46 | 64 %, 54 %, 55 % | 0,26 | 11 | conforme |
| Nawakht | 60 à 130 | 12, 22, 26, 41 | 47 %, 49 %, 62 % | 0,26 | 6 | conforme |
| Muhajjar | 66 à 130 | 54, 100, 113, 143 | 46 %, 42 %, 58 % | 0,13 | 13 | conforme |
| Murabba | 66 à 130 | 23, 39, 50, 78 | 41 %, 54 %, 68 % | 0,14 | 6 | conforme |
| Rawan halabi | 66 à 130 | 27, 83, 92, 126 | 67 %, 50 %, 59 % | 0,14 | 12 | conforme |
| Mukhammas | 66 à 130 | 61, 112, 123, 158 | 46 %, 46 %, 59 % | 0,11 | 14 | conforme |
| Sitt achar halabi | 66 à 130 | 31, 102, 113, 149 | 70 %, 46 %, 54 % | 0,11 | 18 | conforme |
| Dharafat | 120 à 290 | 18, 50, 66, 75 | 64 %, 49 %, 57 % | 0,14 | 19 | conforme |
| Awis | 120 à 280 | 16, 32, 35, 52 | 48 %, 48 %, 58 % | 0,16 | 8 | conforme |
| Thurayya | 120 à 280 | 13, 25, 37, 42 | 47 %, 68 %, 66 % | 0,36 | 16 | conforme |

## Égyptien

| Rythme | Tempos essayés | Notes A, B, C, D | Écarts | Tenue | Voix | Résultat |
| --- | --- | --- | --- | --- | --- | --- |
| Maqsum égyptien | 80 à 130 | 27, 48, 66, 86 | 43 %, 53 %, 50 % | 0,34 | 24 | conforme |
| Wahda égyptienne (tarab) | 50 à 96 | 18, 34, 39, 48 | 46 %, 35 %, 48 % | 0,45 | 8 | conforme |
| Wahda sunbati | 40 à 90 | 12, 32, 39, 50 | 65 %, 47 %, 62 % | 0,45 | 10 | conforme |
| Boléro égyptien | 70 à 116 | 16, 36, 46, 45 | 58 %, 55 %, 59 % | 0,45 | 14 | conforme |
| Darij masri | 56 à 116 | 16, 32, 44, 54 | 52 %, 54 %, 52 % | 0,3 | 23 | conforme |
| Mudawwar masri | 70 à 140 | 51, 127, 161, 184 | 60 %, 68 %, 62 % | 0,15 | 20 | conforme |
| Baladi égyptien (tet) | 64 à 116 | 17, 32, 52, 59 | 47 %, 48 %, 38 % | 0,34 | 12 | conforme |
| Saidi égyptien | 84 à 136 | 25, 35, 50, 64 | 29 %, 38 %, 27 % | 0,12 | 11 | conforme |
| Fallahi | 90 à 170 | 15, 30, 36, 40 | 50 %, 36 %, 42 % | 0,45 | 20 | conforme |
| Ghawazi | 80 à 140 | 20, 48, 43, 62 | 58 %, 58 %, 59 % | 0,34 | 14 | conforme |
| Zaffa | 70 à 130 | 30, 54, 66, 78 | 45 %, 25 %, 32 % | 0,34 | 15 | conforme |
| Rifaïya | 76 à 150 | 9, 17, 21, 29 | 47 %, 41 %, 50 % | 0,45 | 16 | conforme |
| Bambi | 80 à 150 | 31, 52, 60, 68 | 40 %, 49 %, 49 % | 0,34 | 16 | conforme |
| Jerk nubien | 90 à 140 | 18, 56, 62, 73 | 68 %, 42 %, 30 % | 0,22 | 20 | conforme |
| Chaabi moderne | 90 à 140 | 26, 46, 66, 78 | 44 %, 53 %, 44 % | 0,22 | 18 | conforme |
| Mahragan | 100 à 160 | 20, 40, 54, 68 | 49 %, 59 %, 66 % | 0,22 | 17 | conforme |

## Khaliji

| Rythme | Tempos essayés | Notes A, B, C, D | Écarts | Tenue | Voix | Résultat |
| --- | --- | --- | --- | --- | --- | --- |
| Khaliji | 76 à 150 | 16, 29, 37, 47 | 47 %, 41 %, 42 % | 0,34 | 22 | conforme |
| Khaliji arabi | 76 à 112 | 53, 97, 120, 125 | 48 %, 24 %, 19 % | 0,17 | 49 | conforme |
| Rumba khaliji | 60 à 100 | 41, 88, 104, 112 | 55 %, 26 %, 21 % | 0,12 | 36 | conforme |
| Khaliji moderne | 80 à 130 | 26, 62, 93, 110 | 60 %, 37 %, 22 % | 0,17 | 32 | conforme |
| Chaabi imarati (dodek) | 60 à 96 | 48, 98, 118, 124 | 53 %, 22 %, 19 % | 0,17 | 35 | conforme |
| Charh adani | 48 à 84 | 32, 74, 89, 94 | 56 %, 23 %, 20 % | 0,17 | 47 | conforme |
| Darij khaliji | 50 à 100 | 14, 28, 40, 52 | 55 %, 59 %, 55 % | 0,6 | 17 | conforme |
| Bandari | 100 à 156 | 51, 98, 114, 120 | 50 %, 21 %, 26 % | 0,22 | 50 | conforme |
| Khobayti | 84 à 128 | 35, 54, 65, 76 | 37 %, 43 %, 41 % | 0,22 | 19 | conforme |
| Majrour | 66 à 104 | 16, 34, 40, 50 | 53 %, 43 %, 47 % | 0,25 | 10 | conforme |
| Dana yamani | 48 à 84 | 32, 64, 84, 104 | 51 %, 52 %, 49 % | 0,22 | 15 | conforme |
| Samri najdi | 70 à 112 | 22, 32, 37, 46 | 30 %, 29 %, 24 % | 0,23 | 9 | conforme |
| Ardah janoubiya | 100 à 150 | 22, 38, 44, 53 | 43 %, 40 %, 47 % | 0,22 | 14 | conforme |
| Laïb el Baha | 120 à 170 | 23, 47, 51, 54 | 51 %, 25 %, 26 % | 0,23 | 16 | conforme |
| Rayeh Bicha | 76 à 118 | 14, 28, 32, 43 | 50 %, 50 %, 53 % | 0,23 | 9 | conforme |
| Habachi | 80 à 120 | 37, 80, 96, 105 | 53 %, 27 %, 26 % | 0,22 | 34 | conforme |
| Hasawi | 80 à 140 | 8, 15, 18, 26 | 49 %, 33 %, 38 % | 0,45 | 13 | conforme |
| Sawt chami | 66 à 112 | 14, 34, 59, 69 | 59 %, 73 %, 41 % | 0,34 | 18 | conforme |
| Sawt arabi | 80 à 130 | 17, 43, 82, 94 | 63 %, 75 %, 46 % | 0,23 | 15 | conforme |
| Sawt khayyali | 50 à 90 | 12, 34, 45, 52 | 67 %, 54 %, 56 % | 0,38 | 10 | conforme |
| Samri | 70 à 140 | 13, 36, 46, 47 | 64 %, 47 %, 53 % | 0,15 | 12 | conforme |
| Samri koweïtien | 50 à 96 | 16, 22, 30, 41 | 27 %, 34 %, 28 % | 0,3 | 9 | conforme |
| Samri naggazi | 90 à 136 | 13, 31, 33, 44 | 58 %, 46 %, 46 % | 0,23 | 9 | conforme |
| Samri ancien à dix temps | 80 à 160 | 16, 32, 72, 70 | 50 %, 56 %, 52 % | 0,09 | 9 | conforme |
| Dosari | 140 à 210 | 14, 27, 35, 50 | 50 %, 57 %, 44 % | 0,23 | 18 | conforme |
| Ardah koweïtienne | 46 à 86 | 9, 26, 30, 39 | 65 %, 40 %, 44 % | 0,45 | 11 | conforme |
| Ardah barriya | 48 à 84 | 8, 24, 29, 35 | 67 %, 30 %, 36 % | 0,45 | 9 | conforme |
| Ardah bahriya | 48 à 84 | 11, 17, 20, 32 | 35 %, 45 %, 53 % | 0,45 | 13 | conforme |
| Qadri bahri | 50 à 88 | 17, 26, 33, 50 | 34 %, 39 %, 57 % | 0,25 | 11 | conforme |
| Qadri rifaï | 64 à 108 | 16, 27, 31, 44 | 40 %, 48 %, 55 % | 0,34 | 7 | conforme |
| Hadadi moukhalef | 80 à 130 | 12, 30, 51, 67 | 62 %, 54 %, 32 % | 0,22 | 16 | conforme |
| Khamari | 76 à 132 | 9, 16, 20, 28 | 45 %, 46 %, 50 % | 0,45 | 11 | conforme |
| Farissah | 56 à 100 | 8, 20, 23, 35 | 62 %, 45 %, 42 % | 0,45 | 9 | conforme |
| Besta | 80 à 124 | 26, 49, 62, 76 | 47 %, 51 %, 49 % | 0,34 | 21 | conforme |
| Achouri | 50 à 88 | 14, 19, 25, 37 | 50 %, 43 %, 45 % | 0,45 | 14 | conforme |
| Ardah qatarie | 42 à 76 | 16, 29, 32, 38 | 45 %, 21 %, 29 % | 0,45 | 10 | conforme |
| Janoubi | 84 à 136 | 10, 24, 29, 37 | 58 %, 58 %, 53 % | 0,23 | 7 | conforme |
| Ayyala bahriya | 80 à 124 | 11, 30, 34, 42 | 63 %, 31 %, 37 % | 0,22 | 9 | conforme |
| Ayyala barriya | 84 à 136 | 23, 34, 44, 62 | 31 %, 50 %, 54 % | 0,15 | 10 | conforme |
| Habban | 60 à 100 | 14, 28, 34, 48 | 51 %, 38 %, 33 % | 0,22 | 11 | conforme |
| Liwa | 72 à 116 | 21, 40, 54, 74 | 48 %, 41 %, 30 % | 0,23 | 17 | conforme |
| Liwa à six croches | 70 à 116 | 19, 30, 34, 40 | 40 %, 29 %, 27 % | 0,45 | 14 | conforme |
| Razha | 90 à 136 | 28, 35, 44, 60 | 20 %, 30 %, 29 % | 0,23 | 14 | conforme |
| Mdima | 100 à 150 | 20, 36, 51, 52 | 47 %, 43 %, 31 % | 0,23 | 11 | conforme |
| Adani | 80 à 130 | 26, 66, 82, 91 | 62 %, 30 %, 36 % | 0,22 | 44 | conforme |
| Sanaani | 80 à 136 | 12, 30, 38, 46 | 62 %, 50 %, 51 % | 0,25 | 10 | conforme |
| Yamani | 76 à 126 | 14, 35, 50, 67 | 64 %, 66 %, 57 % | 0,34 | 16 | conforme |
| Dan | 60 à 108 | 8, 20, 25, 36 | 58 %, 56 %, 62 % | 0,34 | 6 | conforme |

## Libyen

| Rythme | Tempos essayés | Notes A, B, C, D | Écarts | Tenue | Voix | Résultat |
| --- | --- | --- | --- | --- | --- | --- |
| Chaabi libyen | 84 à 150 | 12, 28, 32, 34 | 55 %, 53 %, 59 % | 0,25 | 14 | conforme |
| Marskawi | 70 à 120 | 16, 58, 65, 75 | 74 %, 23 %, 28 % | 0,22 | 25 | conforme |
| Danse tripolitaine | 90 à 150 | 12, 32, 40, 48 | 60 %, 22 %, 38 % | 0,34 | 10 | conforme |
| Reggae libyen | 64 à 110 | 14, 35, 45, 58 | 60 %, 64 %, 69 % | 0,34 | 13 | conforme |
| Tripolitain ancien | 60 à 110 | 20, 26, 30, 40 | 20 %, 27 %, 40 % | 0,45 | 9 | conforme |
| Malouf libyen : mrabba’ | 70 à 140 | 14, 34, 41, 51 | 60 %, 48 %, 57 % | 0,3 | 18 | conforme |
| Malouf libyen : alaji | 80 à 150 | 8, 22, 32, 27 | 62 %, 43 %, 47 % | 0,45 | 13 | conforme |

## Algérien

| Rythme | Tempos essayés | Notes A, B, C, D | Écarts | Tenue | Voix | Résultat |
| --- | --- | --- | --- | --- | --- | --- |
| Raï | 78 à 126 | 38, 64, 93, 108 | 41 %, 43 %, 25 % | 0,36 | 18 | conforme |
| Raï de Témouchent | 88 à 150 | 23, 50, 52, 63 | 54 %, 53 %, 46 % | 0,3 | 20 | conforme |
| Chaâbi algérois | 56 à 112 | 21, 39, 54, 74 | 46 %, 48 %, 43 % | 0,34 | 15 | conforme |
| Berouali | 92 à 160 | 18, 34, 43, 54 | 48 %, 22 %, 38 % | 0,3 | 23 | conforme |
| Alaoui | 72 à 124 | 10, 18, 24, 32 | 44 %, 27 %, 31 % | 0,34 | 12 | conforme |
| Kabyle | 84 à 150 | 44, 61, 84, 97 | 28 %, 27 %, 28 % | 0,17 | 23 | conforme |

## Marocain

| Rythme | Tempos essayés | Notes A, B, C, D | Écarts | Tenue | Voix | Résultat |
| --- | --- | --- | --- | --- | --- | --- |
| Chaâbi marocain | 84 à 176 | 18, 40, 51, 69 | 56 %, 23 %, 32 % | 0,3 | 27 | conforme |
| Chaâbi haddari | 76 à 140 | 13, 25, 36, 58 | 48 %, 39 %, 51 % | 0,22 | 20 | conforme |
| Aïta marsaouia | 120 à 230 | 20, 30, 43, 62 | 33 %, 35 %, 41 % | 0,27 | 12 | conforme |
| Aïta, partie vive | 96 à 180 | 19, 31, 43, 57 | 39 %, 28 %, 37 % | 0,15 | 14 | conforme |
| Gnawa | 76 à 150 | 10, 18, 28, 37 | 62 %, 54 %, 24 % | 0,3 | 12 | conforme |
| Reggada | 88 à 150 | 17, 36, 48, 67 | 53 %, 28 %, 34 % | 0,3 | 19 | conforme |
| Ahidous | 92 à 150 | 12, 24, 32, 53 | 50 %, 26 %, 42 % | 0,15 | 13 | conforme |

## Occidental

| Rythme | Tempos essayés | Notes A, B, C, D | Écarts | Tenue | Voix | Résultat |
| --- | --- | --- | --- | --- | --- | --- |
| Pop guitare étouffée | 84 à 150 | 29, 42, 46, 70 | 52 %, 24 %, 59 % | 0,06 | 17 | conforme |
| Pop à huit temps | 84 à 150 | 31, 61, 73, 90 | 49 %, 32 %, 35 % | 0,24 | 35 | conforme |
| Pop en doubles croches | 66 à 116 | 39, 47, 60, 68 | 24 %, 45 %, 25 % | 0,47 | 14 | conforme |
| Pop acoustique | 76 à 140 | 34, 60, 64, 93 | 53 %, 39 %, 43 % | 0,45 | 22 | conforme |
| Rock | 96 à 180 | 45, 64, 71, 41 | 35 %, 37 %, 73 % | 0,36 | 34 | conforme |
| Rock’n’roll | 120 à 210 | 30, 55, 58, 74 | 50 %, 58 %, 37 % | 0,23 | 35 | conforme |
| Ballade rock | 56 à 92 | 24, 29, 34, 44 | 53 %, 57 %, 50 % | 0,34 | 20 | conforme |
| Slow rock | 46 à 92 | 56, 68, 68, 74 | 18 %, 44 %, 44 % | 0,45 | 22 | conforme |
| Slow à l’italienne | 48 à 84 | 18, 50, 52, 54 | 64 %, 71 %, 25 % | 0,45 | 16 | conforme |
| Ballade au piano | 52 à 88 | 24, 31, 34, 41 | 23 %, 24 %, 50 % | 0,45 | 19 | conforme |
| Ballade en six-huit | 38 à 76 | 10, 22, 27, 36 | 55 %, 37 %, 24 % | 0,47 | 20 | conforme |
| Disco | 104 à 136 | 38, 76, 90, 112 | 50 %, 44 %, 23 % | 0,59 | 20 | conforme |
| Danse des années 80 | 108 à 140 | 30, 52, 60, 70 | 51 %, 48 %, 37 % | 0,06 | 15 | conforme |
| Funk | 84 à 124 | 52, 77, 91, 100 | 41 %, 42 %, 28 % | 0,06 | 17 | conforme |
| Soul | 92 à 136 | 34, 54, 67, 83 | 38 %, 28 %, 36 % | 0,17 | 20 | conforme |
| Jazz en trio | 96 à 220 | 16, 22, 27, 37 | 71 %, 31 %, 58 % | 0,23 | 33 | conforme |
| Ballade jazz aux balais | 48 à 92 | 10, 20, 37, 47 | 51 %, 50 %, 25 % | 0,45 | 18 | conforme |
| Valse jazz | 110 à 210 | 12, 18, 28, 37 | 60 %, 35 %, 49 % | 0,3 | 28 | conforme |
| Swing de grand orchestre | 120 à 220 | 32, 38, 40, 46 | 31 %, 31 %, 22 % | 0,23 | 18 | conforme |
| Swing manouche | 140 à 250 | 22, 42, 38, 58 | 48 %, 43 %, 49 % | 0,45 | 21 | conforme |
| Boogie | 110 à 200 | 19, 40, 49, 56 | 53 %, 52 %, 38 % | 0,08 | 38 | conforme |
| Country | 84 à 140 | 40, 56, 70, 86 | 32 %, 47 %, 38 % | 0,23 | 21 | conforme |
| Valse country | 84 à 150 | 16, 26, 33, 42 | 38 %, 21 %, 20 % | 0,3 | 13 | conforme |
| Reggae | 60 à 96 | 20, 41, 50, 61 | 58 %, 43 %, 25 % | 0,23 | 9 | conforme |
| Ska | 120 à 180 | 26, 38, 44, 68 | 38 %, 28 %, 37 % | 0,23 | 15 | conforme |
| Valse viennoise | 130 à 200 | 10, 16, 18, 27 | 56 %, 51 %, 54 % | 0,3 | 15 | conforme |
| Valse lente | 72 à 110 | 10, 22, 28, 31 | 55 %, 50 %, 40 % | 0,6 | 15 | conforme |
| Valse musette | 140 à 230 | 11, 18, 24, 30 | 39 %, 31 %, 29 % | 0,3 | 13 | conforme |
| Tango argentin | 104 à 138 | 28, 32, 38, 43 | 35 %, 33 %, 24 % | 0,22 | 10 | conforme |
| Tango habanera | 96 à 140 | 22, 34, 58, 68 | 35 %, 43 %, 20 % | 0,34 | 16 | conforme |
| Marche | 96 à 132 | 15, 22, 23, 27 | 30 %, 38 %, 37 % | 0,23 | 12 | conforme |
| Marche en six-huit | 92 à 128 | 14, 19, 27, 34 | 26 %, 44 %, 24 % | 0,23 | 15 | conforme |

## Latin

| Rythme | Tempos essayés | Notes A, B, C, D | Écarts | Tenue | Voix | Résultat |
| --- | --- | --- | --- | --- | --- | --- |
| Bossa nova | 96 à 168 | 24, 40, 50, 54 | 40 %, 38 %, 42 % | 0,34 | 34 | conforme |
| Bossa moderne | 72 à 126 | 25, 49, 63, 78 | 49 %, 47 %, 44 % | 0,22 | 14 | conforme |
| Samba | 84 à 140 | 59, 98, 140, 168 | 40 %, 30 %, 29 % | 0,17 | 39 | conforme |
| Batucada | 100 à 150 | 35, 90, 116, 133 | 61 %, 38 %, 19 % | 0,23 | 40 | conforme |
| Salsa | 150 à 220 | 30, 42, 50, 56 | 31 %, 22 %, 25 % | 0,34 | 20 | conforme |
| Son cubain | 120 à 190 | 18, 38, 48, 62 | 52 %, 26 %, 27 % | 0,34 | 17 | conforme |
| Cha-cha-cha | 104 à 136 | 24, 34, 50, 58 | 29 %, 32 %, 26 % | 0,34 | 15 | conforme |
| Rumba boléro | 72 à 124 | 27, 40, 60, 70 | 32 %, 36 %, 26 % | 0,39 | 18 | conforme |
| Merengue | 112 à 160 | 41, 55, 66, 89 | 25 %, 19 %, 42 % | 0,22 | 22 | conforme |
| Bachata | 104 à 144 | 30, 51, 78, 90 | 50 %, 38 %, 28 % | 0,11 | 21 | conforme |
| Cumbia | 76 à 116 | 17, 24, 35, 43 | 29 %, 33 %, 30 % | 0,45 | 11 | conforme |
| Béguine | 92 à 136 | 31, 45, 54, 64 | 31 %, 40 %, 29 % | 0,45 | 13 | conforme |
| Zouk love | 72 à 104 | 26, 57, 76, 86 | 54 %, 27 %, 31 % | 0,59 | 18 | conforme |
| Zouk béton | 108 à 144 | 28, 76, 88, 102 | 63 %, 67 %, 25 % | 0,06 | 23 | conforme |
| Pop latine | 80 à 126 | 26, 43, 88, 132 | 47 %, 56 %, 39 % | 0,24 | 32 | conforme |
| Latin urbain | 80 à 108 | 17, 43, 41, 62 | 60 %, 42 %, 47 % | 0,34 | 11 | conforme |
| Rumba gitane | 92 à 136 | 52, 79, 101, 128 | 34 %, 51 %, 31 % | 0,17 | 23 | conforme |

## Fête et mariage

| Rythme | Tempos essayés | Notes A, B, C, D | Écarts | Tenue | Voix | Résultat |
| --- | --- | --- | --- | --- | --- | --- |
| Mariage tunisien | 104 à 156 | 20, 45, 58, 76 | 56 %, 23 %, 32 % | 0,06 | 14 | conforme |
| Mariage oriental | 96 à 140 | 21, 47, 57, 74 | 55 %, 35 %, 23 % | 0,34 | 18 | conforme |
| Dakka marrakchia | 84 à 170 | 14, 25, 39, 56 | 44 %, 40 %, 30 % | 0,3 | 21 | conforme |
| Fête | 116 à 140 | 28, 52, 60, 72 | 46 %, 24 %, 27 % | 0,06 | 17 | conforme |
| Polka | 100 à 144 | 12, 23, 37, 42 | 48 %, 37 %, 35 % | 0,22 | 20 | conforme |
| Mazurka | 96 à 156 | 10, 14, 19, 30 | 29 %, 54 %, 44 % | 0,3 | 16 | conforme |
| Tarentelle | 120 à 180 | 24, 32, 40, 48 | 25 %, 20 %, 22 % | 0,3 | 18 | conforme |
| Farandole | 104 à 150 | 14, 30, 42, 50 | 53 %, 50 %, 59 % | 0,45 | 17 | conforme |
| Sirtaki | 72 à 180 | 14, 28, 40, 47 | 86 %, 29 %, 29 % | 0,23 | 13 | conforme |
| Danse des Balkans | 260 à 460 | 20, 36, 49, 55 | 44 %, 30 %, 20 % | 0,26 | 19 | conforme |
| Paso doble | 104 à 132 | 16, 43, 56, 59 | 63 %, 46 %, 28 % | 0,22 | 19 | conforme |
| Twist | 140 à 180 | 31, 54, 60, 68 | 45 %, 44 %, 37 % | 0,06 | 35 | conforme |
