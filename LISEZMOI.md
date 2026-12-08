# Traduction française de Dropnauts (v0.9.9)

Mod qui ajoute le français à Dropnauts (version navigateur, beta.dropnauts.com).

## Ce qui est traduit dans cette version

- Menus (écran titre, pause, sauvegardes, réglages, mods)
- Interface en jeu (barre du haut, panneau Opérations, placement des bâtiments)
- Forces terrestres, milice et renforts
- Notifications de la base
- Panneau de la colonie et panneau du vaisseau
- Catégories et tuiles de construction, panneau Opérations (programmé, ramassages), extraction, objectifs de la carte, formulaire d'avis
- Objectifs de mission, notifications de jeu et astuces de chargement
- Vue Planète (fiches des sites, menaces, factions) et appui aérien (frappes, capsules de largage)
- Écran Galaxie : carte stellaire, navigation, diplomatie, guerres, indicateurs et Starmanac
- Noms complets des bâtiments dans les infobulles (les libellés courts des boutons restent adaptés à leur place)
- Les onze chapitres des tutoriels
- Chronologie de la campagne, camps ennemis et armées
- Fiche des soldats, écran d'équipement et ordres des Dropnauts
- Notifications du jeu, appareils et escadrille, fiche des bâtiments, horaires de travail, commandes, pause de combat, visée des grenades, panneau du vaisseau et flotte
- Concepteur de véhicules, amélioration groupée des bâtiments, commerce, routes de ravitaillement et transferts du Kestrel
- Contrôle planétaire, spécialités des colonies, activités des colons, patrouilles, sièges, diplomatie, épaves et événements

Les textes présents dans la version du jeu analysée sont couverts. Une mise à jour de Dropnauts peut ajouter de nouveaux libellés anglais.

## Contenu du dossier

- `mod.json` : la fiche du mod
- `fr.json` : les traductions
- `francais.js` : petit script qui remet le français à chaque démarrage et retraduit les anciens messages du Fil
- `retro.json` : modèles de messages que le jeu écrit en dur en anglais
- `LISEZMOI.md` : ce fichier

## Installation

Le jeu charge les mods depuis une adresse web. Le site qui les héberge doit autoriser les requêtes externes (CORS). GitHub et jsDelivr conviennent.

1. Créez un compte gratuit sur github.com.
2. Créez un dépôt public, par exemple `dropnauts-francais`.
3. Envoyez-y `mod.json`, `fr.json` et `francais.js` (bouton « Add file » puis « Upload files »).
4. Dans les réglages du dépôt, ouvrez **Pages**, choisissez la branche **main** et enregistrez. L'adresse du mod sera :
   `https://VOTRE-PSEUDO.github.io/dropnauts-francais/`
   (remplacez VOTRE-PSEUDO par votre nom d'utilisateur GitHub, et gardez le `/` final)
5. Dans le jeu : menu principal → **Mods** → collez l'adresse dans **URL du mod** → **Add mod**.
6. Activez le mod, puis redémarrez le jeu (rechargez la page).
7. Dans **Mods**, activez **Autoriser le code** pour ce mod, puis rechargez la page : le jeu passe en français tout seul, au menu principal comme en partie. Pas besoin de toucher à la langue dans les Réglages.
   Pour revenir à l'anglais, désactivez le mod.
   Sans « Autoriser le code », il faut choisir la langue **fr** dans **Réglages** après chaque redémarrage.

Le mod de Mickael est à l'adresse `https://mk83-fr.github.io/dropnauts-francais/`. Après une mise à jour sur GitHub, la nouvelle version est disponible en une ou deux minutes.
