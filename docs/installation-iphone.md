# Installer MyOrgue sur l'iPhone

## Quelle version choisir

L'application native est la bonne pour jouer sérieusement : retard réduit, claviers MIDI en USB et en Bluetooth, son qui continue écran verrouillé. La version Safari sert à essayer tout de suite ou à jouer sans rien signer.

## Version Safari

GitHub doit publier la page une première fois.

1. Sur GitHub, ouvrir le dépôt, puis **Settings**, **Pages**.
2. Sous **Source**, choisir **GitHub Actions**. Avec un compte gratuit, le dépôt doit être public pour que ce choix existe : **Settings**, **General**, tout en bas, **Change visibility**.
3. Ouvrir **Actions**, **Version Safari**, puis **Run workflow**.
4. Sur l'iPhone, ouvrir dans Safari l'adresse affichée à la fin, de la forme `https://mobennaceur.github.io/MyOrgue/`.
5. Toucher **Partager**, puis **Sur l'écran d'accueil**.
6. Ouvrir MyOrgue depuis l'écran d'accueil, toucher **Allumer**, puis dans **Réglages** toucher **Télécharger tous les sons** pour jouer sans connexion.

Limites imposées par iOS : pas de clavier MIDI, son coupé quand l'écran se verrouille ou que l'on change d'application.

## Application native, avec un Mac

Il faut Xcode 16 ou plus récent et Node.js 22 ou plus récent.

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

Une machine Mac chez GitHub consomme vite les minutes gratuites d'un dépôt privé. La construction iPhone ne part donc que si `ios/` ou `core/` change, ou à la demande. Sur un dépôt public, elle est gratuite.
