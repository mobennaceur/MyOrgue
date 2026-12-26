# Les rythmes et leur degré de certitude

Chaque rythme porte une mention dans l'application.

- **Frappes documentées** : les frappes de base figurent dans une notation publiée. L'orchestration et les variations sont de MyOrgue.
- **Mètre documenté** : le nombre de temps et le tempo sont publiés, le placement des frappes est reconstitué.
- **À valider à l'oreille** : aucune notation trouvée. C'est une version d'auteur, à corriger avec un musicien de la région.

## Golfe

Documentés : khaliji traditionnel, samri, samri ancien à dix temps, khaliji moderne. Le samri suit les transcriptions de M. J. Dashti (thèse, université de Sheffield, 2025). Mètre documenté : sawt chami, sawt arabi. À valider : khabeeti, ardah, liwa, rumba khaliji.

## Oriental et Levant

Documentés : maqsum, baladi, saidi, malfouf, wahda, wahda kebira, ayoub, masmoudi kebir, masmoudi saghir, karachi, fallahi, dabke, dabke à six temps, jerk. Mètre documenté : qudud d'Alep. Les frappes viennent de MaqamWorld, de M. Frishkopf (université d'Alberta) et de la liste de Jas.

## Égypte

Documentés : maqsum, baladi, saidi, wahda de tarab, samai thaqil, zaffa, chaabi moderne. À valider : boléro égyptien, mahragan.

## Libye

Documenté : chaabi libyen, d'après la cellule « taka doum ». Mètre documenté : tripolitain ancien, marskawi, mrabba' et alaji du malouf, d'après une étude de l'université du Soudan sur les chansons de Tripoli et les descriptions de la nouba. À valider : danse tripolitaine, reggae libyen.

## Tunisie

Mètre documenté : btayhi, barwal, khatm, saadaoui, fazzani. À valider : bounawara, mdawer hawzi, chaabi moderne.

## Algérie

Ajoutés pour les accompagnements inspirés du raï et du chaabi : raï oranais, chaabi algérois, allaoui, tous documentés.

## Corriger un rythme

Dans l'application : page **Rythmes**, ouvrir le rythme, **Modifier une copie**. Dans le code : `web/src/music/styles/`, puis `node --no-warnings --test tests/web/musique.test.mjs` pour vérifier que chaque section tombe juste.
