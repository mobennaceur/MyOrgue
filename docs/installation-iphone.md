# Installer MyOrgue sur l'iPhone

## Depuis Safari, sans compte ni signature

Adresse : https://mobennaceur.github.io/MyOrgue/

1. Ouvrir l'adresse dans Safari.
2. Toucher les trois points à côté de l'adresse, puis **Partager**. Avant iOS 26, le bouton de partage est directement visible. Dans Chrome, il est à gauche de l'adresse ; cette voie n'a pas été essayée sur un téléphone.
3. Faire monter la liste, choisir **Sur l'écran d'accueil**, puis **Ajouter**.
4. Ouvrir MyOrgue avec son icône et toucher le clavier.

La page affiche ces étapes avec les mots du téléphone. L'installer avant de faire ses réglages : la version installée a sa propre mémoire, ce qui est réglé dans l'onglet de Safari n'y passe pas.

Au premier lancement, laisser l'application ouverte une minute avec Internet : les sons se rangent dans l'iPhone, environ 9 Mo. **Réglages**, **Sur l'iPhone, sans connexion** indique quand tout est là. Les nouvelles versions arrivent seules et s'annoncent par un message.

Ce que cette version ne fait pas : recevoir un clavier MIDI, que Safari refuse sur iPhone. Avant iOS 18.4, le son s'arrête aussi quand l'écran se verrouille.

### Si rien ne s'entend

**Réglages**, **Vérifier le son** joue une note et dit si elle est bien sortie de MyOrgue. Le bouton Silence de l'iPhone n'a pas d'effet sur l'instrument. Un casque ou une enceinte Bluetooth restés connectés peuvent recevoir le son à la place du téléphone.

### L'adresse sur GitHub

L'adresse est en ligne depuis le 26 décembre 2026. Elle dépend de deux réglages du dépôt :

- **Settings**, **General**, **Change visibility** : le dépôt doit rester public. Avec un compte gratuit, le repasser en privé supprime la page.
- **Settings**, **Pages**, **Source** : **GitHub Actions**.

Toute modification de `web/` envoyée sur `main` met la page à jour. Pour la publier de nouveau sans rien changer : **Actions**, **Version Safari**, **Run workflow**.

## Application native, avec un Mac

Elle ajoute les claviers MIDI en USB et en Bluetooth et réduit le retard. Il faut Xcode 16 ou plus récent et Node.js 22 ou plus récent.

1. Dans le Terminal :

   ```sh
   git clone https://github.com/mobennaceur/MyOrgue.git
   cd MyOrgue/web && npm ci && npm run build
   open ../ios/MyOrgue.xcodeproj
   ```

2. Dans Xcode, choisir la cible **MyOrgue**, onglet **Signing & Capabilities**, et sélectionner son équipe. Un identifiant Apple gratuit suffit : **Xcode**, **Settings**, **Accounts** pour l'ajouter.
3. Si Xcode refuse l'identifiant `com.mobennaceur.myorgue`, en écrire un autre, par exemple avec son nom.
4. Brancher l'iPhone, le choisir en haut de la fenêtre, puis lancer avec le bouton **Run**.
5. Au premier essai, iOS demande d'activer le mode développeur : **Réglages**, **Confidentialité et sécurité**, **Mode développeur**. L'iPhone redémarre.
6. Si l'ouverture est bloquée : **Réglages**, **Général**, **VPN et gestion de l'appareil**, puis faire confiance à son identifiant.

## Application native, sans Mac

GitHub construit l'application non signée. Un outil la signe ensuite avec votre identifiant Apple, depuis Windows ou macOS.

1. Sur GitHub, **Actions**, **Application iPhone**, ouvrir la dernière exécution réussie et télécharger **MyOrgue-iPhone**. Décompresser le fichier pour obtenir `MyOrgue-non-signee.ipa`.
2. Installer Sideloadly ou AltStore sur l'ordinateur et brancher l'iPhone.
3. Ouvrir le fichier `.ipa` dans l'outil et saisir son identifiant Apple.
4. Activer le mode développeur et faire confiance à l'identifiant, comme aux étapes 5 et 6 ci-dessus.

## Durée de validité

Avec un identifiant Apple gratuit, l'application cesse de s'ouvrir au bout de sept jours : il faut la réinstaller, les réglages restent en place. Avec le programme développeur payant d'Apple, une installation dure un an et TestFlight devient possible.

## Brancher un clavier et une sortie audio

- **Clavier USB** : directement en USB-C, ou avec l'adaptateur Lightning vers USB. Il est reconnu dès le branchement.
- **Clavier Bluetooth** : **Réglages** de MyOrgue, **Associer un clavier Bluetooth**.
- **Interface audio ou casque filaire** : la sortie bascule toute seule.
- **Enceinte ou casque Bluetooth** : possible, avec un retard gênant pour jouer.

## Coût des constructions

Le dépôt est public : les machines de GitHub sont gratuites, Mac compris. Sur un dépôt privé, une minute de Mac en compte dix. La construction iPhone ne part donc que si `ios/` ou `core/` change, ou à la demande.
