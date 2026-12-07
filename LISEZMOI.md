# Traduction française de Dropnauts (v0.2.0)

Mod qui ajoute le français à Dropnauts (version navigateur, beta.dropnauts.com).

## Ce qui est traduit dans cette version

- Menus (écran titre, pause, sauvegardes, réglages, mods)
- Interface en jeu (barre du haut, panneau Opérations, placement des bâtiments)
- Forces terrestres, milice et renforts
- Notifications de la base
- Panneau de la colonie et panneau du vaisseau
- Catégories et tuiles de construction, panneau Opérations (programmé, ramassages), extraction, objectifs de la carte, formulaire d'avis

Restent en anglais pour l'instant : les noms complets des bâtiments dans les infobulles, les tutoriels, les événements et une partie des écrans Planète et Galaxie.

## Contenu du dossier

- `mod.json` : la fiche du mod
- `fr.json` : les traductions
- `LISEZMOI.md` : ce fichier

## Installation

Le jeu charge les mods depuis une adresse web. Le site qui les héberge doit autoriser les requêtes externes (CORS). GitHub et jsDelivr conviennent.

1. Créez un compte gratuit sur github.com.
2. Créez un dépôt public, par exemple `dropnauts-francais`.
3. Envoyez-y `mod.json` et `fr.json` (bouton « Add file » puis « Upload files »).
4. L'adresse du mod sera :
   `https://cdn.jsdelivr.net/gh/VOTRE-PSEUDO/dropnauts-francais@main/`
   (remplacez VOTRE-PSEUDO par votre nom d'utilisateur GitHub, et gardez le `/` final)
5. Dans le jeu : menu principal → **Mods** → collez l'adresse dans **URL du mod** → **Add mod**.
6. Activez le mod, puis redémarrez le jeu (rechargez la page).
7. **Réglages** → choisissez la langue **fr**.

Si vous modifiez `fr.json` plus tard, jsDelivr peut garder l'ancienne version en cache pendant quelques heures.
