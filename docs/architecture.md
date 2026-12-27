# Diagnostic et architecture

## Point de départ

Au premier examen, le dépôt ne contenait que le fichier `README.md`, avec une seule ligne, et le commit « Initial commit ». Il n'y avait donc aucun code à conserver ni aucune fonction à préserver. Tout ce qui suit a été construit sur cette base.

## Pourquoi un moteur en C++ et un seul écran

Un clavier d'accompagnement doit répondre en quelques millisecondes et ne jamais couper. Sur iPhone, Safari n'accepte pas de clavier MIDI et son retard dépend du navigateur. Une application native n'a pas ces limites, mais demande une signature Apple. Le projet garde donc les deux, avec un moteur commun : une correction profite aux deux versions, et un rythme sonne de la même façon partout.

L'écran est une page web dans les deux cas. Dans l'application native, elle est servie depuis le paquet, sans Internet, et ne calcule aucun son : elle envoie des ordres au moteur C++.

## Les trois couches

**Le moteur** (`core/`) reçoit des ordres, rend du son par blocs de 32 images et publie son état. Il ne connaît ni l'écran ni le téléphone. Aucune allocation ni attente n'a lieu dans le fil audio : les ordres passent par une file, les banques sont préparées ailleurs puis remises toutes faites.

- `bank` lit les banques de sons et les SoundFont. Il fabrique aussi les formes d'onde.
- `voice` joue une voix : échantillon ou jusqu'à trois oscillateurs, filtre, enveloppes, vibrato, glissé.
- `theory` contient l'accordage au cent près, la reconnaissance d'accords et l'harmonie modale.
- `engine` réunit le clavier, l'arrangeur, la lecture des fichiers, la table de mixage et les effets.

**L'arrangeur** lit des styles : quinze sections de dix pistes. Une note d'accompagnement n'est pas une hauteur fixe, c'est un degré du maqâm, ou une corde d'un accord dans les rythmes tonals. Une intro ou une fin peut porter sa propre suite d'accords, comptée depuis l'accord joué. La première note de basse après un changement d'accord dit la fondamentale. Quand l'accord ou un quart de ton change, la hauteur est recalculée. Un style arrive avec ses instruments, ses volumes et son tempo, appliqués ensemble au premier temps.

**L'écran** (`web/src`) tient l'état de l'instrument dans un seul objet, le panneau. Une mémoire est une copie de cet objet. À chaque changement, la liste des ordres est recalculée et seule la différence part vers le moteur. Si iOS coupe le son, tout peut donc être rejoué à l'identique.

## Liaison avec l'iPhone

- **Safari** : le moteur tourne dans un AudioWorklet. Un second fil décompresse les sons et rend les exports.
  - **Premier toucher.** iOS n'ouvre la sortie audio que pendant un toucher. Le moteur et les sons sont donc préparés avant, sortie fermée, et chaque toucher de l'écran passe d'abord par `touch()` (`engine/host.ts`). Ce qui a été touché pendant l'attente se joue à l'ouverture.
  - **Bouton Silence.** iOS coupe une page web quand ce bouton est mis, sauf si elle se déclare comme lecteur de musique. Ce réglage reste sans effet dans une page encadrée, comme l'aperçu : dix secondes de silence jouées en boucle le remplacent (`engine/web.ts`).
  - **Coupures.** Après un appel ou un changement de sortie, l'horloge audio est vérifiée. Si elle est arrêtée, la sortie est refaite et le panneau rejoué.
- **Application** : `Instrument.swift` branche le moteur sur AVAudioEngine et gère les interruptions, le casque et les interfaces audio. `Claviers.swift` envoie les notes MIDI directement au moteur, sans passer par l'écran. `Panneau.swift` relie la page au moteur.

## Quarts de ton

Chaque maqâm est décrit par ses ajnas, en quarts de ton. Trois systèmes sont proposés : égal (50 cents), mesuré sur des enregistrements arabes, et turc. La table des douze touches suit la transposition. Les essais mesurent la hauteur produite : le mi demi-bémol tombe à 50 cents sous le mi, à moins de 0,3 cent près.

## Format des rythmes

Un rythme s'écrit en texte, une ligne par instrument et une lettre par pas pour les percussions :

```
tb D.T.tkT.D.tkT.tk      darbouka : D doum, T tak, K ka, minuscule plus légère
bs 1:4 r:2 5,:2 1:8      basse : degré, deux-points, durée en pas ; la virgule descend d'une octave
st@ 5:4~ 4:4~ 3:8~       cordes, degrés comptés depuis la tonique, notes liées
```

Un motif évite de répéter les notes : une liste, puis une lettre par pas, majuscule pour un accent, tiret pour tenir.

```
bs [1|5,|1'] a.a.b.a.c.a.b.d.    ligne de basse
ch [C/|C\.|x] a-.bc.b.a-.bc.bc   guitare : vers le bas, vers le haut bref, cordes étouffées
hm 1:16 6m:16 4:16 57:16 / 1:16 b6:16 4m:16 57:16   suite d'accords, en majeur puis en mineur
```

Les rythmes arabes naissent d'une recette (`styles/recettes.ts`) : les frappes de base, l'orchestre et le tempo. `styles/orchestre.ts` en tire les quinze sections, sans nappe ni bourdon ; deux rythmes proches n'ont pas le même orchestre. Les rythmes tunisiens (`styles/tunisie.ts`) donnent en plus un « jeu » : chaque tambour a sa propre ligne, base, ornée, riche et fin de phrase, et l'orchestre n'ajoute aucune percussion. `styles/sources.ts` relie chaque rythme arabe à sa notation ; les essais refusent un rythme sans source et vérifient les frappes tunisiennes une à une. Les rythmes occidentaux, latins et de fête (`occident.ts`, `latin.ts`, `fete.ts`) sont écrits note par note pour les variations, et `styles/tonal.ts` complète intros, relances et fins dans la manière du genre. `music/repertoire.ts` contient les fiches des chansons et en fait des morceaux.

`web/src/music/compile.ts` traduit ce texte en notes pour le moteur. L'éditeur de l'application modifie les mêmes lignes.
