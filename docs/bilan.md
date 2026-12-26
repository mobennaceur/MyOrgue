# Bilan par phase

Ce bilan distingue ce qui fonctionne, ce qui a été mesuré et ce que personne n'a encore vérifié. Trois contrôles manquent partout : un vrai iPhone, un vrai clavier MIDI, et l'oreille d'un musicien.

## 1. Architecture et interface

Terminé : moteur séparé de l'écran, huit pages, portrait et paysage, petits iPhone, grands iPhone et iPad. Chaque bouton agit sur le moteur.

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

Terminé : 52 rythmes, avec intro, variations A à D, relance, break, fin et départ synchronisé.

Contrôlé : changements de variation en mesure et sans trou, toutes les sections de tous les rythmes jouées par le moteur, percussions équilibrées par la mesure.

Limite : onze rythmes sont des versions d'auteur et douze ont des frappes reconstituées. Voir [rythmes.md](rythmes.md).

## 5. Maqâms et quarts de ton

Terminé : 21 maqâms, tonique libre, trois systèmes, réglage au cent, douze boutons de quart de ton, accordages enregistrés.

Contrôlé : un quart de ton abaisse la note de 50 cents, à 0,3 cent près. L'accompagnement suit, y compris quand on coupe un quart de ton pendant le jeu.

## 6. Mode Oud

Terminé : cinq intensités, trois niveaux de percussions, bourdon, choix des instruments, parcours modifiable, évolution automatique, suivi des accords, introduction et fin.

Contrôlé : parcours, bourdon et percussions légères vérifiés par le moteur.

Limite : la reconnaissance d'accords lit le clavier, pas le son de l'oud au micro.

## 7. Bibliothèque et import

Terminé : 24 accompagnements originaux, éditeur de morceaux, import MIDI avec choix des instruments et quarts de ton, import audio avec boucle.

Contrôlé : les 24 morceaux joués du début à la fin, toutes les notes dans leur maqâm. Un fichier MIDI et un fichier audio importés puis joués.

Limite : aucune chanson existante n'est fournie, faute de licence.

## 8. Mixage, enregistrement, export

Terminé : dix pistes et quatre voix avec volume, coupure, solo, panoramique, égaliseur et envois d'effets. Prises en WAV et en MIDI, export d'un rythme ou d'un morceau, éditeur de rythmes, projets, sauvegarde complète.

Contrôlé : une prise relue contient bien le son joué, un fichier MIDI exporté se relit avec ses quarts de ton.

Limite : le MIDI ne sait pas donner deux écarts différents à deux notes tenues sur le même canal.

## 9. iPhone

Terminé : application native, claviers MIDI en USB et en Bluetooth, arrière-plan, interruptions, changement de sortie audio, version Safari utilisable sans connexion.

Contrôlé : compilation pour iPhone et essai sur un iPhone simulé, où l'application s'allume, joue, enregistre et exporte.

Limite : l'application n'a été installée sur aucun vrai téléphone. Le retard réel, le Bluetooth MIDI et le comportement pendant un appel restent à vérifier.
