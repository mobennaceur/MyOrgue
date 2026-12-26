# MyOrgue

Clavier arrangeur oriental pour iPhone : 61 touches, quarts de ton réels, 52 rythmes arabes, 21 maqâms et un accompagnement automatique pour l'oud.

Le son vient d'un moteur unique écrit en C++. L'application iPhone l'utilise en natif, la version Safari l'utilise en WebAssembly. L'écran est le même dans les deux cas.

## Jouer sur l'iPhone

Deux voies existent, décrites pas à pas dans [docs/installation-iphone.md](docs/installation-iphone.md).

- **Application native** : meilleure latence, claviers MIDI en USB et en Bluetooth, son en arrière-plan. Il faut la signer avec un identifiant Apple.
- **Version Safari** : rien à signer, mais ni clavier MIDI ni son quand l'écran est verrouillé.

## Ce que fait l'instrument

**Clavier.** Polyphonie de 112 voix, plusieurs doigts, glissé d'une touche à l'autre, vélocité selon l'endroit touché, manette de pitch bend et de modulation, sustain, firdash (trémolo du plectre), transposition, octave. Quatre voix superposables, avec partage du clavier. Trente-deux mémoires et quatre réglages directs par rythme.

**Arrangeur.** Chaque rythme est une suite de notes : intro, variations A à D, relance (Fill In), break et fin. Les changements tombent en mesure, sans coupure. La basse et les instruments suivent les accords de la main gauche et les quarts de ton en cours. En mode modal, une tierce au quart de ton est remplacée par une quinte à vide.

**Maqâms.** Tonique au choix, trois systèmes d'accordage, réglage de chaque note au cent près, douze boutons de quart de ton au-dessus des touches.

**Mode Oud.** Accompagnement en boucle avec cinq intensités, trois niveaux de percussions, bourdon, parcours de degrés modifiable et reconnaissance d'accords.

**Bibliothèque.** Vingt-quatre accompagnements originaux dans l'esprit du répertoire arabe, import de fichiers MIDI et audio, prises en WAV et en MIDI, projets, éditeurs de rythmes et de morceaux.

## Ce qui reste à valider

- Le code de l'iPhone est compilé et essayé sur un iPhone simulé par GitHub Actions. Personne ne l'a encore essayé sur un vrai téléphone.
- Les sons ont été contrôlés par la mesure (hauteur, niveau, saturation), pas à l'oreille.
- Onze rythmes sont marqués « à valider à l'oreille » : aucune notation publiée n'a été trouvée. Douze autres ont un mètre documenté, mais des frappes reconstituées. Le détail est dans [docs/rythmes.md](docs/rythmes.md).
- L'oud, le qanun, le buzuq, le saz et les vents orientaux sont des modèles calculés, faute d'enregistrements libres. Une banque SoundFont peut les remplacer, dans Réglages.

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
python3 tests/native/arrangeur.py                        # enchaînements, accords, tous les rythmes
python3 tests/native/morceaux.py                         # les 24 morceaux, en entier
node tests/web/parcours.mjs                              # l'application dans un navigateur
```

`web/public/orgue.wasm` est le moteur compilé pour le navigateur. Il est gardé dans le dépôt pour qu'un Mac puisse construire l'application sans outil supplémentaire. Après une modification de `core/`, on le refait avec `sh core/build.sh web` (Linux, clang, wasi-libc et binaryen).
