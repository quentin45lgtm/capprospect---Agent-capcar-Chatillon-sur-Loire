CAPProspect Mobile PWA — installation

Cette application sert uniquement à consulter rapidement les prospects partagés, lire les notes, filtrer et appeler un vendeur.
Elle utilise la même base Google Sheets / Apps Script que l’extension PC.

IMPORTANT : une PWA doit être mise en ligne en HTTPS pour être installée sur le téléphone.

MÉTHODE GRATUITE SIMPLE : GitHub Pages
1. Crée un compte gratuit GitHub si nécessaire.
2. Crée un nouveau dépôt public, par exemple : capprospect-mobile.
3. Envoie tous les fichiers de ce dossier à la racine du dépôt.
4. Ouvre Settings > Pages.
5. Dans Build and deployment, choisis Deploy from a branch.
6. Branche : main, dossier : /(root), puis Save.
7. GitHub donne une adresse du type https://votre-compte.github.io/capprospect-mobile/

INSTALLER SUR ANDROID
1. Ouvre cette adresse dans Chrome.
2. Menu ⋮ > Ajouter à l’écran d’accueil ou Installer l’application.
3. Ouvre CapProspect depuis l’icône créée.
4. Dans Paramètres, colle :
   - l’URL Apps Script terminant par /exec ;
   - la même clé secrète que l’extension PC.
5. Appuie sur Tester puis Enregistrer.

UTILISATION
- La recherche trouve marque, modèle, ville, agent, téléphone, notes et dernier message.
- Les filtres permettent de choisir l’agent, le statut et les relances dues.
- Appuie sur une fiche pour voir les notes, le dernier message, ouvrir LeBonCoin, Kronos ou appeler le vendeur.

SÉCURITÉ
Le dépôt contient uniquement l’application. L’URL Apps Script et la clé secrète sont saisies sur chaque téléphone et enregistrées localement dans son navigateur. Ne publie pas ta clé secrète dans les fichiers GitHub.
