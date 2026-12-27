# Fabrication des banques de sons

Les fichiers `web/public/bank/*.obk` sont déjà dans le dépôt. Ce dossier sert seulement à les refaire à partir des enregistrements d'origine.

## Sources à réunir

Dans un dossier hors du dépôt, donné par `MYORGUE_SOURCES` :

| Dossier | Origine |
| --- | --- |
| `git/<auteur>~<dépôt>` | clones GitHub : `sfzinstruments/WilkinsonAudio.NakedDrums`, `sfzinstruments/virtuosity_drums`, `sfzinstruments/karoryfer.swirly-drums`, `.meatbass`, `.shinyguitar`, `.black-and-green-guitars`, `sfzinstruments/Karoryfer.HorsePulse`, `sfzinstruments/body_percussion`, `sfzinstruments/ganjo`, `sfzinstruments/jlearman.jRhodes3c`, `sfzinstruments/SalamanderGrandPiano`, `freepats/world-percussion`, `freepats/bagpipe`, `freepats/electric-guitar-FSBS-dist1`, `manueljcamargop/donkey-salsa-perc` (sons seulement), `sgossner/VCSL` |
| `vsco/VSCO-2-CE-master`, `vcsl/VCSL-master` | https://github.com/sgossner |
| `naked/`, `naked.json` | sons de Naked Drums triés par touche, force et micro |
| `meta/` | https://github.com/facebookincubator/Meta-open-sound : basse, guitares nylon et acier |
| `tinysol/x/` | https://zenodo.org/records/3685367 |
| `reel/` | enregistrements Freesound cités dans [docs/sons-et-licences.md](../docs/sons-et-licences.md) |
| `fluid/FluidR3_GM.sf2` | paquet Debian `fluid-soundfont-gm`, pour le choeur |

## Étapes

```sh
MYORGUE_SOURCES=/chemin/sources python3 bank/construire.py web/public/bank          # tout, une dizaine de minutes
MYORGUE_SOURCES=/chemin/sources python3 bank/construire.py web/public/bank qanun nay   # quelques instruments
python3 tools/niveaux.py                                   # met toutes les voix au même niveau
node --experimental-strip-types tools/exporter-styles.mjs && python3 tools/equilibre.py   # équilibre chaque piste de chaque rythme
```

Il faut Python 3 avec numpy, scipy, soundfile et multiprocess.

## Ce que fait chaque fichier

- `outils.py` : lecture, coupe au silence, justesse, égalisation vers une cible, boucles, écriture. `Pack.resserre` place toutes les notes d'un instrument à la même distance du temps.
- `batteries.py` : cinq kits à plusieurs micros, plusieurs forces et plusieurs prises par frappe. La grosse caisse est réglée sur son grave.
- `percussions.py` : percussions orientales, maghrébines et latines.
- `instruments.py` : basses, guitares, claviers, archets, vents, plectres.
- `construire.py` : appelle les précédents. `sf2.py` lit la SoundFont du choeur.

## Format .obk

Un en-tête de 32 octets, les zones (64 octets chacune : touches, forces, prises tournantes, accord fin, boucle, exclusion), les repères de chaque échantillon, puis un seul flux Vorbis. Les boucles sont refondues au chargement, car la compression y laisse un léger claquement. La structure exacte est dans `core/src/bank.h`.
