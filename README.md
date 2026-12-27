# MyOrgue

Clavier arrangeur pour téléphone et ordinateur : 61 touches, quarts de ton réels, 190 rythmes orientaux, occidentaux, latins et de fête, joués par des instruments enregistrés, un répertoire de 83 chansons à étudier et 21 maqâms.

Le son vient d'un moteur unique écrit en C++. L'application iPhone l'utilise en natif, la version Safari l'utilise en WebAssembly. L'écran est le même dans les deux cas.

## Jouer sur l'iPhone

1. Ouvrir https://mobennaceur.github.io/MyOrgue/ dans Safari.
2. Suivre les trois étapes affichées pour poser MyOrgue sur l'écran d'accueil.
3. L'ouvrir avec son icône et toucher le clavier : le son part au premier toucher, même si l'iPhone est en mode Silence.

Rien à signer, aucun compte. Les sons se rangent dans le téléphone, puis l'instrument joue sans connexion. À partir d'iOS 18.4, l'accompagnement continue écran verrouillé.

Il existe aussi une **application native**, à signer avec un identifiant Apple. Elle ajoute les claviers MIDI en USB et en Bluetooth et réduit le retard. Les deux voies sont décrites dans [docs/installation-iphone.md](docs/installation-iphone.md).

## Quatre pages

- **Jouer** : un rythme, un son, un maqâm, un tempo. Trois intros, quatre variations, relance, break, trois fins, Sync Start, Tap Tempo, un volume par section de l'orchestre, sept touches d'accord et le clavier.
- **Rythmes** : tunisien, oriental, libanais, syrien, égyptien, khaliji, libyen, occidental, latin, fête et mariage. Chaque rythme s'écoute d'un toucher, en percussions seules ou avec l'orchestre, et montre ses frappes, sa mesure, ses variantes et, pour les rythmes arabes, la notation dont elles viennent.
- **Répertoire** : Oum Kalthoum, Abdelhalim Hafez, Khaled, Hussain Al Jassmi, Abdelmajid Abdallah et Abd Errab Idris. Chaque chanson a un extrait officiel, ses rythmes, son maqâm, son plan partie par partie et un accompagnement original à jouer ou à transformer.
- **Plus** : mode oud, maqâms, arrangeur, sons superposés, mixage, effets, mémoires, enregistrements, réglages.

Sur un ordinateur, la rangée Q à M joue les notes, Espace lance et met en pause, Échap arrête, 1 à 4 changent de variation.

## Ce que fait l'instrument

**Clavier.** Polyphonie de 112 voix, plusieurs doigts, glissé d'une touche à l'autre, vélocité selon l'endroit touché, manette de pitch bend et de modulation, sustain, firdash (trémolo du plectre), transposition, octave. Quatre voix superposables, avec partage du clavier. Trente-deux mémoires et quatre sons conseillés par rythme.

**Arrangeur.** Chaque rythme a quinze sections : trois intros, les variations A à D, quatre relances, un break et trois fins. Les changements tombent en mesure, sans coupure ; la pause reprend au même endroit. La basse, les accords et les phrases suivent les touches d'accord ou la main gauche (22 types d'accord, renversements compris), et les quarts de ton en cours. Les intros et les fins des rythmes occidentaux ont leur propre suite d'accords, majeure ou mineure. Le son de la main droite suit le rythme, sauf si l'on en choisit un.

**Maqâms.** Tonique au choix, trois systèmes d'accordage, réglage de chaque note au cent près, douze boutons de quart de ton au-dessus des touches.

**Mode Oud.** Accompagnement en boucle avec cinq intensités, trois niveaux de percussions, bourdon, parcours de degrés modifiable et reconnaissance d'accords.

**Création.** Plus de cent accompagnements originaux, dont un par chanson du répertoire, import de fichiers MIDI et audio, prises en WAV et en MIDI, projets, éditeurs de rythmes et de morceaux.

## Ce qui reste à valider

- La version Safari et l'application native sont essayées sur un iPhone simulé par GitHub Actions. Le retard réel, le Bluetooth et les appels restent à vérifier sur un vrai téléphone.
- Les sons ont été contrôlés par la mesure (hauteur, niveau, saturation), pas à l'oreille.
- Chaque rythme arabe cite sa source. Ceux qu'aucune notation publiée ni aucun enregistrement mesuré ne confirmait ont été retirés : khafif et souga pour la Tunisie, tripolitain, marskawi et malouf pour la Libye, entre autres. Le jerbi manque pour la même raison. La liste est dans [docs/rythmes.md](docs/rythmes.md).
- Dans le répertoire, 51 maqâms sur 83 viennent d'une source publiée, mais 8 rythmes seulement. Les autres sont marqués « proposé » et se corrigent en bas de la fiche. Le détail est dans [docs/repertoire.md](docs/repertoire.md).
- L'oud, le buzuq, le saz, le mandole, le mizmar, la zurna, la zokra, le mezoued et le guembri sont faits d'instruments voisins réellement enregistrés, faute de prises libres. Une banque SoundFont peut les remplacer, dans Réglages. Voir [docs/sons-et-licences.md](docs/sons-et-licences.md).

## Organisation du dépôt

- `core/` : le moteur audio, l'accordage et l'arrangeur. `include/orgue.h` en est la seule porte d'entrée.
- `web/` : l'écran (TypeScript, Preact) et la liaison avec le moteur. `src/music/` contient les rythmes, les maqâms, les voix et les morceaux.
- `ios/` : l'application native (Swift) et le projet Xcode.
- `bank/` : la fabrication des banques de sons à partir des sources libres.
- `tests/` et `tools/` : essais, mesures et construction.

L'architecture est expliquée dans [docs/architecture.md](docs/architecture.md), l'origine des sons dans [docs/sons-et-licences.md](docs/sons-et-licences.md) et l'état de chaque phase dans [docs/bilan.md](docs/bilan.md).

## Travailler sur le code

```sh
cd web && npm ci && npm run dev      # http://localhost:5180
npm run build                        # version finale dans web/dist
```

Essais :

```sh
sh core/build.sh natif                                   # moteur pour l'ordinateur
node --no-warnings --test tests/web/musique.test.mjs     # rythmes, maqâms, MIDI, moteur WebAssembly
node --no-warnings tools/exporter-styles.mjs
python3 tests/native/rythmes.py                          # chaque rythme, un par un : sections, accords, silences, tempos
python3 tests/native/arrangeur.py                        # enchaînements, accords, tous les rythmes
python3 tests/native/morceaux.py                         # tous les accompagnements, en entier
node tests/web/premier.mjs                               # premier toucher, son coupé puis rendu par le téléphone
node tests/web/maj.mjs                                   # une version installée passe à la suivante
node tests/web/parcours.mjs                              # chaque commande de l'application, dans un navigateur
node tests/web/bibliotheque.mjs                          # chaque rythme, chaque variante et chaque chanson, écoutés un par un
tests/iphone/safari.sh build web/dist                    # sur un Mac : Safari, installation, écran verrouillé, sans réseau
```

`web/public/orgue.wasm` est le moteur compilé pour le navigateur. Il est gardé dans le dépôt pour qu'un Mac puisse construire l'application sans outil supplémentaire. Après une modification de `core/`, on le refait avec `sh core/build.sh web` (Linux, clang, wasi-libc et binaryen).
