# Fabrication des banques de sons

Les fichiers `web/public/bank/*.obk` sont déjà dans le dépôt. Ce dossier sert seulement à les refaire.

## Sources à réunir

Dans un dossier `sources/`, hors du dépôt :

- `vsco/VSCO-2-CE-master` : https://github.com/sgossner/VSCO-2-CE (CC0)
- `vcsl/VCSL-master` : https://github.com/sgossner/VCSL (CC0)
- `fluid/FluidR3_GM.sf2` : paquet Debian `fluid-soundfont-gm` (MIT)

## Étapes

```sh
node --no-warnings bank/modele/rendre.ts brut        # instruments modélisés
python3 bank/construire.py sources brut web/public/bank
python3 tools/niveaux.py                              # met toutes les voix au même niveau
python3 tools/equilibre.py                            # équilibre les percussions de chaque rythme
```

Il faut Python 3 avec numpy, scipy et soundfile, ainsi que vorbis-tools.

## Format .obk

Un en-tête de 32 octets, les zones (64 octets chacune : touches, forces, accord fin, boucle), les repères de chaque échantillon, puis un seul flux Vorbis. Les boucles sont refondues au chargement, car la compression y laisse un léger claquement. La structure exacte est dans `core/src/bank.h`.
