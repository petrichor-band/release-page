# Petrichor · Release pages

- [Stay](https://petrichor-band.github.io/release-page/stay/) conserve aussi les anciens liens à la racine avec leurs paramètres.
- [T.O.Y.K.](https://petrichor-band.github.io/release-page/toyk/) reste en annonce sans collecte tant qu’aucun lien HTTPS n’est renseigné.

## Paramètres pour Meta Ads

```text
utm_source=meta&utm_campaign=Stay%20d%C3%A9cembre%202026&utm_music_part=breakdown&utm_content=studio
```

| Dimension | Nouveau lien | Stockage actuel et anciens liens |
| --- | --- | --- |
| Source | utm_source | utm_source |
| Campaign | utm_campaign | utm_medium |
| Music Part | utm_music_part | utm_campaign |
| Creative | utm_content | utm_content |

Pour les nouveaux liens, omettre utm_medium. Sa présence sans utm_music_part indique un ancien lien. Le site convertit les deux formats vers les mêmes colonnes pour conserver l’historique. Sans Medium ni Music Part, Campaign désigne la campagne. Les valeurs manquantes restent vides.

Le morceau vient de la page. Les sessions sont séparées par morceau et attribution, avec 30 minutes d’inactivité maximum. Seuls les liens HTTPS actifs déclenchent StreamingClick. Un clic sortant ne confirme aucune écoute.

## Avant la sortie de TOYK

1. Valider la migration ci-dessous et vérifier le stockage du morceau.
2. Dans app.js, remplacer uniquement `toyk: null` par `toyk: "IDENTIFIANT_NUMERIQUE"` avec le numéro du pixel dédié. Sans identifiant, aucun pixel Meta ne démarre pour TOYK.
3. Dans toyk/index.html, ajouter un href HTTPS à chaque destination confirmée et remplacer « Coming soon » par « Out now ». Le premier lien actif démarre la collecte.
4. Tester avec `node --test tests/tracking.cjs` (simulation sans réseau). GitHub Pages publie la racine de main.

## Migration proposée, à approuver avant application

La fonction track conserve les quatre champs dans sessions. Les clics rejoignent sessions.id via clicks.session_id. Le site transmet déjà release_id mais track ne l’enregistre pas encore.

1. Confirmer que l’historique provient exclusivement de Stay. Tester supabase/acquisition.sql sur une copie. Les vues privées conservent les valeurs brutes dans les tables existantes. Aucun accès public aux vues n’est nécessaire.
2. Pendant que TOYK reste en annonce, ajouter release_id à sessions et reprendre Stay comme prévu dans le script. Dans les deux chemins de création de session de track (visite et clic sans session), valider puis enregistrer release_id. Refuser les valeurs autres que stay et toyk et les conflits avec une session existante. Contrôler les sessions sans identifiant pendant la transition avant de rendre le champ obligatoire. Ne jamais affecter Stay par défaut après ouverture de TOYK.
3. Pour le futur filtre, utiliser release_id sur chacune des deux vues. Calculer les visites et les pages vues depuis acquisition et les clics par plateforme depuis outbound_clicks. Exclure les sources nulles du bilan d’acquisition uniquement. Vérifier les volumes par jour et plateforme avant bascule.
