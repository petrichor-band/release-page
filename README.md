# Petrichor · Release pages

- [Stay](https://petrichor-band.github.io/release-page/stay/) conserve aussi les anciens liens à la racine avec leurs paramètres.
- [T.O.Y.K.](https://petrichor-band.github.io/release-page/toyk/) reste en annonce tant qu’aucun lien HTTPS n’est renseigné.

## Liens de campagne

Exemple à adapter dans Meta Ads (paramètres de l’URL) :

```text
utm_source=meta&utm_campaign=sortie_toyk&utm_content=reel_jardin
```

Utiliser le même nom de campagne pour toutes ses annonces et un contenu distinct par création. Le morceau vient de la page (`release_id` vaut `stay` ou `toyk`). Les liens sans source identifiable restent sans attribution. Une source renseignée compte même sans contenu. Les anciens liens avec `utm_medium` fonctionnent encore, ce champ est ignoré.

## Mise en ligne de TOYK

1. Vérifier la fonction Supabase `track` avant d’ouvrir les liens. Elle doit conserver `release_id` pour les événements `session` et `click`, accepter les trois UTM facultatifs et fonctionner sans `utm_medium`. Le code serveur est extérieur à ce dépôt.
2. Dans `toyk/index.html`, ajouter un `href` HTTPS à chaque destination confirmée et remplacer « Coming soon » par « Out now ». Vérifier le pixel associé dans `app.js`. Dès le premier lien actif, le suivi des visites démarre. Seuls les liens actifs déclenchent `StreamingClick`. Un clic sortant ne confirme aucune écoute.
3. Depuis la racine, lancer `node --test tests/tracking.cjs` (simulation sans réseau). GitHub Pages publie la racine de `main`.

## Historique et intégration

`supabase/acquisition.sql` est un modèle à valider sur une copie. Exécuter d’abord la requête d’inventaire seule. Vérifier les contraintes, les droits et le traitement serveur. Ne sélectionner que les tables contenant les trois UTM et un identifiant de session, exclusivement dédiées à Stay avant TOYK. Le script s’arrête si aucune table n’est indiquée.

Les vues privées normalisent les trois champs sans supprimer les anciennes colonnes. Si les clics ne contiennent pas les UTM, récupérer ces derniers depuis les sessions par `session_id` unique. Conserver les dates, les types d’événements et les plateformes des tables d’origine pour les agrégats. Exclure les sources nulles du bilan d’acquisition. Avant bascule, comparer les volumes par jour et par destination et vérifier la persistance du morceau sur les deux types d’événements.
